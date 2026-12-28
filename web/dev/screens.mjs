// The screens that the checks in this folder open (leaks.mjs, m3.mjs), with what each needs before it can be shown.
const seed = async () => { // a finished first test and some practice
  const d = await import("/src/data.ts"), { Engine } = await import("/src/engine.ts"), g = await d.loadGraph();
  const e = new Engine(d.probeNodes(g, { calc: 1 }), g.combos, { seed: 5 }), events = [];
  for (let i = 0; i < 15; i++) {
    const k = e.next(); if (!k) break;
    const v = (await d.loadQuestion(k.q.id)).v[0], out = i < 6 ? "right" : i % 2 ? "skip" : "wrong";
    e.answer(k, out, undefined, 2e4);
    events.push({ q: k.q.id, uses: k.uses, out, guess: e.events.at(-1).guess, v: 0, item: v, ms: 2e4, ...("o" in v ? { choice: 0 } : { typed: ["1"] }) });
  }
  return JSON.stringify({ seed: 5, started: 1.79e12, events, done: true, calc: 1 });
};
/** name, address, then what to do there. */
export const screens = (id) => [
  ["home", "#/"], ["kuis", "#/kuis"], ["paper", `#/kuis/${id.quiz}`], ["atur", "#/kuis/atur"], ["tanggal", `#/kuis/atur/${id.quiz}`],
  ["salah", `#/kuis/${id.quiz}`, (p) => p.getByText("Perbaiki yang salah").click()],
  ["topik", "#/topik"], ["topic", `#/topik/${id.topic}`], ["materi", `#/materi/${id.skill}`],
  ["kemajuan", "#/kemajuan"], ["keterampilan", "#/keterampilan"], ["trik", "#/keterampilan/trik"], ["fakta", "#/keterampilan/fakta"], ["bidang", "#/keterampilan/bidang", (p) => p.locator(".basics section:last-child .row").first().click()], ["lancar", `#/materi/b_dist`], ["riwayat", "#/kemajuan", (p) => p.getByText("Riwayat").click()],
  ["hasil", "#/hasil", (p) => p.locator(".area").nth(1).click()],
  ["hasil topik", "#/hasil", (p) => p.locator("md-primary-tab").nth(1).click()], ["hasil jawaban", "#/hasil", (p) => p.locator("md-primary-tab").nth(2).click()],
  ["kelola", "#/kelola"], ["kelola orang", "#/kelola/orang/a", (p) => p.locator(".group button.row").first().click()], ["kelola latihan", "#/kelola/orang/a", async (p) => { await p.locator("#tab-log").click(); await p.locator(".log button.row").first().click(); }],
  ["kelola analitik", "#/kelola/analitik", p => p.locator(".activity").waitFor()],
  ["kelola kelas", "#/kelola/kelas", p => p.locator(".remove button").first().waitFor()],
  ["kelola basis-data", "#/kelola/basis-data", p => p.locator(".reports").waitFor()],
  ["kelola tes", "#/kelola/orang/a", async p => { await p.locator("#tab-test").click(); await p.locator(".log button.row").first().click(); }],
  ["setelan", "#/setelan"], ["cetak", "#/cetak"], ["kelas", "#/kelas"], ["graf", "#/graf"],
  ["tes", "#/cek/lagi"], ["cepat", "#/cek/cepat"], ["masuk", "#/", async (p) => { await p.evaluate(() => { localStorage.clear(); localStorage["calc-trainer.users.v1"] = '{"on":true,"names":["Uji"]}'; }); await p.reload({ waitUntil: "networkidle" }); }],
  ...id.kinds.map(([kind, q]) => [`soal ${kind}`, "", (p) => p.evaluate(async ([kind, q]) => { // as it looks while answering, then with the answer shown
    await import("/src/playerui.ts"); const { mountKind } = await import("/src/kinds/index.ts"), { loadQuestion } = await import("/src/data.ts"), v = (await loadQuestion(q)).v[0], main = document.querySelector("#app main");
    main.innerHTML = `<div class="pv-body"><div></div><div></div></div>`;
    const [a, b] = main.firstElementChild.children, o = { seed: 1, onChange() {}, onSubmit() {} };
    mountKind(a, kind, v, o); mountKind(b, kind, v, o).reveal();
  }, [kind, q])]),
  ["lesson", "", (p) => begin(p, { t: "skill", id: id.skill })], ["mock", "", (p) => begin(p, { t: "mock", id: id.quiz })], ["pemanasan", "", (p) => begin(p, { t: "warm", id: "b_dist" })], ["review", "", (p) => begin(p, { t: "today" })],
];
const begin = (p, goal) => p.evaluate(async (g) => { await (await import("/src/learning.ts")).begin(g); }, goal);
/** Ids that the screens need, and a finished first test. */
export async function prepare(browser, url) {
  const p = await browser.newPage(); await p.goto(url, { waitUntil: "networkidle" });
  const id = await p.evaluate(async () => { const g = await (await import("/src/data.ts")).loadGraph(); return { quiz: g.quizzes.find((q) => q.items.length > 1).id, topic: g.gates.find((t) => t.skills.length > 2).id, skill: g.nodes.find((n) => n.les && n.topic).id, kinds: ["mc", "tap", "flaw", "order", "match", "signs", "numline", "graph"].map((k) => [k, g.nodes.flatMap((n) => n.qs).find((q) => q.kind === k)?.id]).filter((x) => x[1]) }; });
  id.run = await p.evaluate(seed);
  await p.close();
  return id;
}
/** Opens one screen in a context of its own; the caller closes it with page.context().close(). */
export async function open(browser, url, id, [name, hash, act], w, o = {}) {
  const c = await browser.newContext({ viewport: { width: w, height: w < 700 ? 844 : 800 }, isMobile: w < 700, hasTouch: w < 700, serviceWorkers: "block", reducedMotion: "reduce", ...o });
  await c.addInitScript((run) => { Math.random = () => 0.4; if (!localStorage["calc-trainer.users.v1"]) { localStorage["calc-trainer.users.v1"] = JSON.stringify({ on: true, names: ["Uji"] }); localStorage["calc-trainer.probe.v1:uji"] = run; } }, id.run);
  if (hash.startsWith("#/kelola")) { // the dev server has no accounts: made-up answers of the server
    const run = JSON.parse(id.run), now = Date.now(), json = (x) => (r) => r.fulfill({ json: x });
    const attempts = run.events.slice(0, 8).map((e, i) => ({ id: `x${i}`, t: now - (8 - i) * 36e5, q: e.q, v: 0, item: e.item, skills: e.uses, out: e.out, first: e.out, help: 0, tries: 1, ms: 2e4, mode: "practice", labelled: true, ...("choice" in e ? { pick: e.choice } : { typed: e.typed }) }));
    await c.route("**/api/admin/people", json({ people: [["a", "Uji", run, 8], ["b", "Uji Dua", null, 0]].map(([id, name, run, answers]) => ({ id, name, email: `${id}@contoh.test`, way: "google", answers, last: run ? now : 0, run })) }));
    await c.route("**/api/admin/answers?*", json({ attempts, since: 8, more: false }));
    const skill = id.skill, person = { account: "a", name: "Uji", email: "uji.mahasiswa.panjang@contoh.test", attempts: 8 };
    await c.route("**/api/admin/analytics", json({
      summary: { students: 2, active7d: 1, active30d: 1, diagnosticDone: 1, attempts: 86, accuracy: 0.734, firstTryAccuracy: 0.52 },
      daily: Array.from({ length: 14 }, (_, i) => ({ day: new Date(now - (13 - i) * 864e5).toISOString().slice(0, 10), attempts: i, right: Math.floor(i * .8), firstRight: Math.floor(i * .6) })),
      hardestSkills: [{ skill, attempts: 8, firstRight: 2, helped: 3, flagged: 1 }], mostHelped: [{ skill, attempts: 8, helped: 3, avgHelp: 2.5 }],
      flagged: [{ skill, q: attempts[0].q, count: 1 }],
    }));
    const room = { code: "ABCDEFGH23", title: "Kalkulus untuk mahasiswa tingkat pertama", teacherId: "a", teacherName: person.name, teacherEmail: person.email };
    await c.route("**/api/admin/classes", json({ classes: [
      { ...room, members: 24, activeSummaries: 18, topGaps: [{ skill, n: 12 }] },
      { ...room, code: "ABCDEFGH24", title: "Kalkulus II", members: 0, activeSummaries: 0, topGaps: [] },
    ] }));
    await c.route("**/api/admin/db", json({
      tables: [{ name: "user", rows: 2, bytes: null }, { name: "question_version", rows: 5, bytes: 2500 }, { name: "attempt_record", rows: 8, bytes: 1200 }],
      dedup: { totalAttempts: 8, inlineAttempts: 1, versionedAttempts: 7, uniqueVersions: 5, attemptRecordBytes: 1200, questionVersionBytes: 2500,
        estimatedInlineBytes: 5000, estimatedSavedBytes: 1300, dedupRatio: .26 },
      rateLimits: [{ ...person, refillAt: Math.floor(now / 1000) + 218, secondsLeft: 218, throttled: true }],
      anonymousNearCap: [{ owner: "n:uji", name: "Uji", attempts: 19000 }], topAccounts: [person],
    }));
  }
  const p = await c.newPage(); p.setDefaultTimeout(15000);
  try {
    await p.goto(`${url}/${hash || "#/setelan"}`, { waitUntil: "networkidle" });
    if (act) await act(p);
    await p.waitForTimeout(900);
  } catch (e) { await c.close(); throw e; }
  return p;
}
