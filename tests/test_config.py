"""Tests for config.py: the settings table, clamp() and model_for()."""

import pytest

from config import DEFAULT_MODELS, MODELS, ROLES, SETTINGS, TESTING, Choice, Flag, Num, clamp, model_for


def test_every_default_fits_its_own_rule():
    for key, rule in SETTINGS.items():
        if isinstance(rule, Num):
            assert rule.min <= rule.default <= rule.max, key
            assert (rule.default - rule.min) % rule.step == 0, key
        elif isinstance(rule, Choice):
            assert rule.default in rule.options, key
        else:
            assert isinstance(rule, Flag) and isinstance(rule.default, bool), key


# The agreed defaults and ranges (PLAN.md, Step 3 "Settings and their ranges"): default, min, max, step
SPEC = {
    "topics": (12, 4, 24, 1), "question_rounds": (3, 0, 3, 1), "resources": (6, 1, 6, 1), "questions": (5, 3, 5, 1),
    "tavily_credits": (24, 0, 48, 2), "youtube_searches": (12, 0, 24, 1), "mit_learn_calls": (12, 0, 24, 1),
    "arxiv_calls": (12, 0, 24, 1), "outline_searches": (4, 0, 4, 1), "youtube_daily_stop": (90, 0, 90, 5),
    "tavily_monthly_warn": (800, 0, 1000, 50), "researchers": (3, 1, 3, 1), "redo_rounds": (1, 0, 2, 1),
    "retries": (1, 0, 1, 1), "build_s": (240, 60, 240, 10), "mapper_s": (30, 10, 60, 5),
    "mapper_search_s": (90, 30, 120, 5), "lead_s": (30, 10, 30, 5), "researcher_s": (90, 30, 90, 5),
    "judge_s": (60, 15, 60, 5), "tool_s": (30, 10, 30, 5),
}


def test_numbers_match_the_agreed_spec():
    numbers = {key: (r.default, r.min, r.max, r.step) for key, r in SETTINGS.items() if isinstance(r, Num)}
    assert numbers == SPEC


def test_choices_and_flags_match_the_agreed_spec():
    assert SETTINGS["scope"] == Choice(12, (12, 18, 24))
    assert SETTINGS["testing"] == Flag(False)
    for role in ROLES:
        assert SETTINGS[f"{role}_model"] == Choice("flash-lite", ("flash-lite", "flash"))


def test_no_settings_gives_every_default():
    assert clamp(None) == clamp({}) == {key: rule.default for key, rule in SETTINGS.items()}


def test_unknown_keys_are_dropped():
    out = clamp({"theme": "pearl", "not_a_setting": 1})
    assert "theme" not in out and "not_a_setting" not in out


@pytest.mark.parametrize("key, value, expected", [
    ("topics", 100, 24),            # above the range
    ("topics", -5, 4),              # below it
    ("topics", 18, 18),             # inside it
    ("topics", "18", 18),           # a typed number
    ("topics", 17.6, 18),           # snapped to the step
    ("tavily_credits", 3, 4),       # steps of 2; halves round up, as in the browser
    ("tavily_credits", 1, 2),
    ("youtube_daily_stop", 87, 85),  # steps of 5
    ("build_s", 245, 240),
])
def test_numbers_snap_and_stay_in_range(key, value, expected):
    assert clamp({key: value})[key] == expected


@pytest.mark.parametrize("value", ["lots", None, True, [], float("nan"), float("inf"), 10**400, "1e400"])
def test_a_number_that_does_not_fit_falls_back_to_its_default(value):
    assert clamp({"topics": value})["topics"] == SETTINGS["topics"].default


def test_settings_that_are_not_a_dictionary_give_the_defaults():
    for junk in ([1, 2], "x", 7):
        assert clamp(junk) == clamp({})


def test_choices_accept_only_their_options():
    assert clamp({"scope": 18})["scope"] == 18
    assert type(clamp({"scope": 18.0})["scope"]) is int     # a decimal 18.0 isn't one of the options
    assert clamp({"scope": True})["scope"] == 12
    assert clamp({"scope": 13})["scope"] == 12
    assert clamp({"judge_model": "flash"})["judge_model"] == "flash"
    assert clamp({"judge_model": "gpt-4o"})["judge_model"] == "flash-lite"


def test_flags_accept_only_true_or_false():
    assert clamp({"testing": True})["testing"] is True
    assert clamp({"testing": "yes"})["testing"] is False


def test_testing_mode_sets_its_values_and_leaves_the_rest():
    out = clamp({"testing": True, "topics": 18, "tavily_credits": 40, "redo_rounds": 2, "resources": 3})
    assert {key: out[key] for key in TESTING} == TESTING
    assert out["resources"] == 3


def test_testing_values_are_real_settings_inside_their_ranges():
    for key, value in TESTING.items():
        rule = SETTINGS[key]
        assert rule.min <= value <= rule.max, key


def test_every_agent_runs_on_flash_lite_by_default():
    settings = clamp({})
    for role in ROLES:
        assert DEFAULT_MODELS[role] == "flash-lite"
        assert model_for(role, settings) == MODELS["flash-lite"] == "vertex_ai/gemini-3.5-flash-lite"


def test_one_agent_can_switch_to_flash():
    settings = clamp({"judge_model": "flash"})
    assert model_for("judge", settings) == "vertex_ai/gemini-3.5-flash"
    assert model_for("mapper", settings) == "vertex_ai/gemini-3.5-flash-lite"
