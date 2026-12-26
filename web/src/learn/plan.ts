import { loadLesson, loadQuestion, type Exam, type Gate, type Graph, type Skill } from "../data.ts";
import type { QMeta } from "../engine.ts";
import * as log from "./log.ts";
import { demonstrated, fast, independent, learner, ready } from "./model.ts";
import type { Activity, Attempt, Day, Draft, Goal, Learner, Mode, Session, Task, Why } from "./types.ts";

const minute = 60000;
const unique = <T>(xs: T[]) => [...new Set(xs)];
const usable = (g: Graph, k: string) => g.byId.get(k)?.qs.some(q => q.n > 0);
const skillIds = (gate: Gate) => gate.skills.length ? gate.skills : gate.req;
const localDay = (t: number) => {
  const d = new Date(t);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
};
function task(kind: Task["kind"], skills: string[], minutes: number, why: Why): Task {
  return { id: kind + "/" + skills[0], kind, skills, minutes, why, done: false };
}
function sum(tasks: Task[]) { return tasks.reduce((s, t) => s + t.minutes, 0); }
function course(g: Graph) {
  return g.gates.filter(t => !log.profile().hide?.includes(t.id)).sort((a, b) => a.course.localeCompare(b.course) || a.week - b.week);
}
function scope(g: Graph, target: string[]) {
  const papers = g.quizzes.filter(p => target.includes(p.id));
  const topics = unique([...target, ...papers.flatMap(p => p.topics)]);
  const exams = g.exams.filter(x => papers.some(p => p.items.includes(x.id)) || (!papers.length && x.topics.some(t => topics.includes(t))));
  const ids = unique([...course(g).filter(t => topics.includes(t.id)).flatMap(skillIds), ...exams.flatMap(x => x.uses), ...target]);
  return { exams, ids: ids.filter(k => usable(g, k)) };
}
function recent(g: Graph, l: Learner) {
  const ids = unique(l.attempts().reverse().flatMap(a => a.skills)).filter(k => usable(g, k));
  return ids.sort((a, b) => Number(l.mastery(b).wins === 2) - Number(l.mastery(a).wins === 2));
}

// Prefer the lowest accessible gap that unlocks the most upcoming material.
function blockers(g: Graph, l: Learner, ids: string[]) {
  const score = new Map<string, number>();
  for (const [i, k] of ids.slice(0, 8).entries()) {
    for (const gap of l.gaps(k)) if (usable(g, gap)) score.set(gap, (score.get(gap) ?? 0) + (i ? 1 / i : 8));
  }
  return [...score.keys()].sort((a, b) => score.get(b)! - score.get(a)!);
}

export async function today(g: Graph): Promise<Day> {
  const date = localDay(Date.now()), saved = log.day();
  if (saved?.date === date) return saved;
  const l = await learner(g), { minutes = 25, target } = log.profile();
  const topics = course(g), ordered = unique(topics.flatMap(skillIds)).filter(k => usable(g, k));
  const wanted = target && (!target.date || target.date >= date)
    ? scope(g, [...target.topics, ...(target.paper ? [target.paper] : [])]).ids : [];
  const order = unique([...wanted, ...ordered, ...g.nodes.filter(n => !n.topic && usable(g, n.id)).map(n => n.id)]);
  const upcoming = order.filter(k => !demonstrated(l.state(k)));
  const lesson = upcoming[0] ?? order[0];
  const tasks: Task[] = [];
  if (lesson) {
    const topic = topics.find(t => t.skills.includes(lesson))?.id ?? g.byId.get(lesson)?.topic;
    const gaps = unique([...log.deferred().filter(k => usable(g, k)), ...blockers(g, l, upcoming),
      ...(topic ? l.gaps(topic).filter(k => usable(g, k)) : [])]).filter(k => k !== lesson);
    const repair = gaps[0], due = l.due().filter(k => usable(g, k) && k !== repair);
    const recentIds = recent(g, l);
    const mix = unique([lesson, ...recentIds, ...(repair ? [repair] : [])]).slice(0, 4);
    const limit = minutes >= 10 ? 4 : minutes >= 5 ? 3 : 2;
    if (repair) tasks.push(task("repair", [repair], Math.max(1, Math.round(minutes * 0.3)), { t: "blocked", skill: lesson, by: repair }));
    if (due.length && tasks.length < limit - 1) {
      const budget = Math.max(1, Math.min(Math.ceil(minutes * 0.25), due.length * 2));
      tasks.push(task("review", due.slice(0, budget * 3), budget, { t: "due" }));
    }
    const next = task("lesson", [lesson], 0, wanted.includes(lesson) ? { t: "goal" } : { t: "next", topic });
    next.topic = topic;
    tasks.push(next);
    if (tasks.length < limit && (tasks.length === 1 || minutes >= 10 || recentIds.length)) {
      tasks.push(task("mix", mix, Math.max(1, Math.round(minutes * 0.16)), { t: "mix" }));
    }
    next.minutes = Math.max(1, minutes - sum(tasks));
    for (const t of tasks) t.id = date + "/" + t.id;
  }
  const day = { date, minutes, tasks };
  log.setDay(day);
  return day;
}

