// Run with: node test.js
const assert = require("assert");
global.window = global;
["./grammar.js", "./passages.js", "./listening.js", "./learn.js", "./engine.js"].forEach(f => require(f));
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
assert.equal(E.mock(fresh(), E.estimate(fresh()), new Date()).length, 49);
// Streaks: one rest day in seven is forgiven, two in a row are not
const now = new Date(2026, 2, 10, 9), D = l => Object.fromEntries(l.map(i => [E.key(E.addDays(now, -i)), 10]));
assert.equal(E.streak(D([]), now), 0); assert.equal(E.streak(D([0]), now), 1); assert.equal(E.streak(D([1, 2]), now), 2);
assert.equal(E.streak(D([0, 1, 3, 4]), now), 4); assert.equal(E.streak(D([0, 3, 4]), now), 1); assert.equal(E.streak(D([0, 2, 4]), now), 2);
// A missed question returns the next day, then leaves after three correct answers
{ const s = fresh(); let t = new Date(2026, 0, 1, 22); E.record(s, "g1", false, t); assert.equal(E.dueIds(s, t).length, 0); for (const g of [1, 3, 7]) { t = E.addDays(t, g); assert.equal(E.dueIds(s, t).length, 1); assert(E.record(s, "g1", true, t)); } assert(!s.cards.g1); }
// Every recording exists, every grammar topic has a lesson and enough questions
for (const x of LISTENING) assert(require("fs").existsSync(__dirname + "/audio/" + x.file + ".mp3"), x.file);
for (const t of new Set(GRAMMAR.map(r => r[1]))) { assert(LESSONS.some(l => l.topic === t), t); assert(E.topic(fresh(), t, new Date()).length >= 5, t); }
{ const s = fresh(); let t = new Date(2026, 0, 1, 9); const w = E.wordSet(s, WORDS, t); assert.equal(w.length, 10); w.forEach(x => E.recordWord(s, x[0], true, t)); assert(!E.wordSet(s, WORDS, t).some(x => w.includes(x)));
  for (let i = 0; i < 2; i++) { t = E.addDays(t, 8); E.recordWord(s, w[0][0], true, t); } assert.equal(s.words[w[0][0]].box, 3); E.recordWord(s, w[1][0], false, t); assert(E.wordSet(s, WORDS, t).includes(w[1])); }
console.log("All tests passed");
