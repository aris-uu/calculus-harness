// The animations: one for every version of a trick's question, and what they show is true.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { sameValue } from "../src/coach.ts";
import { full } from "../src/data.ts";
import { GLYPHS } from "../src/film/glyphs.ts";
import { line } from "../src/film/tokens.ts";
import { film, filmed } from "../src/film/tricks.ts";

const read = (f: string) => JSON.parse(readFileSync(new URL(`../public/${f}`, import.meta.url), "utf8"));
const tricks: string[] = read("graph.json").nodes.filter((n: any) => n.auto?.trick).map((n: any) => n.id);
const all = tricks.filter(filmed).flatMap(k => full(read(`q/${k}.json`)).flatMap(q => q.v.map((v: any) => ({ id: q.id, v }))));
/** Explained by their steps alone. */
const STILL = ["a_ns_frac_dec", "a_ns_frac_comp", "a_ns_frac_cancel_prod", "b_ns_rat_fast"], NONE = ["a_ns_cubes.2"];
/** Lines that are not all the same amount: they look at digits, compare pairs, or are equations. */
const FREE = ["a_ns_divis_fast", "a_ns_prime.1", "a_ns_sq_5", "a_ns_pct_bench", "a_ns_missing", "a_ns_gcf_lcm", "b_ns_vieta_pairs", "b_ns_samebase.2", "b_ns_samebase.3", "b_ns_psq_fast.1"];

test("every trick has an animation, except the ones with fractions", () => {
  assert.equal(tricks.length, 35);
  assert.deepEqual(tricks.filter(k => !filmed(k)).sort(), [...STILL].sort());
  for (const { id, v } of all) assert.equal(!!film(id, v), !NONE.includes(id), `${id} ${v.p}`);
});
test("tokens come from the line before, and every sign can be drawn", () => {
  for (const { id, v } of all) {
    const steps = film(id, v)?.steps ?? [];
    steps.forEach((s, i) => {
      const at = `${id} ${v.p} line ${i}: ${line(s)}`, ids = s.toks.map(t => t.id), was = steps[i - 1]?.toks.map(t => t.id) ?? [];
      assert.equal(new Set(ids).size, ids.length, `twice the same token, ${at}`);
      for (const m of s.marks) assert.ok(ids.includes(m.first) && ids.includes(m.last) && ids.indexOf(m.first) <= ids.indexOf(m.last), `mark ${m.id}, ${at}`);
      if (i) for (const t of s.toks) { for (const f of was.includes(t.id) ? [] : t.from) assert.ok(was.includes(f), `${t.id} from ${f}, ${at}`); if (t.copy) assert.ok(was.includes(t.copy), `copy of ${t.copy}, ${at}`); }
      for (const t of s.toks) for (const c of t.tex.replace("\\times", "×").replace("\\div", "÷").replace(/[{}^]/g, "").replaceAll("-", "−")) assert.ok(c in GLYPHS, `no glyph for ${c}, ${at}`);
      assert.ok(!/NaN|undefined|Infinity|\.\d{3}/.test(line(s) + s.say), at);
    });
  }
});
test("no line changes the amount, and the last one is the answer", () => {
  for (const { id, v } of all) {
    const steps = film(id, v)?.steps; if (!steps) continue;
    if (!FREE.some(f => id.startsWith(f))) for (const s of steps.slice(1)) assert.ok(sameValue(line(steps[0]), line(s)), `${id} ${v.p}: ${line(steps[0])} is not ${line(s)}`);
    const end = line(steps.at(-1)!).split("=").map(x => x.trim());
    if (v.a?.length === 1 && !/^a_ns_(sqfactor|pow2.2|pow35.2|prime)|psq_fast.1|samebase.3/.test(id)) assert.ok(end.some(x => sameValue(x, v.a[0])), `${id} ${v.p}: ends in ${end}, answer ${v.a}`);
  }
});
test("the sums in the captions are right", () => {
  for (const { id, v } of all) for (const s of film(id, v)?.steps ?? []) for (const m of s.say.matchAll(/\$([^$]+)\$/g)) {
    const sides = m[1].split("=").map(x => x.trim()); if (sides.length < 2 || /[a-z%]/.test(m[1].replace(/\\(times|div|frac)/g, ""))) continue;
    for (const x of sides) assert.ok(sameValue(sides[0], x), `${id} ${v.p}: ${s.say}`);
  }
});
