/* Mapper's shared page code: the map (graph and table), a topic's pane and quiz, Activity, the chat's messages, Settings
   and Filters. index.html loads it, with static/app.js running the page; documentation/ui_design.html loads it too. It
   draws from data in the app's own formats, which the page sets and its functions read when called, never while
   loading: plan (a plan file, plan.py's format), runs (each chat turn's and build's rows, as the server streams them),
   usage (GET /quota's answer), flagged and pending (a build's topics being redone, and those it hasn't written yet) and
   state (start, build or map). */

/* =========================================================================
   Constants
   ========================================================================= */
const LABEL = { not_started: "Not started", in_progress: "In progress", completed: "Completed", researching: "Researching", flagged: "Flagged for a redo" };
const TYPES = { video: "Videos", article: "Articles", course: "Courses", paper: "Papers" };   // resource types, as Filters names them
const STATUSES = ["not_started", "in_progress", "completed"];

// Agents graph boxes (viewBox units) and tooltips (they read the current settings); the wires are computed from the boxes.
const AG = { w: 296, h: 204, box: 24 };
const AGENTS = [
  { id: "you", k: "you", label: "You", x: 107, y: 4, w: 70, tip: () => "You: type the subject, answer questions, and press Approve or Apply." },
  { id: "mapper", k: "mapper", label: "Mapper", x: 102, y: 44, w: 80, tip: () => `Mapper: agrees on the syllabus with you, then proposes changes. Tools: search_syllabi, propose_syllabus, propose_changes, propose_settings, read_plan. ${VAL.mapper_s} s per reply (${VAL.mapper_search_s} s before there is a map).` },
  { id: "lead", k: "lead", label: "Lead", x: 107, y: 84, w: 70, tip: () => `Lead: writes each topic's focus and calls research_topics, which splits the topics among the researchers; rewrites the focuses for a redo. ${VAL.lead_s} s.` },
  { id: "r1", k: "res", label: "Researcher 1", x: 4, y: 128, w: 82, tip: () => `Researcher 1: searches its topics (articles, videos, courses, papers), keeps up to ${VAL.resources} resources each and writes the quizzes. ${VAL.researcher_s} s.` },
  { id: "r2", k: "res", label: "Researcher 2", x: 101, y: 128, w: 82, tip: () => "Researcher 2: the same as Researcher 1, for the second group of topics." },
  { id: "r3", k: "res", label: "Researcher 3", x: 198, y: 128, w: 82, tip: () => "Researcher 3: the same as Researcher 1, for the third group of topics." },
  { id: "judge", k: "judge", label: "Judge", x: 107, y: 176, w: 70, tip: () => `Judge: reviews relevance, safety and quiz answers, and the report of Python's format check; flagged topics go back to the lead. ${VAL.judge_s} s.` }];
const colorOf = (id) => AGENTS.find((a) => a.id === id).k;
const TOAST_MS = 3500;
const SCROLL_PAUSE_MS = 150;   // the Activity panel waits this long after your last scroll before it redraws
const PANE_COVERS = 0.6;   // above this share of the map, the pane covers it and the view doesn't shift

/* =========================================================================
   Helpers
   ========================================================================= */
const $ = (id) => document.getElementById(id);
// Read a length token in px. A hidden element resolves it, so derived tokens (calc, var) work too.
const ruler = document.body.appendChild(Object.assign(document.createElement("div"), { hidden: true }));
const css = (name) => { ruler.style.width = `var(${name})`; return parseFloat(getComputedStyle(ruler).width); };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);   // data goes into HTML escaped
const icon = (name, cls = "") => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const middle = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const motion = matchMedia("(prefers-reduced-motion: reduce)"), lessGlass = matchMedia("(prefers-reduced-transparency: reduce)");
// One drag helper (pane, gutters, graph): reports movement of this pointer until it is released, cancelled or loses capture.
// While anything is being dragged, re-renders wait (see refresh), so a build update never cuts a drag short.
const DRAG_ENDS = ["pointerup", "pointercancel", "lostpointercapture"];
let dragging = 0, refreshWaiting = false;
function drag(handle, e, onMove, onEnd) {
  const id = e.pointerId, x0 = e.clientX, y0 = e.clientY, mine = (ev) => ev.pointerId === id;
  handle.setPointerCapture(id); dragging++;
  const move = (ev) => { if (mine(ev)) onMove(ev.clientX - x0, ev.clientY - y0, ev); };
  const end = (ev) => {
    if (!mine(ev)) return;
    handle.removeEventListener("pointermove", move); DRAG_ENDS.forEach((t) => handle.removeEventListener(t, end));
    dragging--; onEnd(ev); if (!dragging && refreshWaiting) refresh();
  };
  handle.addEventListener("pointermove", move); DRAG_ENDS.forEach((t) => handle.addEventListener(t, end));
}
// Re-rendering replaces elements, so every re-rendered control carries a stable data-key (summaries use their details' data-open).
// Remember which one had focus, and where the caret was in a text field; afterwards focus its replacement, or the first fallback that exists.
function focusKey(root) {
  const a = document.activeElement;
  if (!a || !root.contains(a)) return null;
  let selector = null;
  if (a.tagName === "SUMMARY") selector = `details[data-open="${a.parentElement.dataset.open}"] > summary`;
  else if (a.id) selector = "#" + a.id;
  else if (a.dataset.key) selector = `[data-key="${a.dataset.key}"]`;
  if (!selector) return null;
  const caret = typeof a.selectionStart === "number" ? [a.selectionStart, a.selectionEnd] : null;   // only text fields have a caret (a checkbox's is null)
  return { selector, caret };
}
function refocus(root, key, ...fallbacks) {
  if (!key) return;
  const el = [key.selector, ...fallbacks].map((f) => root.querySelector(f)).find(Boolean);
  el?.focus({ preventScroll: true });
  if (key.caret && typeof el?.selectionStart === "number") el.setSelectionRange(...key.caret);
}
const ms = (name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));   // read a time token in ms
let toastTimer = 0;
function toast(text) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), TOAST_MS);
}

/* =========================================================================
   State
   ========================================================================= */
// Graph geometry (SVG units): node size and its insides, the layout grid, and how links curve.
const W = 188, H = 52, NODE = { pad: 12, nameY: 21, noteY: 40, trackY: 32, bar: 18, barGap: 4, check: 8 };
const GRID = { gapX: 24, rowH: 96, top: 28, slim: 24, curve: 30, arrowGap: 3 };
const ZOOM = { min: 0.45, max: 2, fit: 0.7 };   // zoom range; fit never shrinks text below 70%
let state = "start", view = "graph", sel = null;
let pos = [], home = [], via = {}, levels = 0, zoom = { x: 0, y: 0, k: 1 }, nudge = 0;   // via: waypoints for links that skip a level; nudge: see keepVisible
let paneBox = null;   // the spot and size the user chose for the floating pane (null = the CSS default); what is drawn is clamped to the map
let plan = null;    // the map, in plan.py's format (null before there is one); your progress is kept on it
let runs = [];      // the Activity's chat turns and builds, oldest first: { kind: "chat" or "build", rows, now, ended }
let usage = null;   // GET /quota's answer, or null before it is read
const flagged = new Set();   // topics (node ids) the build is redoing, until their new research is in the plan
const pending = new Set();   // topics the running build hasn't written yet
const openState = {}, seen = new Set();   // which Activity sections, timeline groups and rows are open; which timeline rows have been shown
const filtered = new Set();   // what is switched off: a topic's state ("completed", or "researching" during a build), a resource type ("video") or a source id ("youtube.com")
let chat = [];   // the chat's messages: { who, body, cls }, your messages' text, a reply's text, cards and the message it answers,
                 // and a build's again: the topics its Research again button builds (null once used)

/* =========================================================================
   Background dots on a canvas, so they can celebrate progress. Each level is bigger than the last:
   1 a checked resource, 2 a finished quiz, 3 a completed topic, 4 the whole map. Waves start at the middle of the map
   and only brighten (from --dots toward --dots-hot), enlarge and push out the dots, in their own color.
   ========================================================================= */
// rings: waves; gap: ms between waves; speed: px/s; width, reach, lift: px; life: ms; grow: extra dot size at full glow.
const FX = [null,
  { rings: 1, gap: 0, speed: 300, width: 22, reach: 160, life: 800, lift: 2, grow: 1.2 },
  { rings: 2, gap: 180, speed: 420, width: 32, reach: 360, life: 1200, lift: 4, grow: 1.6 },
  { rings: 3, gap: 220, speed: 600, width: 46, reach: 900, life: 1800, lift: 6, grow: 1.6 },
  { rings: 4, gap: 320, speed: 700, width: 70, reach: 4000, life: 3600, lift: 9, grow: 1.5, shimmer: 0.3 }];
