"""Tests for tools/budget.py: each job stops at its settings, YouTube's daily stop is shared through the stored counts,
and Tavily's monthly count is read at most every few minutes. No network calls: counts go to a file in a temporary
folder.
"""

import asyncio
import json
import math
from datetime import datetime, timezone
from types import SimpleNamespace

import pytest
from google.api_core.exceptions import NotFound

from config import clamp
from tools import budget
from tools.budget import USED_UP, Keeper
from tools.search import SearchError


@pytest.fixture(autouse=True)
def counts_file(monkeypatch, tmp_path):
    """Counts in a file of the test's own, a fresh lock, and Tavily's usage not read yet; returns the file."""
    path = tmp_path / "counts.json"
    monkeypatch.setattr(budget, "ON_CLOUD_RUN", False)
    monkeypatch.setattr(budget, "LOCAL_COUNTS", path)
    monkeypatch.setattr(budget, "counts_lock", asyncio.Lock())
    monkeypatch.setattr(budget, "tavily_read_at", -math.inf)
    monkeypatch.setattr(budget, "tavily_unsaved", 0)
    return path


def saved(counts_file) -> dict:
    return json.loads(counts_file.read_text())


def keeper(**settings) -> Keeper:
    return Keeper(clamp(settings))


def takes(k: Keeper, setting: str, times: int) -> list:
    """The answers to that many takes in a row."""
    async def run():
        return [await k.take(setting) for _ in range(times)]

    return asyncio.run(run())


# ---- per job

def test_a_source_stops_at_its_setting():
    k = keeper(tavily_credits=4)
    assert takes(k, "tavily_credits", 5) == [None, None, None, None, USED_UP]
    assert k.used["tavily_credits"] == 4


def test_zero_or_testing_mode_turns_a_source_off():
    assert takes(keeper(arxiv_calls=0), "arxiv_calls", 1) == [USED_UP]
    testing = keeper(testing=True)
    assert takes(testing, "tavily_credits", 1) == [USED_UP] and takes(testing, "youtube_searches", 1) == [USED_UP]


def test_each_job_and_each_source_counts_on_its_own():
    first, second = keeper(arxiv_calls=1), keeper(arxiv_calls=1)
    assert takes(first, "arxiv_calls", 2) == [None, USED_UP]
    assert takes(first, "mit_learn_calls", 1) == [None] and takes(second, "arxiv_calls", 1) == [None]


def test_searches_made_at_once_stop_at_the_jobs_setting(counts_file):
    k = keeper(youtube_searches=12)

    async def at_once():
        return await asyncio.gather(*(k.take("youtube_searches") for _ in range(20)))

    assert asyncio.run(at_once()) == [None] * 12 + [USED_UP] * 8
    assert k.used["youtube_searches"] == 12
    assert json.loads(counts_file.read_text())["youtube_searches"] == 12


# ---- per day

def test_youtube_searches_stop_at_the_daily_stop_across_jobs(counts_file):
    counts_file.write_text(json.dumps({"day": budget.today(), "youtube_searches": 88}))
    k = keeper(youtube_daily_stop=90)
    assert takes(k, "youtube_searches", 3) == [None, None, USED_UP] and k.used["youtube_searches"] == 2
    assert takes(keeper(), "youtube_searches", 1) == [USED_UP]
    assert json.loads(counts_file.read_text()) == {"day": budget.today(), "youtube_searches": 90}


def test_a_new_day_starts_from_zero(counts_file):
    counts_file.write_text(json.dumps({"day": "2000-01-01", "youtube_searches": 90}))
    assert takes(keeper(), "youtube_searches", 1) == [None]
    assert json.loads(counts_file.read_text()) == {"day": budget.today(), "youtube_searches": 1}


def test_a_search_whose_daily_count_fails_is_not_counted_for_the_job(monkeypatch):
    def unreachable():
        raise RuntimeError("bucket unreachable")

    monkeypatch.setattr(budget, "load_counts", unreachable)
    k = keeper()
    with pytest.raises(RuntimeError):
        takes(k, "youtube_searches", 1)
    assert k.used["youtube_searches"] == 0


def test_a_search_over_the_job_setting_is_not_counted_for_the_day(counts_file):
    assert takes(keeper(youtube_searches=1), "youtube_searches", 2) == [None, USED_UP]
    assert json.loads(counts_file.read_text())["youtube_searches"] == 1


