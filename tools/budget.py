"""The budget keeper: counts what each job spends and stops it at the limits. Python, not an agent.

Per job (a chat turn or a build), each source may make as many calls as its setting allows; 0 turns it off. Per day,
YouTube searches stop at the youtube_daily_stop setting, counted across jobs and kept in the bucket so the count
survives restarts. Per month, Tavily's credits are read from its /usage endpoint for the Quotas meter; Tavily itself
refuses searches past the plan's limit.
"""

import asyncio
import functools
import json
import logging
import math
import time
from collections import Counter
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from google.api_core.exceptions import NotFound
from google.cloud import storage

from config import BUCKET, COUNTS, LIMITS, ON_CLOUD_RUN, YOUTUBE_DAY
from tools.search import tavily_usage

USED_UP = "budget used up, finish with what you have"
LOCAL_COUNTS = Path(__file__).parent.parent / COUNTS

counts_lock = asyncio.Lock()   # one read and write of the stored counts at a time
tavily_read_at = -math.inf     # when Tavily's /usage was last read
tavily_used = None             # the credits it reported at the last read that worked (None before one)
tavily_spent = 0               # the credits this copy of the app has spent that Tavily's count doesn't show yet


class Keeper:
    """What one job has spent, against the job's clamped settings."""

    def __init__(self, settings: dict):
        self.settings = settings
        self.used = Counter()   # calls made, by the setting that caps them

    async def take(self, setting: str) -> str | None:
        """Count one call (for Tavily, one credit) before it is made, against the setting that caps it, such as
        "youtube_searches": None if allowed, or the message a tool returns instead of searching.
        """
        global tavily_spent
        if self.used[setting] >= self.settings[setting]:
            return USED_UP
        self.used[setting] += 1   # before any wait, so searches made at once can't all pass the check
        if setting == "tavily_credits":
            tavily_spent += 1
        if setting == "youtube_searches":
            try:
                allowed = await take_today(self.settings["youtube_daily_stop"])
            except BaseException:   # the bucket failed, or the search ran out of time waiting for it
                self.used[setting] -= 1
                raise
            if not allowed:
                self.used[setting] -= 1
                return USED_UP
        return None

    async def snapshot(self) -> dict:
        """The Quotas meters: this job's Tavily credits and YouTube searches, and the month's and day's totals (None
        for a total that couldn't be read).
        """
        try:
            youtube = await youtube_today()
        except Exception:   # the stored counts couldn't be read
            youtube = None
        return {"tavily_credits": self.used["tavily_credits"], "tavily_month": await tavily_month(),
                "youtube_searches": self.used["youtube_searches"], "youtube_today": youtube}


def today() -> str:
    """The date where YouTube's day starts (midnight Pacific)."""
    return datetime.now(ZoneInfo(YOUTUBE_DAY)).date().isoformat()


async def youtube_today() -> int:
    """YouTube searches made today, by every job (and every instance: a deploy can briefly run two)."""
    counts = await asyncio.to_thread(load_counts)
    return counts["youtube_searches"] if counts.get("day") == today() else 0


async def take_today(stop: int) -> bool:
    """Add one YouTube search to today's count, unless that would pass the stop."""
    async with counts_lock:
        used = await youtube_today()
        if used >= stop:
            return False
        await asyncio.to_thread(save_counts, {"day": today(), "youtube_searches": used + 1})
        return True


async def tavily_month() -> int | None:
    """Tavily credits used this month: Tavily's /usage, reread every few minutes (or after a minute while this copy
    has credits it doesn't show yet), plus those credits; None until Tavily has answered once.
    """
    global tavily_read_at, tavily_used, tavily_spent
    age = time.monotonic() - tavily_read_at
    if age > LIMITS["tavily_usage_cache_s"] or (tavily_spent and age > LIMITS["tavily_usage_reread_s"]):
        tavily_read_at = time.monotonic()   # set first, so calls made meanwhile don't ask again
        try:
            used = await tavily_usage()
        except Exception:   # a failed call, or a reply in a shape Tavily doesn't document: the last count stands
            logging.warning("Tavily's usage couldn't be read")
        else:
            if tavily_used is not None:
                # Its count lags minutes behind searches (12/6), so this copy's credits leave tavily_spent only as
                # the count rises: a rise is taken as this copy's credits first
                tavily_spent -= min(tavily_spent, max(0, used - tavily_used))
            tavily_used = used
    return None if tavily_used is None else tavily_used + tavily_spent


@functools.cache
def bucket() -> storage.Bucket:
    """The bucket, through one client for the whole app (making a client takes about half a second)."""
    return storage.Client().bucket(BUCKET)


def load_counts() -> dict:
    """The stored counts: an object in the bucket on Cloud Run, a file locally; {} before the first save."""
    try:
        if ON_CLOUD_RUN:
            return json.loads(bucket().blob(COUNTS).download_as_text())
        return json.loads(LOCAL_COUNTS.read_text())
    except (NotFound, FileNotFoundError):
        return {}


def save_counts(counts: dict) -> None:
    """Store the counts where load_counts reads them."""
    text = json.dumps(counts)
    if ON_CLOUD_RUN:
        bucket().blob(COUNTS).upload_from_string(text, content_type="application/json")
    else:
        LOCAL_COUNTS.write_text(text)
