"""Mapper's web server: the page, chat turns and builds as jobs with their live event streams, and the small routes the
page calls.

A chat turn or a build starts as a job tied to whoever started it; the page reads its events from /jobs/{id}/events, a
stream the browser reconnects to on its own, and can stop it. Nothing about a person is kept here: the browser sends the
chat, the plan and the settings with each request.
"""

from pathlib import Path
from typing import Annotated

import uvicorn
from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from google.auth.exceptions import TransportError
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from pydantic import Field, StringConstraints

from config import IAP_AUDIENCE, IAP_KEYS, LIMITS, ON_CLOUD_RUN, clamp
from plan import Plan, PlanError, Strict, apply_changes, old_videos, parse_plan, refresh_videos
from tools.budget import Keeper
from tools.search import SearchError, youtube_check
from workflow.build import run_build
from workflow.chat import ChatMessage, run_turn
from workflow.events import Job, get_job, start_job

HERE = Path(__file__).parent
EXAMPLES = HERE / "examples"

# The page and the files it loads are never kept by the browser (12/7). The build dates every file 1980, so without
# this a browser reuses an old copy for years after a deploy; and Starlette's ETag (that date and the size) would
# call a same-size edit unchanged, so revalidating isn't enough.
FRESH = {"Cache-Control": "no-store"}


class FreshFiles(StaticFiles):
    """StaticFiles whose responses say FRESH."""

    async def get_response(self, path, scope):
        response = await super().get_response(path, scope)
        response.headers.update(FRESH)
        return response


app = FastAPI()
app.mount("/static", FreshFiles(directory=HERE / "static"), name="static")   # the page's shared code and styles
google = google_requests.Request()   # fetches IAP's public keys


def signed_in(request: Request) -> str:
    """The signed-in person's email, from IAP's signed header; "local" off Cloud Run, where there is no IAP.
    FastAPI runs this in a thread, since fetching IAP's keys blocks.
    """
    if not ON_CLOUD_RUN:
        return "local"
    try:
        claims = id_token.verify_token(request.headers.get("x-goog-iap-jwt-assertion", ""), google,
                                       audience=IAP_AUDIENCE, certs_url=IAP_KEYS)
    except ValueError:   # missing, forged, expired, or for another app
        raise HTTPException(401, "Open Mapper at its own address and sign in.") from None
    except TransportError:   # Google's keys couldn't be fetched to check the sign-in
        raise HTTPException(503, "The sign-in couldn't be checked just now. Try again in a moment.") from None
    return claims["email"]


def valid_plan(data: dict | bytes) -> Plan:
    """The plan, or a 400 listing every problem with it."""
    try:
        return parse_plan(data)
    except PlanError as e:
        raise HTTPException(400, e.problems) from None


def own_job(job_id: str, person: str) -> Job:
    """The job, if this person started it and it is still kept."""
    job = get_job(job_id)
    if job is None or job.owner != person:
        raise HTTPException(404, "That job has ended.")
    return job


@app.get("/")
def index():
    return FileResponse(HERE / "index.html", headers=FRESH)


@app.get("/health")
def health():
    return {"status": "ok"}


class ChatRequest(Strict):
    """One message, with the chat so far, the map if there is one, and the settings."""

    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
    history: list[ChatMessage]
    plan: dict | None
    settings: dict


@app.post("/chat")
async def chat(body: ChatRequest, person: Annotated[str, Depends(signed_in)]) -> dict:
    """Start one chat turn; its events come from /jobs/{id}/events."""
    plan = None if body.plan is None else valid_plan(body.plan)
    job = start_job(run_turn, body.message, body.history, plan, body.settings)
    job.owner = person
    return {"job": job.id}


class BuildRequest(Strict):
    """The map, the topics to research in it, and the settings."""

    plan: dict
    topic_ids: Annotated[list[str], Field(min_length=1)]
    settings: dict


