import { isAtomic, probeNodes, type Graph, type Skill } from "./data.ts";
import { Engine, type Outcome, type Pick } from "./engine.ts";
import { learnerOf } from "./learn/model.ts";
import { recommend } from "./learn/recommend.ts";

export const bands = ["frac", "alg", "fn", "trig", "diff", "int"] as const;
export type BandId = typeof bands[number];
export type SelfRate = "can" | "unsure" | "new";
export type Ratings = Record<BandId, SelfRate>;
export type Demo =
  | { activity: "school"; stage: "smp" | "sma" | "prep" }
  | { activity: "college"; stage: "calculus" | "forgot" | "other" }
  | { activity: "graduate"; stage: "sma" | "degree" | "post"; frequency: "often" | "rare" | "long" };

export function presetFromDemo(demo: Demo): Ratings {
  const preset = (can: number, familiar: number): Ratings => {
    const result = {} as Ratings;
    bands.forEach((id, i) => result[id] = i < can ? "can" : i < familiar ? "unsure" : "new");
    return result;
  };
  if (demo.activity === "school") {
    if (demo.stage === "smp") return preset(1, 2);
    return demo.stage === "sma" ? preset(1, 4) : preset(2, 4);
  }
  if (demo.activity === "college") {
    if (demo.stage === "other") return preset(1, 3);
    return demo.stage === "calculus" ? preset(2, 5) : preset(1, 6);
  }
  if (demo.frequency === "long") return preset(0, 1);
  const depth = { sma: 3, degree: 4, post: 5 }[demo.stage];
  return demo.frequency === "often" ? preset(2, depth) : preset(1, depth - 1);
}

const byStrand: Record<string, BandId> = {
  A: "frac", B: "alg", C: "fn", D: "trig", E: "fn", F: "alg",
  L: "diff", T: "diff", P: "diff", I: "int", X: "diff",
};
export const area = (node: Skill) => byStrand[node.strand];
const levels = [1.7, 2.9, 3.6, 3.9, 5, 6.2];
export type Bucket = "strong" | "strengthen" | "ready" | "later";
const prerequisites: Record<BandId, BandId[]> = {
  frac: [], alg: ["frac"], fn: ["alg"], trig: ["alg"], diff: ["fn", "trig"], int: ["diff"],
};
type Candidate = Pick & { main: Skill; band: BandId };

export class OnboardingController {
  readonly engine: Engine;
  readonly g: Graph;
  readonly seed: number;
  private pool: Candidate[] = [];
  private current: Candidate | null = null;
  private target: number;
  private ratings: Ratings;
  private offset = 0;
  batch: "short" | "daily" | "full" = "short";
  limit = 7;

  constructor(g: Graph, ratings: Ratings, seed = 42) {
    this.g = g;
    this.seed = seed;
    this.ratings = { ...ratings };
    const nodes = probeNodes(g, { calc: 1 });
    this.engine = new Engine(nodes, g.combos, { seed, particles: 400 });
    const lastCan = bands.findLastIndex(id => ratings[id] === "can");
    const edge = bands.findIndex((id, i) => i > lastCan && ratings[id] === "unsure");
    this.target = edge >= 0 ? levels[edge] : lastCan >= 0 ? levels[lastCan] : 0.9;

    for (const item of [...nodes.filter(n => !isAtomic(n)), ...g.combos]) {
      for (const q of item.qs) {
        if (!q.n || (q.kind !== "mc" && q.kind !== "input")) continue;
        // Match Engine.choose: ordinary prompts assess their owner, combos assess all members.
        const uses = "uses" in item ? item.uses : [item.id];
        if (!uses.length || !uses.every(id => this.engine.ix.has(id))) continue;
        const main = this.hardest(uses);
        this.pool.push({ id: item.id, q, uses, main, band: area(main), combo: "uses" in item, gain: 0 });
      }
    }
  }

  private hardest(ids: string[]) {
    return ids.map(id => this.g.byId.get(id)!).reduce((a, b) => a.lv >= b.lv ? a : b);
  }

  get events() { return this.engine.events; }
  get count() { return this.events.length - this.offset; }
  get isDone() { return this.count >= this.limit; }
  startDailyBatch() { this.begin("daily", 3); }
  startFullProfile() { this.begin("full", 12); }

