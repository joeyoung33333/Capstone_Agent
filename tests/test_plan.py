"""Tests for plan.py on documentation/plan_example.json: reading and checking plans, status, and changing plans
(new plans, Apply, research and the YouTube refresh)."""

import copy
import json
from datetime import datetime, timezone
from pathlib import Path

import pytest

from plan import (PlanError, Topic, apply_changes, check_changes, check_plan, new_plan, next_id, now, old_videos,
                  parse_plan, refresh_videos, status, write_research)

RAW = (Path(__file__).parent.parent / "documentation" / "plan_example.json").read_text()
EXAMPLE = json.loads(RAW)


def example(change=None, data=EXAMPLE) -> dict:
    """A fresh copy of the example plan (or data), changed by change(copy) if given."""
    data = copy.deepcopy(data)
    if change:
        change(data)
    return data


def node(data: dict, node_id: str) -> dict:
    return next(n for n in data["nodes"] if n["node_id"] == node_id)


def problems_of(data) -> list[str]:
    with pytest.raises(PlanError) as e:
        parse_plan(data)
    return e.value.problems


# ---- reading the example

def test_the_example_reads_and_has_no_problems():
    plan = parse_plan(EXAMPLE)
    assert plan.name == "Hydroponics" and len(plan.nodes) == 8
    assert check_plan(plan) == []


def test_the_example_reads_from_raw_json_too():
    assert parse_plan(json.dumps(EXAMPLE)).graph_id == EXAMPLE["graph_id"]
    assert parse_plan(RAW.encode()).graph_id == EXAMPLE["graph_id"]


def test_reading_and_writing_changes_nothing():
    written = json.dumps(parse_plan(EXAMPLE).model_dump(mode="json"), indent=2, ensure_ascii=False)
    assert written == RAW.rstrip("\n")          # the same text: 0 stays 0, never 0.0


# ---- status

def test_example_statuses():
    plan = parse_plan(EXAMPLE)
    assert {t.node_id: status(t, set()) for t in plan.nodes} == {
        "n01": "completed", "n03": "completed",          # marked known
        "n04": "in_progress",                            # one article read
        "n06": "in_progress",                            # an article read and the quiz taken; its video not watched
        "n05": "not_started", "n08": "not_started", "n10": "not_started", "n15": "not_started"}


def topic(**changes) -> Topic:
    """n06 from the example with some fields changed."""
    return Topic.model_validate({**node(EXAMPLE, "n06"), **changes})


def resources(*done_flags, hidden=()):
    """n06's three resources (two articles, then a video) with done and hidden set per resource."""
    out = copy.deepcopy(node(EXAMPLE, "n06")["resources"])
    for r, done in zip(out, done_flags):
        r["done"] = done
    for i in hidden:
        out[i]["hidden"] = True
    return out


def test_every_video_and_the_quiz_complete_a_topic():
    assert status(topic(resources=resources(False, False, True), best_score=0.0), set()) == "completed"   # any score


def test_videos_without_the_quiz_are_in_progress():
    assert status(topic(resources=resources(False, False, True), best_score=None), set()) == "in_progress"


def test_an_article_starts_a_topic_but_never_completes_it():
    assert status(topic(resources=resources(True, True, False), best_score=None), set()) == "in_progress"


def test_hidden_resources_do_not_count():
    assert status(topic(resources=resources(True, False, False, hidden=[0]), best_score=None), set()) == "not_started"
    assert status(topic(resources=resources(False, False, False, hidden=[2]), best_score=0.5), set()) == "completed"


def test_resources_from_a_hidden_source_do_not_count():
    video = node(EXAMPLE, "n06")["resources"][2]["source_id"]
    assert status(topic(resources=resources(False, False, False), best_score=0.5), {video}) == "completed"
    assert status(topic(resources=resources(False, False, True), best_score=None), {video}) == "not_started"


def test_a_quiz_on_a_topic_without_videos_completes_it():
    assert status(topic(resources=None, questions=[], best_score=0.5), set()) == "completed"


