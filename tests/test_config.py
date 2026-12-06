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


@pytest.mark.parametrize("value", ["lots", None, True, [], float("nan"), float("inf")])
def test_a_number_that_does_not_fit_falls_back_to_its_default(value):
    assert clamp({"topics": value})["topics"] == SETTINGS["topics"].default


def test_choices_accept_only_their_options():
    assert clamp({"scope": 18})["scope"] == 18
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
