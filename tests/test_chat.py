"""Tests for workflow/chat.py: what the mapper reads each turn, the cards it remembers, the near-limit card, retries,
Stop and failures. Runner.run is replaced with scripted answers, so there are no model calls.
"""

import asyncio
import json
from pathlib import Path
from types import SimpleNamespace

import pytest
from agents.exceptions import MaxTurnsExceeded

from config import clamp
from plan import parse_plan
from team.mapper import NO_CARD, NO_CARD_LAST, MapperOutput, mapper
from tools.budget import Keeper
from tools.tools import Context
from workflow import chat, events
from workflow.chat import ChatMessage, count_question_rounds, describe_cards, near_limit_card, turn_input
from workflow.events import start_job

EXAMPLE = json.loads((Path(__file__).parent.parent / "documentation" / "plan_example.json").read_text())
QUIET = {"tavily_month": 220, "youtube_today": 10}   # plenty left
BUSY = {"tavily_month": 991, "youtube_today": 86}    # little left
YOU = {"role": "user", "text": "Guitar", "asks_question": False, "cards": ""}
ASKED = {"role": "mapper", "text": "Are you a beginner?", "asks_question": True, "cards": ""}
MARK_KNOWN = [{"op": "mark_known", "node_id": "n04", "known": True}]                    # needs no research
ADD_TOPIC = [{"op": "add_topic", "name": "Pests", "description": "Pest control.", "parent_ids": ["n04"],
              "child_ids": []}]                                                         # one topic to research


def syllabus_card(*names):
    nodes = [{"node_id": f"n{i:02d}", "name": n, "parent_ids": [f"n{i - 1:02d}"] if i > 1 else [], "known": False}
             for i, n in enumerate(names, start=1)]
    return {"kind": "syllabus", "plan": {"name": "Hydroponics", "scope": "focused",
                                         "brief": {"learner": "A beginner growing herbs."}, "nodes": nodes}}


TWELVE = syllabus_card(*(f"Topic {n}" for n in range(1, 13)))


@pytest.fixture(autouse=True)
def fresh_jobs(monkeypatch):
    monkeypatch.setattr(events, "JOBS", {})


def reply(text="Are you a beginner?", asks_question=True):
    """A scripted answer: the mapper replies, having made no card (by default a clarifying question, which needs
    none)."""
    async def answer(agent, items, ctx, hooks):
        return MapperOutput(reply=text, asks_question=asks_question)
    return answer


def proposes(card):
    """A scripted answer: the mapper makes this card, then replies."""
    async def answer(agent, items, ctx, hooks):
        ctx.cards.append(card)
        return MapperOutput(reply="See the card.", asks_question=False)
    return answer


def fails(error, card=None):
    """A scripted answer that starts the mapper's row, makes the card if given, then raises."""
    async def answer(agent, items, ctx, hooks):
        await hooks.on_agent_start(None, agent)
        if card:
            ctx.cards.append(card)
        raise error
    return answer


def hangs():
    """A scripted answer that starts the mapper's row and then waits, until Stop."""
    async def answer(agent, items, ctx, hooks):
        await hooks.on_agent_start(None, agent)
        await asyncio.sleep(10)
    return answer


def run_chat(monkeypatch, *answers, history=(), plan=None, settings=None, snapshot=QUIET, stop_after=None):
    """One chat turn with Runner.run answering from the script: its events, and each call's agent and context."""
    calls = []

    async def fake_run(agent, items, *, context, hooks, max_turns):
        calls.append({"agent": agent, "items": items, "ctx": context, "built_with": dict(context.built_with)})
        return SimpleNamespace(final_output=await answers[len(calls) - 1](agent, items, context, hooks))

    async def fake_usage():
        return snapshot

    monkeypatch.setattr(chat.Runner, "run", fake_run)
    monkeypatch.setattr(chat, "usage", fake_usage)

    async def main():
        parsed = None if plan is None else parse_plan(plan)
        job = start_job(chat.run_turn, "Hydroponics for a beginner", messages(*history), parsed, settings or {})
        if stop_after is not None:
            await asyncio.sleep(stop_after)
            job.stop()
        return [(e.kind, e.data) async for e in job.stream()]

    return asyncio.run(main()), calls


