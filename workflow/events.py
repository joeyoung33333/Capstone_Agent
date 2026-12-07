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
from pydantic import BaseModel

from config import LIMITS, TIMEOUTS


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

    def stop(self) -> None:
        """Stop the job: the Stop button, or nobody watching."""
        self.task.cancel()

    def stop_if_unwatched(self) -> None:
        """Stop the job TIMEOUTS["unwatched_s"] from now unless a stream connects before then, so a closed tab stops
        spending.
        """
        self.timer = asyncio.get_running_loop().call_later(TIMEOUTS["unwatched_s"], self.stop)


JOBS: dict[str, Job] = {}


async def run_job(job: Job, fn, args: tuple) -> None:
    """Run the job's work, then emit its end event: done, stopped, or failed with the reason."""
    end = {"status": "stopped"}   # cancelled: CancelledError isn't an Exception, so it passes on after the end event
    try:
        await fn(job, *args)
        end = {"status": "done"}
    except Exception as e:
        logging.exception("job %s failed", job.id)
        end = {"status": "failed", "error": str(e)}   # in words for the page; the log keeps its type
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
    job.task = asyncio.create_task(run_job(job, fn, args))
    job.stop_if_unwatched()   # the page opens its stream right away
    return job


def get_job(job_id: str) -> Job | None:
    """A job still kept, by its id."""
    return JOBS.get(job_id)


def why(e: Exception) -> str:
    """A failed agent run in words, for the chat and its Activity row."""
    return "it took too long" if isinstance(e, TimeoutError) else f"{type(e).__name__}: {e}"


def row_text(value) -> str:
    """What a row shows of a prompt, input or output, cut to LIMITS["row_chars"]: text as it is, unless it is JSON
    (a tool's answer or arguments); that and anything else as indented JSON.
    """
    if isinstance(value, BaseModel):
        value = value.model_dump()
    if isinstance(value, str):
        try:
            value = json.loads(value)
        except ValueError:
            pass
    text = value if isinstance(value, str) else json.dumps(value, indent=1, ensure_ascii=False)
    return text if len(text) <= LIMITS["row_chars"] else text[:LIMITS["row_chars"]] + " …"


class TraceHooks(RunHooks):
    """Each agent run and each tool call as a row of the Activity pane, in the shape the page reads: {row, d, kind,
    id, label, from, to, detail, input, output, error}. A row is sent when it starts, again when an agent's first
    model call shows what it was sent, and again when it ends. An agent's input is its instructions and its latest
    message, its output its structured answer, its detail its model calls' times; a tool's input is its arguments,
    its output its answer. Researchers run inside the lead's research_topics, so their rows sit two levels deeper
    than the mapper's, lead's and judge's.
    """

    def __init__(self, job: Job):
        self.job = job
        self.rows = 0
        self.open = {}       # rows not ended yet, by agent name or tool call id
        self.asked_at = {}   # agent name → when its current model call started

    def begin(self, key: str, agent_name: str, kind: str, label: str, arguments: str = "") -> None:
        """Send a new row, started now, with a tool's arguments."""
        if agent_name.startswith("Researcher"):   # "Researcher 2": inside the lead's research_topics
            agent_id = "r" + agent_name.split()[-1]
            depth = 2
        else:
            agent_id = agent_name.lower()
            depth = 0
        if kind == "tool":
            depth += 1
        self.rows += 1
        row = {"row": self.rows, "d": depth, "kind": kind, "id": agent_id, "label": label,
               "from": self.job.seconds(), "to": None, "detail": "", "input": arguments, "output": "", "error": ""}
        self.open[key] = row
        self.job.emit("row", dict(row))   # a copy: the open row changes, a sent event doesn't

    def finish(self, key: str, output: str = "", error: str = "") -> None:
        """Send the row again, ended now, with what it gave back and any error. A model call still running (the run
        failed or timed out during it) is listed with the others, unanswered.
        """
        row = {**self.open.pop(key), "to": self.job.seconds(), "output": output, "error": error[:LIMITS["row_chars"]]}
        started = self.asked_at.pop(key, None)
        if started is not None:
            took = f"{time.monotonic() - started:.1f} s, no answer"
            row["detail"] = f"{row['detail']}, {took}" if row["detail"] else f"Model calls: {took}"
        self.job.emit("row", row)

    def end_open_rows(self, agent_id: str = "", error: str = "") -> None:
        """End the rows a run left open when it failed or timed out, so none stays running on the page: one agent's
        (its row id, such as r2) while others still run, or every row; error says why, if it failed.
        """
        for key, row in list(self.open.items()):
            if not agent_id or row["id"] == agent_id:
                self.finish(key, error=error)

    async def on_agent_start(self, context, agent) -> None:
        self.begin(agent.name, agent.name, "agent", agent.name)

    async def on_llm_start(self, context, agent, system_prompt, input_items) -> None:
        self.asked_at[agent.name] = time.monotonic()
        row = self.open[agent.name]
        if not row["input"]:   # its first model call: show what it was sent while it works
            latest = row_text(input_items[-1]["content"])
            row["input"] = row_text(f"{latest}\n\n---\n\n{system_prompt}")   # its message, then its instructions
            self.job.emit("row", dict(row))

    async def on_llm_end(self, context, agent, response) -> None:
        row = self.open[agent.name]
        took = f"{time.monotonic() - self.asked_at.pop(agent.name):.1f} s"
        row["detail"] = f"{row['detail']}, {took}" if row["detail"] else f"Model calls: {took}"

    async def on_agent_end(self, context, agent, output) -> None:
        self.finish(agent.name, output=row_text(output))

    async def on_tool_start(self, context, agent, tool) -> None:
        self.begin(context.tool_call_id, agent.name, "tool", tool.name, row_text(context.tool_arguments))

    async def on_tool_end(self, context, agent, tool, result) -> None:
        try:
            answer = json.loads(result)
        except ValueError:   # not a tool's JSON: the SDK's own words, such as a tool that timed out
            answer = {"error": result}
        error = ""
        if isinstance(answer, dict):   # search tools answer with a list
            error = answer.get("error") or "; ".join(answer.get("problems", []))
        self.finish(context.tool_call_id, output=row_text(result), error=error)
