import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { prepare } from "../src/data.ts";
import { CALIB_BANDS, CalibController, CompassController, XRayController, snapshot } from "../src/proto-engines.ts";

const loadRealGraph = () => prepare(JSON.parse(readFileSync(new URL("../public/graph.json", import.meta.url), "utf8")));

test("CompassController scopes basics below calculus, finishes within 9 Qs, and checks unchecked topics", () => {
  const g = loadRealGraph();
  const basics = new CompassController(g, "basics", 42);
  const calc = new CompassController(g, "calculus", 42);
  assert.ok(basics.scopeCount < 160, `basics too big: ${basics.scopeCount}`);
  assert.ok(calc.scopeCount > 400, `calculus too small: ${calc.scopeCount}`);

  const q1 = basics.next();
  assert.ok(q1);
  assert.ok((g.byId.get(q1.uses[0])?.lv ?? 9) <= 1.6, `first compass question too hard: ${q1.q.id}`);

  let steps = 0;
  while (basics.next() && steps < 12) {
    basics.answer(steps % 2 === 0 ? "right" : "wrong", { ms: 2500 });
    steps++;
  }
  assert.ok(steps <= 9, `compass exceeded targetMax: ${steps}`);
  assert.equal(basics.isDone, true);

  const snap = snapshot(g, basics.events, 42);
  const unchecked = basics.uncheckedTopics(snap);
  assert.ok(unchecked.length > 0);
  const before = basics.events.length;
  const tp = basics.startTopicCheck(unchecked[0].id);
  assert.ok(tp);
  basics.answer("right", { ms: 1500 });
  assert.equal(basics.events.length, before + 1);
});

test("XRayController climbs on right, zooms into single checks on ambiguous miss, and isolates signed tag", () => {
  const g = loadRealGraph();

  // All-right climbs rungs upward.
  const strong = new XRayController(g, 2, 77);
  const startRung = strong.rung;
  const p1 = strong.next();
  assert.ok(p1);
  strong.answer("right", { ms: 4000 });
  assert.ok(strong.rung > startRung, `expected climb from ${startRung}, got ${strong.rung}`);

  // Ambiguous skip on a compound question switches to isolate mode with single-skill checks.
  const iso = new XRayController(g, 3, 77);
  const cp = iso.next();
  assert.ok(cp);
  iso.answer("skip", { ms: 1000 });
  if (cp.uses.length > 1) {
    assert.equal(iso.mode, "isolate");
    const single = iso.next();
    assert.ok(single);
    assert.equal(single.uses.length, 1);
    iso.answer("wrong", { ms: 2000 });
    assert.equal(iso.mode, "xray");
  }

  // Signed miss records blamed tag and credited passed skills in trace.
  const signed = new XRayController(g, 3, 77);
  const sp = signed.next();
  assert.ok(sp);
  if (sp.uses.length >= 2) {
    signed.answer("wrong", { tag: sp.uses[0], passed: sp.uses.slice(1), ms: 5000 });
    assert.equal(signed.trace[0].tag, sp.uses[0]);
    assert.deepEqual(signed.trace[0].passed, sp.uses.slice(1));
  }
});

test("CalibController never proves skills from self-ratings alone, plans 4..6 boundary Qs, and drops on upper miss", () => {
  const g = loadRealGraph();
  const c = new CalibController(g, { frac: "can", alg: "can", fn: "unsure", trig: "unsure", diff: "new", int: "new" }, 101);
  const before = snapshot(g, c.events, 101);
  assert.equal(before.provedCount, 0, "self-rating alone must not mark anything proved");
  assert.ok(c.queue.length >= 4 && c.queue.length <= 6, `unexpected boundary plan size: ${c.queue.length}`);

  const first = c.next();
  assert.ok(first);
  const initialTotal = c.totalPlanned;
  c.answer("wrong", { ms: 3000 });
  assert.ok(c.totalPlanned >= initialTotal && c.totalPlanned <= c.max);

  while (c.next()) c.answer("right", { ms: 2000 });
  assert.equal(c.isDone, true);
  assert.equal(c.comparison().length, CALIB_BANDS.length);
  const after = snapshot(g, c.events, 101);
  assert.ok(after.provedCount > 0 || after.missedCount > 0);
});
