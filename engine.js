// engine.js - socratic adaptive engine: levels, SRS, audio, drills, logging
"use strict";

// ---------- utils ----------
const $ = (s, r=document) => r.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);
const now = () => Date.now();
const DAY = 86400000;

const NOTES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
const NAT = ["C","D","E","F","G","A","B"];

function norm(s) {
  s = String(s || "").toUpperCase().replace(/\s+/g, "");
  s = s.replace(/SHARP/g, "#").replace(/FLAT/g, "B");
  s = s.replace(/(RDS?|THS?|STS?|NDS?)$/g, "");
  s = s.replace(/TRITONE/g, "D5").replace(/DIMINISHED/g, "DIM").replace(/AUGMENTED/g, "AUG")
       .replace(/PERFECT/g, "P").replace(/MAJOR/g, "M").replace(/MINOR/g, "m");
  return s;
}
function ok(user, accepted) { const u = norm(user); return accepted.some(a => norm(a) === u); }

// ---------- audio (WebAudio synth, no libs) ----------
const Snd = {
  ctx: null,
  init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); },
  nameToMidi(n) {
    const m = String(n).trim().toUpperCase().replace(/\s/g, "").match(/^([A-G])([#B]?)(\d)?$/);
    if (!m) return null;
    const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    let pc = SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "B" ? -1 : 0);
    if (pc < 0) pc = 11; if (pc > 11) pc = 0;
    const oct = m[3] ? +m[3] : 4;
    return 12 * (oct + 1) + pc;
  },
  freq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); },
  play(n, dur = 1.1, when = 0) {
    this.init(); if (!this.ctx) return;
    const midi = typeof n === "number" ? n : this.nameToMidi(n);
    if (midi == null) return;
    const t0 = this.ctx.currentTime + when, f = this.freq(midi);
    const g = this.ctx.createGain(), lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 3200;
    g.connect(lp); lp.connect(this.ctx.destination);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.5, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    [[1, "triangle", 0.6], [2, "sine", 0.18], [3.01, "sine", 0.07]].forEach(([mul, type, vol]) => {
      const o = this.ctx.createOscillator(), og = this.ctx.createGain();
      o.type = type; o.frequency.value = f * mul; og.gain.value = vol;
      o.connect(og); og.connect(g); o.start(t0); o.stop(t0 + dur + 0.05);
    });
  },
  seq(names, gap = 0.75) { names.forEach((n, i) => this.play(n, 1.0, i * gap)); }
};

// ---------- persistent state ----------
const KEY = "mtc_state_v1";
let S = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v === 1) return s;
  } catch (e) {}
  return { v: 1, levels: {}, seen: {}, srs: {}, log: [], diag: 0, sargam: true,
           newToday: 0, day: "", synced: 0, update: null };
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

function logEv(e, extra) {
  S.log.push(Object.assign({ t: new Date().toISOString(), e }, extra || {}));
  if (S.log.length > 800) S.log = S.log.slice(-600);
  save();
}
function todayKey() { return new Date().toISOString().slice(0, 10); }
function newDay() { if (S.day !== todayKey()) { S.day = todayKey(); S.newToday = 0; save(); } }

// ---------- logging helpers ----------
let cardStart = 0;
function t0() { cardStart = now(); }
function tEnd() { return now() - cardStart; }

// ---------- skill map / levels ----------
const byId = {}; SUBSKILLS.forEach(s => byId[s.id] = s);
function unlocked(id) {
  const s = byId[id];
  if (!s.prereq.length) return true;
  return s.prereq.every(p => (S.levels[p] || 0) >= 3);
}
function lvl(id) { return S.levels[id] || 0; }
function nextSkill() {
  return SUBSKILLS.find(s => unlocked(s.id) && lvl(s.id) < 4);
}
const LVLNAME = ["0 unaware", "1 heard of it", "2 can follow", "3 with help", "4 independent", "5 can teach"];

