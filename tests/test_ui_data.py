"""Tests for documentation/ui_design_data.js: the UI design page shows only data in the app's own formats, so the
page can't drift from what plan.py accepts and what the server sends.
"""

import json
from pathlib import Path

import pytest

from plan import apply_changes, check_changes, parse_plan
from workflow.chat import ChatMessage

DOCS = Path(__file__).parent.parent / "documentation"
SOURCE = (DOCS / "ui_design_data.js").read_text()
DATA = json.loads(SOURCE[SOURCE.index("const RECORDED = ") + len("const RECORDED = "):].rstrip().rstrip(";"))
EXAMPLE = json.loads((DOCS / "plan_example.json").read_text())
ROW_KEYS = {"row", "d", "kind", "id", "label", "from", "to", "detail", "input", "output", "error"}
# Each agent's depth, as TraceHooks gives it: researchers run inside the lead's research_topics
DEPTH = {"mapper": 0, "lead": 0, "judge": 0, "r1": 2, "r2": 2, "r3": 2}


def check_row(row):
    # the recorded chat turns predate the rows' input, output and error (step 14b)
    assert ROW_KEYS - {"input", "output", "error"} <= set(row) <= ROW_KEYS and row["kind"] in ("agent", "tool")
    assert row["id"] in DEPTH
    assert row["d"] == DEPTH[row["id"]] + (row["kind"] == "tool")   # a tool call sits one level under its agent
    assert row["to"] is None or row["to"] >= row["from"]


def test_the_plan_is_the_example_and_a_valid_plan():
    assert DATA["plan"] == EXAMPLE
    parse_plan(DATA["plan"])


def first_words(turn):
    return turn["message"][:30]


@pytest.mark.parametrize("turn", DATA["chats"], ids=first_words)
def test_each_chat_turn_is_what_the_page_sends_and_the_server_streams(turn):
    for message in turn["history"]:
        ChatMessage.model_validate(message)
    assert turn["plan"] in (None, "plan_example")
    events = turn["events"]
    assert [e["id"] for e in events] == list(range(1, len(events) + 1))
    assert events[-1] == {"id": len(events), "kind": "end", "data": {"status": "done"}}
    rows = [e["data"] for e in events if e["kind"] == "row"]
    for number in {r["row"] for r in rows}:   # each row is sent when it starts, then again when it ends
        sent = [r for r in rows if r["row"] == number]
        assert len(sent) == 2 and sent[0] == {**sent[1], "to": None} and sent[1]["to"] is not None
    for e in events[:-1]:
        assert e["kind"] in ("row", "card", "reply")
        if e["kind"] == "row":
            check_row(e["data"])
        elif e["kind"] == "reply":
            assert set(e["data"]) == {"text", "asks_question", "cards"}
        elif e["data"]["kind"] == "syllabus":
            parse_plan(e["data"]["plan"])
        else:
            assert e["data"]["kind"] == "changes" and check_changes(parse_plan(EXAMPLE), e["data"]["changes"]) == []


def test_the_chat_asks_a_question_then_proposes_a_syllabus_then_changes():
    cards = [[e["data"]["kind"] for e in turn["events"] if e["kind"] == "card"] for turn in DATA["chats"]]
    first_reply = next(e["data"] for e in DATA["chats"][0]["events"] if e["kind"] == "reply")
    assert cards == [[], ["syllabus"], ["changes"]] and first_reply["asks_question"]


def test_the_recorded_apply_is_the_changes_card_applied_to_the_example():
    card = next(e["data"] for e in DATA["chats"][2]["events"] if e["kind"] == "card")
    plan, research = apply_changes(parse_plan(EXAMPLE), card["changes"])
    recorded = parse_plan(DATA["apply"]["plan"])
    assert DATA["apply"]["research"] == research
    assert recorded.model_dump(exclude={"updated_at"}) == plan.model_dump(exclude={"updated_at"})


def test_the_quota_is_what_get_quota_answers():
    assert set(DATA["quota"]) == {"tavily_month", "tavily_monthly_credits", "youtube_today"}
    assert all(value is None or type(value) is int for value in DATA["quota"].values())


def test_the_build_rows_are_in_the_servers_format():
    rows = DATA["build"]["rows"]
    for row in rows:
        check_row(row)
    assert [r["row"] for r in rows] == list(range(1, len(rows) + 1))


def test_the_recorded_build_is_what_the_server_streamed_for_the_example_plan():
    recorded = DATA["build"]
    before = parse_plan(recorded["plan"])
    assert before.graph_id == EXAMPLE["graph_id"]
    assert recorded["topic_ids"] == [t.node_id for t in before.nodes if not t.known]
    kinds = [e["kind"] for e in recorded["events"]]
    assert set(kinds) <= {"row", "plan", "flagged", "built", "end"} and kinds[-2:] == ["built", "end"]
    for e in recorded["events"]:
        if e["kind"] == "row":
            check_row(e["data"])
        if e["kind"] == "plan":
            parse_plan(e["data"]["plan"])
            assert set(e["data"]["written"]) <= set(recorded["topic_ids"])
    assert [e["at"] for e in recorded["events"]] == sorted(e["at"] for e in recorded["events"])
