// Pure, in-memory diagnostic workflow controllers for #/proto. Never writes to storage or APIs.
import { isAtomic, probeNodes, type Graph, type Skill } from "./data.ts";
import { Engine, type Event, type Outcome, type Pick, type QMeta } from "./engine.ts";
import { learnerOf } from "./learn/model.ts";
import { recommend } from "./learn/recommend.ts";
import type { Learner } from "./learn/types.ts";

export type ScopeId = "basics" | "precalc" | "calculus";
export type SelfRate = "can" | "unsure" | "new";
export type BandId = "frac" | "alg" | "fn" | "trig" | "diff" | "int";
export type ProtoId = "compass" | "xray" | "calib";

export interface Snapshot {
  provedCount: number;
  missedCount: number;
  unsureCount: number;
  slowCount: number;
  topStart: ReturnType<typeof recommend>;
  byStrand: { id: string; yes: number; no: number; unsure: number }[];
  learner: Learner;
}

export function snapshot(g: Graph, events: Event[], seed = 1): Snapshot {
  const probe = { seed, started: 1, calc: 1 as const, done: events.length > 0, events: events.map((e) => ({ ...e, v: 0, ms: e.ms ?? 0 })) };
  const l = learnerOf(g, { probe, log: [] });
  const nodes = g.nodes.filter((n) => !isAtomic(n));
  let provedCount = 0, missedCount = 0, unsureCount = 0;
  const strandMap = new Map<string, { id: string; yes: number; no: number; unsure: number }>();
  for (const s of g.strands) strandMap.set(s.id, { id: s.id, yes: 0, no: 0, unsure: 0 });
  for (const n of nodes) {
    const v = l.verdict(n.id);
    const st = strandMap.get(n.strand);
    if (v === "yes") { provedCount++; if (st) st.yes++; }
    else if (v === "no") { missedCount++; if (st) st.no++; }
    else { unsureCount++; if (st) st.unsure++; }
  }
  const slowCount = events.filter((e) => e.out === "right" && (e.ms ?? 0) > 18000 && e.uses.every((id) => (g.byId.get(id)?.lv ?? 9) <= 2.0)).length;
  return {
    provedCount, missedCount, unsureCount, slowCount,
    topStart: recommend(g, l).slice(0, 5),
    byStrand: [...strandMap.values()].filter((s) => s.yes + s.no > 0),
    learner: l,
  };
}

function closedNodes(g: Graph, keep: (n: Skill) => boolean) {
  const all = probeNodes(g, { calc: 1 });
  const byId = new Map(all.map((n) => [n.id, n]));
  const picked = new Set<string>();
  const add = (id: string) => {
    if (picked.has(id)) return;
    const n = byId.get(id);
    if (!n) return;
    picked.add(id);
    for (const r of n.req) add(r);
  };
  for (const n of all) if (keep(n)) add(n.id);
  return all.filter((n) => picked.has(n.id));
}

function pickBestQ(qs: QMeta[], asked: Set<string>): QMeta | undefined {
  const fresh = qs.filter((q) => (q.kind === "input" || q.kind === "mc") && !asked.has(q.id));
  if (!fresh.length) return undefined;
  return fresh.find((q) => q.kind === "input") ?? fresh[0];
}

// =====================================================================
// Workflow 1: CompassController ("Kompas Cepat")
// =====================================================================

export const SCOPES: { id: ScopeId; titleId: string; titleEn: string; subId: string; subEn: string; mins: string }[] = [
  { id: "basics", titleId: "Dasar dan Pecahan", titleEn: "Basics and Fractions", subId: "Bilangan bulat, negatif, faktor, pecahan, dan pengantar aljabar.", subEn: "Whole numbers, negatives, factors, fractions, and early algebra.", mins: "~3 mnt" },
  { id: "precalc", titleId: "Aljabar sampai Trig", titleEn: "Algebra through Trig", subId: "Semua fondasi sebelum limit dan turunan.", subEn: "All foundations before limits and derivatives.", mins: "~4 mnt" },
  { id: "calculus", titleId: "Sampai Kalkulus", titleEn: "Through Calculus", subId: "Limit, turunan, integral, sampai fungsi transenden.", subEn: "Limits, derivatives, integrals, and transcendentals.", mins: "~4 mnt" },
];