def kinds(got):
    return [kind for kind, _ in got]


# ---- what the mapper reads

def context(plan=None, **settings) -> Context:
    clamped = clamp(settings)
    return Context(settings=clamped, keeper=Keeper(clamped), plan=plan)


def messages(*raw) -> list[ChatMessage]:
    return [ChatMessage.model_validate(m) for m in raw]


def test_questions_are_counted_from_the_mappers_replies():
    said = {"role": "mapper", "text": "Here is a syllabus.", "asks_question": False, "cards": ""}
    assert count_question_rounds(messages(YOU, ASKED, ASKED, said)) == 2


def test_the_mapper_reads_the_chat_then_this_message_with_settings_usage_and_questions_left():
    items = turn_input(context(), "Yes, a beginner", messages(YOU, ASKED), QUIET)
    assert [i["role"] for i in items] == ["user", "assistant", "user"] and items[1]["content"] == "Are you a beginner?"
    last = items[-1]["content"]
    assert "youtube_searches=12" in last and "tavily_credits=24" in last
    assert "YouTube searches today 10 of 90" in last and "Tavily credits this month 220 of 1000" in last
    assert "Clarifying questions left: 2." in last and "Propose the syllabus now" not in last
    assert last.endswith("Learner: Yes, a beginner")


def test_with_no_questions_left_the_mapper_is_told_to_propose():
    asked_more = messages(ASKED, ASKED)   # the learner lowered the setting after two questions
    last = turn_input(context(question_rounds=1), "ok", asked_more, QUIET)[-1]["content"]
    assert "Clarifying questions left: 0. Propose the syllabus now." in last


def test_with_a_map_there_is_no_question_count_and_unread_usage_says_unknown():
    unread = {**QUIET, "youtube_today": None, "tavily_month": None}
    last = turn_input(context(plan=EXAMPLE), "Hide web results", [], unread)[-1]["content"]
    assert "Clarifying questions" not in last
    assert "YouTube searches today unknown" in last and "Tavily credits this month unknown" in last


def test_the_mapper_remembers_the_cards_it_showed_before_approve():
    said = describe_cards([syllabus_card("Water", "Roots"), {"kind": "settings", "settings": [], "filters": []}])
    assert said.startswith("A syllabus card: Hydroponics, focused scope, for this learner: A beginner growing herbs. "
                           "Topics in order: Water; Roots (after Water).")
    assert 'A settings card: {"settings": [], "filters": []}.' in said
    shown = {"role": "mapper", "text": "See the card.", "asks_question": False, "cards": said}
    items = turn_input(context(), "Drop Roots", messages(YOU, shown), QUIET)
    assert items[1]["content"] == f"See the card.\n(Shown with this reply: {said})"


# ---- the near-limit card

def test_topics_marked_known_arent_counted_as_research():
    card = syllabus_card("Water", "Roots", "Light")
    card["plan"]["nodes"][0]["known"] = True
    assert chat.topics_to_research(None, [card]) == 2



def test_a_build_that_wont_fit_gets_a_card_lowering_youtube_and_tavily():
    card = near_limit_card(clamp({}), BUSY, topics=12)
    assert card["settings"] == [{"setting": "youtube_searches", "value": 4}, {"setting": "tavily_credits", "value": 8}]
    assert card["note"] == "YouTube has 4 searches left today; Tavily has 9 credits left this month."


