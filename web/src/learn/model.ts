import { before, isAtomic, isSkill, probeNodes, type Graph } from "../data.ts";
import { Engine, type Event } from "../engine.ts";
import { hard, planReady, recommend, type PlanningLearner } from "./recommend.ts";
import { history, profile, probe, saveCheckpoint, takeCheckpoint } from "./log.ts";
import { allowed, LOST, measured, type Timed } from "../speed.ts";
import { interval, rating, retrievability, review, type Memory, type Rating } from "./fsrs.ts";
import type { Attempt, Fluency, Learner, SkillState, Status, Verdict } from "./types.ts";

const DAY = 86400000;
export function independent(a: Attempt) {
  return a.mode !== "guided" && a.first === "right" && a.out === "right" && a.help <= 2;
}
export const demonstrated = (state: Status) => state === "can" || state === "held" || state === "refresh";
const needOf = (g: Graph, id: string) => {
  const n = g.byId.get(id)?.qs.reduce((sum, q) => sum + q.n, 0) ?? 0;
  return n > 0 ? Math.min(3, n) : 3;
};
const version = (a: Attempt) => a.q + "/" + a.v;
interface Evidence {
  belief: number;
  seen: Attempt[];
  wins: Set<string>;
  mixed: boolean;
  slip?: string;
  gap?: boolean;
  passed?: number;
  held?: boolean;
  memory?: Memory;
  last?: number;
  due?: number;
  /** The latest day indirect practice can put the next review off to. */
  limit?: number;
  /** Basic skills: how long they thought, answer by answer. step: inside a longer problem. */
  timed?: Timed[];
}

function prior(s = probe()) {
  const key = s?.events.length ? JSON.stringify([s.seed, s.calc, s.events.map(e => [e.q, e.uses, e.guess, e.out, e.tag, e.passed, e.ms])]) : "";
  return { key, s, speed: key ? JSON.stringify([s!.events.map(e => e.think), s!.quick]) : "" };
}

let last: { g: Graph; key: string; engine: Engine } | undefined; // slow to make, and the speed part does not change it
function initial(g: Graph, { key, s, speed }: ReturnType<typeof prior>, log: readonly Attempt[]) {
  if (key && s && (last?.key !== key || last.g !== g)) last = { g, key, engine: new Engine(probeNodes(g, s), g.combos, { seed: s.seed, events: s.events }) };
  return begin(g, key, s, speed, key ? last!.engine : null, log);
}
function begin(g: Graph, key: string, s: ReturnType<typeof probe>, speed: string, engine: Engine | null, log: readonly Attempt[]) {
  const { pace, timed } = measured(g, key ? s : null);
  const data = new Map<string, Evidence>();
  for (const n of g.nodes) {
    const ix = engine?.ix.get(n.id);
    const belief = ix !== undefined ? engine!.p[ix] : 0.05 + 0.8 / (1 + Math.exp(1.15 * (n.lv - 2.5)));
    data.set(n.id, { belief, seen: [], wins: new Set(), mixed: false, timed: timed.get(n.id) });
  }
  const tested = new Set(engine?.nodes.map(n => n.id)), missed = engine?.missed() ?? new Set<string>();
  const proved = engine?.proved() ?? new Set<string>(), directMissed = engine?.directMissed() ?? new Set<string>(), directRight = engine?.directRight() ?? new Set<string>();
  return { key, speed, log, data, tested, missed, proved, directMissed, directRight, count: 0, times: [] as number[], pace, lost: new Map<string, Attempt>(), recovered: new Map<string, Attempt>() };
}
type Replay = ReturnType<typeof initial>;
const cache = new WeakMap<Graph, Replay>();
const intervalSize = 128;
// Bump when the evidence rules change. A new graph, probe, timezone, or
// out-of-order import invalidates the prefix. Attempt ids are immutable.
const stamp = (g: Graph) => JSON.stringify([4, Intl.DateTimeFormat().resolvedOptions().timeZone, g.nodes, g.combos, g.exams]);
function pack(g: Graph, r: Replay) {
  const { log, data, lost, recovered, ...rest } = r;
  const index = new Map(log.map((a, i) => [a.id, i]));
  const ref = (a: Attempt) => index.get(a.id)!;
  const refs = (m: Map<string, Attempt>) => Array.from(m, ([q, a]) => [q, ref(a)] as const);
  return { ...rest, stamp: stamp(g), ids: log.map(a => a.id), lost: refs(lost), recovered: refs(recovered),
    data: Array.from(data, ([id, e]) => [id, { ...e, seen: e.seen.map(ref) }] as const) };
}
function restore(g: Graph, seed: ReturnType<typeof prior>, log: readonly Attempt[]): Replay | undefined {
  const saved = takeCheckpoint() as ReturnType<typeof pack> | undefined;
  try {
    if (!saved || saved.key !== seed.key || saved.speed !== seed.speed || saved.stamp !== stamp(g) ||
        saved.count !== saved.ids.length || saved.ids.some((id, i) => log[i]?.id !== id)) return;
    const { ids, stamp: _, data, lost, recovered, ...rest } = saved;
    const expand = (pairs: typeof lost) => new Map(pairs.map(([q, i]) => [q, log[i]]));
    return { ...rest, log, lost: expand(lost), recovered: expand(recovered),
      data: new Map(data.map(([id, e]) => [id, { ...e, seen: e.seen.map(i => log[i]) }])) };
  } catch { return; }
}