def test_nothing_done_is_not_started():
    assert status(topic(resources=resources(False, False, False), best_score=None), set()) == "not_started"


# ---- what parse_plan refuses, and why

def test_not_json_or_not_an_object():
    assert problems_of("not json") == ["The file isn't valid JSON."]
    assert "one JSON object" in problems_of("[1, 2]")[0]


def test_a_missing_field_is_named():
    assert "nodes[4].resources[0].hidden: Field required" in problems_of(example(lambda d: d["nodes"][4]["resources"][0].pop("hidden")))


@pytest.mark.parametrize("change, expected", [
    (lambda d: d.update(next_number="26"), "next_number: Input should be a valid integer"),
    (lambda d: d.update(next_number=26.0), "next_number: Input should be a valid integer"),
    (lambda d: node(d, "n06")["resources"][0].update(hidden="yes"), "nodes[4].resources[0].hidden: Input should be a valid boolean"),
    (lambda d: node(d, "n06")["questions"][0].update(answer_index=True), "nodes[4].questions[0].answer_index: Input should be a valid integer"),
    (lambda d: node(d, "n06").update(best_score=True), "nodes[4].best_score: should be a number"),
    (lambda d: d["built_with"].update(seed="7"), "built_with.seed"),
])
def test_values_of_the_wrong_type_are_refused_not_converted(change, expected):
    found = problems_of(example(change))
    assert any(expected in p for p in found), found


@pytest.mark.parametrize("raw", ['"temperature": NaN', '"temperature": Infinity'])
def test_nan_and_infinity_are_refused(raw):
    text = RAW.replace('"temperature": 0', raw)
    assert problems_of(text) == ["The file isn't valid JSON."]
    data = example(lambda d: d["built_with"].update(temperature=float("nan")))
    assert any("built_with.temperature" in p for p in problems_of(data))


@pytest.mark.parametrize("stamp", ["2026-12-05T20:30:00Z", "2026-12-05T20:30:00.000Z", "2026-12-05T20:30:00+00:00",
                                   "2026-12-05T20:30:00.123456+00:00"])
def test_utc_times_from_browsers_and_python_are_accepted(stamp):
    assert parse_plan(example(lambda d: d.update(updated_at=stamp))).updated_at == stamp


@pytest.mark.parametrize("stamp, expected", [
    ("2026-13-05T20:30:00Z", "isn't a real date and time"),
    ("2026-12-05T20:30:00+05:00", "isn't in the expected format"),      # not UTC
    ("２０２６-12-05T20:30:00Z", "isn't in the expected format"),        # full-width digits
])
def test_other_times_are_refused(stamp, expected):
    assert any(expected in p for p in problems_of(example(lambda d: d.update(updated_at=stamp))))


@pytest.mark.parametrize("bad_id", ["n", "n06-r", "n" + "9" * 5000, "n١٦"])
def test_odd_ids_are_refused_cleanly(bad_id):
    assert any("nodes[0].node_id" in p for p in problems_of(example(lambda d: d["nodes"][0].update(node_id=bad_id))))


def test_a_plan_can_have_at_most_100_topics():
    big = example(lambda d: d.update(nodes=[{**copy.deepcopy(node(d, "n05")), "node_id": f"n{i}", "parent_ids": []}
                                            for i in range(1, 102)], next_number=200))
    assert any(p.startswith("nodes:") for p in problems_of(big))


def test_messages_stay_short_and_one_per_field():
    long_id = problems_of(example(lambda d: d["nodes"][0].update(node_id="n" + "9" * 5000)))
    assert all(len(p) < 200 for p in long_id), long_id
    huge = problems_of(RAW.replace('"temperature": 0', '"temperature": 1e400'))
    assert [p for p in huge if p.startswith("built_with.temperature")] == ["built_with.temperature: should be a number"]


def test_next_number_fits_six_digit_ids():
    assert any(p.startswith("next_number") for p in problems_of(example(lambda d: d.update(next_number=1_000_000))))


