// Run with: node test.js
const assert = require("assert");
global.window = global;
["./grammar.js", "./passages.js", "./listening.js", "./learn.js", "./arabic.js", "./engine.js"].forEach(f => require(f));
const E = Engine, fresh = () => ({ answers: [], days: {}, cards: {}, words: {}, known: null });
for (const q of Object.values(E.Q)) { assert(new Set(q.opts).size === 4, q.id); assert(q.why && q.stem && q.level >= 1 && q.level <= 5, q.id); }
// Simulated learners land near their true score after a mock test
const HARD = [0, 38, 55, 70, 83, 93];
for (const truth of [40, 55, 67, 75, 83, 92, 100]) {
  let sum = 0; const N = 60;
  for (let k = 0; k < N; k++) { const s = fresh(); for (const it of E.mock(s, E.estimate(s), new Date())) { const p = .25 + .74 / (1 + Math.exp(-(truth - HARD[E.Q[it.id].level]) / 7)); E.record(s, it.id, Math.random() < p, new Date()); } sum += E.estimate(s).score; }
  console.log("true", truth, "estimated", (sum / N).toFixed(1)); assert(Math.abs(sum / N - truth) < 9);
}
for (const [name, f] of [["all right", () => true], ["all wrong", () => false], ["guessing", () => Math.random() < .25]]) {
  for (const test of ["placement", "mock"]) { const s = fresh(); E[test](s, E.estimate(s), new Date()).forEach(it => E.record(s, it.id, f(), new Date())); const e = E.estimate(s); console.log(name, test, e.score, e.lo, e.hi); }
}
{ const s = fresh(); Object.keys(E.Q).forEach(id => E.record(s, id, true, new Date())); console.log("whole bank right", E.estimate(s).score); assert(E.estimate(s).score >= 97); }
// Sessions have the right size and no repeats, over 60 days
for (const n of [5, 10, 20]) { const s = fresh(); for (let d = 0; d < 60; d++) { const now = E.addDays(new Date(2026, 0, 1), d); const it = E.daily(s, E.estimate(s), n, now); assert.equal(it.length, n); assert.equal(new Set(it.map(x => x.id)).size, n); it.forEach(x => E.record(s, x.id, Math.random() < .7, now)); }
  const c = {}; s.answers.forEach(a => c[E.Q[a.id].sec] = (c[E.Q[a.id].sec] || 0) + 1); console.log("daily", n, c, "seen", new Set(s.answers.map(a => a.id)).size); }
// Practice exams keep the proportions, and always have charts, sentence order and punctuation
{ const s = fresh(); for (let k = 0; k < 8; k++) { const now = E.addDays(new Date(2026, 0, 1), k * 3), q = E.mock(s, E.estimate(s), now).map(x => E.Q[x.id]), n = f => q.filter(f).length;
  assert.equal(new Set(q).size, q.length); assert.equal(n(x => x.sec === "grammar"), 20); assert.equal(n(x => x.sec === "listening"), 9); const r = n(x => x.sec === "reading"); assert(r >= 18 && r <= 24, "reading " + r);
  assert.equal(n(x => x.group && E.GROUPS[x.group].chart), 4); assert.equal(n(x => x.topic === "Sentence order"), 2); assert.equal(n(x => x.topic === "Punctuation"), 2); q.forEach(x => E.record(s, x.id, true, now)); } }
