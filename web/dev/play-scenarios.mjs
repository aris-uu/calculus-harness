const SKILL = process.env.SKILL ?? "t_chain", LOW = process.env.LOW ?? "b_exp_neg", PAPER = process.env.PAPER;
const until = async (p, t) => { for (let i = 0; i < 6; i++) { const s = await p.session(); if (s.now?.t === t) return s; await p.solve(); } throw new Error(`never came to ${t}`); };
/** n skills from the start of the course, learnt long ago. */
const old = (p, n) => p.page.evaluate(async (n) => {
  const d = await import("/src/data.ts"), log = await import("/src/learn/log.ts"), g = await d.loadGraph(), ids = g.gates.filter((t) => t.course === "MA1101").sort((a, b) => a.week - b.week).flatMap((t) => t.skills).filter((k) => g.byId.get(k).qs.some((q) => q.n > 2)).slice(0, n);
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
export default {
  /** Many skills due: the badge, everything reviewed in one go, nothing left. */
  async backlog(p) {
    const nav = () => p.page.locator("nav .due").allTextContents();
    await old(p, 12); await p.wait(800); await p.page.reload(); await p.wait(1500); console.log("badge", await nav()); await p.shot("home");
    await p.goto("#/kemajuan"); await p.shot("progress"); await p.click("Ulang semua"); await p.wait(700); await p.shot("review");
    let n = 0;
    for (; n < 30; n++) { const s = await p.session(); if (s.ended) break; await pass(p, true); if (n === 2) { await p.shot("review-later"); await p.goto("#/kemajuan"); console.log("badge", await nav()); await p.goto("#/latihan"); } }
    await p.shot("end"); await p.goto("#/kemajuan"); await p.shot("progress-after"); console.log("problems", n, "badge", await nav()); await p.goto("#/"); await p.shot("home-after");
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
  /** A day with skills due again: their problems come between those of the new skill. */
  async today(p) {
    const due = await old(p, +(process.env.DUE ?? 4));
    await p.wait(800); await p.page.reload(); await p.wait(1500); await p.shot("home");
    await p.page.locator(".today md-filled-button.big").click(); await p.wait(1200);
    const seen = [];
    for (let i = 0; i < 25; i++) {
      const s = await p.session(), a = s.now; if (s.ended || !a) break;
      seen.push(`${a.t === "problem" ? a.mode : a.t}:${a.skill ?? a.skills.join("+")}`);
      if (a.mode === "review" || i < 6) await p.shot(`${i}-${a.mode ?? a.t}`);
      await pass(p);
      if ((await p.session()).done.length <= s.done.length) throw new Error(`stuck: ${seen.join(" ")}`);
      if (i === 3) { await p.goto("#/"); await p.shot("home-between"); await p.page.locator(".today md-filled-button.big").click(); await p.wait(1000); }
    }
    console.log("due:", due.join(" ")); console.log(seen.join("\n")); await p.shot("end"); await p.goto("#/"); await p.shot("home-after");
  },
  /** Everything that can be said about a wrong answer, and the ways to get help. */
  async help(p) {
    await p.begin({ t: "skill", id: SKILL }); await until(p, "problem");
    const v = await p.item();
    await p.type([v.bad?.[0]?.[0] ?? "7"]); await p.enter(); await p.shot("known-wrong");
    await p.page.reload(); await p.wait(1500); await p.shot("reloaded");
    for (let i = 1; i <= 5; i++) { await p.click("Petunjuk"); await p.shot(`hint-${i}`); if (await p.page.locator(".pv-sheet").count()) await p.click("Kembali ke soal"); }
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
