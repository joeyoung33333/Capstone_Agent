"""Tests for workflow/build.py: the rounds (lead, researchers at once, judge, redo), each stage's limits, failures,
links that only come from a topic's own searches, and the sources' statuses. Runner.run is replaced with scripted
agents: the lead calls the real research_topics, and each researcher calls the real search tools, whose services are
faked, so there are no model or network calls.
"""

import asyncio
import json
import re
import time
from types import SimpleNamespace

import pytest
from agents.tool_context import ToolContext

from plan import new_plan, write_research
from team.judge import FlaggedTopic, Verdict
from team.researcher import KeptResult, QuizQuestion, ResearchedTopic, TopicResearch
from tools import budget, tools
from tools.search import Result, SearchError, Video
from workflow import build, events
from workflow.build import Build, after_build
from workflow.events import Job, start_job

SYLLABUS = {"name": "Espresso", "scope": "focused", "learner": "A beginner with a new espresso machine",
            "topics": [{"name": f"Topic {n}", "description": f"About topic {n}.",
                        "prerequisites": [f"Topic {n - 1}"] if n > 1 else []} for n in range(1, 7)],
            "known": [], "include": [], "exclude": [], "pasted_topics": [], "hidden_sources": []}
PLAN = new_plan(SYLLABUS, {"model": "gemini-3.5-flash-lite", "temperature": 1.0, "seed": 7})
ALL = [t.node_id for t in PLAN.nodes]   # n01 to n06


@pytest.fixture(autouse=True)
def quiet_services(monkeypatch, tmp_path):
    """Jobs of the test's own, YouTube's daily count in a file of its own, and every search service faked."""
    monkeypatch.setattr(events, "JOBS", {})
    monkeypatch.setattr(budget, "ON_CLOUD_RUN", False)
    monkeypatch.setattr(budget, "LOCAL_COUNTS", tmp_path / "counts.json")
    monkeypatch.setattr(budget, "counts_lock", asyncio.Lock())

    async def tavily(query, sites):
        slug = query.replace(" ", "_")
        return [Result("wikipedia.org", "article", f"https://en.wikipedia.org/wiki/{slug}", f"{query} wiki", "x"),
                Result("khanacademy.org", "article", f"https://www.khanacademy.org/{slug}", f"{query} lesson", "x"),
                Result("instructables.com", "article", f"https://www.instructables.com/{slug}", f"{query} how-to", "x")]

    async def youtube(query):
        return [Result("youtube.com", "video", f"https://www.youtube.com/watch?v={video(query)}", query, "x")]

    async def check(ids):
        return {i: Video(usable=True, title=f"Video {i}", description="x") for i in ids}

    async def courses(query):
        return [Result("learn.mit.edu", "course", f"https://learn.mit.edu/c/{query.replace(' ', '-')}", query, "")]

    async def papers(query):
        return []

    monkeypatch.setattr(tools, "tavily_search", tavily)
    monkeypatch.setattr(tools, "youtube_search", youtube)
    monkeypatch.setattr(tools, "youtube_check", check)
    monkeypatch.setattr(tools, "mit_learn_search", courses)
    monkeypatch.setattr(tools, "arxiv_search", papers)


def video(query: str) -> str:
    """An 11-character YouTube id for a query."""
    return (query.replace(" ", "") + "0" * 11)[:11]


def topics_in(text: str) -> list[str]:
    """The topic ids an agent was given, one per "- n01: ..." line."""
    return re.findall(r"^- (n\d+):", text, re.M)


async def call_tool(tool, ctx, **args) -> dict | list:
    text = json.dumps(args)
    tool_context = ToolContext(context=ctx, tool_name=tool.name, tool_call_id="call-1", tool_arguments=text)
    return json.loads(await tool.on_invoke_tool(tool_context, text))


# ---- the scripted agents: each takes (agent, text, ctx) and returns the run's output, or raises

async def calls_research(agent, text, ctx):
    """The lead: a focus for each topic it was given, then research_topics, whose answer ends its run."""
    topics = [{"node_id": n, "focus": f"what a beginner needs from {n}"} for n in topics_in(text)]
    return json.dumps(await call_tool(tools.research_topics, ctx, topics=topics))