const FX_BOOST = 1.6;   // how quickly a dot reaches full glow inside a wave
const dots = (() => {
  const cv = $("dots"), ctx = cv.getContext("2d");
  let w = 0, h = 0, dpr = 1, look = null, live = [], raf = 0;
  const active = (t) => live.filter((e) => t - e.t0 < FX[e.level].life);
  // Any CSS color as [r, g, b, a]: the canvas normalises it to "#rrggbb", or "rgba(...)" when it is see-through
  const rgba = (c) => {
    ctx.fillStyle = "#000";
    ctx.fillStyle = c;
    const v = ctx.fillStyle;
    if (v[0] === "#") return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)).concat(1);
    return v.match(/[\d.]+/g).map(Number).concat(1).slice(0, 4);
  };
  function theme() {
    const read = (n) => rgba(getComputedStyle(document.documentElement).getPropertyValue(n).trim());
    look = { gap: css("--dot-gap"), r: css("--dot-size"), calm: read("--dots"), hot: read("--dots-hot") };
    draw();
  }
  function size() {
    dpr = devicePixelRatio || 1;
    w = cv.clientWidth;
    h = cv.clientHeight;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    draw();
  }
  // The strongest wave at (x, y) decides the dot: glow g, extra size s, and a push (px, py) away from its origin.
  function touch(x, y, t) {
    let g = 0, s = 0, px = 0, py = 0;
    for (const e of live) {
      const c = FX[e.level], age = t - e.t0, dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy) || 1;
      if (d > c.reach) continue;
      const fade = (1 - age / c.life) * (1 - d / c.reach) ** 0.6;
      for (let k = 0; k < c.rings; k++) {
        const r = (c.speed * (age - k * c.gap)) / 1000; if (r <= 0) continue;
        const v = Math.min(1, FX_BOOST * Math.exp(-(((d - r) / c.width) ** 2)) * fade);
        if (v > g) { g = v; s = v * c.grow; px = (dx / d) * c.lift * v; py = (dy / d) * c.lift * v; }
      }
      if (c.shimmer) {   // the whole field brightens in a slow diagonal wave
        const v = c.shimmer * Math.sin(Math.PI * Math.min(1, age / c.life)) * (0.5 + 0.5 * Math.sin(x / 90 + y / 130 - age / 260));
        if (v > g) { g = v; s = v; }
      }
    }
    return [g, s, px, py];
  }
  function draw() {
    if (!look || !w) return;
    const t = performance.now();
    const { gap, r, calm, hot } = look;
    const mix = (g) => `rgba(${calm.map((v, k) => v + (hot[k] - v) * g).join(",")})`;   // g: 0 calm, 1 hot
    const calmDots = new Path2D();   // every dot no wave touches, filled at once
    live = active(t);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (let y = gap / 2; y < h; y += gap) {
      for (let x = gap / 2; x < w; x += gap) {
        const [g, s, px, py] = live.length ? touch(x, y, t) : [0, 0, 0, 0];
        if (g < 0.02) {
          calmDots.moveTo(x + r, y);
          calmDots.arc(x, y, r, 0, 2 * Math.PI);
          continue;
        }
        ctx.fillStyle = mix(g);
        ctx.beginPath();
        ctx.arc(x + px, y + py, r * (1 + s), 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    ctx.fillStyle = mix(0);
    ctx.fill(calmDots);
  }
  function tick() { draw(); raf = live.length ? requestAnimationFrame(tick) : 0; }
  return {
    theme, size,
    burst(level) {
      if (!VAL.celebrations || motion.matches) return;
      const [x, y] = middle($("centerCol"));
      live.push({ level, x, y, t0: performance.now() }); if (!raf) raf = requestAnimationFrame(tick);
    },
  };
})();

/* =========================================================================
   Progress and research state, read from the plan
   A topic is completed when every visible video is checked and the quiz has been taken (any score), or when it is marked known.
   It is in progress once any visible resource is checked, or the quiz taken: other resources start a topic but never complete it.
   A resource is visible unless it, or its source, is hidden. This is plan.py's status(), so the page and the server always agree.
   ========================================================================= */
const prereqs = (i) => plan.nodes[i].parent_ids.map((id) => plan.nodes.findIndex((t) => t.node_id === id));   // as indexes
const hiddenSource = (id) => plan.sources.some((s) => s.source_id === id && s.hidden);   // a source the map hides (hide_source)
const visible = (i) => (plan.nodes[i].resources || []).filter((r) => !r.hidden && !hiddenSource(r.source_id));
const videos = (i) => visible(i).filter((r) => r.type === "video");
function statusOf(i) {
  const t = plan.nodes[i], quizTaken = t.best_score !== null;
  if (t.known || (quizTaken && videos(i).every((r) => r.done))) return "completed";
  return quizTaken || visible(i).some((r) => r.done) ? "in_progress" : "not_started";
}
function leftText(i) {
  const t = plan.nodes[i], left = videos(i).filter((r) => !r.done).length, parts = [];
  if (t.known) return "Marked as already known";
  if (t.resources === null) return "Not researched yet";
  if (left) parts.push(`${left} video${left > 1 ? "s" : ""}`);
  if (t.best_score === null) parts.push("the quiz");
  return parts.length ? "Left: " + parts.join(" and ") : "All done";
}
// Each topic's research state while a build runs: flagged while it is redone, researching until its research is in the plan.
// A topic you already know shows as completed throughout.
function researchState(i) {
  const t = plan.nodes[i];
  if (flagged.has(t.node_id)) return "flagged";
  return !t.known && pending.has(t.node_id) ? "researching" : "ready";
}
const readyCount = () => plan.nodes.filter((_, i) => researchState(i) === "ready").length;
// The Activity's runs. The server sends a row when it starts (to: null), an agent's again once its first model call
// shows its input, and again when it ends; each copy replaces the last.
function addRow(run, row) {
  const k = run.rows.findIndex((r) => r.row === row.row);
  if (k < 0) run.rows.push(row);
  else run.rows[k] = row;
}
const runEnd = (rows) => Math.max(0, ...rows.map((r) => r.to ?? r.from));
const latest = (kind) => runs.filter((r) => r.kind === kind).at(-1);
const runningAt = (r, t) => r.from <= t && (r.to === null || t < r.to);
const doneBy = (r, t) => r.to !== null && r.to <= t;
// Each agent's state, read from the rows of the latest chat turn and build (n not run yet, r running, w waiting, d done,
// f its latest run failed), plus the lines that depend on more than one agent. An agent waits while its tool call runs
// other agents: the lead, while research_topics runs.
function agentStates() {
  const lastChat = latest("chat"), lastBuild = latest("build");
  const S = { waitsOn: {}, errors: {} };
  S.you = runs.some((r) => !r.ended) ? "d" : "r";   // your turn whenever nothing is running
  const mapperRows = lastChat ? lastChat.rows.filter((r) => r.id === "mapper" && r.from <= lastChat.now) : [];
  S.mapper = "n";
  if (mapperRows.some((r) => runningAt(r, lastChat.now))) S.mapper = "r";
  else if (mapperRows.length) S.mapper = "d";
  const failed = (id, rs) => {
    const error = rs.filter((r) => r.kind === "agent").at(-1)?.error;
    if (S[id] === "d" && error) {
      S[id] = "f";
      S.errors[id] = error;
    }
  };
  failed("mapper", mapperRows);
  const rows = lastBuild ? lastBuild.rows : [];
  const t = lastBuild ? lastBuild.now : 0;
  const own = (id) => rows.filter((r) => r.id === id && r.from <= t);
  const agentRows = (id) => own(id).filter((r) => r.kind === "agent");
  // A tool call that is running another agent's row below it (research_topics, for the lead)
  const runsOthers = (r) => rows.some((x) => x.d > r.d && x.row > r.row && runningAt(x, t));
  for (const id of ["lead", "r1", "r2", "r3", "judge"]) {
    const call = own(id).find((r) => r.kind === "tool" && runningAt(r, t) && runsOthers(r));
    if (call) {
      S.waitsOn[id] = call.label;
      S[id] = "w";
    } else if (agentRows(id).some((r) => runningAt(r, t))) S[id] = "r";
    else if (own(id).some((r) => doneBy(r, t))) S[id] = "d";
    else S[id] = "n";
    failed(id, own(id));
  }
  const judges = agentRows("judge");
  const judging = judges.some((r) => runningAt(r, t));
  const ended = judges.filter((r) => doneBy(r, t)).map((r) => r.to);
  const lastJudged = Math.max(-Infinity, ...ended);
  const firstJudged = Math.min(Infinity, ...ended);
  // A researcher's line into the judge moves only while the judge checks work that researcher finished since the last check.
  S.toJudge = ["r1", "r2", "r3"].map((id) => {
    const done = Math.max(-Infinity, ...agentRows(id).filter((r) => doneBy(r, t)).map((r) => r.to));
    if (!judges.length) return "n";
    return judging && done > lastJudged ? "r" : "d";
  });
  // The redo loop moves while the lead rewrites a focus after a check (not while it waits on the redo's research), and stays solid once a redo has happened.
  const redoRows = agentRows("lead").filter((r) => r.from >= firstJudged);
  S.loop = "n";
  if (redoRows.some((r) => runningAt(r, t)) && S.lead !== "w") S.loop = "r";
  else if (redoRows.length) S.loop = "d";
  return S;
}
// What a topic shows everywhere (node, row, pane, header, filters): its research state while it is being built, otherwise its progress.
function shownState(i) {
  const r = researchState(i);
  return r === "ready" ? statusOf(i) : r;
}
// Filters: a topic shows unless its status is switched off; a resource shows unless its type or source is.
const shownTopic = (i) => !filtered.has(shownState(i));
const shownResource = (type, source) => !filtered.has(type) && !filtered.has(source);

/* =========================================================================
   Graph
   ========================================================================= */
// Rows by prerequisite depth, each row centered on 0; fitGraph() places the whole graph in view.
// A link that skips a level gets a slim stand-in in each row it crosses, so it runs between topics, never behind one.
function layout() {
  const depth = [], { gapX, rowH, top, slim } = GRID, x = {};
  const level = (i) => {
    depth[i] ??= prereqs(i).length ? 1 + Math.max(...prereqs(i).map(level)) : 0;
    return depth[i];
  };
  plan.nodes.forEach((_, i) => level(i));
  levels = Math.max(...depth) + 1;
  const rows = Array.from({ length: levels }, () => []);
  plan.nodes.forEach((_, i) => rows[depth[i]].push({ id: "n" + i, i }));
  // A stand-in for each link a→b in every row between its ends
  plan.nodes.forEach((_, b) => {
    for (const a of prereqs(b)) {
      for (let l = depth[a] + 1; l < depth[b]; l++) rows[l].push({ id: `${a}-${b}@${l}`, a, b, l });
    }
  });
  const above = (a, b, l) => x[depth[a] === l - 1 ? "n" + a : `${a}-${b}@${l - 1}`];   // where link a→b sits in the row above l
  const anchor = (it, l) => it.i !== undefined ? avg(prereqs(it.i).map((a) => above(a, it.i, l))) : above(it.a, it.b, l);
  pos = []; via = {};
  rows.forEach((r, l) => {
    if (l) r.sort((p, q) => anchor(p, l) - anchor(q, l));
    const width = r.reduce((sum, it) => sum + (it.i !== undefined ? W : slim), 0) + (r.length - 1) * gapX;
    let cur = -width / 2;
    for (const it of r) {
      const w = it.i !== undefined ? W : slim;
      x[it.id] = cur + w / 2;
      cur += w + gapX;
      const point = [x[it.id], top + l * rowH];
      if (it.i !== undefined) {
        pos[it.i] = point;
        continue;
      }
      const link = `${it.a}-${it.b}`;
      via[link] ??= [];
      via[link].push(point);
    }
  });
  home = pos.map((p) => [...p]);
}
const avg = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

// A topic's status as a class, shared by its node and its table row (researching and flagged are research states, the rest progress).
const stateClass = (st) => (STATUSES.includes(st) ? "st-" : "") + st;
const pill = (st) => `<span class="pill ${st}">${LABEL[st]}</span>`;
const trackTok = () => ({ step: css("--step-h"), diamond: css("--diamond") * 0.8, gap: css("--ring-gap") });   // read once per render
// A topic's track, drawn the same in its node and its table row: a bar per shown video and a turned square for the quiz.
// end is where the square's right tip is (the score goes after it).
function track(i, x, y, { step, diamond }) {
  const t = plan.nodes[i], { bar, barGap } = NODE;
  const half = diamond * Math.SQRT1_2;   // half the turned square's width
  const qx = x + videos(i).length * (bar + barGap) + half;   // the square's left tip sits one barGap after the last bar
  const qy = y + step / 2;
  const on = (done) => (done || t.known ? " on" : "");
  const bars = videos(i).map(({ done }, j) =>
    `<rect class="tk${on(done)}" x="${x + j * (bar + barGap)}" y="${y}" width="${bar}" height="${step}"/>`).join("");
  const square = `<rect class="tk${on(t.best_score !== null)}" x="${qx - diamond / 2}" y="${qy - diamond / 2}" ` +
    `width="${diamond}" height="${diamond}" transform="rotate(45 ${qx} ${qy})"/>`;
  return { end: qx + half, svg: bars + square };
}
const score = (i) => (plan.nodes[i].best_score === null ? "" : Math.round(plan.nodes[i].best_score * 100) + "%");
// A topic's tooltip, on its node and its table row: its state and what is left.
function topicTip(i) {
  const st = shownState(i);
  if (STATUSES.includes(st)) return `${LABEL[st]}. ${leftText(i)}`;
  return st === "researching" ? "Being researched now" : "Flagged by the judge, waiting for a redo";
}
// A name cut with an ellipsis to fit a width, measured in the node's own font (.node .name); the full name stays in the label and tooltip.
const measure = document.createElement("canvas").getContext("2d");
function fitName(name, width) {
  const s = getComputedStyle(document.documentElement);
  measure.font = `${s.getPropertyValue("--w-medium")} ${s.getPropertyValue("--fs-body")} ${s.getPropertyValue("--font")}`;
  let cut = name;
  while (cut.length > 1 && measure.measureText(cut === name ? cut : cut + "…").width > width) cut = cut.slice(0, -1);
  return cut === name ? name : cut.trimEnd() + "…";
}
document.fonts.addEventListener("loadingdone", () => { if (plan) refresh(); });   // names are measured again in the loaded font
// A node: its name, then either its research state or its track and quiz score; a check once it is completed.
function nodeSvg(i, tok) {
  const st = shownState(i), full = plan.nodes[i].name, { pad, nameY, noteY, trackY, barGap, check } = NODE, gap = tok.gap;
  const shortName = fitName(full, W - 2 * pad - (st === "completed" ? 2 * check : 0));
  const tip = (shortName === full ? "" : full + ". ") + topicTip(i);
  let s = `<g class="node ${stateClass(st)}${i === sel ? " sel" : ""}${shownTopic(i) ? "" : " dim"}" data-i="${i}" data-key="node:${i}" tabindex="0" role="button" aria-label="${esc(full)}, ${LABEL[st]}" data-tip="${esc(tip)}">
    <rect class="ring" x="${-gap}" y="${-gap}" width="${W + 2 * gap}" height="${H + 2 * gap}"/><rect class="box" width="${W}" height="${H}"/><text class="name" x="${pad}" y="${nameY}">${esc(shortName)}</text>`;
  if (!STATUSES.includes(st)) return s + `<text class="note" x="${pad}" y="${noteY}">${LABEL[st]}</text></g>`;
  const t = track(i, pad, trackY, tok);
  s += t.svg + (score(i) && `<text class="note" x="${t.end + 2 * barGap}" y="${noteY}">${score(i)}</text>`);
  if (st === "completed") s += `<circle class="ck" cx="${W - pad - check / 2}" cy="${nameY - check / 2}" r="${check}"/><use class="ckmark" href="#i-check" x="${W - pad - check * 1.25}" y="${nameY - check * 1.25}" width="${check * 1.5}" height="${check * 1.5}"/>`;
  return s + "</g>";
}
// The table's Progress cell: the node's track and score. Before a topic has a track, a line marks where it will be,
// drawn like the node's outline: moving dashes while it is researched, still dashes while it waits for a redo.
function trackCell(i, st, tok) {   // the cell is tall enough for the turned square, with the bars centered
  const h = 2 * Math.ceil(tok.diamond), t = track(i, 0, (h - tok.step) / 2, tok), ready = STATUSES.includes(st);
  return `<span class="trackcell"><svg class="track" width="${Math.ceil(t.end)}" height="${h}" aria-hidden="true">${ready ? t.svg : `<line class="box" x1="0" y1="${h / 2}" x2="${t.end}" y2="${h / 2}"/>`}</svg>` +
    `<span class="meta">${ready ? score(i) : ""}</span></span>`;
}
// Arrowheads are the same chevron as every other arrow (its shape is read from the icon sprite); a class colors one (an agent's k-, a progress st-).
const CHEV = document.querySelector("#i-chev path").getAttribute("d");
const arrowMarker = (id, size, cls = "") => `<marker id="${id}" viewBox="0 0 14 14" refX="9.5" refY="7" markerUnits="userSpaceOnUse" markerWidth="${size}" markerHeight="${size}" orient="auto-start-reverse"><path class="arrowhead ${cls}" d="${CHEV}"/></marker>`;
function graphSvg() {
  const lit = ["st-in_progress", "st-completed"];   // links out of these topics take their color
  let s = `<svg class="graph" id="svg" tabindex="0" aria-label="Map of topics. Arrow keys pan, plus and minus zoom, 0 fits."><defs>${arrowMarker("arr", 18)}${lit.map((c) => arrowMarker("arr-" + c, 18, c)).join("")}</defs><g id="vp">`;
  const links = plan.nodes.flatMap((_, i) => prereqs(i).map((p) => ({ p, i, c: stateClass(shownState(p)) })));
  links.sort((x, y) => lit.indexOf(x.c) - lit.indexOf(y.c));   // colored links on top
  for (const { p, i, c } of links) {
    const marker = lit.includes(c) ? "arr-" + c : "arr";
    s += `<path class="edge ${c}" data-a="${p}" data-b="${i}" marker-end="url(#${marker})"/>`;
  }
  const tok = trackTok();
  const order = plan.nodes.map((_, i) => i).sort((a, b) => pos[a][1] - pos[b][1] || pos[a][0] - pos[b][0]);   // tab order follows the screen
  for (const i of order) s += nodeSvg(i, tok);
  return s + "</g></svg>";
}
function place() {
  for (const g of document.querySelectorAll(".node")) {
    const [x, y] = pos[g.dataset.i];
    g.setAttribute("transform", `translate(${x - W / 2},${y})`);
  }
  // A link curves from the bottom of its prerequisite to the top of its topic, running straight through any stand-ins on the way.
  for (const e of document.querySelectorAll(".edge")) {
    const { a, b } = e.dataset, { curve, arrowGap } = GRID;
    const standIns = (via[`${a}-${b}`] || []).flatMap(([x, y]) => [[x, y], [x, y + H]]);   // in at the top, out at the bottom
    const pts = [[pos[a][0], pos[a][1] + H], ...standIns, [pos[b][0], pos[b][1] - arrowGap]];
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let k = 1; k < pts.length; k++) {
      const [x, y] = pts[k], [px, py] = pts[k - 1];
      d += k % 2 ? ` C${px} ${py + curve}, ${x} ${y - curve}, ${x} ${y}` : ` L${x} ${y}`;   // curve between rows, straight down a stand-in
    }
    e.setAttribute("d", d);
  }
  $("vp")?.setAttribute("transform", `translate(${zoom.x},${zoom.y}) scale(${zoom.k})`);
}
// Drag a topic to move it, drag the background to pan, scroll or pinch to zoom; Reset layout restores both.
function wireGraph() {
  const svg = $("svg"), touches = new Map();
  let pinch = null;
  const local = (e) => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  // Zoom to scale k (kept within ZOOM's range) about the point (x, y), from the view `from`
  const zoomAt = (k, x, y, from = zoom) => {
    const scale = Math.min(ZOOM.max, Math.max(ZOOM.min, k));
    const grow = scale / from.k;
    zoom = { k: scale, x: x - (x - from.x) * grow, y: y - (y - from.y) * grow };
    place();
  };
  svg.addEventListener("pointerdown", (e) => {
    touches.set(e.pointerId, local(e));
    if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), from: { ...zoom }, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; return; }
    const g = e.target.closest(".node"), i = g && +g.dataset.i, orig = g && [...pos[i]], from = { ...zoom };
    let moved = false;
    if (!g) svg.classList.add("panning");
    drag(svg, e, (dx, dy) => {
      if (pinch) return;
      moved ||= Math.hypot(dx, dy) > 3;
      if (g) pos[i] = [orig[0] + dx / zoom.k, orig[1] + dy / zoom.k]; else { zoom.x = from.x + dx; zoom.y = from.y + dy; }
      place();
    }, (ev) => {
      const wasPinch = !!pinch;
      lift(ev);
      svg.classList.remove("panning");
      if (g && !moved && !wasPinch && ev.type === "pointerup") openPane(i);   // a tap on a topic opens it
    });
  });
  const lift = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; };   // any finger lifted (the second one has no drag of its own)
  svg.addEventListener("pointerup", lift); svg.addEventListener("pointercancel", lift);
  svg.addEventListener("pointermove", (e) => {
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, local(e));
    if (pinch && touches.size === 2) { const [a, b] = [...touches.values()]; zoomAt((pinch.from.k * Math.hypot(a[0] - b[0], a[1] - b[1])) / pinch.d, pinch.x, pinch.y, pinch.from); }
  });
  svg.addEventListener("keydown", (e) => {
    const g = e.target.closest(".node"), n = css("--s6");
    const pan = { ArrowLeft: [n, 0], ArrowRight: [-n, 0], ArrowUp: [0, n], ArrowDown: [0, -n] }[e.key];
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openPane(+g.dataset.i); $("closePane")?.focus(); }
    else if (pan) { e.preventDefault(); zoom.x += pan[0]; zoom.y += pan[1]; place(); }
    else if (e.key === "+" || e.key === "=" || e.key === "-") { e.preventDefault(); zoomAt(zoom.k * (e.key === "-" ? 0.9 : 1.1), svg.clientWidth / 2, svg.clientHeight / 2); }
    else if (e.key === "0") { e.preventDefault(); fitGraph(); place(); }
  });
  svg.addEventListener("wheel", (e) => { e.preventDefault(); zoomAt(zoom.k * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.002)), ...local(e)); }, { passive: false });
}
// Scale the graph to fit the map (between ZOOM.fit and 100%), centered across and top-aligned, leaving room for Reset layout at the bottom.
function fitGraph() {
  if (!pos.length) return;
  const c = $("center"), pad = css("--s6"), tools = css("--ctl-h") + 2 * css("--s3");
  const xs = pos.map((p) => p[0]), ys = pos.map((p) => p[1]);
  const x0 = Math.min(...xs) - W / 2, x1 = Math.max(...xs) + W / 2, y0 = Math.min(...ys), y1 = Math.max(...ys) + H;
  const k = Math.max(ZOOM.fit, Math.min(1, (c.clientWidth - 2 * pad) / (x1 - x0), (c.clientHeight - 2 * pad - tools) / (y1 - y0)));
  zoom = { k, x: (c.clientWidth - (x0 + x1) * k) / 2, y: pad - y0 * k }; nudge = 0;
}
function resetLayout() {
  pos = home.map((p) => [...p]);
  paneBox = null;
  fitGraph();
  refresh();
}
// When the pane opens at its default spot, shift the view so the chosen topic stays left of it; undo the shift when it closes.
// No shift when the pane covers most of the map (narrow screens): there is no room beside it.
function keepVisible() {
  zoom.x += nudge; nudge = 0;
  const c = $("center"), pane = $("pane");
  if (sel === null || !pane || paneBox || view !== "graph" || pane.offsetWidth > c.clientWidth * PANE_COVERS) return;
  const right = c.clientWidth - pane.offsetWidth - 2 * css("--pane-gap"), x = pos[sel][0] * zoom.k + zoom.x + (W / 2) * zoom.k;
  if (x > right) { nudge = x - right + css("--s4"); zoom.x -= nudge; }
}