// ---------- SRS ----------
function addSrs(k, kind) {
  if (!S.srs[k]) S.srs[k] = { due: now() + DAY, ivl: 1, ease: 2.5, reps: 0, kind: kind || "q" };
}
function grade(k, g) { // g: 0 again, 1 hard, 2 good, 3 easy
  const e = S.srs[k]; if (!e) return;
  if (g === 0) { e.ivl = 0.007; e.ease = Math.max(1.3, e.ease - 0.2); e.reps = 0; }
  else {
    e.ease = Math.min(3.0, e.ease + (g === 3 ? 0.12 : g === 1 ? -0.12 : 0));
    e.ivl = e.reps === 0 ? (g === 1 ? 0.5 : g === 3 ? 4 : 1) : Math.round(e.ivl * (g === 1 ? 1.2 : g === 3 ? e.ease + 0.3 : e.ease) * 10) / 10;
    if (e.ivl > 180) e.ivl = 180;
    e.reps++;
  }
  e.due = now() + e.ivl * DAY;
  save();
}
function dueList() {
  const t = now();
  return Object.keys(S.srs).filter(k => S.srs[k].due <= t);
}
function srsFail(k) {
  const sk = k.split(":")[0];
  S.levels[sk] = Math.max(1, (S.levels[sk] || 2) - 1);
}

// ---------- major scale spellings ----------
const MAJ = { "C":"C D E F G A B C", "G":"G A B C D E F# G", "D":"D E F# G A B C# D",
  "A":"A B C# D E F# G# A", "E":"E F# G# A B C# D# E", "B":"B C# D# E F# G# A# B",
  "F#":"F# G# A# B C# D# E# F#", "C#":"C# D# E# F# G# A# B# C#", "F":"F G A Bb C D E F",
  "Bb":"Bb C D Eb F G A Bb", "Eb":"Eb F G Ab Bb C D Eb", "Ab":"Ab Bb C Db Eb F G Ab", "Db":"Db Eb F Gb Ab Bb C Db" };

