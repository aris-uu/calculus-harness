// Granular negative facts: coverage, sign tables, generated drills, and old aggregate history recovery.
import { test } from "node:test";
import "fake-indexeddb/auto";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import katex from "katex";
import { loadQuestions, prepare } from "../src/data.ts";
import { signTables } from "../src/heat-axis.ts";
import { facts, pool } from "../src/learn/drill.ts";
import * as log from "../src/learn/log.ts";
import { learner } from "../src/learn/model.ts";
import { negativeFacts, parseNegativePrompt } from "../src/learn/negative.ts";
import { speedStats } from "../src/learn/speed-stats.ts";
import { check } from "../src/math.ts";
import { typed } from "../src/typed.ts";

const read = (p: string) => JSON.parse(readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8"));
const g = prepare(read("graph.json"));

test("negative facts cover all four operations with consistent per-op targets and full sign tables", () => {
  const byOp = (op: "+" | "-" | "*" | "/") => negativeFacts.filter(f => f.op === op);
  assert.equal(byOp("+").length, 81 + 45);
  assert.equal(byOp("-").length, 36 + 81 * 3);
  assert.equal(byOp("*").length, 81 + 45);
  assert.equal(byOp("/").length, 81 * 3);
  assert.equal(negativeFacts.length, 774);

  for (const op of ["+", "-", "*", "/"] as const) {
    const ops = byOp(op);
    const targets = new Set(ops.map(f => {
      const n = g.byId.get(f.id);
      assert.ok(n && n.auto, f.id);
      assert.equal(n.auto.probe, false);
      assert.ok(n.auto.q.length >= 1);
      return n.auto.s;
    }));
    assert.equal(targets.size, 1, `single auto.s per op for ${op}`);
  }

  assert.deepEqual(signTables(negativeFacts, "+").map(t => t.at.size), [81, 81]);
  assert.deepEqual(signTables(negativeFacts, "-").map(t => t.at.size), [36, 81, 81, 81]);
  assert.deepEqual(signTables(negativeFacts, "*").map(t => t.at.size), [81, 81]);
  assert.deepEqual(signTables(negativeFacts, "/").map(t => t.at.size), [81, 81, 81]);
});

test("every generated negative question passes typed(), math check(), and KaTeX rendering", async () => {
  for (const f of negativeFacts) {
    const qs = await loadQuestions(f.id);
    assert.ok(qs.length >= 1, f.id);
    for (const q of qs) {
      assert.equal(q.kind, "input");
      assert.equal(q.v.length, 1);
      const v = typed(q, q.v[0]);
      assert.ok(v && "a" in v, q.id);
      assert.equal(check(v, v.a).kind, "right", `${q.id}: ${v.p} => ${v.a[0]}`);
      for (const [w] of v.bad ?? []) assert.notEqual(check(v, [w]).kind, "right", `${q.id} bad accepts ${w}`);
      const math = /^\$([^$]+)\$$/.exec(v.p);
      assert.ok(math, `${q.id} prompt: ${v.p}`);
      katex.renderToString(math[1], { throwOnError: true, strict: false });
    }
  }
});

test("parseNegativePrompt recovers exact 1–9 expressions and ignores out-of-range or positive-only prompts", () => {
  assert.equal(parseNegativePrompt("Hitung $-8 + 3$"), "a_neg_add_m8p3");
  assert.equal(parseNegativePrompt("Hitung $3 + (-8)$"), "a_neg_add_m8p3");
  assert.equal(parseNegativePrompt("$-5 + (-6)$"), "a_neg_add_m5pm6");
  assert.equal(parseNegativePrompt("$-6 + (-5)$"), "a_neg_add_m5pm6");
  assert.equal(parseNegativePrompt("Hitung $-14 + 12$"), undefined);
  assert.equal(parseNegativePrompt("Hitung $3 - 8$"), "a_neg_sub_3m8");
  assert.equal(parseNegativePrompt("Hitung $8 - 3$"), undefined);
  assert.equal(parseNegativePrompt("Hitung $-7 - 4$"), "a_neg_sub_m7m4");
  assert.equal(parseNegativePrompt("Hitung $4 - (-8)$"), "a_neg_sub_4mm8");
  assert.equal(parseNegativePrompt("$-4 - (-5)$"), "a_neg_sub_m4mm5");
  assert.equal(parseNegativePrompt("Hitung $(-6) \\times 7$"), "a_neg_mul_m6x7");
  assert.equal(parseNegativePrompt("Hitung $7 \\times (-6)$"), "a_neg_mul_m6x7");
  assert.equal(parseNegativePrompt("Hitung $7(-6)$"), "a_neg_mul_m6x7");
  assert.equal(parseNegativePrompt("Hitung $(-6)(-7)$"), "a_neg_mul_m6xm7");
  assert.equal(parseNegativePrompt("Hitung $(-7)(-6)$"), "a_neg_mul_m6xm7");
  assert.equal(parseNegativePrompt("Hitung $\\dfrac{-42}{7}$"), "a_neg_div_m6d7");
  assert.equal(parseNegativePrompt("Hitung $42 \\div (-7)$"), "a_neg_div_6dm7");
  assert.equal(parseNegativePrompt("Hitung $(-42) \\div (-7)$"), "a_neg_div_m6dm7");
  assert.equal(parseNegativePrompt("Hitung $\\dfrac{-70}{7}$"), undefined); // quotient 10 > 9
});

test("old aggregate a_neg_* attempts recover into exact single cells without spreading or leaking signs", async () => {
  await log.start("neg-history");
  const now = Date.now();
  let seq = 0;
  const rec = (id: string, skill: string, q: string, p: string, think: number, ok = true, ctx = "s1") =>
    log.record({ id, t: now + ++seq * 1000, q, v: 0, item: { p, a: ["-42"] }, skills: [skill], out: ok ? "right" : "wrong", first: ok ? "right" : "wrong", help: 0, tries: 1, ms: think, think, mode: "warm", labelled: false, ctx });

  rec("old1", "a_neg_mul", "a_neg_mul.1", "Hitung $(-6) \\times 7$", 2200, true, "c1");
  rec("old2", "a_neg_mul", "a_neg_mul.2", "Hitung $7(-6)$", 1800, true, "c2");
  rec("old3", "a_neg_mul", "a_neg_mul.1", "Hitung $(-6) \\times 7$", 1500, false, "c2");
  // Sign-only MC question must never leak into numeric multiplication facts
  log.record({ id: "sign1", t: now + 10, q: "a_neg_mul_sign.1", v: 0, item: { p: "Apa tanda hasil $(-6) \\times 7$?", o: ["Negatif", "Positif"] }, skills: ["a_neg_mul_sign"], out: "right", first: "right", help: 0, tries: 1, ms: 900, think: 900, mode: "warm", labelled: false, ctx: "c1" });
  // Out-of-range aggregate answer must not spread to any cell
  rec("big1", "a_neg_add", "a_neg_add.1", "Hitung $-14 + 12$", 1200, true, "c1");
  // Direct granular attempt combines with recovered attempts
  rec("new1", "a_neg_mul_m6x7", "a_neg_mul_m6x7.1", "$(-6) \\times 7$", 1400, true, "c3");

  const l = await learner(g);
  assert.deepEqual(l.attempts("a_neg_mul_m6x7").map(a => a.id), ["old1", "old2", "old3", "new1"]);
  assert.equal(l.attempts("a_neg_mul_m7x6").length, 0);
  const st = speedStats(l, "a_neg_mul_m6x7");
  assert.equal(st.count, 4);
  assert.equal(st.ms, 1800);
  assert.equal(st.accuracy, 0.75);
  assert.deepEqual(st.history.map(x => x.ms), [2200, 1800, 1400]);
  assert.equal(speedStats(l, "a_neg_mul_m7x6").count, 0);
  assert.equal(l.attempts("a_neg_add_m4p2").length, 0);
});

test("neg/* routes and sub-lessons resolve to granular fact sets and stay clean in mixed pool", async () => {
  await log.start("neg-pool");
  assert.equal(facts(g, "neg/add").length, 126);
  assert.equal(facts(g, "neg/sub").length, 279);
  assert.equal(facts(g, "neg/mul").length, 126);
  assert.equal(facts(g, "neg/div").length, 243);
  assert.equal(facts(g, "a_neg_add_diff").length, 81);
  assert.equal(facts(g, "a_neg_add_same").length, 45);
  assert.equal(facts(g, "a_neg_sub_neg").length, 162);
  assert.equal(facts(g, "a_neg_add_m8p3").length, 126);

  const l = await learner(g), all = new Set(pool(g, { ...l, known: () => true }));
  for (const id of ["a_neg_add", "a_neg_add_same", "a_neg_add_diff", "a_neg_sub", "a_neg_sub_neg", "a_neg_mul", "a_neg_div"]) {
    assert.ok(!all.has(id), `${id} should not be in mixed pool`);
  }
  assert.ok(all.has("a_neg_mul_sign"), "sign-only skill remains drillable");
  assert.ok(all.has("a_neg_add_m8p3") && all.has("a_neg_div_m6dm7"));
});