/* =========================================================================
   Center: start view, table, topic detail, floating pane
   ========================================================================= */
// A source's name, by its id (a card can outlive the plan that listed it)
const sourceName = (id) => plan?.sources.find((s) => s.source_id === id)?.name ?? id;
const pathButton = (s, sub, attr) => `<button class="btn wide" ${attr}>${icon("chev")}<span>${esc(s)}</span><span class="meta sub-line">${sub}</span></button>`;
// The Start view's suggested subjects (the four examples'), each with its scope (tests/test_config.py checks).
const PATHS = [{ title: "Hobbies", scope: "focused", subjects: ["Espresso", "Hydroponics"] },
               { title: "Academic subjects", scope: "standard", subjects: ["Astrophysics", "Machine learning"] }];
function startHtml() {
  return `<div class="start"><h2>What do you want to learn?</h2><p>Choose a path below, ask the mapper in the chat for a custom one, pick one from Examples, or Upload a map you saved.</p>
    <div class="card"><h4>Try it in three steps</h4><ol>
      <li>Build a map<span class="meta">Pick a path, answer the mapper, press Approve, and watch the agents fill in the map.</span></li>
      <li>Learn a topic<span class="meta">Open a topic, check off a video, take its quiz, and see the topic turn green.</span></li>
      <li>Change and save<span class="meta">Ask the mapper for a change, press Apply, then Download your map and Upload it again.</span></li></ol></div>
    <div class="paths">${PATHS.map((p) => `<div class="card"><h4>${p.title}</h4>${p.subjects.map((s) => pathButton(s, `${SCOPES[p.scope]} topics`,
      `data-start="${esc(s)}" data-scope="${p.scope}" data-key="start:${esc(s)}" data-tip="Build this map: ${scopeTip(SCOPES[p.scope])}"`)).join("")}</div>`).join("")}</div></div>`;
}
// The table lists the topics the filters show; the open one expands in place. When nothing matches, it says so.
// Each topic is its own row group, classed like its node, so the open topic (its row and its details) is outlined as one, like a selected node.
function tableHtml() {
  const tok = trackTok(), rows = plan.nodes.map(({ name }, i) => {
    if (!shownTopic(i)) return "";
    const st = shownState(i), open = sel === i;
    return `<tbody class="${stateClass(st)}${open ? " sel" : ""}"><tr data-i="${i}"><td><button class="tname" data-key="row:${i}" aria-expanded="${open}" data-tip="${esc(topicTip(i))}">${icon("chev", "disc")}${esc(name)}</button></td>
      <td>${trackCell(i, st, tok)}</td><td>${pill(st)}</td></tr>${open ? `<tr class="expand"><td colspan="3"><div class="detail">${topicBody(i)}</div></td></tr>` : ""}</tbody>`;
  }).join("");
  return `<div class="tablewrap"><table class="topics"><thead class="solid"><tr><th>Topic</th><th>Progress</th><th>Status</th></tr></thead>${rows ||
    `<tbody><tr><td colspan="3" class="empty">No topics match the filters. <button class="btn sm" data-key="clear" data-clear data-tip="Turn every filter back on">Show everything</button></td></tr></tbody>`}</table></div>`;
}
// The topic's content, shared by the floating pane (graph) and the expanded row (table). While it is being researched, its actions wait.
// Its resources are the plan's: links that came back from a search, each with its source. Videos count toward completion; the rest start a topic.
function topicBody(i) {
  const t = plan.nodes[i], st = shownState(i), ready = STATUSES.includes(st), off = ready ? "" : " disabled", n = t.questions.length;
  const unlocks = plan.nodes.map((u, j) => [u, j]).filter(([u]) => u.parent_ids.includes(t.node_id));
  // A resource: a checkbox, a link whose last word keeps its arrow, its source and site (they wrap without stray separators), and Hide.
  const item = (r, k) => {
    const words = esc(r.name).split(" "), last = words.pop(), site = r.url.split("/")[2].replace(/^www\./, ""), video = r.type === "video";
    return `<div class="item"><input type="checkbox" data-res="${k}" data-key="res:${k}" aria-label="${video ? "Watched" : "Read"}" data-tip="${video ? "Mark as watched" : "Mark as read. Starts the topic; doesn't complete it."}"${r.done ? " checked" : ""}${off}>
      <div class="t${r.done ? " doneit" : ""}"><a class="link" href="${esc(r.url)}" target="_blank" rel="noopener" data-key="link:${k}" data-tip="Opens ${esc(site)} in a new tab">${words.join(" ")} <span class="keep">${last}${icon("chev", "sm")}</span></a>
      <span class="src"><span class="meta">${esc(sourceName(r.source_id))}</span><span class="meta">${esc(site)}</span></span></div><button class="btn sm hide" data-h="${k}" data-key="hide:${k}" data-tip="${video ? "Hide this video. It stops counting toward completion." : "Hide this resource"}"${off}>Hide</button></div>`;
  };
  // One section's resources (the videos, or the rest): those neither you nor the map hid, and the filters show
  const listed = (r, watch) => !r.hidden && !hiddenSource(r.source_id)
    && (r.type === "video") === watch && shownResource(r.type, r.source_id);
  const list = (watch) => (t.resources || []).map((r, k) => [r, k]).filter(([r]) => listed(r, watch)).map(([r, k]) => item(r, k)).join("");
  const vids = list(true), reads = list(false);
  const hiddenN = (t.resources || []).filter((r) => r.hidden).length;
  const chips = (pairs) => pairs.map(([u, j]) => `<button class="btn sm" data-go="${j}" data-key="go:${j}" data-tip="Open ${esc(u.name)}">${esc(u.name)}</button>`).join("");
  const videosOut = videos(i).some((r) => !shownResource(r.type, r.source_id)) ? " (videos are filtered out)" : "";
  const left = ready ? leftText(i) + videosOut : "Being researched now";
  const quizOff = !ready || !n ? " disabled" : "";
  return `<div class="tstate wide">${pill(st)}<span>${left}</span></div>
    <div class="steps wide">${videos(i).map(({ done }) => `<i class="${done || t.known ? "on" : ""}"></i>`).join("")}<b class="${t.best_score !== null || t.known ? "on" : ""}"></b></div>
    <p class="about wide">${esc(t.description)}</p>
    <div>${vids ? `<section><h4>Watch <span class="meta">each video counts toward completion</span></h4>${vids}</section>` : ""}
      ${reads ? `<section><h4>Read <span class="meta">optional; starts the topic, doesn't complete it</span></h4>${reads}</section>` : ""}
      ${hiddenN ? `<section><button class="btn sm" id="unhide" data-tip="Show what you hid in this topic"${off}>Show ${hiddenN} hidden</button></section>` : ""}</div>
    <div><section><h4>Quiz <span class="meta">taking it counts, whatever the score</span></h4>
        <div class="quizbox inset"><div><b>${t.best_score === null ? "Not taken yet" : "Best score " + score(i)}</b>${n ? `${n} questions` : "No quiz yet"}</div>
        <button class="btn primary" id="quizBtn" data-tip="${!n ? "This topic has no quiz yet" : t.best_score === null ? `${n} questions, one at a time. Any score counts.` : "Your best score is kept"}"${quizOff}>${t.best_score === null ? "Take the quiz" : "Retake"}</button></div></section>
      <section><h4>Prerequisites</h4><div class="prereq">${chips(prereqs(i).map((j) => [plan.nodes[j], j])) || '<span class="muted">Nothing. A good place to start.</span>'}</div></section>
      <section><h4>Unlocks</h4><div class="prereq">${chips(unlocks) || '<span class="muted">Nothing after this topic.</span>'}</div></section>
      <section class="known"><span>Already know this topic?<span class="meta">Marks it completed without the videos or quiz.</span></span>
        <button class="btn" id="knownBtn" data-tip="${t.known ? "Count this topic's videos and quiz again" : "Mark completed without the videos or quiz"}"${off}>${t.known ? "Undo" : "I know this"}</button></section>
      <section><h4>Notes</h4><textarea class="notes-box" id="notes-${i}" placeholder="Write your notes here" aria-label="Notes">${esc(t.notes)}</textarea></section></div>`;
}
function paneHtml(i) {
  return `<div class="pane float" id="pane" data-i="${i}" role="dialog" aria-label="${esc(plan.nodes[i].name)}"><button class="grab" data-key="grab" aria-label="Move the pane with the arrow keys; hold Shift to resize it" data-tip="Drag to move. Arrow keys move it; Shift and arrows resize it."></button>
    <header><h3>${esc(plan.nodes[i].name)}</h3><button class="btn sq sm solid" id="closePane" aria-label="Close" data-tip="Close (Esc)">${icon("x")}</button></header>
    <div class="body"><div class="detail">${topicBody(i)}</div></div>${["l", "r", "b", "bl", "br"].map((k) => `<span class="rz ${k}" data-rz="${k}" aria-hidden="true"></span>`).join("")}</div>`;
}
function openPane(i) { sel = i; refresh(); }
// Close the topic and give focus back to its node (graph) or row (table).
function closePane() {
  const i = sel;
  sel = null;
  refresh();
  document.querySelector(`[data-key="node:${i}"], [data-key="row:${i}"]`)?.focus();
}

function renderCenter() {
  const c = $("center"), key = focusKey(c), tableTop = c.querySelector(".tablewrap")?.scrollTop, paneTop = c.querySelector(`#pane[data-i="${sel}"] .body`)?.scrollTop;
  $("seg").hidden = state === "start";
  $("overall").hidden = state === "start";
  $("centerTitle").hidden = state !== "start";
  if (state === "start") { c.innerHTML = startHtml(); refocus(c, key); return; }
  c.innerHTML = view === "graph"
    ? graphSvg() + `<div class="gtools"><button class="btn" id="reset" data-tip="Put the topics back and fit the map to the view">Reset layout</button><span class="meta">Drag topics, pan, or scroll to zoom</span></div>` + (sel === null ? "" : paneHtml(sel))
    : tableHtml();
  if (view === "graph") { place(); wireGraph(); $("reset").onclick = resetLayout; }
  else {
    if (tableTop) c.querySelector(".tablewrap").scrollTop = tableTop;
    for (const row of c.querySelectorAll("tr[data-i]")) {
      row.onclick = () => {   // a row opens its topic in place, or closes it
        const i = +row.dataset.i;
        sel = sel === i ? null : i;
        refresh();
        c.querySelector(`[data-key="row:${i}"]`)?.focus();
      };
    }
  }
  if (c.querySelector(".detail")) {
    wirePane(c);
    if (view === "graph") { wirePaneBox(c); drawPane(); if (paneTop) c.querySelector("#pane .body").scrollTop = paneTop; }
  }
  refocus(c, key, "#unhide", "#closePane", `[data-key="row:${sel}"]`);   // when the focused control is gone (e.g. after Hide), the nearest one that stays
}
// The pane box the user chose, kept inside the map (limits come from the CSS tokens).
function clampBox(b) {
  const c = $("center"), gap = css("--pane-gap"), cw = c.clientWidth, ch = c.clientHeight;
  const w = Math.min(Math.max(b.w, css("--pane-min-w")), cw - 2 * gap), h = Math.min(Math.max(b.h, css("--pane-min-h")), ch - 2 * gap);
  return { w, h, x: Math.max(gap, Math.min(b.x, cw - w - gap)), y: Math.max(gap, Math.min(b.y, ch - h - gap)) };
}
function drawPane() {
  const pane = $("pane"); if (!pane || !paneBox) return;
  const b = clampBox(paneBox);
  Object.assign(pane.style, { left: b.x + "px", top: b.y + "px", width: b.w + "px", height: b.h + "px", right: "auto", maxWidth: "none", maxHeight: "none" });
}
const drawnBox = (pane) => ({ x: pane.offsetLeft, y: pane.offsetTop, w: pane.offsetWidth, h: pane.offsetHeight });
// Move the pane by its header or grip; resize it from a side or bottom corner; or use the arrow keys on the grip (Shift resizes).
function wirePaneBox(c) {
  const pane = c.querySelector("#pane"), gap = css("--pane-gap"), minW = css("--pane-min-w");
  const draggable = (h, kind) => h.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".btn")) return;
    e.preventDefault();
    const b0 = drawnBox(pane), right = b0.x + b0.w;
    pane.classList.add(kind === "move" ? "dragging" : "sizing");
    drag(h, e, (dx, dy) => {
      const b = { ...b0 };
      if (kind === "move") { b.x += dx; b.y += dy; }
      if (kind.includes("l")) { b.x = Math.max(gap, Math.min(b0.x + dx, right - minW)); b.w = right - b.x; }
      if (kind === "r" || kind === "br") b.w = b0.w + dx;
      if (kind.includes("b")) b.h = b0.h + dy;
      paneBox = clampBox(b); drawPane();
    }, () => pane.classList.remove("dragging", "sizing"));
  });
  draggable(pane.querySelector("header"), "move");
  draggable(pane.querySelector(".grab"), "move");
  pane.querySelectorAll(".rz").forEach((h) => draggable(h, h.dataset.rz));
  pane.querySelector(".grab").addEventListener("keydown", (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
    e.preventDefault();
    const b = drawnBox(pane), n = css("--s4");
    if (e.shiftKey) { b.w += d[0] * n; b.h += d[1] * n; } else { b.x += d[0] * n; b.y += d[1] * n; }
    paneBox = clampBox(b); drawPane();
  });
}
function wirePane(c) {
  const t = plan.nodes[sel];
  c.querySelector("#closePane")?.addEventListener("click", closePane);
  for (const box of c.querySelectorAll("input[data-res]")) {
    box.onchange = () => progress(() => { t.resources[+box.dataset.res].done = box.checked; }, box.checked ? 1 : 0);
  }
  for (const b of c.querySelectorAll("button[data-h]")) {
    b.onclick = () => progress(() => { t.resources[+b.dataset.h].hidden = true; }, 0);
  }
  c.querySelector("#unhide")?.addEventListener("click", () => progress(() => {
    for (const r of t.resources) r.hidden = false;
  }, 0));
  for (const b of c.querySelectorAll("[data-go]")) {
    b.onclick = () => {   // a prerequisite or unlocked topic opens in its place
      const j = +b.dataset.go;
      openPane(j);
      (document.querySelector(`[data-key="row:${j}"]`) || $("closePane"))?.focus();
    };
  }
  c.querySelector("#knownBtn").onclick = () => progress(() => { t.known = !t.known; }, 0);
  c.querySelector("#quizBtn").onclick = quiz;
  c.querySelector(`#notes-${sel}`).oninput = (e) => {
    t.notes = e.target.value;
    save();
  };
}
// The table's Show everything, wired once rather than per render.
$("center").addEventListener("click", (e) => {
  if (e.target.closest("[data-clear]")) { filtered.clear(); renderFilters(); refresh(); }
});
// Re-render the map, its progress and the rails. While something is being dragged, wait for the drag to end (drag() calls back).
function refresh() {
  if (dragging) { refreshWaiting = true; return; }
  refreshWaiting = false;
  renderCenter();
  keepVisible();
  place();
  renderProgress();
  renderRails();
  syncLoops();
}
// Looping animations (moving dashes, stripes, pulses) restart when their element is re-rendered. Pinning every loop to the page's
// clock keeps them in step with each other and stops a re-render from making them jump.
const syncLoops = () => document.getAnimations().forEach((a) => { if (a.effect?.getTiming().iterations === Infinity) a.startTime = 0; });
// Apply a progress change, then celebrate at the biggest level it reached: the whole map, a topic, or the action itself.
function progress(change, level) {
  const before = plan.nodes.map((_, i) => statusOf(i));
  change();
  refresh();
  const after = plan.nodes.map((_, i) => statusOf(i));
  if (after.every((s) => s === "completed") && !before.every((s) => s === "completed")) level = 4;
  else if (after.some((s, i) => s === "completed" && before[i] !== "completed")) level = 3;
  if (level) dots.burst(level);
  save();   // app.js keeps it in local storage at once; last, so the page has updated even if storage is full
}

