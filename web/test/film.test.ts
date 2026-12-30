// The animations: one for every version of a filmed question, and what they show is true.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { sameValue } from "../src/coach.ts";
import { full } from "../src/data.ts";
import { GLYPHS } from "../src/film/glyphs.ts";
import { leaves, line } from "../src/film/tokens.ts";
import { film, filmed } from "../src/film/tricks.ts";

const read = (f: string) => JSON.parse(readFileSync(new URL(`../public/${f}`, import.meta.url), "utf8"));
const nodes = read("graph.json").nodes;
const tricks: string[] = nodes.filter((n: any) => n.auto?.trick).map((n: any) => n.id);
const skills: string[] = nodes.map((n: any) => n.id).filter(filmed);
const all = skills.flatMap(k => full(read(`q/${k}.json`)).flatMap(q => q.v.map((v: any) => ({ id: q.id, v }))));
/** Explained by their steps alone. */
const STILL = ["b_ns_rat_fast", "d_ns_special_tri", "d_ns_rad_sym"], NONE = ["a_fr_cancel.2", "a_fr_recip.4", "a_fr_sign.1"];
/** Lines that are not all the same amount: they look at digits, compare pairs, or are equations. */
const FREE = ["a_ns_sq_5", "a_ns_pct_bench", "b_ns_vieta_pairs", "b_ns_samebase.2", "b_ns_samebase.3", "b_ns_psq_fast.1", "d_ns_pyth_scaled"];

test("every filmed question has an animation except conceptual multiple choice", () => {
  assert.equal(tricks.length, 26);
  assert.equal(skills.filter(k => /^a_(fr_|ns_frac_)/.test(k)).length, 16);
  assert.deepEqual(tricks.filter(k => !filmed(k)).sort(), [...STILL].sort());
  for (const { id, v } of all) assert.equal(!!film(id, v), !NONE.includes(id), `${id} ${v.p}`);
});
test("tokens come from the line before, and every sign can be drawn", () => {
  for (const { id, v } of all) {
    const steps = film(id, v)?.steps ?? [];
    steps.forEach((s, i) => {
      const at = `${id} ${v.p} line ${i}: ${line(s)}`, toks = leaves(s.toks), ids = toks.map(t => t.id), was = leaves(steps[i - 1]?.toks ?? []).map(t => t.id);
      assert.equal(new Set(ids).size, ids.length, `twice the same token, ${at}`);
      for (const m of s.marks) assert.ok(ids.includes(m.first) && ids.includes(m.last) && ids.indexOf(m.first) <= ids.indexOf(m.last), `mark ${m.id}, ${at}`);
      if (i) for (const t of toks) { for (const f of was.includes(t.id) ? [] : t.from) assert.ok(was.includes(f), `${t.id} from ${f}, ${at}`); if (t.copy) assert.ok(was.includes(t.copy), `copy of ${t.copy}, ${at}`); }
      for (const t of toks) if (t.kind !== "frac") for (const c of t.tex.replace("\\times", "×").replace("\\div", "÷").replace(/[{}^]/g, "").replaceAll("-", "−")) assert.ok(c in GLYPHS, `no glyph for ${c}, ${at}`);
      assert.ok(!/NaN|undefined|Infinity|\.\d{3}/.test(line(s) + s.say), at);
    });
  }
});
test("no line changes the amount, and the last one is the answer", () => {
  for (const { id, v } of all) {
    const steps = film(id, v)?.steps; if (!steps) continue;
    if (!FREE.some(f => id.startsWith(f))) for (const s of steps.slice(1)) assert.ok(sameValue(line(steps[0]), line(s)), `${id} ${v.p}: ${line(steps[0])} is not ${line(s)}`);
    const end = line(steps.at(-1)!).split("=").map(x => x.trim());
    if (/^a_fr_(equiv|int)\./.test(id)) {
      const f = steps.at(-1)!.toks[0], answer = id.endsWith(".2") ? f.den : f.num;
      assert.equal(answer?.[0].tex, v.a[0], `${id} ${v.p}: ends in ${end}`);
    } else if (id === "a_fr_mixed.2") {
      const [q, f] = steps.at(-1)!.toks;
      assert.deepEqual([q.tex, f.num?.[0].tex], v.a, v.p);
    } else if (v.a?.length === 1 && !/psq_fast\.1/.test(id)) assert.ok(end.some(x => sameValue(x, v.a[0])), `${id} ${v.p}: ends in ${end}, answer ${v.a}`);
  }
});
test("the sums in the captions are right", () => {
  for (const { id, v } of all) for (const s of film(id, v)?.steps ?? []) for (const m of s.say.matchAll(/\$([^$]+)\$/g)) {
    const sides = m[1].split("=").map(x => x.trim()); if (sides.length < 2 || /[a-z%]/.test(m[1].replace(/\\(times|div|frac)/g, ""))) continue;
    for (const x of sides) assert.ok(sameValue(sides[0], x), `${id} ${v.p}: ${s.say}`);
  }
});