/** Due from the start of a day, never the day it was practised: the plan is made once a day, so an hour in the afternoon would come a day late. */
function dueDay(t: number, days: number) {
  const d = new Date(t + days * DAY), next = new Date(t);
  d.setHours(0, 0, 0, 0);
  next.setHours(24, 0, 0, 0);
  return Math.max(+d, +next);
}

// Partial transfers are a planner policy outside FSRS. Interpolate the change
// to each trace, never issue an independent win for a prerequisite. The time
// since the last review shrinks by the same share, and the wait for a question
// about the skill itself can at most double.
const FIRST = 7; // days until the first check of a new skill, at most: a lesson done well in ten minutes says little about next month
function update(e: Evidence, t: number, grade: Rating, weight = 1) {
  const prev = e.memory, next = review(prev ?? null, (t - (e.last ?? t)) / DAY, grade);
  if (weight < 1) {
    next.stability = weight * next.stability + (1 - weight) * (prev?.stability ?? 0);
    next.stabilityFast = weight * next.stabilityFast + (1 - weight) * (prev?.stabilityFast ?? 0);
    next.difficulty = weight * next.difficulty + (1 - weight) * (prev?.difficulty ?? 5);
  }
  e.memory = next;
  e.last = weight < 1 && e.last !== undefined ? e.last + weight * (t - e.last) : t;
  e.due = dueDay(e.last, interval(next));
  if (weight === 1) e.limit = grade === 1 ? undefined : dueDay(t, 2 * interval(next));
  else if (e.limit !== undefined) e.due = Math.min(e.due, e.limit);
  if (e.passed !== undefined && !e.held) e.due = Math.min(e.due, dueDay(e.passed, FIRST));
}

function typical(times: number[]) {
  if (times.length < 3) return undefined;
  return times.slice().sort((a, b) => a - b)[times.length >> 1];
}
function cost(a: Attempt) { return a.skills.length > 1 ? 1.5 : "o" in a.item ? 0.8 : 1; }

/** Pace before this attempt. The bounded window keeps replay linear and
 * gives the student's more recent work greater influence. */
export function fast(g: Graph, a: Attempt) {
  const times = cache.get(g)?.times ?? [];
  const pace = typical(times);
  return rating(a, pace && pace * cost(a)) === 4;
}

// ---- quickness ----

/** Count a number grid once, even when its individual facts can all be drilled. */
export function basicSkills(g: Graph, l: Learner) {
  return g.nodes.filter(n => isSkill(n) && !isAtomic(n)).map(n => ({ n, f: l.fluency(n.id)! }));
}

/** How long the next answer to a basic skill may take to think of and still be quick, in ms. As of the last replay. */
export const allowance = (g: Graph, id: string) => allowed(cache.get(g)?.pace ?? [], g.byId.get(id)?.auto?.s ?? 5);