/* =========================================================================
   Quiz: a native modal dialog (the page behind is inert; Escape closes it; focus returns to the quiz button)
   ========================================================================= */
let closeQuiz = null;   // set while the quiz is open
function quiz() {
  const t = plan.nodes[sel], qs = t.questions;
  const picked = qs.map(() => null);   // the option chosen for each question
  let n = 0;   // the question shown
  const d = document.createElement("dialog");
  d.className = "modal float";
  d.setAttribute("aria-label", `${t.name} quiz`);
  closeQuiz = () => {
    d.close();
    d.remove();
    closeQuiz = null;
    $("quizBtn")?.focus();
  };
  d.addEventListener("cancel", (e) => { e.preventDefault(); closeQuiz(); });   // the browser's own Escape
  const draw = () => {
    d.innerHTML = `<header><b>${esc(t.name)} quiz</b><span class="meta">Question ${n + 1} of ${qs.length}</span></header>
      <div class="steps">${qs.map((_, k) => `<i class="${picked[k] !== null ? "on" : ""}"></i>`).join("")}</div>
      <div class="qtext" tabindex="-1">${esc(qs[n].question)}</div>${qs[n].options.map((o, k) => `<button class="opt${picked[n] === k ? " sel" : ""}" data-k="${k}" aria-pressed="${picked[n] === k}">${esc(o)}</button>`).join("")}
      <div class="foot"><button class="btn" id="qx" data-tip="Your answers are not saved">Close without saving</button><button class="btn" id="qp" data-tip="Previous question"${n ? "" : " disabled"}>Previous</button>
      <button class="btn" id="qn" data-tip="Next question"${n < qs.length - 1 ? "" : " disabled"}>Next</button><button class="btn primary" id="qf" data-tip="${picked.includes(null) ? "Answer every question first" : "Save your score"}"${picked.includes(null) ? " disabled" : ""}>Finish</button></div>`;
    for (const o of d.querySelectorAll(".opt")) {
      o.onclick = () => {   // choosing moves on to the next question
        picked[n] = +o.dataset.k;
        if (n < qs.length - 1) n++;
        draw();
      };
    }
    d.querySelector("#qx").onclick = () => closeQuiz();
    d.querySelector("#qf").onclick = () => {
      const got = picked.filter((x, k) => x === qs[k].answer_index).length / qs.length;
      const current = plan.nodes.find((x) => x.node_id === t.node_id);   // a build may have written the map meanwhile
      if (sameQuiz(current, t)) {
        const best = current.best_score === null ? got : Math.max(current.best_score, got);
        progress(() => { current.best_score = best; }, 2);
      } else {
        toast("This topic got a new quiz while you answered, so the score isn't kept: take the new one.");
      }
      closeQuiz();
    };
    d.querySelector("#qp").onclick = () => { n--; draw(); };
    d.querySelector("#qn").onclick = () => { n++; draw(); };
    (d.querySelector(".opt.sel") || d.querySelector(".qtext")).focus();
  };
  document.body.append(d);
  d.showModal();
  draw();
}
// Two versions of a topic have the same quiz when their questions' ids match, in order.
const sameQuiz = (a, b) => a.questions.map((q) => q.question_id).join() === b.questions.map((q) => q.question_id).join();

