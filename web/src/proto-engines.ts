import { isAtomic, probeNodes, type Graph, type Skill } from "./data.ts";
import { Engine, type Event, type Outcome, type Pick } from "./engine.ts";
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
    if (demo.stage === "smp") return preset(2, 3);
    return demo.stage === "sma" ? preset(3, 5) : preset(4, 6);
  }
  if (demo.activity === "college") {
    if (demo.stage === "other") return preset(3, 4);
    return demo.stage === "calculus" ? preset(4, 6) : preset(3, 6);
  }
  if (demo.frequency === "long") {
    return demo.stage === "post" ? preset(2, 3) : demo.stage === "degree" ? preset(1, 3) : preset(1, 2);
  }
  const depth = { sma: 3, degree: 4, post: 5 }[demo.stage];
  return demo.frequency === "often" ? preset(depth, Math.min(6, depth + 2)) : preset(depth - 1, Math.min(6, depth + 1));
}

const byStrand: Record<string, BandId> = {
  A: "frac", B: "alg", C: "fn", D: "trig", E: "fn", F: "alg",
  L: "diff", T: "diff", P: "diff", I: "int", X: "diff",
  K: "int", W: "diff", S: "int", R: "trig", V: "trig", U: "diff", G: "int", N: "int",
};
const onboardingStrands = new Set(["A", "B", "C", "D", "E", "F", "L", "T", "P", "I", "X"]);
export const area = (node: Skill) => node.strand === "X" && (node.id.endsWith("_int") || /^(int|integral|integration)$/.test(node.topic))
  ? "int" : byStrand[node.strand];
const center: Record<BandId, number> = { frac: 1.7, alg: 3.2, fn: 3.5, trig: 3.6, diff: 5.6, int: 6.9 };
const uncertainty = (p: number) => 1 - 2 * Math.abs(p - 0.5);
function upstream(parent: BandId, child: BandId): boolean {
  return prerequisites[child].some(b => b === parent || upstream(parent, b));
}
export type Bucket = "strong" | "strengthen" | "ready" | "later";
const prerequisites: Record<BandId, BandId[]> = {
  frac: [], alg: ["frac"], fn: ["alg"], trig: ["alg"], diff: ["fn", "trig"], int: ["diff"],
};
type Candidate = Pick & { main: Skill; band: BandId };

export const defaultRatings = (): Ratings => ({ frac: "unsure", alg: "unsure", fn: "unsure", trig: "unsure", diff: "unsure", int: "unsure" });

export class OnboardingController {
  readonly engine: Engine;
  readonly g: Graph;
  readonly seed: number;
  private pool: Candidate[] = [];
  private current: Candidate | null = null;
  private opening: BandId;
  private ratings: Ratings;
  private offset = 0;
  batch: "short" | "daily" | "full" = "short";
  limit = 7;

