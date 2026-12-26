// Tests the engine on made-up students who do NOT follow its own assumptions exactly.
// node sim/run.ts <students> <questions> <policy: combo|single|random> <seed> <mean ability: 2.3 weak, 3.1 middle, 3.9 strong> <particles>
// SIM_WORLD=plain (default): time says nothing about the skill. shaky: half of the gaps a student is ready for are half-learnt: often right, but slowly.
// SIM_TIME=0: the engine is not told the time.
// Prints, per student and per number of questions, the columns in COL.
import { readFileSync } from "node:fs";
import { Engine, rng, type NodeMeta, type Outcome, type QMeta, type Pick, type ComboMeta } from "../src/engine.ts";
const [n = "6", Q = "40", policy = "combo", seed0 = "0", mean = "3.1", parts = "0"] = process.argv.slice(2);
const g = JSON.parse(readFileSync(new URL("../public/graph.json", import.meta.url), "utf8"));
const qm = ([id, kind, n, opts]: any): QMeta => ({ id, kind, n, opts });
const nodes: NodeMeta[] = g.nodes.map((x: any) => ({ ...x, qs: x.qs.map(qm) }));
const combos: ComboMeta[] = policy === "combo" ? g.combos.map((x: any) => ({ ...x, qs: x.qs.map(qm) })) : [];
const shakyWorld = process.env.SIM_WORLD === "shaky", timed = process.env.SIM_TIME !== "0";
const strandOf = new Map<string, string>(g.nodes.map((x: any) => [x.id, x.strand]));

function student(r: () => number, E: Engine, r2: () => number) { // r2: apart from r, so that adding times changes nothing else
  const z2 = () => Math.sqrt(-2 * Math.log(1 - r2())) * Math.cos(2 * Math.PI * r2()), own = 35e3 * Math.exp(0.4 * z2());
  const z = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const th = +mean + 0.8 * z();
  const by: Record<string, number> = {}; for (const s of new Set(strandOf.values())) by[s] = 0.45 * z(); // uneven between strands
  const know = new Map<string, boolean>();
  for (const x of E.nodes) {
    let miss = 0; for (const q of x.req) if (!know.get(q)) miss++;
    // each missing prerequisite hurts, but does not make the skill impossible
    know.set(x.id, r() < 1 / (1 + Math.exp(-(2.2 * (th + by[strandOf.get(x.id)!] - x.lv) + 1.3 - 2.3 * miss))));
  }
  const slip = 0.04 + 0.1 * r(), skip = 0.2 + 0.5 * r();
  const shaky = new Set(E.nodes.filter((x) => { const u = r2(); return shakyWorld && !know.get(x.id) && x.req.every((q) => know.get(q)) && u < 0.5; }).map((x) => x.id));
  const time = (c: Pick) => own * (c.combo ? 1.5 : 1) * Math.exp(0.55 * z2()) * (c.uses.some((u) => shaky.has(u)) ? 2.5 : 1) * (r2() < 0.04 ? 5 : 1); // now and then distracted
  return { know, shaky, time, answer(c: Pick): [Outcome, string?] {
    const lack = c.uses.filter((u) => !know.get(u));
    if (!lack.length) return [r() < (c.combo ? 1.7 : 1) * slip ? "wrong" : "right"];
    if (lack.every((u) => shaky.has(u)) && r2() < 0.5) return ["right"];
    if (r() < skip) return ["skip"];
    if (r() < (c.q.kind === "mc" ? 1 / c.q.opts : 0.03)) return ["right"];
    return c.combo && r() < 0.35 ? ["wrong", lack[0]] : ["wrong"];
  } };
}
const COL = ["correct", "gapsFound", "calledRight", "top5gap", "top5start", "doubt", "gaps", "units", "gain", "compound", "right", "done", "progress", "shakyFound"];
const T: number[][][] = [], same: number[][] = []; let ms = 0, steps = 0, maxms = 0;
for (let s = 0; s < +n; s++) {
  const seed = +seed0 * 1000 + s + 1, r = rng(seed * 7919), E = new Engine(nodes, combos, { seed, ...(+parts ? { particles: +parts } : {}) });
  const st = student(r, E, rng(seed * 104729)), rows: number[][] = [];
  let nc = 0, units = 0, right = 0, done = 0;
  const log = () => {
    let ok = 0, hit = 0, gaps = 0, called = 0;
    E.nodes.forEach((x, i) => { const k = st.know.get(x.id)!, c = E.p[i] >= 0.5; if (k === c) ok++; if (!k) gaps++; if (!c) called++; if (!k && !c) hit++; });
    const f = E.frontier().slice(0, 5), gap = f.filter((x) => !st.know.get(x.id)), start = gap.filter((x) => nodes.find((n) => n.id === x.id)!.req.every((q) => st.know.get(q)));
    const m = Math.max(1, E.events.length);
    if (policy !== "random" && E.done()) done = 1;
    const sh = [...st.shaky];
    rows.push([ok / E.N, hit / Math.max(1, gaps), called ? hit / called : NaN, f.length ? gap.length / f.length : NaN, f.length ? start.length / f.length : NaN, E.doubt(), gaps / E.N, units, E.next()?.gain ?? 0, nc / m, right / m, done, E.progress(), sh.length ? sh.filter((x) => E.p[E.ix.get(x)!] < 0.5).length / sh.length : NaN]);
  };
  log();
  for (let k = 0; k < +Q; k++) {
    const t = performance.now();
    let c = E.next();
    if (c && policy === "random") { const x = E.nodes[Math.floor(r() * E.N)]; c = { id: x.id, uses: [x.id], q: x.qs[0], gain: 0, combo: false }; }
    if (!c) break;
    const a = st.answer(c);
    if (c.combo) nc++;
    if (a[0] === "right") right++;
    units += c.combo ? 1.5 : c.q.kind === "mc" ? 0.8 : 1;
    E.answer(c, a[0], a[1], timed ? st.time(c) : undefined); E.next();
    const d = performance.now() - t; ms += d; steps++; maxms = Math.max(maxms, d);
    log();
  }
  const R = new Engine(nodes, combos, { seed: seed + 5e5, events: E.events }), R2 = new Engine(nodes, combos, { seed: seed + 6e5, events: E.events });
  const gap = (a: Engine, b: Engine) => a.p.reduce((x, v, i) => x + Math.abs(v - b.p[i]), 0) / a.N;
  same.push([gap(R, E), gap(R, R2), R.p.filter((v, i) => v >= 0.5 !== E.p[i] >= 0.5).length / E.N]);
  T.push(rows);
}
console.log(JSON.stringify({ COL, same, policy, seed0, mean, T, ms: ms / steps, maxms }));