/* =========================================================================
   Activity: three sections built once per state; their contents update in place
   ========================================================================= */
function agentGraph() {
  const S = agentStates(), word = { n: "not run yet", r: "running", d: "done" }, gap = css("--ring-gap");
  const box = (id) => { const a = AGENTS.find((x) => x.id === id); return { cx: a.x + a.w / 2, top: a.y, bottom: a.y + AG.box, mid: a.y + AG.box / 2, right: a.x + a.w }; };
  const marker = (st, k) => `url(#am${st === "r" ? "-" + k : ""})`;
  const wire = (d, st, k, both) => `<path class="wire edge-${st}${st === "r" ? " k-" + k : ""}" d="${d}" marker-end="${marker(st, k)}"${both ? ` marker-start="${marker(st, k)}"` : ""}/>`;
  const link = (a, b, st, k, both) => { const A = box(a), B = box(b); return wire(`M${A.cx} ${A.bottom + 1} L${B.cx} ${B.top - 1}`, st, k, both); };
  const J = box("judge"), L = box("lead"), X = AG.w - 6;
  // You and the mapper talk both ways; the mapper starts the lead once (a redo is the judge's loop); the lead starts each researcher; each reports to the judge.
  let g = link("you", "mapper", S.you === "r" || S.mapper === "r" ? "r" : S.mapper, "mapper", true) + link("mapper", "lead", latest("build") ? "d" : "n", "lead");
  ["r1", "r2", "r3"].forEach((id, k) => { g += link("lead", id, S[id], "res") + link(id, "judge", S.toJudge[k], "judge"); });
  g += wire(`M${J.right + 1} ${J.mid} L${X} ${J.mid} L${X} ${L.mid} L${L.right + 1} ${L.mid}`, S.loop, "lead");
  AGENTS.forEach((a) => {
    const st = S[a.id];
    let doing = word[st];
    if (a.id === "you" && st === "r") doing = "your turn";
    else if (st === "w") doing = "waiting for " + S.waitsOn[a.id];
    else if (st === "f") doing = "failed: " + S.errors[a.id].split("\n")[0];   // the error's first line
    const tip = `${a.tip()} Now: ${doing}.`;
    const ring = `<rect class="ring" x="${a.x - gap}" y="${a.y - gap}" width="${a.w + 2 * gap}" height="${AG.box + 2 * gap}"/>`;
    const frame = `<rect class="box" x="${a.x}" y="${a.y}" width="${a.w}" height="${AG.box}"/>`;
    const name = `<text x="${a.x + a.w / 2}" y="${a.y + 16}">${esc(a.label)}</text>`;
    g += `<g class="ag ${st}${st !== "n" ? " k-" + a.k : ""}" data-tip="${esc(tip)}" tabindex="0" role="img" aria-label="${esc(tip)}">` +
      ring + frame + name + "</g>";
  });
  const sample = (st) => `<svg width="26" height="8" aria-hidden="true"><path class="wire edge-${st}" d="M1 4 L25 4"/></svg>`;
  return `<svg class="agraph" viewBox="0 0 ${AG.w} ${AG.h}" role="group" aria-label="Agents and what each is doing"><defs>${arrowMarker("am", 12)}${["mapper", "lead", "res", "judge"].map((k) => arrowMarker("am-" + k, 12, "k-" + k)).join("")}</defs>${g}</svg>
    <div class="legend"><span>${sample("d")}Done</span><span>${sample("r")}Running, in the agent's color</span><span>${sample("n")}Not run yet</span></div>`;
}
// <details> that remember being opened or closed across re-renders (one delegated listener keeps openState current)
const remembered = (key, byDefault) => `data-open="${key}"${(openState[key] ?? byDefault) ? " open" : ""}`;
const secs = (s) => `${s.toFixed(1)} s`;
// A row's details once it is open (long, so not drawn for closed rows): any error, what it was sent and what it gave back.
const io = (title, text, cls = "") => text ? `<div class="io ${cls}"><b>${title}</b><pre>${esc(text)}</pre></div>` : "";
const rowIo = (r) => io("Error", r.error, "fail") + io("Sent", r.input) + io("Return", r.output);
// One timeline group (a chat turn or a build): a header with its time so far, an axis, and one row per agent run or tool call.
// Every lane runs to the panel's edge; the row's tooltip and details give the exact times.
function timelineGroup(key, title, rows, { now, open }) {
  const span = Math.max(now, 1);
  const axis = now <= 0 ? "" : `<div class="tl-axis"><div></div><div class="ticks">${[0, 0.5, 1].map((f) => `<span style="left:${f * 100}%">${Math.round(span * f)} s</span>`).join("")}</div></div>`;
  const body = rows.map((r, idx) => [r, idx]).filter(([r]) => r.from <= now).map(([r, idx]) => {
    const to = r.to === null || r.to > now ? null : r.to;   // null: still running at this moment
    const id = `row:${key}:${idx}`;
    const fresh = !seen.has(id);   // shown for the first time: it slides in
    seen.add(id);
    const at = `left:${(r.from / span) * 100}%;width:${(((to ?? now) - r.from) / span) * 100}%`;
    const time = to === null ? `Running for ${secs(now - r.from)}, since ${secs(r.from)}` : `${secs(to - r.from)}, from ${secs(r.from)} to ${secs(to)}`;
    return `<details class="tl-row${fresh ? " new" : ""}" ${remembered(id, false)} style="--d:${r.d}"><summary tabindex="${idx ? -1 : 0}" data-tip="${esc(r.label)}: ${time}"><span class="tl-name ${r.kind}">${icon("chev", "sm disc")}${esc(r.label)}</span>
      <span class="meter lane"><i class="${r.kind} k-${colorOf(r.id)}${to === null ? " run" : ""}${r.error ? " fail" : ""}" style="${at}"></i></span></summary>
      <div class="inset">${esc(r.detail)}<span class="meta">${time}</span>${openState[id] ? rowIo(r) : ""}</div></details>`;
  }).join("");
  return `<details class="tl-group" ${remembered("g:" + key, open)}><summary class="tl-sec">${icon("chev", "disc")}<b>${title}</b><span>${Math.round(now)} s</span></summary>${axis}${body}</details>`;
}
// The runs in the order they happened. Each build and the latest run start open; earlier chat turns start collapsed, so what is
// happening now is in view.
function timeline() {
  const legend = `<div class="legend">${[["mapper", "Mapper"], ["lead", "Lead"], ["res", "Researchers"], ["judge", "Judge"]].map(([k, n]) => `<span><i class="key k-${k}"></i>${n}</span>`).join("")}<span>Tool calls are lighter</span></div>`;
  return (runs.map((run, k) => timelineGroup("run" + k, run.kind === "build" ? "Build" : "Chat", run.rows, { now: run.now, open: run.kind === "build" || k === runs.length - 1 })).join("") ||
    `<p class="muted">Nothing has run yet.</p>`) + legend;
}
// A source's dot (ok, warn or off) and its words when it has no detail of its own, by its status in the plan.
const SOURCE_DOT = { ok: "ok", nothing_found: "warn", failed: "warn", pending: "off", not_needed: "off", skipped: "off", off: "off" };
const SOURCE_WORD = { ok: "found results", nothing_found: "nothing found", failed: "failed", pending: "not searched yet", not_needed: "not needed", skipped: "skipped", off: "turned off" };
// A redraw waits for a scroll in Activity to finish (momentum included): it replaces the boxes being scrolled
let scrolledAt = -Infinity, redrawTimer = 0;
$("activity").addEventListener("wheel", () => { scrolledAt = performance.now(); }, { passive: true });
function renderActivity() {
  const wait = scrolledAt + SCROLL_PAUSE_MS - performance.now();
  if (wait > 0) {
    clearTimeout(redrawTimer);
    redrawTimer = setTimeout(renderActivity, wait);
    return;
  }
  const a = $("activity"), block = (key, title, body) => `<details class="block" ${remembered("sec:" + key, true)}><summary><h4>${title}</h4>${icon("chev", "disc")}</summary>${body}</details>`;
  if (a.dataset.state !== state) {
    a.dataset.state = state; delete a.dataset.followed;
    a.innerHTML = block("agents", "Agents", `<div id="agentsBody"></div>`) + block("timeline", "Run timeline", `<div id="timelineBody"></div>`) +
      block("sources", "Sources and quotas", `<h5>Sources</h5><ul class="srcs" id="srcs"></ul><h5>Quotas</h5>` + ["Build time", "Tavily credits", "YouTube searches"].map((n, k) =>
        `<div class="quota"><div><span>${n}</span><span class="muted" id="quotaText${k}"></span></div><div class="meter"><i id="quotaBar${k}"></i></div></div>`).join(""));
  }
  const key = focusKey(a);
  const lastBuild = latest("build");
  const now = lastBuild ? lastBuild.now : 0;
  const running = runs.find((r) => !r.ended);
  const month = usage?.tavily_month, today = usage?.youtube_today;
  // An open row's details keep where you scrolled them to: the timeline redraws every half second while a job runs
  const openText = () => [...a.querySelectorAll("details.tl-row[open] .io pre")];
  const where = (pre) => pre.closest("details").dataset.open + pre.previousSibling.textContent;   // its row and title
  const scrolled = new Map(openText().map((pre) => [where(pre), pre.scrollTop]));
  $("agentsBody").innerHTML = agentGraph();
  $("timelineBody").innerHTML = timeline();
  for (const pre of openText()) {
    if (scrolled.has(where(pre))) pre.scrollTop = scrolled.get(where(pre));
  }
  $("srcs").innerHTML = plan ? plan.sources.map((s) => `<li class="${SOURCE_DOT[s.status]}"><span class="dot ${SOURCE_DOT[s.status]}"></span>${esc(s.name)}<span class="meta">${esc(s.detail || SOURCE_WORD[s.status])}</span></li>`).join("")
    : `<li class="off"><span class="dot off"></span>No map yet<span class="meta">nothing searched</span></li>`;
  // The three quotas, each as [its words, how full its meter is in %]
  const tavilyText = month == null ? "Unknown" : `${month} of ${usage.tavily_monthly_credits.toLocaleString("en-US")} this month`;
  const youtubeText = today == null ? "Unknown" : `${today} of ${VAL.youtube_daily_stop} today`;
  const quotas = [
    [lastBuild ? `${Math.round(now)} of ${VAL.build_s} s` : "Not running", (now / VAL.build_s) * 100],
    [tavilyText, month == null ? 0 : (month / usage.tavily_monthly_credits) * 100],
    [youtubeText, today == null ? 0 : (today / VAL.youtube_daily_stop) * 100],
  ];
  quotas.forEach(([text, share], k) => {
    $("quotaText" + k).textContent = text;
    $("quotaBar" + k).style.setProperty("--p", share + "%");
  });
  let info = "Idle";
  if (running) info = running.kind === "build" ? "Building" : "Replying";
  else if (lastBuild) info = `Done in ${Math.round(now)} s`;
  $("actInfo").textContent = info;
  refocus(a, key);
  syncLoops();
  followRun(a);
}
// While a build runs, the panel keeps the newest running row of the timeline in view, until you scroll it yourself.
function followRun(a) {
  if (state !== "build" || ("followed" in a.dataset && +a.dataset.followed !== a.scrollTop)) return;
  const bars = a.querySelectorAll("#timelineBody .lane > i.run"), row = bars[bars.length - 1]?.closest("details");
  const below = row ? row.getBoundingClientRect().bottom + css("--s3") - a.getBoundingClientRect().bottom : 0;
  if (below > 0) a.scrollTop += below;
  a.dataset.followed = a.scrollTop;
}
$("activity").addEventListener("toggle", (e) => {
  const k = e.target.dataset.open;
  openState[k] = e.target.open;
  if (e.target.open && k.startsWith("row:") && !e.target.querySelector(".io")) {   // a row's details are drawn once it opens
    const [, run, idx] = k.split(":");   // k is "row:run<n>:<row index>" (timeline() names each run "run<n>", timelineGroup() adds the row)
    e.target.querySelector(".inset").insertAdjacentHTML("beforeend", rowIo(runs[+run.slice(3)].rows[+idx]));
  }
}, true);
// Within a timeline group, Up and Down move between rows (each group is a single Tab stop).
$("activity").addEventListener("keydown", (e) => {
  if (!e.target.matches(".tl-row > summary") || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
  const rows = [...e.target.closest(".tl-group").querySelectorAll(".tl-row > summary")], i = rows.indexOf(e.target);
  const next = rows[Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
  e.preventDefault(); e.target.tabIndex = -1; next.tabIndex = 0; next.focus();
});

/* =========================================================================
   Chat and header
   ========================================================================= */
// Every message is the same block: a colored bar and no background. Mapper and its cards on the left, you on the right.
const msg = ({ who, body, cls = "" }) => `<div class="msg ${cls}"><div class="who">${who}</div><div class="body">${body}</div></div>`;
// Every card shown, by number: the server's card, plus used, what became of it ("Approved.", "Not chosen.", "Applied."
// or "Dismissed."), and once a changes card is applied, words (its changes in the old map's names). One not used yet
// waits, and the Chat rail shows it.
let cards = [];
let replying = false;   // the mapper is answering (the page sets it): the composer waits, and Send becomes Stop
const busy = () => replying || state === "build";   // nothing else starts while the mapper replies or a map builds
function renderChat() {   // the messages are drawn once, where the chat is replaced; addMsg and setMsg draw changes
  $("chat").scrollTop = $("chat").scrollHeight;
  const paused = state === "build";
  $("composer").placeholder = paused ? "Paused while the map builds" : replying ? "The mapper is replying" : "Ask the mapper";
  $("composer").disabled = busy();
  $("chat").querySelectorAll("button").forEach((b) => { b.disabled = busy(); });   // Apply, Approve, Try again wait too
  $("send").textContent = busy() ? "Stop" : "Send";
  $("send").classList.toggle("stop", busy());
  $("send").dataset.tip = paused ? "Stop the build" : replying ? "Stop the mapper" : "Send to the mapper (Enter)";
}
// Add a message to the chat and the page; its number, for setMsg
function addMsg(m) {
  chat.push(m);
  $("chat").insertAdjacentHTML("beforeend", msg(m));
  $("chat").scrollTop = $("chat").scrollHeight;
  return chat.length - 1;
}
function setMsg(k, body) {
  chat[k].body = body;
  $("chat").children[k].querySelector(".body").innerHTML = body;
}
// The map's name, scope and size, and who it is for (the plan's own learner sentence).
function renderSub() {
  if (!plan) {
    $("sub").innerHTML = "<h2>Start a learning map</h2><p>No map yet. Pick a path, or open an example.</p>";
    return;
  }
  const n = plan.nodes.length;
  const scope = plan.scope[0].toUpperCase() + plan.scope.slice(1);
  const size = `${n} topic${n === 1 ? "" : "s"} in ${levels} level${levels === 1 ? "" : "s"}`;
  const learner = plan.brief.learner.trim();
  const forWhom = learner ? " " + learner.replace(/\.?$/, ".") : "";   // the learner's sentence, ending in one period
  const building = state === "build" ? " Building now." : "";
  $("sub").innerHTML = `<h2>${esc(plan.name)}</h2><p>${esc(`${scope} scope, ${size}.${forWhom}`)}${building}</p>`;
}
// The map's progress in its header, updated in place so the meter animates (a topic still being researched doesn't count).
function renderProgress() {
  if (!plan) return;   // the Start view has no map (and hides the meter)
  const done = plan.nodes.filter((_, i) => shownState(i) === "completed").length;
  const n = plan.nodes.length;
  $("overallText").textContent = `${done} of ${n} topics completed`;
  $("overallBar").style.setProperty("--p", (done / n) * 100 + "%");
  $("overallMeter").setAttribute("aria-valuenow", done);
  $("overallMeter").setAttribute("aria-valuemax", n);
}

/* =========================================================================
   The toolbar and the view switch
   ========================================================================= */
// What the toolbar allows: no Filters or Download before a map exists; no Upload or Download during a build.
// Each button's tooltip says what it does, or why it is off right now.
const TOOLBAR = {
  filtersBtn: ["Show or hide topics, resources and sources", () => state === "start" && "Filters work once there is a map"],
  uploadBtn: ["Open a map you downloaded, with its progress", () => state === "build" && "Available when the build finishes"],
  downloadBtn: ["Save this map and your progress as a file", () => {
    if (state === "start") return "Available once there is a map";
    if (state === "build") return "Available when the build finishes";
  }],
};
function renderToolbar() {
  for (const [id, [what, why]] of Object.entries(TOOLBAR)) {
    const off = why() || "";
    $(id).disabled = !!off;
    $(id).dataset.tip = off || what;
  }
}
$("seg").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  view = b.dataset.view;
  for (const x of $("seg").querySelectorAll("button")) {
    x.classList.toggle("on", x === b);
    x.setAttribute("aria-pressed", x === b);
  }
  refresh();
});