// Charts have a value for every label and stay inside their scale; sentence order answers use each sentence once
for (const t of READING) if (t.chart) { const c = t.chart; assert(c.note && ["bars", "line", "table"].includes(c.kind), t.title); for (const [n, v] of c.series) { assert(n && v.length === c.x.length, t.title); if (c.kind !== "table") assert(v.every(x => x >= 0 && x <= c.max) && c.max % c.step === 0, t.title); } } else assert(t.text.length > 1, t.title);
for (const q of Object.values(E.Q)) if (q.topic === "Sentence order") for (const o of q.opts) assert.equal(o.split(", ").sort().join(""), q.lines.map((_, i) => i + 1).join(""), q.id);
assert(!E.speed(fresh(), E.estimate(fresh()), new Date()).some(x => E.Q[x.id].lines));
// Streaks: one rest day in seven is forgiven, two in a row are not
const now = new Date(2026, 2, 10, 9), D = l => Object.fromEntries(l.map(i => [E.key(E.addDays(now, -i)), 10]));
assert.equal(E.streak(D([]), now), 0); assert.equal(E.streak(D([0]), now), 1); assert.equal(E.streak(D([1, 2]), now), 2);
assert.equal(E.streak(D([0, 1, 3, 4]), now), 4); assert.equal(E.streak(D([0, 3, 4]), now), 1); assert.equal(E.streak(D([0, 2, 4]), now), 2);
// A missed question returns the next day, then leaves after three correct answers
{ const s = fresh(); let t = new Date(2026, 0, 1, 22); E.record(s, "g1", false, t); assert.equal(E.dueIds(s, t).length, 0); for (const g of [1, 3, 7]) { t = E.addDays(t, g); assert.equal(E.dueIds(s, t).length, 1); assert(E.record(s, "g1", true, t)); } assert(!s.cards.g1); }
// Every recording exists, every grammar topic has a lesson and enough questions
for (const x of LISTENING) assert(require("fs").existsSync(__dirname + "/audio/" + x.file + ".mp3"), x.file);
// Each listening question knows the words that answer it and when they are spoken
for (const x of LISTENING) { assert.equal(x.at.length, x.q.length, x.file); const all = x.lines.map(l => l[1]).join(" "); for (const [from, to, words] of x.at) { assert(from >= 0 && to > from + .5 && to - from < 30, x.file); assert(words && all.includes(words), x.file + ": " + words); } }
for (const t of new Set(GRAMMAR.map(r => r[1]))) { assert(LESSONS.some(l => l.topic === t), t); assert(E.topic(fresh(), t, new Date()).length >= 5, t); }
{ const s = fresh(); let t = new Date(2026, 0, 1, 9); const w = E.wordSet(s, WORDS, t); assert.equal(w.length, 10); w.forEach(x => E.recordWord(s, x[0], true, t)); assert(!E.wordSet(s, WORDS, t).some(x => w.includes(x)));
  for (let i = 0; i < 2; i++) { t = E.addDays(t, 8); E.recordWord(s, w[0][0], true, t); } assert.equal(s.words[w[0][0]].box, 3); E.recordWord(s, w[1][0], false, t); assert(E.wordSet(s, WORDS, t).includes(w[1])); }
// A real result corrects the estimate; without enough answers it becomes the starting point
{ const s = fresh(), t0 = new Date(2026, 0, 1, 9); E.mock(s, E.estimate(s), t0).forEach(it => E.record(s, it.id, E.Q[it.id].level <= 3, t0)); const was = E.estimate(s).score;
  s.real = [{ t: +E.addDays(t0, 1), score: was - 9 }]; assert(Math.abs(E.estimate(s).score - (was - 9)) <= 1); assert(Math.abs(E.estimate(s).shift + 9) < 1);
  const n = fresh(); n.real = [{ t: +t0, score: 81 }]; assert(Math.abs(E.estimate(n).score - 81) <= 1); assert.equal(E.estimate(n).shift, 0); }
