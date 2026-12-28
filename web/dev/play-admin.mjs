// Plays the admin page on the made-up students of seed-admin.mjs: node dev/play-admin.mjs <address> <folder of the seed> <folder for pictures> [--w 390] [--dark]
import { chromium } from "playwright-core";
import { readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
const [url, seed, out] = process.argv.slice(2), opt = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; }, w = +opt("w", 390), tag = `${w}${process.argv.includes("--dark") ? "d" : ""}`;
mkdirSync(out, { recursive: true });
const [name, value] = readFileSync(join(seed, "cookie.txt"), "utf8").split(/=(.*)/s), browser = await chromium.launch({ channel: "chrome" }), errs = [];
const open = async (cookie) => { const c = await browser.newContext({ viewport: { width: w, height: w < 700 ? 844 : 860 }, colorScheme: tag.endsWith("d") ? "dark" : "light", serviceWorkers: "block", locale: "id-ID" }); if (cookie) await c.addCookies([{ name, value, url }]); const p = await c.newPage(); p.setDefaultTimeout(15000); p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error") errs.push(m.text() + " " + m.location().url); }); return p; };
const p = await open(true), shot = async (n, full = true) => { await p.waitForTimeout(500); await p.screenshot({ path: join(out, `${tag}-${n}.png`), fullPage: full }); const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(over <= 0, `${n}: ${over}px too wide`); };
const go = async (h) => { await p.goto(`${url}/${h}`); await p.waitForLoadState("networkidle"); };
try {
  await go("#/setelan"); await p.locator('a[href="#/kelola"]').click();
  await p.locator(".who .can b").nth(4).waitFor(); await shot("orang");
  await p.getByText("Citra Maharani").click(); await p.locator(".adm .sum").waitFor(); await p.locator(".prog .group button.row").first().click(); await shot("satu");
  await p.locator("#tab-log").click(); await p.locator(".log button.row").first().waitFor(); await p.locator(".log .row:has(.got:not(.ok))").first().click(); await shot("latihan", false);
  await p.locator("#tab-test").click(); await p.locator(".log .row:has(.got:not(.ok))").first().click(); await shot("tes", false);
  await go("#/kelola");
  await p.locator(".adm-tabs md-primary-tab").nth(1).click();
  await p.locator(".activity").waitFor(); await shot("analitik");
  await p.locator(".adm-tabs md-primary-tab").nth(2).click();
  const remove = p.locator(".reports .remove button").first();
  await remove.waitFor(); await shot("kelas");
  await remove.click(); await p.locator("md-dialog[open]").waitFor(); await shot("hapus", false);
  await p.locator("md-dialog md-text-button").first().click(); await p.locator("md-dialog[open]").waitFor({ state: "detached" });
  assert.equal(await p.locator(".reports .remove button").count(), 2);
  await p.locator(".adm-tabs md-primary-tab").nth(3).click();
  await p.getByText("attempt_record").waitFor(); await shot("basis-data");
  const guest = await open(false);
  await guest.goto(`${url}/#/kelola`, { waitUntil: "networkidle" });
  assert.equal(await guest.locator(".who").count(), 0);
  assert.equal((await guest.request.get(`${url}/api/admin/people`)).status(), 401);
  console.log("ok", tag);
} catch (e) { console.log("FAILED", e.message.slice(0, 700)); await p.screenshot({ path: join(out, `${tag}-gagal.png`) }); process.exitCode = 1; }
await browser.close();
for (const e of new Set(errs)) console.log("page error:", e.slice(0, 200));
