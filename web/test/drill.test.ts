// The order of a drill, and what one minute of it changes in the model.
import { test } from "node:test";
import "fake-indexeddb/auto";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { prepare } from "../src/data.ts";
import { deck, facts, order, pool, quickToday } from "../src/learn/drill.ts";
import * as log from "../src/learn/log.ts";
import { learner } from "../src/learn/model.ts";
import type { Attempt } from "../src/learn/types.ts";
import { typed } from "../src/typed.ts";

const DAY = 864e5, ids = ["a", "b", "c", "d", "e", "f", "g", "h"];
let n = 0;
const family = () => prepare({ strands: [], gates: [{ id: "s" }], combos: [], nodes: [
  { id: "fam", strand: "S", title: "", en: "", lv: 1, req: [], conf: [], topic: "s", qs: [["fam.0", "input", 4, 0, 1]] },
  ...ids.map((id, i) => ({ id, strand: "S", title: id, en: id, lv: 1, req: ["fam"], conf: [], topic: "s", qs: [[`${id}.0`, "input", 1, 0, 1], [`${id}.1`, "input", 1, 0, 1]], kind: "skill", auto: { s: 2.5, q: [`${id}.0`, `${id}.1`], group: "fam", grid: [1, i], probe: false } })),
] });
const answer = (id: string, way: number, think: number, days = 0, o: Partial<Attempt> = {}) => log.record({ id: `d${++n}`, t: Date.now() - days * DAY + n, q: `${id}.${way}`, v: 0, item: { p: "", a: ["3"] }, skills: [id], out: "right", first: "right", help: 0, tries: 1, ms: think, think, mode: "warm", labelled: false, ctx: `r${days}`, ...o });
const wrong = { out: "wrong", first: "wrong" } as const;

test("quick cards pass once; every card is seen before any repeats", () => {
  const d = deck(ids), seen: string[] = [];
  for (let i = 0; i < 8; i++) { const x = d.next(); seen.push(x); d.answer(x, "quick"); }
  assert.deepEqual(seen, ids);
  assert.equal(d.next(), "a", "time left: the oldest again");
});
test("a wrong card is back after one other and has to go quickly twice", () => {
  const d = deck(ids), seen: string[] = [];
  for (let i = 0; i < 8; i++) { const x = d.next(); seen.push(x); d.answer(x, i ? "quick" : "wrong"); }
  assert.deepEqual(seen, ["a", "b", "a", "c", "d", "e", "a", "f"]);
});
test("never the same card twice in a row, and at most a few weak ones at once", () => {
  for (const size of [2, 3, 8]) {
    const d = deck(ids.slice(0, size)), seen: string[] = [];
    for (let i = 0; i < 40; i++) { const x = d.next(); assert.notEqual(x, seen.at(-1)); seen.push(x); d.answer(x, i < 20 ? "wrong" : "quick"); }
    assert.ok(new Set(seen.slice(0, 12)).size <= 5);
  }
  const one = deck(["a"]); one.answer(one.next(), "quick"); assert.equal(one.next(), "a");
});
test("a chosen fact keeps returning among its family", () => {
  const d = deck(ids, "e"), seen: string[] = [];
  for (let i = 0; i < 9; i++) { const x = d.next(); seen.push(x); d.answer(x, "quick"); }
  assert.deepEqual(seen.map(x => x === "e"), [true, false, false, true, false, false, true, false, false]);
});
test("one quick answer does a fact for the day, two days make it fluent, and practice never blanks it", async () => {
  await log.start("drill1"); const g = family();
  answer("a", 0, 1000);
  let l = await learner(g), f = l.fluency("a")!;
  assert.ok(!l.known("fam")); assert.equal(f.state, "can"); assert.ok(quickToday(f));
  answer("b", 0, 1000, 1); answer("b", 0, 1000);
  answer("c", 0, 9000);
  answer("d", 0, 1000, 0, wrong); answer("d", 1, 1000);
  answer("e", 0, 9000); answer("e", 1, 1000); answer("e", 0, 1000);
  l = await learner(g);
  assert.equal(l.fluency("b")!.state, "fluent");
  assert.ok(l.fluency("c")!.slow);
  assert.equal(l.fluency("d")!.state, "can"); assert.ok(!quickToday(l.fluency("d")));
  assert.ok(quickToday(l.fluency("e")));
});
test("wrong and slow facts come first, those done today last", async () => {
  await log.start("drill2"); const g = family();
  answer("a", 0, 1000); answer("b", 0, 9000); answer("c", 0, 1000, 0, wrong); answer("d", 0, 1000, 1);
  answer("e", 0, 1000, 2); answer("e", 0, 1000, 1);
  const o = order(g, await learner(g), facts(g, "a"));
  assert.deepEqual([o.slice(0, 3), o.slice(-2)], [["c", "b", "d"], ["e", "a"]]);
});
test("an untried strategy is not taken for known, and stays out of the mix of known skills", async () => {
  await log.start("drill3");
  const g = prepare({ strands: [], gates: [{ id: "s" }], combos: [], nodes: [
    { id: "base", strand: "S", title: "", en: "", lv: 1, req: [], conf: [], topic: "s", qs: [["base.0", "input", 4, 0, 1]] },
    { id: "trick", strand: "S", title: "", en: "", lv: 1, req: ["base"], conf: [], topic: "s", qs: [["trick.0", "input", 4, 0, 1]], kind: "skill", auto: { s: 5, q: ["trick.0"], probe: false } },
  ] });
  for (let v = 0; v < 3; v++) answer("base", 0, 1000, 0, { v });
  const l = await learner(g);
  assert.ok(l.known("base") && !l.known("trick"));
  assert.ok(!pool(g, l).includes("trick") && pool(g, l, "S").includes("trick"));
});

