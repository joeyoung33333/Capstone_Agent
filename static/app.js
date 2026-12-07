/* Mapper's page flow, run by index.html, and by documentation/ui_design.html against a fake server. A chat turn is POST /chat,
   then its job's event stream: rows for Activity, cards, the reply (or why it failed), then the end. A build is POST /build,
   then its stream:
   rows, the plan after each researcher's write (merged with your progress), the topics being redone, then what it did.
   Also Stop and Try again, the cards (Approve a syllabus, which builds it; Apply changes through POST /apply, which builds
   the topics that need research; or settings in the menu), New chat, Download, Upload and Examples, the map and chat
   kept in this browser's local storage by graph_id, and the settings kept there for the next visit. Every map that opens (an upload, an example or one saved here)
   goes through POST /check. Drawing is mapper.js's. */

const STORE = "mapper:";   // local storage: mapper:current names the open map (its graph_id, or "new" before there is one)
const GREETING = { who: "Mapper", body: "Hi. Pick a path or tell me a subject, and any topics you want included." };
let said = [];     // the chat as POST /chat takes it: { role, text, asks_question, cards }
let turn = null;   // the turn running now, once POST /chat has answered: { job, source, clock, reply (its message's index) }
let build = null;  // the build running now, once POST /build has answered: { job, source, clock }
const USAGE_MS = 60000;   // the page asks GET /quota again this often while it is in view
// A saved map that failed to reopen stays the one the next visit tries: nothing saves over it while no map is open,
// until New chat.
let reopenFailed = false;
let back = 0;      // how many of your sent messages back the composer shows, by Up and Down (0: your draft)
let draft = "";    // what you had typed before going back
let stopAsked = false;   // Stop pressed before POST /chat or /build answered: the job stops as soon as it has started

const post = (url, body) => fetch(url, {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
});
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
function save() {
  if (reopenFailed && !plan) return;
  const id = plan ? plan.graph_id : "new";
  localStorage.setItem(STORE + id, JSON.stringify({ plan, said, chat, cards }));
  localStorage.setItem(STORE + "current", id);
}
// Check a plan file being opened (its text): POST /check checks it and refreshes YouTube items older than 30 days. The
// toast says openedText (what opened, if anything) and /check's note (videos it removed, or a recheck that failed).
async function checkPlan(text, openedText = "") {
  const res = await fetch("/check", { method: "POST", body: text }).catch(() => null);
  if (!res?.ok) {
    toast(`That map can't be opened: ${res ? await problem(res) : "the server can't be reached. Check your connection and try again."}`);
    return null;
  }
  const out = await res.json();
  const told = [openedText, out.note].filter(Boolean).join(" ");
  if (told) toast(told);
  return out.plan;
}
// Draw everything for the state the page is in; newTopics lays the map out again and fits it, which loses where you
// panned, zoomed or dragged it, so only a new or changed set of topics asks for it.
function show(newTopics = false) {
  if (newTopics && plan) layout();
  renderSub();
  measureCols();
  if (newTopics) fitGraph();
  renderChat();
  refresh();
  renderToolbar();
  syncSettings();
}
async function start() {
  dots.size();
  buildSettings();
  const kept = JSON.parse(localStorage.getItem(STORE + "settings"));   // the settings you left
  if (kept) {
    VAL = { ...defaults(), ...kept.VAL };   // a setting added since starts at its default
    beforeTesting = kept.beforeTesting;
  }
  applyTheme();
  applyGlass();
  const current = localStorage.getItem(STORE + "current") || "new";
  const saved = JSON.parse(localStorage.getItem(STORE + current));
  if (saved) {
    said = saved.said;
    chat = saved.chat;
    cards = saved.cards;
  }
  if (!chat.length) chat = [GREETING];
  $("chat").innerHTML = chat.map(msg).join("");
  document.body.inert = true;   // nothing can be used until the saved map has reopened (or failed to)
  plan = saved?.plan ? await checkPlan(JSON.stringify(saved.plan)) : null;
  document.body.inert = false;
  reopenFailed = Boolean(saved?.plan) && !plan;
  state = plan ? "map" : "start";
  autoFit();
  show(true);
  drawLogo();
  readUsage();
  readExamples();
  setInterval(() => { if (document.visibilityState === "visible") readUsage(); }, USAGE_MS);   // Tavily's count moves late
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove("preload")));
  addEventListener("pagehide", leave);   // only now: a page left while the map reopens can't save over it
  // The page saves whenever it is hidden too (the chat during a reply or build): a browser may discard a hidden tab
  // without a pagehide
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") save(); });
}
async function readUsage() {   // the quotas stay Unknown if the server can't say
  const res = await fetch("/quota").catch(() => null);
  if (!res?.ok) return;
  usage = await res.json();
  renderActivity();
}
// Leaving the page keeps your progress (it is on the plan); a turn still running is kept as one to try again, and a build
// as the topics it hadn't written yet, to build again.
function leave() {
  const job = (turn || build)?.job;
  if (job) navigator.sendBeacon(`/jobs/${job}/stop`);   // the page is going: stop spending on it now
  if (turn) setMsg(turn.reply, retryBody(turn.reply, "the page was closed during it"));
  if (build) buildNote("The build stopped when the page closed.", [...pending], "Build the rest");
  save();
}