async def researches(agent, text, ctx, tools_used=("search_articles", "search_videos", "search_courses")):
    """A researcher: searches every topic with the tools, keeps the first result of each, and writes 3 questions on
    the first."""
    ids = topics_in(text)
    queries = [{"node_id": n, "query": f"espresso {n}"} for n in ids]
    answers = [await call_tool(getattr(tools, name), ctx, topics=queries) for name in tools_used]
    out = []
    for n in ids:
        kept = [KeptResult(result_id=a["results"][0]["id"], description="Worth a look.")
                for answer in answers for a in answer if a["node_id"] == n and a.get("results")]
        quiz = [QuizQuestion(question=f"Question {q} on {n}?", options=["a", "b", "c", "d"], answer_index=0,
                             explanation="Because.", result_id=kept[0].result_id if kept else None)
                for q in range(1, 4)]
        out.append(ResearchedTopic(node_id=n, resources=kept, questions=quiz))
    return TopicResearch(topics=out)


async def passes(agent, text, ctx):
    return Verdict(flagged=[])


def flags(notes: dict[str, str]):
    """A judge that flags these topics, each with its note."""
    async def answer(agent, text, ctx):
        return Verdict(flagged=[FlaggedTopic(node_id=n, note=note) for n, note in notes.items()])
    return answer


def fails(error):
    async def answer(agent, text, ctx):
        raise error
    return answer


def hangs(seconds=10):
    async def answer(agent, text, ctx):
        await asyncio.sleep(seconds)
    return answer


def in_turn(*answers):
    """Each call takes the next answer; the last one repeats."""
    calls = 0

    async def answer(agent, text, ctx):
        nonlocal calls
        calls += 1
        return await answers[min(calls, len(answers)) - 1](agent, text, ctx)
    return answer


class Team:
    """Runner.run's stand-in: each agent's run starts and ends its Activity row (a failed run leaves it open, as the
    SDK's does) and answers from the script; calls records (agent name, its input) in order.
    """

    def __init__(self, lead=calls_research, researcher=researches, judge=passes):
        self.answers = {"Lead": lead, "Researcher": researcher, "Judge": judge}
        self.calls = []

    async def run(self, agent, text, *, context, hooks, max_turns):
        self.calls.append((agent.name, text))
        await hooks.on_agent_start(None, agent)
        output = await self.answers[agent.name.split()[0]](agent, text, context)
        await hooks.on_agent_end(None, agent, output)
        return SimpleNamespace(final_output=output)


def run(monkeypatch, team: Team, topic_ids=ALL, settings=None, stop_after=None):
    """One build of PLAN with the scripted team: its events, as (kind, data)."""
    monkeypatch.setattr(build.Runner, "run", team.run)

    async def main():
        job = start_job(build.run_build, PLAN, settings or {}, topic_ids)
        if stop_after is not None:
            await asyncio.sleep(stop_after)
            job.stop()
        return [(e.kind, e.data) async for e in job.stream()]

    return asyncio.run(main())


def quick(monkeypatch, **limits):
    """Seconds-long limits made fractions of a second (the settings' ranges don't go that low), for real-time tests."""
    real = build.clamp

    def clamp(settings):
        return {**real(settings), **limits}

    monkeypatch.setattr(build, "clamp", clamp)


def of(got, kind):
    return [data for k, data in got if k == kind]


def final_plan(got):
    return of(got, "plan")[-1]["plan"]


def built(got):
    return of(got, "built")[0]


def ended_rows(got) -> bool:
    """Every Activity row that started has ended."""
    rows = of(got, "row")
    return {r["row"] for r in rows if r["to"] is not None} == {r["row"] for r in rows}


def names(team):
    return [name for name, _ in team.calls]


# ---- the rounds

def test_a_build_writes_each_researchers_topics_as_it_finishes_then_the_judge_checks_them(monkeypatch):
    team = Team()
    got = run(monkeypatch, team)
    assert names(team) == ["Lead", "Researcher 1", "Researcher 2", "Researcher 3", "Judge"]
    assert sorted(w for p in of(got, "plan")[:3] for w in p["written"]) == ALL
    assert [len(p["written"]) for p in of(got, "plan")[:3]] == [2, 2, 2]   # 6 topics, 3 researchers
    plan = final_plan(got)
    assert all(len(t["resources"]) == 3 and len(t["questions"]) == 3 for t in plan["nodes"])
    assert built(got) == {"researched": ALL, "flagged": {}, "unchecked": [], "out_of_time": []}
    assert got[-1] == ("end", {"status": "done"}) and ended_rows(got)


