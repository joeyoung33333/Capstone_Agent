"""Tests for tools/tools.py: each tool called the way the Agents SDK calls it (JSON in, JSON out), with fake searches,
so no network calls.
"""

import asyncio
import json
import time
from pathlib import Path

import pytest
from agents.tool_context import ToolContext

from config import GO_TO_SITES, OUTLINE_SITES, TIMEOUTS, clamp
from plan import parse_plan
from tools import budget, tools
from tools.budget import USED_UP, Keeper
from tools.search import Result, SearchError, Video
from tools.tools import Context, TopicBrief

EXAMPLE = parse_plan((Path(__file__).parent.parent / "documentation" / "plan_example.json").read_text())
BUILT_WITH = {"model": "gemini-3.5-flash-lite", "temperature": 0, "seed": 7}
TWO_TOPICS = [{"node_id": "n04", "query": "plant nutrition"}, {"node_id": "n05", "query": "growing media"}]


@pytest.fixture(autouse=True)
def counts_in_a_test_file(monkeypatch, tmp_path):
    """YouTube's daily count goes to a file of the test's own."""
    monkeypatch.setattr(budget, "ON_CLOUD_RUN", False)
    monkeypatch.setattr(budget, "LOCAL_COUNTS", tmp_path / "counts.json")
    monkeypatch.setattr(budget, "counts_lock", asyncio.Lock())


def context(plan=EXAMPLE, **settings) -> Context:
    clamped = clamp(settings)
    return Context(settings=clamped, keeper=Keeper(clamped), plan=plan, built_with=BUILT_WITH)


def call(tool, ctx: Context, **args):
    """Call a tool as the SDK does, with JSON arguments; its answer, read back from JSON."""
    text = json.dumps(args)
    tool_context = ToolContext(context=ctx, tool_name=tool.name, tool_call_id="call-1", tool_arguments=text)
    return json.loads(asyncio.run(tool.on_invoke_tool(tool_context, text)))


def fake(monkeypatch, name: str, answer) -> list:
    """Replace a search with one that answers with answer(*args), or raises it if it's an exception; returns the list
    of the arguments of each call.
    """
    asked = []

    async def search(*args):
        asked.append(args)
        found = answer(*args)
        if isinstance(found, Exception):
            raise found
        return found

    monkeypatch.setattr(tools, name, search)
    return asked


def articles(words: str, count: int, site: str = "wikipedia.org") -> list[Result]:
    host = "en.wikipedia.org/wiki" if site == "wikipedia.org" else site
    return [Result(site, "article", f"https://{host}/{words.replace(' ', '_')}_{n}", f"{words} {n}", "text")
            for n in range(count)]


# ---- researchers: articles

def test_each_topics_results_come_under_ids_that_lead_back_to_the_result(monkeypatch):
    asked = fake(monkeypatch, "tavily_search", lambda query, sites: articles(query, 3))
    ctx = context()
    answer = call(tools.search_articles, ctx, topics=TWO_TOPICS)
    assert asked == [("plant nutrition", GO_TO_SITES), ("growing media", GO_TO_SITES)]
    assert [a["node_id"] for a in answer] == ["n04", "n05"]
    assert [r["id"] for a in answer for r in a["results"]] == ["r1", "r2", "r3", "r4", "r5", "r6"]
    assert answer[1]["results"][0] == {"id": "r4", "type": "article", "source": "wikipedia.org",
                                       "title": "growing media 0", "text": "text"}
    assert ctx.found["r4"].url == "https://en.wikipedia.org/wiki/growing_media_0"


def test_too_few_articles_on_the_go_to_sites_adds_an_open_web_search(monkeypatch):
    def answer(query, sites):   # the go-to sites give one article three times: too few once repeats are dropped
        return articles(query, 1) * 3 if sites else articles(query, 1) + articles("elsewhere", 2, "example.com")

    asked = fake(monkeypatch, "tavily_search", answer)
    ctx = context()
    found = call(tools.search_articles, ctx, topics=TWO_TOPICS[:1])[0]["results"]
    assert asked == [("plant nutrition", GO_TO_SITES), ("plant nutrition", None)]
    assert [r["title"] for r in found] == ["plant nutrition 0", "elsewhere 0", "elsewhere 1"]   # the repeat dropped
    assert ctx.keeper.used["tavily_credits"] == 2