  constructor(g: Graph, ratings: Ratings, seed = 42, events?: Event[]) {
    this.g = g;
    this.seed = seed;
    this.ratings = { ...ratings };
    const nodes = probeNodes(g, { calc: 1 }).filter(n => onboardingStrands.has(n.strand));
    this.engine = new Engine(nodes, g.combos.filter(c => c.uses.every(id => onboardingStrands.has(g.byId.get(id)?.strand ?? ""))), { seed, particles: 400, events });
    this.opening = bands.find(b => ratings[b] === "unsure") ?? bands.findLast(b => ratings[b] === "can") ?? "frac";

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

  private probability(id: string) { return this.engine.p[this.engine.ix.get(id)!]; }

  private bandStats() {
    const proved = this.engine.proved(), missed = this.engine.missed();
    const stats = {} as Record<BandId, {
      meanP: number; uncertainty: number; provedFrac: number; missedFrac: number;
      directRight: number; directMiss: number; tagMiss: number; directVisits: number; wrong: number;
    }>;
    for (const b of bands) {
      const skills = this.engine.nodes.filter(n => {
        const skill = this.g.byId.get(n.id)!;
        return !isAtomic(skill) && area(skill) === b;
      });
      const mean = (value: (id: string) => number) =>
        skills.reduce((sum, n) => sum + value(n.id), 0) / (skills.length || 1);
      stats[b] = {
        meanP: mean(id => this.probability(id)), uncertainty: mean(id => uncertainty(this.probability(id))),
        provedFrac: mean(id => Number(proved.has(id))), missedFrac: mean(id => Number(missed.has(id))),
        directRight: 0, directMiss: 0, tagMiss: 0, directVisits: 0, wrong: 0,
      };
    }
    for (const e of this.events) {
      const b = area(this.hardest(e.uses)), s = stats[b];
      s.directVisits++;
      if (e.out === "right") s.directRight++;
      else s.directMiss++;
      if (e.out === "wrong") {
        s.wrong++;
        const tag = e.tag && this.g.byId.get(e.tag);
        if (tag && upstream(area(tag), b)) stats[area(tag)].tagMiss++;
      }
    }
    return stats;
  }

  next(): Pick | null {
    if (this.current || this.isDone) return this.current;
    const short = this.batch === "short", daily = this.batch === "daily", opening = short && !this.events.length;
    const stats = this.bandStats(), proved = this.engine.proved();
    const asked = new Set(this.events.map(e => e.q));
    const prior = this.events.map(e => this.hardest(e.uses));
    const last = this.events.at(-1);
    const isolate = last && last.out !== "right" && !last.tag && last.uses.length > 1
      ? last.uses.filter(id => !proved.has(id)) : [];
    const failed = bands.filter(b => stats[b].directMiss > stats[b].directRight);
    const blocked = (b: BandId) => failed.some(parent => upstream(parent, b));
    const pending = bands.some(b => this.ratings[b] !== "new" && !stats[b].directVisits);
    const eligible = bands.filter(b => !blocked(b) && (this.ratings[b] !== "new" ||
      (!pending && prerequisites[b].every(parent => stats[parent].meanP >= 0.65 && !stats[parent].directMiss))));
    const map = daily ? this.roughMap() : null;
    const dailyBands = map ? [...map.strengthen, ...map.ready] : [];
    let best = -Infinity;
    for (const p of this.pool) {
      if (asked.has(p.q.id)) continue;
      const b = p.band, n = p.main, s = stats[b];
      if (short && !eligible.includes(b) && !(b === "frac" && !eligible.length)) continue;
      if (daily && dailyBands.length && !dailyBands.includes(b)) continue;
      const gain = p.uses.reduce((sum, id) => sum + uncertainty(this.probability(id)), 0);
      const struggling = s.directMiss > s.directRight;
      const targetLv = Math.max(0.5, Math.min(7, center[b] + 0.45 * (s.directRight - s.directMiss)));
      const distance = Math.abs(n.lv - targetLv);
      const verify = s.tagMiss > 0 && !s.directVisits;
      const exact = verify && this.events.some(e => e.out === "wrong" && e.tag && p.uses.includes(e.tag));
      const single = !p.combo && isolate.includes(n.id);
      const branch = (b === "fn" || b === "trig") && this.ratings.diff !== "new"
        && (stats.alg.meanP >= 0.62 || stats.alg.directRight > 0);
      // Cover each accessible band before revisiting one. Reserve repeats for
      // unresolved passes, especially when the prior was very low.
      const resolved = s.meanP >= 0.72 && s.provedFrac >= 0.30 && !s.tagMiss;
      const revisit = short && s.directRight > s.directMiss && s.meanP < 0.52;
      let coverage = 0;
      if (!s.directVisits && (!short || !resolved || branch)) {
        coverage = 10 + (branch ? 3 : 0) + (s.meanP >= 0.25 && s.meanP <= 0.75 ? 2 : 0);
      } else if (revisit) {
        const depth = p.uses.filter(id => area(this.g.byId.get(id)!) === b).length;
        coverage = 13 - 4 * s.meanP + n.lv - center[b] + depth * 0.5;
      }
      const repeat = short && s.directVisits >= 2 ? 8 : 0;
      const score = gain + s.uncertainty + coverage + (p.combo ? (struggling ? -1 : 1) : 0)
        - (short ? 0 : s.missedFrac)
        + (opening && b === this.opening ? 100 : 0)
        + (verify ? 50 + (exact ? 10 : 0) : 0)
        + (single && s.directVisits < 2 ? 17 : 0)
        - (short && this.ratings[b] === "new" ? 15 : 0)
        - s.directVisits * (short ? 1 : 2) - repeat
        - distance * (opening ? 6 : struggling ? 2.5 : short && !s.directVisits ? 2 : 0.4)
        - (proved.has(n.id) ? 2 : 0) - (prior.some(x => x.topic === n.topic) ? 1 : 0)
        - (prior.some(x => x.id === n.id) ? 2 : 0);
      if (score > best) { best = score; this.current = { ...p, gain }; }
    }
    return this.current;
  }

  answer(out: Outcome, opts: { tag?: string; passed?: string[]; ms?: number } = {}) {
    const p = this.current;
    if (!p) return;
    this.engine.answer(p, out, opts.tag, opts.ms, opts.passed);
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

  diagnostics() {
    const stats = this.bandStats();
    const result = {} as Record<BandId, Omit<typeof stats.frac, "wrong" | "directVisits"> & { bucket: Bucket }>;
    for (const b of bands) {
      const { wrong, directVisits, ...s } = stats[b];
      const { directRight, directMiss, tagMiss, meanP, provedFrac } = s;
      const clean = !directMiss || (directRight > directMiss && meanP >= 0.65);
      const direct = directRight > directMiss && meanP >= 0.52;
      const inferred = meanP >= 0.72 && provedFrac >= 0.30 && !directMiss && !tagMiss;
      const skippedNew = this.ratings[b] === "new" && !wrong;
      let bucket: Bucket = "ready";
      if (!prerequisites[b].every(parent => result[parent].bucket === "strong")) bucket = "later";
      else if (clean && (direct || inferred)) bucket = "strong";
      else if ((!skippedNew && directMiss > 0 && directMiss >= directRight)
        || (tagMiss > 0 && !directRight && meanP < 0.58)) bucket = "strengthen";
      result[b] = { ...s, bucket };
    }
    const trace = this.events.map(({ q, uses, out, tag, passed, ms }) =>
      ({ q, band: area(this.hardest(uses)), uses, out, tag, passed, ms }));
    return { bands: result, trace };
  }

  roughMap() {
    const result = this.diagnostics().bands;
    const map: Record<Bucket, BandId[]> = { strong: [], strengthen: [], ready: [], later: [] };
    for (const b of bands) map[result[b].bucket].push(b);
    return map;
  }

  dayOne() {
    const map = this.roughMap(), start = map.strengthen[0] ?? map.ready[0] ?? "int";
    const lessons = this.g.nodes.filter(n => n.les && area(n) === start);
    const next = recommend(this.g, this.learner()).find(r => lessons.some(n => n.id === r.id));
    if (next) return lessons.find(n => n.id === next.id)!;
    const { gaps } = this.evidence(), proved = this.engine.proved();
    const gap = lessons.filter(n => gaps.has(n.id) && !proved.has(n.id)).sort((a, b) => a.lv - b.lv)[0];
    return gap ?? lessons.find(n => !proved.has(n.id)) ?? lessons[0];
  }

  private learner() {
    const probe = { seed: this.seed, started: 1, calc: 1 as const, done: this.events.length > 0,
      events: this.events.map(e => ({ ...e, v: 0, ms: e.ms ?? 0 })) };
    return learnerOf(this.g, { probe, log: [] });
  }

  snapshot() {
    const learner = this.learner();
    const counts = { proved: 0, missed: 0, unsure: 0 };
    for (const n of this.g.nodes.filter(n => !isAtomic(n))) {
      const v = learner.verdict(n.id);
      counts[v === "yes" ? "proved" : v === "no" ? "missed" : "unsure"]++;
    }
    return { ...counts, top: recommend(this.g, learner).slice(0, 4).map(x => x.id) };
  }
}
