// ui.js - views and interactions
"use strict";
let VIEW = "home";
let ctx = null;        // current card context
let diagIdx = 0, diagRight = {};
let masteryItems = null, masterySk = null, masteryScore = 0, masteryIdx = 0;
let hintIdx = 0, wrongCount = 0, answered = false, retestPending = null;

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-v]");
  if (b) { VIEW = b.dataset.v; render(); }
});
window.addEventListener("load", () => { Snd.init(); render(); });

function renderUpdateBanner() {
  const n = $("#update"); if (n) n.style.display = "block";
}

function header(title, sub) {
  const w = el("div");
  w.appendChild(el("h1", null, title));
  if (sub) w.appendChild(el("div", "dim", sub));
  return w;
}

// ---------- HOME ----------
function renderHome() {
  const root = $("#app"); root.innerHTML = "";
  if (S.update) {
    const b = el("div", "card", "A content update from Fo is ready.");
    const btn = el("button", "btn warn", "Load update");
    btn.onclick = applyUpdate; b.appendChild(btn);
    b.style.display = "none"; b.id = "update"; root.appendChild(b);
  }
  if (!S.diag) {
    root.appendChild(header("Music Theory Coach", "Socratic + adaptive + spaced repetition. Sa = C throughout."));
    const c = el("div", "card", "First, a quick placement: 6 questions, one at a time, so you start at your level instead of lesson one.");
    const b = el("button", "btn", "Start placement");
    b.onclick = () => { VIEW = "diag"; diagIdx = 0; diagRight = {}; render(); };
    c.appendChild(b); root.appendChild(c);
    return;
  }
  const p = plan();
  const sk = nextSkill();
  root.appendChild(header("Today", new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })));
  const stat = el("div", "card");
  stat.appendChild(el("div", "big", p.reviews ? p.reviews + " due for review" : "Nothing due for review"));
  stat.appendChild(el("div", "dim", S.newToday + "/14 new cards today"));
  root.appendChild(stat);
  if (p.reviews || (sk && S.newToday < 14)) {
    const b = el("button", "btn", p.reviews ? "Start with reviews (" + p.reviews + ")" : "Continue: " + (sk ? sk.name : ""));
    b.onclick = () => { VIEW = "card"; startCard(); };
    root.appendChild(b);
  } else {
    const c = el("div", "card");
    c.appendChild(el("div", null, sk ? "New cards are done for today. Reviews tomorrow keep it fresh." : "Every topic is at level 4+. You are keeping it: reviews will keep firing."));
    root.appendChild(c);
  }
  const cur = el("div", "card");
  cur.appendChild(el("h2", null, "Next up"));
  cur.appendChild(el("div", null, sk ? sk.name : "All topics mastered"));
  cur.appendChild(el("div", "dim", sk ? sk.intro : ""));
  root.appendChild(cur);
  const unsent = S.log.length - S.synced;
  if (unsent >= 10) {
    const sc = el("div", "card");
    sc.appendChild(el("div", null, "Progress file ready for Fo (" + unsent + " new events)"));
    const sb = el("button", "btn sm", "Send to Fo");
    sb.onclick = shareProgress; sc.appendChild(sb); root.appendChild(sc);
  }
  const ear = el("div", "card");
  ear.appendChild(el("h2", null, "Ear gym (anytime)"));
  const eb = el("button", "btn ghost", "Random interval listen");
  eb.onclick = () => { const g = GENS.intervalEar(); Snd.seq(g.audio2, 0.75); };
  const eb2 = el("button", "btn ghost", "Random scale-degree listen");
  eb2.onclick = () => { const g = GENS.degreeEar(); Snd.seq(g.audio2, 0.75); };
  ear.appendChild(eb); ear.appendChild(eb2);
  ear.appendChild(el("div", "dim", "Free listening practice. Graded versions come inside reviews."));
  root.appendChild(ear);
}

// ---------- PROGRESS MAP ----------
function renderMap() {
  const root = $("#app"); root.innerHTML = "";
  root.appendChild(header("Progress", "Levels are earned, not given. Reviews can drop a level."));
  const tot = SUBSKILLS.reduce((a, s) => a + lvl(s.id), 0);
  const pct = Math.round(100 * tot / (SUBSKILLS.length * 4));
  root.appendChild(el("div", "card", `Overall mastery (to level 4 in all): <b>${pct}%</b>`));
  SUBSKILLS.forEach(s => {
    const l = lvl(s.id), un = unlocked(s.id);
    const row = el("div", "skill" + (un ? "" : " locked"));
    const nm = el("div", "nm", (un ? "" : "\uD83D\uDD12 ") + s.name + (l >= 4 ? " \u2713" : ""));
    const bar = el("div", "bar"); const fill = el("i"); fill.style.width = (l / 5 * 100) + "%"; bar.appendChild(fill);
    const lv = el("div", "lv", LVLNAME[l]);
    row.appendChild(nm); row.appendChild(bar); row.appendChild(lv);
    row.style.borderBottom = "1px solid var(--line)";
    root.appendChild(row);
  });
  root.appendChild(el("div", "dim", "Locked topics open when the previous one reaches level 3 (can do with help). Level 5 = can teach it, earned through spaced reviews."));
}