def test_a_topic_searched_again_this_round_gets_the_same_answer_free(monkeypatch):
    asked = fake(monkeypatch, "tavily_search", lambda query, sites: articles(query, 3))
    ctx = context()
    first = call(tools.search_articles, ctx, topics=TWO_TOPICS)
    assert call(tools.search_articles, ctx, topics=TWO_TOPICS[::-1]) == first[::-1]
    assert len(asked) == 2 and ctx.keeper.used["tavily_credits"] == 2


def test_a_topic_listed_twice_is_searched_once(monkeypatch):
    asked = fake(monkeypatch, "tavily_search", lambda query, sites: articles(query, 3))
    answer = call(tools.search_articles, context(), topics=TWO_TOPICS[:1] * 2)
    assert len(asked) == 1 and answer[0] == answer[1]


def test_a_topic_over_the_budget_gets_the_budget_message(monkeypatch):
    fake(monkeypatch, "tavily_search", lambda query, sites: articles(query, 3))
    topics = TWO_TOPICS + [{"node_id": "n06", "query": "nutrient solutions"}]
    answer = call(tools.search_articles, context(tavily_credits=2), topics=topics)
    assert [a.get("error") for a in answer] == [None, None, USED_UP]


def test_a_failed_or_odd_reply_fails_only_its_own_topic(monkeypatch):
    def answer(query, sites):
        if query == "down":
            return SearchError("Tavily", "rate limit" if sites else "down")
        return KeyError("results") if query == "odd" else articles("fine", 3)

    asked = fake(monkeypatch, "tavily_search", answer)
    topics = [{"node_id": f"n0{i}", "query": q} for i, q in enumerate(["down", "odd", "fine"], start=1)]
    answer = call(tools.search_articles, context(), topics=topics)
    assert [a.get("error") for a in answer] == ["Tavily: rate limit", "failed", None]
    assert len(answer[2]["results"]) == 3 and ("down", None) in asked   # the open web was tried too


def test_a_search_that_runs_too_long_times_out(monkeypatch):
    async def slow(query, sites):
        await asyncio.sleep(1)

    monkeypatch.setattr(tools, "tavily_search", slow)
    ctx = context()
    ctx.settings["tool_s"] = 0.01
    assert call(tools.search_articles, ctx, topics=TWO_TOPICS[:1]) == [{"node_id": "n04", "error": "timed out"}]


def test_arguments_that_dont_fit_are_reported_to_the_agent():
    answer = call(tools.search_articles, context(), topics=[{"node_id": "n04"}])
    assert answer == {"error": "Invalid JSON input for tool search_articles"}


def test_the_time_limits_set_on_tools():
    assert tools.search_syllabi.timeout_seconds == TIMEOUTS["search_syllabi_s"]
    assert tools.research_topics.timeout_seconds is None   # each researcher's limit and the build's bound it


# ---- researchers: videos, courses, papers

def video(n: int) -> Result:
    return Result("youtube.com", "video", f"https://www.youtube.com/watch?v=video{n:06d}", f"Video {n}", "short")


def test_videos_are_checked_once_for_the_group_and_only_usable_ones_kept(monkeypatch):
    searches = fake(monkeypatch, "youtube_search", lambda query: [video(1), video(2)] if "nutrition" in query
                    else [video(3), video(4)])
    checked = {"video000001": Video(True, "Video 1, from the check", "the full description"),
               "video000002": Video(False, "A short clip", ""),
               "video000003": Video(True, "Video 3", "")}                  # video 4 is gone
    checks = fake(monkeypatch, "youtube_check", lambda ids: checked)
    answer = call(tools.search_videos, context(), topics=TWO_TOPICS)
    assert len(searches) == 2 and checks == [(["video000001", "video000002", "video000003", "video000004"],)]
    assert [[r["title"] for r in a["results"]] for a in answer] == [["Video 1, from the check"], ["Video 3"]]
    assert answer[0]["results"][0]["text"] == "the full description"


