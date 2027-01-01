import test from "node:test";
import assert from "node:assert/strict";
import { expression, fixed, place, signTables, zoomed, type NegativeFact } from "../src/heat-axis.ts";

const log = (...s: number[]) => s.map(x => Math.log2(x));
test("fixed axis: double the target is weak, half of it strong", () => {
  const a = fixed("speed", 2.5);
  assert.deepEqual([5, 2.5, 1.25, 0.7, 9].map(s => +place(Math.log2(s), a).toFixed(3)), [0, 0.5, 1, 1, 0]);
  assert.equal(place(0.75, fixed("accuracy")), 0.5);
});
test("zoomed axis: tells fast facts apart", () => {
  const xs = log(0.6, 0.7, 0.7, 0.8, 0.8, 0.9, 0.9, 1, 1.1, 1.3), a = zoomed("speed", xs)!;
  assert.equal(place(Math.log2(1.3), a), 0);
  assert.ok(place(Math.log2(0.7), a) > 0.8);
});
test("zoomed axis: one odd fact doesn't stretch it", () => {
  const xs = log(...Array.from({ length: 30 }, (_, i) => 1 + i / 30), 40);
  assert.ok(2 ** zoomed("speed", xs)!.weak < 2.1);
});
test("zoomed axis: equal facts stay in the middle", () => {
  const a = zoomed("speed", log(1, 1, 1.02, 1.02, 1.01, 1))!;
  assert.ok(Math.abs(2 ** (a.weak - a.strong) - 1.5) < 1e-9);
  for (const s of [1, 1.02]) assert.ok(Math.abs(place(Math.log2(s), a) - 0.5) < 0.05);
});
test("zoomed axis: accuracy ends at 100%, and too few facts give none", () => {
  const a = zoomed("accuracy", [1, 1, 1, 1, 0.95, 1])!;
  assert.equal(a.strong, 1); assert.ok(Math.abs(a.weak - 0.8) < 1e-9);
  assert.equal(place(1, a), 1);
  assert.equal(zoomed("accuracy", [1, 0.5, 1, 1]), undefined);
});
test("negative facts stand in one table for each pattern of signs", () => {
  const facts: NegativeFact[] = [{ id: "p", op: "+", left: -8, right: 3 }, { id: "q", op: "+", left: -2, right: -5 }, { id: "r", op: "+", left: 4, right: -1 },
    { id: "d", op: "/", left: -24, right: 3 }, { id: "e", op: "/", left: 24, right: -3 }, { id: "s", op: "-", left: 2, right: 5 }];
  const [mixed, both] = signTables(facts, "+");
  assert.equal(mixed.at.get("-8,3"), "p"); assert.equal(mixed.at.get("-1,4"), "r");
  assert.equal(both.at.get("-2,-5"), "q"); assert.equal(both.at.get("-5,-2"), "q");
  assert.deepEqual(both.rows, [-2, -5]);
  const [a, b] = signTables(facts, "/");
  assert.equal(a.at.get("-8,3"), "d"); assert.equal(b.at.get("-8,-3"), "e");
  assert.equal(expression("/", -8, 3), "−24 ÷ 3"); assert.equal(expression("/", -8, -3), "24 ÷ (−3)"); assert.equal(expression("-", -2, -5), "−2 − (−5)");
  assert.equal(signTables(facts, "-").length, 1);
});