function lessons(g: Graph, l: Learner, ids: string[], minutes: number) {
  const order = [...ids].sort((a, b) => +demonstrated(l.state(a)) - +demonstrated(l.state(b)));
  const next = order.slice(0, Math.max(1, Math.floor(minutes / 8)));
  const repair = blockers(g, l, next).find(k => !next.includes(k)), tasks: Task[] = [];
  if (repair) tasks.push(task("repair", [repair], Math.max(1, Math.round(minutes * 0.3)), { t: "blocked", skill: next[0], by: repair }));
  for (const [i, k] of next.entries()) tasks.push(task("lesson", [k], Math.ceil((minutes - sum(tasks)) / (next.length - i)), { t: "goal" }));
  return tasks;
}

// Chance of appearing (paper item weights), fixability (current belief, gap
// count and time), and the number of other tested skills this one unblocks.
function cram(g: Graph, l: Learner, target: string, minutes: number) {
  const { ids, exams } = scope(g, target.split(","));
  const all = unique([...ids, ...blockers(g, l, ids)]);
  const score = (k: string) => {
    const tested = exams.filter(x => x.uses.includes(k)).reduce((s, x) => s + Math.max(1, x.pts), 0);
    const chance = (tested + (ids.includes(k) ? 1 : 0.5)) / (1 + exams.reduce((s, x) => s + Math.max(1, x.pts), 0));
    const fixable = (0.25 + l.p(k)) * (demonstrated(l.state(k)) ? 0.1 : 1) / (1 + 6 * l.gaps(k).length / minutes);
    const unlocks = ids.filter(id => g.byId.get(id)?.req.includes(k) || l.gaps(id).includes(k)).length;
    return chance * fixable * (1 + unlocks);
  };
  const ranked = all.map(k => ({ k, score: score(k) })).sort((a, b) => b.score - a.score).map(x => x.k);
  if (!ranked.length) return [];
  const budget = minutes * 0.75, slots = Math.max(1, Math.ceil(budget / 5));
  const tasks = Array.from({ length: slots }, (_, i) => {
    const k = ranked[i % ranked.length];
    return task(ids.includes(k) ? "lesson" : "repair", [k], budget / slots, { t: "goal" });
  });
  return [...tasks, task("mix", ranked.filter(k => ids.includes(k)), minutes - budget, { t: "mix" })];
}

type Source = Pick<Skill, "id" | "qs"> & { uses?: string[] };
const uses = (x: Source) => x.uses ?? [x.id];
const source = (g: Graph, id: string) => g.byId.get(id) ?? g.exam.get(id) ?? g.combos.find(c => c.id === id);

// Greedy set cover. An exam or compound problem is only useful as a review
// when the other skills it asks for are already accessible.
function reviews(g: Graph, l: Learner, ids: string[], max: number) {
  const due = new Set(ids);
  const candidates = [...g.nodes.filter(n => ids.includes(n.id)), ...g.combos, ...g.exams].filter(x =>
    x.qs.some(q => q.n) && uses(x).every(k => due.has(k) || ready(l, k)));
  const cover = candidates.map(x => {
    const keys = new Set(uses(x));
    for (const k of uses(x)) for (const req of g.byId.get(k)?.req ?? []) keys.add(req);
    return { x, keys };
  });
  const picks: string[] = [];
  while (due.size && picks.length < max) {
    const best = cover.map(({ x, keys }) => ({ x, keys, n: [...keys].filter(k => due.has(k)).length }))
      .sort((a, b) => b.n - a.n || ids.indexOf(uses(a.x)[0]) - ids.indexOf(uses(b.x)[0]))[0];
    if (!best?.n) break;
    picks.push(best.x.id);
    for (const k of best.keys) due.delete(k);
  }
  return picks;
}