// ---------- SETTINGS ----------
function renderSettings() {
  const root = $("#app"); root.innerHTML = "";
  root.appendChild(header("Settings"));
  const c1 = el("div", "card");
  const t1 = el("button", "btn ghost", "Sargam mapping: " + (S.sargam ? "ON (Sa = C)" : "OFF"));
  t1.onclick = () => { S.sargam = !S.sargam; save(); render(); };
  c1.appendChild(t1);
  const t2 = el("button", "btn ghost", "Test sound");
  t2.onclick = () => Snd.seq(["C4", "E4", "G4", "C5"], 0.5);
  c1.appendChild(t2);
  root.appendChild(c1);
  const c2 = el("div", "card");
  const sp = el("button", "btn", "Send progress file to Fo");
  sp.onclick = shareProgress; c2.appendChild(sp);
  const cu = el("button", "btn ghost", "Check for content updates");
  cu.onclick = () => { S.update = null; save(); checkUpdate(); setTimeout(() => alert(S.update ? "Update found - load it from Home." : "No update right now."), 1200); };
  c2.appendChild(cu);
  root.appendChild(c2);
  const c3 = el("div", "card");
  const rs = el("button", "btn bad", "Reset everything");
  rs.onclick = () => { if (confirm("Erase all progress?")) { localStorage.removeItem(KEY); location.reload(); } };
  c3.appendChild(rs);
  root.appendChild(c3);
  root.appendChild(el("div", "dim", "v" + CONTENT_VERSION + " - progress lives on this device; the progress file you send Fo is the backup."));
}

// ---------- DIAGNOSTIC ----------
function renderDiag() {
  const root = $("#app"); root.innerHTML = "";
  if (diagIdx >= DIAG.length) {
    Object.keys(diagRight).forEach(sk => { S.levels[sk] = diagRight[sk] ? 2 : 1; });
    S.diag = 1; logEv("diag", { detail: Object.assign({}, diagRight) }); save();
    VIEW = "home"; render(); return;
  }
  const q = DIAG[diagIdx];
  root.appendChild(header("Placement " + (diagIdx + 1) + "/6", "Answer honestly - wrong guesses put you at the right starting point."));
  askQuestion(root, q, { sk: q.skill, id: q.id, diag: true, opts: q.opts, ans: q.ans, prompt: q.prompt,
    after: (okr) => { diagRight[q.skill] = (diagRight[q.skill] || 0) + (okr ? 1 : 0); diagIdx++; render(); } });
}

// ---------- CARD RENDERING ----------
function startCard() {
  hintIdx = 0; wrongCount = 0; answered = false; retestPending = null;
  ctx = currentQueue();
  render();
}
function renderCard() {
  const root = $("#app"); root.innerHTML = "";
  t0();
  if (ctx.mode === "review") return renderReview(root);
  if (ctx.mode === "mastery") return renderMastery(root);
  const sk = (ctx.sk && ctx.sk.id) ? ctx.sk : byId[ctx.sk];
  const c = sk.cards[ctx.idx];
  root.appendChild(header(sk.name, "Lesson " + (ctx.idx + 1) + "/" + sk.cards.length + " - " + sk.intro));
  if (c.t === "c") {
    const card = el("div", "card");
    card.appendChild(el("div", null, c.txt));
    const nb = el("button", "btn ghost", "Got it");
    nb.onclick = () => {
      S.seen[sk.id + ":" + c.id] = 1; save();
      logEv("read", { sk: sk.id, id: c.id, ms: tEnd() });
      ctx.idx++; ctx = { mode: "lesson", sk: sk.id, idx: ctx.idx }; startCard();
    };
    card.appendChild(nb); root.appendChild(card);
    return;
  }
  if (c.t === "q") return askQuestion(root, c, { sk: sk.id, id: c.id, lesson: true });
  if (c.t === "d") return renderDrill(root, sk, c, 0);
}