def test_a_link_without_a_video_id_is_left_out_of_the_check(monkeypatch):
    odd = Result("youtube.com", "video", "https://www.youtube.com/watch?v=short", "Odd", "")
    fake(monkeypatch, "youtube_search", lambda query: [video(1), odd])
    checks = fake(monkeypatch, "youtube_check", lambda ids: {"video000001": Video(True, "Video 1", "")})
    answer = call(tools.search_videos, context(), topics=TWO_TOPICS[:1])
    assert checks == [(["video000001"],)] and [r["title"] for r in answer[0]["results"]] == ["Video 1"]


def test_when_the_video_check_fails_the_searched_videos_are_kept(monkeypatch):
    fake(monkeypatch, "youtube_search", lambda query: [video(1)])
    fake(monkeypatch, "youtube_check", lambda ids: SearchError("YouTube", "down"))
    answer = call(tools.search_videos, context(), topics=TWO_TOPICS[:1])
    assert [r["title"] for r in answer[0]["results"]] == ["Video 1"]


def test_youtube_searches_count_toward_the_builds_budget(monkeypatch):
    fake(monkeypatch, "youtube_search", lambda query: [video(1)])
    fake(monkeypatch, "youtube_check", lambda ids: {"video000001": Video(True, "Video 1", "")})
    answer = call(tools.search_videos, context(youtube_searches=1), topics=TWO_TOPICS)
    assert [a.get("error") for a in answer] == [None, USED_UP]


def test_unreachable_stored_counts_fail_only_the_youtube_searches(monkeypatch):
    def unreachable():
        raise RuntimeError("bucket unreachable")

    monkeypatch.setattr(budget, "load_counts", unreachable)
    searched = fake(monkeypatch, "youtube_search", lambda query: [video(1)])
    answer = call(tools.search_videos, context(), topics=TWO_TOPICS)
    assert answer == [{"node_id": "n04", "error": "failed"}, {"node_id": "n05", "error": "failed"}] and searched == []


def test_a_stuck_bucket_fails_the_youtube_search_at_the_time_limit(monkeypatch):
    def stuck():
        time.sleep(0.5)
        return {}

    monkeypatch.setattr(budget, "load_counts", stuck)
    searched = fake(monkeypatch, "youtube_search", lambda query: [video(1)])
    ctx = context()
    ctx.settings["tool_s"] = 0.05
    answer = call(tools.search_videos, ctx, topics=TWO_TOPICS[:1])
    assert answer == [{"node_id": "n04", "error": "timed out"}] and searched == []
    assert ctx.keeper.used["youtube_searches"] == 0


def test_courses_come_from_mit_learn_within_the_budget(monkeypatch):
    course = Result("learn.mit.edu", "course", "https://learn.mit.edu/courses/x", "Soil Science", "")
    fake(monkeypatch, "mit_learn_search", lambda query: [course])
    answer = call(tools.search_courses, context(mit_learn_calls=1), topics=TWO_TOPICS)
    assert answer[0]["results"][0]["title"] == "Soil Science" and answer[1]["error"] == USED_UP


@pytest.mark.parametrize("hugging_face, titles", [(False, ["arXiv paper"]), (True, ["arXiv paper", "HF paper"])])
def test_papers_come_from_arxiv_and_from_hugging_face_only_for_ai_subjects(monkeypatch, hugging_face, titles):
    fake(monkeypatch, "arxiv_search", lambda query: [Result("arxiv.org", "paper", "https://arxiv.org/abs/1",
                                                            "arXiv paper", "")])
    asked = fake(monkeypatch, "hf_papers_search", lambda query: [Result("huggingface.co", "paper",
                                                                        "https://huggingface.co/papers/2", "HF paper",
                                                                        "")])
    answer = call(tools.search_papers, context(arxiv_calls=1, hugging_face_calls=1), topics=TWO_TOPICS,
                  hugging_face=hugging_face)
    assert [r["title"] for r in answer[0]["results"]] == titles
    assert len(asked) == (1 if hugging_face else 0)
    assert answer[1]["error"] == USED_UP


