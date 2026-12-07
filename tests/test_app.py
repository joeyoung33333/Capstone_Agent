"""Tests for app.py: each route through FastAPI's test client. The chat turn, YouTube, the usage and IAP's keys are
faked, so there are no model calls, searches or network requests.
"""

import asyncio
import json
import shutil
import time
from pathlib import Path
from types import SimpleNamespace

import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi import HTTPException
from fastapi.testclient import TestClient
from google.auth import crypt, jwt
from google.auth.exceptions import TransportError

import app as server
from config import IAP_AUDIENCE, IAP_KEYS
from plan import now
from tools.budget import Keeper
from tools.search import SearchError, Video
from workflow import events

EXAMPLE_FILE = Path(__file__).parent.parent / "documentation" / "plan_example.json"
EXAMPLE = json.loads(EXAMPLE_FILE.read_text())
YOU = {"role": "user", "text": "Hydroponics", "asks_question": False, "cards": ""}
VIDEO = "kyM5xeI1Q6M"   # the example's one video, resource n06-r22


@pytest.fixture(autouse=True)
def fresh_jobs(monkeypatch):
    monkeypatch.setattr(events, "JOBS", {})


@pytest.fixture
def client():
    with TestClient(server.app) as test_client:   # one event loop for every request, so jobs run between them
        yield test_client
    server.app.dependency_overrides.clear()


async def answers(job, message, history, plan, settings):
    """A chat turn that reports what it was given."""
    job.emit("row", {"message": message, "history": [m.role for m in history], "topics": plan and len(plan.nodes),
                     "settings": settings})
    job.emit("reply", {"text": "Are you a beginner?", "asks_question": True, "cards": ""})


async def waits(job, message, history, plan, settings):
    """A chat turn that runs until it is stopped."""
    job.emit("row", {})
    await asyncio.sleep(10)


def start(client, monkeypatch, turn=answers, **body):
    monkeypatch.setattr(server, "run_turn", turn)
    return client.post("/chat", json={"message": "Hydroponics", "history": [], "plan": None, "settings": {}, **body})


def read(client, job_id, **headers) -> list[tuple[int, str, dict]]:
    """The job's stream, as (id, kind, data) for each event."""
    response = client.get(f"/jobs/{job_id}/events", headers=headers)
    assert response.headers["content-type"].startswith("text/event-stream")
    got = []
    for block in response.text.strip().split("\n\n"):
        fields = dict(line.split(": ", 1) for line in block.split("\n"))
        got.append((int(fields["id"]), fields["event"], json.loads(fields["data"])))
    return got


# ---- the page

def test_the_page_and_its_static_files_are_served(client):
    page = client.get("/").text
    assert '<script src="/static/app.js"></script>' in page and 'id="newChat"' in page
    assert client.get("/static/mapper.js").status_code == client.get("/static/app.js").status_code == 200
    assert client.get("/static/mapper.css").headers["content-type"].startswith("text/css")


# ---- a chat turn and its stream

def test_a_chat_turn_runs_as_a_job_whose_stream_ends_with_it(client, monkeypatch):
    started = start(client, monkeypatch, message="  Yes, a beginner ", history=[YOU], plan=EXAMPLE,
                    settings={"testing": True})
    got = read(client, started.json()["job"])
    assert [(n, kind) for n, kind, _ in got] == [(1, "row"), (2, "reply"), (3, "end")]
    assert got[0][2] == {"message": "Yes, a beginner", "history": ["user"], "topics": 8, "settings": {"testing": True}}
    assert got[-1][2] == {"status": "done"}


def test_a_reconnect_gets_the_events_after_the_last_one_it_saw(client, monkeypatch):
    job_id = start(client, monkeypatch).json()["job"]
    assert [n for n, _, _ in read(client, job_id, **{"Last-Event-ID": "2"})] == [3]


@pytest.mark.parametrize("last", ["-1", "two", "1.5"])
def test_a_last_event_id_that_isnt_a_whole_number_is_refused(client, monkeypatch, last):
    job_id = start(client, monkeypatch).json()["job"]
    assert client.get(f"/jobs/{job_id}/events", headers={"Last-Event-ID": last}).status_code == 422


