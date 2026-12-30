import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { prepare } from "../src/data.ts";
import { area, bands, OnboardingController, presetFromDemo, type Ratings } from "../src/proto-engines.ts";
import type { Outcome } from "../src/engine.ts";

const graph = prepare(JSON.parse(readFileSync(new URL("../public/graph.json", import.meta.url), "utf8")));
const school = presetFromDemo({ activity: "school", stage: "smp" });
const calculus = presetFromDemo({ activity: "college", stage: "calculus" });
const returning = presetFromDemo({ activity: "graduate", stage: "post", frequency: "long" });

test("Survey presets reflect school, current calculus and a long break", () => {
  assert.deepEqual(school, { frac: "can", alg: "unsure", fn: "new", trig: "new", diff: "new", int: "new" });
  assert.deepEqual(calculus, { frac: "can", alg: "can", fn: "unsure", trig: "unsure", diff: "unsure", int: "new" });
  assert.deepEqual(returning, { frac: "unsure", alg: "new", fn: "new", trig: "new", diff: "new", int: "new" });
  assert.notDeepEqual(returning, presetFromDemo({ activity: "graduate", stage: "post", frequency: "often" }));
});

test("Reviewed ratings change routing without recording evidence", () => {
  const advanced = Object.fromEntries(bands.map(id => [id, "can"])) as Ratings;
  const c = new OnboardingController(graph, advanced);
  const beginner = new OnboardingController(graph, returning);
  const first = c.next()!;
  assert.equal(c.next(), first);
  assert.equal(c.events.length, 0);
  assert.equal(c.engine.proved().size, 0);
  assert.equal(c.snapshot().proved, 0);
  assert.deepEqual(c.roughMap().ready, ["frac"]);
  assert.ok(first.uses.some(id => graph.byId.get(id)!.lv >= 5));
  assert.ok(beginner.next()!.uses.every(id => graph.byId.get(id)!.lv <= 2.4));
});

test("Unchecked areas wait for strong prerequisites, including both branches before calculus", () => {
  const c = new OnboardingController(graph, school);
  function record(band: typeof bands[number], out: Outcome = "right") {
    const id = graph.nodes.find(n => area(n) === band)!.id;
    c.events.push({ q: id, uses: [id], out, guess: 0 });
  }
  record("frac");
  record("alg");
  assert.deepEqual(c.roughMap(), {
    strong: ["frac", "alg"], strengthen: [], ready: ["fn", "trig"], later: ["diff", "int"],
  });
  record("fn");
  assert.deepEqual(c.roughMap().later, ["diff", "int"]);
  record("trig");
  assert.deepEqual(c.roughMap().ready, ["diff"]);
  assert.deepEqual(c.roughMap().later, ["int"]);
  record("diff");
  assert.deepEqual(c.roughMap().ready, ["int"]);
  record("diff", "wrong");
  assert.deepEqual(c.roughMap().later, ["int"]);
});

test("A gap in functions blocks derivatives and integrals even with strong trigonometry", () => {
  const c = new OnboardingController(graph, calculus);
  const skills = bands.map(band => graph.nodes.find(n => area(n) === band)!.id);
  const [frac, alg, fn, trig] = skills;
  c.events.push({ q: "combo", uses: [frac, alg, fn, trig], out: "wrong", tag: fn, passed: [frac, alg, trig], guess: 0 });
  assert.deepEqual(c.roughMap(), {
    strong: ["frac", "alg", "trig"], strengthen: ["fn"], ready: [], later: ["diff", "int"],
  });
});

test("A fractions gap blocks unchecked areas even after a clean algebra result", () => {
  const c = new OnboardingController(graph, school);
  const frac = graph.nodes.find(n => area(n) === "frac")!.id;
  const alg = graph.nodes.find(n => area(n) === "alg")!.id;
  c.events.push({ q: frac, uses: [frac], out: "skip", guess: 0 }, { q: alg, uses: [alg], out: "right", guess: 0 });
  assert.deepEqual(c.roughMap(), {
    strong: ["alg"], strengthen: ["frac"], ready: [], later: ["fn", "trig", "diff", "int"],
  });
});

test("Ambiguous misses and skips isolate a member of the real compound question", () => {
  for (const out of ["wrong", "skip"] as const) {
    const c = new OnboardingController(graph, school);
    const p = c.next()!;
    assert.ok(graph.combos.some(x => x.id === p.id));
    c.answer(out, { ms: 4100 });
    assert.equal(c.events[0].ms, 4100);
    assert.equal(c.events[0].out, out);
    const follow = c.next()!;
    assert.equal(follow.uses.length, 1);
    assert.ok(p.uses.includes(follow.uses[0]));
    assert.equal(follow.combo, false);
  }
});

function finish(c: OnboardingController, outcomes: Outcome[]) {
  const before = c.events.length;
  while (c.next()) {
    const p = c.next()!;
    assert.ok(["input", "mc"].includes(p.q.kind));
    assert.ok(p.q.n > 0);
    assert.ok(!c.events.some(e => e.q === p.q.id));
    c.answer(outcomes[c.count % outcomes.length]);
    assert.ok(c.events.length - before <= 12);
  }
  assert.ok(c.isDone);
  assert.deepEqual(c.events, c.engine.events);
  const map = c.roughMap();
  assert.deepEqual(Object.values(map).flat().sort(), [...bands].sort());
  if (map.ready.includes("int")) assert.ok(map.strong.includes("diff"));
  return c.events.length - before;
}

test("Short checks cover exactly six areas without inventing successes or gaps", () => {
  for (const out of ["right", "wrong", "skip"] as const) {
    const c = new OnboardingController(graph, calculus);
    const count = finish(c, [out]);
    assert.ok(count >= 6 && count <= 7);
    const map = c.roughMap();
    if (out === "right") {
      assert.deepEqual(map.strengthen, []);
      for (const id of c.events.flatMap(e => e.uses)) assert.ok(map.strong.includes(area(graph.byId.get(id)!)));
    } else {
      assert.deepEqual(map.strong, []);
      assert.ok(map.strengthen.length > 0);
      for (const e of c.events.filter(e => e.uses.length === 1)) {
        assert.ok(map.strengthen.includes(area(graph.byId.get(e.uses[0])!)));
      }
    }
  }
});

test("A tagged error credits passed members and keeps the gap out of strong areas", () => {
  const c = new OnboardingController(graph, calculus);
  const [tag, ...passed] = c.next()!.uses;
  c.answer("wrong", { tag, passed });
  assert.deepEqual(c.events[0].passed, passed);
  assert.equal(c.events[0].tag, tag);
  const map = c.roughMap();
  const gap = area(graph.byId.get(tag)!);
  assert.ok(map.strengthen.includes(gap));
  for (const id of passed) {
    const other = area(graph.byId.get(id)!);
    if (other !== gap) assert.ok(map.strong.includes(other));
  }
});

test("Daily and full checks retain earlier evidence, avoid repeats and span topics", () => {
  const c = new OnboardingController(graph, school);
  finish(c, ["right", "skip", "wrong"]);
  const initial = [...c.events];
  c.startDailyBatch();
  assert.equal(c.count, 0);
  assert.equal(finish(c, ["right", "wrong"]), 3);
  c.startFullProfile();
  assert.equal(c.count, 0);
  assert.equal(finish(c, ["right", "wrong", "right"]), 12);
  assert.deepEqual(c.events.slice(0, initial.length), initial);
  const deeper = c.events.slice(-12).flatMap(e => e.uses.map(id => area(graph.byId.get(id)!)));
  assert.ok(new Set(deeper).size >= 4);
  assert.ok(c.snapshot().proved > 0);
});