@pytest.mark.parametrize("utc_hour, minute, day", [(7, 59, "2026-12-06"), (8, 0, "2026-12-07")])
def test_youtubes_day_starts_at_midnight_pacific(monkeypatch, utc_hour, minute, day):
    class At(datetime):
        @classmethod
        def now(cls, tz=None):
            return datetime(2026, 12, 7, utc_hour, minute, tzinfo=timezone.utc).astimezone(tz)

    monkeypatch.setattr(budget, "datetime", At)
    assert budget.today() == day


# ---- per month, and the meters

def test_snapshot_gives_the_jobs_use_and_the_days_and_months_totals(monkeypatch):
    async def usage():
        return 236

    monkeypatch.setattr(budget, "tavily_usage", usage)
    k = keeper()
    takes(k, "tavily_credits", 2)
    takes(k, "youtube_searches", 3)
    # the first read can't say whether it shows the 2 credits taken before it, so they are added (never too few)
    assert asyncio.run(k.snapshot()) == {"tavily_credits": 2, "tavily_month": 238, "youtube_searches": 3,
                                         "youtube_today": 3}


def test_snapshot_shows_none_for_totals_it_could_not_read(monkeypatch):
    async def odd_reply():
        raise KeyError("account")

    def unreadable():
        raise RuntimeError("bucket unreachable")

    monkeypatch.setattr(budget, "tavily_usage", odd_reply)
    monkeypatch.setattr(budget, "load_counts", unreadable)
    snapshot = asyncio.run(keeper().snapshot())
    assert snapshot["tavily_month"] is None and snapshot["youtube_today"] is None


def test_tavily_usage_is_read_at_most_every_two_minutes_and_a_failed_read_keeps_the_last_count(monkeypatch):
    clock = [5000.0]
    answers = [236, SearchError("Tavily", "timed out")]
    asked = []

    async def usage():
        asked.append(clock[0])
        answer = answers[len(asked) - 1]
        if isinstance(answer, Exception):
            raise answer
        return answer

    monkeypatch.setattr(budget, "tavily_usage", usage)
    monkeypatch.setattr(budget, "time", SimpleNamespace(monotonic=lambda: clock[0]))
    assert asyncio.run(budget.tavily_month()) == 236
    clock[0] += 120
    assert asyncio.run(budget.tavily_month()) == 236 and asked == [5000.0]
    clock[0] += 1
    assert asyncio.run(budget.tavily_month()) == 236 and asked == [5000.0, 5121.0]


def test_credits_spent_since_the_last_read_are_added_and_reread_after_a_minute(monkeypatch, counts_file):
    clock = [5000.0]
    answers = [236, 239]
    asked = []

    async def usage():
        asked.append(clock[0])
        return answers[len(asked) - 1]

    monkeypatch.setattr(budget, "tavily_usage", usage)
    monkeypatch.setattr(budget, "time", SimpleNamespace(monotonic=lambda: clock[0]))
    assert asyncio.run(budget.tavily_month()) == 236
    k = Keeper(clamp({}))
    for _ in range(3):
        asyncio.run(k.take("tavily_credits"))
    clock[0] += 60
    assert asyncio.run(budget.tavily_month()) == 239 and asked == [5000.0]   # 236 read, 3 spent since
    clock[0] += 1
    assert asyncio.run(budget.tavily_month()) == 239 and asked == [5000.0, 5061.0]
    assert saved(counts_file)["tavily_pending"] == 0 and budget.tavily_unsaved == 0


def test_credits_tavily_does_not_show_yet_still_count(monkeypatch, counts_file):
    clock = [5000.0]
    answers = [236, 236, 238, 239]   # its count lags behind the 3 credits spent after the first read (12/6)

    async def usage():
        return answers.pop(0)

    monkeypatch.setattr(budget, "tavily_usage", usage)
    monkeypatch.setattr(budget, "time", SimpleNamespace(monotonic=lambda: clock[0]))
    assert asyncio.run(budget.tavily_month()) == 236
    k = Keeper(clamp({}))
    for _ in range(3):
        asyncio.run(k.take("tavily_credits"))
    seen = []
    for _ in range(3):
        clock[0] += 61
        seen.append((asyncio.run(budget.tavily_month()), saved(counts_file)["tavily_pending"]))
    assert seen == [(239, 3), (239, 1), (239, 0)]