export class CompassController {
  readonly g: Graph;
  readonly seed: number;
  scope: ScopeId;
  engine: Engine;
  events: Event[] = [];
  readonly targetMax = 9;
  readonly earlyMin = 5;
  readonly scopeCount: number;
  private fullNodes: ReturnType<typeof probeNodes>;
  private scopedIds: Set<string>;
  private topicQueue: { topicId: string; picks: Pick[] } | null = null;
  private lastTop: string[] = [];
  private stableRounds = 0;
  private current: Pick | null = null;
  private finished = false;
  slowFlags: { q: string; skill: string; ms: number }[] = [];

  constructor(g: Graph, scope: ScopeId = "precalc", seed = 42) {
    this.g = g;
    this.scope = scope;
    this.seed = seed;
    this.fullNodes = probeNodes(g, { calc: 1 });
    const scoped = closedNodes(g, (n) => {
      if (scope === "basics") return n.strand === "A" || (n.strand === "B" && n.lv <= 2.4);
      if (scope === "precalc") return "ABCDEF".includes(n.strand) && n.lv <= 4.6;
      return true;
    });
    this.scopedIds = new Set(scoped.map((n) => n.id));
    this.scopeCount = scoped.filter((n) => !isAtomic(n)).length;
    this.engine = new Engine(scoped, g.combos, { seed, particles: 400 });
  }

  get inTopicCheck() { return this.topicQueue ? this.topicQueue.topicId : null; }
  get canFinishEarly() { return !this.topicQueue && this.events.length >= this.earlyMin; }
  get isDone() { return this.finished; }

  next(): Pick | null {
    if (this.current) return this.current;
    if (this.topicQueue) {
      this.current = this.topicQueue.picks.shift() ?? null;
      if (!this.current) { this.topicQueue = null; this.finished = true; }
      return this.current;
    }
    if (this.finished) return null;
    if (this.events.length >= this.targetMax || this.engine.done()) { this.finished = true; return null; }
    if (this.events.length >= 6 && this.stableRounds >= 2) { this.finished = true; return null; }
    this.current = this.engine.next();
    if (!this.current) this.finished = true;
    return this.current;
  }

  answer(out: Outcome, opts: { tag?: string; passed?: string[]; ms?: number } = {}) {
    const p = this.current;
    if (!p) return;
    this.current = null;
    const prevTop = this.lastTop;
    const wasTopic = !!this.topicQueue;
    if (wasTopic && this.engine.ix.has(p.uses[0])) {
      this.engine.answer(p, out, opts.tag, opts.ms, opts.passed);
    } else if (!wasTopic) {
      this.engine.answer(p, out, opts.tag, opts.ms, opts.passed);
    }
    const ev = this.engine.events.at(-1);
    if (ev && wasTopic && this.engine.ix.has(p.uses[0])) this.events.push(ev);
    else if (!wasTopic && ev) this.events.push(ev);
    else this.events.push({ q: p.q.id, uses: p.uses, out, guess: 0.03, ...(opts.tag ? { tag: opts.tag } : {}), ...(opts.passed?.length ? { passed: opts.passed } : {}), ...(opts.ms ? { ms: opts.ms } : {}) });

    if (out === "right" && (opts.ms ?? 0) > 18000 && p.uses.every((id) => (this.g.byId.get(id)?.lv ?? 9) <= 2.0)) {
      this.slowFlags.push({ q: p.q.id, skill: p.uses[0], ms: opts.ms! });
    }
    if (!wasTopic) {
      const snap = snapshot(this.g, this.events, this.seed);
      const curTop = snap.topStart.slice(0, 2).map((x) => x.id);
      if (curTop.length && curTop.join(",") === prevTop.join(",")) this.stableRounds++;
      else this.stableRounds = 0;
      this.lastTop = curTop;
      if (this.events.length >= this.targetMax) this.finished = true;
    } else if (!this.topicQueue!.picks.length) {
      this.topicQueue = null;
      this.finished = true;
    }
  }