def test_the_researchers_run_at_the_same_time_as_r1_to_r3_two_levels_down(monkeypatch):
    running = []
    most = []

    async def slow(agent, text, ctx):
        running.append(1)
        most.append(len(running))
        await asyncio.sleep(0.01)
        running.pop()
        return await researches(agent, text, ctx)

    got = run(monkeypatch, Team(researcher=slow))
    rows = [r for r in of(got, "row") if r["label"].startswith("Researcher") and r["to"] is not None]
    assert max(most) == 3
    assert sorted((r["id"], r["d"]) for r in rows) == [("r1", 2), ("r2", 2), ("r3", 2)]


def test_the_judge_reads_the_topics_with_their_focus_results_quiz_and_the_format_check(monkeypatch):
    async def first_finds_nothing(agent, text, ctx):
        out = await researches(agent, text, ctx)
        out.topics[0].resources = []
        return out

    team = Team(researcher=first_finds_nothing)
    run(monkeypatch, team, topic_ids=["n01", "n02"], settings={"researchers": 1, "redo_rounds": 0})
    judged = json.loads(team.calls[-1][1])
    topic = judged["topics"][1]
    assert [t["node_id"] for t in judged["topics"]] == ["n01", "n02"]
    assert topic["focus"] == "what a beginner needs from n02"
    assert {r["source"] for r in topic["resources"]} == {"wikipedia.org", "youtube.com", "learn.mit.edu"}
    assert len(topic["quiz"]) == 3 and judged["format_check"] == ["Topic n01 (Topic 1) has no resources."]


def question(text: str, answer: int, result_id: str | None) -> QuizQuestion:
    return QuizQuestion(question=text, options=["a", "b"], answer_index=answer, explanation="", result_id=result_id)


def test_links_only_come_from_the_topics_own_searches_and_a_bad_question_is_dropped():
    b = Build(Job(), PLAN, {"resources": 2, "questions": 3})
    crema, clip, course, other = b.ctx.numbered([
        Result("wikipedia.org", "article", "https://en.wikipedia.org/wiki/Crema", "Crema", ""),
        Result("youtube.com", "video", "https://www.youtube.com/watch?v=abcdefghijk", "V", ""),
        Result("learn.mit.edu", "course", "https://learn.mit.edu/c/espresso", "Course", ""),
        Result("wikipedia.org", "article", "https://en.wikipedia.org/wiki/Latte", "Latte", "")])
    b.ctx.searched[("articles", "n01")] = {"node_id": "n01", "results": [crema, clip, course]}
    b.ctx.searched[("articles", "n02")] = {"node_id": "n02", "results": [other]}
    answer = ResearchedTopic(node_id="n01", resources=[
        KeptResult(result_id="r99", description="Made up."), KeptResult(result_id=other["id"], description="n02's."),
        KeptResult(result_id=clip["id"], description="Video."), KeptResult(result_id=clip["id"], description="Twice."),
        KeptResult(result_id=crema["id"], description="!"), KeptResult(result_id=course["id"], description="Third.")],
        questions=[question("Q1?", 1, clip["id"]), question("Q2?", 2, None), question("Q3?", 0, "r99"),
                   question("Q4?", 0, None)])
    resources, questions = b.kept(answer)
    assert [r["url"] for r in resources] == ["https://www.youtube.com/watch?v=abcdefghijk",
                                             "https://en.wikipedia.org/wiki/Crema"]   # the setting allows 2
    assert resources[0]["name"] == "V" and resources[0]["description"] == "Video."
    assert [(q["question"], q["resource"]) for q in questions] == [("Q1?", 0), ("Q3?", None)]   # 3 asked, 1 bad


# ---- redo rounds

def test_the_judges_flags_are_redone_with_its_note_and_only_the_redone_topics_are_rechecked(monkeypatch):
    team = Team(judge=in_turn(flags({"n02": "Question 2's answer is wrong."}), passes))
    got = run(monkeypatch, team)
    assert names(team) == ["Lead", "Researcher 1", "Researcher 2", "Researcher 3", "Judge", "Lead", "Researcher 1",
                           "Judge"]
    assert of(got, "flagged") == [{"topics": {"n02": "Question 2's answer is wrong."}}]
    assert topics_in(team.calls[5][1]) == ["n02"] and "Redo because: Question 2's answer is wrong." in team.calls[5][1]
    assert [t["node_id"] for t in json.loads(team.calls[-1][1])["topics"]] == ["n02"]
    assert of(got, "plan")[-2]["written"] == ["n02"]
    assert built(got)["flagged"] == {} and built(got)["researched"] == ALL