def test_credits_not_counted_yet_survive_a_restart_and_add_up_across_copies(monkeypatch, counts_file):
    async def lagging():
        return 236

    counts_file.write_text(json.dumps({"tavily_read": 236, "tavily_pending": 3}))   # saved by a copy since gone
    monkeypatch.setattr(budget, "tavily_usage", lagging)
    budget.tavily_unsaved = 2   # this copy's own
    assert asyncio.run(budget.tavily_month()) == 241 and saved(counts_file)["tavily_pending"] == 5


def test_a_rise_past_the_credits_waiting_or_a_new_month_leaves_none_counted_twice_or_lost(monkeypatch, counts_file):
    answers = [240, 3]   # another copy on the same key spent 3 more; then the month started again

    async def usage():
        return answers.pop(0)

    monkeypatch.setattr(budget, "tavily_usage", usage)
    counts_file.write_text(json.dumps({"tavily_read": 236, "tavily_pending": 1}))
    assert asyncio.run(budget.tavily_month()) == 240 and saved(counts_file)["tavily_pending"] == 0
    budget.tavily_read_at = -math.inf
    counts_file.write_text(json.dumps({"tavily_read": 240, "tavily_pending": 1}))
    assert asyncio.run(budget.tavily_month()) == 4 and saved(counts_file)["tavily_pending"] == 1


def test_credits_spent_while_usage_is_read_still_count(monkeypatch, counts_file):
    async def usage():   # a job spends a credit while Tavily answers
        await Keeper(clamp({})).take("tavily_credits")
        return 236

    counts_file.write_text(json.dumps({"tavily_read": 234, "tavily_pending": 2}))   # 2 spent since, which this shows
    monkeypatch.setattr(budget, "tavily_usage", usage)
    assert asyncio.run(budget.tavily_month()) == 237 and saved(counts_file)["tavily_pending"] == 1


@pytest.mark.parametrize("age, counted", [(1700, 238), (1801, 236)])
def test_credits_tavily_never_shows_stop_counting_after_half_an_hour(monkeypatch, counts_file, age, counted):
    async def usage():
        return 236

    spent_at = datetime.now().timestamp() - age
    counts_file.write_text(json.dumps({"tavily_read": 236, "tavily_pending": 2, "tavily_pending_at": spent_at}))
    monkeypatch.setattr(budget, "tavily_usage", usage)
    assert asyncio.run(budget.tavily_month()) == counted


def test_a_read_that_changes_nothing_saves_nothing(monkeypatch, counts_file):
    async def usage():
        return 236

    monkeypatch.setattr(budget, "tavily_usage", usage)
    asyncio.run(budget.tavily_month())
    first = counts_file.stat().st_mtime_ns
    budget.tavily_read_at = -math.inf
    asyncio.run(budget.tavily_month())
    assert counts_file.stat().st_mtime_ns == first


def test_youtubes_daily_count_keeps_tavilys_stored_credits(counts_file):
    counts_file.write_text(json.dumps({"tavily_read": 236, "tavily_pending": 2}))
    takes(keeper(), "youtube_searches", 1)
    assert {k: v for k, v in saved(counts_file).items()} == {"tavily_read": 236, "tavily_pending": 2,
                                                             "day": budget.today(), "youtube_searches": 1}


def test_meters_read_at_once_ask_tavily_once(monkeypatch):
    asked = []

    async def slow_usage():
        asked.append(1)
        await asyncio.sleep(0.01)
        return 236

    async def two_at_once():
        return await asyncio.gather(budget.tavily_month(), budget.tavily_month())

    monkeypatch.setattr(budget, "tavily_usage", slow_usage)
    asyncio.run(two_at_once())
    assert asked == [1]


# ---- where the counts are kept

def test_on_cloud_run_the_counts_are_kept_in_the_bucket(monkeypatch, counts_file):
    stored = {}

    class Blob:
        def __init__(self, name):
            self.name = name

        def download_as_text(self):
            if self.name not in stored:
                raise NotFound("no such object")
            return stored[self.name]

        def upload_from_string(self, text, content_type):
            stored[self.name] = text

    monkeypatch.setattr(budget, "bucket", lambda: SimpleNamespace(blob=Blob))
    monkeypatch.setattr(budget, "ON_CLOUD_RUN", True)
    assert budget.load_counts() == {}
    budget.save_counts({"day": "2026-12-06", "youtube_searches": 4})
    assert budget.load_counts() == {"day": "2026-12-06", "youtube_searches": 4}
    assert list(stored) == ["counts.json"] and not counts_file.exists()
