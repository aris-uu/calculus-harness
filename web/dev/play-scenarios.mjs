const SKILL = process.env.SKILL ?? "t_chain", LOW = process.env.LOW ?? "b_exp_neg", PAPER = process.env.PAPER;
const until = async (p, t) => { for (let i = 0; i < 6; i++) { const s = await p.session(); if (s.now?.t === t) return s; await p.solve(); } throw new Error(`never came to ${t}`); };
export default {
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