/* =========================================================================
   Settings: built once from SETTINGS, then updated in place so focus is never lost
   ========================================================================= */
const num = (key, label, def, min, max, step, unit = "") => ({ kind: "num", key, label, def, min, max, step, unit });
const range = (key, label, def, min, max, step, unit, help) => ({ kind: "range", key, label, def, min, max, step, unit, help });
const seg = (key, label, options, def, { inline = false } = {}) => ({ kind: "seg", key, label, options, def, help: "", inline });   // inline: label and choices on one line
const toggle = (key, label, help, def = false) => ({ kind: "toggle", key, label, help, def });
const MODELS = [["Flash", "flash", "Stronger; costs more"], ["Flash-Lite", "flash-lite", "The default: cheaper and faster"]];   // [name, value, tooltip]
// Scope is a preset: it sets the topic count and the per-build source budgets (1 search per topic, 2 Tavily credits per topic).
const SCOPES = { focused: 12, standard: 18, overview: 24 };   // topics per scope, as config.SCOPES
const scopeValues = (n) => ({ topics: n, youtube_searches: n, mit_learn_calls: n, arxiv_calls: n, hugging_face_calls: n, tavily_credits: 2 * n });
const scopeTip = (n) => { const v = scopeValues(n); return `${v.topics} topics, ${v.tavily_credits} Tavily credits, ${v.youtube_searches} YouTube searches`; };
const SETTINGS = [
  { group: "Appearance", note: "How Mapper looks.", rows: [
    seg("theme", "Theme", [["Dark", "onyx", "Light text on black"], ["Light", "pearl", "Dark text on white"]], "onyx"),
    range("glass", "Glass", Math.round(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--glass-user")) * 100), 0, 100, 10, "%", "How see-through panels and buttons are. 0 is solid."),   // its default is the CSS one
    toggle("celebrations", "Celebrations", "Background dots ripple when you check a video, finish a quiz, a topic or the map", true)] },
  { group: "Mode", note: "For trying the app without using quota.", rows: [
    toggle("testing", "Testing mode", "4 topics, no Tavily or YouTube searches; locks those values")] },
  { group: "Map", note: "Scope sets the topic count and the source budgets; change any of them for a custom size.", rows: [
    seg("scope", "Scope", Object.entries(SCOPES).map(([s, n]) => [`${s[0].toUpperCase()}${s.slice(1)} ${n}`, s, scopeTip(n)]), "focused"),
    num("topics", "Topics", 12, 4, 24, 1),
    num("question_rounds", "Clarifying rounds", 3, 0, 3, 1),
    num("resources", "Resources per topic", 6, 1, 6, 1),
    num("questions", "Quiz questions per topic", 5, 3, 5, 1)] },
  { group: "Sources", note: "Calls per build (0 turns a source off), and a daily YouTube limit shared across builds.", rows: [
    num("tavily_credits", "Tavily credits", 24, 0, 48, 2),
    num("youtube_searches", "YouTube searches", 12, 0, 24, 1),
    num("mit_learn_calls", "MIT Learn calls", 12, 0, 24, 1),
    num("arxiv_calls", "arXiv calls", 12, 0, 24, 1),
    num("hugging_face_calls", "Hugging Face calls", 12, 0, 24, 1),
    num("outline_searches", "Mapper outline searches", 4, 0, 4, 1),
    num("youtube_daily_stop", "Stop YouTube searches at", 90, 0, 90, 5, "a day")] },
  { group: "Agents", note: "How the build runs, and which model each agent uses (Flash-Lite by default; Flash is stronger and costs more).", rows: [
    num("researchers", "Researchers", 3, 1, 3, 1),
    num("redo_rounds", "Redo rounds", 1, 0, 2, 1),
    num("retries", "Retries", 1, 0, 1, 1),
    seg("mapper_model", "Mapper model", MODELS, "flash-lite", { inline: true }),
    seg("lead_model", "Lead model", MODELS, "flash-lite", { inline: true }),
    seg("researcher_model", "Researcher model", MODELS, "flash-lite", { inline: true }),
    seg("judge_model", "Judge model", MODELS, "flash-lite", { inline: true })] },
  { group: "Time limits", note: "Each step stops at its limit.", rows: [
    num("build_s", "Whole build", 240, 60, 240, 10, "s"),
    num("mapper_s", "Mapper reply", 60, 10, 60, 5, "s"),
    num("mapper_search_s", "Mapper reply before a map", 90, 30, 120, 5, "s"),
    num("lead_s", "Lead", 45, 10, 60, 5, "s"),
    num("researcher_s", "Each researcher", 90, 30, 90, 5, "s"),
    num("judge_s", "Judge", 60, 15, 60, 5, "s"),
    num("tool_s", "Each search", 30, 10, 30, 5, "s")] }];
const ROWS = Object.fromEntries(SETTINGS.flatMap((g) => g.rows.map((r) => [r.key, { ...r, group: g.group }])));
const defaults = () => Object.fromEntries(Object.values(ROWS).map((r) => [r.key, r.def]));
const TESTING = { topics: 4, tavily_credits: 0, youtube_searches: 0, retries: 0, redo_rounds: 0 };
let VAL = defaults(), beforeTesting = null;
// Snap to the step and keep inside the range: the server's config.fit() applies the same rule.
function clamp(k, v) {
  const r = ROWS[k];
  const snapped = Math.round((Number(v) - r.min) / r.step) * r.step + r.min;
  return Math.min(r.max, Math.max(r.min, snapped));
}
const pct = (k) => ((VAL[k] - ROWS[k].min) / (ROWS[k].max - ROWS[k].min)) * 100 + "%";
const rangeText = (r) => `${r.min} to ${r.max}${r.unit ? " " + r.unit : ""}`;
const customScope = () => Object.entries(scopeValues(SCOPES[VAL.scope])).some(([k, v]) => VAL[k] !== v);
// A running build uses the current values, so every group but Appearance is locked until it ends (said once, in each group's note).
const buildLocked = (group) => state === "build" && group !== "Appearance";
// A row's own reason it can't change: Testing mode owns it, or the system asks for less transparency (Glass).
function rowLock(r) {
  if (VAL.testing && (r.key in TESTING || r.key === "scope")) return "Set by Testing mode";
  if (r.key === "glass" && lessGlass.matches) return "Solid, because your system asks for less transparency";
  return "";
}
// A Settings row: its label and help line, then its control (a switch, choices, a slider, or a number with − and +).
function settingRow(r) {
  const k = r.key, label = esc(r.label);
  const row = (cls, control) =>
    `<div class="srow${cls}" id="row-${k}"><span class="lab">${label}<small id="h-${k}" aria-live="polite"></small></span>${control}</div>`;
  const described = `aria-label="${label}" aria-describedby="h-${k}"`;
  if (r.kind === "toggle") {
    return row("", `<button class="switch" role="switch" data-k="${k}" ${described} data-tip="${esc(r.help)}"></button>`);
  }
  if (r.kind === "seg") {
    const choices = r.options.map(([n, v, tip]) => `<button data-k="${k}" data-val="${v}" data-tip="${esc(tip)}">${esc(n)}</button>`);
    return row(r.inline ? "" : " stack", `<span class="seg${r.inline ? "" : " full"}" role="group" aria-label="${label}">${choices.join("")}</span>`);
  }
  if (r.kind === "range") {
    const slider = `<input type="range" data-k="${k}" min="${r.min}" max="${r.max}" step="${r.step}" ${described} data-tip="${esc(r.help)}">`;
    return row(" stack", `<span class="range">${slider}<span class="v" id="v-${k}"></span></span>`);
  }
  const minus = `<button data-k="${k}" data-d="-1" aria-label="Decrease ${label}" data-tip="Lower by ${r.step}">−</button>`;
  const plus = `<button data-k="${k}" data-d="1" aria-label="Increase ${label}" data-tip="Raise by ${r.step}">+</button>`;
  const field = `<input data-k="${k}" inputmode="numeric" ${described}>`;
  return row("", `<span class="num" id="n-${k}">${minus}${field}<span class="u">${r.unit}</span>${plus}</span>`);
}
function buildSettings() {
  $("settingsGrid").innerHTML = SETTINGS.map((g) => `<div class="sgroup inset" data-group="${g.group}"><h5>${g.group}</h5><p></p>${g.rows.map(settingRow).join("")}</div>`).join("");
}
// Write VAL into the controls in place, with each row's limit, lock or note, and into the Testing mode badge, and keep it
// for the next visit (one set of settings per browser; app.js's start() reads it back).
function syncSettings() {
  localStorage.setItem(STORE + "settings", JSON.stringify({ VAL, beforeTesting }));
  $("testBadge").hidden = !VAL.testing;
  const g = $("settingsGrid");
  for (const grp of SETTINGS) {
    const box = g.querySelector(`[data-group="${grp.group}"]`);
    box.classList.toggle("locked", buildLocked(grp.group));
    box.querySelector("p").textContent = buildLocked(grp.group) ? "Locked while a map builds." : grp.note;
  }
  for (const r of Object.values(ROWS)) {
    const k = r.key, v = VAL[k], h = $("h-" + k);
    const reason = rowLock(r), lock = reason || buildLocked(r.group);
    $("row-" + k).classList.toggle("locked", !!reason);
    h.classList.remove("cap");
    $("row-" + k).querySelectorAll("button, input").forEach((c) => { c.disabled = lock; });
    let text = r.help;
    if (reason) text = reason;
    else if (r.kind === "num") text = rangeText(r);
    else if (k === "scope" && customScope()) text = "Custom: topics or sources changed";
    if (h.textContent !== text) h.textContent = text;   // only real changes, so screen readers hear only those
    if (r.kind === "toggle") {
      const t = g.querySelector(`.switch[data-k="${k}"]`);
      t.classList.toggle("on", !!v);
      t.setAttribute("aria-checked", !!v);
    } else if (r.kind === "seg") {
      for (const b of g.querySelectorAll(`button[data-k="${k}"]`)) {
        const on = b.dataset.val === String(v) && !(k === "scope" && customScope());
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on);
      }
    } else if (r.kind === "range") {
      const x = g.querySelector(`input[data-k="${k}"]`);
      x.value = v;
      x.style.setProperty("--p", pct(k));
      $("v-" + k).textContent = v + r.unit;
    } else {
      const n = $("n-" + k);
      n.querySelector("input").value = v;
      if (!lock) {   // a locked row's buttons stay disabled
        n.querySelector('[data-d="-1"]').disabled = v <= r.min;
        n.querySelector('[data-d="1"]').disabled = v >= r.max;
      }
    }
  }
  $("settingsNote").textContent = state === "build" ? "A map is building, so only Appearance can change." : "Each value stays within its range; the app enforces the same limits.";
  renderActivity();   // the agents' tooltips and the build's time limit show the settings
}
function toggleSetting(k) {
  if (k !== "testing") { VAL[k] = !VAL[k]; return; }
  // Testing mode swaps in its preset and locks it; turning it off puts back only those values, so other changes made meanwhile stay.
  if (VAL.testing) Object.assign(VAL, beforeTesting);
  else {
    beforeTesting = Object.fromEntries(Object.keys(TESTING).map((x) => [x, VAL[x]]));
    Object.assign(VAL, TESTING);
  }
  VAL.testing = !VAL.testing;
}
// A setting changes, from the menu or an applied card, with what it drives: the theme and glass show at once, and a scope
// sets its topic count and source budgets.
function setSetting(k, v) {
  VAL[k] = v;
  if (k === "theme") applyTheme();
  if (k === "glass") applyGlass();
  if (k === "scope") Object.assign(VAL, scopeValues(SCOPES[v]));
}
$("settingsGrid").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-k]");
  if (!b) return;
  const k = b.dataset.k, r = ROWS[k];
  if (r.kind === "toggle") toggleSetting(k);
  else if (r.kind === "seg") setSetting(k, r.options.find(([, v]) => String(v) === b.dataset.val)[1]);
  else VAL[k] = clamp(k, VAL[k] + b.dataset.d * r.step);   // a number's minus or plus
  syncSettings();
});
$("settingsGrid").addEventListener("change", (e) => {
  if (!e.target.matches(".num input")) return;
  const k = e.target.dataset.k, r = ROWS[k], n = $("n-" + k), h = $("h-" + k);
  const text = e.target.value.trim(), typed = Number(text);
  const valid = text !== "" && isFinite(typed);
  if (valid) VAL[k] = clamp(k, typed);
  syncSettings();
  if (valid && VAL[k] === typed) return;
  // Say what became of the typed value, and flash the field (reading offsetWidth restarts its animation)
  n.classList.remove("capped");
  void n.offsetWidth;
  n.classList.add("capped");
  h.classList.add("cap");
  if (!valid) h.textContent = "Enter a number";
  else if (typed > r.max) h.textContent = `Capped at ${r.max}`;
  else if (typed < r.min) h.textContent = `At least ${r.min}`;
  else h.textContent = `Rounded to ${VAL[k]}`;
});
$("settingsGrid").addEventListener("input", (e) => {   // the slider updates live while you drag
  if (!e.target.matches(".range input")) return;
  const k = e.target.dataset.k;
  setSetting(k, clamp(k, e.target.value));
  syncSettings();
});
// Every value you can change now back to its default, leaving Testing mode first so its values unlock (Settings' Reset to
// defaults, and the New chat dialog's Reset settings).
function resetToDefaults() {
  if (VAL.testing && !buildLocked("Mode")) toggleSetting("testing");
  const d = defaults();
  for (const r of Object.values(ROWS)) if (!rowLock(r) && !buildLocked(r.group)) VAL[r.key] = d[r.key];
  applyTheme();
  applyGlass();
  syncSettings();
}
$("resetSettings").onclick = resetToDefaults;
$("doneSettings").onclick = () => toggleDrop(null);   // changes apply as you make them
lessGlass.addEventListener("change", syncSettings);
// Dark (Onyx) by default; Settings > Appearance switches to Light (Pearl) and sets the glass.
function applyTheme() { document.documentElement.dataset.theme = VAL.theme; dots.theme(); }
function applyGlass() { document.documentElement.style.setProperty("--glass-user", VAL.glass / 100); }