@app.post("/build")
async def build(body: BuildRequest, person: Annotated[str, Depends(signed_in)]) -> dict:
    """Start a build of these topics; its events come from /jobs/{id}/events."""
    plan = valid_plan(body.plan)
    in_plan = {t.node_id for t in plan.nodes}
    missing = [n for n in body.topic_ids if n not in in_plan]
    if missing:
        raise HTTPException(400, [f"The map has no topic {n}." for n in missing])
    job = start_job(run_build, plan, body.settings, body.topic_ids)
    job.owner = person
    return {"job": job.id}


@app.get("/jobs/{job_id}/events")
async def job_events(job_id: str, person: Annotated[str, Depends(signed_in)],
                     last_event_id: Annotated[int, Header(ge=0)] = 0) -> StreamingResponse:
    """The job's events after the last one the page saw, as a server-sent event stream that ends with the job."""
    job = own_job(job_id, person)
    events = (event.sse() async for event in job.stream(last_event_id))
    return StreamingResponse(events, media_type="text/event-stream", headers={"Cache-Control": "no-cache"})


@app.post("/jobs/{job_id}/stop")
async def stop(job_id: str, person: Annotated[str, Depends(signed_in)]) -> dict:
    """The Stop button: the job ends with a stopped event."""
    own_job(job_id, person).stop()
    return {"status": "stopping"}


class ApplyRequest(Strict):
    """A changes card's changes, and the map they change."""

    plan: dict
    changes: list


@app.post("/apply")
def apply(body: ApplyRequest) -> dict:
    """Make a changes card's changes: the new plan, which replaces the browser's copy, and the topics to research."""
    try:
        plan, research = apply_changes(valid_plan(body.plan), body.changes)
    except PlanError as e:
        raise HTTPException(400, e.problems) from None
    return {"plan": plan.model_dump(), "research": research}


@app.post("/check")
async def check(request: Request) -> dict:
    """A plan being opened (an upload, an example or the browser's saved copy), checked. As YouTube's terms ask,
    videos last looked up over 30 days ago are looked up again: one YouTube no longer has is removed.
    """
    plan = valid_plan(await request.body())
    old = old_videos(plan)
    note = ""
    if old:
        try:
            videos = await youtube_check(sorted(set(old.values())))
        except SearchError as e:   # kept as they are; the next open tries again
            note = (f"Couldn't recheck the YouTube videos last checked over {LIMITS['youtube_refresh_days']} days ago "
                    f"({e}); they stay as they are.")
        else:
            gone = {rid for rid, vid in old.items() if vid not in videos}
            fresh = {rid: (videos[vid].title, videos[vid].description) for rid, vid in old.items() if vid in videos}
            plan = refresh_videos(plan, gone, fresh)
            if gone:
                note = f"Videos removed because YouTube no longer has them: {len(gone)}."
    return {"plan": plan.model_dump(), "note": note}


@app.get("/quota")
async def quota() -> dict:
    """The month's Tavily credits and the day's YouTube searches, for the page's Quotas meters, which ask after each
    job and every minute (None if unread).
    """
    usage = await Keeper(clamp({})).snapshot()
    return {"tavily_month": usage["tavily_month"], "tavily_monthly_credits": LIMITS["tavily_monthly_credits"],
            "youtube_today": usage["youtube_today"]}


def example_plans() -> dict[str, Plan]:
    """The example maps that open, by file name; a file that isn't a plan yet (they are empty until step 17) is left
    out.
    """
    plans = {}
    for path in sorted(EXAMPLES.glob("*.json")):
        try:
            plans[path.stem] = parse_plan(path.read_bytes())
        except PlanError:
            continue
    return plans


@app.get("/examples")
def examples() -> list[dict]:
    """The Examples menu: each example's id, name and topic count."""
    return [{"id": name, "name": plan.name, "topics": len(plan.nodes)} for name, plan in example_plans().items()]


@app.get("/examples/{name}")
def example(name: str):
    """One example's plan file, which the page then opens through /check."""
    if name not in example_plans():
        raise HTTPException(404, "No such example.")
    return FileResponse(EXAMPLES / f"{name}.json", headers=FRESH)


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
