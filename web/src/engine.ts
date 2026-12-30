// Finds what a student can and cannot do in as few questions as possible.
//
// Belief: a cloud of particles. Each particle is a guess at the whole student: an ability and, for every skill,
// mastered or not. A skill is likely mastered only if all its prerequisites are (more likely with higher ability).
// After an answer (Bayes): reweight, resample, then move each particle (Gibbs over skills, Metropolis over ability and over a skill with all that builds on it).
// A question may need several skills at once: a right answer is evidence for all of them, a wrong one says at least one is missing.
// Next question: the one expected to remove the most uncertainty (which skills are gaps, and where to start) per unit of the student's time.

export type QKind = "input" | "mc" | "tap" | "flaw" | "order" | "match" | "signs" | "numline" | "graph";
/** steps: has a worked solution. */
export interface QMeta { id: string; kind: QKind; n: number; opts: number; steps?: boolean; u?: string[] }
export interface NodeMeta { id: string; req: string[]; soft?: string[]; lv: number; core: boolean; qs: QMeta[] }
export interface ComboMeta { id: string; uses: string[]; qs: QMeta[] }
export type Outcome = "right" | "wrong" | "skip";
export interface Event { q: string; uses: string[]; out: Outcome; guess: number; tag?: string; passed?: string[]; ms?: number; think?: number }
export interface Pick { id: string; uses: string[]; q: QMeta; gain: number; combo: boolean }

type Factor = { set: number[]; w: number }; // w: log odds in favour of "has every skill in set"