// ask any question object; cfg controls behaviour
function askQuestion(root, q, cfg) {
  const card = el("div", "card");
  card.appendChild(el("div", null, q.prompt));
  if (cfg.aplay || q.aplay) {
    const pb = el("button", "play", "\u25B6 Hear it");
    pb.onclick = () => Snd.seq(q.aplay || cfg.aplay, 0.6);
    card.appendChild(pb);
  }
  if (q.ear) {
    const pb = el("button", "play", "\u25B6 Play the notes");
    pb.onclick = () => Snd.seq(q.audio2, 0.75);
    const pb2 = el("button", "play", "\u21BB Replay");
    pb2.onclick = () => Snd.seq(q.audio2, 0.75);
    card.appendChild(pb); card.appendChild(pb2);
  }
  if (S.sargam && q.sargam) card.appendChild(el("div", "dim", "Sargam: " + (SARGAM[q.sargam] || q.sargam)));
  answered = false;
  const check = (val) => {
    if (answered) return; answered = true;
    const good = ok(val, q.ans);
    logEv("a", { sk: cfg.sk, id: cfg.id, ok: good, ms: tEnd(), h: hintIdx, first: wrongCount === 0 });
    showFeedback(card, good, q.why, q.ans);
    cfg.after ? cfg.after(good) : finishCard(good);
  };
  if (q.opts) {
    shuffle(q.opts).forEach(o => {
      const b = el("button", "opt", o);
      b.onclick = () => { if (answered) return; check(o); b.className = "opt " + (ok(o, q.ans) ? "right" : "wrong"); };
      card.appendChild(b);
    });
  } else if (q.kb) {
    const kb = el("div", "kb");
    ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"].forEach(n => {
      const b = el("button", n.length > 1 ? "blk" : "", n);
      b.onclick = () => { Snd.play(n, 0.7); check(n[0]); };
      kb.appendChild(b);
    });
    card.appendChild(kb);
  } else {
    const inp = el("input"); inp.type = "text"; inp.autocapitalize = "characters"; inp.autocorrect = "off";
    card.appendChild(inp);
    const go = () => check(inp.value);
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
    const gb = el("button", "btn", "Check");
    gb.onclick = go; card.appendChild(gb);
    setTimeout(() => inp.focus(), 100);
  }
  // hint ladder
  if (q.hints && q.hints.length || q.hint) {
    const hints = q.hints || [q.hint];
    const hb = el("button", "btn ghost sm", "Hint");
    const hz = el("div", "hint");
    hb.onclick = () => { if (hintIdx < hints.length) { hz.textContent = hints[hintIdx++]; logEv("hint", { sk: cfg.sk, id: cfg.id, h: hintIdx }); } };
    card.appendChild(hb); card.appendChild(hz);
  }
  const tell = el("button", "btn ghost sm", "Just tell me");
  tell.onclick = () => { if (answered) return; answered = true;
    logEv("a", { sk: cfg.sk, id: cfg.id, ok: false, ms: tEnd(), told: true });
    showFeedback(card, false, q.why, q.ans);
    cfg.after ? cfg.after(false) : finishCard(false);
  };
  card.appendChild(tell);
  root.appendChild(card);
}

function showFeedback(card, good, why, ans) {
  const f = el("div", "fb " + (good ? "good" : "bad"),
    good ? "Correct." : "Not quite - it was " + String(ans).replace(/,/g, " / ") + ".");
  if (why) f.appendChild(el("div", "why", why));
  card.appendChild(f);
}

function finishCard(good) {
  const sk = (ctx.sk && ctx.sk.id) ? ctx.sk : byId[ctx.sk];
  const c = sk.cards[ctx.idx];
  if (!good) {
    wrongCount++;
    if (wrongCount === 1) {
      // socratic re-ask: narrow follow-up instead of moving on
      const root = $("#app");
      const extra = el("div", "card");
      extra.appendChild(el("div", "dim", "One more angle before we move on:"));
      const g = (c.gen && GENS[c.gen]) ? c.gen : (sk.id === "notes" ? "noteName" : sk.id === "steps" ? "step" : sk.id === "major" ? "majorScale" : sk.id === "keys" ? "keySig" : sk.id === "intervals" ? "interval" : sk.id === "minor" ? "relative" : sk.id === "triads" ? "triad" : "rhythm");
      const item = GENS[g]();
      item.why = "That is the same idea from a fresh example.";
      askQuestion(extra, item, { sk: sk.id, id: c.id + "-retest", after: () => { startCard(); } });
      root.appendChild(extra);
      return;
    }
  }
  // first-time: mark seen + schedule SRS
  if (!S.seen[sk.id + ":" + c.id]) {
    S.seen[sk.id + ":" + c.id] = 1;
    S.newToday++;
    addSrs(sk.id + ":" + c.id, "q");
    save();
  }
  if (c.t === "d") return; // handled in drill loop
  ctx.idx++; startCard();
}

