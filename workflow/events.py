"""A job's numbered events, the live stream that sends them, and the hooks that turn agent runs into Activity rows.

A job is one chat turn or one build, run as a background task. Each event it emits gets the next number, so a stream
that drops reconnects with the last number it saw (Last-Event-ID) and gets the rest. Every job ends with an "end"
event: done, stopped or failed. Chat and build add their own kinds, such as cards, map updates and replies.
"""

import asyncio
import json
import logging
import time
import uuid
from dataclasses import dataclass

from agents import RunHooks

from config import TIMEOUTS


@dataclass
class Event:
    """One numbered event of a job."""

    id: int
    kind: str
    data: dict

    def sse(self) -> str:
        """The event as a server-sent event."""
        return f"id: {self.id}\nevent: {self.kind}\ndata: {json.dumps(self.data)}\n\n"


class Job:
    """One chat turn or build: the events it has emitted, and the task emitting them."""

    def __init__(self):
        self.id = uuid.uuid4().hex
        self.started = time.monotonic()
        self.events: list[Event] = []
        self.changed = asyncio.Event()   # set when an event is added, then replaced by a fresh one
        self.task: asyncio.Task | None = None
        self.watchers = 0                # streams connected now
        self.timer: asyncio.TimerHandle | None = None   # stops the job unless a stream connects first
        self.ended: float | None = None  # when the job finished
        self.owner = ""                  # who started it, the only one who may read or stop it (app.py sets it)

    def seconds(self) -> float:
        """Seconds since the job started, as the Activity pane shows them."""
        return round(time.monotonic() - self.started, 1)

    def emit(self, kind: str, data: dict) -> None:
        """Add the next numbered event and wake every stream waiting for one."""
        self.events.append(Event(len(self.events) + 1, kind, data))
        self.changed.set()
        self.changed = asyncio.Event()

    async def stream(self, after: int = 0):
        """Every event after number `after`, as they come, until the job's end event."""
        self.watchers += 1
        if self.timer:
            self.timer.cancel()
        try:
            while True:
                while after < len(self.events):
                    after += 1
                    yield self.events[after - 1]
                if self.ended is not None:
                    return
                await self.changed.wait()
        finally:
            self.watchers -= 1
            if self.watchers == 0:
                self.stop_if_unwatched()

    def cancel(self) -> None:
        """Stop the job: the Stop button, or nobody watching."""
        self.task.cancel()

    def stop_if_unwatched(self) -> None:
        """Stop the job TIMEOUTS["unwatched_s"] from now unless a stream connects before then, so a closed tab stops
        spending.
        """
        self.timer = asyncio.get_running_loop().call_later(TIMEOUTS["unwatched_s"], self.cancel)


JOBS: dict[str, Job] = {}


async def run(job: Job, fn, args: tuple) -> None:
    """Run the job's work, then emit its end event: done, stopped, or failed with the reason."""
    end = {"status": "stopped"}   # cancelled: CancelledError isn't an Exception, so it passes on after the end event
    try:
        await fn(job, *args)
        end = {"status": "done"}
    except Exception as e:
        logging.exception("job %s failed", job.id)
        end = {"status": "failed", "error": f"{type(e).__name__}: {e}"}
    finally:
        job.ended = time.monotonic()
        job.emit("end", end)


def start_job(fn, *args) -> Job:
    """Start fn(job, *args) as a background job and return the job. Jobs that finished more than
    TIMEOUTS["job_kept_s"] ago are forgotten.
    """
    now = time.monotonic()
    old = [key for key, job in JOBS.items() if job.ended is not None and now - job.ended > TIMEOUTS["job_kept_s"]]
    for key in old:
        del JOBS[key]
    job = Job()
    JOBS[job.id] = job
    job.task = asyncio.create_task(run(job, fn, args))
    job.stop_if_unwatched()   # the page opens its stream right away
    return job


def get_job(job_id: str) -> Job | None:
    """A job still kept, by its id."""
    return JOBS.get(job_id)


class TraceHooks(RunHooks):
    """Each agent run and each tool call as a row of the Activity pane, sent when it starts and again when it ends, in
    the shape the page reads: {row, d, kind, id, label, from, to, detail}. Researchers run inside the lead's
    research_topics, so their rows sit two levels deeper than the mapper's, lead's and judge's.
    """

    def __init__(self, job: Job):
        self.job = job
        self.rows = 0
        self.open = {}   # rows not ended yet, by agent name or tool call id

    def begin(self, key: str, agent: str, kind: str, label: str) -> None:
        """Send a new row, started now."""
        if agent.startswith("Researcher"):   # "Researcher 2": inside the lead's research_topics
            agent_id = "r" + agent.split()[-1]
            depth = 2
        else:
            agent_id = agent.lower()
            depth = 0
        if kind == "tool":
            depth += 1
        self.rows += 1
        row = {"row": self.rows, "d": depth, "kind": kind, "id": agent_id, "label": label,
               "from": self.job.seconds(), "to": None, "detail": ""}
        self.open[key] = row
        self.job.emit("row", row)

    def finish(self, key: str) -> None:
        """Send the row again, ended now."""
        self.job.emit("row", {**self.open.pop(key), "to": self.job.seconds()})

    def end_open_rows(self, agent_id: str = "") -> None:
        """End the rows a run left open when it failed or timed out, so none stays running on the page: one agent's
        (its row id, such as r2) while others still run, or every row.
        """
        for key, row in list(self.open.items()):
            if not agent_id or row["id"] == agent_id:
                self.finish(key)

    async def on_agent_start(self, context, agent) -> None:
        self.begin(agent.name, agent.name, "agent", agent.name)

    async def on_agent_end(self, context, agent, output) -> None:
        self.finish(agent.name)

    async def on_tool_start(self, context, agent, tool) -> None:
        self.begin(context.tool_call_id, agent.name, "tool", tool.name)

    async def on_tool_end(self, context, agent, tool, result) -> None:
        self.finish(context.tool_call_id)