@pytest.mark.parametrize("body, status", [
    ({"message": "   "}, 422),                                                 # nothing to answer
    ({"history": [{**YOU, "role": "assistant"}]}, 422),                        # not a chat the page keeps
    ({"history": [{"role": "user", "text": "Hi"}]}, 422),
    ({"plan": {**EXAMPLE, "nodes": []}}, 400),                                 # not a valid plan
    ({"settings": "fast"}, 422),
])
def test_a_message_chat_or_plan_that_doesnt_fit_is_refused_before_a_job_starts(client, monkeypatch, body, status):
    response = start(client, monkeypatch, **body)
    assert response.status_code == status and events.JOBS == {}


def test_a_bad_plan_is_refused_with_its_problems(client, monkeypatch):
    response = start(client, monkeypatch, plan={**EXAMPLE, "scope": "huge"})
    assert response.status_code == 400 and "scope" in json.dumps(response.json()["detail"])


def test_stop_ends_the_turn(client, monkeypatch):
    job_id = start(client, monkeypatch, turn=waits).json()["job"]
    assert client.post(f"/jobs/{job_id}/stop").json() == {"status": "stopping"}
    assert read(client, job_id)[-1][1:] == ("end", {"status": "stopped"})


def ada() -> str:
    return "ada@columbia.edu"


def bob() -> str:
    return "bob@columbia.edu"


def test_only_the_person_who_started_a_turn_can_read_or_stop_it(client, monkeypatch):
    server.app.dependency_overrides[server.signed_in] = ada
    job_id = start(client, monkeypatch, turn=waits).json()["job"]
    server.app.dependency_overrides[server.signed_in] = bob
    assert client.get(f"/jobs/{job_id}/events").status_code == 404
    assert client.post(f"/jobs/{job_id}/stop").status_code == 404
    assert events.JOBS[job_id].ended is None   # still running
    assert client.get("/jobs/nope/events").status_code == 404


# ---- a build

async def builds(job, plan, settings, topic_ids):
    """A build that reports what it was given."""
    job.emit("built", {"topics": len(plan.nodes), "topic_ids": topic_ids, "settings": settings})


def test_a_build_runs_as_a_job_of_the_person_who_started_it_for_the_topics_asked(client, monkeypatch):
    monkeypatch.setattr(server, "run_build", builds)
    server.app.dependency_overrides[server.signed_in] = ada
    body = {"plan": EXAMPLE, "topic_ids": ["n04", "n05"], "settings": {"testing": True}}
    job_id = client.post("/build", json=body).json()["job"]
    got = read(client, job_id)
    assert got[0][1:] == ("built", {"topics": 8, "topic_ids": ["n04", "n05"], "settings": {"testing": True}})
    assert got[-1][1:] == ("end", {"status": "done"}) and events.JOBS[job_id].owner == "ada@columbia.edu"


@pytest.mark.parametrize("ids, status", [([], 422), (["n04", "n99"], 400)])
def test_a_build_of_no_topic_or_one_the_map_lacks_is_refused(client, monkeypatch, ids, status):
    monkeypatch.setattr(server, "run_build", builds)
    response = client.post("/build", json={"plan": EXAMPLE, "topic_ids": ids, "settings": {}})
    assert response.status_code == status and events.JOBS == {}


# ---- who is signed in

KEY = ec.generate_private_key(ec.SECP256R1())
OTHER_KEY = ec.generate_private_key(ec.SECP256R1())


def token(key=KEY, **claims) -> str:
    """A JWT signed the way IAP signs its header."""
    pem = key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
                            serialization.NoEncryption())
    signer = crypt.ES256Signer.from_string(pem, key_id="k1")
    issued = int(time.time())
    payload = {"aud": IAP_AUDIENCE, "iss": "https://cloud.google.com/iap", "iat": issued, "exp": issued + 600,
               "sub": "accounts.google.com:1", "email": "ada@columbia.edu", **claims}
    return jwt.encode(signer, payload).decode()


