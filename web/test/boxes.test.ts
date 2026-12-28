// Lines with boxes: every one in the content can be filled in, and what is said about a mistake is true.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { askable, checkBoxes, stepQuestion } from "../src/coach.ts";
import { full, type Step } from "../src/data.ts";
import { padFor, keysNeeded } from "../src/keys.ts";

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
