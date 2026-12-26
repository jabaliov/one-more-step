// Scoring, scheduling and question picking. No page code here, so tests can run it in Node.
(function (root) {
  const STEPS = [
    { n: 1, name: "Starter", from: 0, to: 51, can: "You understand short, simple sentences about everyday life.", work: "Present and past tenses, a/an/the, basic prepositions, and short texts about daily life." },
    { n: 2, name: "Building", from: 52, to: 66, can: "You follow clear everyday English and find facts in a simple text.", work: "Present perfect, modals, comparatives, and finding details quickly in a text." },
    { n: 3, name: "Capable", from: 67, to: 82, can: "You catch the main idea of most texts and handle common grammar well.", work: "Conditionals, passive, reported speech, and guessing a word from its context." },
    { n: 4, name: "Strong", from: 83, to: 96, can: "You read longer academic texts and understand what is implied.", work: "Inversion, perfect forms, relative clauses, and inference questions." },
    { n: 5, name: "Expert", from: 97, to: 100, can: "You make very few mistakes, even with formal and abstract English.", work: "The subjunctive, rare structures, the author’s attitude, and staying accurate under time." }
  ];
  const stepOf = s => STEPS.find(x => s <= x.to) || STEPS[4];
  const SECTIONS = { reading: { name: "Reading", w: .4 }, grammar: { name: "Grammar", w: .4 }, listening: { name: "Listening", w: .2 } };
  const DAY = 864e5;

  // Question index. Listening ids start with "a"; "l" was used by clips that no longer exist, so do not reuse it.
  const Q = {}, GROUPS = {};
  root.GRAMMAR.forEach((r, i) => {
    const id = "g" + i;
    Q[id] = { id, sec: "grammar", level: r[0], topic: r[1], stem: r[2], opts: r.slice(3, 7), why: r[7], lines: Array.isArray(r[8]) ? r[8] : undefined, part: typeof r[8] === "string" ? r[8] : undefined };
  });
  [["reading", root.READING, "r"], ["listening", root.LISTENING, "a"]].forEach(([sec, list, p]) => list.forEach((t, i) => {
    const gid = p + i;
    GROUPS[gid] = { id: gid, sec, level: t.level, title: t.title, text: t.text, chart: t.chart, lines: t.lines, file: t.file, src: t.src, qs: [] };
    t.q.forEach((r, j) => {
      const id = gid + "-" + j;
      GROUPS[gid].qs.push(id);
      Q[id] = { id, sec, level: t.level, topic: sec === "reading" ? "Reading" : "Listening", stem: r[0], opts: r.slice(1, 5), why: r[5], group: gid, at: t.at && t.at[j] };
    });
  }));

  // Estimate: how likely each score is, given which difficulties were answered correctly.
  // Difficulty points are the author's judgement, not official ETEC data. Guessing (1 in 4) is allowed for.
  const HARD = [0, 38, 55, 70, 83, 93], SPREAD = 7;
  function estimateSection(ans, mean, sd) {
    let tot = 0, m = 0, v = 0; const grid = [];
    for (let s = 20; s <= 100; s++) {
      let lp = -((s - mean) ** 2) / (2 * sd * sd);
      for (const a of ans) {
        const p = .25 + .74 / (1 + Math.exp(-(s - HARD[a.level]) / SPREAD));
        lp += Math.log(a.ok ? p : 1 - p);
      }
      grid.push([s, lp]);
    }
    const top = Math.max(...grid.map(g => g[1]));
    for (const g of grid) { g[1] = Math.exp(g[1] - top); tot += g[1]; m += g[0] * g[1]; }
    m /= tot;
    for (const g of grid) v += g[1] * (g[0] - m) ** 2;
    return { score: m, sd: Math.sqrt(v / tot) };
  }
  // Only answers that are a fair measurement count: first tries, or tries after a three-week gap.
  function raw(state, known, until) {
    const mean = known || 62, sd = known ? 9 : 24, out = { sections: {}, score: 0, n: 0 };
    let v = 0;
    for (const k in SECTIONS) {
      const a = state.answers.filter(x => x.counts && x.t <= until && Q[x.id] && Q[x.id].sec === k).slice(-40).map(x => ({ level: Q[x.id].level, ok: x.ok }));
      const e = estimateSection(a, mean, sd);
      e.n = a.length; out.n += a.length;
      out.sections[k] = e; out.score += SECTIONS[k].w * e.score; v += (SECTIONS[k].w * e.sd) ** 2;
    }
    out.sd = Math.sqrt(v);
    return out;
  }
  // A real STEP result corrects the estimate. With enough answers before that date, the gap between the two is
  // added to everything after it; with too few, the real score simply becomes the starting point.
  function basis(state) {
    const r = (state.real || []).slice().sort((a, b) => b.t - a.t)[0];
    if (!r) return { known: state.known, shift: 0 };
    const b = raw(state, state.known, r.t);
    return b.n >= 20 ? { known: state.known, shift: Math.max(-25, Math.min(25, r.score - b.score)) } : { known: r.score, shift: 0 };
  }
  function estimate(state) {
    const b = basis(state), out = raw(state, b.known, Infinity), lim = x => Math.max(0, Math.min(100, x)), r = 1.3 * out.sd, s = out.score + b.shift;
    for (const k in out.sections) { const e = out.sections[k]; e.raw = e.score; e.score = lim(e.score + b.shift); }
    out.shift = b.shift; out.score = Math.round(lim(s));
    out.lo = Math.round(lim(s - r)); out.hi = Math.round(lim(s + r));
    out.step = stepOf(out.score);
    return out;
  }

  const key = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
  const MIN_DAY = 5;
  // One missed day in any seven is a rest day and does not break the streak.
  function streak(days, now) {
    let n = 0, sinceMiss = 99, d = addDays(now, 0);
    if ((days[key(d)] || 0) >= MIN_DAY) n++;
    for (let i = 1; i < 2000; i++) {
      d = addDays(now, -i);
      if ((days[key(d)] || 0) >= MIN_DAY) { n++; sinceMiss++; }
      else if (sinceMiss >= 6) sinceMiss = 0;
      else break;
    }
    return n;
  }

  // Missed questions come back after 1, 3, then 7 days.
  const GAPS = [1, 3, 7];
  function record(state, id, ok, now, secs) {
    const t = now.getTime();
    let last = 0;
    for (const a of state.answers) if (a.id === id && a.t > last) last = a.t;
    state.answers.push({ id, ok, t, counts: !last || t - last > 21 * DAY, ...(secs ? { s: Math.round(secs) } : {}) });
    const k = key(now);
    state.days[k] = (state.days[k] || 0) + 1;
    const c = state.cards[id];
    let recovered = false;
    if (!ok) state.cards[id] = { box: 0, due: +addDays(now, 1).setHours(0) };
    else if (c) {
      recovered = true;
      if (c.box >= GAPS.length - 1) delete state.cards[id];
      else state.cards[id] = { box: c.box + 1, due: +addDays(now, GAPS[c.box + 1]).setHours(0) };
    }
    return recovered;
  }

  const rnd = a => a[Math.floor(Math.random() * a.length)];
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const item = id => ({ id, ord: shuffle([0, 1, 2, 3]) });
  function lastSeen(state) { const m = {}; for (const a of state.answers) m[a.id] = Math.max(m[a.id] || 0, a.t); return m; }
  function rank(list, idOf, state, want, now) {
    const seen = lastSeen(state);
    return list.map(x => {
      const t = seen[idOf(x)];
      const old = t ? 6 + 6 / (1 + (now - t) / DAY / 5) : 0;
      return [x, Math.abs(x.level - want) + old + Math.random() * .7];
    }).sort((a, b) => a[1] - b[1]).map(p => p[0]);
  }
  const all = Object.values(Q), grammar = all.filter(q => q.sec === "grammar"), groups = Object.values(GROUPS);
  const wantLevel = (est, sec) => Math.min(5, stepOf(Math.round(est.sections[sec].raw)).n + .3);
  function pickGrammar(state, est, n, skip, now, level, topic) {
    return rank(grammar.filter(q => !skip.has(q.id) && (!level || q.level === level) && (!topic || q.topic === topic)), q => q.id, state, level || wantLevel(est, "grammar"), now).slice(0, n).map(q => q.id);
  }
  // Reading groups are texts, or charts when "charts" is true
  function pickGroups(state, est, sec, n, now, level, charts) {
    return rank(groups.filter(g => g.sec === sec && !g.chart === !charts && (!level || g.level === level)), g => g.qs[0], state, level || wantLevel(est, sec), now).slice(0, n);
  }
  const dueIds = (state, now) => Object.keys(state.cards).filter(id => Q[id] && state.cards[id].due <= now.getTime()).sort((a, b) => state.cards[a].due - state.cards[b].due);

  function daily(state, est, n, now) {
    // Give the set to whichever section has had less than its share of practice so far.
    const count = s => state.answers.filter(a => Q[a.id] && Q[a.id].sec === s).length / SECTIONS[s].w;
    // A five-question day has room for a whole reading text only when nothing else is added.
    const readingOnly = n <= 5 && count("reading") <= Math.min(count("grammar"), count("listening"));
    const due = readingOnly ? [] : dueIds(state, now).slice(0, Math.floor(n * .3)), ids = [], skip = new Set(due);
    let room = n - due.length;
    const extra = { reading: 0, listening: 0 };
    const sets = [];
    for (let guard = 0; guard < 4 && room >= 3; guard++) {
      const order = ["reading", "listening"].sort((a, b) => count(a) + extra[a] - count(b) - extra[b]);
      if (n <= 5 && (sets.length || count("grammar") < count(order[0]))) break;
      if (sets.length >= Math.max(1, Math.floor(n / 10))) break;
      const sec = order.find(s => (s === "reading" ? 5 : 3) <= room); if (!sec) break;
      const g = pickGroups(state, est, sec, 30, now.getTime()).find(x => x.qs.length <= room && !sets.includes(x) && !x.qs.some(q => skip.has(q)));
      if (!g) break;
      sets.push(g); room -= g.qs.length; extra[sec] += g.qs.length / SECTIONS[sec].w;
    }
    // A chart joins a longer day until charts are about an eighth of the reading done
    const read = state.answers.filter(a => Q[a.id] && Q[a.id].sec === "reading"), seen = read.filter(a => GROUPS[Q[a.id].group].chart).length;
    if (n >= 10 && room >= 4 && seen * 8 <= read.length) {
      const c = pickGroups(state, est, "reading", 1, now.getTime(), 0, true)[0];
      if (c && !c.qs.some(q => skip.has(q))) { sets.push(c); room -= c.qs.length; }
    }
    ids.push(...pickGrammar(state, est, room, skip, now.getTime()));
    sets.forEach(g => ids.push(...g.qs));
    ids.push(...due.sort());
    return ids.map(item);
  }
  function fixedTest(state, est, perLevel, readingLevels, listeningLevels, now) {
    const t = now.getTime(), ids = [];
    for (let l = 1; l <= 5; l++) ids.push(...pickGrammar(state, est, perLevel, new Set(), t, l));
    readingLevels.forEach(l => ids.push(...pickGroups(state, est, "reading", 30, t, l).find(g => g.qs.length === 5).qs));
    listeningLevels.forEach(l => ids.push(...pickGroups(state, est, "listening", 1, t, l)[0].qs));
    return ids.map(item);
  }
  const placement = (s, e, now) => fixedTest(s, e, 2, [2, 4], [2, 4], now);
  // Twenty grammar, about twenty reading with two charts, nine listening; every kind of question appears
  function mock(state, est, now) {
    const t = now.getTime(), ids = [], none = new Set();
    const kinds = { 2: "Sentence order", 3: "Punctuation", 4: "Sentence order", 5: "Punctuation" }, others = new Set(grammar.filter(q => Object.values(kinds).includes(q.topic)).map(q => q.id));
    for (let l = 1; l <= 5; l++) { if (kinds[l]) ids.push(...pickGrammar(state, est, 1, none, t, l, kinds[l])); ids.push(...pickGrammar(state, est, kinds[l] ? 3 : 4, others, t, l)); }
    const charts = [rnd([1, 2, 3]), rnd([3, 4, 5])].reduce((c, l) => c.concat(pickGroups(state, est, "reading", 2, t, l, true).filter(g => !c.includes(g)).slice(0, 1)), []);
    const want = 20 - charts.flatMap(g => g.qs).length, sizes = g => g.qs.length;
    // One text for each step from 2 to 5. Fresh texts come first; among those, the sizes that come closest to twenty.
    let best = null, cost = Infinity;
    const seen = lastSeen(state), lists = [2, 3, 4, 5].map(l => pickGroups(state, est, "reading", 12, t, l)), old = g => seen[g.qs[0]] ? 8 : 0;
    lists[0].forEach((a, i) => lists[1].forEach((b, j) => lists[2].forEach((c, k) => lists[3].forEach((d, m) => {
      const x = Math.abs(sizes(a) + sizes(b) + sizes(c) + sizes(d) - want) * 2 + (i + j + k + m) / 4 + old(a) + old(b) + old(c) + old(d);
      if (x < cost) { cost = x; best = [a, b, c, d]; }
    }))));
    best.concat(charts).forEach(g => ids.push(...g.qs));
    [rnd([1, 2]), 3, rnd([4, 5])].forEach(l => ids.push(...pickGroups(state, est, "listening", 1, t, l)[0].qs));
    return ids.map(item);
  }
  function section(state, est, sec, level, now) {
    const t = now.getTime();
    const ids = sec === "grammar" ? pickGrammar(state, est, 10, new Set(), t, level) : pickGroups(state, est, sec, sec === "reading" ? 1 : 2, t, level).concat(sec === "reading" ? pickGroups(state, est, sec, 1, t, level, true) : []).flatMap(g => g.qs);
    return ids.map(item);
  }
  // "name" is a topic or one of its pages. A topic with pages gives the same number from each page, mixed together.
  function topic(state, name, now) {
    const best = (l, n) => rank(l, q => q.id, state, 1, now.getTime()).slice(0, n), all = grammar.filter(q => q.topic === name), parts = [...new Set(all.map(q => q.part))].filter(Boolean);
    if (!all.length) return best(grammar.filter(q => q.part === name), 6).map(q => item(q.id));
    return (parts.length ? shuffle(parts.flatMap(p => best(all.filter(q => q.part === p), Math.ceil(10 / parts.length)))) : best(all, 10)).map(q => item(q.id));
  }
  // Words use the same gaps as missed questions; a word known three times is learned.
  function wordSet(state, words, now) {
    const w = state.words, t = now.getTime(), due = words.filter(x => w[x[0]] && w[x[0]].box < 3 && w[x[0]].due <= t), fresh = words.filter(x => !w[x[0]]);
    return due.concat(fresh).slice(0, 10);
  }
  function recordWord(state, word, knew, now) {
    const c = state.words[word], box = knew ? (c ? c.box + 1 : 1) : 0;
    state.words[word] = { box: Math.min(3, box), due: +addDays(now, knew ? GAPS[Math.min(2, box)] : 0).setHours(0) };
  }
  // Putting sentences in order takes longer than the 40 seconds of this drill
  const speed = (state, est, now) => pickGrammar(state, est, 10, new Set(grammar.filter(q => q.lines).map(q => q.id)), now.getTime()).map(item);
  // Average seconds per question, once there are enough to mean something. Listening is left out: the recording sets its pace.
  function pace(state) {
    const avg = f => { const a = state.answers.filter(x => x.s && Q[x.id] && f(Q[x.id])).slice(-60); return a.length ? { n: a.length, s: Math.round(a.reduce((t, x) => t + x.s, 0) / a.length) } : { n: 0, s: 0 }; };
    const out = {}; for (const k of ["grammar", "reading"]) { const p = avg(q => q.sec === k); if (p.n >= 10) out[k] = p.s; }
    const t = [...new Set(grammar.map(q => q.topic))].map(name => ({ name, ...avg(q => q.topic === name) })).filter(x => x.n >= 3).sort((a, b) => b.s - a.s);
    if (out.grammar && t.length >= 2 && t[0].s > out.grammar) out.slow = t[0];
    return out;
  }
  function reasons(state) {
    const c = { r: 0, w: 0, h: 0, n: 0 };
    for (const a of state.answers.slice(-300)) if (a.r in c && a.r !== "n") { c[a.r]++; c.n++; }
    return c;
  }
  function mistakes(state, now) {
    const due = dueIds(state, now), rest = Object.keys(state.cards).filter(id => Q[id] && !due.includes(id));
    return due.concat(rest).slice(0, 10).sort().map(item);
  }
  function topics(state) {
    const m = {};
    for (const a of state.answers.slice(-300)) { const q = Q[a.id]; if (!q) continue; (m[q.topic] = m[q.topic] || { topic: q.topic, n: 0, ok: 0 }).n++; if (a.ok) m[q.topic].ok++; }
    return Object.values(m).filter(x => x.n >= 3).sort((a, b) => a.ok / a.n - b.ok / b.n);
  }

  // Turns a link from videos.js into something the page can play: a file, an embedded player, or a plain link
  function video(link) {
    let u; try { u = new URL(String(link || "").trim()); } catch (e) { return null; }
    if (u.protocol !== "https:") return null;
    const host = u.hostname.replace(/^(www|m|music)\./, ""), path = u.pathname.split("/").filter(Boolean), to = (kind, src, name) => ({ kind, src, name, link: u.href });
    if (/^(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(host)) {
      const id = host === "youtu.be" ? path[0] : /^(embed|shorts|live)$/.test(path[0]) ? path[1] : u.searchParams.get("v");
      if (!/^[\w-]{11}$/.test(id || "")) return to("link", u.href, "YouTube");
      const t = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(u.searchParams.get("t") || u.searchParams.get("start") || ""), start = t ? (t[1] | 0) * 3600 + (t[2] | 0) * 60 + (t[3] | 0) : 0;
      return to("embed", `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0${start ? "&start=" + start : ""}`, "YouTube");
    }
    if (/^(player\.)?vimeo\.com$/.test(host)) {
      const i = path.findIndex(x => /^\d+$/.test(x)), h = u.searchParams.get("h") || (i >= 0 && /^[0-9a-f]+$/.test(path[i + 1] || "") ? path[i + 1] : "");
      return i < 0 ? to("link", u.href, "Vimeo") : to("embed", `https://player.vimeo.com/video/${path[i]}?autoplay=1&dnt=1${h ? "&h=" + h : ""}`, "Vimeo");
    }
    if (host === "drive.google.com" && path[0] === "file" && path[2]) return to("embed", `https://drive.google.com/file/d/${encodeURIComponent(path[2])}/preview`, "Google Drive");
    if (/\.(mp4|m4v|mov|webm)$/i.test(u.pathname)) return /(^|\.)(voa-video-ns\.akamaized\.net|voanews\.(com|eu))$/.test(host) ? { ...to("file", u.href, "Voice of America Learning English"), link: "https://learningenglish.voanews.com" } : to("file", u.href, host);
    return to("link", u.href, host);
  }

  root.Engine = { video, STEPS, SECTIONS, Q, GROUPS, MIN_DAY, stepOf, estimate, estimateSection, streak, record, key, addDays, daily, placement, mock, section, topic, wordSet, recordWord, speed, pace, reasons, mistakes, dueIds, topics };
})(typeof window === "undefined" ? globalThis : window);