  finishEarly() {
    this.current = null;
    this.topicQueue = null;
    this.finished = true;
  }

  startTopicCheck(topicId: string): Pick | null {
    const gate = this.g.topic.get(topicId);
    if (!gate) return null;
    const asked = new Set(this.events.map((e) => e.q));
    const picks: Pick[] = [];
    for (const id of gate.skills) {
      if (picks.length >= 3) break;
      const node = this.fullNodes.find((n) => n.id === id);
      if (!node || !node.qs.length) continue;
      const q = pickBestQ(node.qs, asked);
      if (!q) continue;
      asked.add(q.id);
      picks.push({ id, uses: [id], q, gain: 0, combo: false });
    }
    if (!picks.length) return null;
    this.finished = false;
    this.current = null;
    this.topicQueue = { topicId, picks };
    return this.next();
  }

  uncheckedTopics(snap: Snapshot) {
    const checked = new Set(this.events.flatMap((e) => e.uses));
    return this.g.gates.filter((t) => {
      const hasQ = t.skills.some((id) => (this.g.byId.get(id)?.qs.length ?? 0) > 0);
      if (!hasQ) return false;
      const touched = t.skills.some((id) => checked.has(id));
      const decided = t.skills.every((id) => snap.learner.verdict(id) === "yes" || snap.learner.verdict(id) === "no");
      return !touched && !decided;
    }).slice(0, 14);
  }

  inScope(id: string) { return this.scopedIds.has(id); }
}

// =====================================================================
// Workflow 2: XRayController ("Rontgen & Zoom-In")
// =====================================================================

export interface Rung { idx: number; lv: number; labelId: string; labelEn: string; subId: string; subEn: string; tex: string }
export const RUNGS: Rung[] = [
  { idx: 0, lv: 1.2, labelId: "Pecahan dan Hitung Dasar", labelEn: "Fractions and Basic Math", subId: "Operasi pecahan dan bilangan negatif", subEn: "Fraction operations and negative numbers", tex: "\\frac{3}{4} + \\frac{1}{6}" },
  { idx: 1, lv: 2.4, labelId: "Aljabar Linear", labelEn: "Linear Algebra", subId: "Kurung, pecahan, dan persamaan", subEn: "Brackets, fractions, and equations", tex: "2(x - 3) = 4x + 1" },
  { idx: 2, lv: 3.6, labelId: "Fungsi dan Trigonometri", labelEn: "Functions and Trig", subId: "Sudut istimewa, grafik, dan identitas", subEn: "Special angles, graphs, and identities", tex: "\\sin\\!\\left(\\frac{5\\pi}{6}\\right)" },
  { idx: 3, lv: 5.0, labelId: "Limit dan Turunan", labelEn: "Limits and Derivatives", subId: "Aturan rantai dan bentuk tak tentu", subEn: "Chain rule and indeterminate forms", tex: "\\frac{d}{dx}\\sin(3x^2)" },
  { idx: 4, lv: 6.4, labelId: "Integral dan FTC", labelEn: "Integrals and FTC", subId: "Substitusi, integral tentu, dan batas fungsi", subEn: "Substitution, definite integrals, and variable bounds", tex: "\\frac{d}{dx}\\int_1^{2x}\\sqrt{t^2+8}\\,dt" },
];