def test_a_blank_topic_name_in_a_file_is_refused():
    assert "nodes[3].name: can't be blank" in problems_of(example(lambda d: node(d, "n05").update(name="   ")))


def test_an_unknown_field_is_refused():
    assert any("nodes[0].colour" in p for p in problems_of(example(lambda d: d["nodes"][0].update(colour="red"))))


@pytest.mark.parametrize("change, expected", [
    (lambda d: d["nodes"][4].update(best_score=1.5), "nodes[4].best_score"),
    (lambda d: d["nodes"][4]["questions"][0].update(answer_index=4), "answer_index 4 is not one of the 4 options"),
    (lambda d: d.update(format_version=2), "format_version should be 1, not 2"),
    (lambda d: d.update(graph_id="not-a-uuid"), "graph_id"),
    (lambda d: d.update(updated_at="yesterday"), "updated_at"),
    (lambda d: d.update(scope="huge"), "scope"),
    (lambda d: d["nodes"][4]["resources"][0].update(type="podcast"), "resources[0].type"),
    (lambda d: d["nodes"][4]["resources"][0].update(url="ftp://example.com"), "resources[0].url"),
    (lambda d: d["nodes"][0].update(node_id="topic-1"), "nodes[0].node_id"),
    (lambda d: d.update(nodes=[]), "nodes"),
])
def test_bad_fields_are_refused(change, expected):
    assert any(expected in p for p in problems_of(example(change)))


# ---- what check_plan finds in a plan whose fields are fine

@pytest.mark.parametrize("change, expected", [
    (lambda d: node(d, "n05").update(parent_ids=["n09"]), "Topic n05 has the prerequisite n09, which isn't in the plan."),
    (lambda d: node(d, "n05").update(parent_ids=["n05"]), "Topic n05 lists itself as a prerequisite."),
    (lambda d: node(d, "n05").update(parent_ids=["n01", "n01"]), "Topic n05 lists the same prerequisite twice."),
    (lambda d: node(d, "n05").update(node_id="n04"), "The number 4 is used more than once: n04, n04."),
    (lambda d: node(d, "n06")["resources"][0].update(source_id="coursera.org"), "isn't one of the plan's sources"),
    (lambda d: node(d, "n06")["resources"][0].update(resource_id="n05-r20"), "its id should start with n06"),
    (lambda d: node(d, "n06")["questions"][0].update(resource_id="n04-r19"), "n06-q23 draws on n04-r19, which isn't one of n06's resources."),
    (lambda d: d["sources"].append(copy.deepcopy(d["sources"][0])), "The source ocw.mit.edu is listed 2 times."),
])
def test_problems_between_parts_are_found(change, expected):
    found = problems_of(example(change))
    assert any(expected in p for p in found), found


def test_one_counter_numbers_topics_resources_and_questions():
    found = problems_of(example(lambda d: node(d, "n06")["resources"][0].update(resource_id="n06-r5")))
    assert any("The number 5 is used more than once: n05, n06-r5." in p for p in found), found


def test_next_number_is_the_first_number_not_yet_used():
    found = problems_of(example(lambda d: d.update(next_number=25)))
    assert found == ["n06-q25: its number should be below next_number (25)."]


def test_a_two_topic_loop_and_a_missing_prerequisite_are_both_found():
    def change(d):
        node(d, "n01").update(parent_ids=["n05"])                      # n05 already needs n01
        node(d, "n08").update(parent_ids=["n05", "n99"])
    found = problems_of(example(change))
    assert "Prerequisites go in a loop: n01 → n05 → n01." in found
    assert "Topic n08 has the prerequisite n99, which isn't in the plan." in found


def test_a_topic_listing_itself_is_not_also_called_a_loop():
    found = problems_of(example(lambda d: node(d, "n05").update(parent_ids=["n05"])))
    assert found == ["Topic n05 lists itself as a prerequisite."]


