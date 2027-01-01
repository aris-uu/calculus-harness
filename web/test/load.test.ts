import test from "node:test";
import assert from "node:assert/strict";
import "fake-indexeddb/auto";
import { prepare, probeNodes } from "../src/data.ts";
import { Engine } from "../src/engine.ts";
import { assessLoad, cognitiveCost, demandOf } from "../src/learn/load.ts";
import { learner, learnerOf } from "../src/learn/model.ts";
import { today, startSession } from "../src/learn/plan.ts";
import * as log from "../src/learn/log.ts";
import type { Attempt } from "../src/learn/types.ts";
import type { Answered } from "../src/store.ts";
import { readAttempts, readRun } from "../results-format.ts";

const basics = ["a", "b", "c"];
const graph = () => prepare({
  strands: [], combos: [], gates: [{ id: "base" }, { id: "goal" }],
  nodes: [
    ...basics.map(id => ({ id, strand: "A", topic: "base", kind: "skill", req: [], lv: 1,
      auto: { s: 4, q: [id + ".1"] }, qs: [[id + ".1", "input", 3, 0]] })),
    { id: "idea", topic: "goal", strand: "A", lv: 4, req: basics, soft: ["b"], drill: basics,
      qs: [["idea.1", "input", 3, 0, 1, basics], ["idea.2", "input", 3, 0, 1, ["a", "a", "idea"]]] },
    { id: "later", topic: "base", strand: "A", lv: 5, req: ["c"], qs: [] },
  ],
});
let n = 0;
const attempt = (k: string, extra: Partial<Attempt> = {}): Attempt => ({
  id: String(++n), t: Date.now(), q: k + ".1", v: 0, skills: [k], item: { p: "1", a: ["1"] },
  first: "right", out: "right", tries: 1, help: 0, mode: "practice", ms: 10000, labelled: false, ...extra,
});
const wrong = { first: "wrong", out: "wrong" } as const;
async function student(slow: boolean) {
  const g = graph();
  await log.start("load" + ++n);
  log.setProfile({ target: { topics: ["goal"] } });
  const now = Date.now();
  for (const day of (slow ? [2, 1] : [1, 0])) for (const k of basics) for (const v of [0, 1, 2])
    log.record(attempt(k, { mode: "warm", v, think: slow ? 12000 : 1500, t: now - day * 86400000 - 10 + v }));
  return g;
}

test("question demand is distinct, excludes the target and falls back to drill then req", () => {
  const g = graph(), l = learnerOf(g, { probe: null, log: [] });
  assert.deepEqual(demandOf(g, "idea", "idea.2"), ["a"]);
  assert.deepEqual(demandOf(g, "idea", "unknown"), basics);
  assert.deepEqual(demandOf(g, "later"), ["c"]);
  assert.equal(cognitiveCost(g, l, "c"), Infinity);
  assert.deepEqual(assessLoad(g, l, "idea"), { total: 1.5, budget: 4, heavy: [], blocked: basics, overloaded: false });
});

test("retrievability adds a bounded cost to concept and skill recall", () => {
  const g = graph(), l = learnerOf(g, { probe: null, log: [] });
  const can = { ...l, known: () => true, p: () => 0.9, status: () => "can" as const };
  assert.equal(cognitiveCost(g, can, "idea"), 0.45);
  assert.equal(cognitiveCost(g, can, "a"), 0.6);
  assert.equal(cognitiveCost(g, { ...can, status: () => "held" }, "idea"), 0.2);
  assert.equal(cognitiveCost(g, { ...can, status: () => "refresh", recall: () => 0.75 }, "idea"), 1.4);
  assert.equal(cognitiveCost(g, { ...can, recall: () => 0.5 }, "a"), 1.4);
  assert.equal(cognitiveCost(g, { ...can, p: () => 0.49 }, "a"), Infinity);
});

test("slow but accurate foundations trigger two warm-ups, highest fanout first", async () => {
  const g = await student(true), l = await learner(g), load = assessLoad(g, l, "idea");
  assert.ok(load.overloaded && load.total >= 5.1);
  assert.equal(load.heavy[0].id, "c");
  assert.ok(cognitiveCost(g, l, "a") >= 1.2);
  assert.equal(assessLoad(g, l, "idea", "idea.2").overloaded, false);
  const tasks = (await today(g)).tasks;
  assert.deepEqual(tasks.slice(0, 2).map(t => t.kind), ["warm", "lesson"]);
  assert.equal(tasks[0].skills.length, 2);
  assert.equal(tasks[0].skills[0], "c");
  assert.deepEqual(tasks[1].skills, ["idea"]);
});