// ---------- drills (procedural) ----------
const GENS = {
  noteName() {
    const n = rnd(NAT.concat(["C#", "D#", "F#", "G#", "A#", "Bb", "Eb"]));
    return { prompt: `Which LETTER is the note ${n}? Tap the keyboard or type it.`,
             kb: n.length > 1 ? false : true,
             ans: [n[0]], sargam: n, aplay: [n] };
  },
  step() {
    const i = Math.floor(Math.random() * 12);
    const half = Math.random() < 0.5;
    const j = (i + (half ? 1 : 2)) % 12;
    return { prompt: `${NOTES[i]} up to ${NOTES[j]}: half step or whole step?`, opts: ["Half step", "Whole step"],
             ans: [half ? "half" : "whole"], aplay: [NOTES[i], NOTES[j]] };
  },
  majorScale() {
    const t = rnd(Object.keys(MAJ));
    return { prompt: `Build ${t} major. Type all 8 notes with accidentals (e.g. "C D E F G A B C").`,
             ans: [MAJ[t]], aplay: MAJ[t].split(" "), long: true,
             hint: ["Write the 7 letters from the tonic, then force W W H W W W H."] };
  },
  keySig() {
    const sharps = ["C", "G", "D", "A", "E", "B", "F#", "C#"];
    const flats = ["C", "F", "Bb", "Eb", "Ab", "Db", "Gb", "Cb"];
    let key, desc;
    if (Math.random() < 0.5) { const i = Math.floor(Math.random() * 8); key = sharps[i]; desc = i === 0 ? "no sharps or flats" : i + " sharp" + (i > 1 ? "s" : ""); }
    else { const j = Math.floor(Math.random() * 8); key = flats[j]; desc = j === 0 ? "no sharps or flats" : j + " flat" + (j > 1 ? "s" : ""); }
    return { prompt: `A key signature with ${desc}. Which MAJOR key?`, ans: [key],
             hint: ["Sharps: last sharp + half step. Flats: second-to-last flat IS the key (except 1 flat = F major)."] };
  },
  interval() {
    const ivs = [["m2",1],["M2",2],["m3",3],["M3",4],["P4",5],["P5",7],["m6",8],["M6",9],["m7",10],["M7",11]];
    const [nm, semi] = rnd(ivs);
    const r = rnd(NAT); const ri = NOTES.indexOf(r); const tg = NOTES[(ri + semi) % 12];
    return { prompt: `What interval is ${r} up to ${tg}? (like M3, P5, m6)`, ans: [nm],
             aplay: [NOTES[ri], NOTES[(ri + semi) % 12]],
             hint: ["Count letter names for the number, then half steps for the quality."] };
  },
  relative() {
    const rel = { "C":"A", "G":"E", "D":"B", "A":"F#", "E":"C#", "B":"G#", "F#":"D#", "F":"D", "Bb":"G", "Eb":"C", "Ab":"F", "Db":"Bb" };
    const t = rnd(Object.keys(rel));
    return { prompt: `Relative minor of ${t} major?`, ans: [rel[t] + "minor", rel[t] + "m", rel[t]], hint: ["Down 3 half steps from the major tonic."] };
  },
  triad() {
    const t = rnd([["C E G","maj"],["C Eb G","min"],["B D F","dim"],["C E G#","aug"],["G B D","maj"],["A C E","min"],["E G B","min"],["F A C","maj"],["D F A","min"],["G Bb Db","dim"]]);
    return { prompt: `Triad ${t[0]}: major, minor, diminished or augmented?`, opts: ["Major", "Minor", "Diminished", "Augmented"],
             ans: [t[1]], aplay: t[0].split(" ") };
  },
  rhythm() {
    const qs = [["How many beats is a dotted half note in 4/4?", ["3"]],
      ["How many beats is a dotted quarter note in 4/4?", ["1.5"]],
      ["How many eighth notes fill one 4/4 bar?", ["8"]],
      ["How many main beats does 6/8 have?", ["2"]],
      ["How many quarter-note beats does 3/4 have per bar?", ["3"]],
      ["A tie joins a half note and a quarter note. Total beats?", ["3"]]];
    const q = rnd(qs);
    return { prompt: q[0], ans: q[1] };
  },
  inversion() {
    const ivs = [["m2","M7"],["M2","m7"],["m3","M6"],["M3","m6"],["P4","P5"],["P5","P4"],["m6","M3"],["M6","m3"],["m7","M2"],["M7","m2"]];
    const [a, b] = rnd(ivs);
    return { prompt: `Invert ${a}. What do you get? (like M3, P5)`, ans: [b],
             hint: ["The numbers add to 9. Perfect stays perfect, major and minor swap."] };
  },
  degreeName() {
    const names = ["tonic","supertonic","mediant","subdominant","dominant","submediant","leading tone"];
    const d = 1 + Math.floor(Math.random() * 7);
    if (Math.random() < 0.5) return { prompt: `Which scale-degree number is the ${names[d-1]}? (1-7)`, ans: [String(d)],
             hint: ["Tonic is 1, then count up: supertonic, mediant, subdominant, dominant, submediant, leading tone."] };
    return { prompt: `Degree ${d}'s name?`, ans: [names[d-1]],
             hint: ["Tonic, supertonic, mediant, subdominant, dominant, submediant, leading tone."] };
  },
  harmony() {
    const qs = [["A phrase ends G7 then C. Which cadence?", ["authentic"]],
      ["A phrase ends F then C. Which cadence?", ["plagal"]],
      ["A phrase ends Dm then G. Which cadence?", ["half"]],
      ["A phrase ends G then Am. Which cadence?", ["deceptive"]],
      ["In C major, which chord is V? (letter)", ["G", "G major"]],
      ["In C major, which chord is ii? (letter)", ["Dm", "D minor"]],
      ["V7 in C major is G B D plus which note?", ["F"]],
      ["In C major, what quality is the vii chord?", ["dim", "diminished"]]];
    const q = rnd(qs);
    return { prompt: q[0], ans: q[1] };
  },
  intervalEar() {
    const ivs = [["m2",1],["M2",2],["m3",3],["M3",4],["P4",5],["P5",7],["m6",8],["M6",9],["m7",10],["M7",11],["P8",12]];
    const [nm, semi] = rnd(ivs);
    const root = 60 + Math.floor(Math.random() * 5);
    return { prompt: `Listen: the first note, then a second note above it. Which interval? (like M3, P5)`,
             ans: [nm], ear: true, audio2: [root, root + semi],
             hint: ["M2 = happy start of Frere Jacques. P5 = Twinkle first leap. m3 = a sad little skip. M3 = the major 'do-mi' ring."] };
  },
  degreeEar() {
    const d = 1 + Math.floor(Math.random() * 7);
    const sarg = ["Sa","Re","Ga","Ma","Pa","Dha","Ni"];
    const root = 60;
    return { prompt: `Listen: Sa plays first, then a note. Which scale degree is the second note? (sargam name or number 1-7)`,
             ans: [sarg[d - 1], String(d)], ear: true, audio2: [root, root + [0,2,4,5,7,9,11][d - 1]],
             hint: ["Sing the major scale from Sa and count up."] };
  }
};