@pytest.mark.parametrize("settings, snapshot, topics", [
    ({}, QUIET, 12),                                                  # plenty left
    ({}, {**BUSY, "youtube_today": 78, "tavily_month": 976}, 12),     # exactly enough: 12 searches, 24 credits
    ({}, {**BUSY, "youtube_today": 80, "tavily_month": 990}, 4),      # a small build fits
    ({}, BUSY, 0),                                                    # nothing to research
    ({"testing": True}, BUSY, 12),                                    # Testing mode searches neither
    ({}, {**BUSY, "youtube_today": None, "tavily_month": None}, 12),  # usage unknown
])
def test_no_card_when_the_build_fits_or_the_usage_is_unknown(settings, snapshot, topics):
    assert near_limit_card(clamp(settings), snapshot, topics) is None


# ---- a whole turn

def test_a_turn_sends_its_cards_then_its_reply_with_the_cards_in_words(monkeypatch):
    got, calls = run_chat(monkeypatch, proposes(syllabus_card("Water", "Roots")))
    assert kinds(got) == ["card", "reply", "end"] and got[0][1]["kind"] == "syllabus"
    assert got[1][1]["text"] == "See the card." and not got[1][1]["asks_question"]
    assert got[1][1]["cards"].startswith("A syllabus card: Hydroponics") and got[-1][1] == {"status": "done"}


def test_a_question_is_sent_as_a_question_with_no_card(monkeypatch):
    got, _ = run_chat(monkeypatch, reply("Are you a beginner?", asks_question=True), snapshot=BUSY)
    assert kinds(got) == ["reply", "end"] and got[0][1]["asks_question"] and got[0][1]["cards"] == ""


def test_near_a_limit_a_syllabus_comes_with_the_card_lowering_it(monkeypatch):
    got, _ = run_chat(monkeypatch, proposes(TWELVE), snapshot=BUSY)
    cards = [data for kind, data in got if kind == "card"]
    assert [c["kind"] for c in cards] == ["syllabus", "settings"] and "4 searches left today" in cards[1]["note"]
    assert "A settings card" in got[-2][1]["cards"]   # the mapper will know it was shown


def test_the_credits_this_turns_outline_searches_spent_count(monkeypatch):
    async def searches_then_proposes(agent, items, ctx, hooks):
        await ctx.keeper.take("tavily_credits")   # one outline search
        return await proposes(TWELVE)(agent, items, ctx, hooks)

    got, _ = run_chat(monkeypatch, searches_then_proposes, snapshot={**QUIET, "tavily_month": 976})   # 24 left
    cards = [data for kind, data in got if kind == "card"]
    assert cards[1]["settings"] == [{"setting": "tavily_credits", "value": 22}]


@pytest.mark.parametrize("card, near", [
    ({"kind": "changes", "changes": ADD_TOPIC}, True),      # adds a topic to research
    ({"kind": "changes", "changes": MARK_KNOWN}, False),    # researches nothing
    ({"kind": "settings", "settings": [{"setting": "arxiv_calls", "value": 0}], "filters": []}, False),
])
def test_near_a_limit_only_cards_that_lead_to_research_bring_the_card(monkeypatch, card, near):
    got, _ = run_chat(monkeypatch, proposes(card), plan=EXAMPLE, snapshot={**BUSY, "youtube_today": 90})
    assert [data["kind"] for kind, data in got if kind == "card"] == [card["kind"]] + (["settings"] if near else [])
    assert got[-1][1] == {"status": "done"}


def test_before_a_map_a_reply_without_a_question_or_card_gets_one_more_go(monkeypatch):
    claims = reply("Here is your map.", asks_question=False)
    got, calls = run_chat(monkeypatch, claims, proposes(syllabus_card("Water")))
    assert len(calls) == 2 and calls[1]["items"][-2:] == [{"role": "assistant", "content": "Here is your map."},
                                                          {"role": "user", "content": NO_CARD}]
    assert kinds(got) == ["card", "reply", "end"] and got[0][1]["kind"] == "syllabus"


