"""Tests for plan.py: reading and checking plans, status and levels, on documentation/plan_example.json."""

import copy
import json
from pathlib import Path

import pytest
from pydantic import BaseModel

from plan import Plan, PlanError, Topic, check_plan, levels, parse_plan, status

RAW = (Path(__file__).parent.parent / "documentation" / "plan_example.json").read_text()
EXAMPLE = json.loads(RAW)


def example(change=None) -> dict:
    """A fresh copy of the example plan, changed by change(data) if given."""
    data = copy.deepcopy(EXAMPLE)
    if change:
        change(data)
    return data


def node(data: dict, node_id: str) -> dict:
    return next(n for n in data["nodes"] if n["node_id"] == node_id)


def problems_of(data) -> list[str]:
    with pytest.raises(PlanError) as e:
        parse_plan(data)
    return e.value.problems


def field_names(model) -> set[str]:
    """Every field name in a model and the models inside it."""
    names = set()
    for name, field in model.model_fields.items():
        names.add(name)
        for inner in getattr(field.annotation, "__args__", ()) + (field.annotation,):
            for part in getattr(inner, "__args__", ()) + (inner,):
                if isinstance(part, type) and issubclass(part, BaseModel):
                    names |= field_names(part)
    return names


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


def test_a_whole_score_stays_whole():
    data = example(lambda d: node(d, "n06").update(best_score=1))
    assert parse_plan(data).model_dump(mode="json")["nodes"][4]["best_score"] == 1
    assert type(parse_plan(data).model_dump(mode="json")["nodes"][4]["best_score"]) is int


def test_the_models_have_the_37_field_names_of_the_example():
    def names_in(x):
        if isinstance(x, dict):
            return set(x) | set().union(*map(names_in, x.values()))
        if isinstance(x, list):
            return set().union(*map(names_in, x)) if x else set()
        return set()
    assert field_names(Plan) == names_in(EXAMPLE)
    assert len(field_names(Plan)) == 37


# ---- status

def test_example_statuses():
    plan = parse_plan(EXAMPLE)
    assert {t.node_id: status(t) for t in plan.nodes} == {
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
    assert status(topic(resources=resources(False, False, True), best_score=0.0)) == "completed"   # any score


def test_videos_without_the_quiz_are_in_progress():
    assert status(topic(resources=resources(False, False, True), best_score=None)) == "in_progress"


def test_an_article_starts_a_topic_but_never_completes_it():
    assert status(topic(resources=resources(True, True, False), best_score=None)) == "in_progress"


def test_hidden_resources_do_not_count():
    assert status(topic(resources=resources(True, False, False, hidden=[0]), best_score=None)) == "not_started"
    assert status(topic(resources=resources(False, False, False, hidden=[2]), best_score=0.5)) == "completed"


def test_a_checked_but_hidden_video_does_not_count():
    assert status(topic(resources=resources(False, False, True, hidden=[2]), best_score=None)) == "not_started"


@pytest.mark.parametrize("kind", ["course", "paper"])
def test_courses_and_papers_start_a_topic_like_articles(kind):
    rs = resources(False, False, False)
    rs[0].update(type=kind, done=True)
    assert status(topic(resources=rs, best_score=None)) == "in_progress"


def test_a_quiz_on_a_topic_without_videos_completes_it():
    assert status(topic(resources=None, questions=[], best_score=0.5)) == "completed"


def test_known_completes_a_topic_without_anything_else():
    assert status(topic(resources=None, questions=[], best_score=None, known=True)) == "completed"


def test_nothing_done_is_not_started():
    assert status(topic(resources=resources(False, False, False), best_score=None)) == "not_started"


# ---- levels

def test_levels_follow_the_deepest_prerequisite():
    assert levels(parse_plan(EXAMPLE)) == {"n01": 0, "n03": 0, "n04": 0, "n05": 1, "n06": 1, "n08": 2, "n10": 3, "n15": 4}


def test_levels_ignore_missing_and_self_prerequisites():
    plan = Plan.model_validate(example(lambda d: node(d, "n05").update(parent_ids=["n05", "n99", "n01"])))
    assert levels(plan)["n05"] == 1


def test_levels_refuse_a_plan_with_a_loop():
    plan = Plan.model_validate(example(lambda d: node(d, "n01").update(parent_ids=["n15"])))
    with pytest.raises(ValueError, match="loop"):
        levels(plan)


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
    (lambda d: node(d, "n06")["resources"][0].update(done=1), "nodes[4].resources[0].done: Input should be a valid boolean"),
    (lambda d: node(d, "n06")["questions"][0].update(answer_index=True), "nodes[4].questions[0].answer_index: Input should be a valid integer"),
    (lambda d: node(d, "n06").update(best_score=True), "nodes[4].best_score: should be a number"),
    (lambda d: d.update(format_version=True), "format_version: Input should be a valid integer"),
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
    assert any("format_version should be 1, not 2" in p for p in problems_of(example(lambda d: d.update(format_version=2))))


def test_an_unknown_field_named_like_a_type_keeps_its_name():
    assert "nodes[0].int: Extra inputs are not permitted" in problems_of(example(lambda d: d["nodes"][0].update(int=1)))


def test_next_number_fits_six_digit_ids():
    assert any(p.startswith("next_number") for p in problems_of(example(lambda d: d.update(next_number=10**7))))


def test_an_unknown_field_is_refused():
    assert any("nodes[0].colour" in p for p in problems_of(example(lambda d: d["nodes"][0].update(colour="red"))))


@pytest.mark.parametrize("change, expected", [
    (lambda d: d["nodes"][4].update(best_score=1.5), "nodes[4].best_score"),
    (lambda d: d["nodes"][4]["questions"][0].update(answer_index=4), "answer_index 4 is not one of the 4 options"),
    (lambda d: d.update(format_version=2), "format_version"),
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
    (lambda d: d.update(next_number=20), "its number should be below next_number (20)"),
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
    assert check_plan(parse_plan(EXAMPLE)) == []                       # highest number 25, next_number 26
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
    assert check_plan(plan, must_have_results="n06") == []                 # one id on its own, not three letters


def test_searched_but_nothing_kept_counts_as_no_results():
    plan = parse_plan(example(lambda d: node(d, "n05").update(resources=[])))
    assert check_plan(plan, must_have_results=["n05"]) == ["Topic n05 (Hydroponic Growing Media) has no resources."]
