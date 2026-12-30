// After the first test: the same answers give the same result, one miss says nothing about other areas, and the plan starts where the student is.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isAtomic, prepare, probeNodes } from "../src/data.ts";
import { Engine, type Event } from "../src/engine.ts";
import * as log from "../src/learn/log.ts";
import { planReady, recommend } from "../src/learn/recommend.ts";
import { learner, ready } from "../src/learn/model.ts";
import { startSession, today } from "../src/learn/plan.ts";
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
const first = "c_fn";

test("someone who knows the foundations does not start with them", async () => {
  await person("strong", strong);
  const l = await learner(g), t = (await today(g)).tasks.find((t) => t.kind === "lesson")!;
  assert.equal(l.start()[0], t.skills[0]);
  assert.ok(!(await today(g)).tasks.some(x => x.kind === "warm" || x.kind === "repair"));
  assert.ok(g.nodes.some(n => l.status(n.id) === "unsure" && planReady(g, l, n.id)));
  assert.ok(!planReady(g, l, "t_idea"), "a direct miss stays open");
  assert.ok(!l.known(t.skills[0]) && "LTPIX".includes(g.topic.get(t.topic!)!.strand), t.skills[0]);
  assert.ok(l.status(first) === "placed" && l.state(first) === "new", "known, but not mastered yet");
});
test("a known skill is checked without the lesson, and a miss brings it back", async () => {
  await person("strong 2", strong);
  const s = await startSession(g, { t: "test", id: first });
  assert.ok(s.now?.t === "problem" && s.now.mode === "test");
  const item = file(`q/${first}.json`)[0];
  log.record({ id: "m1", t: Date.now(), q: item.id, v: 0, item: item.v[0], skills: [first], out: "wrong", first: "wrong", help: 0, tries: 1, ms: 9000, mode: "practice", labelled: true } as Attempt);
  const l = await learner(g);
  assert.ok(!l.known(first) && l.status(first) === "learning");
});
test("a right answer does not turn a known skill into one still being learnt", async () => {
  await person("strong 4", strong);
  const item = file(`q/${first}.json`)[0];
  log.record({ id: "w1", t: Date.now(), q: item.id, v: 0, item: item.v[0], skills: [first], out: "right", first: "right", help: 0, tries: 1, ms: 9000, mode: "warm", labelled: false } as Attempt);
  assert.equal((await learner(g)).status(first), "placed");
});
test("without a first test the plan starts with what most other skills build on", async () => {
  await person("nobody", []);
  const k = (await today(g)).tasks.find((t) => t.kind === "lesson")!.skills[0];
  const l = await learner(g);
  assert.equal(l.start()[0], k);
  assert.ok(l.p("a_place") > 0.7 && !planReady(g, l, "a_place"));
  assert.ok(g.byId.get(k)!.req.every((r) => ready(l, r)) && g.opens.get(k)! > 300, k);
});
test("one model: test and practice give one status, and topics, gaps and starting points follow from it", async () => {
  await person("strong 3", strong);
  const l = await learner(g);
  for (const n of g.nodes) {
    assert.equal(l.known(n.id), l.verdict(n.id) === "yes", n.id);
    if (isAtomic(n)) assert.equal(l.known(n.id), l.known(n.auto!.group!), n.id); // an untried fact goes by its family
    else assert.equal(l.verdict(n.id) === undefined, l.status(n.id) === "new", n.id);
  }
  const start = l.start();
  assert.ok(start.length && start.every((k) => !l.known(k)));
  for (const t of g.gates.filter((t) => t.skills.length)) assert.equal(l.gate(t.id) === "can", t.skills.every(l.known), t.id);
  assert.ok(l.gaps(g.byId.get(start[0])!.topic!).every((k) => !l.known(k)));
});
test("no screen works the first test out for itself", () => {
  for (const f of ["results", "graph", "progress", "topics", "skill", "papers", "home", "parts", "learning"]) assert.doesNotMatch(readFileSync(new URL(`../src/${f}.ts`, import.meta.url), "utf8"), /new Engine|engine\.ts/, f);
});

test("five correct arithmetic answers keep distant calculus behind the next basics", async () => {
  const ids = ["a_add", "a_mulfact", "a_divfact", "a_neg_order", "a_fr_mean"];
  await person("arithmetic", ids.map(id => ({ q: id + ".1", uses: [id], out: "right", guess: 0.03, ms: 20000 })));
  const l = await learner(g), first = recommend(g, l)[0].id;
  assert.equal(l.start()[0], first);
  assert.notEqual(first, "i_mass1");
  assert.ok(g.byId.get(first)!.lv < 5, first);

  // Reproduce the old frontier even when the curriculum adds new prerequisites.
  const mass = g.byId.get("i_mass1")!;
  const known = new Set(mass.req);
  const ranked = recommend(g, { ...l, known: id => known.has(id) || l.known(id),
    p: id => id === mass.id ? 0.1 : l.p(id) });
  assert.equal(ranked.find(r => r.id === mass.id)?.tier, 4);
});

test("confirmed fraction gaps come before algebra on both screens", async () => {
  const ids = ["a_divfact", "a_mulmulti", "a_neg_order", "a_fr_mean", "a_fr_mean", "b_like", "b_like"];
  await person("fractions", ids.map((id, i) => ({ q: id + ".1", uses: [id], out: i < 3 ? "right" : "wrong", guess: 0.03 })));
  const l = await learner(g), [first] = recommend(g, l);
  assert.equal(l.status("b_like"), "missing");
  assert.deepEqual([first.tier, first.id], [1, "a_fr_mean"]);
  assert.equal(l.start()[0], (await today(g)).tasks[0].skills[0]);
  log.setProfile({ hide: ["fractions"] });
  assert.ok((await learner(g)).start().every(id => g.byId.get(id)!.topic !== "fractions"));
});

test("Pelajari opens the selected speed trick even with a gap under it", async () => {
  await person("trick", [{ q: "a_add.1", uses: ["a_add"], out: "wrong", guess: 0.03 }]);
  const id = "a_ns_pair10", l = await learner(g);
  const add = g.byId.get("a_add")!;
  assert.deepEqual(l.gaps(id), [add.soft?.includes("a_place") ? "a_add" : "a_place"]);
  assert.ok(!l.start().includes(id));
  const s = await startSession(g, { t: "skill", id });
  assert.ok(s.now?.t === "learn" && s.now.skill === id);
});