def test_a_redo_searches_again(monkeypatch):
    searched = []

    async def nothing_at_first(query):   # round one finds no usable video for n01
        searched.append(query)
        if len(searched) == 1:
            return []
        return [Result("youtube.com", "video", f"https://www.youtube.com/watch?v={video(query)}", query, "x")]

    monkeypatch.setattr(tools, "youtube_search", nothing_at_first)
    team = Team(judge=in_turn(flags({"n01": "No video: find one."}), passes))
    got = run(monkeypatch, team, topic_ids=["n01", "n02"], settings={"researchers": 1})
    assert searched == ["espresso n01", "espresso n02", "espresso n01"]
    assert [r["type"] for r in final_plan(got)["nodes"][0]["resources"]] == ["article", "video", "course"]


def test_a_redo_keeps_what_worked_when_its_search_fails_or_the_budget_is_used_up(monkeypatch):
    team = Team(judge=in_turn(flags({"n01": "Question 2 is wrong."}), passes))
    got = run(monkeypatch, team, topic_ids=["n01", "n02"], settings={"researchers": 1, "youtube_searches": 2})
    assert [r["type"] for r in final_plan(got)["nodes"][0]["resources"]] == ["article", "video", "course"]
    assert statuses(got)["youtube.com"] == ("ok", "2 kept")


def test_a_researcher_that_fails_flags_its_topics_and_ends_only_its_own_rows_at_once(monkeypatch):
    async def second_fails(agent, text, ctx):
        if agent.name == "Researcher 2":
            raise RuntimeError("Vertex 503")
        await asyncio.sleep(0.01)
        return await researches(agent, text, ctx)

    got = run(monkeypatch, Team(researcher=second_fails), settings={"redo_rounds": 0})
    assert built(got)["flagged"] == {"n03": "Researcher 2 failed: RuntimeError: Vertex 503",
                                     "n04": "Researcher 2 failed: RuntimeError: Vertex 503"}
    assert built(got)["researched"] == ["n01", "n02", "n05", "n06"] and ended_rows(got)
    assert built(got)["message"] == ("These topics still need work: Topic 3, Topic 4 (Researcher 2 failed: "
                                     "RuntimeError: Vertex 503).")
    r2_ended = next(k for k, (kind, d) in enumerate(got) if kind == "row" and d["id"] == "r2" and d["to"] is not None)
    assert got[r2_ended][1]["error"] == "RuntimeError: Vertex 503"   # the page shows why, in red
    assert r2_ended < next(k for k, (kind, _) in enumerate(got) if kind == "plan")   # before the others finish
    assert [t["resources"] is None for t in final_plan(got)["nodes"]] == [False, False, True, True, False, False]


def test_failed_research_is_redone_with_why(monkeypatch):
    team = Team(researcher=in_turn(researches, researches, fails(TimeoutError()), researches))
    got = run(monkeypatch, team)
    assert of(got, "flagged") == [{"topics": {"n05": "Researcher 3 failed: it took too long",
                                              "n06": "Researcher 3 failed: it took too long"}}]
    assert "Redo because: Researcher 3 failed: it took too long" in team.calls[5][1]
    assert built(got) == {"researched": ALL, "flagged": {}, "unchecked": [], "out_of_time": ["researcher_s"]}


def test_a_topic_its_researcher_leaves_out_or_cant_write_is_flagged(monkeypatch):
    async def skips_n02_and_breaks_n03(agent, text, ctx):
        out = await researches(agent, text, ctx)
        for t in out.topics:
            if t.node_id == "n03":
                t.questions[0].options = ["only one"]
        return TopicResearch(topics=[t for t in out.topics if t.node_id != "n02"])

    got = run(monkeypatch, Team(researcher=skips_n02_and_breaks_n03), settings={"redo_rounds": 0})
    assert list(built(got)["flagged"]) == ["n02", "n03"]
    assert built(got)["flagged"]["n02"] == "Researcher 1 left it out" and "option" in built(got)["flagged"]["n03"]


def test_a_topic_the_lead_doesnt_hand_out_is_flagged_and_on_a_redo_keeps_its_note(monkeypatch):
    def leaves_out(node_id):
        async def lead(agent, text, ctx):
            return await calls_research(agent, "\n".join(l for l in text.splitlines() if node_id not in l), ctx)
        return lead

    got = run(monkeypatch, Team(lead=leaves_out("n06")), settings={"redo_rounds": 0})
    assert built(got)["flagged"] == {"n06": "it wasn't researched"}

    team = Team(lead=in_turn(calls_research, leaves_out("n04")),
                judge=in_turn(flags({"n02": "Bad.", "n04": "Off."}), passes))
    got = run(monkeypatch, team)
    assert built(got)["flagged"] == {"n04": "Off."}