def iap_keys(url, method="GET", **kwargs):
    """IAP's public keys, as https://www.gstatic.com/iap/verify/public_key serves them: key id → PEM."""
    assert url == IAP_KEYS
    pem =KEY.public_key().public_bytes(serialization.Encoding.PEM, serialization.PublicFormat.SubjectPublicKeyInfo)
    return SimpleNamespace(status=200, data=json.dumps({"k1": pem.decode()}).encode())


def asking(header: str | None) -> SimpleNamespace:
    return SimpleNamespace(headers={} if header is None else {"x-goog-iap-jwt-assertion": header})


@pytest.fixture
def on_cloud_run(monkeypatch):
    monkeypatch.setattr(server, "ON_CLOUD_RUN", True)
    monkeypatch.setattr(server, "google", iap_keys)


def test_on_cloud_run_the_person_is_the_email_in_iaps_signed_header(on_cloud_run):
    assert server.signed_in(asking(token())) == "ada@columbia.edu"


@pytest.mark.parametrize("header", [
    None,                                                     # no header: not through IAP
    "not-a-token",
    token(key=OTHER_KEY),                                     # signed with another key
    token(aud="/projects/1/locations/us-east1/services/x"),   # for another app
    token(iat=int(time.time()) - 1200, exp=int(time.time()) - 600),   # expired
])
def test_a_missing_or_bad_header_is_refused(on_cloud_run, header):
    with pytest.raises(HTTPException) as refused:
        server.signed_in(asking(header))
    assert refused.value.status_code == 401


def test_if_googles_keys_cant_be_fetched_the_sign_in_check_says_so(on_cloud_run, monkeypatch):
    def unreachable(url, method="GET", **kwargs):
        raise TransportError("connection reset")

    monkeypatch.setattr(server, "google", unreachable)
    with pytest.raises(HTTPException) as refused:
        server.signed_in(asking(token()))
    assert refused.value.status_code == 503


def test_a_chat_turn_without_the_header_is_refused_on_cloud_run(client, monkeypatch, on_cloud_run):
    assert start(client, monkeypatch).status_code == 401 and events.JOBS == {}


def test_off_cloud_run_everyone_is_local():
    assert server.signed_in(asking(None)) == "local"


# ---- Apply

def test_apply_makes_the_changes_and_says_what_needs_research(client):
    add = {"op": "add_topic", "name": "Pests", "description": "Pest control.", "parent_ids": ["n04"],
           "child_ids": []}
    known = {"op": "mark_known", "node_id": "n05", "known": True}
    response = client.post("/apply", json={"plan": EXAMPLE, "changes": [add, known]}).json()
    topics = {t["name"]: t for t in response["plan"]["nodes"]}
    assert topics["Plant Nutrition"]["node_id"] in topics["Pests"]["parent_ids"]
    assert topics["Hydroponic Growing Media"]["known"]
    assert response["research"] == [topics["Pests"]["node_id"]]


def test_apply_refuses_a_change_that_cant_be_made(client):
    response = client.post("/apply", json={"plan": EXAMPLE, "changes": [{"op": "mark_known", "node_id": "n99",
                                                                          "known": True}]})
    assert response.status_code == 400 and "n99" in json.dumps(response.json()["detail"])


# ---- opening a plan

def with_video_checked(when: str) -> dict:
    """The example with its video last checked then, and a quiz question linked to it."""
    plan = json.loads(json.dumps(EXAMPLE))
    topic = next(t for t in plan["nodes"] if t["node_id"] == "n06")
    next(r for r in topic["resources"] if r["resource_id"] == "n06-r22")["updated_at"] = when
    topic["questions"][-1]["resource_id"] = "n06-r22"
    return plan


def youtube_says(monkeypatch, answer):
    asked = []

    async def fake_check(video_ids):
        asked.append(video_ids)
        if isinstance(answer, Exception):
            raise answer
        return answer

    monkeypatch.setattr(server, "youtube_check", fake_check)
    return asked


def n06(response) -> dict:
    return next(t for t in response.json()["plan"]["nodes"] if t["node_id"] == "n06")