def test_a_changed_plan_is_checked_again_field_by_field():
    plan = parse_plan(EXAMPLE)
    plan.nodes[4].best_score = 7
    plan.nodes[0].node_id = "banana"
    found = check_plan(plan)
    assert any("nodes[4].best_score" in p for p in found) and any("nodes[0].node_id" in p for p in found)


def test_a_loop_is_reported_as_a_path():
    # n01 now needs n15, and n15 already depends on n01 (n15 → n10 → n08 → n05 → n01)
    data = example(lambda d: node(d, "n01").update(parent_ids=["n15"]))
    assert "Prerequisites go in a loop: n01 → n15 → n10 → n08 → n05 → n01." in problems_of(data)


def test_researched_topics_must_have_kept_something():
    plan = parse_plan(EXAMPLE)
    assert check_plan(plan, must_have_results=["n06", "n04"]) == []
    assert check_plan(plan, must_have_results=["n05"]) == ["Topic n05 (Hydroponic Growing Media) has no resources."]
    assert check_plan(plan, must_have_results=["n99"]) == ["Topic n99 was researched but isn't in the plan."]


def test_searched_but_nothing_kept_counts_as_no_results():
    plan = parse_plan(example(lambda d: node(d, "n05").update(resources=[])))
    assert check_plan(plan, must_have_results=["n05"]) == ["Topic n05 (Hydroponic Growing Media) has no resources."]


# ---------------------------------------------------------------------------------------------------------------
# Changing plans (step 3b)
# ---------------------------------------------------------------------------------------------------------------

def test_now_is_in_the_plans_time_format():
    stamp = now()
    assert stamp.endswith("Z") and len(stamp) == 20
    assert parse_plan(example(lambda d: d.update(updated_at=stamp))).updated_at == stamp


def test_next_id_takes_the_counter_and_advances_it():
    plan = parse_plan(EXAMPLE)
    assert [next_id(plan, "topic"), next_id(plan, "resource", "n06"), next_id(plan, "question", "n06")] == \
        ["n26", "n06-r27", "n06-q28"]
    assert plan.next_number == 29


# ---- new_plan

SYLLABUS = {
    "name": "Espresso", "scope": "focused", "learner": "A beginner with a new espresso machine at home",
    "topics": [
        {"name": "Coffee beans and roast", "description": "Origins and roast levels.", "prerequisites": []},
        {"name": "Grind size", "description": "Why grind size matters.", "prerequisites": ["Coffee beans and roast"]},
        {"name": "Dialing in", "description": "Adjusting a shot.",
         "prerequisites": ["grind  size ", "Coffee beans and roast", "Grind size"]},
        {"name": "Milk steaming", "description": "Texturing milk.", "prerequisites": []},
    ],
    "known": ["Coffee beans and roast"], "include": [], "exclude": ["latte art"], "pasted_topics": [],
    "hidden_sources": ["arxiv.org"],
}
BUILT_WITH = {"model": "gemini-3.5-flash-lite", "temperature": 0, "seed": 7}


def syllabus(change=None) -> dict:
    """A fresh copy of SYLLABUS, changed by change(copy) if given."""
    return example(change, SYLLABUS)


def test_a_syllabus_becomes_a_plan():
    plan = new_plan(SYLLABUS, BUILT_WITH)
    assert [(t.node_id, t.name, t.parent_ids, t.known) for t in plan.nodes] == [
        ("n01", "Coffee beans and roast", [], True),
        ("n02", "Grind size", ["n01"], False),
        ("n03", "Dialing in", ["n02", "n01"], False),      # names matched ignoring case and spacing; listed twice, kept once
        ("n04", "Milk steaming", [], False)]
    assert plan.next_number == 5 and plan.scope == "focused" and plan.brief.exclude == ["latte art"]
    assert plan.brief.learner == "A beginner with a new espresso machine at home"
    assert all(t.resources is None and t.questions == [] for t in plan.nodes)   # not researched yet
    assert {s.source_id: s.hidden for s in plan.sources}["arxiv.org"] is True
    assert {s.status for s in plan.sources} == {"pending"} and len(plan.sources) == 11
    assert check_plan(plan) == []
    assert parse_plan(plan.model_dump(mode="json")) == plan   # what new_plan writes reads back