@pytest.mark.parametrize("answer, plan", [
    (reply("Are you a beginner?", asks_question=True), None),   # a question
    (proposes(syllabus_card("Water")), None),                    # a card
    (reply("Done.", asks_question=False), EXAMPLE),              # there is a map
])
def test_no_second_go_after_a_question_or_a_card_or_once_there_is_a_map(monkeypatch, answer, plan):
    _, calls = run_chat(monkeypatch, answer, plan=plan)
    assert len(calls) == 1


def test_with_no_questions_left_the_second_go_only_asks_for_the_syllabus(monkeypatch):
    claims = reply("Here is your map.", asks_question=False)
    _, calls = run_chat(monkeypatch, claims, proposes(syllabus_card("Water")), settings={"question_rounds": 0})
    assert calls[1]["items"][-1] == {"role": "user", "content": NO_CARD_LAST}


def test_the_second_go_fits_in_the_total_time_and_leaves_no_row_running(monkeypatch):
    monkeypatch.setitem(chat.TIMEOUTS, "mapper_total_s", 50)
    clock = iter([0, 0, 30])   # the turn starts, the first go starts, the second go starts 30 s later

    def monotonic():
        return next(clock)

    monkeypatch.setattr(chat, "time", SimpleNamespace(monotonic=monotonic))
    limits = recorded_limits(monkeypatch)
    claims = reply("Here is your map.", asks_question=False)
    got, _ = run_chat(monkeypatch, claims, fails(asyncio.TimeoutError()))
    rows = [data for kind, data in got if kind == "row"]
    assert limits == [50, 20] and rows[-1]["to"] is not None and got[-1][1] == {"status": "done"}


def test_if_the_second_go_fails_the_first_reply_stands(monkeypatch):
    got, calls = run_chat(monkeypatch, reply("Here is your map.", asks_question=False), fails(asyncio.TimeoutError()))
    assert len(calls) == 2 and got[-2][1]["text"] == "Here is your map." and got[-1][1] == {"status": "done"}
    assert [data["error"] for kind, data in got if kind == "row"][-1] == "it took too long"


def test_a_failed_reply_is_retried_once_with_another_seed_which_a_syllabus_records(monkeypatch):
    got, calls = run_chat(monkeypatch, fails(RuntimeError("Vertex 503")), proposes(syllabus_card("Water")))
    assert [c["agent"].model_settings.extra_args["seed"] for c in calls] == [7, 8]
    assert calls[1]["agent"].model_settings.extra_args == {**mapper(clamp({})).model_settings.extra_args, "seed": 8}
    assert [c["built_with"]["seed"] for c in calls] == [7, 8]
    assert kinds(got)[-3:] == ["card", "reply", "end"] and got[-1][1] == {"status": "done"}


def test_a_failed_try_leaves_no_activity_row_running(monkeypatch):
    got, _ = run_chat(monkeypatch, fails(RuntimeError("Vertex 503")), reply())
    rows = [data for kind, data in got if kind == "row"]
    assert [(r["row"], r["to"] is None) for r in rows] == [(1, True), (1, False)]
    assert rows[1]["error"] == "RuntimeError: Vertex 503"


def test_no_retry_once_a_card_was_made_so_it_isnt_repeated(monkeypatch):
    got, calls = run_chat(monkeypatch, fails(RuntimeError("Vertex 503"), card=syllabus_card("Water")), reply())
    assert len(calls) == 1 and kinds(got)[-3:] == ["card", "reply", "end"]
    assert got[-2][1]["text"] == "Here is what I have so far."


def test_out_of_turns_is_not_retried(monkeypatch):
    got, calls = run_chat(monkeypatch, fails(MaxTurnsExceeded("Max turns (6) exceeded")), reply())
    assert len(calls) == 1 and got[-1][1] == {"status": "failed",
                                              "error": "it ran out of turns"}
    assert [data["error"] for kind, data in got if kind == "row"][-1] == "it ran out of turns"