/* ---- a chat turn */
async function send(message, retry = false) {
  if (!retry) addMsg({ who: "You", body: esc(message), cls: "you", text: message });
  back = 0;
  replying = true;   // from the moment you send, so a second message can't start a second turn
  stopAsked = false;
  renderChat();
  const res = await post("/chat", { message, history: said, plan, settings: VAL }).catch(() => null);
  if (!res?.ok) {
    replying = false;
    const why = res ? await problem(res) : "The server can't be reached. Check your connection and send again.";
    addMsg({ who: "Mapper", body: esc(why), cls: "note" });
    renderChat();
    save();
    return;
  }
  followTurn((await res.json()).job, message);
}
const stopJob = (job) => post(`/jobs/${job}/stop`, {}).catch(() => toast("Stop couldn't reach the server, so the job is still running. Try again."));
const retryBody = (k, why) => `The mapper couldn't answer (${esc(why)}). ` +
  `<button class="btn sm" data-retry="${k}" data-tip="Send the same message again">Try again</button>`;
// Follow a turn's events until its end. The browser reconnects a dropped stream itself, from the last event it got.
function followTurn(job, message) {
  const run = { kind: "chat", rows: [], now: 0, ended: false };
  const began = performance.now();
  const turnCards = [];   // the cards this turn made, by number
  // The reply's place in the chat; it keeps the message it answers, for Try again
  const reply = addMsg({ who: "Mapper", body: '<span class="cursor">Thinking</span>', message });
  const source = new EventSource(`/jobs/${job}/events`);
  const tick = () => {
    run.now = (performance.now() - began) / 1000;
    renderActivity();
  };
  turn = { job, source, clock: setInterval(tick, 500), reply };
  if (stopAsked) stopJob(job);
  runs.push(run);
  renderActivity();
  source.addEventListener("row", (e) => {
    addRow(run, JSON.parse(e.data));
    tick();
  });
  source.addEventListener("card", (e) => {
    cards.push(JSON.parse(e.data));
    turnCards.push(cards.length - 1);
  });
  // The mapper gave up: the chat it reads keeps that, and a card offers it more time when its limit can go higher
  source.addEventListener("failed", (e) => {
    const f = JSON.parse(e.data);
    said.push({ role: "user", text: message, asks_question: false, cards: "" });
    said.push({ role: "mapper", text: f.text, asks_question: false, cards: f.cards });
    if (f.card) {
      cards.push(f.card);
      const m = { who: "Mapper", text: "", cards: [cards.length - 1] };
      addMsg({ ...m, body: replyBody(m) });
    }
  });
  source.addEventListener("reply", (e) => {
    const r = JSON.parse(e.data);
    said.push({ role: "user", text: message, asks_question: false, cards: "" });
    said.push({ role: "mapper", text: r.text, asks_question: r.asks_question, cards: r.cards });
    Object.assign(chat[reply], { text: r.text, cards: turnCards });
    setMsg(reply, replyBody(chat[reply]));
  });
  source.addEventListener("end", (e) => {
    const { status, error } = JSON.parse(e.data);
    if (status === "failed") setMsg(reply, retryBody(reply, error));
    if (status === "stopped") setMsg(reply, "Stopped.");
    endTurn(run);
  });
  source.onerror = () => {
    if (source.readyState !== EventSource.CLOSED) return;
    setMsg(reply, retryBody(reply, "the connection to it was lost"));
    endTurn(run);
  };
}
function endTurn(run) {
  turn.source.close();
  clearInterval(turn.clock);
  turn = null;
  run.ended = true;
  run.now = runEnd(run.rows);
  replying = false;
  renderChat();
  renderActivity();
  renderRails();
  save();
  readUsage();
}
$("composerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (busy()) {   // Send is Stop while the mapper replies or a map builds
    const job = (turn || build)?.job;
    if (job) stopJob(job); else stopAsked = true;
    return;
  }
  const text = $("composer").value.trim();
  if (!text) return;
  $("composer").value = "";
  send(text);
});
// Up and Down in the composer go through the messages you sent, newest first; going past the newest brings back your draft.
$("composer").addEventListener("keydown", (e) => {
  const step = { ArrowUp: 1, ArrowDown: -1 }[e.key];
  const sent = chat.filter((m) => m.cls === "you" && m.text).map((m) => m.text);
  if (!step || e.shiftKey || e.isComposing || back + step < 0 || back + step > sent.length) return;
  if (back === 0) draft = $("composer").value;
  back += step;
  $("composer").value = back ? sent[sent.length - back] : draft;
  e.preventDefault();
});
$("send").addEventListener("click", (e) => { if (e.detail > 1) e.preventDefault(); });   // a double-click on Send doesn't also press Stop
// A Start view path asks the mapper for that subject, with the path's scope.
$("center").addEventListener("click", (e) => {
  const path = e.target.closest("[data-start]");
  if (!path || busy()) return;
  if (!rowLock(ROWS.scope)) {
    setSetting("scope", path.dataset.scope);
    syncSettings();
  }
  send(`I want to learn ${path.dataset.start}.`);
});

