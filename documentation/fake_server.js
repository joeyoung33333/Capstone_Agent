/* A stand-in for Mapper's server, for the UI design page only: it answers static/app.js's requests from the recorded data
   (ui_design_data.js), so the real page flow runs here without a server or any credits. POST /chat replays a recorded turn
   (the opening question, then the syllabus, then, once there is a map, the changes card), event by event, as the server's
   stream sends them; POST /build replays the recorded build of the example plan's topics not marked known (any other
   build replays only its rows and what it did, writing and flagging nothing); Stop ends a replay. To try the page's error paths,
   a message with "fail" in it fails, one with "refuse" is refused (400), and one with "offline" can't reach the server. */
const REPLAY_MS = 120;   // between replayed events
const jobs = {};         // job id → { events, stopped }
const answer = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
// The recorded turn that answers a message: the question before any reply, the syllabus after one, the changes card with a map.
function turnFor(body) {
  if (body.plan) return RECORDED.chats[2].events;
  if (body.history.some((m) => m.role === "mapper")) return RECORDED.chats[1].events;
  return RECORDED.chats[0].events;
}
const failed = [{ kind: "failed", data: { text: "I couldn't answer that message (it took too long).", cards: "A settings card: {}.",
  card: { kind: "settings", settings: [{ setting: "mapper_search_s", value: 120 }], filters: [], note: "A longer limit for each try at the mapper's reply." } } },
  { kind: "end", data: { status: "failed", error: "it took too long" } }];
// One shipped example: the example plan. The app's own check is plan.py's; here a file opens if it looks like a plan.
const EXAMPLE = { id: "hydroponics", name: RECORDED.plan.name, topics: RECORDED.plan.nodes.length };
function check(text) {
  let file = null;
  try { file = JSON.parse(text); } catch { return answer({ detail: ["The file isn't valid JSON."] }, 400); }
  if (file?.format_version !== 1 || !Array.isArray(file.nodes) || !file.nodes.length) return answer({ detail: ["The file isn't a Mapper plan."] }, 400);
  return answer({ plan: file, note: "" });
}
window.fetch = async (url, options = {}) => {
  if (url === "/check") return check(options.body);
  if (url === "/examples") return answer([EXAMPLE]);
  if (url === `/examples/${EXAMPLE.id}`) return answer(RECORDED.plan);
  const body = options.body && JSON.parse(options.body);
  if (url === "/chat") {
    if (body.message.includes("offline")) throw new TypeError("Failed to fetch");
    if (body.message.includes("refuse")) return answer({ detail: ["The plan has a loop: a topic can't come after itself."] }, 400);
    const job = "job" + (Object.keys(jobs).length + 1);
    jobs[job] = { events: body.message.includes("fail") ? failed : turnFor(body), stopped: false };
    return answer({ job });
  }
  if (url === "/build") {
    const job = "job" + (Object.keys(jobs).length + 1);
    const recorded = body.plan.graph_id === RECORDED.build.plan.graph_id && body.topic_ids.join() === RECORDED.build.topic_ids.join();
    jobs[job] = { events: RECORDED.build.events.filter((e) => recorded || !["plan", "flagged"].includes(e.kind)), stopped: false };
    return answer({ job });
  }
  if (url === "/quota") return answer(RECORDED.quota);
  if (url === "/apply") return answer(RECORDED.apply);
  const stop = url.match(/^\/jobs\/(\w+)\/stop$/);
  if (stop) { jobs[stop[1]].stopped = true; return answer({ status: "stopping" }); }
  return answer({ detail: "Not Found" }, 404);
};
// Leaving the page asks the server to stop a running job with a beacon, which a page opened from a file can't send.
navigator.sendBeacon = (url) => { window.fetch(url, { method: "POST" }); return true; };
// A job's event stream: its recorded events one by one; after Stop, the end a stopped job sends.
window.EventSource = class {
  static CLOSED = 2;
  constructor(url) {
    this.job = jobs[url.split("/")[2]];
    this.listeners = {};
    this.readyState = 1;
    setTimeout(() => this.play(0), REPLAY_MS);
  }
  addEventListener(kind, fn) {
    this.listeners[kind] ||= [];
    this.listeners[kind].push(fn);
  }
  close() { this.readyState = EventSource.CLOSED; }
  play(k) {
    if (this.readyState === EventSource.CLOSED) return;
    const e = this.job.stopped ? { kind: "end", data: { status: "stopped" } } : this.job.events[k];
    (this.listeners[e.kind] || []).forEach((fn) => fn({ data: JSON.stringify(e.data) }));
    if (e.kind !== "end") setTimeout(() => this.play(k + 1), REPLAY_MS);
  }
};