def test_opening_a_plan_rechecks_videos_older_than_30_days(client, monkeypatch):
    asked = youtube_says(monkeypatch, {VIDEO: Video(usable=True, seconds=600, title="New name", description="New.")})
    response = client.post("/check", content=json.dumps(with_video_checked("2026-01-01T00:00:00Z")))
    video = next(r for r in n06(response)["resources"] if r["resource_id"] == "n06-r22")
    assert asked == [[VIDEO]] and (video["name"], video["description"]) == ("New name", "New.")
    assert video["updated_at"] != "2026-01-01T00:00:00Z" and response.json()["note"] == ""


def test_a_video_youtube_no_longer_has_is_removed_with_its_quiz_link(client, monkeypatch):
    youtube_says(monkeypatch, {})
    response = client.post("/check", content=json.dumps(with_video_checked("2026-01-01T00:00:00Z")))
    topic = n06(response)
    assert "n06-r22" not in [r["resource_id"] for r in topic["resources"]]
    assert topic["questions"][-1]["resource_id"] is None
    assert response.json()["note"] == "Videos removed because YouTube no longer has them: 1."


def test_when_some_old_videos_are_gone_only_those_are_removed(client, monkeypatch):
    plan = with_video_checked("2026-01-01T00:00:00Z")
    topic = next(t for t in plan["nodes"] if t["node_id"] == "n06")
    old_video = next(r for r in topic["resources"] if r["resource_id"] == "n06-r22")
    second = {**old_video, "resource_id": "n06-r99", "url": "https://www.youtube.com/watch?v=abcdefghijk"}
    topic["resources"].append(second)
    plan["next_number"] = 100
    youtube_says(monkeypatch, {"abcdefghijk": Video(usable=True, seconds=600, title="Still here", description="")})
    response = client.post("/check", content=json.dumps(plan))
    ids = [r["resource_id"] for r in n06(response)["resources"]]
    assert "n06-r22" not in ids and "n06-r99" in ids
    assert response.json()["note"] == "Videos removed because YouTube no longer has them: 1."


def test_if_youtube_cant_be_asked_the_plan_opens_as_it_is(client, monkeypatch):
    youtube_says(monkeypatch, SearchError("YouTube", "daily limit"))
    plan = with_video_checked("2026-01-01T00:00:00Z")
    response = client.post("/check", content=json.dumps(plan)).json()
    assert response["plan"] == plan
    assert response["note"] == ("Couldn't recheck the YouTube videos last checked over 30 days ago (YouTube: daily "
                                "limit); they stay as they are.")


def test_recent_videos_arent_rechecked(client, monkeypatch):
    asked = youtube_says(monkeypatch, {})
    plan = with_video_checked(now())
    assert client.post("/check", content=json.dumps(plan)).json() == {"plan": plan, "note": ""} and asked == []


@pytest.mark.parametrize("content, problem", [("{not json", "The file isn't valid JSON."),
                                              ("[1, 2]", "The file isn't a Mapper plan")])
def test_a_file_that_isnt_a_plan_is_refused_with_why(client, content, problem):
    response = client.post("/check", content=content)
    assert response.status_code == 400 and response.json()["detail"][0].startswith(problem)


# ---- usage and examples

def test_quota_gives_the_months_tavily_credits_and_the_days_youtube_searches(client, monkeypatch):
    async def fake_snapshot(self):
        return {"tavily_credits": 0, "tavily_month": 220, "youtube_searches": 0, "youtube_today": None}

    monkeypatch.setattr(Keeper, "snapshot", fake_snapshot)
    assert client.get("/quota").json() == {"tavily_month": 220, "tavily_monthly_credits": 1000, "youtube_today": None}


def test_the_examples_menu_lists_only_files_that_open(client, monkeypatch, tmp_path):
    shutil.copy(EXAMPLE_FILE, tmp_path / "hydroponics.json")
    (tmp_path / "espresso.json").write_text("")               # not built yet
    (tmp_path / "broken.json").write_text('{"name": "x"}')
    monkeypatch.setattr(server, "EXAMPLES", tmp_path)
    assert client.get("/examples").json() == [{"id": "hydroponics", "name": EXAMPLE["name"], "topics": 8}]
    assert client.get("/examples/hydroponics").json() == EXAMPLE
    assert client.get("/examples/espresso").status_code == 404
