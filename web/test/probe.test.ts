// The first test over the whole course: calculus is asked, saved runs are accepted, and older runs keep to the foundations.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, full, prepare, probeNodes } from "../src/data.ts";
import { Engine, LENGTH } from "../src/engine.ts";
import { readRun } from "../results-format.ts";
const file = (p: string) => JSON.parse(readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8"));
const g = prepare(file("graph.json"));
const run = (knows: (topic?: string) => boolean, seed: number) => {
  const E = new Engine(probeNodes(g, { calc: 1 }), g.combos, { seed });
  while (!E.done()) { const c = E.next()!; E.answer(c, c.uses.every((u) => knows(g.byId.get(u)!.topic)) ? "right" : "skip"); }
  return E;
};
const share = (E: Engine, topics: boolean) => { const p = E.nodes.map((n, i) => [n, E.p[i]] as const).filter(([n]) => !!g.byId.get(n.id)!.topic === topics); return p.filter(([, x]) => x > 0.5).length / p.length; };

test("every MA1101 skill is covered, with a question the first test can ask", () => {
  const nodes = probeNodes(g, { calc: 1 });
  for (const n of nodes) if (n.topic && g.topic.get(n.topic)!.course === "MA1101") assert.ok(n.core && n.qs.length, n.id);
});
test("calculus is asked of those who get that far, and hardly of others", () => {
  const asked = (E: Engine) => E.events.filter((e) => e.uses.some((u) => g.byId.get(u)!.topic)).length;
  for (const seed of [1, 2, 3]) {
    const all = run(() => true, seed), pre = run((t) => !t, seed), none = run(() => false, seed);
    assert.ok(all.events.length <= LENGTH.max);
    assert.ok(asked(all) >= 5 && share(all, true) > 0.8, `all ${asked(all)} ${share(all, true)}`);
    assert.ok(asked(pre) >= 3 && share(pre, true) < 0.1 && share(pre, false) > 0.8, `pre ${asked(pre)} ${share(pre, true)} ${share(pre, false)}`);
    assert.ok(asked(none) <= 2, `none ${asked(none)}`);
  }
});
test("an older run keeps to the foundations", () => {
  const E = new Engine(probeNodes(g, {}), g.combos, { seed: 1 });
  assert.ok(E.N > 200 && E.nodes.every((n) => !g.byId.get(n.id)!.topic));
});
test("a topic waits for the topics it builds on", () => {
  const b = before(g, g.topic.get("chain")!);
  assert.ok(b.some((k) => g.byId.get(k)!.topic) && b.every((k) => g.byId.get(k)!.topic !== "chain"));
});
test("the server accepts every question the first test may ask", () => {
  for (const n of probeNodes(g, { calc: 1 }).filter((n) => n.core)) for (const q of full(file(`q/${n.id}.json`))) if (q.kind === "input" || q.kind === "mc") {
    const s = readRun({ name: "x", session: { seed: 1, started: 1, done: true, calc: 1, events: q.v.map((item, v) => ({ q: q.id, uses: [n.id], out: "right", guess: 0.03, v, item, ms: 5 })) } }).session;
    assert.equal(s.calc, 1, q.id);
  }
});
