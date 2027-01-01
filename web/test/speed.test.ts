import { isSpeed, trigLessons } from "../src/learn/modes.ts";
// The short questions after the first test: which are asked, and what a quick answer says.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isAtomic, isConcept, isSkill, prepare, probeNodes } from "../src/data.ts";
import { measured, MOST, nextQuick } from "../src/speed.ts";
import * as log from "../src/learn/log.ts";
import { pool } from "../src/learn/drill.ts";
import { basicSkills, learner } from "../src/learn/model.ts";
import { today } from "../src/learn/plan.ts";
import { readRun, size } from "../results-format.ts";
import type { Session } from "../src/store.ts";
const file = (p: string) => JSON.parse(readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8"));
const g = prepare(file("graph.json"));
globalThis.fetch = (async (p: string) => ({ ok: true, json: async () => file(p) })) as unknown as typeof fetch;
const run = (o: Partial<Session> = {}): Session => ({ seed: 1, started: Date.now() - 6e5, events: [], done: true, calc: 1, ...o });
const event = (q: string, o = {}) => ({ q, uses: [q.split(".")[0]], out: "right" as const, guess: 0.03, v: 0, ms: 20000, ...o });
/** Answers the whole part; secs: thinking time as a share of the allowance. */
function play(s: Session, known: (k: string) => boolean, share: (k: string) => number) {
  for (let x; (x = nextQuick(g, known, s)).q; ) { const k = x.q.split(".")[0], think = share(k) * 1000 * g.byId.get(k)!.auto!.s; (s.quick ??= []).push({ q: x.q, v: 0, out: "right", ms: think + 3000, think, t: Date.now() }); assert.ok(s.quick.length <= MOST); }
  return s;
}
const basics = g.nodes.filter((n) => isSpeed(n) && n.auto && n.auto.probe !== false).map((n) => n.id);

test("someone quick is measured on nearly every basic skill, one question a skill", () => {
  const s = play(run(), () => true, () => 0.5), ks = s.quick!.map((x) => x.q.split(".")[0]), { timed } = measured(g, s);
  assert.equal(new Set(ks).size, ks.length);
  const got = basics.filter((k) => timed.get(k)?.some((x) => x.quick)).length;
  assert.ok(got === basics.length && got > 0, `${got} of ${basics.length} in ${ks.length} questions`);
});
test("only what the student can do is asked; nothing known, nothing asked", () => {
  const s = play(run(), (k) => k.startsWith("a_"), () => 0.5);
  assert.ok(s.quick!.length && s.quick!.every((x) => x.q.startsWith("a_")));
  assert.deepEqual(nextQuick(g, () => false, run()), { q: undefined, left: 0 });
});
test("slow says nothing about the skills inside; they are asked on their own", () => {
  const { timed } = measured(g, run({ quick: [{ q: "a_neg_add.1", v: 0, out: "right", ms: 40000, think: 30000, t: 1 }] }));
  assert.equal(timed.get("a_neg_add")![0].quick, false); assert.equal(timed.has("a_neg_sub"), false);
});
test("regular diagnostics never judge response time", () => {
  const { timed } = measured(g, run({ events: [event("a_sqrt.1", {think:2000}), event("b_foil.1", {think:40000})] }));
  assert.equal(timed.size, 0);
});
test("quick in the test is fluent at once and needs no warm-up; slow gets one", async () => {
  const events = ["i_ftc2.1", "l_subst.1", "t_chain.1", "d_ref.1", "e_eq_log.1", "x_exp_int.1", "i_area.1", "t_sincos.1", "p_crit.1", "b_foil.1", "a_fr_add.1", "c_ha.1"].filter((q) => g.nodes.some((n) => n.qs.some((x) => x.id === q))).map((q) => event(q));
  let s: Session | null = run({ events }), me = "a";
  log.identity(() => me, () => s); await log.start();
  const l0 = await learner(g), known = basics.filter((k) => l0.known(k));
  assert.ok(!(await today(g)).tasks.some(t => t.kind === "warm"));
  const skills = basicSkills(g, l0), count = skills.filter(x => x.f.state !== "no").length;
  assert.equal(count, g.nodes.filter(n => isSpeed(n) && !trigLessons.has(n.id) && isSkill(n) && !g.children.has(n.id) && l0.known(n.id)).length);
  assert.ok(pool(g, l0).some(id => isAtomic(g.byId.get(id)!)), "the drill pool includes individual grid facts");
  assert.ok(known.length > 0, `${known.length} known`);
  assert.equal(known.filter((k) => l0.fluency(k)!.state === "fluent").length, 0);
  s = play(run({ events, started: s.started, paced: 1 }), l0.known, () => 0.5);
  const l = await learner(g);
  const asked = known.filter((k) => measured(g, s).timed.has(k)); // the questions are limited, so not every skill gets one
  assert.ok(asked.length === known.length, `${asked.length} of ${known.length} measured`);
  assert.ok(asked.every((k) => l.fluency(k)!.state === "fluent"));
  assert.ok(!(await today(g)).tasks.some((t) => t.kind === "warm" && t.skills.some((k) => asked.includes(k))));
  s = play(run({ events, started: s.started, paced: 1 }), l0.known, () => 6); me = "b"; await log.start();
  const slow = await learner(g);
  assert.ok(s.quick!.every((x) => { const f = slow.fluency(x.q.split(".")[0])!; return f.state === "can" && f.slow; }));
});
test("practice that is slow takes it back", async () => {
  const s = run({ events: [event("a_sqrt.1")], quick: [{ q:"a_sqrt.1", v:0, out:"right", ms:2000, think:2000, t:1 }] }); log.identity(() => "c", () => s); await log.start();
  assert.equal((await learner(g)).fluency("a_sqrt")!.state, "fluent");
  const v = file("q/a_sqrt.json")[0].v[0];
  for (let i = 0; i < 3; i++) log.record({ id: `s${i}`, t: Date.now() + i, q: "a_sqrt.1", v: i, item: v, skills: ["a_sqrt"], out: "right", first: "right", help: 0, tries: 1, ms: 30000, think: 25000, mode: "warm", labelled: false });
  const f = (await learner(g)).fluency("a_sqrt")!; assert.equal(f.state, "can"); assert.ok(f.slow);
});
test("the server takes it, and a longer copy counts as later", () => {
  const s = play(run({ events: [event("a_sqrt.1")], quick: [{ q:"a_sqrt.1", v:0, out:"right", ms:2000, think:2000, t:1 }] }), () => true, () => 1), x = readRun(JSON.parse(JSON.stringify({ name: "A", session: { ...s, paced: 1 } })));
  assert.equal(x.session.quick!.length, s.quick!.length); assert.equal(size(x.session), size(s) + 1);
  assert.throws(() => readRun({ name: "A", session: { ...s, quick: [{ q: "a", v: 0, out: "right", ms: -1, think: 1, t: 1 }] } }));
});

test("legacy skills migrate and grid children stay out of topics and both probes", () => {
  const node = (id: string) => ({ id, req: [], topic: "t", strand: "S", qs: [[`${id}.0`, "input", 1, 0]] });
  const fact = (id: string, grid?: [number, number]) => ({ ...node(id), kind: "skill", auto: { q: [`${id}.0`], s: 2, group: "a", grid, probe: false } });
  const graph = prepare({ gates: [{ id: "t" }], combos: [], nodes: [
    { ...node("a"), basic: { q: ["a.0"], s: 4 } }, node("b"), fact("z"), fact("r", [3, 2]), fact("p", [2, 3]), fact("q", [2, 2]),
  ] });
  const [a, b, z] = graph.nodes;
  assert.ok(isSkill(a) && !isAtomic(a) && isConcept(b) && isAtomic(z));
  assert.deepEqual(a.auto, { q: ["a.0"], s: 4 });
  assert.ok(!("basic" in a));
  assert.deepEqual(graph.children.get("a"), ["q", "p", "r", "z"]);
  assert.deepEqual(graph.gates[0].skills, ["a", "b"]);
  assert.deepEqual(probeNodes(graph, { calc: 1 }).map(n => n.id), ["a", "b"]);
  assert.deepEqual(nextQuick(graph, () => true, run()), { q: "a.0", left: 1 });
});