/* ---- cards */
const nameOf = (id) => plan?.nodes.find((t) => t.node_id === id)?.name ?? id;   // a card can outlive the topics it names
const names = (ids) => ids.map(nameOf).join(" and ");
function changeText(c) {
  if (c.op === "add_topic") {
    const after = c.parent_ids.length ? ` after ${names(c.parent_ids)}` : "";
    const before = c.child_ids.length ? `, before ${names(c.child_ids)}` : "";
    return `Add ${c.name}${after}${before} (needs research)`;
  }
  if (c.op === "edit_topic") {
    const described = c.description !== null;
    if (c.name) return `Rename ${nameOf(c.node_id)} to ${c.name}` + (described ? " and its description" : "");
    return `Rewrite ${nameOf(c.node_id)}` + (described ? "'s description" : "");
  }
  if (c.op === "relink_topic") return `Make ${nameOf(c.node_id)} follow ${names(c.parent_ids) || "nothing"}`;
  if (c.op === "delete_topic") return `Remove ${nameOf(c.node_id)}`;
  if (c.op === "mark_known") return `Mark ${nameOf(c.node_id)} as ${c.known ? "known" : "not known"}`;
  if (c.op === "hide_source") return `${c.hidden ? "Hide" : "Show"} results from ${sourceName(c.source_id)}`;
  if (c.op === "hide_resource") {
    const resource = plan?.nodes.flatMap((t) => t.resources || []).find((r) => r.resource_id === c.resource_id);
    return `${c.hidden ? "Hide" : "Show"} ${resource?.name ?? c.resource_id}`;
  }
  return `Research ${nameOf(c.node_id)} again`;   // redo_topic
}
// A filter as the Filters menu names it: a status, a resource type, or a source
function filterText(f) {
  const what = LABEL[f.filter] ?? TYPES[f.filter]?.toLowerCase() ?? `results from ${sourceName(f.filter)}`;
  return `${f.shown ? "Show" : "Hide"} ${what}`;
}
// A setting as the menu shows it: on or off, a model's name, or a number with its unit.
function settingText(s) {
  const r = ROWS[s.setting];
  let value = `${s.value}${r.unit ? " " + r.unit : ""}`;
  if (r.kind === "range") value = s.value + r.unit;   // 30%, as the slider shows it
  if (r.kind === "toggle") value = s.value ? "on" : "off";
  if (r.kind === "seg") value = r.options.find(([, v]) => v === s.value)[0];
  return `${r.label}: ${value}`;
}
// A card in words, with its buttons until it is used.
function cardHtml(k) {
  const c = cards[k];
  const dismiss = c.kind === "syllabus" ? ""
    : `<button class="btn" data-card="${k}" data-act="dismiss" data-tip="Keep everything as it is">Dismiss</button>`;
  // The card's buttons, or once it is used, what became of it
  const acts = (label, tip) => c.used ? `<p class="meta">${esc(c.used)}</p>`
    : `<div class="acts"><button class="btn primary" data-card="${k}" data-act="use" data-tip="${tip}">${label}</button>${dismiss}</div>`;
  const list = (items) => `<ol>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
  if (c.kind === "syllabus") {
    const topics = list(c.plan.nodes.map((t) => t.name));
    return `<h5>Syllabus: ${esc(c.plan.name)}, ${c.plan.scope}</h5>${topics}` + acts("Approve", "Make this the map");
  }
  if (c.kind === "changes") {
    const changes = list(c.words ?? c.changes.map(changeText));
    return `<h5>Proposed changes</h5>${changes}` + acts("Apply", "Make these changes to the map");
  }
  const settings = list([...c.settings.map(settingText), ...c.filters.map(filterText)]);
  const note = c.note ? `<p class="meta">${esc(c.note)}</p>` : "";
  return `<h5>Proposed settings</h5>${settings}${note}` + acts("Apply", "Change these settings");
}
const replyBody = (m) => esc(m.text) + m.cards.map(cardHtml).join("") + (m.again ? " " + buildButton(m.again, "Research again") : "");
async function useCard(k) {
  const c = cards[k];
  let toBuild = [];
  if (c.kind === "syllabus") {   // the approved syllabus becomes the map, and every topic you don't know yet is built
    cards.forEach((x) => { if (x.kind === "syllabus" && !x.used) x.used = "Not chosen."; });
    c.used = "Approved.";
    afterCard();   // a map that was open keeps its progress, and its chat shows this card used, so it can't be approved again
    localStorage.removeItem(STORE + "new");
    plan = structuredClone(c.plan);
    state = "map";
    sel = null;
    toBuild = plan.nodes.filter((t) => !t.known).map((t) => t.node_id);
  } else if (c.kind === "changes") {
    const res = await post("/apply", { plan, changes: c.changes }).catch(() => null);
    if (!res?.ok) {
      toast(`These changes can't be made now: ${res ? await problem(res) : "the server can't be reached. Check your connection and try again."}`);
      return;
    }
    const out = await res.json();
    if (c.used) return;   // pressed twice while POST /apply answered: the first press makes the changes
    c.words = c.changes.map(changeText);   // in the old map's names: a topic it removes can't be named after
    plan = out.plan;
    sel = null;
    const researchNames = out.research.map(nameOf).join(", ");
    c.used = "Applied." + (researchNames ? ` New research is needed for ${researchNames}.` : "");
    toBuild = out.research;
  } else {
    const testing = c.settings.find((s) => s.setting === "testing");   // first: turning Testing mode off puts its values back
    if (testing && VAL.testing !== testing.value) toggleSetting("testing");
    // then a scope, a preset, so the card's own topics or budgets win over it; each as the menu would, so a row it shows
    // locked stays as it is
    const scopeFirst = [...c.settings.filter((s) => s.setting === "scope"), ...c.settings.filter((s) => s.setting !== "scope")];
    for (const s of scopeFirst) {
      if (s.setting !== "testing" && !rowLock(ROWS[s.setting])) setSetting(s.setting, s.value);
    }
    for (const f of c.filters) {
      if (f.shown) filtered.delete(f.filter);
      else filtered.add(f.filter);
    }
    if (c.filters.length && plan) renderFilters();   // the Filters button's count (it waits for a map)
    c.used = "Applied.";
  }
  afterCard(c.kind !== "settings");   // a syllabus or changes card can change the topics
  if (toBuild.length) startBuild(toBuild);
}
function afterCard(newTopics = false) {
  chat.forEach((m, i) => {
    if (m.cards) setMsg(i, replyBody(m));
  });
  show(newTopics);
  save();
}
$("chat").addEventListener("click", (e) => {
  const b = e.target.closest("[data-card], [data-retry], [data-build]");
  if (!b || busy()) return;
  if (b.dataset.build) {   // the button goes once used: pressing it again would research those topics again
    const k = [...$("chat").children].indexOf(b.closest(".msg"));
    chat[k].again = null;
    b.remove();
    chat[k].body = $("chat").children[k].querySelector(".body").innerHTML;
    startBuild(b.dataset.build.split(" "));
    return;
  }
  if (b.dataset.retry) {
    const k = +b.dataset.retry;
    setMsg(k, "Trying again.");
    send(chat[k].message, true);
    return;
  }
  if (b.dataset.act === "use") {
    useCard(+b.dataset.card);
    return;
  }
  cards[+b.dataset.card].used = "Dismissed.";
  afterCard();
});

