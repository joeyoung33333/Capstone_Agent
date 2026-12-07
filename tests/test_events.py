"""Tests for workflow/events.py: numbered events, the live stream, resend after a reconnect, stopping a job, and the
Activity rows the hooks send. No model calls.
"""

import asyncio
import itertools
from types import SimpleNamespace

import pytest

from team.judge import Verdict
from workflow import events
from workflow.events import Event, Job, TraceHooks, get_job, start_job


@pytest.fixture(autouse=True)
def fresh_jobs(monkeypatch):
    """No jobs from other tests."""
    monkeypatch.setattr(events, "JOBS", {})


async def two_events(job):
    job.emit("row", {"n": 1})
    job.emit("reply", {"text": "hi"})


async def everything(job: Job, after: int = 0) -> list[Event]:
    return [e async for e in job.stream(after)]


def test_events_are_numbered_and_the_stream_ends_with_the_end_event():
    async def main():
        return await everything(start_job(two_events))

    got = asyncio.run(main())
    assert [(e.id, e.kind) for e in got] == [(1, "row"), (2, "reply"), (3, "end")]
    assert got[-1].data == {"status": "done"}


def test_a_reconnect_gets_only_the_events_after_the_last_one_it_saw():
    async def main():
        job = start_job(two_events)
        await everything(job)
        return await everything(job, after=1)

    assert [e.id for e in asyncio.run(main())] == [2, 3]


def test_a_slow_stream_gets_every_event_as_it_comes():
    async def work(job):
        for n in range(5):
            job.emit("row", {"n": n})
            await asyncio.sleep(0.005)

    async def main():
        job = start_job(work)
        got = []
        async for e in job.stream():
            got.append(e)
            await asyncio.sleep(0.012)   # slower than the job, so events arrive while it is busy
        return got

    got = asyncio.run(main())
    assert [e.id for e in got] == [1, 2, 3, 4, 5, 6] and [e.data.get("n") for e in got[:5]] == [0, 1, 2, 3, 4]


def test_a_failure_ends_the_job_with_its_reason():
    async def work(job):
        raise ValueError("no plan")

    async def main():
        return await everything(start_job(work))

    assert asyncio.run(main())[-1].data == {"status": "failed", "error": "ValueError: no plan"}


def test_stop_ends_the_job():
    async def work(job):
        job.emit("row", {})
        await asyncio.sleep(10)

    async def main():
        job = start_job(work)
        stream = job.stream()
        first = await anext(stream)
        job.cancel()
        rest = [e async for e in stream]
        return [first, *rest]

    got = asyncio.run(main())
    assert [e.kind for e in got] == ["row", "end"] and got[-1].data == {"status": "stopped"}


def test_a_job_nobody_watches_is_stopped(monkeypatch):
    monkeypatch.setitem(events.TIMEOUTS, "unwatched_s", 0.02)

    async def work(job):
        await asyncio.sleep(10)

    async def main():
        job = start_job(work)
        await asyncio.sleep(0.1)
        return job.ended is not None and job.events[-1].data == {"status": "stopped"}

    assert asyncio.run(main())   # checked inside the run: asyncio.run stops leftover jobs when it ends


def test_a_watched_job_runs_on_and_stops_once_its_last_stream_leaves(monkeypatch):
    monkeypatch.setitem(events.TIMEOUTS, "unwatched_s", 0.02)

    async def work(job):
        job.emit("row", {})
        await asyncio.sleep(10)

    async def main():
        job = start_job(work)
        stream = job.stream()
        await anext(stream)
        await asyncio.sleep(0.1)
        running_while_watched = job.ended is None
        await stream.aclose()
        await asyncio.sleep(0.1)
        return running_while_watched, job.ended is not None and job.events[-1].data == {"status": "stopped"}

    assert asyncio.run(main()) == (True, True)