export interface XRayRecord {
  q: string;
  uses: string[];
  combo: boolean;
  rung: number;
  mode: "xray" | "isolate";
  out: Outcome;
  tag?: string;
  passed?: string[];
  parentQ?: string;
  summaryId: string;
  summaryEn: string;
  children: XRayRecord[];
}

export class XRayController {
  readonly g: Graph;
  readonly seed: number;
  readonly engine: Engine;
  readonly nodes: ReturnType<typeof probeNodes>;
  readonly nodeById: Map<string, ReturnType<typeof probeNodes>[number]>;
  events: Event[] = [];
  mode: "xray" | "isolate" = "xray";
  rung: number;
  readonly max = 10;
  readonly earlyMin = 5;
  isolateQueue: { skill: string; parentQ: string }[] = [];
  trace: XRayRecord[] = [];
  lastFeedback: { tone: "good" | "split" | "warn"; id: string; en: string } | null = null;
  private asked = new Set<string>();
  private current: Pick | null = null;
  private currentParentQ?: string;
  private passedLowRung = false;
  private foundGap = false;
  private hitTop = false;
  private finished = false;

  constructor(g: Graph, startRung = 2, seed = 77) {
    this.g = g;
    this.seed = seed;
    this.rung = Math.max(0, Math.min(4, startRung));
    this.nodes = probeNodes(g, { calc: 1 });
    this.nodeById = new Map(this.nodes.map((n) => [n.id, n]));
    this.engine = new Engine(this.nodes, g.combos, { seed, particles: 400 });
  }

  get canFinishEarly() { return this.events.length >= this.earlyMin; }
  get isDone() { return this.finished; }

  private lvOfUses(uses: string[]) {
    const lvs = uses.map((id) => this.nodeById.get(id)?.lv ?? 0);
    return lvs.length ? Math.max(...lvs) : 0;
  }

  private pickXRay(): Pick | null {
    const target = RUNGS[this.rung].lv;
    const pool: { pick: Pick; score: number }[] = [];
    // Prefer real compound combos (or multi-demand items).
    for (const c of this.g.combos) {
      if (!c.uses.every((id) => this.engine.ix.has(id))) continue;
      const q = pickBestQ(c.qs, this.asked);
      if (!q) continue;
      const lv = this.lvOfUses(c.uses);
      const avgP = c.uses.reduce((s, id) => s + this.engine.p[this.engine.ix.get(id)!], 0) / c.uses.length;
      const unc = 1 - Math.abs(avgP - 0.5) * 2;
      const dist = Math.abs(lv - target);
      const score = unc * 1.4 + c.uses.length * 0.25 - dist * 0.9;
      pool.push({ pick: { id: c.id, uses: c.uses, q, gain: 0, combo: true }, score });
    }
    if (!pool.length || Math.min(...pool.map((x) => Math.abs(this.lvOfUses(x.pick.uses) - target))) > 1.8) {
      // Fall back to multi-demand or closest single-skill question at this rung.
      for (const n of this.nodes) {
        const q = pickBestQ(n.qs, this.asked);
        if (!q) continue;
        const uses = q.u?.length ? [...new Set([n.id, ...q.u.filter((u) => this.engine.ix.has(u))])] : [n.id];
        const multi = uses.length > 1;
        const p = this.engine.p[this.engine.ix.get(n.id)!];
        const unc = 1 - Math.abs(p - 0.5) * 2;
        const dist = Math.abs(n.lv - target);
        const score = (multi ? 0.6 : 0) + unc - dist * 0.95;
        pool.push({ pick: { id: n.id, uses, q, gain: 0, combo: multi }, score });
      }
    }
    pool.sort((a, b) => b.score - a.score);
    return pool[0]?.pick ?? null;
  }

  private pickSingle(skillId: string): Pick | null {
    const node = this.nodeById.get(skillId);
    if (!node) return null;
    const q = pickBestQ(node.qs, this.asked);
    if (!q) return null;
    return { id: skillId, uses: [skillId], q, gain: 0, combo: false };
  }

