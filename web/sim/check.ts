// Compares the engine's beliefs with exact enumeration on a small made-up graph. node sim/check.ts [first case] [how many]   (exit code 1 if off; the parts can run side by side)
import { Engine, PRIOR, guessRate, evidence, trust, TAG_MULTI, TAG_ONE, type NodeMeta, type ComboMeta, type Pick, type Outcome, type QMeta } from "../src/engine.ts";
const Qs = (id: string, kind: "input" | "mc" = "input"): QMeta[] => [{ id: id + ".1", kind, n: 9, opts: kind === "mc" ? 4 : 0 }];
const shape: [string, string[], number][] = [["a", [], 1.5], ["b", [], 2.2], ["c", ["a"], 2.5], ["d", ["a", "b"], 3], ["e", ["b"], 2.8], ["f", ["c", "d"], 3.4], ["g", ["d", "e"], 3.6], ["h", ["f"], 4], ["i", ["f", "g"], 4.2], ["j", [], 3]];
const nodes: NodeMeta[] = shape.map(([id, req, lv], i) => ({ id, req, lv, core: true, qs: Qs(id, i % 3 ? "input" : "mc") }));
const combos: ComboMeta[] = [["c", "e"], ["d", "j"], ["c", "e", "j"], ["h", "g"]].map((uses) => ({ id: uses.join(""), uses, qs: Qs(uses.join("")) }));
const pick = (id: string): Pick => { const c = combos.find((c) => c.id === id), x = c ?? nodes.find((n) => n.id === id)!; return { id, uses: c ? c.uses : [id], q: x.qs[0], gain: 0, combo: !!c }; };

type A = [string, Outcome, string?, number?];
const event = ([id, out, tag, ms]: A) => { const c = pick(id); return { q: c.q.id, uses: c.uses, out, guess: guessRate(c.q, c.combo), tag, ms }; };
function exact(as: A[]) { // written apart from the engine: sums over every ability × every set of mastered skills
  const N = nodes.length, ix = new Map(nodes.map((n, i) => [n.id, i])), p = new Array(N).fill(0); let Z = 0, ab = 0;
  const ev = as.map(event), tr = ev.map((e, i) => trust(ev.slice(0, i), e));
  const { MU, SD, SLOPE, SHIFT, LEAK } = PRIOR;
  for (let th = -1; th < 9.05; th += 0.1) for (let s = 0; s < 1 << N; s++) {
    const has = (id: string) => ((s >> ix.get(id)!) & 1) === 1;
    let w = Math.exp(-((th - MU) ** 2) / (2 * SD * SD));
    for (const n of nodes) { const q = n.req.every(has) ? 1 / (1 + Math.exp(-(SLOPE * (th - n.lv) + SHIFT))) : LEAK; w *= has(n.id) ? q : 1 - q; }
    for (const [k, [id, out, tag]] of as.entries()) {
      const c = pick(id); if (c.uses.every(has)) w *= Math.exp(tr[k] * evidence(out, guessRate(c.q, c.combo), c.combo));
      if (tag && tag !== id && has(tag)) w *= Math.exp(c.combo ? TAG_MULTI : TAG_ONE);
    }
    Z += w; ab += w * th; for (let i = 0; i < N; i++) if ((s >> i) & 1) p[i] += w;
  }
  return { p: p.map((x) => x / Z), ab: ab / Z };
}
const cases: Record<string, A[]> = {
  prior: [],
  singles: [["d", "right"], ["h", "wrong"], ["e", "skip"], ["a", "right"]],
  joint: [["ce", "right"], ["dj", "wrong"], ["hg", "skip"]],
  mixed: [["c", "right"], ["cej", "wrong"], ["dj", "right"], ["hg", "wrong", "g"], ["f", "wrong", "d"], ["b", "right"]],
  "surprising (hard right, basics wrong)": [["h", "right"], ["a", "wrong"], ["b", "skip"], ["i", "right"], ["dj", "wrong"]],
  "with times": [["d", "right", undefined, 30e3], ["ce", "right", undefined, 200e3], ["g", "right", undefined, 90e3], ["h", "wrong", undefined, 300e3]],
  "one skill twice": [["g", "right"], ["g", "wrong"], ["ce", "wrong"], ["ce", "wrong"], ["c", "right"]],
};
let bad = 0;
const [from = 0, many = 99] = process.argv.slice(2).map(Number);
for (const [name, as] of Object.entries(cases).slice(from, from + many)) {
  const x = exact(as), show: string[] = [];
  for (const mode of ["live", "rebuilt"]) {
    // averaged over a few seeds: this looks for a wrong formula, not for sampling noise
    const p = new Array(nodes.length).fill(0), R = 5; let ab = -x.ab;
    for (let seed = 1; seed <= R; seed++) {
      const E = new Engine(nodes, combos, { seed, particles: 20000, events: mode === "live" ? [] : as.map(event) });
      if (mode === "live") for (const [id, out, tag, ms] of as) E.answer(pick(id), out, tag, ms);
      nodes.forEach((n, i) => (p[i] += E.p[E.ix.get(n.id)!] / R));
      ab += (E.g.reduce((a, g) => a + g, 0) / E.P / 10 - 1) / R;
    }
    const off = Math.max(...p.map((v, i) => Math.abs(v - x.p[i])));
    if (off > 0.012 || Math.abs(ab) > 0.04) bad++;
    show.push(`${mode}: worst skill off by ${off.toFixed(4)}, ability by ${ab.toFixed(3)}`);
  }
  console.log(name.padEnd(40), show.join("   "));
}
console.log(bad ? `FAILED: ${bad}` : "ok");
process.exit(bad ? 1 : 0);