def test_a_stream_that_drops_and_reconnects_in_time_keeps_the_job_running(monkeypatch):
    monkeypatch.setitem(events.TIMEOUTS, "unwatched_s", 0.1)

    async def work(job):
        job.emit("row", {})
        await asyncio.sleep(10)

    async def main():
        job = start_job(work)                  # the first 0.1 s timer starts here
        await asyncio.sleep(0.05)
        first = job.stream()
        await anext(first)
        await asyncio.sleep(0.02)
        await first.aclose()                   # dropped at 0.07 s, so unwatched when the first timer is due...
        await asyncio.sleep(0.05)
        again = job.stream(after=1)            # ...and back at 0.12 s, before the drop's own 0.1 s is up,
        reading = asyncio.create_task(anext(again))   # waiting for the next event, as a connected page does
        await asyncio.sleep(0.06)
        running = job.ended is None            # 0.18 s: past both timers
        reading.cancel()                       # the page leaves
        await asyncio.sleep(0.15)
        return running, job.ended is not None

    assert asyncio.run(main()) == (True, True)


def test_two_streams_at_once_each_get_every_event():
    async def work(job):
        for n in range(3):
            job.emit("row", {"n": n})
            await asyncio.sleep(0.005)

    async def main():
        job = start_job(work)
        first, second = await asyncio.gather(everything(job), everything(job))
        return [e.id for e in first], [e.id for e in second]

    assert asyncio.run(main()) == ([1, 2, 3, 4], [1, 2, 3, 4])


def test_finished_jobs_are_kept_for_a_while_then_forgotten(monkeypatch):
    async def main():
        first = start_job(two_events)
        await everything(first)
        kept = get_job(first.id) is first
        monkeypatch.setitem(events.TIMEOUTS, "job_kept_s", 0)
        second = start_job(two_events)
        await everything(second)
        return kept, get_job(first.id), get_job(second.id) is second

    assert asyncio.run(main()) == (True, None, True)


def test_an_event_as_a_server_sent_event():
    assert Event(7, "reply", {"text": "hi"}).sse() == 'id: 7\nevent: reply\ndata: {"text": "hi"}\n\n'


def call(call_id: str, arguments: str = "{}") -> SimpleNamespace:
    """A tool call's context, as the SDK passes it to the hooks."""
    return SimpleNamespace(tool_call_id=call_id, tool_arguments=arguments)


def test_hooks_send_each_agent_and_tool_as_a_row_when_it_starts_and_ends():
    lead, researcher = SimpleNamespace(name="Lead"), SimpleNamespace(name="Researcher 2")
    research, videos = SimpleNamespace(name="research_topics"), SimpleNamespace(name="search_videos")

    async def main():
        job = Job()
        hooks = TraceHooks(job)
        await hooks.on_agent_start(None, lead)
        await hooks.on_tool_start(call("call-1"), lead, research)
        await hooks.on_agent_start(None, researcher)
        await hooks.on_tool_start(call("call-2"), researcher, videos)
        await hooks.on_tool_end(call("call-2"), researcher, videos, "[]")
        await hooks.on_agent_end(None, researcher, None)
        await hooks.on_tool_end(call("call-1"), lead, research, "{}")
        await hooks.on_agent_end(None, lead, None)
        return job.events

    rows = [e.data for e in asyncio.run(main())]
    assert [(r["row"], r["d"], r["kind"], r["id"], r["label"]) for r in rows[:4]] == [
        (1, 0, "agent", "lead", "Lead"), (2, 1, "tool", "lead", "research_topics"),
        (3, 2, "agent", "r2", "Researcher 2"), (4, 3, "tool", "r2", "search_videos")]
    assert [r["row"] for r in rows[4:]] == [4, 3, 2, 1]
    assert all(r["to"] is None for r in rows[:4]) and all(r["to"] is not None for r in rows[4:])


