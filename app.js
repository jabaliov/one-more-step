(function () {
  const E = window.Engine, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const main = $("#main"), KEY = "one-more-step";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
  const say = t => { $("#live").textContent = ""; setTimeout(() => $("#live").textContent = t, 60); };

  // ---------- Saved progress ----------
  const blank = () => ({ v: 1, setup: null, known: null, answers: [], cards: {}, days: {}, hist: {}, tests: [], active: null });
  const isDate = s => typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s);
  function clean(d) { // Accepts only what this app writes, so a damaged or edited backup cannot break the page
    if (!d || typeof d !== "object" || d.v !== 1 || !Array.isArray(d.answers)) return null;
    const s = blank(), num = x => typeof x === "number" && isFinite(x);
    if (d.setup && num(d.setup.target)) s.setup = { target: Math.min(100, Math.max(40, d.setup.target)), goal: [5, 10, 20].includes(d.setup.goal) ? d.setup.goal : 10, date: isDate(d.setup.date) ? d.setup.date : "", why: String(d.setup.why || "").slice(0, 160), when: /^\d\d:\d\d$/.test(d.setup.when) ? d.setup.when : "" };
    s.known = num(d.known) ? Math.min(100, Math.max(20, d.known)) : null;
    s.answers = d.answers.filter(a => a && E.Q[a.id] && num(a.t)).map(a => ({ id: a.id, ok: !!a.ok, t: a.t, counts: !!a.counts }));
    for (const k in d.cards || {}) if (E.Q[k] && num(d.cards[k].due)) s.cards[k] = { box: Math.min(2, Math.max(0, d.cards[k].box | 0)), due: d.cards[k].due };
    for (const k in d.days || {}) if (isDate(k) && num(d.days[k])) s.days[k] = d.days[k];
    for (const k in d.hist || {}) if (isDate(k) && num(d.hist[k])) s.hist[k] = d.hist[k];
    s.tests = (Array.isArray(d.tests) ? d.tests : []).filter(t => t && num(t.t) && num(t.right) && num(t.n)).map(t => ({ t: t.t, type: t.type === "mock" ? "mock" : "place", right: t.right, n: t.n, score: num(t.score) ? t.score : 0 }));
    const a = d.active;
    if (a && TYPES[a.type] && Array.isArray(a.items) && a.items.length && a.items.every(i => i && E.Q[i.id] && Array.isArray(i.ord) && i.ord.slice().sort().join() === "0,1,2,3") && Array.isArray(a.picks))
      s.active = { type: a.type, items: a.items, picks: a.items.map((_, i) => [0, 1, 2, 3].includes(a.picks[i]) ? a.picks[i] : null), done: a.items.map((_, i) => !!(a.done && a.done[i])), i: Math.min(a.items.length - 1, Math.max(0, a.i | 0)), before: num(a.before) ? a.before : 0, recovered: a.recovered | 0, ends: num(a.ends) ? a.ends : 0, plays: a.plays && typeof a.plays === "object" ? a.plays : {} };
    return s;
  }
  const TYPES = { daily: "Today’s questions", quick: "Five questions", place: "Level check", mock: "Practice exam", section: "Practice", mistakes: "Your mistakes" };
  const isTest = t => t === "place" || t === "mock";
  let S = blank(), canSave = true;
  function load() { try { S = clean(JSON.parse(localStorage.getItem(KEY))) || blank(); } catch (e) { S = blank(); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch (e) { canSave = false; } }
  load();
  const placed = () => !!S.known || S.answers.length >= 10;
  const today = () => S.days[E.key(new Date())] || 0;

  // ---------- Pieces ----------
  function stairs(est, target) {
    // Each step is one fifth of the width; the marker moves inside its step as the score changes.
    const at = s => { const st = E.stepOf(s), from = st.n === 1 ? 20 : st.from; return (st.n - 1 + Math.min(.88, Math.max(.12, (s - from) / (st.to - from + 1)))) * 20; };
    const me = est && est.step, h = n => 16 + n * 14;
    return `<div class="stairs" role="img" aria-label="${est ? `You are on step ${me.n} of 5, ${me.name}, with an estimated score of ${est.score}.` : "Five steps from Starter to Expert."}${target ? ` Your target is ${target}.` : ""}">
      ${E.STEPS.map(s => `<div class="stair ${me ? (s.n < me.n ? "past" : s.n === me.n ? "here" : "") : ""}" style="height:${h(s.n)}%"><b>${s.n}</b><span>${s.name}</span><small>${s.n === 1 ? "Under 52" : s.from + "–" + s.to}</small></div>`).join("")}
      ${est ? `<div class="me" style="left:${at(est.score)}%;bottom:${h(me.n)}%"><span>${est.score}</span></div>` : ""}
      ${target ? `<div class="flag" style="left:${at(target)}%;bottom:${h(E.stepOf(target).n)}%"><span>Target ${target}</span></div>` : ""}
    </div>`;
  }
  function week() {
    const now = new Date(), sun = E.addDays(now, -now.getDay());
    return `<ol class="week">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => {
      const k = E.key(E.addDays(sun, i)), n = S.days[k] || 0, on = n >= E.MIN_DAY, t = i === now.getDay();
      return `<li class="${on ? "on" : ""} ${t ? "now" : ""}"><i aria-hidden="true"></i><span>${d}</span><span class="sr">${on ? "done" : n ? "started" : t ? "today, not done yet" : "no practice"}</span></li>`;
    }).join("")}</ol>`;
  }
  const daysLeft = () => { if (!S.setup || !S.setup.date) return null; const [y, m, d] = S.setup.date.split("-").map(Number), n = new Date(); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };

  // ---------- Pages ----------
  const pages = {
    today() {
      if (!S.setup) return welcome();
      const est = E.estimate(S), st = E.streak(S.days, new Date()), left = daysLeft(), goal = S.setup.goal, n = today(), due = E.dueIds(S, new Date()).length;
      if (!placed()) return `<section class="hero">${stairs(null, S.setup.target)}</section>
        <section class="lead"><h1>Now find your step</h1><p>26 questions, about 20 minutes. They start easy and get harder, so missing some is expected. You can stop and come back.</p>
        <button class="btn big" data-start="place">${S.active && S.active.type === "place" ? "Continue the level check" : "Start the level check"}</button></section>${unsaved()}`;
      const gap = S.setup.target - est.score, next = E.STEPS[est.step.n], toNext = next ? next.from - est.score : 0;
      const head = gap <= 0 ? "You are at your target. Keep it." : next && next.from < S.setup.target ? `${plural(toNext, "point")} to step ${next.n}` : `${plural(gap, "point")} to your target`;
      const done = n >= goal;
      return `<section class="hero"><h1>${head}</h1>
        <p>Estimated STEP score <strong>${est.score}</strong>, likely between ${est.lo} and ${est.hi}. ${est.step.can}</p>${stairs(est, S.setup.target)}</section>
      <div class="cols"><section class="lead">
        ${S.active ? `<h2>You stopped partway</h2><p>${TYPES[S.active.type]}: ${plural(S.active.items.length - S.active.done.filter(Boolean).length, "question")} left. Your answers are saved.</p><button class="btn big" data-resume>Continue</button><button class="btn plain" data-drop>Start something else</button>`
        : done ? `<h2>Today is done</h2><p>You answered ${plural(n, "question")}. Tomorrow’s set will start bringing back the ones you missed, before you forget why.</p><button class="btn big" data-start="daily">Do one more round</button>`
        : `<h2>${n ? `${n} of ${goal} done today` : "Today’s questions"}</h2><p>${pitch(st, left, due, goal, n)}</p><button class="btn big" data-start="daily">Start ${goal} questions</button>${goal > 5 ? `<button class="btn plain" data-start="quick">Only have a few minutes? Do 5</button>` : ""}`}
      </section>
      <section class="side"><h2>${st > 1 ? st + " days in a row" : st ? "Day 1 is done" : "This week"}</h2>${week()}
        <p class="note">${E.MIN_DAY} questions fill a day. You get one rest day in every seven, so a single missed day never resets you.</p>
        ${left !== null && left >= 0 ? `<p><strong>${left === 0 ? "Your exam is today." : plural(left, "day") + " until your exam."}</strong>${left > 0 ? ` At ${goal} a day, that is ${(left * goal).toLocaleString("en")} more questions behind you when you sit down.` : " Read every question twice, and trust your practice."}</p>` : ""}
        ${left !== null && left < 0 ? `<p>Your exam date has passed. <a href="#progress">Set a new date or target</a>.</p>` : ""}
        ${S.setup.why ? `<blockquote><p>${esc(S.setup.why)}</p><footer>Why you started</footer></blockquote>` : ""}</section></div>${unsaved()}`;
    },
    practice() {
      const est = E.estimate(S), miss = Object.keys(S.cards).length, due = E.dueIds(S, new Date()).length, weak = E.topics(S).filter(t => t.ok / t.n < .7).slice(0, 3);
      const row = (sec, desc) => { const cur = E.stepOf(Math.round(est.sections[sec].score)).n; return `<section class="prac"><div><h2>${E.SECTIONS[sec].name}</h2><p>${desc}</p></div><div class="pick" role="group" aria-label="${E.SECTIONS[sec].name} by step">${E.STEPS.map(s => `<button data-sec="${sec}" data-level="${s.n}" class="${placed() && s.n === cur ? "cur" : ""}" aria-label="Step ${s.n}, ${s.name}${placed() && s.n === cur ? ", your step" : ""}"><b>${s.n}</b></button>`).join("")}</div></section>`; };
      return `<h1>Practice</h1><p class="intro">Pick a section and a step.${placed() ? " Your own step is highlighted; one above it is where you learn fastest." : ""}</p>
      ${row("reading", "One text, five questions. 40% of the exam.")}${row("grammar", "Ten sentences to complete. 40% of the exam.")}${row("listening", "Two recordings, six questions. 20% of the exam.")}
      <div class="cols two"><section class="lead"><h2>Your mistakes</h2><p>${miss ? `${plural(miss, "question")} waiting${due ? `, ${due} due now` : ""}. Answer one correctly three times, days apart, and it leaves the list.` : "Nothing here yet. Questions you miss will come back until you own them."}</p>
        ${weak.length ? `<p>Weakest so far: ${weak.map(t => `<strong>${esc(t.topic)}</strong> (${t.ok} of ${t.n})`).join(", ")}.</p>` : ""}
        ${miss ? `<button class="btn" data-start="mistakes">Review mistakes</button>` : ""}</section>
      <section class="lead"><h2>Practice exam</h2><p>49 questions in the real proportions, 60 minutes, no answers until the end. ETEC does not publish its timing, so the 60 minutes is this site’s own pace.</p><button class="btn" data-start="mock">Start the practice exam</button></section></div>`;
    },
    progress() {
      const est = E.estimate(S), h = Object.entries(S.hist).sort((a, b) => a[0] < b[0] ? -1 : 1), total = S.answers.length, st = E.streak(S.days, new Date());
      const right = a => a.length ? Math.round(100 * a.filter(x => x.ok).length / a.length) : 0;
      return `<h1>Progress</h1>
      ${placed() ? `<section><h2>Your estimated score</h2>${chart(h, S.setup && S.setup.target)}</section>
      <section><h2>By section</h2><div class="bars">${Object.keys(E.SECTIONS).map(k => { const e = est.sections[k], v = Math.round(e.score); return `<div class="bar"><span>${E.SECTIONS[k].name}</span><div class="track"><i style="width:${v}%"></i></div><b>${v}</b><small>Step ${E.stepOf(v).n}</small></div>`; }).join("")}</div>
      <p class="note">${weakest(est)}</p></section>
      <section><h2>What you have done</h2><p>${plural(total, "question")} answered, ${right(S.answers)}% correct${total >= 60 ? `. Your first 30: ${right(S.answers.slice(0, 30))}%. Your last 30: ${right(S.answers.slice(-30))}%` : ""}. Current run: ${plural(st, "day")}.</p>
      ${S.tests.length ? `<table><thead><tr><th>Test</th><th>Date</th><th>Correct</th><th>Estimate after</th></tr></thead><tbody>${S.tests.slice().reverse().map(t => `<tr><td>${t.type === "mock" ? "Practice exam" : "Level check"}</td><td>${new Date(t.t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td><td>${t.right} of ${t.n}</td><td>${t.score}</td></tr>`).join("")}</tbody></table>` : ""}</section>` : `<p class="intro">Your score line starts after the level check.</p><a class="btn" href="#today">Go to Today</a>`}
      ${S.setup ? `<section><h2>Your plan</h2>${form(false)}</section>` : ""}
      <section><h2>Your saved progress</h2><p>Everything is saved in this browser only. Nobody else can see it, and it does not follow you to another device by itself. To move from phone to computer, save a backup here and open it there.</p>
      <p>On iPhone and iPad, Safari can clear a site’s data after seven days without a visit. Adding this site to your Home Screen prevents that; the Home Screen version keeps its own progress, so add it before you start or bring a backup.</p>
      <div class="acts"><button class="btn" data-export>Save a backup</button><label class="btn plain">Open a backup<input type="file" accept=".json,application/json" data-import class="sr"></label><button class="btn plain danger" data-reset>Erase everything</button></div><p id="backup-msg" role="status"></p></section>`;
    },
    exam() {
      const link = "https://etec.gov.sa/en/eservices-catalogue/individual/p-a04fa4d4-429a-4b95-9b7f-c50f0571d07c", ksu = "https://graduatestudies.ksu.edu.sa/en/node/3009";
      return `<h1>The STEP exam in two minutes</h1><p class="intro">STEP is the Standardized Test for English Proficiency, run by Saudi Arabia’s Education and Training Evaluation Commission (ETEC). Universities, scholarships and some employers use it.</p>
      <section><h2>What is in it</h2><div class="split" role="img" aria-label="Reading 40 percent, grammar 40 percent, listening 20 percent"><div style="flex:40"><b>40%</b>Reading</div><div style="flex:40"><b>40%</b>Grammar</div><div style="flex:20"><b>20%</b>Listening</div></div>
      <p>Reading and grammar decide 80% of your score, so they get most of your practice here. Older guides describe a fourth section, written analysis. The official page no longer lists it.</p></section>
      <section><h2>The practical part</h2><dl class="facts"><div><dt>Format</dt><dd>On a computer, all year</dd></div><div><dt>Fee</dt><dd>150 SAR in the Kingdom, 200 SAR outside it</dd></div><div><dt>Results</dt><dd>3 to 5 working days</dd></div><div><dt>Valid for</dt><dd>3 years</dd></div><div><dt>Change or cancel</dt><dd>Up to 48 hours before</dd></div><div><dt>Bring</dt><dd>National ID or residence permit, passport, or Saudi driving license</dd></div></dl>
      <p class="note">Checked on 26 December 2026 against the <a href="${link}" target="_blank" rel="noopener">official STEP page</a>. Confirm there before you book. ETEC does not list the number of questions or the time limit on that page.</p></section>
      <section><h2>The five steps</h2><div class="levels">${E.STEPS.map(s => `<details ${placed() && E.estimate(S).step.n === s.n ? "open" : ""}><summary><b>${s.n}</b><span>${s.name}</span><small>${s.n === 1 ? "Under 52" : s.from + "–" + s.to}</small></summary><p>${s.can}</p><p><strong>Work on:</strong> ${s.work}</p></details>`).join("")}</div>
      <p class="note">ETEC does not divide scores into levels. These five steps are this site’s own, cut at scores that appear in the university table below.</p></section>
      <section><h2>What a score is worth</h2><p>There is no national pass mark; each university sets its own. This is the table King Saud University uses for graduate admission.</p>
      <table><thead><tr><th>STEP</th><th>IELTS</th><th>TOEFL iBT</th></tr></thead><tbody>${[[100, 7, 94], [97, 6.5, 79], [83, 6, 61], [75, 5.5, 53], [67, 5, 51], [60, 4, 45], [52, 3, 32]].map(r => `<tr><td>${r.join("</td><td>")}</td></tr>`).join("")}</tbody></table>
      <p class="note">Source: <a href="${ksu}" target="_blank" rel="noopener">King Saud University, Graduate Studies</a>, some rows left out. Other universities convert differently, so check your own program.</p></section>
      <section><h2>How this site works</h2><p>The questions are original and written to match the three official sections. They are not leaked or copied exam questions, and no site can honestly promise you the real ones.</p>
      <p>Your score is an estimate from which difficulties you get right. It has not been calibrated against real STEP results, so use it to see direction, and trust the range more than the single number.</p>
      <p>To keep you going, the site uses a daily target, a streak with rest days, your own reason, and a visible gap to the next step. One More Step is not connected to ETEC.</p></section>`;
    }
  };
  function pitch(st, left, due, goal, n) {
    if (n) return `You have already begun, and beginning is the hard part. ${n < E.MIN_DAY ? `${plural(E.MIN_DAY - n, "more question")} fills today’s circle.` : "Today’s circle is filled; finish the set if you can."}`;
    if (st >= 3) return `You have shown up ${st} days in a row. That is who you are now. Fill today’s circle too.`;
    if (due) return `${plural(due, "question")} you missed ${due === 1 ? "is" : "are"} ready for another try. Getting ${due === 1 ? "it" : "them"} right now is what makes ${due === 1 ? "it" : "them"} stick.`;
    if (left !== null && left > 0 && left <= 30) return `The exam is close. A short set today is worth more than a long one the night before.`;
    return `${goal === 5 ? "About 5" : goal === 10 ? "About 10" : "About 20"} minutes, chosen for your step. Just open the first one.`;
  }
  function weakest(est) {
    const g = Object.keys(E.SECTIONS).map(k => ({ k, v: E.SECTIONS[k].w * (100 - est.sections[k].score) })).sort((a, b) => b.v - a.v)[0];
    return `${E.SECTIONS[g.k].name} has the most points left to win for you, counting how much it weighs in the exam.`;
  }
  const unsaved = () => canSave ? "" : `<p class="warn">This browser is not saving your progress, perhaps because of private browsing. Open the site in a normal window to keep it.</p>`;
  function chart(h, target) {
    if (h.length < 2) return `<p>${h.length ? `First reading: <strong>${h[0][1]}</strong>. ` : ""}Practice on another day and a line will appear here.</p>`;
    h = h.slice(-60); const W = 640, H = 220, L = 34, R = 14, T = 14, B = 28, t0 = +new Date(h[0][0]), t1 = +new Date(h[h.length - 1][0]);
    const x = d => L + (W - L - R) * (+new Date(d) - t0) / (t1 - t0 || 1), low = Math.min(48, ...h.map(p => p[1] - 4)), y = v => T + (H - T - B) * (100 - v) / (100 - low);
    const f = d => new Date(d + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" }), z = h[h.length - 1];
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Estimated score from ${h[0][1]} on ${f(h[0][0])} to ${z[1]} on ${f(z[0])}">
      ${[52, 67, 83, 97].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("")}
      ${target ? `<line x1="${L}" x2="${W - R}" y1="${y(target)}" y2="${y(target)}" class="goal"/>` : ""}
      <polyline points="${h.map(p => x(p[0]) + "," + y(p[1])).join(" ")}"/><circle cx="${x(z[0])}" cy="${y(z[1])}" r="6"/>
      <text x="${L}" y="${H - 6}">${f(h[0][0])}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${f(z[0])}</text></svg><p class="note">Horizontal lines mark where steps 2 to 5 begin.${target ? " The thick dashed line is your target." : ""}</p>`;
  }

  function welcome() {
    return `<section class="hero"><h1>Which step are you on?</h1><p>STEP is Saudi Arabia’s English exam for university admission: 40% reading, 40% grammar, 20% listening, scored up to 100. This site finds your step, then moves you up one short session at a time.</p>${stairs(null, 0)}</section>
    <section class="lead"><h2>Set your target</h2>${form(true)}</section>`;
  }
  function form(first) {
    const s = S.setup || { target: 83, goal: 10, date: "", why: "", when: "" }, targets = [...new Set([60, 67, 75, 83, 90, 97, s.target])].sort((a, b) => a - b);
    return `<form id="setup" class="form"><label>Target score<select name="target">${targets.map(t => `<option ${t === s.target ? "selected" : ""}>${t}</option>`).join("")}</select><small>Not sure? Check what your university program asks for.</small></label>
    <label>Exam date, if you have one<input type="date" name="date" value="${s.date}"></label>
    <fieldset><legend>Questions a day</legend><div class="seg">${[5, 10, 20].map(n => `<label><input type="radio" name="goal" value="${n}" ${n === s.goal ? "checked" : ""}><span>${n}</span></label>`).join("")}</div></fieldset>
    <label>When will you practice?<input type="time" name="when" value="${s.when}"><small>People who choose a time follow through more often.</small></label>
    <label class="wide">Why does this score matter to you?<input type="text" name="why" maxlength="160" autocomplete="off" value="${esc(s.why)}" placeholder="I want to start my master’s next year"><small>We show this back to you on the days you need it.</small></label>
    ${first ? `<label class="wide">Last STEP score, if you took it<input type="number" name="known" min="20" max="100" inputmode="numeric"><small>Leave empty to find your step with a short level check.</small></label>` : ""}
    <div class="wide acts"><button class="btn big">${first ? "Save and continue" : "Save plan"}</button>${first ? "" : `<button type="button" class="btn plain" data-ics>Add a daily calendar reminder</button>`}</div><p class="wide" id="plan-msg" role="status"></p></form>`;
  }

  // ---------- Sessions ----------
  let session = null, timer = null, celebrated = null;
  function start(type, sec, level) {
    const est = E.estimate(S), now = new Date();
    const items = type === "place" ? E.placement(S, est, now) : type === "mock" ? E.mock(S, est, now) : type === "section" ? E.section(S, est, sec, level, now) : type === "mistakes" ? E.mistakes(S, now) : E.daily(S, est, type === "quick" ? 5 : (S.setup ? S.setup.goal : 10), now);
    if (!items.length) return;
    S.active = { type, items, picks: items.map(() => null), done: items.map(() => false), i: 0, before: placed() ? est.score : 0, recovered: 0, ends: type === "mock" ? Date.now() + 36e5 : 0, plays: {} };
    save(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
    open();
  }
  function open() { session = S.active; document.body.classList.add("busy"); clearInterval(timer); if (session.ends) timer = setInterval(tick, 1000); question(true); }
  function close() { hush(); clearInterval(timer); session = null; document.body.classList.remove("busy"); }
  function tick() {
    const s = Math.max(0, Math.round((session.ends - Date.now()) / 1000)), el = $("#clock");
    if (el) el.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    if (s === 300) say("Five minutes left");
    if (s <= 0) finish();
  }
  function question(top) {
    const a = session, it = a.items[a.i], q = E.Q[it.id], g = q.group && E.GROUPS[q.group], test = isTest(a.type), done = a.done[a.i], pick = a.picks[a.i], prev = a.i && E.Q[a.items[a.i - 1].id].group;
    const newText = g && prev !== q.group, scroll = $(".passage") ? $(".passage").scrollTop : 0;
    let left = "";
    if (g && g.sec === "reading") left = `<article class="passage" tabindex="0" aria-label="Reading text"><h2>${esc(g.title)}</h2>${g.text.map(p => `<p>${esc(p)}</p>`).join("")}</article>`;
    if (g && g.sec === "listening") {
      const used = a.plays[g.id] || 0, max = test ? 2 : Infinity;
      left = `<div class="audio"><h2>${esc(g.title)}</h2>${"speechSynthesis" in window ? `<button class="btn" data-play ${used >= max ? "disabled" : ""}>${used ? "Play again" : "Play the recording"}</button><p class="note" id="play-msg">${test ? `${plural(max - used, "play")} left.` : "Play it as often as you like."} The voice comes from your device, so turn the sound on.</p>` : `<p>This browser has no voice, so read the script instead.</p>`}
      ${done || !("speechSynthesis" in window) ? script(g) : !test || a.noVoice ? `<details><summary>No sound? Read the script</summary>${script(g)}</details>` : ""}</div>`;
    }
    main.innerHTML = `<div class="sess ${left ? "with" : ""}"><header class="bar-top"><button class="x" data-leave aria-label="Save and leave">Save and leave</button><div class="prog" role="progressbar" aria-label="Questions done" aria-valuemin="0" aria-valuemax="${a.items.length}" aria-valuenow="${a.i}"><i style="width:${100 * (a.i + (done ? 1 : 0)) / a.items.length}%"></i></div><span>${a.i + 1} of ${a.items.length}</span>${a.ends ? `<span id="clock" aria-label="Time left"></span>` : ""}</header>
    <div class="work">${left}<div class="ask"><h1 id="stem">${esc(q.stem).replace("____", `<span class="gap"><span class="sr">blank</span></span>`)}</h1>
      <div class="opts" role="radiogroup" aria-labelledby="stem">${it.ord.map((o, i) => { const c = done && !test ? (o === 0 ? "right" : o === pick ? "wrong" : "off") : ""; return `<button role="radio" aria-checked="${pick === o}" class="opt ${c}" data-opt="${o}" ${done && !test ? "disabled" : ""}><i aria-hidden="true">${"ABCD"[i]}</i><span>${esc(q.opts[o])}${c === "right" ? `<em>Correct answer</em>` : c === "wrong" ? `<em>Your answer</em>` : ""}</span></button>`; }).join("")}</div>
      ${done && !test ? `<div class="why ${pick === 0 ? "ok" : ""}"><strong>${pick === 0 ? "Correct." : "Not this time. It will come back tomorrow."}</strong> ${esc(q.why)}</div>` : ""}
      <div class="acts">${test && a.i ? `<button class="btn plain" data-back>Back</button>` : ""}<button class="btn big" data-next ${pick === null && !(test && a.type === "mock") ? "disabled" : ""}>${!test && !done ? "Check" : a.i === a.items.length - 1 ? "Finish" : pick === null && a.type === "mock" ? "Skip" : "Next"}</button></div></div></div></div>`;
    if (session.ends) tick();
    if (!session) return;
    if (top) { hush(); window.scrollTo(0, 0); $("#stem").tabIndex = -1; $("#stem").focus({ preventScroll: true }); }
    if ($(".passage") && !newText) $(".passage").scrollTop = scroll;
  }
  const script = g => `<div class="script">${g.lines.map(l => `<p>${g.lines.some(x => x[0] !== l[0]) ? `<b>${l[0] === "W" ? "Woman" : "Man"}:</b> ` : ""}${esc(l[1])}</p>`).join("")}</div>`;
  function next() {
    const a = session, test = isTest(a.type);
    if (!test && !a.done[a.i]) {
      if (a.picks[a.i] === null) return;
      const id = a.items[a.i].id, ok = a.picks[a.i] === 0;
      if (E.record(S, id, ok, new Date())) a.recovered++;
      a.done[a.i] = true; snap(); save(); question(false);
      say((ok ? "Correct. " : "Not correct. The answer is " + E.Q[id].opts[0] + ". ") + E.Q[id].why);
      $("[data-next]").focus({ preventScroll: true }); $(".why").scrollIntoView({ block: "nearest" });
      return;
    }
    if (test) a.done[a.i] = a.picks[a.i] !== null;
    if (a.i === a.items.length - 1) return finish();
    a.i++; save(); question(true);
  }
  function snap() { if (placed()) S.hist[E.key(new Date())] = E.estimate(S).score; }
  function finish() {
    const a = session, test = isTest(a.type), now = new Date();
    if (test) { a.items.forEach((it, i) => { if (a.picks[i] !== null) E.record(S, it.id, a.picks[i] === 0, now); }); snap(); }
    const est = E.estimate(S), right = a.picks.filter(p => p === 0).length;
    if (test) S.tests.push({ t: +now, type: a.type, right, n: a.items.length, score: est.score });
    S.active = null; save(); close(); celebrated = { a, right, est }; result();
  }
  function result() {
    const { a, right, est } = celebrated, n = a.items.length, t = today(), st = E.streak(S.days, new Date()), up = a.before && est.score > a.before, climbed = a.before && est.step.n > E.stepOf(a.before).n;
    const head = a.type === "place" ? `You are on step ${est.step.n}: ${est.step.name}` : climbed ? `You reached step ${est.step.n}: ${est.step.name}` : up ? `Up ${plural(est.score - a.before, "point")} to ${est.score}` : `${right} of ${n} correct`;
    const bits = [];
    if (a.type !== "place" && (up || climbed)) bits.push(`${right} of ${n} correct.`);
    if (a.recovered) bits.push(`You got ${plural(a.recovered, "question")} right that you had missed before. That is learning you can count.`);
    if (a.type === "place") bits.push(`${right} of ${n} correct, for an estimated score between ${est.lo} and ${est.hi}. ${est.step.can} ${est.step.n < 5 ? "Work on this next: " + est.step.work.charAt(0).toLowerCase() + est.step.work.slice(1) : ""}`);
    else if (!up && right < n * .6) bits.push("A hard set. The ones you missed are saved and will come back when they are most useful, which is how the next set gets easier.");
    if (t >= E.MIN_DAY && a.type !== "place") bits.push(st > 1 ? `Today’s circle is filled. ${st} days in a row.` : "Today’s circle is filled. Tomorrow makes it a streak.");
    if (S.setup && S.setup.target > est.score) bits.push(`${plural(S.setup.target - est.score, "point")} to your target of ${S.setup.target}.`);
    const secs = isTest(a.type) ? Object.keys(E.SECTIONS).map(k => { const ix = a.items.map((it, i) => i).filter(i => E.Q[a.items[i].id].sec === k); return `<li><b>${ix.filter(i => a.picks[i] === 0).length} of ${ix.length}</b> ${E.SECTIONS[k].name}</li>`; }).join("") : "";
    const wrong = a.items.map((it, i) => [E.Q[it.id], a.picks[i]]).filter(x => x[1] !== 0);
    main.innerHTML = `<section class="hero pop"><h1 tabindex="-1">${head}</h1><p>${bits.join(" ")}</p>${stairs(est, S.setup && S.setup.target)}${secs ? `<ul class="secs">${secs}</ul>` : ""}</section>
      <div class="acts center"><a class="btn big" href="#today">${a.type === "place" ? "See today’s plan" : "Done"}</a>${a.type !== "place" ? `<button class="btn plain" data-start="quick">One more: 5 questions</button>` : ""}</div>
      ${wrong.length ? `<section><h2>Look at these once more</h2><div class="levels">${wrong.map(([q, p]) => `<details><summary><span>${esc(q.stem)}</span></summary>${q.group ? `<p class="note">From “${esc(E.GROUPS[q.group].title)}”</p>` : ""}<p><strong>${esc(q.opts[0])}</strong>${p !== null ? `, not “${esc(q.opts[p])}”` : " (you skipped it)"}. ${esc(q.why)}</p></details>`).join("")}</div></section>` : ""}`;
    window.scrollTo(0, 0); $("h1", main).focus({ preventScroll: true });
  }

  // ---------- Voice ----------
  let voices = [], run = 0;
  if ("speechSynthesis" in window) { const get = () => voices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); get(); speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", get); }
  const hush = () => { run++; if ("speechSynthesis" in window) speechSynthesis.cancel(); };
  // Clearest voices first; the names cover Apple, Google and Microsoft devices
  const LIKE = { W: ["samantha", "google us english", "google uk english female", "jenny", "aria", "zira", "karen", "moira", "tessa", "hazel", "susan"], M: ["daniel", "aaron", "arthur", "google uk english male", "guy", "ryan", "david", "mark", "george", "gordon", "rishi", "alex", "fred"] };
  function voiceFor(who) {
    for (const n of LIKE[who]) { const v = voices.find(v => v.name.toLowerCase().replace(/^microsoft /, "").startsWith(n)); if (v) return v; }
    return voices.find(v => /en[-_](US|GB)/i.test(v.lang)) || voices[0];
  }
  function play() {
    const a = session, g = E.GROUPS[E.Q[a.items[a.i].id].group], btn = $("[data-play]"); hush(); const me = run;
    // Short pieces, because some browsers cut long speech off
    const parts = g.lines.flatMap(l => l[1].match(/[^.?!]+[.?!]+/g).map(t => [l[0], t.trim()])), female = voiceFor("W"), male = voiceFor("M");
    let i = 0, begun = false;
    btn.disabled = true; btn.textContent = "Playing…";
    const fail = () => { if (me !== run) return; hush(); a.noVoice = true; question(false); const p = $("#play-msg"); if (p) p.textContent = "The voice did not start on this device. Open the script below instead."; };
    const guard = setTimeout(() => { if (!begun) fail(); }, 6000);
    (function step() {
      if (me !== run) return clearTimeout(guard);
      if (i >= parts.length) { clearTimeout(guard); if (!begun) return fail(); save(); question(false); return; }
      const [who, t] = parts[i++], u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = [0, .85, .9, .95, 1, 1][g.level];
      const v = who === "W" ? female : male; if (v) { u.voice = v; u.lang = v.lang; } if (female === male) u.pitch = who === "W" ? 1.15 : .8;
      u.onstart = () => { if (!begun) { begun = true; clearTimeout(guard); a.plays[g.id] = (a.plays[g.id] || 0) + 1; save(); } };
      u.onend = () => setTimeout(step, 180); u.onerror = e => { if (me !== run || /interrupted|canceled/.test(e.error)) return; clearTimeout(guard); fail(); };
      window._utterance = u; speechSynthesis.speak(u);
    })();
  }

  // ---------- Actions ----------
  function download(name, type, text) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  function reminder() {
    const [h, m] = (S.setup.when || "20:00").split(":"), d = E.key(E.addDays(new Date(), 1)).replace(/-/g, ""), url = location.origin + location.pathname;
    download("one-more-step.ics", "text/calendar", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//One More Step//EN", "BEGIN:VEVENT", "UID:" + Date.now() + "@one-more-step", "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""), `DTSTART:${d}T${h}${m}00`, "DURATION:PT10M", "RRULE:FREQ=DAILY" + (daysLeft() > 0 ? ";UNTIL=" + S.setup.date.replace(/-/g, "") + "T235959" : ""), "SUMMARY:STEP practice: " + S.setup.goal + " questions", "URL:" + url, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:STEP practice", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n"));
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("button,a"); if (!b) return; const d = b.dataset;
    if (d.start) { if (d.start === "place" && S.active && S.active.type === "place") return open(); if (S.active && !confirm("Leave the session you started? Checked answers stay saved.")) return; return start(d.start); }
    if (d.sec) { if (S.active && !confirm("Leave the session you started? Checked answers stay saved.")) return; return start("section", d.sec, +d.level); }
    if ("resume" in d) return open();
    if ("drop" in d) { S.active = null; save(); return render(); }
    if ("ics" in d) { readForm($("#setup")); return reminder(); }
    if ("export" in d) { download("one-more-step-" + E.key(new Date()) + ".json", "application/json", JSON.stringify(S)); $("#backup-msg").textContent = "Backup saved to your downloads."; return; }
    if ("reset" in d) { if (confirm("Erase all progress in this browser? This cannot be undone.")) { S = blank(); save(); location.hash = "today"; render(); } return; }
    // The address does not change when a result is on screen, so redraw the page ourselves
    const to = b.getAttribute("href"); if (to && to[0] === "#" && to !== "#main") { if (to === (location.hash || "#today")) { e.preventDefault(); render(); window.scrollTo(0, 0); } return; }
    if (!session) return;
    if ("leave" in d) { save(); close(); return render(); }
    if ("play" in d) return play();
    if (d.opt) return choose(+d.opt);
    if ("back" in d) { session.done[session.i] = session.picks[session.i] !== null; session.i--; save(); return question(true); }
    if ("next" in d) return next();
  });
  function choose(o) {
    if (session.done[session.i] && !isTest(session.type)) return;
    session.picks[session.i] = o; save();
    // Update in place so audio, focus and scrolling are not disturbed
    $$(".opt").forEach(x => x.setAttribute("aria-checked", +x.dataset.opt === o));
    const n = $("[data-next]"); n.disabled = false; if (n.textContent === "Skip") n.textContent = "Next";
  }
  document.addEventListener("keydown", e => {
    if (!session || e.metaKey || e.ctrlKey || e.altKey) return;
    const i = "abcd".indexOf(e.key.toLowerCase()), j = "1234".indexOf(e.key), k = i >= 0 ? i : j;
    if (k >= 0 && e.key.length === 1) { const b = $$(".opt")[k]; if (b && !b.disabled) { b.focus({ preventScroll: true }); choose(+b.dataset.opt); } }
    if (/^Arrow(Up|Down)$/.test(e.key) && e.target.closest(".opts")) { e.preventDefault(); const l = $$(".opt"), n = l[(l.indexOf(e.target.closest(".opt")) + (e.key === "ArrowDown" ? 1 : 3)) % 4]; n.focus(); choose(+n.dataset.opt); }
    if (e.key === "Enter" && !e.target.closest("button:not(.opt),summary")) { const b = $("[data-next]"); if (b && !b.disabled) { e.preventDefault(); next(); } }
  });
  function readForm(f) {
    const v = new FormData(f), known = Number(v.get("known"));
    S.setup = { target: Number(v.get("target")), goal: Number(v.get("goal")), date: v.get("date") || "", when: v.get("when") || "", why: (v.get("why") || "").trim() };
    if (known) { S.known = known; snap(); }
    save();
  }
  document.addEventListener("submit", e => { if (e.target.id !== "setup") return; e.preventDefault(); const first = !S.setup; readForm(e.target); if (first) { render(); window.scrollTo(0, 0); } else $("#plan-msg").textContent = "Plan saved."; });
  document.addEventListener("change", async e => {
    if (!("import" in e.target.dataset) || !e.target.files[0]) return;
    let d = null; try { d = clean(JSON.parse(await e.target.files[0].text())); } catch (x) { }
    e.target.value = "";
    if (!d) { $("#backup-msg").textContent = "That file is not a One More Step backup. Choose the .json file you saved from this page."; return; }
    if (S.answers.length && !confirm(`Replace the ${plural(S.answers.length, "answer")} here with the ${plural(d.answers.length, "answer")} in the backup?`)) return;
    S = d; save(); render(); $("#backup-msg").textContent = "Backup opened. Your progress is here now.";
  });
  window.addEventListener("storage", e => { if (e.key === KEY && !session) { load(); render(); } });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !session && !celebrated && !$("#setup")) render(); });

  function render() {
    celebrated = null;
    const p = pages[location.hash.slice(1)] ? location.hash.slice(1) : "today";
    main.innerHTML = `<div class="page ${p}">${pages[p]()}</div>`;
    $$("#nav nav a").forEach(a => a.getAttribute("href") === "#" + p ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  }
  window.addEventListener("hashchange", () => { if (location.hash === "#main") return; if (session) { save(); close(); } render(); window.scrollTo(0, 0); });
  render();
})();