def test_a_lead_that_names_no_topic_of_the_map_is_retried(monkeypatch):
    async def wrong_ids(agent, text, ctx):
        return json.dumps(await call_tool(tools.research_topics, ctx, topics=[{"node_id": "n1", "focus": "x"}]))

    team = Team(lead=in_turn(wrong_ids, calls_research))
    got = run(monkeypatch, team)
    assert names(team)[:2] == ["Lead", "Lead"] and built(got)["researched"] == ALL


def test_the_judge_can_only_flag_the_topics_it_was_given(monkeypatch):
    team = Team(judge=flags({"n03": "Not researched yet."}))
    got = run(monkeypatch, team, topic_ids=["n01"])
    assert names(team).count("Lead") == 1 and built(got)["flagged"] == {}


@pytest.mark.parametrize("rounds", [0, 1, 2])
def test_redo_rounds_follow_the_setting(monkeypatch, rounds):
    team = Team(judge=flags({"n02": "Off topic."}))
    got = run(monkeypatch, team, settings={"redo_rounds": rounds})
    assert names(team).count("Lead") == 1 + rounds and len(of(got, "flagged")) == rounds
    assert built(got)["flagged"] == {"n02": "Off topic."}


@pytest.mark.parametrize("left, redone", [(164, False), (165, True)])
def test_a_redo_needs_165_seconds_left(monkeypatch, left, redone):
    clock = [0.0]
    monkeypatch.setattr(build, "time", SimpleNamespace(monotonic=lambda: clock[0]))

    async def slow_judge(agent, text, ctx):
        first = clock[0] == 0
        clock[0] = 240 - left
        return Verdict(flagged=[FlaggedTopic(node_id="n02", note="Off topic.")] if first else [])

    team = Team(judge=slow_judge)
    run(monkeypatch, team)
    assert names(team).count("Lead") == (2 if redone else 1)


# ---- limits

def recorded_limits(monkeypatch) -> list:
    """Every limit the build sets, in order: the lead's asyncio.timeout and the other stages' wait_for."""
    real_wait_for = asyncio.wait_for
    real_timeout = asyncio.timeout
    limits = []

    async def wait_for(awaitable, timeout):
        limits.append(timeout)
        return await real_wait_for(awaitable, timeout)

    def timeout(delay):
        limits.append(delay)
        return real_timeout(delay)

    monkeypatch.setattr(build.asyncio, "wait_for", wait_for)
    monkeypatch.setattr(build.asyncio, "timeout", timeout)
    return limits


async def keeps_nothing(agent, text, ctx):
    return TopicResearch(topics=[ResearchedTopic(node_id=n, resources=[], questions=[]) for n in topics_in(text)])


def test_each_stage_has_its_own_limit_and_a_redo_its_shorter_ones(monkeypatch):
    monkeypatch.setattr(build, "time", SimpleNamespace(monotonic=lambda: 0.0))
    limits = recorded_limits(monkeypatch)
    run(monkeypatch, Team(researcher=keeps_nothing, judge=in_turn(flags({"n01": "No results."}), passes)))
    # lead 45, three researchers 90, judge 60; then (every topic is empty, so all are redone) lead 30, researchers 90,
    # judge 45
    assert limits == [45, 90, 90, 90, 60, 30, 90, 90, 90, 45]


def test_a_redo_never_gets_longer_than_the_settings_give(monkeypatch):
    monkeypatch.setattr(build, "time", SimpleNamespace(monotonic=lambda: 0.0))
    limits = recorded_limits(monkeypatch)
    run(monkeypatch, Team(researcher=keeps_nothing, judge=in_turn(flags({"n01": "No results."}), passes)),
        settings={"lead_s": 20, "judge_s": 30})
    assert limits == [20, 90, 90, 90, 30, 20, 90, 90, 90, 30]


def test_no_stage_outlasts_the_build(monkeypatch):
    clock = [0.0]
    monkeypatch.setattr(build, "time", SimpleNamespace(monotonic=lambda: clock[0]))
    limits = recorded_limits(monkeypatch)

    async def slow_lead(agent, text, ctx):
        clock[0] = 170   # 70 s left when the researchers start
        return await calls_research(agent, text, ctx)

    async def takes_30_s(agent, text, ctx):
        await asyncio.sleep(0)   # every researcher has its limit before the clock moves
        clock[0] = 200
        return await keeps_nothing(agent, text, ctx)

    run(monkeypatch, Team(lead=slow_lead, researcher=takes_30_s))
    assert limits == [45, 70, 70, 70, 40]


