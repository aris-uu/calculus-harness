import { test } from "node:test";
import assert from "node:assert/strict";
import { checkKind, joined, regions, type Interval } from "../src/kinds/check.ts";
import { parts, say, unmark } from "../src/kinds/say.ts";
const is = (k: any, v: any, x: unknown) => checkKind(k, { p: "", ...v }, x);

test("choice: tag and response of the chosen option", () => {
  const v = { o: ["a", "b", "c"], t: ["", "s_b", ""], m: ["", "coba lagi", ""] };
  assert.deepEqual(is("mc", v, 0), { out: "right" });
  assert.deepEqual(is("mc", v, 1), { out: "wrong", tag: "s_b", msg: "coba lagi" });
  assert.deepEqual(is("mc", v, 2), { out: "wrong" });
  assert.equal(is("mc", v, null).out, "wrong");
});
test("tap: all wanted parts, nothing else", () => {
  const v = { e: "", ok: ["a", "c"], t: { b: "s_b" }, m: { b: "bukan ini" } };
  assert.equal(is("tap", v, ["c", "a"]).out, "right");
  assert.deepEqual(is("tap", v, ["a", "b"]), { out: "wrong", tag: "s_b", msg: "bukan ini" });
  assert.equal(is("tap", v, ["a"]).out, "wrong");
  assert.ok(is("tap", v, ["a"]).msg, "says that something is missing");
});
test("flaw", () => {
  assert.equal(is("flaw", { lines: ["1", "2"], ok: 1, fix: "", t: "s" }, 1).out, "right");
  assert.deepEqual(is("flaw", { lines: ["1", "2"], ok: 1, fix: "", t: "s" }, 0), { out: "wrong", tag: "s" });
});
test("order: items with the same text may be swapped; items that don't belong are named as the problem", () => {
  const v = { items: ["a", "b", "a", "c"], extra: ["x"] };
  assert.equal(is("order", v, [0, 1, 2, 3]).out, "right");
  assert.equal(is("order", v, [2, 1, 0, 3]).out, "right");
  assert.equal(is("order", { items: ["a", "b"] }, [1, 0]).out, "wrong");
  const e = is("order", { items: ["a", "b", "c"], extra: ["x"] }, [0, 3, 1, 2]), m = is("order", { items: ["a", "b", "c"], extra: ["x"] }, [0, 2]), w = is("order", { items: ["a", "b", "c"], extra: ["x"] }, [1, 0, 2]);
  assert.ok(e.out === "wrong" && e.msg); assert.ok(m.out === "wrong" && m.msg && m.msg !== e.msg); assert.deepEqual(w, { out: "wrong" });
});
test("match: equal right sides are interchangeable, unfinished is wrong", () => {
  const v = { l: ["1", "2", "3"], r: ["a", "b", "a", "z"] };
  assert.equal(is("match", v, [0, 1, 2]).out, "right");
  assert.equal(is("match", v, [2, 1, 0]).out, "right");
  assert.equal(is("match", v, [1, 0, 2]).out, "wrong");
  assert.equal(is("match", v, [0, 1, null]).out, "wrong");
});
test("signs", () => {
  const v = { x: ["-1", "3"], rows: [{ l: "f'", s: "+-+", z: "0u" }] };
  assert.equal(is("signs", v, [{ s: "+-+", z: "0u" }]).out, "right");
  assert.equal(is("signs", v, [{ s: "+-+", z: "00" }]).out, "wrong");
  assert.equal(is("signs", v, []).out, "wrong");
});
test("number line: pieces are joined before comparing", () => {
  const I = (...x: any[]) => joined(x as Interval[]);
  assert.deepEqual(I([1, 2, true, false], [2, 3, true, true]), [[1, 3, true, true]]);
  assert.deepEqual(I([1, 2, true, false], [2, 3, false, true]), [[1, 2, true, false], [2, 3, false, true]]);
  assert.deepEqual(I([1, 2, true, false], [2, 2, true, true], [2, 3, false, true]), [[1, 3, true, true]]);
  assert.deepEqual(I([3, null, true, true], [null, -2, true, false]), [[null, -2, false, false], [3, null, true, false]]);
  assert.deepEqual(I([null, 5, false, false], [2, null, false, false]), [[null, null, false, false]]);
  assert.deepEqual(I([2, 2, true, false]), []);
  const v = { lo: -6, hi: 6, ok: [[null, -2, false, false], [3, null, true, false]] };
  assert.equal(is("numline", v, [[3, null, true, false], [null, -2, false, false]]).out, "right");
  assert.ok(is("numline", v, [[null, -2, false, true], [3, null, true, false]]).msg, "right ends, wrong brackets");
  assert.deepEqual(is("numline", v, [[-2, 3, false, true]]), { out: "wrong" });
});
test("graph tasks", () => {
  const g = { x: [-3, 5], y: [-5, 5] };
  const t = (task: any, x: unknown) => is("graph", { g, task }, x).out;
  assert.equal(t({ t: "point", x: 3, y: -4, tol: 0.25 }, [3.25, -4.25]), "right");
  assert.equal(t({ t: "point", x: 3, y: -4, tol: 0.25 }, [3, -3.5]), "wrong");
  assert.equal(t({ t: "x", ok: [-1, 3], tol: 0.2 }, [3.1, -1]), "right");
  assert.equal(t({ t: "x", ok: [-1, 3], tol: 0.2 }, [3.1, 3]), "wrong");
  assert.equal(t({ t: "x", ok: [-1, 3], tol: 0.2 }, [-1, 3, 4]), "wrong");
  assert.equal(t({ t: "slope", at: 0, ok: 2, tol: 0.1 }, 2.1), "right");
  assert.equal(t({ t: "region", cuts: [-1, 3], ok: [0, 2] }, [2, 0]), "right");
  assert.equal(t({ t: "region", cuts: [-1, 3], ok: [0, 2] }, [0]), "wrong");
  assert.deepEqual(regions([-3, 5], [-1, 3]), [[-3, -1], [-1, 3], [3, 5]]);
  assert.deepEqual(regions([-3, 5], [-3, 3, 5]), [[-3, 3], [3, 5]]); // cuts on the edge add nothing
});
test("formulas in words", () => {
  const e = String.raw`\htmlData{tap=all}{\cos^{\htmlData{tap=p}{3}}(\htmlData{tap=in}{4x^{2}-2x})}`;
  assert.deepEqual(parts(e), [{ name: "all", tex: "\\cos^{{3}}({4x^{2}-2x})" }, { name: "p", tex: "3" }, { name: "in", tex: "4x^{2}-2x" }]);
  assert.equal(unmark(e), "{\\cos^{{3}}({4x^{2}-2x})}");
  assert.equal(say(e), "cos pangkat 3 (4x kuadrat − 2x)");
  assert.equal(say(String.raw`\dfrac{x+1}{\sqrt{x}}`), "x + 1 per (akar x)");
  assert.equal(say(String.raw`f'(x) \le -1{,}5`), "f aksen (x) ≤ − 1,5");
});
