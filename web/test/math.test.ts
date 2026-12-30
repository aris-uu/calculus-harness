import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, equal, check, evaluate } from "../src/math.ts";
const v = (p: string, a: string | string[], x = {}) => ({ p, a: [a].flat(), ...x });
const k = (q: any, ...t: string[]) => { const r = check(q, t); return r.kind === "nudge" ? r.code : r.kind; };
const eq = (a: string, b: string) => equal(parse(a), parse(b));

test("reading", () => {
  assert.equal(evaluate(parse("-3^2"), {}), -9);
  assert.equal(evaluate(parse("1{,}5+0,5"), {}), 2);
  assert.equal(evaluate(parse("2\\frac12"), {}), 2.5);
  assert.equal(evaluate(parse("2\\sqrt{9}"), {}), 6);
  assert.ok(eq("\\sin 2x", "\\sin\\left(2x\\right)"));
  assert.ok(!eq("\\sin 2x", "2\\sin x"));
  assert.ok(eq("\\sin^2 x+\\cos^2x", "1"));
  assert.ok(eq("\\sin x\\cos h", "\\cos(h)\\sin(x)"));
  assert.ok(eq("\\sin^{-1}x", "\\arcsin x"));
  assert.ok(eq("\\sin(x)^2", "\\sin^{2}x"));
  assert.ok(eq("|x-2|", "\\left|2-x\\right|"));
  assert.ok(eq("|x||y|", "|xy|"));
  assert.ok(!eq("\\sqrt{x^2}", "x"));
  assert.ok(eq("x^{\\frac12}x", "x\\sqrt{x}"));
  assert.ok(eq("sin(x)", "\\sin x"));
  assert.ok(eq("\\log_2 8", "3"));
  assert.ok(eq("e^{x\\ln 2}", "2^x"));
  for (const [s, c] of [["2\\sin-3", "noarg"], ["(x+1", "bracket"], ["", "empty"], ["\\frac{1}{\\placeholder{}}", "empty"], ["x+", "empty"], ["2x)", "bracket"]])
    assert.throws(() => parse(s), (e: any) => e.code === c, s);
});
test("unfinished answers are nudged, not marked wrong", () => {
  assert.equal(k(v("Hitung $-16 - 9$", "-25"), "-16-9"), "finish");
  assert.equal(k(v("Hitung $-16 - 9$", "-25"), "-25"), "right");
  assert.equal(k(v("Hitung $-16 - 9$", "-25"), "-7"), "wrong");
  assert.equal(k(v("Sederhanakan $\\dfrac{x^{9}}{x^{2}}$", "x^{7}"), "\\frac{x^9}{x^2}"), "finish");
  assert.equal(k(v("Sederhanakan $5x - 12x$", "-7x"), "5x-12x"), "finish");
  assert.equal(k(v("Sederhanakan $5x - 12x$", "-7x"), "7y"), "letter");
  assert.equal(k(v("Hitung", "\\frac{3}{2}"), "1{,}5"), "right");
  assert.equal(k(v("Hitung", "\\frac{3}{2}"), "\\frac{6}{4}"), "right");
});
test("forms", () => {
  const f = v("Faktorkan $12x^2 + 16x$", "4 x \\left(3 x + 4\\right)", { form: "factored" });
  assert.equal(k(f, "4x(3x+4)"), "right");
  assert.equal(k(f, "x(12x+16)"), "wrong");
  assert.equal(k(f, "4(3x^2+4x)"), "wrong");
  assert.equal(k(f, "12x^2+16x"), "finish");
  const g = v("Faktorkan $x^2-9$", "(x-3)(x+3)", { form: "factored" });
  assert.equal(k(g, "(x+3)(x-3)"), "right");
  assert.equal(k(g, "-(3-x)(x+3)"), "right");
  assert.equal(k(v("s", "\\frac{2}{9}", { form: "lowest" }), "\\frac{4}{18}"), "wrong");
  assert.equal(k(v("s", "3\\sqrt{5}", { form: "surd" }), "\\sqrt{45}"), "finish");
  assert.equal(k(v("s", "3\\sqrt{6}", { form: "surd" }), "\\sqrt{9\\times 6}"), "finish");
  assert.equal(k(v("s x", "-7x", { form: "collected" }), "-12x+5x"), "finish");
  assert.equal(k(v("s x", "4x^{-4}", { form: "nofrac" }), "4(1/x^4)"), "finish");
  assert.equal(k(v("s x", "\\frac{2}{x^2}", { form: "nonegpow" }), "2(x^{-1})^2"), "finish");
  assert.equal(k(v("s x", "\\frac{1}{2}x^{-2}", { form: "negpow" }), "\\frac{1}{2}x^{-2}"), "right");
  assert.equal(k(v("s x", "\\frac{1}{2}x^{-2}", { form: "negpow" }), "1/(x^2\\cdot 2)"), "finish");
  assert.equal(k(v("s x", "x^{\\frac{5}{3}}", { form: "singlepow" }), "(x^5)^{1/3}"), "finish");
  assert.equal(k(v("s x", "x^{9}", { form: "singlepow" }), "x^{6+3}"), "finish");
  assert.equal(k(v("s x", "x^{9}", { form: "singlepow" }), "x^3\\cdot x^6"), "finish");
  assert.equal(k(v("s", "\\frac{7\\sqrt{6}}{6}", { form: "ratden" }), "\\frac{7}{\\sqrt6}"), "ratden");
  assert.equal(k(v("s x", "x^2+14x+49", { form: "expanded" }), "(x+7)^2"), "finish");
  assert.equal(k(v("s", "\\frac{1}{4}", { form: "decimal" }), "\\frac14"), "decimal");
  assert.equal(k(v("s x", "\\frac{2x+3}{x(x+3)}", { form: "single" }), "\\frac1x+\\frac1{x+3}"), "single");
});
test("several answers", () => {
  const q = v("Selesaikan $x^2=9$", ["3", "-3"], { un: 1 });
  assert.equal(k(q, "-3", "3"), "right");
  assert.equal(k(q, "3", "3"), "wrong");
  assert.equal(k(q, "3", ""), "empty");
  assert.equal(k(v("$x$", "5"), "x=5"), "right");
});

