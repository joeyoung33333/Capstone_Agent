/* Mapper's page flow, run by index.html, and by documentation/ui_design.html against a fake server. A chat turn is POST /chat,
   then its job's event stream: rows for Activity, cards, the reply, then the end. Also Stop and Try again, the cards
   (Approve a syllabus; Apply changes through POST /apply, or settings in the menu), New chat, Download, Upload and
   Examples, and the map and chat kept in this browser's local storage by graph_id. Every map that opens (an upload, an
   example or one saved here) goes through POST /check. Drawing is mapper.js's. */

const STORE = "mapper:";   // local storage: mapper:current names the open map (its graph_id, or "new" before there is one)
const GREETING = { who: "Mapper", body: "Hi. Pick a path or tell me a subject, and any topics you want included." };
let said = [];     // the chat as POST /chat takes it: { role, text, asks_question, cards }
let cards = [];    // every card shown, by number: the server's card, plus used ("Approved.", "Applied." or "Dismissed.")
let turn = null;   // the turn running now, once POST /chat has answered: { job, source, clock, reply (its message's index) }
// False after a saved map failed to reopen: it stays saved, for the next visit to try again, so nothing is saved while
// no map is open (another map opening saves as usual) until New chat.
let canSave = true;
let stopAsked = false;   // Stop pressed before POST /chat answered: the turn stops as soon as it has a job

const post = (url, body) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
// What a refused request says: the route's own problems, FastAPI's field errors, or the status of anything else (a proxy's page).
async function problem(res) {
  const text = await res.text();
  try {
    const detail = JSON.parse(text).detail;
    return Array.isArray(detail) ? detail.map((d) => d.msg || d).join("; ") : detail;
  } catch {
    return `${res.status} ${res.statusText}`;
  }
}

/* ---- keeping the map and the chat */
const slot = () => STORE + (plan ? plan.graph_id : "new");
function save() {
  if (!canSave && !plan) return;
  localStorage.setItem(slot(), JSON.stringify({ plan, said, chat, cards }));
  localStorage.setItem(STORE + "current", plan ? plan.graph_id : "new");
}
// Open a plan file (its text): POST /check checks it and refreshes YouTube items older than 30 days. The toast says done
// (what opened, if anything) and /check's note (videos it removed, or a recheck that failed).
async function opened(text, done = "") {
  const res = await fetch("/check", { method: "POST", body: text }).catch(() => null);
  if (!res?.ok) { toast(`That map can't be opened: ${res ? await problem(res) : "the server can't be reached"}`); return null; }
  const out = await res.json();
  const told = [done, out.note].filter(Boolean).join(" ");
  if (told) toast(told);
  return out.plan;
}
// Draw everything for the state the page is in.
function show() {
  if (plan) layout();
  renderSub(); measureCols(); fit(); renderChat(); refresh(); renderActivity(); renderRails(); renderToolbar(); syncSettings();
}
async function start() {
  dots.size(); buildSettings(); setTheme(VAL.theme); applyGlass();
  const saved = JSON.parse(localStorage.getItem(STORE + (localStorage.getItem(STORE + "current") || "new")));
  if (saved) { said = saved.said; chat = saved.chat; cards = saved.cards; }
  if (!chat.length) chat = [GREETING];
  document.body.inert = true;   // nothing can be used until the saved map has reopened (or failed to)
  plan = saved?.plan ? await opened(JSON.stringify(saved.plan)) : null;
  document.body.inert = false;
  canSave = !saved?.plan || plan !== null;
  state = plan ? "map" : "start";
  cardWaiting = cards.some((c) => !c.used);
  autoFit(); show(); drawLogo();
  readUsage(); showExamples();
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove("preload")));
  addEventListener("pagehide", leave);   // only now: a page left while the map reopens can't save over it
}
async function readUsage() {   // the quotas stay Unknown if the server can't say
  const res = await fetch("/quota").catch(() => null);
  if (res?.ok) { usage = await res.json(); renderActivity(); }
}
// Leaving the page keeps your progress (it is on the plan); a turn still running is kept as one to try again.
function leave() {
  if (turn) setMsg(turn.reply, retryBody(turn.reply, "the page was closed during it"));
  save();
}