# ---- the mapper's tools

def test_search_syllabi_reads_outline_sites_and_courses_within_its_budget(monkeypatch):
    asked = fake(monkeypatch, "tavily_search", lambda query, sites: articles("Hydroponics", 2))
    fake(monkeypatch, "mit_learn_search", lambda query: SearchError("MIT Learn", "down"))
    ctx = context(outline_searches=1)
    answer = call(tools.search_syllabi, ctx, subject="hydroponics")
    assert asked == [("hydroponics", OUTLINE_SITES)]
    assert answer == {"outlines": [{"title": "Hydroponics 0", "source": "wikipedia.org", "text": "text"},
                                   {"title": "Hydroponics 1", "source": "wikipedia.org", "text": "text"}],
                      "courses": {"error": "MIT Learn: down"}}
    assert call(tools.search_syllabi, ctx, subject="hydroponics") == {"error": USED_UP} and len(asked) == 1


def test_search_syllabi_makes_no_tavily_search_in_testing_mode(monkeypatch):
    asked = fake(monkeypatch, "tavily_search", lambda query, sites: articles("Hydroponics", 2))
    fake(monkeypatch, "mit_learn_search", lambda query: [])
    answer = call(tools.search_syllabi, context(testing=True), subject="hydroponics")
    assert answer == {"outlines": {"error": USED_UP}, "courses": []} and asked == []
    assert call(tools.search_syllabi, context(mit_learn_calls=0), subject="hydroponics")["courses"] == {"error": USED_UP}


def syllabus(*names: str, prerequisite: str = "") -> dict:
    topics = [{"name": n, "description": f"About {n}", "prerequisites": []} for n in names]
    if prerequisite:
        topics[-1]["prerequisites"] = [prerequisite]
    return {"name": "Hydroponics", "scope": "focused", "learner": "A beginner growing herbs at home", "topics": topics,
            "known": [], "include": [], "exclude": [],
            "pasted_topics": [], "hidden_sources": []}


def test_a_syllabus_that_holds_together_becomes_a_card_with_its_new_plan():
    ctx = context(plan=None)
    answer = call(tools.propose_syllabus, ctx, syllabus=syllabus("Water", "Light", "Roots", "Systems",
                                                                 prerequisite="Roots"))
    assert "shown" in answer and len(ctx.cards) == 1 and ctx.cards[0]["kind"] == "syllabus"
    new = ctx.cards[0]["plan"]
    assert [t["name"] for t in new["nodes"]] == ["Water", "Light", "Roots", "Systems"]
    assert new["nodes"][3]["parent_ids"] == ["n03"] and new["built_with"] == BUILT_WITH


@pytest.mark.parametrize("proposal, settings, problem", [
    (syllabus("Water", "Light", "Roots", "Systems", "Pests"), {"topics": 4}, "the settings allow at most 4"),
    (syllabus("Water", "Light", "Roots", "Systems", prerequisite="Soil"), {}, "Soil, which isn't a topic"),
])
def test_a_syllabus_with_problems_gets_them_back_and_no_card(proposal, settings, problem):
    ctx = context(plan=None, **settings)
    answer = call(tools.propose_syllabus, ctx, syllabus=proposal)
    assert problem in " ".join(answer["problems"]) and ctx.cards == []


@pytest.mark.parametrize("tool, args, problem", [
    (tools.propose_syllabus, {"syllabus": syllabus("Water", "Light", "Roots")}, "topics: List should have at least 4"),
    (tools.propose_syllabus, {"syllabus": syllabus("Water", "Light", "Roots", " ")}, "can't be blank"),
    (tools.propose_changes, {"changes": [{"op": "mark_known", "node_id": "n04", "known": "yes"}]},
     "Change 1, known: Input should be a valid boolean"),
    (tools.propose_changes, {"changes": []}, "Propose at least one change."),
    (tools.propose_settings, {"card": {"settings": [], "filters": [{"filter": "paper"}]}},
     "filters[0].shown: Field required"),
    (tools.propose_settings, {"card": {"settings": [], "filters": []}}, "Propose at least one change."),
])
def test_proposals_that_dont_fit_get_plan_problems_back_and_no_card(tool, args, problem):
    ctx = context()
    answer = call(tool, ctx, **args)
    assert problem in " ".join(answer["problems"]) and ctx.cards == []