  next(): Pick | null {
    if (this.current) return this.current;
    if (this.finished) return null;
    if (this.events.length >= this.max) { this.finished = true; return null; }
    if (this.events.length >= 6 && this.passedLowRung && (this.foundGap || this.hitTop)) {
      this.finished = true; return null;
    }
    if (this.mode === "isolate") {
      while (this.isolateQueue.length) {
        const item = this.isolateQueue.shift()!;
        const p = this.pickSingle(item.skill);
        if (p) { this.current = p; this.currentParentQ = item.parentQ; return p; }
      }
      this.mode = "xray";
      this.rung = Math.max(0, this.rung - 1);
    }
    const p = this.pickXRay();
    if (!p) { this.finished = true; return null; }
    this.current = p;
    this.currentParentQ = undefined;
    return p;
  }

  answer(out: Outcome, opts: { tag?: string; passed?: string[]; ms?: number } = {}) {
    const p = this.current;
    if (!p) return;
    this.current = null;
    const parentQ = this.currentParentQ;
    this.currentParentQ = undefined;
    this.asked.add(p.q.id);
    const modeNow = this.mode;
    const rungNow = this.rung;

    this.engine.answer(p, out, opts.tag, opts.ms, opts.passed);
    const ev = this.engine.events.at(-1)!;
    this.events.push(ev);

    let summaryId = "", summaryEn = "";
    if (modeNow === "xray") {
      if (out === "right") {
        if (rungNow <= 1) this.passedLowRung = true;
        if (rungNow >= 4) this.hitTop = true;
        const confirmed = this.engine.proved().size;
        summaryId = `Lolos · ${p.uses.length} keterampilan ikut dikuatkan (${confirmed} total dipastikan)`;
        summaryEn = `Passed · ${p.uses.length} skills supported (${confirmed} proved total)`;
        this.lastFeedback = { tone: "good", id: `+${p.uses.length} keterampilan ikut dikuatkan, naik tingkat`, en: `+${p.uses.length} skills supported, moving up` };
        this.rung = Math.min(4, this.rung + 1);
      } else if (out === "wrong" && (opts.tag || opts.passed?.length)) {
        const blame = opts.tag && this.engine.ix.has(opts.tag) ? opts.tag : undefined;
        const blameTitle = blame ? (this.g.byId.get(blame)?.title ?? blame) : "";
        const passedN = opts.passed?.length ?? 0;
        summaryId = blame ? `Terbaca jelas · ${passedN} langkah lulus, titik lemah di ${blameTitle}` : `Terbaca jelas · ${passedN} langkah lulus`;
        summaryEn = blame ? `Split read · ${passedN} steps passed, gap at ${blameTitle}` : `Split read · ${passedN} steps passed`;
        this.lastFeedback = {
          tone: "split",
          id: blame ? `Akar terlihat: ${blameTitle} (${passedN} langkah lain tetap lulus)` : `${passedN} langkah lain tetap lulus`,
          en: blame ? `Gap spotted: ${blameTitle} (${passedN} other steps credited)` : `${passedN} other steps credited`,
        };
        if (blame) {
          this.foundGap = true;
          const bProb = this.engine.p[this.engine.ix.get(blame)!];
          if (bProb >= 0.35 && this.nodeById.get(blame)?.qs.length) {
            this.isolateQueue = [{ skill: blame, parentQ: p.q.id }];
            this.mode = "isolate";
          } else {
            this.rung = Math.max(0, this.rung - 1);
          }
        } else {
          this.rung = Math.max(0, this.rung - 1);
        }
      } else {
        // Ambiguous wrong or skip on a compound item -> isolate up to 2 unproved single-skill members.
        const proved = this.engine.proved();
        const unproved = p.uses
          .filter((id) => !proved.has(id) && (this.nodeById.get(id)?.qs.length ?? 0) > 0)
          .sort((a, b) => (this.nodeById.get(a)?.lv ?? 0) - (this.nodeById.get(b)?.lv ?? 0));
        const targets = unproved.slice(0, 2);
        summaryId = targets.length ? `Belum jelas · memecah jadi ${targets.length} cek satuan` : `Belum terjawab · turun satu tingkat`;
        summaryEn = targets.length ? `Unclear · zooming into ${targets.length} single checks` : `Skipped · stepping down one rung`;
        if (targets.length) {
          this.isolateQueue = targets.map((skill) => ({ skill, parentQ: p.q.id }));
          this.mode = "isolate";
          this.lastFeedback = { tone: "warn", id: `Turun ke cek satuan agar akarnya jelas`, en: `Zooming into single checks to isolate the gap` };
        } else {
          this.rung = Math.max(0, this.rung - 1);
          this.lastFeedback = { tone: "warn", id: `Turun satu tingkat untuk cek dasar`, en: `Stepping down one rung` };
        }
      }
      this.trace.push({ q: p.q.id, uses: p.uses, combo: p.combo, rung: rungNow, mode: modeNow, out, tag: opts.tag, passed: opts.passed, summaryId, summaryEn, children: [] });
    } else {
      const name = this.g.byId.get(p.uses[0])?.title ?? p.uses[0];
      if (out === "right") {
        if (rungNow <= 1) this.passedLowRung = true;
        summaryId = `Cek satuan ${name}: bisa`;
        summaryEn = `Single check ${name}: passed`;
        this.lastFeedback = { tone: "good", id: `Ternyata ${name} bisa`, en: `${name} passed on its own` };
      } else {
        this.foundGap = true;
        summaryId = `Akar ditemukan: ${name}`;
        summaryEn = `Gap isolated: ${name}`;
        this.lastFeedback = { tone: "split", id: `Titik lemah jelas: ${name}`, en: `Gap isolated: ${name}` };
        // One confirmed gap in this compound is enough; drop down and re-check cleanly.
        this.isolateQueue = [];
      }
      const rec: XRayRecord = { q: p.q.id, uses: p.uses, combo: false, rung: rungNow, mode: modeNow, out, tag: opts.tag, passed: opts.passed, parentQ, summaryId, summaryEn, children: [] };
      const parent = parentQ ? this.trace.find((t) => t.q === parentQ) : undefined;
      if (parent) parent.children.push(rec);
      else this.trace.push(rec);

      if (!this.isolateQueue.length) {
        this.mode = "xray";
        if (out !== "right") this.rung = Math.max(0, this.rung - 1);
      }
    }

    if (this.events.length >= this.max) this.finished = true;
  }

