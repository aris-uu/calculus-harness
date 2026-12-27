// Finds styles that leak between screens. The style sheets of all visited screens stay loaded, so an unscoped class in one can spoil another.
// Every screen is opened twice, on its own and after all the others, and each element's computed style is compared.
// node dev/leaks.mjs [address of the dev server] [width] [only screens with this in their name]
import { chromium } from "playwright-core";
const [url = "http://localhost:5178", width = "390", only = ""] = process.argv.slice(2), w = +width;
const ALL = ["home", "papers", "progress", "settings", "classes", "sheet", "results", "graph", "topics", "skill", "probe", "player", "playerui", "plot", "worksheet", "mathinput", "kinds/index"];
const browser = await chromium.launch({ channel: "chrome" });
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
const screens = (id) => [
  ["home", "#/"], ["kuis", "#/kuis"], ["paper", `#/kuis/${id.quiz}`], ["atur", "#/kuis/atur"], ["tanggal", `#/kuis/atur/${id.quiz}`],
  ["salah", `#/kuis/${id.quiz}`, (p) => p.getByText("Perbaiki yang salah").click()],
  ["topik", "#/topik"], ["topic", `#/topik/${id.topic}`], ["materi", `#/materi/${id.skill}`],
  ["kemajuan", "#/kemajuan"], ["riwayat", "#/kemajuan", (p) => p.getByText("Riwayat").click()],
  ["hasil", "#/hasil", (p) => p.locator(".area").nth(1).click()],
  ["hasil topik", "#/hasil", (p) => p.locator("md-primary-tab").nth(1).click()], ["hasil jawaban", "#/hasil", (p) => p.locator("md-primary-tab").nth(2).click()],
  ["setelan", "#/setelan"], ["cetak", "#/cetak"], ["kelas", "#/kelas"], ["graf", "#/graf"],
  ["tes", "#/cek/lagi"], ["masuk", "#/", async (p) => { await p.evaluate(() => { localStorage.clear(); localStorage["calc-trainer.users.v1"] = '{"on":true,"names":["Uji"]}'; }); await p.reload({ waitUntil: "networkidle" }); }],
  ...id.kinds.map(([kind, q]) => [`soal ${kind}`, "", (p) => p.evaluate(async ([kind, q]) => { // as it looks while answering, then with the answer shown
    await import("/src/playerui.ts"); const { mountKind } = await import("/src/kinds/index.ts"), { loadQuestion } = await import("/src/data.ts"), v = (await loadQuestion(q)).v[0], main = document.querySelector("#app main");
    main.innerHTML = `<div class="pv-body"><div></div><div></div></div>`;
    const [a, b] = main.firstElementChild.children, o = { seed: 1, onChange() {}, onSubmit() {} };
    mountKind(a, kind, v, o); mountKind(b, kind, v, o).reveal();
  }, [kind, q])]),
  ["lesson", "", (p) => begin(p, { t: "skill", id: id.skill })], ["mock", "", (p) => begin(p, { t: "mock", id: id.quiz })], ["review", "", (p) => begin(p, { t: "today" })],
];
const begin = (p, goal) => p.evaluate(async (g) => { await (await import("/src/learning.ts")).begin(g); }, goal);
const measure = () => {
  document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.cancel(); } });
  return [...document.querySelectorAll("#app *, .mi-board, .mi-board *")].filter((e) => !e.closest(".katex, svg, math-field, md-circular-progress")).map((e) => {
    const all = (pseudo) => { const s = getComputedStyle(e, pseudo), o = {}; for (const k of s) if (!/^(animation|transition|perspective-origin|transform-origin|--)/.test(k)) o[k] = s.getPropertyValue(k); return o; };
    return { n: `${e.localName}.${[...e.classList].join(".")}`, s: all(null), b: all("::before"), a: all("::after") };
  });
};
async function visit(id, [name, hash, act], loaded) {
  const c = await browser.newContext({ viewport: { width: w, height: w < 700 ? 844 : 800 }, isMobile: w < 700, hasTouch: w < 700, serviceWorkers: "block", reducedMotion: "reduce" });
  await c.addInitScript((run) => { Math.random = () => 0.4; if (!localStorage["calc-trainer.users.v1"]) { localStorage["calc-trainer.users.v1"] = JSON.stringify({ on: true, names: ["Uji"] }); localStorage["calc-trainer.probe.v1:uji"] = run; } }, id.run);
  const p = await c.newPage(); p.setDefaultTimeout(15000);
  try {
    await p.goto(`${url}/${hash || "#/setelan"}`, { waitUntil: "networkidle" });
    if (act) await act(p);
    await p.waitForTimeout(900);
    if (loaded) { await p.evaluate((l) => Promise.all(l.map((m) => import(`/src/${m}.ts`))), ALL); await p.waitForTimeout(400); }
    return await p.evaluate(measure);
  } finally { await c.close(); }
}
let bad = 0;
{
  const p = await browser.newPage(); await p.goto(url, { waitUntil: "networkidle" });
  const id = await p.evaluate(async () => { const g = await (await import("/src/data.ts")).loadGraph(); return { quiz: g.quizzes.find((q) => q.items.length > 1).id, topic: g.gates.find((t) => t.skills.length > 2).id, skill: g.nodes.find((n) => n.les && n.topic).id, kinds: ["mc", "tap", "flaw", "order", "match", "signs", "numline", "graph"].map((k) => [k, g.nodes.flatMap((n) => n.qs).find((q) => q.kind === k)?.id]).filter((x) => x[1]) }; });
  id.run = await p.evaluate(seed);
  await p.close();
  const todo = screens(id).filter(([n]) => !only || n.includes(only));
  await Promise.all([1, 2, 3, 4, 5, 6].map(async () => { for (let s; (s = todo.shift());) {
    try {
      const [x, y] = [await visit(id, s, false), await visit(id, s, true)], seen = new Set();
      if (x.length !== y.length) console.log(`${s[0]}: ${x.length} and ${y.length} elements, compared loosely`);
      x.forEach((e, i) => { const f = y[i]; if (!f || f.n !== e.n) return; for (const k of ["s", "b", "a"]) {
        const d = Object.keys(e[k]).filter((q) => e[k][q] !== f[k][q] && !/^(width|height|inline-size|block-size|inset|top|left|right|bottom)/.test(q));
        if (d.length) seen.add(`   ${e.n}${{ s: "", b: "::before", a: "::after" }[k]}: ${d.slice(0, 5).map((q) => `${q} ${e[k][q]} > ${f[k][q]}`).join("; ").slice(0, 230)}`);
      } });
      bad += seen.size; console.log(`${seen.size ? "LEAK" : "ok"}  ${s[0]} (${x.length} elements)${seen.size ? "\n" + [...seen].slice(0, 6).join("\n") : ""}`);
    } catch (e) { bad++; console.log(`ERROR ${s[0]}: ${e.message.split("\n")[0]}`); }
  } }));
}
await browser.close();
process.exitCode = bad ? 1 : 0;