def test_changes_that_can_be_made_become_one_card():
    ctx = context()
    before = ctx.plan.model_dump()
    changes = [{"op": "mark_known", "node_id": "n04", "known": True},
               {"op": "hide_source", "source_id": "web", "hidden": True}]
    assert "shown" in call(tools.propose_changes, ctx, changes=changes)
    assert ctx.cards == [{"kind": "changes", "changes": changes}]
    assert ctx.plan.model_dump() == before   # only Apply changes the plan


@pytest.mark.parametrize("plan, problem", [(None, "There's no map yet"), (EXAMPLE, "There is no topic n99")])
def test_changes_that_cant_be_made_get_their_problems_back_and_no_card(plan, problem):
    ctx = context(plan=plan)
    answer = call(tools.propose_changes, ctx, changes=[{"op": "mark_known", "node_id": "n99", "known": True}])
    assert problem in " ".join(answer["problems"]) and ctx.cards == []


def test_settings_and_filters_that_fit_become_one_card():
    ctx = context()
    card = {"settings": [{"setting": "youtube_searches", "value": 6}, {"setting": "hugging_face_calls", "value": 0},
                         {"setting": "build_s", "value": 120}, {"setting": "mapper_model", "value": "flash"}],
            "filters": [{"filter": "paper", "shown": False}, {"filter": "youtube.com", "shown": False}]}
    assert "shown" in call(tools.propose_settings, ctx, card=card)
    assert ctx.cards == [{"kind": "settings", **card}]
    assert ctx.settings["youtube_searches"] == 12   # only Apply changes them


@pytest.mark.parametrize("settings, change, problem", [
    ({}, {"setting": "colour", "value": 1}, "colour isn't a setting."),
    ({}, {"setting": "youtube_searches", "value": 30}, "youtube_searches takes a whole number from 0 to 24, not 30."),
    ({}, {"setting": "tavily_credits", "value": 7}, "from 0 to 48, in steps of 2, not 7."),
    ({}, {"setting": "retries", "value": True}, "retries takes a whole number from 0 to 1, not true."),
    ({}, {"setting": "youtube_searches", "value": "6"}, 'youtube_searches takes a whole number from 0 to 24, not "6".'),
    ({}, {"setting": "testing", "value": "yes"}, 'testing takes true or false, not "yes".'),
    ({}, {"setting": "mapper_model", "value": "gpt"}, 'mapper_model takes one of flash-lite, flash, not "gpt".'),
    ({"testing": True}, {"setting": "topics", "value": 12}, "topics is locked while Testing mode is on."),
    ({"testing": True}, {"setting": "scope", "value": "standard"}, "scope is locked while Testing mode is on."),
    ({}, {"setting": "theme", "value": "blue"}, 'theme takes one of onyx, pearl, not "blue".'),
])
def test_settings_that_dont_fit_get_their_problems_back_and_no_card(settings, change, problem):
    ctx = context(**settings)
    answer = call(tools.propose_settings, ctx, card={"settings": [change], "filters": []})
    assert problem in " ".join(answer["problems"]) and ctx.cards == []


@pytest.mark.parametrize("testing, changes, problems", [
    (False, [("testing", True), ("topics", 12)], ["topics is locked while Testing mode is on."]),   # turned on here
    (True, [("testing", False), ("topics", 12)], None),   # turned off in the same card
    (True, [("arxiv_calls", 6)], None),                  # not one Testing mode sets
])
def test_testing_mode_locks_its_settings_as_the_card_leaves_it(testing, changes, problems):
    card = {"settings": [{"setting": name, "value": value} for name, value in changes], "filters": []}
    answer = call(tools.propose_settings, context(testing=testing), card=card)
    assert answer.get("problems") == problems