/* ---- a chat turn */
async function send(message, again = false) {
  if (!again) addMsg({ who: "You", body: esc(message), cls: "you" });
  replying = true; stopAsked = false; renderChat();   // from the moment you send, so a second message can't start a second turn
  const res = await post("/chat", { message, history: said, plan, settings: VAL }).catch(() => null);   // the server drops the browser's own settings
  if (!res?.ok) {
    replying = false;
    addMsg({ who: "Mapper", body: esc(res ? await problem(res) : "The server can't be reached. Check your connection and send again."), cls: "note" });
    renderChat(); save(); return;
  }
  listen((await res.json()).job, message);
}
const stopTurn = (job) => post(`/jobs/${job}/stop`, {}).catch(() => toast("Stop can't reach the server, so the mapper goes on."));
const retryBody = (k, why) => `The mapper couldn't answer (${esc(why)}). <button class="btn sm" data-retry="${k}" data-tip="Send the same message again">Try again</button>`;
// Follow a turn's events until its end. The browser reconnects a dropped stream itself, from the last event it got.
function listen(job, message) {
  const run = { kind: "chat", rows: [], now: 0, ended: false }, began = performance.now(), shown = [];
  const reply = addMsg({ who: "Mapper", body: '<span class="cursor">Thinking</span>', message });   // the message it answers, for Try again
  const source = new EventSource(`/jobs/${job}/events`);
  const tick = () => { run.now = (performance.now() - began) / 1000; renderActivity(); };
  turn = { job, source, clock: setInterval(tick, 500), reply };
  if (stopAsked) stopTurn(job);
  runs.push(run); renderActivity();
  source.addEventListener("row", (e) => { addRow(run, JSON.parse(e.data)); tick(); });
  source.addEventListener("card", (e) => { cards.push(JSON.parse(e.data)); shown.push(cards.length - 1); });
  source.addEventListener("reply", (e) => {
    const r = JSON.parse(e.data);
    said.push({ role: "user", text: message, asks_question: false, cards: "" }, { role: "mapper", text: r.text, asks_question: r.asks_question, cards: r.cards });
    Object.assign(chat[reply], { text: r.text, cards: shown }); setMsg(reply, replyBody(chat[reply]));
  });
  source.addEventListener("end", (e) => {
    const { status, error } = JSON.parse(e.data);
    if (status === "failed") setMsg(reply, retryBody(reply, error));
    if (status === "stopped") setMsg(reply, "Stopped.");
    finish(run);
  });
  source.onerror = () => { if (source.readyState === EventSource.CLOSED) { setMsg(reply, retryBody(reply, "the connection to it was lost")); finish(run); } };
}
function finish(run) {
  turn.source.close(); clearInterval(turn.clock); turn = null;
  run.ended = true; run.now = runEnd(run.rows); replying = false;
  cardWaiting = cards.some((c) => !c.used);
  renderChat(); renderActivity(); renderRails(); save(); readUsage();
}
$("composerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (replying) { if (turn) stopTurn(turn.job); else stopAsked = true; return; }   // Send is Stop while the mapper replies
  const text = $("composer").value.trim(); if (!text) return;
  $("composer").value = ""; send(text);
});
$("send").addEventListener("click", (e) => { if (e.detail > 1) e.preventDefault(); });   // a double-click on Send doesn't also press Stop
// A Start view path asks the mapper for that subject, with the path's scope.
$("center").addEventListener("click", (e) => {
  const path = e.target.closest("[data-start]"); if (!path || replying) return;
  if (!VAL.testing) { const n = PATHS.find((p) => p.subjects.includes(path.dataset.start)).topics; Object.assign(VAL, scopeValues(n), { scope: n }); syncSettings(); }
  send(`I want to learn ${path.dataset.start}.`);
});