def test_with_no_answer_and_no_card_the_turn_fails_with_the_reason(monkeypatch):
    got, calls = run_chat(monkeypatch, fails(RuntimeError("Vertex 503")), fails(asyncio.TimeoutError()))
    assert len(calls) == 2 and got[-1][1] == {"status": "failed",
                                              "error": "it took too long"}


@pytest.mark.parametrize("plan, last, card", [
    (None, asyncio.TimeoutError(), {"setting": "mapper_search_s", "value": 120}),   # 90 s before a map can go higher
    (EXAMPLE, asyncio.TimeoutError(), None),   # 60 s with a map is already its most
    (None, RuntimeError("Vertex 503"), None),  # the last try didn't run out of time
    (None, MaxTurnsExceeded("Max turns (6) exceeded"), None),   # nor here: it ran out of turns
])
def test_a_failed_turn_is_told_in_words_with_a_card_for_more_time_when_its_limit_can_go_higher(monkeypatch, plan,
                                                                                                 last, card):
    got, _ = run_chat(monkeypatch, fails(asyncio.TimeoutError()), fails(last), plan=plan)
    failed = dict(got)["failed"]
    assert got[-1][0] == "end" and failed["text"].startswith("I couldn't answer that message (")
    if card:
        assert failed["card"]["settings"] == [card] and failed["cards"].startswith("A settings card")
    else:
        assert failed["card"] is None and failed["cards"] == ""


def test_the_retries_setting_can_turn_the_retry_off(monkeypatch):
    got, calls = run_chat(monkeypatch, fails(RuntimeError("Vertex 503")), reply(), settings={"retries": 0})
    assert len(calls) == 1 and got[-1][1]["status"] == "failed"


def test_stop_ends_the_turn_and_its_running_row(monkeypatch):
    got, _ = run_chat(monkeypatch, hangs(), stop_after=0.05)
    rows = [data for kind, data in got if kind == "row"]
    assert [r["to"] is None for r in rows] == [True, False] and got[-1][1] == {"status": "stopped"}


@pytest.mark.parametrize("history, cap", [((), 4), ((YOU,), 4), ((ASKED,), 1)])
def test_after_the_mappers_first_reply_a_message_gets_fewer_outline_searches(monkeypatch, history, cap):
    _, calls = run_chat(monkeypatch, reply(), history=history)
    assert calls[0]["ctx"].settings["outline_searches"] == cap


def test_a_syllabus_records_the_model_it_was_made_with(monkeypatch):
    _, calls = run_chat(monkeypatch, reply(), settings={"mapper_model": "flash"})
    assert calls[0]["built_with"] == {"model": "gemini-3.5-flash", "temperature": 1.0, "seed": 7}


def recorded_limits(monkeypatch) -> list:
    real_wait_for = asyncio.wait_for
    limits = []

    async def wait_for(awaitable, timeout):
        limits.append(timeout)
        return await real_wait_for(awaitable, timeout)

    monkeypatch.setattr(chat.asyncio, "wait_for", wait_for)
    return limits


@pytest.mark.parametrize("plan, limit", [(None, 90), (EXAMPLE, 60)])   # the first syllabus searches outlines
def test_the_time_limit_is_longer_before_there_is_a_map(monkeypatch, plan, limit):
    limits = recorded_limits(monkeypatch)
    run_chat(monkeypatch, reply(), plan=plan)
    assert limits == [limit]


def test_both_tries_fit_in_the_total_time(monkeypatch):
    monkeypatch.setitem(chat.TIMEOUTS, "mapper_total_s", 50)
    clock = iter([0, 0, 30])   # the turn starts, the first try starts, the retry starts 30 s later

    def monotonic():
        return next(clock)

    monkeypatch.setattr(chat, "time", SimpleNamespace(monotonic=monotonic))
    limits = recorded_limits(monkeypatch)
    run_chat(monkeypatch, fails(RuntimeError("Vertex 503")), reply())
    assert limits == [50, 20]