def test_a_leads_retry_gets_only_the_time_left(monkeypatch):
    clock = [0.0]
    monkeypatch.setattr(build, "time", SimpleNamespace(monotonic=lambda: clock[0]))
    limits = recorded_limits(monkeypatch)

    async def times_out(agent, text, ctx):
        clock[0] = 45
        raise TimeoutError()

    run(monkeypatch, Team(lead=in_turn(times_out, calls_research), researcher=keeps_nothing), settings={"build_s": 60})
    assert limits[:2] == [45, 15]


def test_the_leads_own_limit_ends_a_hung_lead_but_not_its_research(monkeypatch):
    quick(monkeypatch, lead_s=0.05, researcher_s=1)
    started = time.monotonic()
    got = run(monkeypatch, Team(lead=hangs()))
    assert time.monotonic() - started < 1 and built(got)["flagged"]["n01"].endswith("it took too long")

    async def slow(agent, text, ctx):
        await asyncio.sleep(0.15)   # three times the lead's own limit
        return await researches(agent, text, ctx)

    got = run(monkeypatch, Team(researcher=slow))
    assert built(got)["researched"] == ALL


def test_the_builds_limit_flags_the_topics_it_cut_short(monkeypatch):
    quick(monkeypatch, build_s=0.2, researcher_s=1)
    got = run(monkeypatch, Team(researcher=hangs()))
    assert built(got)["flagged"] == {n: f"Researcher {1 + ALL.index(n) // 2} failed: it took too long" for n in ALL}
    assert built(got)["out_of_time"] == ["researcher_s"] and got[-1] == ("end", {"status": "done"}) and ended_rows(got)


# ---- failures

def test_a_lead_that_fails_twice_flags_every_topic_with_why_and_leaves_no_row_running(monkeypatch):
    team = Team(lead=fails(RuntimeError("Vertex 503")))
    got = run(monkeypatch, team)
    assert names(team) == ["Lead", "Lead"] and got[-1] == ("end", {"status": "done"}) and ended_rows(got)
    assert [r["error"] for r in of(got, "row") if r["to"] is not None] == ["RuntimeError: Vertex 503"] * 2
    assert built(got)["flagged"] == {n: "the lead didn't start the research: RuntimeError: Vertex 503" for n in ALL}
    assert built(got)["message"] == ("These topics still need work: Topic 1, Topic 2, Topic 3, Topic 4, Topic 5, "
                                     "Topic 6 (the lead didn't start the research: RuntimeError: Vertex 503).")


def test_a_lead_out_of_time_twice_is_offered_more_time(monkeypatch):
    got = run(monkeypatch, Team(lead=fails(TimeoutError())))
    assert built(got)["card"]["settings"] == [{"setting": "lead_s", "value": 60}]


def test_a_lead_that_fails_once_is_retried(monkeypatch):
    team = Team(lead=in_turn(fails(TimeoutError()), calls_research))
    got = run(monkeypatch, team)
    assert names(team)[:2] == ["Lead", "Lead"] and built(got)["out_of_time"] == ["lead_s"]


def test_retries_follow_the_setting(monkeypatch):
    team = Team(lead=fails(RuntimeError("Vertex 503")))
    run(monkeypatch, team, settings={"retries": 0})
    assert names(team) == ["Lead"]
    team = Team(judge=fails(RuntimeError("Vertex 503")))
    run(monkeypatch, team, settings={"retries": 0})
    assert names(team).count("Judge") == 1


def test_a_lead_that_never_calls_research_topics_fails_the_build(monkeypatch):
    async def chats(agent, text, ctx):
        return "I'll get on it."

    got = run(monkeypatch, Team(lead=chats))
    assert built(got)["flagged"]["n01"].endswith("it didn't call research_topics with a topic of the map")


def test_a_lead_that_fails_after_starting_the_research_is_not_retried(monkeypatch):
    async def research_then_fail(agent, text, ctx):
        await calls_research(agent, text, ctx)
        raise RuntimeError("Vertex 503")

    team = Team(lead=research_then_fail)
    got = run(monkeypatch, team)
    assert names(team).count("Lead") == 1 and built(got)["researched"] == ALL