def test_each_new_plan_gets_its_own_graph_id():
    assert new_plan(SYLLABUS, BUILT_WITH).graph_id != new_plan(SYLLABUS, BUILT_WITH).graph_id


@pytest.mark.parametrize("change, expected", [
    (lambda s: s["topics"].append({"name": "grind SIZE", "description": "", "prerequisites": []}), "More than one topic is called"),
    (lambda s: s["topics"][1].update(prerequisites=["Milk"]), "Grind size needs Milk, which isn't a topic in the syllabus."),
    (lambda s: s["topics"][1].update(prerequisites=["Grind size"]), "Grind size lists itself as a prerequisite."),
    (lambda s: s.update(known=["Milk"]), "Milk is marked as known, but isn't a topic in the syllabus."),
    (lambda s: s.update(hidden_sources=["coursera.org"]), "coursera.org isn't one of the sources."),
    (lambda s: s["topics"][0].update(prerequisites=["Dialing in"]),
     "Prerequisites go in a loop: Coffee beans and roast → Dialing in → Grind size → Coffee beans and roast."),
    (lambda s: s.update(topics=s["topics"][:3]), "topics: List should have at least 4 items"),
    (lambda s: s.update(topics=[{"name": f"T{i}", "description": "", "prerequisites": []} for i in range(25)]),
     "topics: List should have at most 24 items"),
    (lambda s: s["topics"][3].update(name="   "), "a name can't be blank"),
    (lambda s: s.update(name=" "), "name: a name can't be blank"),
])
def test_a_syllabus_that_does_not_hold_together_is_refused_in_topic_names(change, expected):
    with pytest.raises(PlanError) as e:
        new_plan(syllabus(change), BUILT_WITH)
    assert any(expected in p for p in e.value.problems), e.value.problems


# ---- changes: nothing changes before Apply, and Apply is all or nothing

def test_checking_changes_changes_nothing():
    plan = parse_plan(EXAMPLE)
    before = plan.model_dump_json()
    assert check_changes(plan, [{"op": "delete_topic", "node_id": "n06"}]) == []
    assert check_changes(plan, [{"op": "relink_topic", "node_id": "n01", "parent_ids": ["n15"]}]) != []
    assert plan.model_dump_json() == before


def test_applying_returns_a_new_plan_and_leaves_the_old_one_alone():
    plan = parse_plan(EXAMPLE)
    before = plan.model_dump_json()
    changed, research = apply_changes(plan, [{"op": "mark_known", "node_id": "n05", "known": True}])
    assert plan.model_dump_json() == before
    assert status(next(t for t in changed.nodes if t.node_id == "n05"), set()) == "completed" and research == []
    assert changed.updated_at != plan.updated_at


def test_no_changes_change_nothing_not_even_the_time():
    plan = parse_plan(EXAMPLE)
    assert apply_changes(plan, [])[0].updated_at == plan.updated_at


def test_one_bad_change_means_none_are_made():
    plan = parse_plan(EXAMPLE)
    with pytest.raises(PlanError) as e:
        apply_changes(plan, [{"op": "mark_known", "node_id": "n05", "known": True},
                             {"op": "delete_topic", "node_id": "n99"}])
    assert e.value.problems == ["Change 2: There is no topic n99."]
    assert plan.model_dump_json() == parse_plan(EXAMPLE).model_dump_json()


def test_changes_that_pass_alone_can_clash_together():
    plan = parse_plan(EXAMPLE)
    first = {"op": "relink_topic", "node_id": "n05", "parent_ids": ["n04"]}
    second = {"op": "relink_topic", "node_id": "n04", "parent_ids": ["n05"]}
    assert check_changes(plan, [first]) == [] and check_changes(plan, [second]) == []
    assert any("loop" in p for p in check_changes(plan, [first, second]))


def apply(*changes):
    changed, research = apply_changes(parse_plan(EXAMPLE), list(changes))
    return {t.node_id: t for t in changed.nodes}, changed, research