/* ---- a build */
// A note in the chat about a build that didn't finish, with a button to build what it left.
const buildNote = (text, ids, label) => addMsg({ who: "Mapper", body: `${esc(text)} ${buildButton(ids, label)}`, cls: "note" });
function buildButton(ids, label) {
  if (!ids.length) return "";
  const tip = `Research these topics: ${esc(ids.map(nameOf).join(", "))}`;
  return `<button class="btn sm" data-build="${ids.join(" ")}" data-tip="${tip}">${label}</button>`;
}
async function startBuild(ids) {
  state = "build";
  stopAsked = false;
  ids.forEach((id) => pending.add(id));
  show();
  const res = await post("/build", { plan, topic_ids: ids, settings: VAL }).catch(() => null);
  if (!res?.ok) {
    state = "map";
    pending.clear();
    const why = res ? await problem(res) : "the server can't be reached.";
    buildNote(`The build couldn't start: ${why}`, ids, "Try again");
    show();
    save();
    return;
  }
  followBuild((await res.json()).job);
}
// Follow a build's events until its end: the map fills in as each researcher finishes.
function followBuild(job) {
  const run = { kind: "build", rows: [], now: 0, ended: false };
  const began = performance.now();
  const source = new EventSource(`/jobs/${job}/events`);
  const tick = () => {
    run.now = (performance.now() - began) / 1000;
    renderActivity();
  };
  build = { job, source, clock: setInterval(tick, 500) };
  if (stopAsked) stopJob(job);
  runs.push(run);
  renderActivity();
  source.addEventListener("row", (e) => {
    addRow(run, JSON.parse(e.data));
    tick();
  });
  source.addEventListener("plan", (e) => {
    const { plan: fresh, written } = JSON.parse(e.data);
    mergeContent(fresh);
    for (const id of written) {
      pending.delete(id);
      flagged.delete(id);
    }
    refresh();
    renderActivity();
    save();
  });
  source.addEventListener("flagged", (e) => {
    for (const id of Object.keys(JSON.parse(e.data).topics)) {
      flagged.add(id);
      pending.add(id);
    }
    refresh();
  });
  source.addEventListener("built", (e) => afterBuild(JSON.parse(e.data)));
  source.addEventListener("end", (e) => {
    const { status, error } = JSON.parse(e.data);
    if (status === "failed") buildNote(`The build couldn't finish (${error}).`, [...pending], "Try again");
    if (status === "stopped") buildNote("Build stopped.", [...pending], "Build the rest");
    endBuild(run);
  });
  source.onerror = () => {
    if (source.readyState !== EventSource.CLOSED) return;
    buildNote("The connection to the build was lost.", [...pending], "Build the rest");
    endBuild(run);
  };
}
function endBuild(run) {
  build.source.close();
  clearInterval(build.clock);
  build = null;
  run.ended = true;
  run.now = runEnd(run.rows);
  state = "map";
  pending.clear();
  flagged.clear();
  show();
  save();
  readUsage();
}
// A build's plan into this page's copy: the build writes topics' research and the sources' statuses; your progress made
// meanwhile stays (a resource's done and hidden, by its link; a topic's known and notes; its quiz score while the quiz is the same).
function mergeContent(fresh) {
  const mine = Object.fromEntries(plan.nodes.map((t) => [t.node_id, t]));
  for (const t of fresh.nodes) {
    const m = mine[t.node_id];
    const before = Object.fromEntries((m.resources || []).map((r) => [r.url, r]));
    for (const r of t.resources || []) {
      if (before[r.url]) Object.assign(r, { done: before[r.url].done, hidden: before[r.url].hidden });
    }
    Object.assign(t, { known: m.known, notes: m.notes });
    if (sameQuiz(t, m)) t.best_score = m.best_score;
  }
  plan = fresh;
}
// What the build did: a clean build is a toast; one with problems is a Mapper message with any settings card, kept in the
// chat the mapper reads, and a button to research the topics that still need work.
function afterBuild(b) {
  if (!b.message) {
    const n = b.researched.length;
    toast(`The map is built: ${n} topic${n === 1 ? "" : "s"} researched.`);
    return;
  }
  const m = { who: "Mapper", text: b.message, cards: [], again: Object.keys(b.flagged) };
  if (b.card) {
    cards.push(b.card);
    m.cards.push(cards.length - 1);
  }
  addMsg({ ...m, body: replyBody(m) });
  said.push({ role: "mapper", text: b.message, asks_question: false, cards: b.cards });
}

