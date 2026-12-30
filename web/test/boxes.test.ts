// Lines with boxes: every one in the content can be filled in, and what is said about a mistake is true.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import katex from "katex";
import type { ShapeNode } from "../src/mathinput.ts";
import { test } from "node:test";
import { askable, checkBoxes, stepQuestion } from "../src/coach.ts";
import { full, type Step } from "../src/data.ts";
import { padFor, keysNeeded } from "../src/keys.ts";

// Node has no browser MathLive element or Vite asset loader.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "mathlive") return { url: "data:text/javascript,export class MathfieldElement {}", shortCircuit: true };
    if (specifier.endsWith(".css") || specifier.endsWith(".svg?raw"))
      return { url: 'data:text/javascript,export default "";', shortCircuit: true };
    return next(specifier, context);
  },
});
const { parseShape } = await import("../src/mathinput.ts");
hooks.deregister();

const dir = new URL("../public/q/", import.meta.url);
const all = readdirSync(dir).filter(f => /^[ab]_ns_/.test(f)).flatMap(f => full(JSON.parse(readFileSync(new URL(f, dir), "utf8")))).flatMap(q => q.v.map((v: any) => ({ id: q.id, v, st: v.st as Step[] })));
const at = (b: string, ba: string[]): Step => ({ d: "", x: "", b, ba });
const sq = at("(\\square -\\square )(\\square +\\square )", ["70", "3", "70", "3"]), p = "Hitung $67 \\times 73$";

test("the right parts are right, one part too many is not, and an empty box is asked for", () => {
  for (const { id, v, st } of all) for (const s of st) if (s.ba) {
    assert.equal(s.b!.split("\\square").length - 1, s.ba.length, `${id} ${v.p}: ${s.b}`);
    assert.deepEqual(checkBoxes(s, s.ba, v.p), { kind: "right" }, `${id} ${v.p}: ${s.b}`);
    assert.equal(checkBoxes(s, s.ba.map(() => "7919"), v.p).kind, "wrong", `${id} ${v.p}: ${s.b}`);
    assert.equal(checkBoxes(s, s.ba.map(() => ""), v.p).kind, "nudge");
  }
});
test("every step of a trick can be asked, and at least two are left the second time", () => {
  for (const { id, v, st } of all) {
    assert.ok(st.every(askable), `${id} ${v.p}: ${st.findIndex(s => !askable(s))}`);
    const left = st.filter(s => !s.m); if (left.length < st.length) assert.ok(left.length >= 2 && left.at(-1)!.a !== undefined, id);
  }
});
test("a wrong part keeps the others and says what the bracket makes", () => {
  assert.deepEqual(checkBoxes(sq, ["70", "3", "70", "4"], p), { kind: "wrong", bad: [3], got: ["70+4", "74"], want: "73" });
  assert.deepEqual(checkBoxes(sq, ["68", "1", "70", "3"], p), { kind: "wrong", bad: [0, 1] }); // 68 − 1 is 67, but 68 is not round
  assert.deepEqual(checkBoxes(at("\\square ^2-\\square ^2", ["70", "3"]), ["3", "70"], p), { kind: "wrong", bad: [0, 1] });
});
test("parts that may change places count either way round", () => {
  assert.equal(checkBoxes(at("(\\square +\\square )+\\square ", ["27", "13", "38"]), ["13", "27", "38"]).kind, "right");
  assert.equal(checkBoxes(at("(\\square +\\square )+\\square ", ["27", "13", "38"]), ["27", "38", "13"]).kind, "wrong");
  assert.equal(checkBoxes(at("91=\\square \\times\\square ", ["7", "13"]), ["13", "7"]).kind, "right");
  assert.equal(checkBoxes(at("18=\\square \\times\\square ,\\quad30=\\square \\times\\square ", ["6", "3", "6", "5"]), ["3", "6", "5", "6"]).kind, "right");
  assert.equal(checkBoxes(at("\\square +\\square ", ["470", "47"]), ["470", "50-3"]).kind, "nudge");
});
test("the keyboard has what the boxes need", () => {
  for (const { id, v, st } of all) st.forEach((s, i) => {
    if (!askable(s)) return;
    const pad = padFor(stepQuestion(v, st, i)), keys = [...pad.main, ...pad.context];
    for (const x of s.ba ?? [s.a!]) for (const k of keysNeeded(x)) assert.ok(keys.includes(k), `${id} ${v.p} step ${i + 1}: ${k} for ${x}`);
  });
});

test("shapes keep nested groups and static math intact", () => {
  const box = { t: "box" };
  assert.deepEqual(parseShape("\\frac{\\square}{x^{2}}"), [{ t: "frac", num: [box], den: [{ t: "text", s: "x^{2}" }] }]);
  assert.deepEqual(parseShape("\\sqrt[\\square]{\\square}"), [{ t: "rad", idx: "\\square", body: [box] }]);
  assert.deepEqual(parseShape("\\frac{1}{2}"), [{ t: "text", s: "\\frac{1}{2}" }]);
  assert.deepEqual(parseShape("x^{\\sqrt[3]{\\square}}\\quad\\square"), [
    { t: "text", s: "x" }, { t: "sup", body: [{ t: "rad", idx: "3", body: [box] }] }, { t: "break" }, box,
  ]);
});

test("all question shapes have balanced KaTeX fragments and one field per answer", () => {
  function inspect(nodes: ShapeNode[]): number {
    let count = 0;
    for (const node of nodes) {
      if (node.t === "text") {
        assert.ok(!node.s.includes("\\square"), node.s);
        katex.renderToString(node.s, { throwOnError: true, strict: false });
      } else if (node.t === "box") count++;
      else if (node.t === "frac") count += inspect(node.num) + inspect(node.den);
      else if (node.t === "sup" || node.t === "rad") {
        if (node.t === "rad" && node.idx) count += inspect(parseShape(node.idx));
        count += inspect(node.body);
      }
    }
    return count;
  }
  for (const file of readdirSync(dir).filter(f => f.endsWith(".json"))) {
    const questions = full(JSON.parse(readFileSync(new URL(file, dir), "utf8")));
    for (const q of questions) for (const v of q.v) for (const s of v.st ?? []) {
      if (s.b) assert.equal(inspect(parseShape(s.b)), s.ba?.length, q.id + " " + s.b);
    }
  }
});
