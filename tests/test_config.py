"""Tests for config.py: the settings table and clamp() (tests/test_team.py checks model_for() through each agent)."""

import re
from pathlib import Path

import pytest

from config import LIMITS, REASONING, SCOPES, SETTINGS, TESTING, Choice, Flag, Num, clamp

ROLES = tuple(REASONING)   # the four agents


# The agreed defaults and ranges (PLAN.md, Step 3 "Settings and their ranges"): default, min, max, step
SPEC = {
    "topics": (12, 4, 24, 1), "question_rounds": (3, 0, 3, 1), "resources": (6, 1, 6, 1), "questions": (5, 3, 5, 1),
    "tavily_credits": (24, 0, 48, 2), "youtube_searches": (12, 0, 24, 1), "mit_learn_calls": (12, 0, 24, 1),
    "arxiv_calls": (12, 0, 24, 1), "hugging_face_calls": (12, 0, 24, 1), "outline_searches": (4, 0, 4, 1),
    "youtube_daily_stop": (90, 0, 90, 5), "researchers": (3, 1, 3, 1), "redo_rounds": (1, 0, 2, 1),
    "retries": (1, 0, 1, 1), "build_s": (240, 60, 240, 10), "mapper_s": (60, 10, 60, 5),
    "mapper_search_s": (90, 30, 120, 5), "lead_s": (45, 10, 60, 5), "researcher_s": (90, 30, 90, 5),
    "judge_s": (60, 15, 60, 5), "tool_s": (30, 10, 30, 5), "glass": (60, 0, 100, 10),
}


def test_numbers_match_the_agreed_spec():
    numbers = {key: (r.default, r.min, r.max, r.step) for key, r in SETTINGS.items() if isinstance(r, Num)}
    assert numbers == SPEC


def test_choices_and_flags_match_the_agreed_spec():
    assert SETTINGS["testing"] == Flag(False)
    for role in ROLES:
        assert SETTINGS[f"{role}_model"] == Choice("flash-lite", ("flash-lite", "flash"))


def test_the_settings_menu_offers_the_same_settings_and_ranges():
    """static/mapper.js builds the Settings menu with its own copy of each range; the server clamps with SETTINGS."""
    js = (Path(__file__).parent.parent / "static" / "mapper.js").read_text()
    numbers = {key: tuple(int(n) for n in rule) for key, *rule in
               re.findall(r'num\("(\w+)", "[^"]*", (\d+), (\d+), (\d+), (\d+)', js)}
    models = dict(re.findall(r'seg\("(\w+_model)", "[^"]*", MODELS, "([\w-]+)"', js))
    testing = re.search(r"const TESTING = \{([^}]*)\}", js).group(1)
    assert numbers == {key: spec for key, spec in SPEC.items() if key != "glass"}
    glass = re.search(r'range\("glass", "Glass", .*?, (\d+), (\d+), (\d+), "%"', js).groups()   # a slider, not a number
    css = (Path(__file__).parent.parent / "static" / "mapper.css").read_text()
    default = round(float(re.search(r"--glass-user:([\d.]+)", css).group(1)) * 100)   # the menu takes it from the CSS
    assert (default, *map(int, glass)) == SPEC["glass"]
    assert re.search(r'seg\("theme", .*\]\], "(\w+)"\)', js).group(1) == SETTINGS["theme"].default
    themes = re.search(r'seg\("theme", "Theme", \[\["Dark", "(\w+)".*?\["Light", "(\w+)"', js).groups()
    assert themes == SETTINGS["theme"].options
    assert re.search(r'toggle\("celebrations", .*, (\w+)\)', js).group(1) == "true" and SETTINGS["celebrations"].default
    assert re.search(r'seg\("scope", .*, "(\w+)"\)', js).group(1) == SETTINGS["scope"].default
    assert models == {f"{role}_model": SETTINGS[f"{role}_model"].default for role in ROLES}
    assert 'toggle("testing", ' in js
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
