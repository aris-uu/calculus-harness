// A lesson of a mental-math trick, on the real content: all steps from the first one, then without those done in the head, then alone.
import "fake-indexeddb/auto";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { full, prepare } from "../src/data.ts";
import * as log from "../src/learn/log.ts";
import { learner } from "../src/learn/model.ts";
import { advance, startSession } from "../src/learn/plan.ts";
import type { Activity, Attempt, Goal, Session } from "../src/learn/types.ts";
import { FACT_SETS, nextFact, nextTrick, SETS, standaloneFacts, tricks } from "../src/tricks.ts";

const read = (f: string) => JSON.parse(readFileSync(new URL(`../public/${f}`, import.meta.url), "utf8")), g = prepare(read("graph.json"));
globalThis.fetch = (async (path: string) => ({ ok: true, json: async () => read(path.replace(/^\/?/, "").replace(/\?.*/, "")) })) as unknown as typeof fetch;
let n = 0, person = 0;
const steps = (a: Activity) => { if (a.t !== "guided") throw Error(a.t); return full(read(`q/${a.skill}.json`)).find(q => q.id === a.q)!.v[a.v].st!; };
const go = (s: Session) => {
  const a = s.now!; if (a.t === "learn" || a.t === "warmed") return advance(g, s);
  const x = { id: `t${++n}`, t: Date.now() + n, q: a.q, v: a.v, item: { p: "", a: ["1"] }, skills: a.t === "guided" ? [a.skill] : a.skills, out: "right", first: "right", help: 0, tries: 1, ms: 5000, mode: a.t === "guided" ? "guided" : a.mode, labelled: a.t === "guided" || a.labelled, ctx: s.id } as Attempt;
  log.record(x); return advance(g, s, x);
};
const walk = async (goal: Goal) => { const out: Activity[] = []; for (let s = await startSession(g, goal); s.now && out.length < 12; s = await go(s)) out.push(s.now); return out; };

test("every trick has a group, and there are lessons for all", () => {
  assert.equal(tricks(g).length, 26);
  for (const x of tricks(g)) { assert.ok(SETS.some(([k]) => k === x.auto!.trick!.set), x.id); assert.ok(x.les, x.id); }
});
test("standalone facts are distinct from tricks, grouped in FACT_SETS, and have lessons", async () => {
  const f = standaloneFacts(g), ts = new Set(tricks(g).map(x => x.id));
  assert.equal(f.length, 21);
  for (const x of f) { assert.ok(FACT_SETS.some(([k]) => k === x.auto!.fact!.set), x.id); assert.ok(x.les, x.id); assert.ok(!ts.has(x.id), x.id); }
  await log.start(`fact${++person}`);
  const l = await learner(g), a = nextFact(g, l)!, b = nextFact(g, l, a.id)!;
  assert.ok(a && b && a.id !== b.id && !l.known(a.id));
});
test("first all steps, then fewer, then three alone; learning again shows the lesson again", async () => {
  await log.start(`trick${++person}`);
  const id = "a_ns_diffsq_num", acts = await walk({ t: "skill", id });
  assert.deepEqual(acts.map(a => a.t), ["learn", "guided", "guided", "problem", "problem", "problem"]);
  const [, one, two] = acts as Extract<Activity, { t: "guided" }>[];
  assert.deepEqual(one.blanks, steps(one).map((_, i) => i));
  assert.ok(two.drop?.length && two.blanks.length && two.blanks.every(i => !two.drop!.includes(i)) && two.blanks.length + two.drop.length === steps(two).length);
  assert.ok((await learner(g)).known(id));
  assert.notEqual((await walk({ t: "skill", id }))[0]?.t, "learn");
  const again = await walk({ t: "skill", id, again: 1 });
  assert.equal(again[0].t, "learn"); assert.equal(again[1].t, "guided"); assert.ok(again.some(a => a.t === "problem"));
});
test("a lesson starts for every trick, and the next trick is one not learned", async () => {
  await log.start(`trick${++person}`);
  for (const x of tricks(g)) { const s = await go(await startSession(g, { t: "skill", id: x.id })); assert.equal(s.now?.t, "guided", x.id); assert.equal((s.now as { blanks: number[] }).blanks[0], 0, x.id); }
  const l = await learner(g), a = nextTrick(g, l)!, b = nextTrick(g, l, a.id)!;
  assert.ok(a && b && a.id !== b.id && !l.known(a.id));
});