def test_add_a_topic_between_others():
    topics, changed, research = apply({"op": "add_topic", "name": " pH   meters ", "description": "Calibrating one.",
                                       "parent_ids": ["n04"], "child_ids": ["n06"]})
    assert research == ["n26"] and topics["n26"].name == "pH meters" and topics["n26"].parent_ids == ["n04"]
    assert topics["n26"].resources is None and changed.next_number == 27
    assert topics["n06"].parent_ids == ["n03", "n26"]    # n26 takes n06's direct link to n04


def test_ids_are_never_reused_after_a_delete():
    topics, _, research = apply({"op": "delete_topic", "node_id": "n15"},
                                {"op": "add_topic", "name": "Lighting", "description": "", "parent_ids": [], "child_ids": []})
    assert "n15" not in topics and research == ["n26"]


def test_a_new_topic_whose_child_is_also_its_prerequisite_is_refused():
    found = check_changes(parse_plan(EXAMPLE), [{"op": "add_topic", "name": "X", "description": "",
                                                 "parent_ids": ["n06"], "child_ids": ["n04"]}])
    assert any("loop" in p for p in found), found


def test_edit_and_rename_a_topic():
    topics, _, _ = apply({"op": "edit_topic", "node_id": "n05", "name": " Growing   media ", "description": None})
    assert topics["n05"].name == "Growing media" and topics["n05"].description.startswith("Physical properties")


@pytest.mark.parametrize("change, expected", [
    ({"op": "edit_topic", "node_id": "n05", "name": "water  CHEMISTRY", "description": None}, "Topic n03 is already called water CHEMISTRY."),
    ({"op": "add_topic", "name": "Plant Nutrition", "description": "", "parent_ids": [], "child_ids": []}, "Topic n04 is already called Plant Nutrition."),
    ({"op": "edit_topic", "node_id": "n05", "name": "  ", "description": None}, "Change 1, name: a name can't be blank"),
])
def test_a_name_used_or_blank_is_refused(change, expected):
    assert check_changes(parse_plan(EXAMPLE), [change]) == [expected]


def test_delete_a_topic_and_its_children_inherit_its_prerequisites():
    topics, _, _ = apply({"op": "delete_topic", "node_id": "n06"})
    assert "n06" not in topics and topics["n10"].parent_ids == ["n08", "n03", "n04"]


def test_an_inherited_prerequisite_the_child_already_had_is_listed_once():
    topics, _, _ = apply({"op": "relink_topic", "node_id": "n10", "parent_ids": ["n06", "n04"]},
                         {"op": "delete_topic", "node_id": "n06"})
    assert topics["n10"].parent_ids == ["n04", "n03"]


def test_a_topic_never_inherits_itself():
    # n08 needs n05; relinking n05 to need n08 makes a loop for a moment, and deleting n08 would hand n05 itself
    topics, _, _ = apply({"op": "relink_topic", "node_id": "n05", "parent_ids": ["n08"]},
                         {"op": "delete_topic", "node_id": "n08"})
    assert topics["n05"].parent_ids == []


def test_relink_lists_each_prerequisite_once():
    topics, _, _ = apply({"op": "relink_topic", "node_id": "n15", "parent_ids": ["n06", "n06"]})
    assert topics["n15"].parent_ids == ["n06"]


def test_hide_a_source_and_a_resource():
    _, changed, _ = apply({"op": "hide_source", "source_id": "web", "hidden": True},
                          {"op": "hide_resource", "resource_id": "n06-r22", "hidden": True})
    assert next(s for s in changed.sources if s.source_id == "web").hidden is True
    assert next(r for r in changed.nodes[4].resources if r.resource_id == "n06-r22").hidden is True


def test_redo_sends_a_topic_to_research_once_without_changing_it_yet():
    topics, _, research = apply({"op": "redo_topic", "node_id": "n06"}, {"op": "redo_topic", "node_id": "n06"})
    assert research == ["n06"] and len(topics["n06"].resources) == 3