// ---------- diagnostics ----------
const DIAG = [
  { id: "d1", prompt: "How many letter names repeat in western music?", opts: ["5", "7", "8", "12"], ans: ["7"], skill: "notes" },
  { id: "d2", prompt: "From E up to F is a...", opts: ["Half step", "Whole step"], ans: ["half"], skill: "steps" },
  { id: "d3", prompt: "The C major scale is?", opts: ["C D E F G A B C", "C D E F# G A B C", "C D Eb F G A Bb C"], ans: ["C D E F G A B C"], skill: "major" },
  { id: "d4", prompt: "How many sharps in G major?", opts: ["0", "1", "2", "3"], ans: ["1"], skill: "keys" },
  { id: "d5", prompt: "C up to G is which interval?", opts: ["4th", "5th", "6th"], ans: ["5th"], skill: "intervals" },
  { id: "d6", prompt: "6/8 has how many main beats per bar?", opts: ["6", "3", "2"], ans: ["2"], skill: "rhythm" },
  { id: "d7", prompt: "The cadence V -> I is called?", opts: ["Authentic", "Plagal", "Deceptive"], ans: ["authentic"], skill: "harmony" }
];

// ---------- session engine ----------
const NEW_PER_DAY = 14;
function plan() {
  newDay();
  return { reviews: dueList().length, canNew: S.newToday < NEW_PER_DAY };
}
function currentQueue() {
  if (!S.diag) return { mode: "diag" };
  const due = dueList();
  if (due.length) return { mode: "review", k: due[0] };
  if (S.newToday >= NEW_PER_DAY) return { mode: "done" };
  const sk = nextSkill();
  if (!sk) return { mode: "done" };
  const idx = firstUnseen(sk);
  if (idx === -1) return { mode: "mastery", sk };
  return { mode: "lesson", sk, idx };
}
function firstUnseen(sk) {
  for (let i = 0; i < sk.cards.length; i++) { const c = sk.cards[i]; if (!S.seen[sk.id + ":" + c.id]) return i; }
  return -1;
}
function masteryCheck(sk) {
  const items = [];
  const withDrills = sk.cards.filter(c => c.t === "d");
  for (let i = 0; i < 3; i++) {
    const d = withDrills.length ? rnd(withDrills) : null;
    items.push(d ? GENS[d.gen]() : GENS[rnd(["step", "interval", "keySig"])]());
  }
  return items;
}

// ---------- progress file + sync ----------
function buildProgress() {
  const days = {};
  S.log.forEach(e => { const d = e.t.slice(0, 10); (days[d] = days[d] || { n: 0, right: 0, wrong: 0, ms: 0 }); days[d].n++; if (e.ok === true) days[d].right++; if (e.ok === false) days[d].wrong++; days[d].ms += e.ms || 0; });
  const srsSum = Object.values(S.srs);
  return {
    app: "mtc", v: (typeof CONTENT_VERSION !== "undefined" ? CONTENT_VERSION : 0), when: new Date().toISOString(),
    levels: S.levels, seen: Object.keys(S.seen).length, srsCards: srsSum.length,
    dueNow: dueList().length, avgEase: srsSum.length ? +(srsSum.reduce((a, e) => a + e.ease, 0) / srsSum.length).toFixed(2) : null,
    days, recent: S.log.slice(-120), settings: { sargam: S.sargam }
  };
}
function shareProgress() {
  const body = JSON.stringify(buildProgress());
  S.synced = S.log.length; save();
  const msg = "Progress file for Fo:\n" + body;
  if (navigator.share) { navigator.share({ title: "Music app progress", text: msg }).catch(() => mailto(msg)); }
  else mailto(msg);
}
function mailto(body) { location.href = "mailto:nirmitshopping@fo.wajo.ai?subject=" + encodeURIComponent("music-app progress") + "&body=" + encodeURIComponent(body); }

// ---------- content updates from Fo ----------
const RAW = "https://cdn.jsdelivr.net/gh/nirmitnd/music-theory-coach@main/content.js";
async function checkUpdate() {
  try {
    const r = await fetch(RAW + "?ts=" + Date.now());
    if (!r.ok) return;
    const txt = await r.text();
    const m = txt.match(/CONTENT_VERSION\s*=\s*(\d+)/);
    if (!m) return;
    if (+m[1] > (typeof CONTENT_VERSION !== "undefined" ? CONTENT_VERSION : 0)) { S.update = txt; save(); renderUpdateBanner(); }
  } catch (e) {}
}
function applyUpdate() {
  if (!S.update) return;
  try { localStorage.setItem("mtc_content_update", S.update); location.reload(); } catch (e) {}
}