/* ---- cards */
const nameOf = (id) => plan?.nodes.find((t) => t.node_id === id)?.name ?? id;   // a card can outlive the topics it names
function changeText(c) {
  if (c.op === "add_topic") return `Add ${c.name}${c.parent_ids.length ? ` after ${c.parent_ids.map(nameOf).join(" and ")}` : ""}${c.child_ids.length ? `, before ${c.child_ids.map(nameOf).join(" and ")}` : ""} (needs research)`;
  if (c.op === "edit_topic") return `${c.name ? `Rename ${nameOf(c.node_id)} to ${c.name}` : `Rewrite ${nameOf(c.node_id)}`}${c.name && c.description !== null ? " and its description" : c.description !== null ? "'s description" : ""}`;
  if (c.op === "relink_topic") return `Make ${nameOf(c.node_id)} follow ${c.parent_ids.map(nameOf).join(" and ") || "nothing"}`;
  if (c.op === "delete_topic") return `Remove ${nameOf(c.node_id)}`;
  if (c.op === "mark_known") return `Mark ${nameOf(c.node_id)} as ${c.known ? "known" : "not known"}`;
  if (c.op === "hide_source") return `${c.hidden ? "Hide" : "Show"} results from ${plan?.sources.find((s) => s.source_id === c.source_id)?.name ?? c.source_id}`;
  if (c.op === "hide_resource") return `${c.hidden ? "Hide" : "Show"} ${plan?.nodes.flatMap((t) => t.resources || []).find((r) => r.resource_id === c.resource_id)?.name ?? c.resource_id}`;
  return `Research ${nameOf(c.node_id)} again`;   // redo_topic
}
const TYPES = { video: "videos", article: "articles", course: "courses", paper: "papers" };
const filterText = (f) => `${f.shown ? "Show" : "Hide"} ${LABEL[f.filter] ?? TYPES[f.filter] ?? `results from ${plan?.sources.find((s) => s.source_id === f.filter)?.name ?? f.filter}`}`;
// A setting as the menu shows it: on or off, a model's name, or a number with its unit.
function settingText(s) {
  const r = ROWS[s.setting];
  const value = r.kind === "toggle" ? (s.value ? "on" : "off") : r.kind === "seg" ? r.options.find(([, v]) => v === s.value)[0] : `${s.value}${r.unit ? " " + r.unit : ""}`;
  return `${r.label}: ${value}`;
}
// A card in words, with its buttons until it is used.
function cardHtml(k) {
  const c = cards[k], dismiss = c.kind === "syllabus" ? "" : `<button class="btn" data-card="${k}" data-act="dismiss" data-tip="Keep everything as it is">Dismiss</button>`;
  const acts = (label, tip) => c.used ? `<p class="meta">${esc(c.used)}</p>` : `<div class="acts"><button class="btn primary" data-card="${k}" data-act="use" data-tip="${tip}">${label}</button>${dismiss}</div>`;
  const list = (items) => `<ol>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
  if (c.kind === "syllabus") return `<h5>Syllabus: ${esc(c.plan.name)}, ${c.plan.scope}</h5>${list(c.plan.nodes.map((t) => t.name))}` + acts("Approve", "Make this the map");
  if (c.kind === "changes") return `<h5>Proposed changes</h5>${list(c.words ?? c.changes.map(changeText))}` + acts("Apply", "Make these changes to the map");
  return `<h5>Proposed settings</h5>${list([...c.settings.map(settingText), ...c.filters.map(filterText)])}${c.note ? `<p class="meta">${esc(c.note)}</p>` : ""}` + acts("Apply", "Change these settings");
}
const replyBody = (m) => esc(m.text) + m.cards.map(cardHtml).join("");
async function useCard(k) {
  const c = cards[k];
  if (c.kind === "syllabus") {   // the approved syllabus becomes the map (it is built in step 14)
    cards.forEach((x) => { if (x.kind === "syllabus" && !x.used) x.used = "Not chosen."; });
    c.used = "Approved.";
    afterCard();   // a map that was open keeps its progress, and its chat shows this card used, so it can't be approved again
    localStorage.removeItem(STORE + "new");
    plan = structuredClone(c.plan); state = "map"; sel = null; flagged.clear();
  } else if (c.kind === "changes") {
    const res = await post("/apply", { plan, changes: c.changes }).catch(() => null);
    if (!res?.ok) { toast(`These changes can't be made now: ${res ? await problem(res) : "the server can't be reached"}`); return; }
    const out = await res.json();
    c.words = c.changes.map(changeText);   // in the old map's names: a topic it removes can't be named after
    plan = out.plan; sel = null;
    c.used = "Applied." + (out.research.length ? ` New research is needed for ${out.research.map(nameOf).join(", ")}.` : "");
  } else {
    const testing = c.settings.find((s) => s.setting === "testing");   // first: turning Testing mode off puts its values back
    if (testing && VAL.testing !== testing.value) toggleSetting("testing");
    c.settings.filter((s) => s.setting !== "testing").forEach((s) => (VAL[s.setting] = s.value));
    c.filters.forEach((f) => filtered[f.shown ? "delete" : "add"](f.filter));
    c.used = "Applied.";
  }
  afterCard();
}
function afterCard() {
  chat.forEach((m, i) => { if (m.cards) setMsg(i, replyBody(m)); });
  cardWaiting = cards.some((c) => !c.used);
  show(); save();
}
$("chat").addEventListener("click", (e) => {
  const b = e.target.closest("[data-card], [data-retry]"); if (!b || replying) return;
  if (b.dataset.retry) { setMsg(+b.dataset.retry, "Trying again."); send(chat[+b.dataset.retry].message, true); return; }
  if (b.dataset.act === "use") useCard(+b.dataset.card);
  else { cards[+b.dataset.card].used = "Dismissed."; afterCard(); }
});

