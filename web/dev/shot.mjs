// Screenshots and small interaction scripts against a running server, with the Chrome on this PC.
//   node dev/shot.mjs <url> <out.png> [--w 390] [--h 844] [--dark] [--full] [--en] [--name Tes] [--new] [--do steps.mjs]
// --name signs in with that name first, as someone who has done the first test; --new: who has not. steps.mjs: export default async (page, shot) => {...}, where shot("name") saves <out>-name.png.
// Prints page errors and console errors. Exit code 1 if there were any.
import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(`--${k}`); return i < 0 ? d : a[i + 1]; }, has = (k) => a.includes(`--${k}`);
const [url, out] = a, w = +opt("w", 390), h = +opt("h", 844);
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: w < 700, isMobile: w < 700, colorScheme: has("dark") ? "dark" : "light", locale: "id-ID", serviceWorkers: "block" });
const name = opt("name", "Tes");
await ctx.addInitScript(([n, en, fresh]) => { try { if (!localStorage.getItem("calc-trainer.users.v1")) localStorage.setItem("calc-trainer.users.v1", JSON.stringify({ on: true, names: [n] })); if (!fresh) localStorage.setItem(`calc-trainer.probe.v1:${n.toLowerCase()}`, JSON.stringify({ seed: 1, started: 1, events: [], done: true })); if (en) localStorage.setItem("calc-trainer.lang", "en"); } catch {} }, [name, has("en"), has("new")]);
const page = await ctx.newPage(), errs = [];
page.on("pageerror", (e) => errs.push(`page: ${e.message}`));
page.on("console", (m) => { if (m.type() === "error" && !/favicon|api\//.test(m.text() + m.location().url)) errs.push(`console: ${m.text()}`); });
const shot = (n) => page.screenshot({ path: n ? out.replace(/\.png$/, `-${n}.png`) : out, fullPage: has("full") });
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
const steps = opt("do"); if (steps) await (await import(pathToFileURL(resolve(steps)))).default(page, shot);
await page.waitForTimeout(400); await shot();
await browser.close();
for (const e of errs) console.error(e);
process.exit(errs.length ? 1 : 0);