test("lowest terms require reducing fractions and writing whole numbers without a denominator", () => {
  for (const [answer, typed] of [["2", "\\frac{2}{1}"], ["-2", "\\frac{2}{-1}"], ["\\frac{2}{9}", "\\frac{4}{18}"]])
    assert.deepEqual(check(v("", answer, { form: "lowest" }), [typed]), { kind: "wrong", tag: "a_fr_simp", reason: "lowest" });
  assert.equal(k(v("", "2", { form: "lowest" }), "2"), "right");
});

test("signed fractions distinguish misplaced and redundant minus signs", () => {
  const signed = (answer: string, typed: string) => check(v("", answer, { form: "signed" }), [typed]);
  for (const [answer, typed] of [
    ["-\\frac{1}{2}", "\\frac{1}{-2}"], ["\\frac{7}{9}", "\\frac{-7}{-9}"],
    ["\\frac{6}{7}", "-\\frac{-6}{7}"], ["\\frac{7}{9}", "-\\frac{7}{-9}"],
  ]) assert.deepEqual(signed(answer, typed), { kind: "wrong", tag: "a_fr_sign", reason: "signed" });
  assert.deepEqual(signed("-\\frac{1}{2}", "\\frac{-1}{2}"), { kind: "nudge", code: "frontsign", field: 0 });
  assert.deepEqual(signed("2", "1+1"), { kind: "nudge", code: "finish", field: 0 });
  for (const x of ["-\\frac{1}{2}", "\\frac{7}{9}"]) assert.deepEqual(signed(x, x), { kind: "right" });
});

test("known mistakes can identify skills demonstrated by a wrong answer", () => {
  assert.deepEqual(check({ p: "", a: ["2"], bad: [["-2", "sign", "Check the sign", ["divide"]]] }, ["-2"]),
    { kind: "wrong", tag: "sign", msg: "Check the sign", passed: ["divide"] });
});

test("expanded polynomial inside trig remains equivalent despite large sample points", () => {
  assert.equal(
    k(v("Turunkan $y=\\sin((x^2+4)^2)$", "4x(x^2+4)\\cos((x^2+4)^2)"), "4x(x^2+4)\\cos(x^4+8x^2+16)"),
    "right",
  );
});
