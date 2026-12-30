import katex from "katex";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { checkStep, ending, ruleParts, single, stepLine, stepQuestion, stepRows } from "../src/coach.ts";
import { full, isInput, type InputVariant } from "../src/data.ts";
import { keysNeeded, MORE, padFor } from "../src/keys.ts";
import { checkLine } from "../src/lines.ts";
import { check, evaluate, parse } from "../src/math.ts";

test("integer area and coordinate reads keep the number pad, distances keep roots", () => {
  const simple = (p: string) => padFor({ p, a: ["1"] }).simple;
  assert.ok(simple("Berapa luas segitiga dengan alas $10$ dan tinggi $7$?"));
  assert.ok(simple("Berapa koordinat titik $P$ pada bidang Cartesius?"));
  assert.ok(!simple("Berapa jarak kedua titik?"));
  assert.ok(!simple("Berapa $r$ positif untuk titik Cartesius $(3, -3)$?"));
});

const dir = new URL("../public/q/", import.meta.url);
const all = readdirSync(dir).flatMap((f) => full(JSON.parse(readFileSync(new URL(f, dir), "utf8")))).flatMap((q) => q.v.flatMap((v) => (isInput(v) && v.w && v.a.length === 1 ? [{ id: q.id, v: v as InputVariant & typeof v }] : [])));
const typed = (v: InputVariant) => (v.form === "decimal" ? String(evaluate(parse(v.a[0]), {})).replace(".", ",") : v.a[0]);

test("the answer has a prefix that names what is asked and never works it out", () => {
  const at = (id: string) => ending(all.find((x) => x.id === id)!.v);
  assert.equal(at("i_area_y.3"), "A"); assert.equal(at("b_eq2.1"), "x"); assert.equal(at("t_chain_root.1"), "y'");
  assert.equal(at("a_add.1"), ""); assert.equal(at("a_fr_add.1"), ""); assert.equal(at("l_factor.1"), ""); assert.equal(at("d_cosl.1"), "");
  const bad = new Set<string>();
  for (const { id, v } of all) if (!v.l?.length) { let n = NaN; try { n = evaluate(parse(ending(v)), {}); } catch { /* a name has no value */ } if (Number.isFinite(n)) bad.add(`${id}: ${ending(v)}`); }
  assert.deepEqual([...bad], []);
});

test("every answer is accepted in the single field, and the question copied out is not", () => {
  const bad = new Set<string>(), echo = new Set<string>();
  for (const { id, v } of all) {
    if (check(v, [typed(v)]).kind !== "right") bad.add(id);
    const p = v.p.match(/^(?:Hitung|Jabarkan|Faktorkan|Sederhanakan) \$([^$]+)\$$/)?.[1];
    if (p && check(v, [p]).kind === "right") echo.add(id);
  }
  assert.deepEqual([...bad], []); assert.deepEqual([...echo], []);
});

test("the keyboard of the single field has the keys for the answer", () => {
  const bad = new Set<string>();
  for (const { id, v } of all) { const p = padFor(single(v)), keys = new Set<string>([...p.main, ...p.context, ...(p.context.includes("more") ? MORE.flat() : [])]); for (const k of keysNeeded(typed(v).replace(/\\sqrt\[\d\]/g, "\\sqrt"))) if (!keys.has(k)) bad.add(`${id}: ${k}`); }
  assert.deepEqual([...bad], []);
});

test("each step row takes its own step, and there is always a row to open", () => {
  const bad = new Set<string>();
  for (const { id, v } of all) {
    const rows = stepRows(v.st); if (!rows.length) bad.add(`${id}: none`);
    const lines = rows.map((i) => { const { l, name } = stepLine(v.st!, i); if (!l && !name) bad.add(`${id}: empty row`); return { l, x: v.st![i].a ?? v.st![i].x }; });
    lines.forEach((l, k) => {
      const r = checkLine(v, lines, k); if (r.kind === "ok" || r.kind === "done") return;
      if (l.l && v.st![rows[k]].a !== undefined && checkStep(stepQuestion(v, v.st!, rows[k]), [l.x]).kind === "right") return;
      bad.add(`${id}: ${l.l} ${l.x} ${r.kind}`);
    });
  }
  assert.deepEqual([...bad].slice(0, 20), []);
});

test("a rule is parted only between whole formulas", () => {
  assert.deepEqual(ruleParts("a \\qquad \\frac{b \\qquad c}{d}"), ["a", "\\frac{b \\qquad c}{d}"]);
  const les = new URL("../public/l/", import.meta.url), bad: string[] = []; let n = 0;
  for (const f of readdirSync(les)) { const r = JSON.parse(readFileSync(new URL(f, les), "utf8")).rule; if (r) for (const p of ruleParts(r)) { n++; try { katex.renderToString(p, { throwOnError: true, strict: false }); } catch { bad.push(`${f}: ${p}`); } } }
  assert.ok(n > 50, String(n)); assert.deepEqual(bad, []);
});
