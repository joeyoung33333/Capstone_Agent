"""Tests for config.py: the settings table and clamp() (tests/test_team.py checks model_for() through each agent)."""

import re
from pathlib import Path

import pytest

from config import FILTERS, LIMITS, REASONING, SCOPES, SETTINGS, SOURCES, TESTING, Num, clamp

ROLES = tuple(REASONING)   # the four agents


def test_the_settings_menu_offers_the_same_settings_and_ranges():
    """static/mapper.js builds the Settings menu with its own copy of each range; the server clamps with SETTINGS."""
    js = (Path(__file__).parent.parent / "static" / "mapper.js").read_text()
    spec = {key: (r.default, r.min, r.max, r.step) for key, r in SETTINGS.items() if isinstance(r, Num)}
    numbers = {key: tuple(int(n) for n in rule) for key, *rule in
               re.findall(r'num\("(\w+)", "[^"]*", (\d+), (\d+), (\d+), (\d+)', js)}
    models = dict(re.findall(r'seg\("(\w+_model)", "[^"]*", MODELS, "([\w-]+)"', js))
    testing = re.search(r"const TESTING = \{([^}]*)\}", js).group(1)
    assert numbers == {key: s for key, s in spec.items() if key != "glass"}
    glass = re.search(r'range\("glass", "Glass", .*?, (\d+), (\d+), (\d+), "%"', js).groups()   # a slider, not a number
    css = (Path(__file__).parent.parent / "static" / "mapper.css").read_text()
    default = round(float(re.search(r"--glass-user:([\d.]+)", css).group(1)) * 100)   # the menu takes it from the CSS
    assert (default, *map(int, glass)) == spec["glass"]
    assert re.search(r'seg\("theme", .*\]\], "(\w+)"\)', js).group(1) == SETTINGS["theme"].default
    themes = re.search(r'seg\("theme", "Theme", \[\["Dark", "(\w+)".*?\["Light", "(\w+)"', js).groups()
    assert themes == SETTINGS["theme"].options
    assert re.search(r'toggle\("celebrations", .*, (\w+)\)', js).group(1) == "true" and SETTINGS["celebrations"].default
    assert re.search(r'seg\("scope", .*, "(\w+)"\)', js).group(1) == SETTINGS["scope"].default
    assert models == {f"{role}_model": SETTINGS[f"{role}_model"].default for role in ROLES}
    assert set(re.findall(r'\b(?:num|range|seg|toggle)\("(\w+)", "', js)) == set(SETTINGS)
    statuses = re.search(r"const STATUSES = \[(.*?)\]", js).group(1)
    types = re.search(r"const TYPES = \{(.*?)\}", js).group(1)
    assert (*re.findall(r'"(\w+)"', statuses), *re.findall(r'(\w+): "', types), *SOURCES) == FILTERS
    assert {key: int(n) for key, n in re.findall(r"(\w+): (\d+)", testing)} == TESTING
    scopes = re.search(r"const SCOPES = \{ ([^}]*) \}", js).group(1)
    assert {name: int(n) for name, n in re.findall(r"(\w+): (\d+)", scopes)} == SCOPES
    paths = re.search(r"const PATHS = \[(.*?)\];", js, re.S).group(1)   # the Start view's suggestions
    assert re.findall(r'scope: "(\w+)"', paths) == ["focused", "standard"]   # hobbies, then academic subjects
    per_topic = re.search(r"const scopeValues = \(n\) => \(\{ ([^}]*) \}\)", js).group(1)
    assert {key: int(times or 1) for key, times in re.findall(r"(\w+): (?:(\d+) \* )?n\b", per_topic)} == {
        "topics": 1, "youtube_searches": LIMITS["youtube_searches_per_topic"],
        "mit_learn_calls": LIMITS["mit_learn_calls_per_topic"], "arxiv_calls": LIMITS["arxiv_calls_per_topic"],
        "hugging_face_calls": LIMITS["hugging_face_calls_per_topic"],
        "tavily_credits": LIMITS["tavily_credits_per_topic"]}


def test_no_settings_gives_every_default():
    assert clamp({}) == {key: rule.default for key, rule in SETTINGS.items()}


def test_unknown_keys_are_dropped():
    out = clamp({"theme": "pearl", "not_a_setting": 1})
    assert out["theme"] == "pearl" and "not_a_setting" not in out   # the look is a setting too (user 12/7)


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


def test_choices_accept_only_their_options():
    assert clamp({"judge_model": "flash"})["judge_model"] == "flash"
    assert clamp({"judge_model": "gpt-4o"})["judge_model"] == "flash-lite"


def test_flags_accept_only_true_or_false():
    assert clamp({"testing": True})["testing"] is True
    assert clamp({"testing": "yes"})["testing"] is False
    assert clamp({"testing": 1})["testing"] is False


def test_testing_mode_sets_its_values_and_leaves_the_rest():
    out = clamp({"testing": True, "topics": 18, "tavily_credits": 40, "redo_rounds": 2, "resources": 3})
    assert {key: out[key] for key in TESTING} == TESTING
    assert out["resources"] == 3


def test_testing_values_are_real_settings_inside_their_ranges():
    for key, value in TESTING.items():
        rule = SETTINGS[key]
        assert rule.min <= value <= rule.max, key