/* =========================================================================
   Filters and dropdowns
   ========================================================================= */
// Filters use the Settings layout: groups of chips with counts, then a footer with what is showing and a way back.
function renderFilters() {
  const drop = $("filtersDrop"), key = focusKey(drop), count = (st) => plan.nodes.filter((_, i) => shownState(i) === st).length;
  // Researching and Flagged exist only during a build (or while one is still switched off, so it can be switched back on).
  const statuses = Object.entries(LABEL).filter(([st]) => STATUSES.includes(st) || state === "build" || filtered.has(st));
  const groups = [
    { group: "Topics", note: "Dimmed on the graph, hidden in the table.", chips: statuses.map(([st, label]) => [st, label, count(st)]), what: (l) => `topics that are ${l.toLowerCase()}` },
    { group: "Resources", note: "What a topic's details list.", chips: Object.entries(TYPES), what: (l) => `${l.toLowerCase()} in a topic's details` },
    { group: "Sources", note: "Where those resources come from.", chips: plan.sources.filter((s) => !s.hidden).map((s) => [s.source_id, s.name]), what: (l) => `resources from ${l}` }];
  drop.innerHTML = `<div class="sgrid">${groups.map((g) => `<div class="sgroup inset"><h5>${g.group}</h5><p>${g.note}</p><div class="chips">${g.chips.map(([v, label, n]) =>
    `<button class="chip${filtered.has(v) ? " off" : ""}" data-f="${v}" data-key="f:${v}" aria-pressed="${!filtered.has(v)}" data-tip="${filtered.has(v) ? "Show" : "Hide"} ${esc(g.what(label))}">${esc(label)}${n === undefined ? "" : `<span class="meta">${n}</span>`}</button>`).join("")}</div></div>`).join("")}</div>
    <div class="dfoot solid"><span>Showing ${plan.nodes.filter((_, i) => shownTopic(i)).length} of ${plan.nodes.length} topics</span><button class="btn" id="clearFilters" data-tip="Turn every filter back on"${filtered.size ? "" : " disabled"}>Show everything</button></div>`;
  $("filterCount").hidden = !filtered.size;
  $("filterCount").textContent = filtered.size;
  $("filterCount").setAttribute("aria-label", `${filtered.size} filters off`);
  refocus(drop, key, "#clearFilters");
}
$("filtersDrop").addEventListener("click", (e) => {
  const chip = e.target.closest("[data-f]");
  if (chip && filtered.has(chip.dataset.f)) filtered.delete(chip.dataset.f);
  else if (chip) filtered.add(chip.dataset.f);
  else if (e.target.closest("#clearFilters")) filtered.clear();
  else return;
  renderFilters();
  refresh();
});
const DROPS = [["filtersDrop", "filtersBtn", renderFilters], ["settingsDrop", "settingsBtn"], ["examplesDrop", "examplesBtn"]];
// Open one dropdown (or none), filling it fresh, then place it under its button within the toolbar's edges.
// Opened from the keyboard, focus moves into it; closing one returns focus to its button.
function toggleDrop(id, fromKeys = false) {
  const bar = document.querySelector(".toolbar"), cs = getComputedStyle(bar), lo = parseFloat(cs.paddingLeft), hi = bar.clientWidth - parseFloat(cs.paddingRight);
  for (const [d, b, fill] of DROPS) {
    const drop = $(d), btn = $(b), open = d === id && !drop.classList.contains("open");
    if (!open && drop.contains(document.activeElement)) btn.focus();
    if (open) fill?.();
    drop.classList.toggle("open", open);
    btn.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    if (!open) continue;
    drop.style.left = Math.max(lo, Math.min(btn.offsetLeft, hi - drop.offsetWidth)) + "px";
    if (fromKeys) drop.querySelector("button:not(:disabled), input:not(:disabled)")?.focus();
  }
}
DROPS.forEach(([d, b]) => { $(b).onclick = (e) => toggleDrop(d, e.detail === 0); });   // detail 0: pressed with Enter or Space