def test_a_deleted_topic_is_not_sent_to_research():
    _, _, research = apply({"op": "redo_topic", "node_id": "n05"}, {"op": "delete_topic", "node_id": "n05"})
    assert research == []


@pytest.mark.parametrize("changes, expected", [
    ([{"op": "rename_everything"}], "Change 1"),
    ([{"op": "mark_known", "node_id": "n05", "known": True}, {"op": "mark_known", "node_id": "n05", "known": "yes"}],
     "Change 2, known: Input should be a valid boolean"),
    ({"op": "mark_known"}, "changes: Input should be a valid list"),
    ([{"op": "hide_source", "source_id": "nowhere.org", "hidden": True}], "There is no source nowhere.org."),
    ([{"op": "hide_resource", "resource_id": "n06-r99", "hidden": True}], "There is no resource n06-r99."),
    ([{"op": "add_topic", "name": "X", "description": "", "parent_ids": ["n77"], "child_ids": []}], "There is no topic n77."),
])
def test_bad_changes_are_refused_with_a_reason(changes, expected):
    found = check_changes(parse_plan(EXAMPLE), changes)
    assert any(expected in p for p in found), found


# ---- research

KEPT = [
    {"type": "video", "source_id": "youtube.com", "name": "Mixing nutrients", "url": "https://www.youtube.com/watch?v=kyM5xeI1Q6M", "description": "Again."},
    {"type": "article", "source_id": "wikipedia.org", "name": "Hydroponics", "url": "https://en.wikipedia.org/wiki/Hydroponics", "description": "Overview."},
    {"type": "article", "source_id": "wikipedia.org", "name": "Hydroponics (same)", "url": "https://en.wikipedia.org/wiki/Hydroponics", "description": "Twice."},
]
QUIZ = [
    {"question": "What does EC measure?", "options": ["Dissolved nutrients", "Light"], "answer_index": 0, "explanation": "Conductivity.", "resource": 2},
    {"question": "Why check pH?", "options": ["Uptake", "Color"], "answer_index": 0, "explanation": "Availability.", "resource": None},
]


def test_research_replaces_a_topics_resources_and_quiz_with_new_ids():
    plan = example(lambda d: node(d, "n06")["resources"][2].update(done=True, hidden=True))   # the video, watched and hidden
    old = parse_plan(plan)
    new = write_research(old, "n06", KEPT, QUIZ)
    t = new.nodes[4]
    assert [r.resource_id for r in t.resources] == ["n06-r26", "n06-r27"]          # the same URL kept once
    assert (t.resources[0].done, t.resources[0].hidden) == (True, True)            # found again: progress kept
    assert (t.resources[1].done, t.resources[1].hidden) == (False, False)
    assert [q.question_id for q in t.questions] == ["n06-q28", "n06-q29"]
    assert [q.resource_id for q in t.questions] == ["n06-r27", None]               # resource 2 was the duplicate of 1
    assert t.best_score is None and new.next_number == 30                          # a new quiz resets the score
    assert old.model_dump_json() == parse_plan(plan).model_dump_json()             # the plan given is unchanged


def test_research_keeps_hidden_on_its_own_too():
    plan = parse_plan(example(lambda d: node(d, "n06")["resources"][2].update(done=False, hidden=True)))
    assert write_research(plan, "n06", KEPT, QUIZ).nodes[4].resources[0].hidden is True


def test_research_on_a_topic_never_researched():
    t = write_research(parse_plan(EXAMPLE), "n05", KEPT[:2], QUIZ[1:]).nodes[3]
    assert [r.resource_id for r in t.resources] == ["n05-r26", "n05-r27"] and t.questions[0].question_id == "n05-q28"


def test_research_from_a_source_an_older_plan_does_not_list_adds_the_source():
    openstax = {"type": "article", "source_id": "openstax.org", "name": "Biology", "url": "https://openstax.org/books/biology", "description": ""}
    new = write_research(parse_plan(EXAMPLE), "n06", [openstax], [])
    assert next(s for s in new.sources if s.source_id == "openstax.org").status == "pending"


