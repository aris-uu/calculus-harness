import { test } from "node:test";
import assert from "node:assert/strict";
import { LENGTH } from "../src/engine.ts";
import { minutesFor, most } from "../src/length.ts";

test("the time told for the first test follows its number of questions", () => {
  assert.equal(minutesFor(12), 10); // 8 minutes, rounded up to five
  assert.equal(minutesFor(20), 15);
  assert.equal(minutesFor(30), 20);
  assert.equal(minutesFor(1), 5);
  assert.deepEqual(most(LENGTH.max - 6), { questions: 6, minutes: 5 });
  assert.equal(most(LENGTH.max + 3).questions, 1);
});
