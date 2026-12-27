// After the first test: the same answers give the same result, one miss says nothing about other areas, and the plan starts where the student is.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { prepare, probeNodes } from "../src/data.ts";
import { Engine, type Event } from "../src/engine.ts";
import * as log from "../src/learn/log.ts";
import { learner } from "../src/learn/model.ts";
import { startSession, today } from "../src/learn/plan.ts";
import { current } from "../src/learning.ts";
import type { Attempt } from "../src/learn/types.ts";
const file = (p: string) => JSON.parse(readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8"));
const g = prepare(file("graph.json"));
globalThis.fetch = (async (p: string) => ({ ok: true, json: async () => file(p) })) as unknown as typeof fetch;

// a real pattern: everything right up to integrals and differential equations, except the idea of the derivative
const RIGHT = ["c_intercept", "-t_idea", "d_ref", "c_ha", "l_subst", "e_eq_log", "t_chain", "t_sincos", "t_def", "p_crit", "i_ftc2", "i_sub_def", "x_exp_int", "p_first", "x_ode1_mu"];
const strong: Event[] = RIGHT.map((k) => { const id = k.replace("-", ""); return { q: `${id}.1`, uses: [id], out: k === id ? "right" : "wrong", guess: 0.03, ms: 20000 }; });
const engine = (events: Event[], seed: number) => new Engine(probeNodes(g, { calc: 1 }), g.combos, { seed, events });

test("the result does not depend on the seed", () => {
  const E = [870275054, 1, 2, 3].map((s) => engine(strong, s));
  E[0].nodes.forEach((n, i) => { const p = E.map((e) => e.p[i]); assert.ok(Math.max(...p) - Math.min(...p) < 0.15, `${n.id} ${p}`); });
  for (const e of E) assert.ok([...e.p].every((p) => p > 0.3), "nothing is called missing");
});
test("only what a miss is about can be called missing", () => {
  const m = engine([{ q: "t_chain.1", uses: ["t_chain"], out: "wrong", guess: 0.03 }], 1).missed();
  assert.ok(m.has("t_chain") && m.has("t_pow") && m.has("t_chain3"));
  assert.ok(!m.has("l_ivt") && !m.has("i_sigma_area"));
  assert.equal(engine(strong.filter((e) => e.out === "right"), 1).missed().size, 0);
});

let probe: any = null, who = "";
log.identity(() => who, () => probe);
const person = async (name: string, events: Event[]) => { who = name; probe = { seed: 1, started: 1, done: true, calc: 1, events }; await log.start(); };
const first = g.gates.filter((t) => t.course === "MA1101").sort((a, b) => a.week - b.week)[0].skills[0];

test("someone who knows the course does not start at week 1", async () => {
  await person("strong", strong);
  const l = await learner(g), [t] = (await today(g)).tasks;
  assert.equal(t.kind, "lesson");
  assert.ok(!l.known(t.skills[0]) && g.topic.get(t.topic!)!.week >= 9, `${t.skills[0]}, week ${g.topic.get(t.topic!)!.week}`);
  assert.equal(current(g, l).id, t.topic);
  assert.ok(l.status(first) === "placed" && l.state(first) === "new", "known, but not mastered yet");
});
test("a known skill is checked without the lesson, and a miss brings it back", async () => {
  await person("strong 2", strong);
  log.setProfile({ target: { topics: [g.gates.find((t) => t.skills.includes(first))!.id] } });
  const s = await startSession(g, { t: "today" });
  assert.ok(s.now?.t === "problem" && s.now.mode === "test");
  const item = file(`q/${first}.json`)[0];
  log.record({ id: "m1", t: Date.now(), q: item.id, v: 0, item: item.v[0], skills: [first], out: "wrong", first: "wrong", help: 0, tries: 1, ms: 9000, mode: "practice", labelled: true } as Attempt);
  const l = await learner(g);
  assert.ok(!l.known(first) && l.status(first) === "learning");
});
test("without a first test the course starts at its beginning", async () => {
  await person("nobody", []);
  assert.equal((await today(g)).tasks.find((t) => t.kind === "lesson")!.skills[0], first);
});
test("one model: test and practice give one status, and topics, gaps and starting points follow from it", async () => {
  await person("strong 3", strong);
  const l = await learner(g);
  for (const n of g.nodes) {
    assert.equal(l.known(n.id), l.verdict(n.id) === "yes", n.id);
    assert.equal(l.verdict(n.id) === undefined, l.status(n.id) === "new", n.id);
  }
  const start = l.start();
  assert.ok(start.length && start.every((k) => !l.known(k)));
  for (const t of g.gates.filter((t) => t.skills.length)) assert.equal(l.gate(t.id) === "can", t.skills.every(l.known), t.id);
  assert.ok(l.gaps(g.byId.get(start[0])!.topic!).every((k) => !l.known(k)));
});
test("no screen works the first test out for itself", () => {
  for (const f of ["results", "graph", "progress", "topics", "skill", "papers", "home", "parts", "learning"]) assert.doesNotMatch(readFileSync(new URL(`../src/${f}.ts`, import.meta.url), "utf8"), /new Engine|engine\.ts/, f);
});