  private begin(batch: "daily" | "full", limit: number) {
    this.batch = batch;
    this.offset = this.events.length;
    this.limit = limit;
    this.current = null;
  }

  next(): Pick | null {
    if (this.current || this.isDone) return this.current;
    const asked = new Set(this.events.map(e => e.q));
    const proved = this.engine.proved();
    const prior = this.events.map(e => this.hardest(e.uses));
    const last = this.events.at(-1);
    const isolate = last && last.out !== "right" && !last.tag && last.uses.length > 1
      ? last.uses.filter(id => !proved.has(id)) : [];
    let best = -Infinity;
    for (const p of this.pool) {
      if (asked.has(p.q.id)) continue;
      const n = p.main;
      const uncertainty = 1 - 2 * Math.abs(this.engine.p[this.engine.ix.get(n.id)!] - 0.5);
      const distance = Math.abs(n.lv - this.target);
      const visits = prior.filter(x => area(x) === p.band).length;
      const repeat = prior.some(x => x.topic === n.topic);
      const single = p.uses.length === 1 && isolate.includes(n.id);
      // Short checks stay near the boundary. Later batches spread across untested topics.
      const short = this.batch === "short";
      const score = (single ? 30 : 0) + uncertainty + (p.combo && distance < 0.65 ? 1.15 : 0)
        + (this.ratings[p.band] === "unsure" ? 0.35 : 0)
        - distance * (short ? 1.8 : 0.3) - visits * (short ? 0.45 : 1.6)
        - (proved.has(n.id) ? 2 : 0) - (repeat ? 0.75 : 0)
        - (prior.some(x => x.id === n.id) ? 2 : 0);
      if (score > best) { best = score; this.current = p; }
    }
    return this.current;
  }

  answer(out: Outcome, opts: { tag?: string; passed?: string[]; ms?: number } = {}) {
    const p = this.current;
    if (!p) return;
    this.engine.answer(p, out, opts.tag, opts.ms, opts.passed);
    this.target = Math.max(0.5, Math.min(7, p.main.lv + (out === "right" ? 0.65 : -0.65)));
    this.current = null;
  }

  // An ambiguous compound miss is evidence about the task, not every prerequisite.
  evidence() {
    const passed = new Set<string>(), gaps = new Set<string>();
    for (const e of this.events) {
      for (const id of e.out === "right" ? e.uses : e.passed ?? []) passed.add(id);
      if (e.out !== "right") gaps.add(e.tag && this.g.byId.has(e.tag) ? e.tag : this.hardest(e.uses).id);
    }
    return { passed, gaps };
  }

  roughMap() {
    const { passed, gaps } = this.evidence();
    const areas = (ids: Set<string>) => new Set([...ids].map(id => area(this.g.byId.get(id)!)));
    const yes = areas(passed), no = areas(gaps);
    const map: Record<Bucket, BandId[]> = { strong: [], strengthen: [], ready: [], later: [] };
    // A clean result higher up cannot bypass a gap earlier in the chain.
    const unlocked = (id: BandId): boolean =>
      prerequisites[id].every(p => yes.has(p) && !no.has(p) && unlocked(p));
    for (const id of bands) {
      const bucket = no.has(id) ? "strengthen" : yes.has(id) ? "strong" : unlocked(id) ? "ready" : "later";
      map[bucket].push(id);
    }
    return map;
  }

  snapshot() {
    const probe = { seed: this.seed, started: 1, calc: 1 as const, done: this.events.length > 0,
      events: this.events.map(e => ({ ...e, v: 0, ms: e.ms ?? 0 })) };
    const learner = learnerOf(this.g, { probe, log: [] });
    const counts = { proved: 0, missed: 0, unsure: 0 };
    for (const n of this.g.nodes.filter(n => !isAtomic(n))) {
      const v = learner.verdict(n.id);
      counts[v === "yes" ? "proved" : v === "no" ? "missed" : "unsure"]++;
    }
    return { ...counts, top: recommend(this.g, learner).slice(0, 4).map(x => x.id) };
  }
}