@pytest.mark.parametrize("node_id, kept, quiz, expected", [
    ("n99", KEPT, QUIZ, "There is no topic n99."),
    ("n06", KEPT, [{**QUIZ[0], "resource": 5}], "Question 1 draws on resource 5, but there are only 3 (from 0)."),
    ("n06", KEPT, [{**QUIZ[0], "resource": -1}], "Question 1 draws on resource -1"),
    ("n06", KEPT, [{**QUIZ[0], "answer_index": 5}], "Question 1: answer_index 5 is not one of the 2 options"),
    ("n06", [{**KEPT[0], "source_id": "coursera.org"}], [],
     "comes from coursera.org, which isn't one of the plan's sources."),
    ("n06", [{**KEPT[0], "url": "javascript:alert(1)"}], [], "Resource 1, url"),
    ("n06", [{**KEPT[0], "name": " "}], [], "Resource 1, name: a name can't be blank"),
])
def test_research_that_does_not_fit_is_refused(node_id, kept, quiz, expected):
    with pytest.raises(PlanError) as e:
        write_research(parse_plan(EXAMPLE), node_id, kept, quiz)
    assert any(expected in p for p in e.value.problems), e.value.problems


# ---- YouTube's 30-day rule

@pytest.mark.parametrize("url", ["https://youtu.be/kyM5xeI1Q6M", "https://www.youtube.com/watch?v=short",
                                 "https://www.youtube.com/watch?v=kyM5xeI1Q6M&t=5"])
def test_only_the_link_form_mapper_stores_is_checked(url):
    plan = parse_plan(example(lambda d: node(d, "n06")["resources"][2].update(url=url)))
    assert old_videos(plan, today=datetime(2030, 1, 1, tzinfo=timezone.utc)) == {}


def test_only_videos_are_checked_not_an_article_with_a_youtube_link():
    plan = parse_plan(example(lambda d: node(d, "n06")["resources"][0].update(url="https://www.youtube.com/watch?v=kyM5xeI1Q6M")))
    assert list(old_videos(plan, today=datetime(2030, 1, 1, tzinfo=timezone.utc))) == ["n06-r22"]


def test_videos_checked_over_30_days_ago_are_due():
    plan = parse_plan(EXAMPLE)   # the video was checked 2026-12-04T20:47:27Z
    assert old_videos(plan, today=datetime(2027, 1, 3, 20, 47, 27, tzinfo=timezone.utc)) == {}          # exactly 30 days
    assert old_videos(plan, today=datetime(2027, 1, 3, 20, 47, 28, tzinfo=timezone.utc)) == {"n06-r22": "kyM5xeI1Q6M"}


def test_a_gone_video_is_removed_and_its_quiz_links_cleared():
    plan = parse_plan(example(lambda d: node(d, "n06")["questions"][2].update(resource_id="n06-r22")))
    after = refresh_videos(plan, gone={"n06-r22"}, fresh={})
    assert [r.resource_id for r in after.nodes[4].resources] == ["n06-r20", "n06-r21"]
    assert after.nodes[4].questions[2].resource_id is None
    assert check_plan(after) == []


def test_a_refreshed_video_gets_youtubes_current_title_and_is_checked_now():
    after = refresh_videos(parse_plan(EXAMPLE), gone=set(), fresh={"n06-r22": ("Mixing Hydroponic Nutrients (2027)", "New text.")})
    video = after.nodes[4].resources[2]
    assert (video.name, video.description) == ("Mixing Hydroponic Nutrients (2027)", "New text.")
    assert video.updated_at > "2026-12-04T20:47:27Z"


def test_a_blank_title_from_youtube_keeps_the_old_name():
    after = refresh_videos(parse_plan(EXAMPLE), gone=set(), fresh={"n06-r22": ("  ", "New text.")})
    assert after.nodes[4].resources[2].name == "How To Mix Hydroponic Nutrients For Beginners"
