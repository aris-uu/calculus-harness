// Plays a round of the drill in a real browser:  node dev/play-drill.mjs http://127.0.0.1:5190 <out folder>
import { chromium } from "playwright-core";
const [url, out] = process.argv.slice(2), browser = await chromium.launch({ channel: "chrome" });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "id-ID", serviceWorkers: "block" })).newPage(), errs = [];
page.setDefaultTimeout(8000);
page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/favicon|api\//.test(m.text() + m.location().url)) errs.push(m.text()); });
const shot = n => page.screenshot({ path: `${out}/${n}.png` });
const sum = () => page.evaluate(() => { const [, a, op, b] = document.querySelector(".drill .p annotation").textContent.match(/(\d+)\s*(\\times|\+|-)\s*(\d+)/); return String(op === "+" ? +a + +b : op === "-" ? a - b : a * b); });
const card = () => page.waitForSelector(".drill .ask.work .p annotation", { state: "attached" });
await page.goto(`${url}/dev/drill.html`); await page.waitForSelector("h2");
await page.goto(`${url}/#/keterampilan/fakta`); await page.waitForSelector(".fluency-grid");
await page.goto(`${url}/#/latih/a_mulfact`); await card(); await shot("1-ask");
const seen = []; let i = 0;
while (!(await page.$(".drill .sum"))) {
  if (!(await page.$(".drill .ask.work .p annotation"))) { await page.waitForTimeout(20); continue; }
  const x = await sum(); seen.push(x); i++;
  if (i === 3) { await page.keyboard.type("0".repeat(x.length)); await page.waitForSelector(".drill .wrong"); await shot("2-wrong"); await page.keyboard.type(x); }
  else { await page.waitForTimeout(i % 9 === 0 ? 5000 : 900); await page.keyboard.type(x, { delay: 30 }); }
  await page.waitForFunction(() => !document.querySelector(".drill .right, .drill .wrong"));
}
await shot("3-result"); console.log(seen.length, "answers;", (await page.innerText(".drill .sum")).split("\n").slice(0, 14).join(" | "));
await page.waitForTimeout(600); await page.keyboard.press("Enter"); await card(); console.log("Enter starts another round");
await page.click(".drill header md-icon-button"); await page.waitForTimeout(400); console.log("closed at", page.url());
for (const id of ["a_neg_mul_sign", "b_like", "a_neg_add", "a_mul_8x9"]) { await page.goto(`${url}/#/latih/${id}`); await page.waitForSelector(".drill .ask .p"); await page.waitForTimeout(700); await shot(`4-${id}`); }
await browser.close(); console.log("errors:", errs); process.exit(errs.length ? 1 : 0);