def test_rows_show_what_each_agent_and_tool_was_given_and_gave_back(monkeypatch):
    ticks = itertools.count()   # every clock read is a second later
    monkeypatch.setattr(events, "time", SimpleNamespace(monotonic=lambda: float(next(ticks))))
    judge, search = SimpleNamespace(name="Judge"), SimpleNamespace(name="search_videos")

    async def main():
        job = Job()
        hooks = TraceHooks(job)
        await hooks.on_agent_start(None, judge)
        await hooks.on_llm_start(None, judge, "You are the judge.", [{"role": "user", "content": '{"topics": []}'}])
        await hooks.on_llm_end(None, judge, None)
        await hooks.on_llm_start(None, judge, "You are the judge.", [])
        await hooks.on_llm_end(None, judge, None)
        await hooks.on_agent_end(None, judge, Verdict(flagged=[]))
        await hooks.on_tool_start(call("call-1", '{"topics": [{"node_id": "n01", "query": "x"}]}'), judge, search)
        await hooks.on_tool_end(call("call-1"), judge, search, '{"error": "budget used up"}')
        await hooks.on_tool_start(call("call-2"), judge, search)
        await hooks.on_tool_end(call("call-2"), judge, search, "Tool search_videos timed out")
        return [e.data for e in job.events]

    rows = asyncio.run(main())
    started, briefed, ended = rows[:3]
    assert started["input"] == "" and briefed["to"] is None
    assert briefed["input"] == '{\n "topics": []\n}\n\n---\n\nYou are the judge.'   # shown while it works
    assert ended["output"] == '{\n "flagged": []\n}' and ended["detail"] == "Model calls: 1.0 s, 1.0 s"
    assert rows[3]["input"].startswith('{\n "topics"') and rows[4]["error"] == "budget used up"
    assert rows[6]["error"] == "Tool search_videos timed out" and rows[4]["output"].startswith("{")


def test_a_refused_proposal_and_a_model_call_cut_short_show_on_their_rows(monkeypatch):
    ticks = itertools.count()
    monkeypatch.setattr(events, "time", SimpleNamespace(monotonic=lambda: float(next(ticks))))
    mapper, propose = SimpleNamespace(name="Mapper"), SimpleNamespace(name="propose_changes")

    async def main():
        job = Job()
        hooks = TraceHooks(job)
        await hooks.on_agent_start(None, mapper)
        await hooks.on_tool_start(call("call-1"), mapper, propose)
        await hooks.on_tool_end(call("call-1"), mapper, propose, '{"problems": ["No topic n99.", "A loop."]}')
        await hooks.on_llm_start(None, mapper, "You are the mapper.", [{"role": "user", "content": "Hi"}])
        hooks.end_open_rows(error="it took too long")   # the run timed out during that model call
        return [e.data for e in job.events]

    rows = asyncio.run(main())
    assert rows[2]["error"] == "No topic n99.; A loop."
    assert rows[-1]["detail"] == "Model calls: 2.0 s, no answer" and rows[-1]["error"] == "it took too long"


def test_a_row_cuts_long_text(monkeypatch):
    monkeypatch.setitem(events.LIMITS, "row_chars", 5)
    assert events.shown("abcdefgh") == "abcde …" and events.shown("abc") == "abc"


def test_rows_a_failed_run_left_open_are_ended_with_why():
    mapper, search = SimpleNamespace(name="Mapper"), SimpleNamespace(name="search_syllabi")

    async def main():
        job = Job()
        hooks = TraceHooks(job)
        await hooks.on_agent_start(None, mapper)
        await hooks.on_tool_start(call("call-1"), mapper, search)
        hooks.end_open_rows(error="it took too long")   # the run timed out before either ended
        return job.events, hooks.open

    sent, still_open = asyncio.run(main())
    assert [(e.data["row"], e.data["to"] is None) for e in sent] == [(1, True), (2, True), (1, False), (2, False)]
    assert [e.data["error"] for e in sent[2:]] == ["it took too long", "it took too long"] and still_open == {}