test("fast algebra and a concept miss lead to the concept lesson", async () => {
  const g = await student(false);
  log.record(attempt("idea", wrong));
  const l = await learner(g);
  assert.ok(cognitiveCost(g, l, "a") < 0.2);
  assert.equal(assessLoad(g, l, "idea").overloaded, false);
  const tasks = (await today(g)).tasks;
  assert.ok(!tasks.some(t => t.kind === "warm"));
  assert.deepEqual(tasks.find(t => t.kind === "lesson")?.skills, ["idea"]);
});

test("one slip in a compound problem leaves fluent mastery intact", async () => {
  const g = await student(false);
  log.record(attempt("idea", { ...wrong, tag: "a", passed: ["b"] }));
  const l = await learner(g);
  assert.ok(l.known("a"));
  assert.equal(l.fluency("a")?.state, "fluent");
  assert.equal(l.mastery("a").wins, 3);
});

test("early guidance prefers the light template and supplies slow steps if all are heavy", async () => {
  const g = await student(true);
  globalThis.fetch = async () => Response.json(["idea.1", "idea.2"].map(id => ({ id, kind: "input", v: [{
    p: "1", a: ["1"], st: [{ d: "one", x: "1", a: "1", k: "a" }, { d: "two", x: "1", a: "1" }],
  }] })));
  const guide = async () => (await startSession(g, { t: "skill", id: "idea" })).now;
  const light = await guide();
  assert.ok(light?.t === "guided" && light.q === "idea.2");
  g.byId.get("idea")!.qs.pop();
  const heavy = await guide();
  assert.ok(heavy?.t === "guided" && heavy.supplied?.includes("a"));
  assert.deepEqual(heavy.blanks, [1]);
});

const event = (id: string, out: Answered["out"], extra: Partial<Answered> = {}): Answered =>
  ({ q: id + ".1", v: 0, ms: 1000, uses: [id], guess: 0.03, out, ...extra });
const run = (...events: Answered[]) => ({ events, seed: 9, done: true, started: 1 });

test("a short probe places only proved skills and respects recent direct answers", () => {
  const g = graph(), replay = (...events: Answered[]) => learnerOf(g, { probe: run(...events), log: [] });
  const a = event("a", "right"), skip = event("a", "skip");
  const one = replay(a);
  assert.deepEqual(g.nodes.filter(n => one.known(n.id)).map(n => n.id), ["a"]);
  assert.ok(!one.start().includes("a"));
  const none = replay(skip);
  assert.ok(!g.nodes.some(n => none.known(n.id)));
  assert.ok(!replay(a, skip, event("idea", "right")).known("a"));
  assert.equal(replay(skip, a).status("a"), "placed");
  const e = new Engine(probeNodes(g, {}), [], { events: [event("idea", "right"), event("b", "wrong")] });
  assert.deepEqual(e.proved(), new Set(["idea", "a", "c"]));
  assert.deepEqual(e.missed(), new Set(["b"]));
  assert.deepEqual(e.directRight(), new Set(["idea"]));
  assert.deepEqual(e.directMissed(), new Set(["b"]));
});

test("signed diagnoses round trip with mental boxes and give only indirect credit", () => {
  const g = graph(), a = attempt("idea", { ...wrong, tag: "a", passed: ["b"], item: {
    p: "1", a: ["1"], form: "signed", bad: [["2", "a", "", ["b"]]], st: [{ d: "one", x: "1", b: "□", ba: ["1"], m: 1 }],
  } });
  assert.deepEqual(readAttempts({ attempts: [a] }), [a]);
  const probe = run(event("idea", "wrong", { tag: "a", passed: a.passed, item: a.item }));
  assert.deepEqual(readRun({ name: "test", session: probe }).session.events, probe.events);
  const e = new Engine(probeNodes(g, {}), [], { events: probe.events });
  assert.deepEqual(e.proved(), new Set(["b"]));
  const l = learnerOf(g, { probe: null, log: [a] }, a.t);
  assert.ok(l.p("b") > l.p("c"));
  assert.equal(l.mastery("b").wins, 0);
  assert.throws(() => readAttempts({ attempts: [{ ...a, passed: [42] }] }));
});
