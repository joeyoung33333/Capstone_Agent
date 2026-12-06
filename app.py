"""Web server for the learning-map agent.

A skeleton for now: it serves the page and a health check, so the Cloud Run deploy and sign-in can be tested.
It also has a temporary deploy-check page (/test), to be removed once the checks pass.
"""

import asyncio
import json
import os
import time
from datetime import datetime, timezone
from pathlib import Path

import httpx
import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.responses import FileResponse, HTMLResponse, StreamingResponse

load_dotenv()  # local runs read .env; on Cloud Run the keys come from Secret Manager as environment variables

app = FastAPI()


@app.get("/")
def index():
    return FileResponse(Path(__file__).parent / "index.html")


@app.get("/health")
def health():
    return {"status": "ok"}


# ---------------------------------------------------------------------------------------------------------------
# Temporary deploy checks. They answer three questions on Cloud Run itself, behind the Columbia sign-in:
#   1. Does a live event stream arrive tick by tick, while a background task produces it?
#   2. Do the keys from Secret Manager work, and can the service write to and read from the bucket?
#   3. Does Tavily's usage endpoint cost credits? (Its docs don't say; the page calls it twice and compares.)
# ---------------------------------------------------------------------------------------------------------------
BUCKET = "ieor-e4570-agai-mapper"

TEST_PAGE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Deploy check</title>
<style>body{font:14px system-ui,sans-serif;margin:24px;max-width:760px;color:#222}h2{font-size:16px;margin:22px 0 6px}
pre{background:#f4f4f2;border:1px solid #ddd;border-radius:6px;padding:10px;white-space:pre-wrap;min-height:1.4em}
button{font:inherit;padding:6px 12px;cursor:pointer}p{margin:4px 0 8px;color:#555}</style></head><body>
<h1>Deploy check</h1><p>A temporary page for the test deploy. Nothing here is part of the app.</p>
<h2>1. Live stream</h2><p>A background task sends 10 ticks, one a second. Each line should appear about a second after the one before.</p>
<button id="stream">Start the stream</button><pre id="stream-out"></pre>
<h2>2. YouTube key and the bucket</h2><p>One YouTube call (1 unit of the daily 10,000) and one small file written to the bucket and read back.</p>
<button id="services">Check YouTube and the bucket</button><pre id="services-out"></pre>
<h2>3. Tavily key</h2><p>Calls Tavily's usage endpoint twice. Its docs don't say whether that costs credits; if both counts match, it's free.</p>
<button id="tavily">Check Tavily</button><pre id="tavily-out"></pre>
<script>
const $ = id => document.getElementById(id);
$("stream").onclick = () => {
  const out = $("stream-out"), t0 = performance.now(), es = new EventSource("/test/stream");
  out.textContent = "";
  es.addEventListener("tick", e => {
    const d = JSON.parse(e.data), arrived = ((performance.now() - t0) / 1000).toFixed(2);
    out.textContent += `tick ${d.n}: sent at ${d.server_s} s, arrived at ${arrived} s\\n`;
  });
  es.addEventListener("done", () => { out.textContent += "done\\n"; es.close(); });
  es.onerror = () => { out.textContent += "the stream failed or closed early\\n"; es.close(); };
};
async function show(url, out) {
  out.textContent = "checking...";
  try { const r = await fetch(url); out.textContent = "HTTP " + r.status + "\\n" + JSON.stringify(await r.json(), null, 2); }
  catch (e) { out.textContent = "failed: " + e; }
}
$("services").onclick = () => show("/test/services", $("services-out"));
$("tavily").onclick = () => show("/test/tavily", $("tavily-out"));
</script></body></html>"""


@app.get("/test")
def test_page():
    return HTMLResponse(TEST_PAGE)


@app.get("/test/stream")
async def test_stream():
    queue: asyncio.Queue = asyncio.Queue()

    async def ticker():  # the background task: stands in for an agent run producing events
        for n in range(1, 11):
            await asyncio.sleep(1)
            await queue.put(n)
        await queue.put(None)

    task = asyncio.create_task(ticker())
    start = time.monotonic()

    async def events():
        try:
            while (n := await queue.get()) is not None:
                data = json.dumps({"n": n, "server_s": round(time.monotonic() - start, 2)})
                yield f"id: {n}\nevent: tick\ndata: {data}\n\n"
            yield "event: done\ndata: {}\n\n"
        finally:
            task.cancel()

    return StreamingResponse(events(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


def check_bucket() -> dict:
    from google.cloud import storage

    blob = storage.Client().bucket(BUCKET).blob("deploy-check/check.json")
    stamp = datetime.now(timezone.utc).isoformat()
    blob.upload_from_string(json.dumps({"written_at": stamp}), content_type="application/json")
    back = json.loads(blob.download_as_text())
    return {"wrote": stamp, "read_back_matches": back.get("written_at") == stamp}


def error_text(r: httpx.Response) -> str:
    try:
        body = r.json()
    except ValueError:
        return r.text[:200]
    err = body.get("error") or body.get("detail") or body
    return (err.get("message") if isinstance(err, dict) else str(err))[:200]


@app.get("/test/services")
async def test_services():
    out: dict = {"keys_present": {k: bool(os.environ.get(k)) for k in ("TAVILY_API_KEY", "YOUTUBE_API_KEY")}}
    async with httpx.AsyncClient(timeout=15) as client:
        # videoCategories.list needs no video id and costs 1 quota unit
        r = await client.get("https://www.googleapis.com/youtube/v3/videoCategories",
                             params={"part": "snippet", "regionCode": "US", "key": os.environ.get("YOUTUBE_API_KEY", "")})
    out["youtube"] = ({"status": 200, "categories": len(r.json().get("items", []))} if r.status_code == 200
                      else {"status": r.status_code, "error": error_text(r)})
    try:
        out["bucket"] = await asyncio.to_thread(check_bucket)
    except Exception as e:  # report, don't crash the check page
        out["bucket"] = {"error": f"{type(e).__name__}: {e}"[:300]}
    return out


@app.get("/test/tavily")
async def test_tavily():
    headers = {"Authorization": f"Bearer {os.environ.get('TAVILY_API_KEY', '')}"}
    async with httpx.AsyncClient(timeout=15) as client:
        first = await client.get("https://api.tavily.com/usage", headers=headers)
        second = await client.get("https://api.tavily.com/usage", headers=headers)
    if first.status_code != 200 or second.status_code != 200:
        return {"status": [first.status_code, second.status_code], "error": error_text(first if first.status_code != 200 else second)}
    a, b = first.json(), second.json()
    return {
        "status": [200, 200],
        "key_credits_used": [a.get("key", {}).get("usage"), b.get("key", {}).get("usage")],
        "usage_call_is_free": a.get("key", {}).get("usage") == b.get("key", {}).get("usage"),
        "key_limit": b.get("key", {}).get("limit"),
        "plan": {k: b.get("account", {}).get(k) for k in ("current_plan", "plan_usage", "plan_limit")},
    }


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
