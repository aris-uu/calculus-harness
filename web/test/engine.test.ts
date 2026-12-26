import test from "node:test";
import assert from "node:assert/strict";
import { trust, type Event } from "../src/engine.ts";
const e = (s: number | undefined, x: Partial<Event> = {}): Event => ({ q: "q", uses: ["a"], out: "right", guess: 0.03, ...(s ? { ms: s * 1000 } : {}), ...x });
test("slow right answers count less, against the student's own pace", () => {
  assert.equal(trust([], e(30)), 1);
  assert.equal(trust([], e(3)), 1);
  assert.equal(trust([], e(undefined)), 1);
  assert.equal(trust([], e(600, { out: "wrong" })), 1);
  assert.ok(Math.abs(trust([], e(3600)) - 0.4) < 1e-9); // never less than this
  const mid = trust([], e(100)); assert.ok(mid > 0.4 && mid < 1);
  const slowPerson = Array.from({ length: 9 }, () => e(90)); // the same time is normal for someone who always takes long
  assert.equal(trust(slowPerson, e(100)), 1);
  assert.equal(trust([...slowPerson.slice(0, 8), e(4000)], e(100)), 1); // one long break changes nothing
  assert.ok(trust([], e(100, { uses: ["a", "b"] })) > mid); // compound questions may take longer
});