async function tasksFor(g: Graph, goal: Goal, l: Learner, minutes: number): Promise<Task[]> {
  switch (goal.t) {
    case "today": return (await today(g)).tasks.filter(t => !t.done);
    case "task": return (await today(g)).tasks.filter(t => t.id === goal.id);
    case "topic":
    case "paper": return lessons(g, l, scope(g, [goal.id]).ids, minutes);
    case "skill": return lessons(g, l, usable(g, goal.id) ? [goal.id] : [], minutes);
    case "test": return usable(g, goal.id) ? [task("lesson", [goal.id], minutes, { t: "goal" })] : [];
    case "cram": return cram(g, l, goal.id, minutes);
    case "fix": {
      const items = unique(goal.lost).filter(k => g.exam.get(k)?.qs.some(q => q.n > 0));
      return items.map(k => task("fix", [k], minutes / items.length, { t: "gap" }));
    }
    case "review": {
      const due = l.due().filter(k => usable(g, k));
      const fallback = recent(g, l);
      return due.length ? [task("review", due, minutes, { t: "due" })]
        : fallback.length ? [task("mix", fallback.slice(0, 6), minutes, { t: "mix" })]
        : (await today(g)).tasks.filter(t => t.kind === "lesson" || t.kind === "repair");
    }
    default: return []; // the player runs mock papers itself
  }
}

type Version = { q: string; v: number };
const key = ({ q, v }: Version) => q + "/" + v;
// Prefer unseen versions, alternate question types, and only start a new
// cycle after exhausting the pool. Include unfinished-session work on replay.
function pick(s: Session, qs: QMeta[], prefer?: string, reserved: Version[] = []): Version | undefined {
  const names = new Set(qs.map(q => q.id)), counts = new Map<string, number>();
  const previous = new Set<string>();
  let last: Version | undefined;
  function see(x: Version) {
    if (!names.has(x.q)) return;
    counts.set(key(x), (counts.get(key(x)) ?? 0) + 1);
    last = x;
  }
  for (const a of log.history()) if (names.has(a.q)) { see(a); previous.add(a.id); }
  for (const { a, attempt } of s.done) if (a.t !== "learn" && (!attempt || !previous.has(attempt))) see(a);
  reserved.forEach(see);
  let best: Version | undefined, min = Infinity;
  for (const q of qs) for (let v = 0; v < q.n; v++) {
    const x = { q: q.id, v };
    const score = (counts.get(key(x)) ?? 0) * 100 + (prefer && prefer !== q.id ? 8 : 0)
      + (s.run?.wins.some(k => k.startsWith(q.id + "/")) ? 4 : 0)
      + (q.id === last?.q ? 2 : 0) + (q.id === last?.q && v === last.v ? 1 : 0);
    if (score < min) { min = score; best = x; }
  }
  return best;
}

function supply(g: Graph, l: Learner, a: Activity): Activity {
  const skills = a.t === "problem" ? a.skills : [a.skill];
  const missing = unique(skills.flatMap(k => g.byId.get(k)?.req ?? [])).filter(k => !ready(l, k));
  return missing.length ? { ...a, supplied: missing } : a;
}
function problem(s: Session, x: Source, mode: Mode, why?: Why, reserved?: Version[], force?: Version): Activity | null {
  const v = force ?? pick(s, x.qs, undefined, reserved);
  if (!v) return null;
  const labelled = mode === "detour" || (mode === "practice" && (s.run?.wins.length ?? 0) < 2);
  return { t: "problem", ...v, skills: uses(x), mode, labelled, why };
}
async function guide(s: Session, x: Source, stage: number, why?: Why, force?: Version, failed?: string) {
  const candidates = x.qs.filter(q => q.steps && q.n);
  if (!force && !candidates.length) return null;
  let prefer: string | undefined;
  if ("les" in x && x.les) prefer = (await loadLesson(x.id).catch(() => undefined))?.ex;
  while (force || candidates.length) {
    const v = force ?? pick(s, candidates, prefer);
    if (!v) break;
    const item = (await loadQuestion(v.q).catch(() => undefined))?.v[v.v];
    const ask = (item?.st ?? []).flatMap((step, i) => step.a ? [i] : []);
    if (ask.length) {
      const target = failed ? ask.find(i => item?.st?.[i].k === failed) : undefined;
      const n = stage === 1 ? Math.min(2, Math.ceil(ask.length / 3)) : Math.ceil(0.8 * ask.length);
      const blanks = target === undefined ? ask.slice(-n) : [target];
      return { t: "guided", ...v, skill: uses(x)[0], blanks, why } satisfies Activity;
    }
    if (force) break;
    candidates.splice(candidates.findIndex(q => q.id === v.q), 1);
  }
  return null;
}