  finishEarly() {
    this.current = null;
    this.finished = true;
  }
}

// =====================================================================
// Workflow 3: CalibController ("Kalibrasi + Cek Batas")
// =====================================================================

export interface CalibBand { id: BandId; strands: string[]; labelId: string; labelEn: string; tex: string; lvRange: [number, number] }
export const CALIB_BANDS: CalibBand[] = [
  { id: "frac", strands: ["A"], labelId: "Pecahan dan Operasi", labelEn: "Fractions and Operations", tex: "\\frac{5}{6} - \\frac{1}{4}", lvRange: [0.8, 2.0] },
  { id: "alg", strands: ["B"], labelId: "Aljabar dan Persamaan", labelEn: "Algebra and Equations", tex: "x^2 - 5x + 6 = 0", lvRange: [2.0, 3.4] },
  { id: "fn", strands: ["C"], labelId: "Fungsi dan Grafik", labelEn: "Functions and Graphs", tex: "f(x)=2x-1", lvRange: [2.6, 4.0] },
  { id: "trig", strands: ["D"], labelId: "Geometri dan Trig", labelEn: "Geometry and Trig", tex: "\\cos\\!\\left(\\frac{2\\pi}{3}\\right)", lvRange: [2.8, 4.6] },
  { id: "diff", strands: ["L", "T"], labelId: "Limit dan Turunan", labelEn: "Limits and Derivatives", tex: "\\lim_{x\\to 2}\\frac{x^2-4}{x-2}", lvRange: [4.2, 5.8] },
  { id: "int", strands: ["I"], labelId: "Integral", labelEn: "Integrals", tex: "\\int_0^2 3x^2\\,dx", lvRange: [5.4, 7.2] },
];