def test_if_the_lead_fails_on_a_redo_the_first_rounds_results_stand(monkeypatch):
    team = Team(lead=in_turn(calls_research, fails(RuntimeError("Vertex 503"))), judge=flags({"n02": "Off topic."}))
    got = run(monkeypatch, team)
    assert names(team).count("Lead") == 3   # the first round, then the redo's try and its retry
    assert built(got)["flagged"] == {"n02": "Off topic."} and got[-1][1] == {"status": "done"}


def test_if_the_judge_fails_the_plan_is_kept_unchecked_with_no_row_running(monkeypatch):
    team = Team(judge=fails(TimeoutError()))
    got = run(monkeypatch, team)
    assert names(team).count("Judge") == 2 and ended_rows(got)
    assert {k: built(got)[k] for k in ("researched", "flagged", "unchecked", "out_of_time")} == {
        "researched": ALL, "flagged": {}, "unchecked": ALL, "out_of_time": ["judge_s"]}
    assert built(got)["message"] == "The judge couldn't check Topic 1, Topic 2, Topic 3, Topic 4, Topic 5, Topic 6."
    assert built(got)["card"] is None and built(got)["cards"] == ""   # the judge's limit is already at its most


def test_a_topic_left_with_no_resources_needs_work_even_if_the_judge_passes_it(monkeypatch):
    team = Team(researcher=in_turn(keeps_nothing, researches, researches, researches), judge=passes)
    got = run(monkeypatch, team)
    assert of(got, "flagged") == [{"topics": {"n01": "No resources were found.", "n02": "No resources were found."}}]
    written = [n for p in of(got, "plan") for n in p["written"]]
    assert written.count("n01") == written.count("n02") == 2 and built(got)["flagged"] == {}   # empty, then redone
    team = Team(researcher=keeps_nothing, judge=passes)
    got = run(monkeypatch, team, settings={"redo_rounds": 0})
    assert built(got)["flagged"] == {n: "No resources were found." for n in ALL}
    assert built(got)["message"].startswith("These topics still need work: Topic 1, Topic 2,")


def test_a_topic_the_judge_couldnt_check_leaves_that_list_once_it_is_written_again(monkeypatch):
    team = Team(researcher=in_turn(keeps_nothing, researches, researches, researches),
                judge=in_turn(fails(RuntimeError("Vertex 503")), fails(RuntimeError("Vertex 503")), passes))
    got = run(monkeypatch, team)
    assert built(got)["unchecked"] == ["n03", "n04", "n05", "n06"] and built(got)["flagged"] == {}


def test_topics_the_judge_couldnt_check_add_up_over_rounds(monkeypatch):
    team = Team(researcher=in_turn(researches, fails(RuntimeError("Vertex 503")), researches),
                judge=fails(RuntimeError("Vertex 503")))
    got = run(monkeypatch, team)
    assert built(got)["unchecked"] == ["n01", "n02", "n05", "n06", "n03", "n04"]


def test_with_no_time_left_the_judge_isnt_called(monkeypatch):
    clock = [0.0]
    monkeypatch.setattr(build, "time", SimpleNamespace(monotonic=lambda: clock[0]))

    async def last_second(agent, text, ctx):
        await asyncio.sleep(0)   # every researcher has its limit before the clock moves
        clock[0] = 240
        return await researches(agent, text, ctx)

    team = Team(researcher=last_second)
    got = run(monkeypatch, team)
    assert "Judge" not in names(team) and built(got)["unchecked"] == ALL
    assert built(got)["out_of_time"] == []   # the build ran out, not the judge


def test_stop_ends_the_build_with_no_row_running(monkeypatch):
    got = run(monkeypatch, Team(researcher=hangs()), stop_after=0.05)
    assert got[-1] == ("end", {"status": "stopped"}) and of(got, "built") == [] and ended_rows(got)


# ---- sources

def statuses(got) -> dict:
    return {s["source_id"]: (s["status"], s["detail"]) for s in final_plan(got)["sources"]}


def test_each_sources_status_says_what_its_searches_gave(monkeypatch):
    got = run(monkeypatch, Team())
    first_write = {s["source_id"]: s["status"] for s in of(got, "plan")[0]["plan"]["sources"]}
    assert first_write["youtube.com"] == "ok" and first_write["arxiv.org"] == "pending"   # the statuses so far
    assert statuses(got) == {
        "ocw.mit.edu": ("nothing_found", "0 kept"), "wikipedia.org": ("ok", "6 kept"),
        "khanacademy.org": ("nothing_found", "0 kept"), "openstax.org": ("nothing_found", "0 kept"),
        "libretexts.org": ("nothing_found", "0 kept"), "instructables.com": ("nothing_found", "0 kept"),
        "youtube.com": ("ok", "6 kept"), "learn.mit.edu": ("ok", "6 kept"),
        "arxiv.org": ("not_needed", ""), "huggingface.co": ("not_needed", ""), "web": ("not_needed", "")}