const SLIP = 0.09, SLIP_MULTI = 0.16, SKIP_M = 0.03, SKIP_U = 0.4;
export const PRIOR = { MU: 3.0, SD: 1.4, SLOPE: 1.7, SHIFT: 1.6, LEAK: 0.05 };
const { MU, SD, SLOPE, SHIFT, LEAK } = PRIOR;
const G0 = -1, GSTEP = 0.1, G = 101; // grid of abilities. SD is wide because some students already know calculus (levels 5 to 7.5): with 1.0 they were not believed
export const SOFT_PENALTY = 1.4, TAG_PASS = 1.4;
export const TAG_MULTI = -1.8, TAG_ONE = -1.1; // evidence from a recognised mistake against the skill it points to
const degraded = Math.exp(-SOFT_PENALTY);
const TAGGED = 0.4; // share of compound attempts without all the skills that show a recognised mistake (a guess)
const START = 6; // how much finding the starting points counts, next to finding all gaps
const SWEEPS = 2, SETTLE = 12;
const BLOCKS = 12, BLOCK_MAX = 80; // block moves per particle and round, and the most skills in one
const MIN = 15, MAX = 25, DOUBT = 0.05, GAIN = 1.2; // when to stop, see done()
/** Fewest and most questions; the length told to students comes from here (length.ts). */
export const LENGTH = { min: MIN, max: MAX };
const COST = { mc: 0.8, input: 1, multi: 1 };
const sig = (x: number) => 1 / (1 + Math.exp(-x));
const HT = Float64Array.from({ length: 4098 }, (_, i) => { const p = i / 4096; return p <= 0 || p >= 1 ? 0 : -(p * Math.log(p) + (1 - p) * Math.log(1 - p)); });
const H = (p: number) => { const x = p * 4096, i = x | 0; return HT[i] + (x - i) * (HT[i + 1] - HT[i]); }; // table: this is the inner loop
const pop = (v: number) => { v -= (v >>> 1) & 0x55555555; v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); return Math.imul((v + (v >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24; };

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Chance of a right answer without the skill. */
export const guessRate = (q: QMeta, multi = false) => (q.kind === "mc" ? 0.8 / q.opts : multi ? 0.05 : 0.03);
const outcomes = (g: number, multi: boolean, size: number): Record<Outcome, [number, number]> => {
  const s = multi ? Math.min(0.28, SLIP_MULTI + Math.max(0, size - 3) * 0.02) : SLIP, sk = multi ? 0.06 : SKIP_M;
  return { right: [1 - s, g], skip: [sk, SKIP_U], wrong: [s - sk, 1 - g - SKIP_U] };
};
/** Weight of evidence (log odds) for "has every skill this question needs". */
export function evidence(out: Outcome, g: number, multi: boolean, size = 2) { const [a, b] = outcomes(g, multi, size)[out]; return Math.log(a / b); }

const PACE = 30e3, PACE_N = 3; // a typical answer, counted as this many answers until the student's own pace is known (a guess)
const SLOW = 2, SLOWEST = 6, SLOW_MIN = 0.4; // times the usual pace: from where a right answer counts less, where it counts least, and how much then (guesses)
/** How much a right answer counts, given its time against this student's own pace so far: 1 at a normal pace, down to SLOW_MIN. It never becomes evidence against the skill. */
export function trust(before: Event[], e: Event) {
  if (e.out !== "right" || !(e.ms! > 0)) return 1;
  const per = (x: Event) => Math.log(x.ms! / (x.uses.length > 1 ? 1.5 : x.guess > 0.1 ? COST.mc : 1)); // compound questions take longer, choices less
  const all = [...new Array(PACE_N).fill(Math.log(PACE)), ...before.filter((x) => x.ms! > 0).map(per)].sort((a, b) => a - b), h = all.length >> 1;
  const pace = all.length % 2 ? all[h] : (all[h - 1] + all[h]) / 2; // median: one long break does not move it
  const slow = (per(e) - pace - Math.log(SLOW)) / Math.log(SLOWEST / SLOW);
  return 1 - (1 - SLOW_MIN) * Math.min(1, Math.max(0, slow));
}

export class Engine {
  nodes: NodeMeta[]; combos: ComboMeta[]; N: number; P: number;
  ix = new Map<string, number>();
  parHard: number[][]; parSoft: number[][];
  kidHard: number[][]; kidSoft: number[][];
  private under: Int32Array[] = []; // a skill and everything that builds on it, parents first; only the small ones
  private about: number[][] = []; // the compound questions that touch each of these
  private was = new Uint8Array(BLOCK_MAX);
  S: Uint8Array;                // particle × skill
  g: Uint8Array;                // ability, as grid index
  ev: Float64Array;             // log odds from questions on one skill
  joint: Factor[] = [];
  at: number[][];               // skill → joint factors
  p: Float64Array;
  events: Event[] = [];
  rand: () => number;
  private pick: Pick | null | undefined;
  private bar = 0;
  // tables by ability: prior of each ability, log chance by level, odds of a ready skill, and what a child's state says about its last missing prerequisite
  private L1s: Float64Array; private L0s: Float64Array;
  private childDegraded: Float64Array; private childSoft: Float64Array;
  private lvs: number[]; private lvOf: Int32Array; private up: Float64Array; private L1: Float64Array; private L0: Float64Array; private odds: Float64Array; private childOdds: Float64Array;

  constructor(all: NodeMeta[], combos: ComboMeta[], opt: { seed?: number; particles?: number; all?: boolean; events?: Event[] } = {}) {
    const use = all.filter((n) => opt.all || n.core), by = new Map(use.map((n) => [n.id, n]));
    const order: NodeMeta[] = [], done = new Set<string>();
    const visit = (n: NodeMeta) => { if (done.has(n.id)) return; done.add(n.id); n.req.forEach((r) => visit(by.get(r)!)); order.push(n); };
    use.forEach(visit); // parents before children
    this.nodes = order;
    const N = (this.N = order.length), P = (this.P = opt.particles ?? 500);
    order.forEach((n, i) => this.ix.set(n.id, i));
    this.combos = combos.filter((c) => c.uses.every((u) => this.ix.has(u)));
    this.parHard = order.map(n => n.req.filter(r => !n.soft?.includes(r)).map(r => this.ix.get(r)!));
    this.parSoft = order.map(n => n.req.filter(r => n.soft?.includes(r)).map(r => this.ix.get(r)!));
    const children = (parents: number[][]) => {
      const kids: number[][] = order.map(() => []);
      parents.forEach((ps, i) => ps.forEach(q => kids[q].push(i)));
      return kids;
    };
    this.kidHard = children(this.parHard);
    this.kidSoft = children(this.parSoft);
    const kids = this.kidHard.map((xs, i) => xs.concat(this.kidSoft[i]));
    this.at = order.map(() => []);
    for (let i = 0; i < N; i++) {
      const seen = new Set([i]), st = [i];
      while (st.length && seen.size <= BLOCK_MAX) for (const c of kids[st.pop()!]) if (!seen.has(c)) { seen.add(c); st.push(c); }
      if (seen.size > 1 && seen.size <= BLOCK_MAX) this.under.push(Int32Array.from(seen).sort());
    }
    this.rand = rng(opt.seed ?? 1);
    this.S = new Uint8Array(P * N); this.g = new Uint8Array(P); this.ev = new Float64Array(N); this.p = new Float64Array(N);
    this.lvs = [...new Set(order.map((n) => n.lv))]; this.lvOf = Int32Array.from(order, (n) => this.lvs.indexOf(n.lv));
    const L = this.lvs.length;
    this.up = Float64Array.from({ length: G }, (_, t) => -((G0 + t * GSTEP - MU) ** 2) / (2 * SD * SD));
    this.L1 = new Float64Array(G * L); this.L0 = new Float64Array(G * L);
    this.L1s = new Float64Array(G * L); this.L0s = new Float64Array(G * L);
    this.childSoft = new Float64Array(2 * G * N); this.childDegraded = new Float64Array(2 * G * N);
    this.odds = new Float64Array(G * N); this.childOdds = new Float64Array(2 * G * N);
    const at = (t: number, lv: number) => SLOPE * (G0 + t * GSTEP - lv) + SHIFT;
    for (let t = 0; t < G; t++) {
      this.lvs.forEach((lv, l) => { const x = at(t, lv); this.L1[t * L + l] = -Math.log1p(Math.exp(-x)); this.L0[t * L + l] = -Math.log1p(Math.exp(x));
        this.L1s[t * L + l] = -Math.log1p(Math.exp(SOFT_PENALTY - x));
        this.L0s[t * L + l] = -Math.log1p(Math.exp(x - SOFT_PENALTY));
      });
      for (let i = 0; i < N; i++) { const x = at(t, order[i].lv), j = t * N + i; this.odds[j] = Math.exp(x); this.childOdds[2 * j + 1] = sig(x) / LEAK; this.childOdds[2 * j] = sig(-x) / (1 - LEAK);
        const y = x - SOFT_PENALTY;
        this.childDegraded[2 * j + 1] = sig(y) / LEAK;
        this.childDegraded[2 * j] = sig(-y) / (1 - LEAK);
        this.childSoft[2 * j + 1] = sig(x) / sig(y);
        this.childSoft[2 * j] = sig(-x) / sig(-y);
      }
    }
    for (let k = 0; k < P; k++) {
      const z = Math.sqrt(-2 * Math.log(1 - this.rand())) * Math.cos(2 * Math.PI * this.rand());
      const t = (this.g[k] = Math.max(0, Math.min(G - 1, Math.round((MU + SD * z - G0) / GSTEP)))), o = k * N;
      for (let i = 0; i < N; i++) this.S[o + i] = this.rand() < (this.parHard[i].every((q) => this.S[o + q]) ? sig(at(t, order[i].lv) - (this.parSoft[i].some(q => !this.S[o + q]) ? SOFT_PENALTY : 0)) : LEAK) ? 1 : 0;
    }
    // replay: take answers in until the particles start to disagree, then resample and move, as when answering live
    let w = new Float64Array(P), left = opt.events?.length ?? 0;
    for (const e of opt.events ?? []) {
      const fs = this.learn(e); this.events.push(e); this.weigh(w, fs);
      const max = w.reduce((a, b) => Math.max(a, b)); let a = 0, b = 0;
      for (const x of w) { const y = Math.exp(x - max); a += y; b += y * y; }
      if (!--left || a * a < 0.5 * P * b) { this.resample(w); this.sweep(left ? SWEEPS : SETTLE, left ? 1 : SETTLE >> 1); w = new Float64Array(P); }
    }
    if (!this.events.length) this.sweep(1);
  }

  /** Call before e is added to events. */
  private learn(e: Event) {
    const out: Factor[] = [];
    const set = e.uses.map((u) => this.ix.get(u)).filter((x): x is number => x !== undefined);
    const w = evidence(e.out, e.guess, e.uses.length > 1, e.uses.length) * trust(this.events, e);
    // a miss says nothing sure when one of the skills is out of scope
    if (set.length && (w > 0 || set.length === e.uses.length)) out.push({ set, w });
    // a recognised mistake points at one skill
    const t = e.tag ? this.ix.get(e.tag) : undefined;
    if (t !== undefined && !(set.length === 1 && set[0] === t)) out.push({ set: [t], w: e.uses.length > 1 ? TAG_MULTI : TAG_ONE });
    if (e.out === "wrong") for (const id of new Set(e.passed)) {
      const ix = this.ix.get(id);
      if (ix !== undefined && ix !== t) out.push({ set: [ix], w: TAG_PASS });
    }
    for (const f of out) {
      if (f.set.length === 1) this.ev[f.set[0]] += f.w;
      else { this.joint.push(f); for (const i of f.set) this.at[i].push(this.joint.length - 1); }
    }
    return out;
  }

  /** Weigh every particle by the evidence, then draw a fresh set in proportion. */
  private resample(w: Float64Array) {
    const { P, N, S, g } = this;
    let max = -Infinity, sum = 0;
    for (const x of w) if (x > max) max = x;
    for (let k = 0; k < P; k++) sum += w[k] = Math.exp(w[k] - max);
    const S2 = new Uint8Array(S.length), g2 = new Uint8Array(P);
    let u = this.rand() / P, acc = w[0] / sum, j = 0;
    for (let k = 0; k < P; k++) {
      while (u > acc && j < P - 1) acc += w[++j] / sum;
      S2.set(S.subarray(j * N, (j + 1) * N), k * N); g2[k] = g[j];
      u += 1 / P;
    }
    this.S = S2; this.g = g2;
  }
  private weigh(w: Float64Array, fs: Factor[]) {
    const { P, N, S } = this;
    for (const f of fs) for (let k = 0, o = 0; k < P; k++, o += N) { let ok = true; for (const i of f.set) if (!S[o + i]) { ok = false; break; } if (ok) w[k] += f.w; }
  }

  /**
   * Draws a skill and everything that builds on it anew from the prior, and keeps that by how well it fits the answers.
   * One skill at a time cannot do this: "missing, with all that needs it" and "there, with most of it" are far apart, so the particles
   * that survived resampling kept whole areas as missing without a single answer about them.
   */
  private block(o: number, t: number, miss: Int32Array, kAt: Int32Array, ks: Int32Array) {
    const { S, N, ev, rand, odds, was } = this, b = t * N, u = Math.floor(rand() * this.under.length), ids = this.under[u], fs = this.about[u];
    let d = -this.fit(o, fs);
    for (let k = 0; k < ids.length; k++) {
      const i = ids[k], x = odds[b + i] * (miss[N + i] ? degraded : 1), old = (was[k] = S[o + i]), now = rand() < (miss[i] ? LEAK : x / (1 + x)) ? 1 : 0;
      if (now !== old) { d += ev[i] * (now - old); S[o + i] = now; for (let z = kAt[i]; z < kAt[i + 1]; z++) miss[ks[z]] += old - now; }
    }
    d += this.fit(o, fs);
    if (d >= 0 || rand() < Math.exp(d)) return;
    for (let k = 0; k < ids.length; k++) {
      const i = ids[k], now = S[o + i];
      if (now !== was[k]) { S[o + i] = was[k]; for (let z = kAt[i]; z < kAt[i + 1]; z++) miss[ks[z]] += now - was[k]; }
    }
  }
  /** Evidence of the compound questions fs in the particle at o. */
  private fit(o: number, fs: number[]) {
    let w = 0;
    for (const f of fs) { const { set } = this.joint[f]; let ok = true; for (const i of set) if (!this.S[o + i]) { ok = false; break; } if (ok) w += this.joint[f].w; }
    return w;
  }

  /** Gibbs over skills, Metropolis over ability, and block moves. The last `keep` rounds also give the marginals (averaged chances, less noisy than counts). */
  private sweep(times: number, keep = 1) {
    const { S, N, P, kidHard, kidSoft, ev, rand, up, odds, childOdds, childDegraded, childSoft, L1, L0, L1s, L0s, lvOf, at, joint, p } = this;
    const leak = LEAK / (1 - LEAK), L = this.lvs.length;
    const evO = ev.map(Math.exp), jo = joint.map((f) => Math.exp(f.w));
    // Flatten both adjacency lists. Index i counts missing hard parents, N+i counts soft.
    const kid = kidHard.map((xs, i) => xs.concat(kidSoft[i].map(c => N + c)));
    const n1s = new Int32Array(L), n0s = new Int32Array(L);
    const kAt = new Int32Array(N + 1), ks = Int32Array.from(kid.flat()); kid.forEach((x, i) => (kAt[i + 1] = kAt[i] + x.length));
    const miss = new Int32Array(2 * N), n1 = new Int32Array(L), n0 = new Int32Array(L); // miss: prerequisites not mastered
    p.fill(0);
    this.about = this.under.map((ids) => [...new Set([...ids].flatMap((i) => at[i]))]);
    for (let k = 0; k < P; k++) {
      const o = k * N;
      miss.fill(0);
      for (let i = 0; i < N; i++) if (!S[o + i]) for (let z = kAt[i]; z < kAt[i + 1]; z++) miss[ks[z]]++;
      let t = this.g[k];
      for (let r = 0; r < times; r++) {
        // ability only depends on how many ready skills of each level are mastered and not
        n1.fill(0); n0.fill(0); n1s.fill(0); n0s.fill(0);
        for (let i = 0; i < N; i++) if (!miss[i]) {
          const counts = miss[N + i] ? (S[o + i] ? n1s : n0s) : (S[o + i] ? n1 : n0);
          counts[lvOf[i]]++;
        }
        for (let m = 0; m < 4; m++) {
          const u = t + (rand() < 0.5 ? -1 : 1) * (1 + Math.floor(rand() * 5));
          if (u < 0 || u >= G) continue;
          let d = up[u] - up[t];
          for (let l = 0, a = t * L, b = u * L; l < L; l++, a++, b++) d += n1[l] * (L1[b] - L1[a]) + n0[l] * (L0[b] - L0[a])
            + n1s[l] * (L1s[b] - L1s[a]) + n0s[l] * (L0s[b] - L0s[a]);
          if (d >= 0 || rand() < Math.exp(d)) t = u;
        }
        if (this.under.length) for (let m = 0; m < BLOCKS; m++) this.block(o, t, miss, kAt, ks);
        const b = t * N, last = r >= times - keep;
        for (let i = N - 1; i >= 0; i--) {
          const old = S[o + i], z0 = kAt[i], z1 = kAt[i + 1], fs = at[i];
          let x = evO[i] * (miss[i] ? leak : odds[b + i] * (miss[N + i] ? degraded : 1));
          for (let z = z0; z < z1; z++) {
            const edge = ks[z];
            if (miss[edge] !== 1 - old) continue;
            const soft = edge >= N, c = soft ? edge - N : edge;
            if (soft && miss[c]) continue;
            const ratio = soft ? childSoft : miss[N + c] ? childDegraded : childOdds;
            x *= ratio[2 * (b + c) + S[o + c]];
          }
          for (let z = 0; z < fs.length; z++) {
            const set = joint[fs[z]].set; let rest = true;
            for (let q = 0; q < set.length; q++) if (set[q] !== i && !S[o + set[q]]) { rest = false; break; }
            if (rest) x *= jo[fs[z]];
          }
          const pr = x / (1 + x), now = rand() < pr ? 1 : 0;
          if (last) p[i] += pr;
          if (now !== old) { S[o + i] = now; for (let z = z0; z < z1; z++) miss[ks[z]] += old - now; }
        }
      }
      this.g[k] = t;
    }
    for (let i = 0; i < N; i++) p[i] /= P * keep;
  }

  /** ms: time taken, if known. */
  answer(c: Pick, out: Outcome, tag?: string, ms?: number, passed?: string[]) {
    const e: Event = { q: c.q.id, uses: c.uses, out, guess: guessRate(c.q, c.combo), ...(passed?.length ? { passed } : {}), ...(tag ? { tag } : {}), ...(ms ? { ms } : {}) };
    const w = new Float64Array(this.P);
    this.weigh(w, this.learn(e));
    this.events.push(e);
    this.resample(w);
    this.sweep(SWEEPS);
    this.pick = undefined;
  }

  /** Best next question (the same until the next answer). null: nothing left worth asking. `gain` is the expected drop in total uncertainty (nats). */
  next(): Pick | null { return this.pick === undefined ? (this.pick = this.choose()) : this.pick; }

  private choose(): Pick | null {
    const { N, S, P } = this;
    const asked = new Map<string, number>(), nodeN = new Map<string, number>();
    for (const e of this.events) { asked.set(e.q, (asked.get(e.q) ?? 0) + 1); if (e.uses.length === 1) nodeN.set(e.uses[0], (nodeN.get(e.uses[0]) ?? 0) + 1); }
    const prev = this.events.at(-1), last = prev?.uses ?? [];
    const drop = prev && prev.out !== "right", entry = this.events.filter(e => e.out === "right").length < 2;

    // one bit per particle, so a question is scored against every skill with a few ANDs
    const W = (P + 31) >> 5, bits = new Int32Array(N * W), tot = new Int32Array(N);
    for (let k = 0, j = 0; k < P; k++) for (let i = 0; i < N; i++, j++) if (S[j]) { bits[i * W + (k >> 5)] |= 1 << (k & 31); tot[i]++; }
    // second half: "this is where to start" (not mastered, prerequisites are), which is what the student gets to see
    const row = new Int32Array(2 * N * W), cnt = new Int32Array(2 * N); row.set(bits); cnt.set(tot);
    for (let i = 0; i < N; i++) for (let x = 0; x < W; x++) {
      let v = ~bits[i * W + x]; if (x === W - 1 && P & 31) v &= (1 << (P & 31)) - 1;
      for (const q of this.parHard[i]) v &= bits[q * W + x];
      row[(N + i) * W + x] = v; cnt[N + i] += pop(v);
    }
    let H0 = 0, F0 = 0; const live: number[] = [];
    for (let j = 0; j < 2 * N; j++) if (cnt[j] && cnt[j] < P) { live.push(j); if (j < N) H0 += H(cnt[j] / P); else F0 += H(cnt[j] / P); }

    const cand: { id: string; uses: number[]; qs: QMeta[]; combo: boolean }[] = [];
    this.nodes.forEach((n, i) => { if ((nodeN.get(n.id) ?? 0) < 2 && !last.includes(n.id)) cand.push({ id: n.id, uses: [i], qs: n.qs, combo: false }); });
    if (!entry && !drop) for (const c of this.combos) if (!c.qs.some((q) => asked.has(q.id))) cand.push({ id: c.id, uses: c.uses.map((u) => this.ix.get(u)!), qs: c.qs, combo: true });

    let choices = cand.flatMap(c => {
      const available = c.qs.filter(q => !asked.has(q.id) || q.n > 1);
      if (!available.length) return [];
      const least = Math.min(...available.map(q => asked.get(q.id) ?? 0));
      const qs = available.filter(q => (asked.get(q.id) ?? 0) === least);
      const q = qs.reduce((a, b) => guessRate(b) < guessRate(a) ? b : a);
      return [{ ...c, q }];
    });
    if ((entry || drop) && choices.length) {
      const previous = last.flatMap(id => this.ix.get(id) ?? []);
      const parents = new Set(previous.flatMap(i => this.parHard[i]));
      for (const i of parents) this.parHard[i].forEach(j => parents.add(j));
      const cap = drop ? Math.max(...previous.map(i => this.nodes[i].lv)) - 0.3 : !prev ? 1.5 : 2.5;
      const level = (c: typeof choices[number]) => this.nodes[c.uses[0]].lv;
      // At the bottom use the lowest available level. Relax probabilities within that band.
      const limit = Math.max(cap, Math.min(...choices.map(level)));
      choices = choices.filter(c => level(c) <= limit + 1e-9);
      const prefer = (ok: (c: typeof choices[number]) => boolean) => {
        const subset = choices.filter(ok);
        if (subset.length) choices = subset;
      };
      if (!prev) {
        prefer(c => (this.nodes[c.uses[0]] as NodeMeta & { strand?: string }).strand === "A");
        prefer(c => level(c) >= 0.8);
      }
      prefer(c => {
        const pi = tot[c.uses[0]] / P;
        return pi > 0.08 && pi <= (drop ? 0.97 : 0.98);
      });
      prefer(c => {
        const pi = tot[c.uses[0]] / P;
        return drop ? parents.has(c.uses[0]) || pi * (1 - SLIP) + (1 - pi) * guessRate(c.q) >= 0.65 : pi >= 0.6;
      });
    }
    const res: (Pick & { score: number; full: () => number })[] = [];
    for (const c of choices) {
      const m = new Int32Array(W).fill(-1); if (P & 31) m[W - 1] = (1 << (P & 31)) - 1;
      for (const i of c.uses) for (let x = 0; x < W; x++) m[x] &= bits[i * W + x];
      let n1 = 0; for (let x = 0; x < W; x++) n1 += pop(m[x]);
      const pi = n1 / P;
      if (!entry && !drop && (pi <= 0.08 || pi >= 0.92)) continue;
      const { q } = c;
      const ch = Object.values(outcomes(guessRate(q, c.combo), c.combo, c.uses.length)).map(([a, b]) => { const po = pi * a + (1 - pi) * b; return [po, (pi * a) / po]; });
      // a compound question may also show which step went wrong: split part of "wrong" by the skill it points to
      const tags = c.combo ? c.uses.map((i) => {
        const has = new Int32Array(W); let nh = 0;
        for (let x = 0; x < W; x++) nh += pop((has[x] = bits[i * W + x] & ~m[x]));
        const nl = P - n1 - nh, a = TAGGED / c.uses.length, e = Math.exp(TAG_MULTI), wt = nl + nh * e;
        return { has, nh, nl, po: (a * wt) / P, e };
      }) : [];
      for (const t of tags) ch[2][0] -= t.po;
      const left = (from: number, to: number) => {
        if (!n1 || n1 === P) return from ? F0 : H0;
        let h = 0; for (const j of live) {
        if (j < from || j >= to) continue;
        let on = 0, e = 0; const y = j * W; for (let x = 0; x < W; x++) on += pop(m[x] & row[y + x]);
        const a = on / n1, b = (cnt[j] - on) / (P - n1);
        for (const [po, r] of ch) e += po * H(r * a + (1 - r) * b);
        for (const t of tags) {
          let q = 0; for (let x = 0; x < W; x++) q += pop(t.has[x] & row[y + x]);
          e += t.po * H((cnt[j] - on - q + q * t.e) / (t.nl + t.nh * t.e));
        }
        h += e;
      } return h; };
      const gain = H0 - left(0, N), per = (nodeN.has(c.id) ? 0.7 : 1) / (c.combo ? COST.multi : (q.kind === "mc" ? COST.mc : COST.input));
      res.push({ id: c.id, uses: c.uses.map((i) => this.nodes[i].id), q, combo: c.combo, gain, score: gain * per, full: () => (gain + START * (F0 - left(N, 2 * N))) * per });
    }
    if (!res.length) return null;
    // the second half is slow to score: only for the most promising
    const pool = res.sort((a, b) => b.score - a.score).slice(0, 50);
    for (const r of pool) r.score = r.full();
    pool.sort((a, b) => b.score - a.score);
    // near-ties are broken at random, so neighbours in class get different questions
    const top = pool.filter((r, i) => !i || r.score >= 0.9 * pool[0].score).slice(0, 4);
    const { score: _, full: __, ...pick } = top[Math.floor(this.rand() * top.length)];
    return pick;
  }

  /** Expected share of skills placed on the wrong side of "p ≥ 0.5 means mastered". */
  doubt() { let s = 0; for (const p of this.p) s += Math.min(p, 1 - p); return s / this.N; }

  /** Enough asked: at least MIN questions, and then either little doubt left or nothing that would teach us much. Never more than MAX. */
  done() {
    const n = this.events.length, c = this.next();
    return !c || n >= MAX || (n >= MIN && (this.doubt() < DOUBT || c.gain < GAIN));
  }
  /** 0..1 for a progress bar: questions asked against the cap, sooner full as doubt nears its target. Never goes down between answers. */
  progress() {
    const n = this.events.length, sure = Math.min(1, Math.max(0, (0.26 - this.doubt()) / (0.26 - DOUBT)));
    this.bar = Math.max(this.bar, this.done() ? 1 : Math.min(0.95, (n / MAX) * (0.7 + 0.3 * sure)));
    return this.bar;
  }

  proved(): Set<string> {
    const out = new Set<string>();
    const visit = (id: string) => {
      const i = this.ix.get(id);
      if (i === undefined || out.has(id)) return;
      out.add(id);
      for (const p of this.parHard[i]) visit(this.nodes[p].id);
    };
    for (const e of this.events) {
      if (e.out === "right" && (e.uses.length > 1 || e.guess <= 0.3)) e.uses.forEach(visit);
      if (e.out === "wrong") e.passed?.forEach(visit);
    }
    return out;
  }

  private direct() {
    const right = new Set<string>(), missed = new Set<string>();
    for (const e of this.events) if (e.uses.length === 1) {
      const id = e.uses[0];
      if (e.out === "right") {
        missed.delete(id);
        if (e.guess <= 0.05) right.add(id);
      } else { right.delete(id); missed.add(id); }
    }
    return { right, missed };
  }
  directRight() { return this.direct().right; }
  directMissed() { return this.direct().missed; }

  /** Keep the walks separate so a doubtful parent never implicates its other children. */
  missed(): Set<string> {
    const direct = new Set<number>(), down = new Set<number>(), up = new Set<number>();
    for (const e of this.events) if (e.out !== "right") {
      for (const id of e.tag ? [...e.uses, e.tag] : e.uses) {
        const i = this.ix.get(id);
        if (i === undefined) continue;
        if (e.uses.length === 1 && id === e.uses[0]) direct.add(i);
        if (id === e.tag || e.uses.length === 1) { if (this.p[i] < 0.5) { up.add(i); down.add(i); } }
        else if (this.p[i] < 0.35) down.add(i);
      }
    }
    for (const i of down) for (const c of this.kidHard[i]) if (this.p[c] < 0.5) down.add(c);
    for (const i of up) for (const p of this.parHard[i]) if (this.p[p] < 0.5) up.add(p);
    return new Set([...direct, ...down, ...up].map(i => this.nodes[i].id));
  }

  /** Skills not mastered whose prerequisites are: where to start. */
  frontier(): { id: string; p: number; unlocks: number }[] {
    const r: { id: string; p: number; unlocks: number }[] = [];
    for (let i = 0; i < this.N; i++) {
      if (this.p[i] >= 0.5 || this.parHard[i].some((q) => this.p[q] < 0.5)) continue;
      const seen = new Set<number>(), st = [i];
      while (st.length) for (const c of this.kidHard[st.pop()!]) if (!seen.has(c)) { seen.add(c); st.push(c); }
      r.push({ id: this.nodes[i].id, p: this.p[i], unlocks: seen.size });
    }
    return r.sort((a, b) => (1 - b.p) * (1 + b.unlocks) - (1 - a.p) * (1 + a.unlocks));
  }
}