/** Notes how long an answer to a basic skill took to think of. */
function time(g: Graph, r: Replay, a: Attempt) {
  const own = a.skills.length === 1 ? g.byId.get(a.skills[0]) : undefined;
  if (own?.auto?.q.includes(a.q) && a.think !== undefined && a.think <= LOST && a.help <= 2) {
    const ok = a.first === "right" && a.out === "right", most = allowed(r.pace, own.auto.s);
    (r.data.get(own.id)!.timed ??= []).push({ t: a.t, ms: a.think, ok, quick: ok && a.think <= most, ctx: a.ctx });
    if (ok) { r.pace.push(a.think / (own.auto.s * 1000)); if (r.pace.length > 40) r.pace.shift(); }
  }
  // inside a longer problem there is more to think about: only what took far too long says something
  for (const [k, ms] of a.pace ?? []) {
    const b = g.byId.get(k)?.auto;
    if (b && ms <= 3 * LOST) (r.data.get(k)!.timed ??= []).push({ t: a.t, ms, ok: true, quick: ms <= 3 * allowed(r.pace, b.s), step: true });
  }
}
const FLUENT = 2; // quick days
/** Quick in the first test counts at once, as a skill known from it does, until practice shows it slow.
 * fact: a single fact can't be guessed quickly, so once is enough for a day, as long as most answers were quick. */
function fluency(known: boolean, entries: Timed[] = [], fact = false): Fluency {
  const timed = entries.filter(x => !x.part).sort((a, b) => a.t - b.t), tests = timed.filter(x => x.test);
  const tested = tests.length ? tests.at(-1)!.quick : entries.some(x => x.part);
  const by = new Map<string, Timed[]>();
  for (const x of timed) if (!x.step) { const d = new Date(x.t).toDateString(); by.set(d, [...(by.get(d) ?? []), x]); }
  let dull = false; // most answers of the last day took too long
  const days = [...by.values()].flatMap(xs => {
    const right = xs.filter(x => x.ok), ms = right.map(x => x.ms).sort((a, b) => a - b), n = right.filter(x => x.quick).length;
    if (ms.length) dull = n < right.length / 2;
    return ms.length ? [{ t: xs.at(-1)!.t, ms: ms[ms.length >> 1], quick: fact ? n > xs.length / 2 : (n > 1 || right.some(x => x.test)) && n >= 0.75 * xs.length }] : [];
  });
  const last = timed.at(-1), late = !!last?.step && !last.quick, quick = days.filter(d => d.quick).length;
  const slow = late || dull;
  return { state: !known ? "no" : (tested || quick >= FLUENT) && !slow ? "fluent" : "can", days, slow };
}

function apply(g: Graph, r: Replay, a: Attempt) {
  const direct = new Set(a.skills), miss = new Set([...(a.failed ?? []), ...(a.tag ? [a.tag] : [])]);
  // working fast costs a slip now and then: in a warm-up only the second miss means a gap
  const warm = a.mode === "warm", again = warm && r.data.get(a.skills[0])?.seen.some(x => x.mode === "warm" && x.ctx === a.ctx && x.first !== "right");
  const isolated = direct.size === 1 && !g.exam.has(a.q.split(".")[0]) && a.mode !== "mock" && (!warm || again);
  if (warm) { if (!again) miss.clear(); else if (a.first !== "right") miss.add(a.skills[0]); }
  time(g, r, a);
  if (isolated && a.first === "wrong" && !miss.size) miss.add(a.skills[0]);
  for (const id of new Set([...direct, ...miss])) r.data.get(id)?.seen.push(a);

  if (a.first === "wrong") {
    r.lost.set(a.q, a);
    r.recovered.delete(a.q);
  }
  for (const id of miss) {
    const e = r.data.get(id);
    if (!e) continue;
    // One ambiguous miss is a slip. Repeating that very problem gives no
    // further diagnostic evidence, even if a correction was entered.
    if ((isolated && direct.has(id)) || (e.slip && e.slip !== version(a))) {
      e.gap = true;
      e.wins.clear(); e.mixed = false; e.passed = undefined; e.held = false;
      e.belief *= 0.35;
    }
    e.slip ??= version(a);
    update(e, a.t, 1);
  }
  if (a.first === "wrong") for (const id of new Set(a.passed)) {
    const e = r.data.get(id);
    if (!e || miss.has(id) || id === a.tag) continue;
    e.belief += (1 - e.belief) * 0.58 * 0.35;
    update(e, a.t, 3, 0.35);
  }
  if (!independent(a)) return;

  const pace = warm ? undefined : typical(r.times), grade = rating(a, pace && pace * cost(a));
  if (!warm && !a.help && a.ms > 0) {
    r.times.push(a.ms / cost(a));
    if (r.times.length > 31) r.times.shift();
  }
  const before = r.lost.get(a.q);
  if (before) { r.recovered.set(a.q, before); r.lost.delete(a.q); }

  const weights = new Map<string, number>();
  for (const id of direct) {
    for (const parent of g.byId.get(id)?.req ?? []) weights.set(parent, 0.25);
  }
  for (const step of a.item.st ?? []) if (step.k) weights.set(step.k, 0.5);
  for (const id of direct) weights.set(id, 1);
  for (const [id, weight] of weights) {
    const e = r.data.get(id);
    if (!e || miss.has(id)) continue;
    e.belief += (1 - e.belief) * (grade === 2 ? 0.4 : 0.58) * weight;
    if (weight === 1) {
      e.slip = undefined;
      e.wins.add(version(a));
      e.mixed ||= !a.labelled || a.mode === "check" || a.mode === "mock";
      if (e.passed !== undefined && a.t >= e.due!) e.held = true;
      if (e.wins.size >= needOf(g, id) && e.mixed && e.passed === undefined) {
        e.passed = a.t; e.gap = false;
      }
    }
    update(e, a.t, grade, weight);
  }
}