test("pool scopes trik and fakta include only learned items of that role", async () => {
  await log.start("drill4");
  const g = prepare({ strands: [], gates: [{ id: "s" }], combos: [], nodes: [
    { id: "tr1", strand: "S", title: "", en: "", lv: 1, req: [], conf: [], topic: "s", qs: [["tr1.1", "input", 4, 0, 1]], kind: "skill", auto: { s: 5, q: ["tr1.1"], probe: false, trick: { set: "add", ex: "1+1" } } },
    { id: "tr2", strand: "S", title: "", en: "", lv: 1, req: [], conf: [], topic: "s", qs: [["tr2.1", "input", 4, 0, 1]], kind: "skill", auto: { s: 5, q: ["tr2.1"], probe: false, trick: { set: "add", ex: "2+2" } } },
    { id: "fa1", strand: "S", title: "", en: "", lv: 1, req: [], conf: [], topic: "s", qs: [["fa1.1", "input", 4, 0, 1]], kind: "skill", auto: { s: 3, q: ["fa1.1"], probe: false, fact: { set: "num", ex: "2^3=8" } } },
    { id: "fa2", strand: "S", title: "", en: "", lv: 1, req: [], conf: [], topic: "s", qs: [["fa2.1", "input", 4, 0, 1]], kind: "skill", auto: { s: 3, q: ["fa2.1"], probe: false, fact: { set: "num", ex: "3^3=27" } } },
    { id: "sk1", strand: "S", title: "", en: "", lv: 1, req: [], conf: [], topic: "s", qs: [["sk1.1", "input", 4, 0, 1]], kind: "skill", auto: { s: 4, q: ["sk1.1"], probe: false } },
  ] });
  for (let v = 0; v < 3; v++) { answer("tr1", 1, 1000, 0, { v }); answer("fa1", 1, 1000, 0, { v }); answer("sk1", 1, 1000, 0, { v }); }
  const l = await learner(g);
  assert.deepEqual(pool(g, l, "trik"), ["tr1"]);
  assert.deepEqual(pool(g, l, "fakta"), ["fa1"]);
});

test("sign recall facts keep tap choices in typed()", () => {
  for (const id of ["a_neg_mul_sign", "d_quad_sign"]) {
    const qs = JSON.parse(readFileSync(new URL(`../public/q/${id}.json`, import.meta.url), "utf8"));
    const mc = qs.find((q: any) => q.kind === "mc");
    assert.ok(mc, id);
    const r = typed(mc, mc.v[0]);
    assert.ok(r && "o" in r, `${id} should retain mc choices`);
  }
});