def test_a_source_that_failed_or_is_off_says_so(monkeypatch):
    async def quota(query):
        raise SearchError("YouTube", "quota exceeded")

    monkeypatch.setattr(tools, "youtube_search", quota)
    got = run(monkeypatch, Team(), settings={"mit_learn_calls": 0})
    assert statuses(got)["youtube.com"] == ("failed", "YouTube: quota exceeded")
    assert statuses(got)["learn.mit.edu"] == ("off", "")
    assert "Searches failed: YouTube (YouTube: quota exceeded)." in built(got)["message"]


def test_a_failure_shows_even_when_the_plan_keeps_that_sources_earlier_results(monkeypatch):
    b = Build(Job(), PLAN, {})
    b.ctx.searched[("videos", "n01")] = {"node_id": "n01", "error": "YouTube: quota exceeded"}
    plan = write_research(PLAN, "n02", [{"type": "video", "source_id": "youtube.com", "name": "V", "description": "",
                                         "url": "https://www.youtube.com/watch?v=abcdefghijk"}], [])
    assert {s.source_id: s.status for s in b.with_sources(plan).sources}["youtube.com"] == "failed"


def test_a_source_whose_budget_was_used_up_says_it_was_skipped(monkeypatch):
    got = run(monkeypatch, Team(), settings={"youtube_daily_stop": 0})
    assert statuses(got)["youtube.com"] == ("skipped", "budget used up")


def test_a_failure_among_used_up_budgets_is_reported_as_failed(monkeypatch):
    async def busy(query):
        raise SearchError("YouTube", "busy")

    monkeypatch.setattr(tools, "youtube_search", busy)
    got = run(monkeypatch, Team(), settings={"youtube_searches": 1})
    assert statuses(got)["youtube.com"] == ("failed", "YouTube: busy")


def test_web_and_papers_statuses(monkeypatch):
    async def only_the_web(query, sites):   # the go-to sites find nothing, so the open web is searched too
        return [] if sites else [Result("web", "article", f"https://example.com/{query.replace(' ', '_')}", query, "x")]

    async def arxiv_busy(query):
        raise SearchError("arXiv", "busy")

    async def with_papers(agent, text, ctx):
        queries = [{"node_id": n, "query": f"espresso {n}"} for n in topics_in(text)]
        await call_tool(tools.search_papers, ctx, topics=queries, hugging_face=False)
        return await researches(agent, text, ctx, ("search_articles",))

    monkeypatch.setattr(tools, "tavily_search", only_the_web)
    monkeypatch.setattr(tools, "arxiv_search", arxiv_busy)
    got = run(monkeypatch, Team(researcher=with_papers))
    assert statuses(got)["web"] == ("ok", "6 kept") and statuses(got)["wikipedia.org"] == ("nothing_found", "0 kept")
    assert statuses(got)["arxiv.org"] == ("failed", "arXiv: busy")
    assert statuses(got)["huggingface.co"] == ("not_needed", "")   # not an AI subject: never searched


def test_sources_never_searched_because_research_failed_stay_not_searched_yet(monkeypatch):
    got = run(monkeypatch, Team(researcher=fails(RuntimeError("Vertex 503"))), settings={"redo_rounds": 0})
    assert statuses(got)["youtube.com"] == ("pending", "") and statuses(got)["arxiv.org"] == ("pending", "")


# ---- what the chat says after a build

def test_a_clean_build_says_nothing_in_the_chat():
    assert after_build(PLAN, build.clamp({}), {}, [], set(), {}) == {}


def test_a_build_with_problems_says_what_and_offers_more_time_where_the_settings_allow():
    said = after_build(PLAN, build.clamp({"researcher_s": 60}), {"n02": "it wasn't researched"}, ["n03"],
                       {"researcher_s", "judge_s"}, {"YouTube": "YouTube: quota exceeded"})
    assert said["message"] == ("These topics still need work: Topic 2 (it wasn't researched). The judge couldn't check "
                               "Topic 3. Searches failed: YouTube (YouTube: quota exceeded).")
    assert said["card"] == {"kind": "settings", "settings": [{"setting": "researcher_s", "value": 90}], "filters": [],
                            "note": "More time for what ran out of it."}
    assert said["cards"].startswith("A settings card:")
