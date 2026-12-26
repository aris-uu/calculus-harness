// FSRS-7 against reference values of ts-fsrs 6.0.1 (packages/fsrs/src/models/fsrs-7/model.spec.ts, worked out with fsrs-rs c9562d6 in 32-bit floats).
import { test } from "node:test";
import assert from "node:assert/strict";
import { interval, rating, retrievability, review, type Memory, type Rating } from "../src/learn/fsrs.ts";
import type { Attempt } from "../src/learn/types.ts";

const near = (x: number, want: number, what = "") => assert.ok(Math.abs(x - want) <= Math.max(1e-7, Math.abs(want) * 1e-4), `${what} ${x}, not ${want}`);
const same = (m: Memory, stability: number, stabilityFast: number, difficulty: number) => { near(m.stability, stability, "stability"); near(m.stabilityFast, stabilityFast, "fast"); near(m.difficulty, difficulty, "difficulty"); };
const state: Memory = { stability: 10, stabilityFast: 8, difficulty: 5 };

test("first review", () => {
  same(review(null, 0, 1), 0.1104, 0.08832, 6.1686);
  // the reference finds the interval for "again", 3.3 seconds, to within the same tolerance in recall
  ([[2, 0.5974598], [3, 4.7777247], [4, 53.869392]] as [Rating, number][]).forEach(([g, days]) => assert.ok(Math.abs(retrievability(review(null, 0, g), days) - 0.9) <= 1e-3 && Math.abs(interval(review(null, 0, g)) / days - 1) < 0.01, `grade ${g}: ${interval(review(null, 0, g))}`));
});
test("forgetting curve", () => {
  near(retrievability(state, 0), 0.99999); near(retrievability(state, 0.5), 0.96410644); near(retrievability(state, 21), 0.8774615);
  assert.ok(Math.abs(retrievability(state, interval(state)) - 0.9) <= 1e-3);
});
test("next state", () => {
  same(review(state, 0, 1), 2.2577837, 0.100594744, 9.405907);
  same(review(state, 0, 3), 10.00134, 8, 4.9522996);
  near(interval(review(state, 0, 3)), 12.954835, "interval");
});
test("a whole history", () => {
  let m: Memory | null = null;
  for (const [days, grade] of [[0, 1], [0, 3], [1, 3], [3, 3], [8, 3], [21, 3]] as [number, Rating][]) m = review(m, days, grade);
  same(m!, 25.985723, 700.5589, 5.877549);
});
test("an attempt as a grade", () => {
  const a = { first: "right", out: "right", help: 0, tries: 1, ms: 20000 } as Attempt;
  assert.equal(rating(a), 3); assert.equal(rating(a, 40000), 4); assert.equal(rating(a, 9000), 2);
  assert.equal(rating({ ...a, help: 1 }), 2); assert.equal(rating({ ...a, first: "wrong" }), 1); assert.equal(rating({ ...a, out: "skip" }), 1);
});