export interface CalibItem { pick: Pick; band: BandId; purposeId: string; purposeEn: string }

export class CalibController {
  readonly g: Graph;
  readonly seed: number;
  readonly engine: Engine;
  readonly nodes: ReturnType<typeof probeNodes>;
  ratings: Record<BandId, SelfRate>;
  events: Event[] = [];
  readonly max = 6;
  readonly queue: CalibItem[] = [];
  bandTested = new Map<BandId, Outcome[]>();
  private asked = new Set<string>();
  private current: CalibItem | null = null;
  private finished = false;
  private addedDrop = false;

  constructor(g: Graph, ratings: Partial<Record<BandId, SelfRate>> = {}, seed = 101) {
    this.g = g;
    this.seed = seed;
    this.ratings = {
      frac: ratings.frac ?? "unsure",
      alg: ratings.alg ?? "unsure",
      fn: ratings.fn ?? "unsure",
      trig: ratings.trig ?? "unsure",
      diff: ratings.diff ?? "new",
      int: ratings.int ?? "new",
    };
    this.nodes = probeNodes(g, { calc: 1 });
    // Soft routing only: zero fake events inserted into Engine!
    this.engine = new Engine(this.nodes, g.combos, { seed, particles: 400 });
    this.buildPlan();
  }

  private pickFromBand(band: CalibBand, upper: boolean): Pick | null {
    const [lo, hi] = band.lvRange;
    const mid = upper ? hi : (lo + hi) / 2;
    const cands = this.nodes
      .filter((n) => band.strands.includes(n.strand) && !isAtomic(n) && n.qs.some((q) => (q.kind === "input" || q.kind === "mc") && !this.asked.has(q.id)))
      .sort((a, b) => Math.abs(a.lv - mid) - Math.abs(b.lv - mid));
    const chosen = cands[0];
    if (!chosen) return null;
    const q = pickBestQ(chosen.qs, this.asked);
    if (!q) return null;
    this.asked.add(q.id);
    return { id: chosen.id, uses: [chosen.id], q, gain: 0, combo: false };
  }

  private buildPlan() {
    const canBands = CALIB_BANDS.filter((b) => this.ratings[b.id] === "can");
    const unsureBands = CALIB_BANDS.filter((b) => this.ratings[b.id] === "unsure");

    // 2 upper-boundary verifications from highest "can" bands.
    for (const b of canBands.slice().reverse().slice(0, 2)) {
      const p = this.pickFromBand(b, true);
      if (p) this.queue.push({ pick: p, band: b.id, purposeId: "Cek batas atas", purposeEn: "Upper bound check" });
    }
    // Fill remaining up to 5 from "unsure" bands.
    for (const b of unsureBands) {
      if (this.queue.length >= 5) break;
      const p = this.pickFromBand(b, false);
      if (p) this.queue.push({ pick: p, band: b.id, purposeId: "Cek area ragu", purposeEn: "Unsure area check" });
    }
    // If all bands rated "new" (or queue still short), pick gentle foundational anchors.
    if (!this.queue.length) {
      for (const b of [CALIB_BANDS[0], CALIB_BANDS[0], CALIB_BANDS[1], CALIB_BANDS[1], CALIB_BANDS[2]]) {
        const p = this.pickFromBand(b, false);
        if (p) this.queue.push({ pick: p, band: b.id, purposeId: "Cek titik awal", purposeEn: "Starting anchor" });
      }
    } else if (this.queue.length < 5) {
      for (const b of [...canBands.slice().reverse(), ...CALIB_BANDS]) {
        if (this.queue.length >= 5) break;
        const p = this.pickFromBand(b, this.ratings[b.id] === "can");
        if (p) this.queue.push({ pick: p, band: b.id, purposeId: "Cek konfirmasi", purposeEn: "Confirmation check" });
      }
    }
  }

