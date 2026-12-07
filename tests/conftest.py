"""Each test gets its own jobs and its own counts file (YouTube's and Tavily's numbers)."""

import asyncio

import pytest

from tools import budget
from workflow import events


@pytest.fixture(autouse=True)
def fresh_jobs_and_counts(monkeypatch, tmp_path):
    monkeypatch.setattr(events, "JOBS", {})
    monkeypatch.setattr(budget, "ON_CLOUD_RUN", False)
    monkeypatch.setattr(budget, "LOCAL_COUNTS", tmp_path / "counts.json")
    monkeypatch.setattr(budget, "counts_lock", asyncio.Lock())