/* ---- Upload and Examples: a map opens with the chat this browser kept for it, or a new chat */
async function openMap(text, openedText) {
  const opening = await checkPlan(text, openedText);
  if (!opening) return;
  if (busy()) {
    toast(`${replying ? "The mapper is replying" : "A map is building"}: open the map again once it has finished.`);
    return;
  }
  switchTo(opening);
}
// The page moves to another map, or to none (New chat): the one that was open keeps its chat, and the next comes with the
// chat this browser kept for it, or a new one.
function switchTo(next) {
  save();
  reopenFailed = false;
  closeQuiz?.();   // a quiz left open belongs to the map that was open, so its score can't land in the next
  const kept = next && JSON.parse(localStorage.getItem(STORE + next.graph_id));
  said = kept ? kept.said : [];
  chat = kept ? kept.chat : [GREETING];
  $("chat").innerHTML = chat.map(msg).join("");
  cards = kept ? kept.cards : [];
  plan = next;
  state = next ? "map" : "start";
  sel = null;
  runs = [];
  seen.clear();
  for (const k of Object.keys(openState)) {
    if (!k.startsWith("sec:")) delete openState[k];   // the three sections keep their state; runs start afresh
  }
  back = 0;
  show(true);
  save();
}
$("uploadBtn").onclick = () => { if (!busy()) $("uploadInput").click(); };
$("uploadInput").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";   // so choosing the same file again opens it again
  if (!file) return;
  await openMap(await file.text(), `Opened ${file.name}.`);
};
// The Examples menu: the maps that ship with the app (GET /examples).
async function readExamples() {
  const res = await fetch("/examples").catch(() => null);
  const list = res?.ok ? await res.json() : [];
  const button = (x) => pathButton(x.name, `${x.topics} topics, saved example`,
    `data-example="${esc(x.id)}" data-key="example:${esc(x.id)}" data-tip="Open this saved example. No searches are used."`);
  $("examplesDrop").innerHTML = list.map(button).join("") || '<p class="meta">No examples yet.</p>';
}
$("examplesDrop").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-example]");
  if (!b) return;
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
  const file = new Blob([JSON.stringify(plan, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = `mapper-${slug(plan.name)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), TOAST_MS);
  toast(`Downloaded ${a.download}.`);
}
$("downloadBtn").onclick = download;
// New chat clears the chat and the map from the page (a map stays saved in this browser under its graph_id); it offers Download first.
$("newChat").onclick = () => {
  if (busy()) return;
  const d = document.createElement("dialog");
  d.className = "modal float";
  d.setAttribute("aria-label", "Start a new chat");
  const clears = plan ? "the chat and the map" : "the chat";
  const keep = plan ? " Download the map first to keep a copy you can upload later." : "";
  const downloadFirst = plan ? '<button class="btn" id="ncSave">Download first</button>' : "";
  d.innerHTML = `<header><b>Start a new chat?</b></header><p>This clears ${clears} from the page.${keep}</p>
    <div class="foot"><button class="btn" id="ncCancel">Cancel</button>` +
    `<button class="btn" id="ncReset" data-tip="Put every setting back to its default">Reset settings</button>` +
    `${downloadFirst}<button class="btn primary" id="ncGo">New chat</button></div>`;
  document.body.append(d);
  d.showModal();
  const close = () => {
    d.close();
    d.remove();
  };
  d.addEventListener("cancel", close);
  d.querySelector("#ncCancel").onclick = close;
  d.querySelector("#ncSave")?.addEventListener("click", download);
  d.querySelector("#ncReset").onclick = () => {
    resetToDefaults();
    toast("Settings reset to defaults.");
  };
  d.querySelector("#ncGo").onclick = () => {
    close();
    switchTo(null);
  };
};