  get totalPlanned() { return Math.min(this.max, this.events.length + (this.current ? 1 : 0) + this.queue.length); }
  get currentMeta() { return this.current; }
  get isDone() { return this.finished; }

  next(): Pick | null {
    if (this.current) return this.current.pick;
    if (this.finished || this.events.length >= this.max) { this.finished = true; return null; }
    this.current = this.queue.shift() ?? null;
    if (!this.current) this.finished = true;
    return this.current?.pick ?? null;
  }

  answer(out: Outcome, opts: { tag?: string; passed?: string[]; ms?: number } = {}) {
    const item = this.current;
    if (!item) return;
    this.current = null;
    this.engine.answer(item.pick, out, opts.tag, opts.ms, opts.passed);
    this.events.push(this.engine.events.at(-1)!);
    const list = this.bandTested.get(item.band) ?? [];
    list.push(out);
    this.bandTested.set(item.band, list);

    // Upper "can" miss triggers one lower check right below it (within max = 6).
    if (out !== "right" && !this.addedDrop && this.events.length + this.queue.length < this.max && this.ratings[item.band] === "can") {
      const idx = CALIB_BANDS.findIndex((b) => b.id === item.band);
      const lower = CALIB_BANDS[Math.max(0, idx - 1)];
      const p = this.pickFromBand(lower, false);
      if (p) {
        this.addedDrop = true;
        this.queue.unshift({ pick: p, band: lower.id, purposeId: "Cek penguat di bawahnya", purposeEn: "Lower check" });
      }
    }
    if (this.events.length >= this.max || !this.queue.length) this.finished = true;
  }

  addBandCheck(bandId: BandId): Pick | null {
    const band = CALIB_BANDS.find((b) => b.id === bandId);
    if (!band) return null;
    let added = 0;
    for (let i = 0; i < 3; i++) {
      const p = this.pickFromBand(band, false);
      if (p) { this.queue.push({ pick: p, band: band.id, purposeId: "Uji tambahan", purposeEn: "Extra check" }); added++; }
    }
    if (!added) return null;
    this.finished = false;
    return this.next();
  }

  comparison() {
    return CALIB_BANDS.map((band) => {
      const felt = this.ratings[band.id];
      const outs = this.bandTested.get(band.id) ?? [];
      const right = outs.filter((o) => o === "right").length;
      const tested = outs.length;
      let status: "match" | "stronger" | "weaker" | "unchecked" = "unchecked";
      let noteId = "Belum dicek", noteEn = "Not checked yet";
      if (tested > 0) {
        const allRight = right === tested;
        const noneRight = right === 0;
        if (felt === "can") {
          status = allRight ? "match" : "weaker";
          noteId = allRight ? "Sesuai" : "Perlu penguatan";
          noteEn = allRight ? "Matches" : "Needs a brush-up";
        } else if (felt === "unsure") {
          status = allRight ? "stronger" : noneRight ? "weaker" : "match";
          noteId = allRight ? "Ternyata siap" : noneRight ? "Perlu ulang" : "Campuran";
          noteEn = allRight ? "Ready to go" : noneRight ? "Needs review" : "Mixed";
        } else {
          status = allRight ? "stronger" : "match";
          noteId = allRight ? "Ternyata sudah bisa" : "Sesuai";
          noteEn = allRight ? "Already solid" : "Matches";
        }
      }
      return { band, felt, outs, status, noteId, noteEn };
    });
  }
}
