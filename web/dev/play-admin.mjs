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
  if (process.argv.includes("--edit")) {
    // left over from a run that stopped halfway
    await p.evaluate(async () => { for (const e of await (await fetch("/api/copy")).json()) await fetch("/api/admin/edit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ user: "u0", at: e.at, was: e.was, now: null }) }); });
    await go("#/kelola/teks"); await shot("teks", false);
    await go("#/kelola/teks/t_chain"); await p.locator('.edit section:nth-of-type(2) button.row').first().click(); await p.locator(".edit .form .seen").first().waitFor(); await p.waitForTimeout(800); await shot("materi", false);
    const field = p.locator(".edit .form textarea"), publish = p.locator(".edit .form md-filled-button"), was = await field.inputValue(); assert.match(was, /#a\*x\*\*n#/);
    await field.fill(was.replace("Turunkan", "Uji: turunkan") + " $"); await publish.click(); await p.waitForTimeout(300); await shot("salah", false); assert.equal(await p.locator(".edit .did").count(), 0);
    await field.fill(was.replace("Turunkan", "Uji: turunkan").replace("#a*", "#b*")); await publish.click(); await p.waitForTimeout(300); assert.equal(await p.locator(".edit .did").count(), 0);
    await field.fill(was.replace("Turunkan", "Uji: turunkan \\frak")); await field.fill("Uji: turunkan $\\frac{#a*x**n#$"); await publish.click(); await p.waitForTimeout(500); assert.equal(await p.locator(".edit .did").count(), 0);
    await field.fill(was.replace("Turunkan", "Uji: turunkan")); await publish.click(); await p.locator(".edit .did").first().waitFor(); await shot("terbit", false);
    // what a student sees, without signing in
    const s = await open(false); await s.goto(`${url}/#/soal/t_chain.1/0`); await s.getByText("Uji: turunkan").first().waitFor(); assert.ok(!(await s.locator("main").innerText()).includes("#")); await s.screenshot({ path: join(out, `${tag}-mahasiswa.png`) });
    // interface text: seen from the second visit on
    await go("#/kelola/teks/ui"); await p.locator(".edit input[type=search]").fill("Keterampilan dasar"); await p.locator(".edit .row").first().click(); await field.fill("Dasar cepat"); await publish.click(); await p.locator(".edit .did").first().waitFor();
    await s.reload(); await s.waitForLoadState("networkidle"); assert.ok((await s.evaluate(() => localStorage["calc-trainer.edits.v1"])).includes("Dasar cepat"));
    await go("#/kelola/teks"); await p.locator(".edit .did").nth(1).waitFor(); await shot("diubah", false);
    await p.locator(".edit input[type=search]").fill("rantai"); await p.waitForTimeout(300); await shot("cari", false); await p.locator(".edit input[type=search]").fill("");
    for (let i = 0; i < 2; i++) { await p.locator(".edit .row:has(.did)").first().click(); await p.getByText("Kembalikan teks asli").click(); await p.waitForTimeout(600); }
    assert.equal(await p.locator(".edit .did").count(), 0);
    await s.reload(); await s.locator("main").getByText("Turunkan").first().waitFor();
    // someone who is not signed in gets nothing
    await s.goto(`${url}/#/kelola`); await s.waitForTimeout(1500); assert.equal(await s.locator(".who").count(), 0);
  }
  console.log("ok", tag);
} catch (e) { console.log("FAILED", e.message.slice(0, 700)); await p.screenshot({ path: join(out, `${tag}-gagal.png`) }); process.exitCode = 1; }
await browser.close();
for (const e of new Set(errs)) console.log("page error:", e.slice(0, 200));