export function ready(l: Learner, id: string) {
  return l.known(id) || (l.status(id) === "new" && l.p(id) > 0.7);
}

/** Replay only the suffix unless sync inserted older evidence or the probe changed. */
export async function learner(g: Graph, now = Date.now()): Promise<Learner> {
  const log = history(), seed = prior();
  let r = cache.get(g);
  if (!r || r.log !== log || r.key !== seed.key || r.speed !== seed.speed) {
    r = restore(g, seed, log) ?? initial(g, seed, log);
    cache.set(g, r);
  }
  const previous = r.count;
  while (r.count < log.length) apply(g, r, log[r.count++]);
  if (Math.floor(previous / intervalSize) !== Math.floor(r.count / intervalSize)) saveCheckpoint(pack(g, r));
  return view(g, r, now, seed.s?.events ?? [], profile().hide);
}
/** Someone else, for the admin page: worked out from their first test and answers (oldest first), without touching what is kept for the student on this device. */
export function learnerOf(g: Graph, from: { probe: ReturnType<typeof probe>; log: readonly Attempt[] }, now = Date.now()): Learner {
  const { key, s, speed } = prior(from.probe);
  const r = begin(g, key, s, speed, key && s ? new Engine(probeNodes(g, s), g.combos, { seed: s.seed, events: s.events }) : null, from.log);
  while (r.count < from.log.length) apply(g, r, from.log[r.count++]);
  return view(g, r, now, s?.events ?? []);
}
function view(g: Graph, r: Replay, now: number, events: readonly Event[], hide: string[] = []): Learner {
  const { log } = r, count = r.count;
  // Keep views at a point in time, even if another screen appends an answer.
  const skills = new Map<string, { state: SkillState; recall: number; p: number; wins: number; passed?: number; due?: number; n: number; seen: Attempt[]; gap?: boolean }>();
  for (const [id, e] of r.data) {
    const recall = e.memory ? retrievability(e.memory, (now - e.last!) / DAY) : 1;
    const state = e.passed !== undefined ? now >= e.due! ? "refresh" : e.held ? "held" : "can"
      : e.wins.size || e.gap ? "learning" : "new";
    const need = needOf(g, id);
    skills.set(id, { state, recall, p: e.belief * recall, wins: Math.min(e.mixed ? need : Math.max(0, need - 1), e.wins.size),
      passed: e.passed, due: e.due, n: e.seen.length, seen: e.seen, gap: e.gap });
  }
  const then = [...r.recovered.values()].sort((a, b) => b.t - a.t);
  const state = (id: string) => skills.get(id)?.state ?? "new";
  const p = (id: string) => skills.get(id)?.p ?? 0;
  const { tested, missed, proved, directMissed, directRight, data } = r;
  // Practice goes first. The belief without forgetting: a skill nobody has practised cannot fall due.
  const status = (id: string): Status => {
    const s = state(id), b = data.get(id)?.belief ?? 0;
    if (!tested.has(id) || demonstrated(s) || data.get(id)?.gap) return s;
    const placed = proved.has(id) && !directMissed.has(id) && b > (directRight.has(id) ? 0.5 : 0.7);
    if (placed) return "placed";
    if (s === "learning") return s;
    if (directRight.has(id)) return "unsure";
    if (directMissed.has(id)) return b < 0.3 || (b < 0.5 && missed.has(id)) ? "missing" : "unsure";
    return b < 0.3 && missed.has(id) ? "missing" : "unsure";
  };
  // An untested fact borrows only its family's knowledge, never its speed.
  // seen includes direct answers (including warm-ups) and diagnosed misses.
  const inherits = (id: string) => {
    const auto = g.byId.get(id)?.auto;
    return auto?.probe === false && !skills.get(id)?.n ? auto.group : undefined;
  };
  const known = (id: string): boolean => {
    const group = inherits(id);
    if (group) return known(group);
    const s = status(id);
    if (s === "placed" || demonstrated(s)) return true;
    // a fact is known once it went right: there is nothing more to it, whatever its family's state
    const e = data.get(id);
    return !!g.byId.get(id)?.auto?.group && !e?.gap && (e?.wins.size ?? 0) > 0;
  };
  const verdict = (id: string): Verdict | undefined => {
    const s = status(id);
    return known(id) ? "yes" : s === "missing" ? "no" : s === "new" ? undefined : "unsure";
  };
  const evidence = g.nodes.filter(n => !isAtomic(n) && (proved.has(n.id) || known(n.id)));
  const broad = evidence.length >= 5 && new Set(evidence.map(n => n.topic)).size >= 2;
  const l: PlanningLearner = {
    planning: { broad, events: events.slice(), hidden: new Set(hide), missed, directMissed, directRight,
      gaps: new Set([...skills].filter(([, s]) => s.gap).map(([id]) => id)) },
    state, p, recall: id => skills.get(id)?.recall ?? 1,
    status, known, verdict,
    mastery: id => ({ wins: skills.get(id)?.wins ?? 0, need: needOf(g, id) }),
    // facts come back in the warm-ups of their family, not one by one
    due: () => [...skills.keys()].filter(id => state(id) === "refresh" && !isAtomic(g.byId.get(id)!)).sort((a, b) => skills.get(a)!.due! - skills.get(b)!.due!),
    topic(id) {
      const ids = g.topic.get(id)?.skills ?? [];
      const states = ids.map(state), can = states.filter(demonstrated).length;
      const status = !states.length || states.every(s => s === "new") ? "new" : can < states.length ? "learning"
        : states.includes("refresh") ? "refresh" : states.every(s => s === "held") ? "held" : "can";
      return { can, total: ids.length, state: status };
    },
    gate(id) {
      const t = g.topic.get(id);
      if (!t) return undefined;
      if (t.skills.length && t.skills.every(known)) return "can";
      const vs = before(g, t).map(verdict);
      return vs.includes("no") ? "no" : vs.includes("unsure") ? "unsure" : vs.includes(undefined) ? undefined : "yes";
    },
    start: () => recommend(g, l).map(x => x.id),
    gaps(id) {
      const t = g.topic.get(id);
      const parents = (k: string) => g.byId.has(k) ? hard(g.byId.get(k)!) : [];
      const roots = t ? t.skills.flatMap(parents).filter(k => g.byId.get(k)?.topic !== t.id) : parents(id);
      const lowest = new Set<string>(), visited = new Set<string>();
      function walk(k: string) {
        if (visited.has(k) || !g.byId.has(k) || planReady(g, l, k)) return;
        visited.add(k);
        const below = parents(k).filter(x => g.byId.has(x) && !planReady(g, l, x));
        if (below.length) below.forEach(walk);
        else lowest.add(k);
      }
      roots.forEach(walk);
      return [...lowest].sort((a, b) => Number(!!skills.get(b)?.gap) - Number(!!skills.get(a)?.gap) || p(a) - p(b));
    },
    fluency(id) {
      const node = g.byId.get(id);
      if (!node || !isSkill(node)) return undefined;
      const group = inherits(id);
      return group ? { state: known(group) ? "can" : "no", days: [], slow: false } : fluency(known(id), data.get(id)?.timed, !!g.byId.get(id)?.auto?.group);
    },
    fixed: () => [...skills.keys()].filter(id => (skills.get(id)!.passed ?? -Infinity) >= now - 7 * DAY)
      .sort((a, b) => skills.get(b)!.passed! - skills.get(a)!.passed!),
    thenAndNow: () => then.slice(),
    attempts(id) {
      if (!id) return log.slice(0, count);
      const skill = skills.get(id);
      return skill?.seen.slice(0, skill.n) ?? [];
    },
    sessionsThisWeek() {
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - (start.getDay() + 6) % 7);
      const sessions = new Set<string>();
      for (const a of log.slice(0, count)) if (a.t >= +start && a.t <= now) sessions.add(a.ctx ?? new Date(a.t).toDateString());
      return sessions.size;
    },
  };
  return l;
}
