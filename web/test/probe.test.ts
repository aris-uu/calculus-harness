// The first test over the whole graph: calculus is asked, saved runs are accepted, and older runs keep to the foundations.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, full, prepare, probeNodes } from "../src/data.ts";
import { Engine, LENGTH } from "../src/engine.ts";
import { readRun } from "../results-format.ts";
const file = (p: string) => JSON.parse(readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8"));
const g = prepare(file("graph.json"));
const calc = (id: string) => "LTPIX".includes(g.byId.get(id)!.strand);
const calc2 = (id: string) => "KWSRVUGN".includes(g.byId.get(id)!.strand);
const run = (knows: (calculus: boolean) => boolean, seed: number) => {
  const E = new Engine(probeNodes(g, { calc: 1 }), g.combos, { seed });
  while (!E.done()) { const c = E.next()!; E.answer(c, c.uses.every((u) => knows(calc(u))) ? "right" : "skip"); }
  return E;
};
const share = (E: Engine, calculus: boolean) => { const p = E.nodes.map((n, i) => [n, E.p[i]] as const).filter(([n]) => calc(n.id) === calculus); return p.filter(([, x]) => x > 0.5).length / p.length; };

test("every skill is covered, with a question the first test can ask", () => {
  const nodes = probeNodes(g, { calc: 1 });
  for (const n of nodes) assert.ok(n.qs.length, n.id);
  for (const n of nodes.filter(x => !calc2(x.id))) assert.ok(n.core, n.id);
  const all = probeNodes(g, { calc: 2 });
  assert.equal(all.filter(x => calc2(x.id)).length, 74);
  for (const n of all) assert.ok(n.core && n.qs.length, n.id);
});
test("calculus is asked of those who get that far, and hardly of others", () => {
  const asked = (E: Engine) => E.events.filter((e) => e.uses.some(calc)).length;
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
  assert.ok(E.N > 200 && E.nodes.every((n) => !calc(n.id)));
});
test("a topic waits for the topics it builds on", () => {
  const b = before(g, g.topic.get("chain")!);
  assert.ok(b.length > 0 && b.every((k) => g.byId.get(k)!.topic !== "chain"));
});
test("the server accepts every question the first test may ask", () => {
  for (const n of probeNodes(g, { calc: 2 }).filter((n) => n.core)) for (const q of full(file(`q/${n.id}.json`))) if (q.kind === "input" || q.kind === "mc") {
    const s = readRun({ name: "x", session: { seed: 1, started: 1, done: true, calc: 1, events: q.v.map((item, v) => ({ q: q.id, uses: [n.id], out: "right", guess: 0.03, v, item, ms: 5 })) } }).session;
    assert.equal(s.calc, 1, q.id);
  }
});

test("a gentle first question, a step down after a miss, and no compound before two rights", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const e = new Engine(probeNodes(g, { calc: 1 }), g.combos, { seed });
    const first = e.next()!, n = g.byId.get(first.id)!;
    assert.ok(!first.combo && n.strand === "A" && n.lv >= 0.8 && n.lv <= 1.5, String(seed));
    e.answer(first, seed % 2 ? "wrong" : "skip");
    const second = e.next()!;
    assert.ok(!second.combo && g.byId.get(second.id)!.lv <= n.lv - 0.3 + 1e-9, String(seed));
    e.answer(second, "right");
    assert.equal(e.next()!.combo, false);
  }
});