def test_the_look_and_the_scope_can_be_proposed():
    ctx = context()
    look = [("theme", "pearl"), ("glass", 30), ("celebrations", False), ("scope", "standard")]
    card = {"settings": [{"setting": name, "value": value} for name, value in look], "filters": []}
    assert "shown" in call(tools.propose_settings, ctx, card=card) and ctx.cards[0]["settings"] == card["settings"]


def test_a_filter_that_isnt_one_gets_the_list_of_filters_back():
    ctx = context()
    answer = call(tools.propose_settings, ctx, card={"settings": [], "filters": [{"filter": "podcast", "shown": True}]})
    assert answer["problems"][0].startswith("podcast isn't a filter; the filters are not_started, in_progress")
    assert ctx.cards == []


def test_read_plan_gives_the_topics_with_their_ids_status_and_resources():
    answer = call(tools.read_plan, context())
    assert [t["node_id"] for t in answer["topics"]] == [t.node_id for t in EXAMPLE.nodes]
    first, researched = answer["topics"][0], answer["topics"][4]
    assert first["known"] and first["status"] == "completed" and first["resources"] is None
    assert researched["node_id"] == "n06" and len(researched["resources"]) == 3 and researched["questions"] == 3
    assert set(researched["resources"][0]) == {"resource_id", "type", "name", "hidden"}
    assert call(tools.read_plan, context(plan=None)) == {"error": "There's no map yet."}


# ---- the lead's and the judge's tools

@pytest.mark.parametrize("researchers, ids, groups", [
    (3, ["n01", "n03", "n04", "n05", "n06"], [["n01", "n03"], ["n04", "n05"], ["n06"]]),
    (2, ["n01", "n03", "n04", "n05"], [["n01", "n03"], ["n04", "n05"]]),
    (3, ["n04", "n05", "n04"], [["n04"], ["n05"]]),   # a topic listed twice is researched once
    (2, ["n04", "n05", "n04"], [["n04"], ["n05"]]),   # and doesn't count toward the groups' size
    (3, ["n04", "n06", "n05"], [["n04"], ["n05"]]),   # a topic outside the round is dropped (a redo would wipe it)
])
def test_research_topics_splits_the_leads_topics_in_order_among_the_researchers(researchers, ids, groups):
    ran = []

    async def research_all(given):
        ran.append(given)
        return json.dumps({"researched": ids})

    ctx = context(researchers=researchers)
    ctx.research_all = research_all
    ctx.to_research = {n for group in groups for n in group}   # the round
    topics = [{"node_id": n, "focus": f"focus on {n}"} for n in ids]
    assert call(tools.research_topics, ctx, topics=topics) == {"researched": ids}
    assert [[b.node_id for b in g] for g in ran[0]] == groups
    assert ran[0][0][0] == TopicBrief(node_id=ids[0], focus=f"focus on {ids[0]}")


@pytest.mark.parametrize("topics", [[], [{"node_id": "n1", "focus": "an id not in the map"}]])
def test_research_topics_with_no_topic_of_the_map_researches_nothing_and_can_be_called_again(topics):
    ctx = context()
    assert "Give every topic" in call(tools.research_topics, ctx, topics=topics)["error"]
    assert not ctx.research_started


def test_research_topics_asked_twice_at_once_runs_once():
    ran = []

    async def research_all(groups):
        ran.append(groups)
        await asyncio.sleep(0.01)
        return json.dumps({"researched": ["n04"]})

    async def two_calls(ctx):
        text = json.dumps({"topics": [{"node_id": "n04", "focus": "macronutrients"}]})
        calls = [tools.research_topics.on_invoke_tool(ToolContext(context=ctx, tool_name="research_topics",
                                                                  tool_call_id=f"call-{n}", tool_arguments=text), text)
                 for n in (1, 2)]
        return [json.loads(answer) for answer in await asyncio.gather(*calls)]

    ctx = context()
    ctx.research_all = research_all
    ctx.to_research = {"n04"}
    first, second = asyncio.run(two_calls(ctx))
    assert first == {"researched": ["n04"]} and "already ran this round" in second["error"] and len(ran) == 1
