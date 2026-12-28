const SKILL = process.env.SKILL ?? "t_chain", LOW = process.env.LOW ?? "b_exp_neg", PAPER = process.env.PAPER;
const until = async (p, t) => { for (let i = 0; i < 6; i++) { const s = await p.session(); if (s.now?.t === t) return s; await p.solve(); } throw new Error(`never came to ${t}`); };
/** The first n skills of limits and derivatives, learnt long ago. */
const old = (p, n) => p.page.evaluate(async (n) => {
  const d = await import("/src/data.ts"), log = await import("/src/learn/log.ts"), g = await d.loadGraph(), ids = g.gates.filter((t) => "LT".includes(t.strand)).flatMap((t) => t.skills).filter((k) => g.byId.get(k).qs.some((q) => q.n > 2)).slice(0, n);
  for (const k of ids) { const q = await d.loadQuestion(g.byId.get(k).qs.find((q) => q.n > 2).id); for (const v of [0, 1, 2]) log.record({ id: `old-${k}-${v}`, t: Date.now() - 100 * 864e5 + v * 6e4, q: q.id, v, item: q.v[v], skills: [k], out: "right", first: "right", help: 0, tries: 1, ms: 25000, mode: "check", labelled: false }); }
  return ids;
}, n);
/** Solves what is on the screen; a kind the script cannot answer by way of the modules, away from the page, which saves its own work when it closes. */
const pass = async (p, fast = false) => {
  const a = (await p.session()).now, v = await p.item();
  if (a.t !== "problem" || (v.a && !fast && a.mode !== "check")) return p.solve();
  await p.page.evaluate(() => { location.hash = "#/"; }); await p.wait(300);
  await p.page.evaluate(async () => { const log = await import("/src/learn/log.ts"), d = await import("/src/data.ts"), s = log.session(), n = s.now, q = await d.loadQuestion(n.q), x = { id: `m${Date.now()}`, t: Date.now(), q: n.q, v: n.v, item: q.v[n.v], skills: n.skills, mode: n.mode, labelled: n.labelled, out: "right", first: "right", help: 0, tries: 1, ms: 25000 }; log.record(x); log.setSession(await (await import("/src/learn/plan.ts")).advance(await d.loadGraph(), s, x)); location.hash = "#/latihan"; });
  await p.wait(700);
};
/** Everything that a skill rests on can be done, the basic ones slowly. */
const slowly = (p, id) => p.page.evaluate(async (id) => {
  const d = await import("/src/data.ts"), log = await import("/src/learn/log.ts"), g = await d.loadGraph(), ids = new Set(), add = (k) => { if (!ids.has(k)) { ids.add(k); g.byId.get(k).req.forEach(add); } };
  g.byId.get(id).req.forEach(add); (g.byId.get(id).drill ?? []).forEach(add);
  for (const k of ids) { const n = g.byId.get(k), qid = n.auto?.q[0] ?? n.qs.find((q) => q[2] > 2)?.[0] ?? n.qs[0].id ?? n.qs[0][0], q = await d.loadQuestion(qid.id ?? qid);
    for (let v = 0; v < 4; v++) log.record({ id: `s-${k}-${v}`, t: Date.now() - 2 * 864e5 + v * 6e4, q: q.id, v: v % q.v.length, item: q.v[v % q.v.length], skills: [k], out: "right", first: "right", help: 0, tries: 1, ms: 3e4, mode: "practice", labelled: false, ...(n.auto ? { think: n.auto.s * 2300 } : {}) }); }
  log.setProfile({ target: { topics: [g.byId.get(id).topic] } });
}, id);
export default {
  /** The end of the first test and the short questions after it: quick, slow, wrong and left halfway; then the result, Home and the basic skills. */
  async speed(p) {
    const KEY = "calc-trainer.probe.v1:tes", run = () => p.page.evaluate((k) => JSON.parse(localStorage[k]), KEY);
    await p.page.evaluate(async (KEY) => {
      const d = await import("/src/data.ts"), { Engine } = await import("/src/engine.ts"), g = await d.loadGraph(), e = new Engine(d.probeNodes(g, { calc: 1 }), g.combos, { seed: 5 }), events = [];
      for (let i = 0; i < 25 && !e.done(); i++) { const k = e.next(), v = (await d.loadQuestion(k.q.id)).v[0], out = i % 8 === 7 ? "wrong" : "right"; e.answer(k, out, undefined, 2e4); events.push({ q: k.q.id, uses: k.uses, out, guess: e.events.at(-1).guess, v: 0, item: v, ms: 2e4, think: 9e3, ...(v.o ? { choice: 0 } : { typed: ["1"] }) }); }
      events.pop(); // one is left to answer
      localStorage[KEY] = JSON.stringify({ seed: 5, started: Date.now() - 9e5, events, done: false, calc: 1 });
    }, KEY);
    await p.goto("#/cek"); await p.page.waitForSelector(".probe .q"); await p.shot("last-of-test"); await p.click("Belum tahu"); await p.page.waitForSelector(".probe .go"); await p.shot("intro");
    const last = (await run()).events.at(-1); console.log("last", last.ms, last.think, (await run()).events.length);
    await p.click("Mulai");
    let i = 0;
    for (; i < 30; i++) {
      const x = await p.page.evaluate(async (KEY) => {
        const d = await import("/src/data.ts"), { rng } = await import("/src/engine.ts"), { learner } = await import("/src/learn/model.ts"), { nextQuick } = await import("/src/speed.ts"), g = await d.loadGraph(), s = JSON.parse(localStorage[KEY]), n = s.quick?.length ?? 0;
        const { q } = nextQuick(g, (await learner(g)).known, s); if (!q || s.paced) return null; const it = await d.loadQuestion(q), r = rng(s.seed + n * 7919 + 13); return { q, n, ...it.v[Math.floor(r() * it.v.length)] };
      }, KEY);
      if (!x) break;
      if (i === 3) { await p.page.locator("md-icon-button").first().click(); await p.wait(900); await p.shot("left-home"); await p.goto("#/cek/cepat"); await p.page.waitForSelector(".probe .go"); await p.shot("back"); await p.click("Lanjutkan"); }
      if (i < 2 || x.o) await p.shot(`q${i}`);
      if (i === 4) await p.wait(16000);
      if (x.o) { await p.page.locator(".opt").first().click(); await p.click("Jawab"); }
      else {
        await p.page.waitForSelector(".probe math-field");
        await p.page.evaluate((vs) => { const f = [...document.querySelectorAll(".probe math-field")]; vs.forEach((v, i) => { f[i].setValue(v); f[i].dispatchEvent(new Event("input", { bubbles: true, composed: true })); }); }, i === 5 ? x.a.map(() => "77") : x.a);
        await p.page.keyboard.press("Enter");
      }
      await p.page.waitForFunction(([k, n]) => (JSON.parse(localStorage[k]).quick?.length ?? 0) > n, [KEY, x.n]); await p.wait(350);
    }
    console.log(i, (await run()).quick.map((x) => `${x.q} ${x.out} ${x.think}`).join(", "));
    await p.page.waitForSelector(".res, .basics"); await p.wait(500); await p.page.evaluate(() => scrollTo(0, 1e5)); await p.shot("result"); console.log("paced", (await run()).paced, await p.page.evaluate(() => location.hash));
    await p.goto("#/keterampilan"); await p.shot("basics"); await p.goto("#/"); await p.shot("home");
    console.log("tasks", await p.page.evaluate(async () => (await import("/src/learn/log.ts")).day()?.tasks.map((t) => t.kind).join(" ")));
  },
  /** A warm-up before a lesson: right answers, one skill missed twice, the result, the lesson, and what the pages show after it. */
  async warmup(p) {
    await slowly(p, SKILL); await p.wait(2500); await p.page.reload(); await p.wait(1500); await p.shot("home");
    await p.begin({ t: "task", id: await p.page.evaluate(async () => (await import("/src/learn/log.ts")).day().tasks.find((t) => t.kind === "warm").id) }); await p.shot("first");
    let lost = "", misses = 0;
    for (let i = 0; i < 20; i++) {
      const s = await p.session(), a = s.now; if (a.t !== "problem" || a.mode !== "warm") break;
      const v = await p.item(), k = a.skills[0], n = s.done.length;
      if (i === 1) lost = k;
      if (i && k === lost && misses < 2) {
        misses++;
        if (v.a) { await p.type(v.a.map(() => "77"), v.a.length === 1); await p.enter(); } else await p.page.locator(".k .opt").filter({ visible: true }).nth(0).evaluate((b, i) => b.parentElement.children[i].click(), v.o.map((_, i) => i).sort((a, b) => (v.o[a] < v.o[b] ? -1 : 1)).findIndex((o) => o !== v.ok && o !== 0));
        await p.shot(`miss-${misses}`); await p.enter(); await p.wait(400); continue;
      }
      if (i < 2 || v.o) await p.shot(`q${i}-${v.kind}`);
      if (v.a) { await p.type(v.a, v.a.length === 1); await p.page.keyboard.press("Enter"); } else await p.page.evaluate(() => document.querySelector(".k .opt")?.click());
      if (i < 3) { await p.page.waitForTimeout(80); await p.page.screenshot({ path: `${p.out}/warmup-right-${i}.png` }); }
      for (let j = 0; j < 20 && (await p.session()).done.length === n; j++) { await p.wait(200); if (await p.page.locator(".fixed").count()) { await p.enter(); break; } }
      await p.wait(500);
    }
    console.log((await p.attempts()).filter((x) => x.mode === "warm").map((x) => `${x.skills[0]} ${x.first} ${x.think}`).join("\n"));
    await p.shot("result"); await p.enter(); await p.wait(700); await p.shot("then"); console.log("then", (await p.session()).now.t);
    await p.goto("#/"); await p.shot("home-after"); await p.goto("#/kemajuan"); await p.shot("progress"); await p.goto("#/keterampilan"); await p.shot("basics"); await p.goto(`#/materi/${lost}`); await p.shot("skill");
  },
  /** Many skills due: the badge, everything reviewed in one go, nothing left. */
  async backlog(p) {
    const nav = () => p.page.locator("nav .due").allTextContents();
    await old(p, 12); await p.wait(800); await p.page.reload(); await p.wait(1500); console.log("badge", await nav()); await p.shot("home");
    await p.goto("#/kemajuan"); await p.shot("progress"); await p.click("Ulang semua"); await p.wait(700); await p.shot("review");
    let n = 0;
    for (; n < 30; n++) { const s = await p.session(); if (s.ended) break; await pass(p, true); if (n === 2) { await p.shot("review-later"); await p.goto("#/kemajuan"); console.log("badge", await nav()); await p.goto("#/latihan"); } }
    await p.shot("end"); await p.goto("#/kemajuan"); await p.shot("progress-after"); console.log("problems", n, "badge", await nav()); await p.goto("#/"); await p.shot("home-after");
  },
  /** Fill-ins with one slow step: the times beside the steps and the note. */
  async pace(p) {
    await slowly(p, SKILL); await p.begin({ t: "skill", id: SKILL });
    for (let i = 0; i < 15 && (await p.session()).now.t === "learn"; i++) { await p.page.locator(".pv md-filled-button").filter({ visible: true }).last().click(); await p.wait(700); }
    const v = await p.item(), n = (await p.session()).done.length;
    for (let i = 0; i < 12; i++) {
      const y = await p.session(); if (y.done.length > n) break;
      const st = v.st[y.draft?.steps ?? y.now.blanks[0]]; if (!i || st.k) await p.wait(+(process.env.SLOW ?? 24000)); await p.type([st.a], true); await p.enter();
      if (await p.page.locator(".took").count()) break;
    }
    await p.shot("times"); console.log(JSON.stringify((await p.attempts()).at(-1).pace));
  },
  /** A warm-up left in the middle, "I don't know", and a warm-up of one skill to its end, by keyboard. */
  async single(p) {
    await slowly(p, SKILL); await p.wait(1500); await p.begin({ t: "warm", id: LOW });
    const v = await p.item(); await p.click("Belum tahu"); await p.shot("unknown"); await p.page.reload(); await p.wait(1500); await p.shot("unknown-reloaded"); await p.enter(); await p.wait(500);
    await p.page.reload(); await p.wait(1500);
    for (let i = 0; i < 9; i++) { const s = await p.session(); if (s.now.t !== "problem") break; const v = await p.item(); await p.type(v.a, v.a.length === 1); await p.page.keyboard.press("Enter"); await p.wait(1700); }
    await p.shot("result"); console.log((await p.attempts()).filter((x) => x.mode === "warm").map((x) => `${x.first} ${x.out} ${x.think}`).join(", "));
    await p.enter(); await p.wait(900); await p.shot("skill"); console.log(p.page.url());
  },
  /** Explanation, example, fill-ins, alone, the end. */
  async lesson(p) {
    await p.begin({ t: "skill", id: SKILL });
    await p.shot("learn"); await p.enter(); await p.shot("example"); await p.click("Kenapa?"); await p.shot("why");
    let s = await p.session();
    for (let i = 0; i < 15 && (await p.session()).now.t === "learn"; i++) { await p.page.locator(".pv md-filled-button").filter({ visible: true }).last().click(); await p.wait(700); }
    await p.shot("guided"); await p.type(["7"], true); await p.enter(); await p.shot("guided-wrong");
    await p.solve(); await p.shot("guided-2");
    await until(p, "problem"); await p.shot("practice");
    for (let i = 0; i < 6; i++) { const v = await p.item(); await p.right(v); await p.shot(`right-${i}`); await p.enter(); s = await p.session(); if (s.ended) break; }
    await p.shot("end");
  },
  /** A lesson that does not get there: three problems with a mistake in the second, something else the same day, the skill again two days later. */
  async unfinished(p) {
    if (process.env.TOPIC) { await p.page.evaluate(async (t) => (await import("/src/learn/log.ts")).setProfile({ target: { topics: [t] } }), process.env.TOPIC); await p.page.reload(); await p.wait(1200); }
    await p.goto("#/"); await p.page.locator(".today md-filled-button.full").click(); await p.wait(1200);
    const first = (await p.session()).queue[0].skills[0], tasks = () => p.page.evaluate(async () => (await import("/src/learn/log.ts")).day()?.tasks.map((t) => `${t.kind}:${t.skills[0]}:${t.why.t}${t.done ? ":done" : ""}`).join(" "));
    await until(p, "problem");
    for (let i = 0; i < 3; i++) {
      const v = await p.item(); await p.shot(`alone-${i + 1}`);
      if (i === 1) { await p.type(v.a.map(() => "77"), v.a.length === 1); await p.enter(); }
      await p.right(v); await p.shot(`answered-${i + 1}`); await p.enter();
    }
    console.log("after three:", (await p.session()).queue?.[0]?.id); if ((await p.session()).queue?.[0]?.skills[0] === first && (await p.session()).queue[0].kind === "lesson") throw new Error("the lesson goes on");
    for (let i = 0; i < 12 && !(await p.session()).ended; i++) await pass(p, true);
    await p.shot("end"); console.log("same day:", await tasks());
    const later = async (days) => { await p.goto("#/"); await p.page.evaluate(async () => { const log = await import("/src/learn/log.ts"); log.setDay({ ...log.day(), date: "2000-01-01" }); }); if (days) await p.page.clock.setFixedTime(Date.now() + days * 864e5); await p.page.reload(); await p.wait(1500); };
    await later(0); await p.shot("home-same-day"); console.log("more today:", await tasks());
    await later(2); await p.shot("home-later"); console.log("two days later:", await tasks());
  },
  /** A day with skills due again: their problems come between those of the new skill. */
  async today(p) {
    const due = await old(p, +(process.env.DUE ?? 4));
    await p.wait(800); await p.page.reload(); await p.wait(1500); await p.shot("home");
    await p.page.locator(".today md-filled-button.full").click(); await p.wait(1200);
    const seen = [];
    for (let i = 0; i < 25; i++) {
      const s = await p.session(), a = s.now; if (s.ended || !a) break;
      seen.push(`${a.t === "problem" ? a.mode : a.t}:${a.skill ?? a.skills.join("+")}`);
      if (a.mode === "review" || i < 6) await p.shot(`${i}-${a.mode ?? a.t}`);
      await pass(p);
      if ((await p.session()).done.length <= s.done.length) throw new Error(`stuck: ${seen.join(" ")}`);
      if (i === 3) { await p.goto("#/"); await p.shot("home-between"); await p.page.locator(".today md-filled-button.full").click(); await p.wait(1000); }
    }
    console.log("due:", due.join(" ")); console.log(seen.join("\n")); await p.shot("end"); await p.goto("#/"); await p.shot("home-after");
  },
  /** One field for the answer; after a mistake the steps, with their left sides written. Q=<question>/<version> picks another one. */
  async steps(p) {
    const rows = () => p.page.evaluate(() => [...document.querySelectorAll(".ws .mi-item")].map((e) => `${e.querySelector(".ws-name")?.innerText ?? ""}[${e.querySelector(".ws-label .katex-mathml annotation")?.textContent ?? ""}] ${e.querySelector("math-field").value}${e.querySelector(".ws-mark md-icon") ? " ok" : ""}${e.classList.contains("ws-active") ? " <" : ""}`));
    const put = async (x) => { await p.type([x], true); await p.enter(); console.log(x, "->", (await rows()).join(" | "), "::", await p.page.evaluate(() => document.querySelector(".hear")?.innerText.replace(/\s+/g, " ") ?? "")); };
    const q = process.env.Q ?? "i_area_y.3/0"; await p.goto(`#/soal/${q}`); await p.wait(1800); await p.shot("start");
    const v = await p.page.evaluate(async (q) => { const [id, n] = q.split("/"); return (await (await import("/src/data.ts")).loadQuestion(id)).v[+n]; }, q);
    if (await p.page.getByText("Tulis langkah").count()) throw new Error("steps offered before a mistake");
    await put(v.bad?.[0]?.[0] ?? "7"); await p.shot("wrong");
    await p.click("Tulis langkah"); await p.shot("open"); console.log("open:", (await rows()).join(" | "));
    await put("7y"); await p.shot("step-wrong");
    await p.click("Petunjuk"); await p.shot("hint"); await p.page.reload(); await p.wait(1800); console.log("reloaded:", (await rows()).join(" | ")); await p.shot("reloaded");
    for (const s of v.st.slice(0, -1).filter((s) => s.a && s.l)) await put(s.a);
    await p.shot("steps-done"); await put(v.a[0]); await p.shot("right");
    if (!/Benar/.test(await p.page.evaluate(() => document.querySelector(".pv-dock")?.innerText ?? ""))) throw new Error("the right answer did not end the question");
    const a = (await p.attempts()).at(-1); console.log(JSON.stringify({ first: a.first, out: a.out, tries: a.tries, help: a.help, lines: a.lines }));
  },
  /** Everything that can be said about a wrong answer, and the ways to get help. */
  async help(p) {
    await p.begin({ t: "skill", id: SKILL }); await until(p, "problem");
    const v = await p.item();
    await p.type([v.bad?.[0]?.[0] ?? "7"]); await p.enter(); await p.shot("known-wrong");
    await p.page.reload(); await p.wait(1500); await p.shot("reloaded");
    for (let i = 1; i <= 5; i++) { if (i === 1) await p.click("Petunjuk"); else { const b = p.page.locator(".card.hint .more md-filled-tonal-button"); console.log("next hint:", await b.innerText()); await b.click(); await p.wait(700); } await p.shot(`hint-${i}`); if (await p.page.locator(".pv-sheet").count()) await p.click("Kembali ke soal"); }
    await p.click("Aku bingung"); await p.shot("stuck"); await p.click("Tidak paham soalnya"); await p.shot("alike");
    await p.page.locator(".pv-menu md-icon-button").click(); await p.shot("menu"); await p.page.keyboard.press("Escape");
    await p.click("Kunci"); await p.shot("key"); await p.click("Semua"); await p.shot("key-all"); await p.click("Soal baru"); await p.shot("fresh");
  },
  /** A problem left for a lower skill, a reload inside it, and back to the same line. */
  async detour(p) {
    await p.begin({ t: "skill", id: SKILL }); await until(p, "problem");
    const v = await p.item(), before = await p.session();
    await p.type([v.st?.[0].a ?? v.a[0]]); await p.enter(); await p.shot("first-line");
    await p.click("Aku bingung"); await p.click("Macet di hitungannya"); await p.shot("offer");
    if (await p.page.locator(".card.stop").count()) await p.click("Latihan 3 menit");
    else await p.page.evaluate(() => 0);
    await p.wait(600); await p.shot("detour"); await p.page.reload(); await p.wait(1500); await p.shot("detour-reloaded");
    for (let i = 0; i < 8 && (await p.session()).open.length; i++) { await p.solve(); await p.shot(`detour-${i}`); }
    const s = await p.session(); console.log("same problem:", s.now.q === before.now.q && s.now.v === before.now.v, JSON.stringify(s.draft.lines));
    await p.shot("back");
  },
  /** The card of a detour: X, a pull, a tap on what is under it and the browser's back button all lead to the problem. */
  async card(p) {
    const SK = "t_chain", at = async () => { const s = await p.session(); return `${s.open.length} deep, ${await p.page.evaluate(() => `${location.hash} pv=${history.state?.pv ?? 0}`)}`; };
    const deep = async () => { await p.goto("#/"); await p.wait(300); await p.page.evaluate(async () => { const log = await import("/src/learn/log.ts"), plan = await import("/src/learn/plan.ts"), d = await import("/src/data.ts"), g = await d.loadGraph(), s = log.session(), k = s.now.skills?.[0] ?? s.now.skill, w = g.nodes.find((x) => x.les && x.id !== k).id; log.setSession(await plan.detour(g, s, w, s.draft ?? { lines: [], at: 0, help: 0, steps: 0, tries: 0, ms: 0 })); }); await p.goto("#/latihan"); await p.wait(1800); };
    await p.goto("#/"); await p.begin({ t: "skill", id: SK }); await until(p, "problem"); const q = (await p.session()).now.q;
    const same = async (how) => { const s = await p.session(), ok = !s.open.length && s.now.q === q && (await p.page.evaluate(() => location.hash)) !== "#/"; console.log(how, "->", await at(), ok ? "ok" : "WRONG"); if (!ok) throw new Error(how); };
    const drag = async (dy, steps) => { const b = await p.page.locator(".pv:last-of-type .pv-bar h1").boundingBox(); await p.page.mouse.move(b.x + 20, b.y + 10); await p.page.mouse.down(); await p.page.mouse.move(b.x + 20, b.y + 10 + dy, { steps }); await p.wait(120); if (dy > 60) await p.shot("pulled"); await p.page.mouse.up(); await p.wait(900); };
    await deep(); console.log("open:", await at()); await p.shot("card"); await drag(30, 6); if (!(await p.session()).open.length) throw new Error("a small pull closed it"); console.log("small pull ->", await at());
    await p.page.locator(".pv:last-of-type .pv-bar md-icon-button").first().click(); await p.wait(900); await same("X"); await p.shot("back");
    await deep(); await drag(260, 12); await same("pull");
    await deep(); await p.page.goBack(); await p.wait(900); await same("browser back");
    await deep(); await p.page.locator(".strip").click(); await p.wait(900); await same("tap under it");
    await p.page.locator(".pv-bar md-icon-button").first().click(); await p.wait(900); console.log("X on the problem ->", await p.page.evaluate(() => location.hash));
  },
  /** A whole paper. */
  async mock(p) {
    const id = PAPER ?? (await p.page.evaluate(async () => (await (await import("/src/data.ts")).loadGraph()).quizzes[0].id));
    await p.begin({ t: "mock", id }); await p.shot("start");
    const n = (await p.session()).mock.items.length;
    for (let i = 0; i < n - 1; i++) {
      const v = await p.page.evaluate(async (i) => { const s = (await import("/src/learn/log.ts")).session(), x = s.mock.items[i], q = await (await import("/src/data.ts")).loadQuestion(x.q); return q.v[x.v % q.v.length]; }, i);
      if (v.a) await p.type(i === 1 ? ["7"] : v.a);
      if (i === 1) await p.shot("second");
      await p.page.locator(".nums button").nth(i + 1).click(); await p.wait(700);
    }
    await p.page.reload(); await p.wait(1500); await p.shot("reloaded");
    await p.page.locator(".pv-bar md-text-button").click(); await p.shot("confirm"); await p.page.locator(".pv-ask md-text-button").last().click(); await p.wait(900); await p.shot("result");
    await p.page.locator(".marks button:not([disabled])").nth(1).click(); await p.shot("mark"); await p.page.keyboard.press("Escape"); await p.wait(500);
    await p.click("Perbaiki"); await p.shot("fix");
  },
};
