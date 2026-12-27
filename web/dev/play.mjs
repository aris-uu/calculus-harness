// Plays the core loop in a real browser and saves screenshots:  node dev/play.mjs http://localhost:5210 <out folder> <scenario> [--w 390] [--h 844] [--dark] [--en]
// It answers with the key of the question it is on, read from the running modules.
import { chromium } from "playwright-core";
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(`--${k}`); return i < 0 ? d : a[i + 1]; }, has = (k) => a.includes(`--${k}`);
const [url, out, name] = a, w = +opt("w", 390), h = +opt("h", 844);
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 700 ? 2 : 1, hasTouch: w < 700, isMobile: w < 700, colorScheme: has("dark") ? "dark" : "light", locale: "id-ID", serviceWorkers: "block" });
await ctx.addInitScript((en) => { try { localStorage.setItem("calc-trainer.users.v1", JSON.stringify({ on: true, names: ["Tes"] })); localStorage.setItem("calc-trainer.probe.v1:tes", JSON.stringify({ seed: 1, started: 1, events: [], done: true })); if (en) localStorage.setItem("calc-trainer.lang", "en"); } catch {} }, has("en"));
const page = await ctx.newPage(), errs = [];
page.setDefaultTimeout(8000);
page.on("pageerror", (e) => errs.push(`page: ${e.message}`));
page.on("console", (m) => { if (m.type() === "error" && !/favicon|api\//.test(m.text() + m.location().url)) errs.push(`console: ${m.text()}`); });
let shots = 0;
const p = {
  page, out, wait: (ms) => page.waitForTimeout(ms),
  shot: async (n) => { await page.waitForTimeout(450); await page.screenshot({ path: `${out}/${name}-${String(++shots).padStart(2, "0")}-${n}.png` }); },
  goto: async (hash) => { await page.goto(`${url}/${hash}`); await page.waitForTimeout(700); },
  /** Starts a session from the modules, as the screens do. */
  begin: async (goal) => { await page.evaluate(async (x) => { const m = await import("/src/learning.ts"); await m.begin(x); }, goal); await page.waitForSelector(".pv .pv-body"); await page.waitForTimeout(900); },
  session: () => page.evaluate(async () => (await import("/src/learn/log.ts")).session()),
  attempts: () => page.evaluate(async () => (await import("/src/learn/log.ts")).attempts().map(({ item, ...x }) => x)),
  /** The question of the current activity, with its key. */
  item: () => page.evaluate(async () => { const s = (await import("/src/learn/log.ts")).session(), x = s.now; if (!x?.q) return null; const q = await (await import("/src/data.ts")).loadQuestion(x.q); return { kind: q.kind, ...q.v[x.v % q.v.length] }; }),
  /** Writes into the field that has the focus, or the i-th, as typing would. */
  type: async (values, last = false) => { await page.waitForFunction(() => document.querySelector(".pv:last-of-type math-field")); await page.waitForTimeout(400); return page.evaluate(([vs, last]) => { const all = [...document.querySelectorAll(".pv:last-of-type math-field")], f = last ? [document.activeElement?.tagName === "MATH-FIELD" ? document.activeElement : all.at(-1)] : all; vs.forEach((v, i) => { f[i].setValue(v); f[i].dispatchEvent(new Event("input", { bubbles: true, composed: true })); }); }, [values, last]); },
  enter: async () => { await page.keyboard.press("Enter"); await page.waitForTimeout(700); },
  click: async (text) => { await page.locator(`md-filled-button, md-text-button, md-filled-tonal-button, .pv-choose button, button`).filter({ hasText: text, visible: true }).last().click(); await page.waitForTimeout(700); },
};
/** Solves whatever is on the screen and goes on to the next page. */
p.solve = async () => {
  const s = await p.session(), x = s.now;
  if (x.t === "learn") { for (let i = 0; i < 20 && (await p.session()).done.length === s.done.length; i++) await p.enter(); return; }
  const v = await p.item();
  if (x.t === "guided") { for (let i = 0; i < 12; i++) { const y = await p.session(); if (y.done.length > s.done.length) break; await p.type([v.st[y.draft.steps].a], true); await p.enter(); } await p.enter(); return; }
  await p.right(v); await p.enter();
};
p.right = async (v) => {
  if (v.a) { await p.type(v.a, v.a.length === 1); await p.enter(); return; }
  await page.waitForSelector(`.k-${v.kind} button`, { state: "attached" }); await page.waitForTimeout(400);
  const press = (i) => page.locator(`.k-${v.kind} button`).nth(i).evaluate((b) => b.click());
  if (v.kind === "flaw") { await press(v.ok); await page.waitForTimeout(300); await p.click("Periksa"); return; }
  if (v.kind === "tap") { const names = [...v.e.matchAll(/tap=(\w+)/g)].map((m) => m[1]); for (const o of v.ok) await press(names.indexOf(o)); await page.waitForTimeout(300); await p.click("Periksa"); return; }
  throw new Error(`cannot answer ${v.kind}`);
};
let code = 0;
try { await p.goto(""); await (await import("./play-scenarios.mjs")).default[name](p); }
catch (e) { console.error(e.message); await p.shot("failed").catch(() => {}); code = 1; }
await browser.close();
for (const e of new Set(errs)) console.error(e);
process.exit(errs.length ? 1 : code);