function renderDrill(root, sk, c, i) {
  if (i >= c.n) { logEv("drilldone", { sk: sk.id, id: c.id }); ctx.idx++; startCard(); return; }
  const item = GENS[c.gen]();
  root.appendChild(header(sk.name, c.txt + " (" + (i + 1) + "/" + c.n + ")"));
  askQuestion(root, item, { sk: sk.id, id: c.id + "#" + i, after: () => renderDrill($("#app"), sk, c, i + 1) });
}

// ---------- REVIEWS ----------
function renderReview(root) {
  const k = ctx.k;
  const [skid, cid] = k.split(":");
  const sk = byId[skid];
  const card = sk.cards.find(c => c.id === cid);
  root.appendChild(header("Review", sk.name + " - keep it honest: recall before you peek."));
  if (card) {
    askQuestion(root, card, { sk: skid, id: cid, review: true, after: (good) => reviewGraded(k, good) });
  } else {
    // drill-keyed review: fresh generated item
    const gen = cid.replace(/^d#/, "");
    const item = GENS[gen]();
    askQuestion(root, item, { sk: skid, id: cid, review: true, after: (good) => reviewGraded(k, good) });
  }
}
function reviewGraded(k, good) {
  const root = $("#app");
  if (!good) srsFail(k);
  const g = good ? 2 : 0;
  grade(k, g);
  logEv("r", { k, ok: good });
  // level 5 check: all keys of the skill with reps >= 3 and level 4
  const skid = k.split(":")[0];
  if (lvl(skid) === 4) {
    const keys = Object.keys(S.srs).filter(x => x.startsWith(skid + ":"));
    if (keys.length && keys.every(x => S.srs[x].reps >= 3)) { S.levels[skid] = 5; logEv("lvl5", { sk: skid }); }
  }
  save();
  VIEW = "home"; render();
}

// ---------- MASTERY CHECK ----------
function renderMastery(root) {
  if (!masteryItems || masterySk !== ctx.sk) { masteryItems = masteryCheck(byId[ctx.sk]); masterySk = ctx.sk; masteryScore = 0; masteryIdx = 0; }
  const sk = byId[ctx.sk];
  root.appendChild(header("Mastery check", sk.name + " - prove it without the lesson in front of you (" + (masteryIdx + 1) + "/3)"));
  const item = masteryItems[masteryIdx];
  askQuestion(root, item, { sk: sk.id, id: "mastery#" + masteryIdx, after: (good) => {
    if (good) masteryScore++;
    masteryIdx++;
    if (masteryIdx < 3) { ctx = { mode: "mastery", sk: ctx.sk }; render(); }
    else {
      const pass = masteryScore >= 2;
      S.levels[ctx.sk] = pass ? 4 : 3;
      logEv("mastery", { sk: ctx.sk, pass, score: masteryScore });
      // schedule drill reviews for this skill
      const sk2 = byId[ctx.sk];
      const gens = sk2.cards.filter(c => c.t === "d").map(c => c.gen);
      (gens.length ? gens : ["step"]).forEach(g => addSrs(sk2.id + ":d#" + g, "drill"));
      save();
      masteryItems = null;
      const root2 = $("#app"); root2.innerHTML = "";
      const c = el("div", "card");
      c.appendChild(el("div", "big", pass ? "Level 4: independent" : "Close - level 3 for now"));
      c.appendChild(el("div", null, pass ? sk.name + " is mastered. Next topic is unlocked. Spaced reviews start tomorrow and can raise you to level 5 (can teach it)." : "Two of three next time unlocks the next topic. The check will come back around."));
      const b = el("button", "btn", "Home");
      b.onclick = () => { VIEW = "home"; render(); };
      c.appendChild(b); root2.appendChild(c);
    }
  }});
}

// ---------- DONE ----------
function renderDone() {
  const root = $("#app"); root.innerHTML = "";
  root.appendChild(header("All clear"));
  root.appendChild(el("div", "card", "Reviews are done and today's new cards are in. Come back tomorrow - the schedule will have the right cards waiting."));
}

// ---------- router ----------
function render() {
  $("#app").innerHTML = "";
  document.querySelectorAll("#nav button").forEach(b => b.className = b.dataset.v === VIEW ? "on" : "");
  if (VIEW === "home") renderHome();
  else if (VIEW === "map") renderMap();
  else if (VIEW === "settings") renderSettings();
  else if (VIEW === "diag") renderDiag();
  else if (VIEW === "card") { if (!ctx) startCard(); renderCard(); }
  else if (VIEW === "done") renderDone();
}