// Pace and reasons only count what was recorded
{ const s = fresh(), t0 = new Date(2026, 0, 1); for (let i = 0; i < 12; i++) E.record(s, "g" + i, true, t0, 20 + i); assert.equal(E.pace(s).grammar, 26); assert(!E.pace(s).reading); s.answers[0].r = "w"; assert.deepEqual(E.reasons(s), { r: 0, w: 1, h: 0, n: 1 }); assert.equal(E.speed(s, E.estimate(s), t0).length, 10); }
// Pages inside a lesson have their own questions, and the topic mixes all of them
{ const now = new Date(2026, 0, 1); for (const x of PARTS) { const up = LESSONS.find(l => l.id === x.of), l = E.topic(fresh(), x.id, now).map(i => E.Q[i.id]); assert(AR.lessons[x.id], x.id); assert.equal(l.length, 6, x.id); assert(l.every(q => q.part === x.id && q.topic === up.topic), x.id); assert(Object.values(E.Q).filter(q => q.part === x.id).length >= 10, x.id); }
  for (const q of Object.values(E.Q)) if (PARTS.some(x => LESSONS.find(l => l.id === x.of).topic === q.topic)) assert(PARTS.some(x => x.id === q.part), q.id);
  const mix = E.topic(fresh(), "Tenses", now).map(i => E.Q[i.id].part); assert.equal(mix.length, 10); for (const x of PARTS) assert.equal(mix.filter(p => p === x.id).length, 2, x.id); assert.equal(E.topic(fresh(), "Passive", now).length, 10); }
// Arabic help is complete, and offline file versions match the page
for (const l of LESSONS) assert(AR.lessons[l.id], l.id);
for (const w of WORDS) assert(AR.words[w[0]], w[0]);
for (const w in GLOSS) assert(GLOSS[w][0] && GLOSS[w][1] && /^[a-z]+$/.test(w), w);
{ const fs = require("fs"), html = fs.readFileSync(__dirname + "/index.html", "utf8"), sw = fs.readFileSync(__dirname + "/sw.js", "utf8"), v = /const V = (\d+)/.exec(sw)[1];
  for (const m of html.matchAll(/"([a-z]+\.(?:js|css))(\?v=\d+)?"/g)) { if (m[1] === "videos.js") assert(!m[2], "videos.js has no version, so a new link shows at once"); else assert.equal(m[2], "?v=" + v, m[1]); assert(sw.includes('"' + m[1] + '"'), m[1] + " missing in sw.js"); } }
// Every page in Learn has a line in videos.js, and every link can be played
{ require("./videos.js"); const ids = [...LESSONS, ...GUIDES].map(x => x.id).concat("words", PARTS.flatMap(x => x.body.filter(b => b[0] === "v").map(b => b[1]))); assert.deepEqual(Object.keys(VIDEOS).sort(), ids.sort());
  for (const k in VIDEOS) if (VIDEOS[k]) assert(E.video(VIDEOS[k]), "videos.js: the link for " + k + " is not a full https address");
  const s = l => (E.video(l) || {}).src, y = "https://www.youtube-nocookie.com/embed/DsJ6bMBLUs8?autoplay=1&playsinline=1&rel=0";
  for (const l of ["https://www.youtube.com/watch?v=DsJ6bMBLUs8&list=x", "https://youtu.be/DsJ6bMBLUs8?si=abc", "https://m.youtube.com/watch?v=DsJ6bMBLUs8", "https://www.youtube.com/shorts/DsJ6bMBLUs8", " https://www.youtube.com/embed/DsJ6bMBLUs8 "]) assert.equal(s(l), y, l);
  assert.equal(s("https://youtu.be/DsJ6bMBLUs8?t=1m5s"), y + "&start=65"); assert.equal(s("https://youtu.be/DsJ6bMBLUs8?t=65"), y + "&start=65");
  assert.equal(s("https://vimeo.com/76979871"), "https://player.vimeo.com/video/76979871?autoplay=1&dnt=1"); assert.equal(E.video("https://a.com/b.mp4?x=1").kind, "file"); assert.equal(E.video("https://a.com/lesson").kind, "link");
  for (const l of ["", undefined, "abc", "javascript:alert(1)", "http://a.com/b.mp4"]) assert.equal(E.video(l), null); }
console.log("All tests passed");