/* =========================================================================
   Columns: collapse to rails, resize with the gutters, fill the window
   ========================================================================= */
const cols = document.querySelector(".cols");
const collapsed = (k) => cols.classList.contains("no-" + k);
const auto = { act: false, chat: false };   // columns that autoFit collapsed; only those reopen by themselves
function setPanel(k, open) {
  cols.classList.toggle("no-" + k, !open);
  renderRails();
  if (open) clampCols();
}
// What a collapsed rail tells you: a pending change in the chat; a running, finished or idle build (its meter shows research progress).
function renderRails() {
  const cardWaiting = cards.some((c) => !c.used);
  $("chatInd").className = "dot" + (cardWaiting ? " new" : "");
  const chatRail = $("chatCol").querySelector(".rail");
  chatRail.dataset.tip = cardWaiting ? "Open chat. A card is waiting for you" : "Open chat";
  chatRail.setAttribute("aria-label", chatRail.dataset.tip);
  $("actInd").className = "dot" + (state === "build" ? " live" : state === "map" ? " ok" : "");
  $("actMeter").className = "meter vert" + (state === "build" ? " live" : "");
  $("actBar").style.setProperty("--p", (plan ? (readyCount() / plan.nodes.length) * 100 : 0) + "%");
  document.querySelectorAll(".gutter").forEach((g) => { g.tabIndex = collapsed(g.dataset.panel) ? -1 : 0; });
}
// The rail opens its column and the collapse button closes it; focus moves to the other one.
for (const b of document.querySelectorAll(".rail, .collapse")) {
  b.onclick = () => {
    const k = b.dataset.panel, open = b.classList.contains("rail");
    setPanel(k, open);
    auto[k] = false;
    $(k + "Col").querySelector(open ? ".collapse" : ".rail").focus();
  };
}
// Width limits live in CSS (--chat-min, --chat-max, ...); the map always keeps at least --map-min.
const COLW = { chat: { v: "--chat-w", min: "--chat-min", max: "--chat-max", dir: 1 }, act: { v: "--act-w", min: "--act-min", max: "--act-max", dir: -1 } };
function setColWidth(k, w) {
  const c = COLW[k], room = $(k + "Col").offsetWidth + $("centerCol").offsetWidth - css("--map-min");
  const v = Math.round(Math.max(css(c.min), Math.min(css(c.max), room, w)));
  cols.style.setProperty(c.v, v + "px"); document.querySelector(`.gutter[data-panel="${k}"]`).setAttribute("aria-valuenow", v);
}
// Keep any width the user set within its limits (after the window shrinks or a column reopens).
const clampCols = () => Object.entries(COLW).forEach(([k, c]) => { const v = parseFloat(cols.style.getPropertyValue(c.v)); if (v && !collapsed(k)) setColWidth(k, v); });
document.querySelectorAll(".gutter").forEach((g) => {
  const k = g.dataset.panel, c = COLW[k], col = $(k + "Col"), tellWidth = () => g.setAttribute("aria-valuenow", col.offsetWidth);
  g.setAttribute("aria-valuemin", css(c.min)); g.setAttribute("aria-valuemax", css(c.max)); tellWidth();
  g.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const w0 = col.offsetWidth; cols.classList.add("resizing"); g.classList.add("dragging");
    drag(g, e, (dx) => setColWidth(k, w0 + c.dir * dx), () => { cols.classList.remove("resizing"); g.classList.remove("dragging"); });
  });
  g.addEventListener("dblclick", () => { cols.style.removeProperty(c.v); tellWidth(); });
  g.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault(); setColWidth(k, col.offsetWidth + c.dir * (e.key === "ArrowRight" ? 1 : -1) * css("--s4"));
  });
});
// Collapse a side column when the layout moves it off the map's row (the container queries decide where; JS just looks), and reopen it when it fits again.
// On the Start view the chat stays open: that is where you type a subject.
function autoFit() {
  const top = $("centerCol").offsetTop;
  for (const k of ["act", "chat"]) {
    const fits = $(k + "Col").offsetTop === top;
    if (!fits && !collapsed(k) && !(k === "chat" && state === "start")) { setPanel(k, false); auto[k] = true; }
    else if (fits && auto[k]) { setPanel(k, true); auto[k] = false; }
  }
}
// The columns fill the window below wherever the header ends (the dropdowns use the same line for their height).
function measureCols() { document.documentElement.style.setProperty("--cols-top", cols.getBoundingClientRect().top + scrollY + "px"); }
// The map keeps the pane the user placed inside it whenever it changes size (window, gutters, rails); the graph keeps its zoom.
new ResizeObserver(drawPane).observe($("center"));
const headerWatch = new ResizeObserver(() => measureCols()); [$("sub"), document.querySelector(".toolbar")].forEach((el) => headerWatch.observe(el));
addEventListener("resize", () => { dots.size(); autoFit(); clampCols(); measureCols(); });

/* =========================================================================
   Tooltip (hover or keyboard focus; Escape dismisses), logo, Escape and outside clicks
   ========================================================================= */
const tooltip = $("tip");
let tipTimer = 0;
let tipFor = null;   // the element the tooltip is for
let keyNav = false;   // the last key moved focus
// Focus shows a tooltip only when you moved it (Tab or an arrow key), not when the page moves it (opening a menu, closing a topic),
// so one Escape still closes what you just opened.
document.addEventListener("keydown", (e) => { keyNav = e.key === "Tab" || e.key.startsWith("Arrow"); }, true);
function hideTip() {
  clearTimeout(tipTimer);
  tooltip.classList.remove("show");
  tipFor = null;
}
function showTip(t, e) {
  if (!t.isConnected) return;   // the target was re-rendered away
  tooltip.textContent = t.dataset.tip;
  tipFor = t;
  if (tooltip.matches(":popover-open")) tooltip.hidePopover();
  tooltip.showPopover();   // (again) on top of the top layer, so above a modal dialog that opened since
  const r = t.getBoundingClientRect();
  const edge = css("--s2");
  const atPointer = r.height > 3 * css("--ctl-h") && e.clientX !== undefined;   // tall targets (gutters, collapsed rails) on hover: next to the pointer; a focus event has no coordinates
  const x = atPointer ? e.clientX + 2 * edge : r.left;
  const below = atPointer ? e.clientY + 2 * edge : r.bottom + edge;
  const above = (atPointer ? e.clientY : r.top) - tooltip.offsetHeight - edge;
  const y = below + tooltip.offsetHeight + edge <= innerHeight ? below : above;   // flip above when there is no room below
  tooltip.style.left = Math.max(edge, Math.min(x, innerWidth - tooltip.offsetWidth - edge)) + "px";
  tooltip.style.top = Math.max(edge, y) + "px";
  tooltip.classList.add("show");
}
const onTip = (e) => {
  const t = e.target.closest("[data-tip]");
  if (t && t === tipFor) return;   // still on the same target (for example from a node's box to its label)
  hideTip();
  if (!t || dragging || (e.type === "focusin" && !(keyNav && t.matches(":focus-visible")))) return;
  tipTimer = setTimeout(() => showTip(t, e), e.type === "focusin" ? 0 : ms("--tip-delay"));
};
document.addEventListener("mouseover", onTip);
document.addEventListener("focusin", onTip);
document.addEventListener("focusout", hideTip);
document.addEventListener("pointerdown", hideTip);
addEventListener("scroll", hideTip, true);
// The logo: a small map, a topic at the top with branches below, and dots flowing down its links like progress through a map.
// Still when reduced motion is on.
const LOGO = {
  nodes: [[20, 5, 3.6, "--accent"], [10, 17, 3.2, "--done"], [30, 17, 3.2, "--prog"], [5, 30, 2.8, "--res"], [16, 30, 2.8, "--done"], [30, 30, 2.8, "--muted"]],
  links: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]],
  flows: [[0, 1, 3], [0, 1, 4], [0, 2, 5]], perFlow: 2, period: 2400 };
const logoEl = $("logoGraph");
logoEl.innerHTML = `<g stroke="var(--wire)" stroke-width="1.3" stroke-linecap="round">${LOGO.links.map(() => "<line/>").join("")}</g>` +
  LOGO.flows.flatMap(() => Array(LOGO.perFlow).fill(`<circle class="flow" r="1.4" fill="var(--accent)"/>`)).join("") +
  LOGO.nodes.map(([, , r, c]) => `<circle class="node-dot" r="${r}" fill="var(${c})"/>`).join("");
function drawLogo(t = 0) {
  const still = motion.matches;
  const points = LOGO.nodes.map(([x, y], i) => still ? [x, y] : [x + Math.sin(t / 900 + i * 1.7), y + Math.cos(t / 1100 + i * 2.3) * 0.8]);
  logoEl.querySelectorAll(".node-dot").forEach((c, i) => {
    c.setAttribute("cx", points[i][0]);
    c.setAttribute("cy", points[i][1]);
  });
  logoEl.querySelectorAll("line").forEach((l, i) => {
    const [a, b] = LOGO.links[i];
    l.setAttribute("x1", points[a][0]);
    l.setAttribute("y1", points[a][1]);
    l.setAttribute("x2", points[b][0]);
    l.setAttribute("y2", points[b][1]);
  });
  // Each flow carries dots from the top topic down two links; they fade in and out at the ends.
  logoEl.querySelectorAll(".flow").forEach((c, k) => {
    const flow = Math.floor(k / LOGO.perFlow);
    const path = LOGO.flows[flow];
    const phase = (t / LOGO.period + (k % LOGO.perFlow) / LOGO.perFlow + flow * 0.17) % 1;   // 0.17 staggers the flows so dots on a shared link don't sit on top of each other
    const leg = phase < 0.5 ? 0 : 1;   // its first link or its second
    const along = (phase - leg * 0.5) * 2;   // how far along that link
    const from = points[path[leg]];
    const to = points[path[leg + 1]];
    c.setAttribute("cx", from[0] + (to[0] - from[0]) * along);
    c.setAttribute("cy", from[1] + (to[1] - from[1]) * along);
    c.setAttribute("opacity", still ? 0 : Math.sin(Math.PI * phase));
  });
  if (!still) requestAnimationFrame(drawLogo);
}
motion.addEventListener("change", () => drawLogo(performance.now()));   // restarts when reduced motion is turned off
document.addEventListener("keydown", (e) => {   // Escape closes the topmost layer: tooltip, quiz, dropdown, then the topic
  if (e.key !== "Escape") return;
  if (tooltip.classList.contains("show")) { e.preventDefault(); hideTip(); return; }   // (and keep the quiz open)
  if (closeQuiz) { closeQuiz(); return; }
  if (document.querySelector(".drop.open")) { toggleDrop(null); return; }
  if (sel !== null) closePane();
});
document.addEventListener("pointerdown", (e) => {   // a click outside an open dropdown closes it
  if (!e.target.closest(".drop, .toggle") && document.querySelector(".drop.open")) toggleDrop(null);
});