/* ---- Upload and Examples: a map opens with the chat this browser kept for it, or a new chat */
async function openMap(text, done) {
  const opening = await opened(text, done); if (!opening) return;
  if (replying) { toast("The mapper is replying: open the map again once it has answered."); return; }
  save();   // the map that was open keeps its chat
  const kept = JSON.parse(localStorage.getItem(STORE + opening.graph_id));
  said = kept ? kept.said : []; chat = kept ? kept.chat : [GREETING]; cards = kept ? kept.cards : [];
  plan = opening; state = "map"; sel = null; runs = []; flagged.clear(); cardWaiting = cards.some((c) => !c.used);
  show(); save();
}
$("uploadBtn").onclick = () => { if (!replying) $("uploadInput").click(); };
$("uploadInput").onchange = async (e) => {
  const file = e.target.files[0]; e.target.value = ""; if (!file) return;
  await openMap(await file.text(), `Opened ${file.name}.`);
};
// The Examples menu: the maps that ship with the app (GET /examples).
async function showExamples() {
  const res = await fetch("/examples").catch(() => null), list = res?.ok ? await res.json() : [];
  $("examplesDrop").innerHTML = list.map((x) => pathButton(x.name, `${x.topics} topics, saved example`, `data-example="${esc(x.id)}" data-key="example:${esc(x.id)}" data-tip="Open this saved example. No searches are used."`)).join("") ||
    '<p class="meta">No examples yet.</p>';
}
$("examplesDrop").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-example]"); if (!b || replying) return;
  toggleDrop(null);
  const res = await fetch(`/examples/${encodeURIComponent(b.dataset.example)}`).catch(() => null);
  if (!res?.ok) { toast("That example can't be opened right now."); return; }
  const text = await res.text();
  save();   // an example opened before reopens with its progress: the plan this browser kept, not the file
  const kept = JSON.parse(localStorage.getItem(STORE + JSON.parse(text).graph_id));
  await openMap(kept?.plan ? JSON.stringify(kept.plan) : text, `Opened the ${b.querySelector("span").textContent} example.`);
});

/* ---- New chat and Download */
function download() {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([JSON.stringify(plan, null, 2)], { type: "application/json" })), download: `mapper-${slug(plan.name)}.json` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), TOAST_MS); toast(`Downloaded ${a.download}`);
}
$("downloadBtn").onclick = download;
// New chat clears the chat and the map from the page (a map stays saved in this browser under its graph_id); it offers Download first.
$("newChat").onclick = () => {
  if (replying) return;
  const d = document.createElement("dialog");
  d.className = "modal float"; d.setAttribute("aria-label", "Start a new chat");
  d.innerHTML = `<header><b>Start a new chat?</b></header><p>This clears the chat${plan ? " and the map" : ""} from the page.${plan ? " Download the map first to keep a copy you can upload later." : ""}</p>
    <div class="foot"><button class="btn" id="ncCancel">Cancel</button><button class="btn" id="ncReset" data-tip="Put every setting back to its default">Reset settings</button>${plan ? '<button class="btn" id="ncSave">Download first</button>' : ""}<button class="btn primary" id="ncGo">New chat</button></div>`;
  document.body.append(d); d.showModal();
  const close = () => { d.close(); d.remove(); };
  d.addEventListener("cancel", close);
  d.querySelector("#ncCancel").onclick = close;
  d.querySelector("#ncSave")?.addEventListener("click", download);
  d.querySelector("#ncReset").onclick = () => { resetToDefaults(); toast("Settings reset to defaults."); };
  d.querySelector("#ncGo").onclick = () => {
    close(); save();   // the map keeps its progress under its graph_id
    canSave = true;
    plan = null; state = "start"; sel = null; said = []; cards = []; runs = []; chat = [GREETING]; cardWaiting = false; flagged.clear();
    show(); save();
  };
};
