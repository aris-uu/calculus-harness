import { assessLoad, C_WM } from "./load.ts";
import { pickGridSkills } from "../speed.ts";
import { isAtomic, loadLesson, loadQuestion, type Exam, type Graph, type Skill } from "../data.ts";
import type { QMeta } from "../engine.ts";
import * as log from "./log.ts";
import { demonstrated, fast, independent, learner, ready } from "./model.ts";
import type { Activity, Attempt, Day, Draft, Goal, Learner, Mode, Run, Session, Task, Why } from "./types.ts";

const minute = 60000;
const unique = <T>(xs: T[]) => [...new Set(xs)];
const usable = (g: Graph, k: string) => g.byId.get(k)?.qs.some(q => q.n > 0);
const localDay = (t: number) => {
  const d = new Date(t);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
};
function task(kind: Task["kind"], skills: string[], minutes: number, why: Why): Task {
  return { id: kind + "/" + skills[0], kind, skills, minutes, why, done: false };
}
function sum(tasks: Task[]) { return tasks.reduce((s, t) => s + t.minutes, 0); }
const hidden = (g: Graph, k: string) => !!log.profile().hide?.includes(g.byId.get(k)?.topic ?? "");
/** A speed strategy the first test never asks about: nothing says it is missing, so it does not come before the rest. */
const extra = (n: Skill) => n.auto?.probe === false;
/** Every skill, in the order to learn them. The graph alone decides: the more builds on a skill, the earlier it comes, so that what it needs is always before it. But a topic that was begun is finished first, as far as its foundations allow. */
function route(g: Graph, l: Learner, begun?: string) {
  const all = g.nodes.filter(n => !isAtomic(n) && usable(g, n.id) && !hidden(g, n.id));
  const here = all.filter(n => n.topic === begun && !l.gaps(n.id).some(k => doubted(l, k)));
  return unique([...here, ...all.slice().sort((a, b) => Number(extra(a)) - Number(extra(b)) || g.opens.get(b.id)! - g.opens.get(a.id)! || a.lv - b.lv)].map(n => n.id));
}
function scope(g: Graph, target: string[]) {
  const papers = g.quizzes.filter(p => target.includes(p.id));
  const topics = unique([...target, ...papers.flatMap(p => p.topics)]);
  const exams = g.exams.filter(x => papers.some(p => p.items.includes(x.id)) || (!papers.length && x.topics.some(t => topics.includes(t))));
  const ids = unique([...g.gates.filter(t => topics.includes(t.id) && !log.profile().hide?.includes(t.id)).flatMap(t => t.skills), ...exams.flatMap(x => x.uses), ...target]);
  return { exams, ids: ids.filter(k => usable(g, k)) };
}
function recent(g: Graph, l: Learner) {
  const ids = unique(l.attempts().reverse().filter(a => a.mode !== "warm").flatMap(a => a.skills)).filter(k => usable(g, k));
  return ids.sort((a, b) => Number(l.mastery(b).wins === 2) - Number(l.mastery(a).wins === 2));
}

/** Problems alone in one lesson, right or wrong. Mastery may take several days: what is not there yet is tried again on another one. */
export const ALONE = 3;
const alone = (l: Learner, k: string) => l.attempts(k).filter(a => (a.mode === "practice" || a.mode === "test") && a.skills.length === 1);
/** Its lesson was done, today or before, without getting there. resting: today, so it waits for another day. */
function open(l: Learner, k: string, now = Date.now()): "resting" | "again" | undefined {
  if (demonstrated(l.state(k))) return undefined;
  const xs = alone(l, k), morning = new Date(now).setHours(0, 0, 0, 0);
  return xs.length < 2 ? undefined : xs.filter(a => a.t >= morning).length >= 2 ? "resting" : "again";
}

// Without the first test or an answer nothing is known about a foundation, and nothing is held against it.
const doubted = (l: Learner, k: string) => !ready(l, k) && (!!log.probe()?.events.length || l.attempts(k).length > 0);
// Prefer the lowest accessible gap that unlocks the most upcoming material.
function blockers(g: Graph, l: Learner, ids: string[]) {
  const score = new Map<string, number>();
  for (const [i, k] of ids.slice(0, 8).entries()) {
    for (const gap of l.gaps(k)) if (usable(g, gap) && doubted(l, gap)) score.set(gap, (score.get(gap) ?? 0) + (i ? 1 / i : 8));
  }
  return [...score.keys()].sort((a, b) => score.get(b)! - score.get(a)!);
}

export async function today(g: Graph): Promise<Day> {
  const date = localDay(Date.now()), saved = log.day();
  const probe = log.probe();
  // answers from earlier days can still arrive, on a new device: then reviews are due that the plan does not know
  const morning = new Date().setHours(0, 0, 0, 0), earlier = log.history().filter(a => a.t < morning).length;
  const from = JSON.stringify([log.profile().target ?? null, log.profile().minutes ?? 0, earlier, probe?.done ? [probe.started, probe.events.length, probe.paced ?? 0] : false]);
  if (saved?.date === date && (saved.from === from || saved.tasks.some(t => t.done))) return saved;
  const day = { ...compose(g, await learner(g)), from };
  log.setDay(day);
  return day;
}
/** What the plan would be tomorrow, as things stand. */
export async function tomorrow(g: Graph): Promise<Day> {
  const d = new Date(); d.setDate(d.getDate() + 1);
  return compose(g, await learner(g, +d), +d);
}

const WARM = { skills: 3, each: 4 }; // questions per skill
/** The basic skills a lesson leans on that go right but not quickly yet: those in its own steps, then those it builds on. */
function slowly(g: Graph, l: Learner, lesson: string, now: number) {
  const n = g.byId.get(lesson)!, near = n.req.flatMap(k => [k, ...(g.byId.get(k)?.drill ?? []), ...g.byId.get(k)!.req]);
  const today = localDay(now), late = l.attempts().filter(a => a.pace).slice(-6).flatMap(a => a.pace!.map(([k]) => k));
  const ids = unique([...late.filter(k => l.fluency(k)?.slow), ...(n.drill ?? []), ...near]).filter(k => {
    const f = l.fluency(k);
    return k !== lesson && f?.state === "can" && !hidden(g, k) && !log.deferred().includes(k) && !l.attempts(k).some(a => a.mode === "warm" && localDay(a.t) === today);
  });
  const load = assessLoad(g, l, lesson);
  if (load.overloaded) return load.heavy.filter(x => g.byId.get(x.id)?.auto && ids.includes(x.id)).slice(0, 2).map(x => x.id);
  // slow ones first; what was never timed comes along to be timed
  const rank = (k: string) => { const f = l.fluency(k)!; return f.slow ? 0 : 1; };
  return ids.sort((a, b) => rank(a) - rank(b)).slice(0, WARM.skills);
}

function compose(g: Graph, l: Learner, now = Date.now()): Day {
  const date = localDay(now);
  const { minutes = 25, target } = log.profile();
  const wanted = target && (!target.date || target.date >= date)
    ? scope(g, [...target.topics, ...(target.paper ? [target.paper] : [])]).ids : [];
  // what is probably there already, by the first test or because nearly everyone has it, comes after what is still to be learnt
  const later = (ids: string[]) => [...ids.filter(k => !ready(l, k)), ...ids.filter(k => ready(l, k))];
  const order = unique([...later(wanted), ...later(route(g, l, log.day()?.tasks.find(t => t.kind === "lesson")?.topic))]);
  const upcoming = order.filter(k => !demonstrated(l.state(k)));
  // an unfinished skill comes back next to something new, never instead of it; the one that has waited longest first
  const rests = (k: string) => open(l, k, now) === "resting", tried = new Map(upcoming.filter(k => open(l, k, now) === "again").map(k => [k, alone(l, k).at(-1)!.t]));
  const again = [...tried.keys()].sort((a, b) => tried.get(a)! - tried.get(b)!)[0] as string | undefined;
  const lesson = upcoming.find(k => !rests(k) && !tried.has(k)) ?? again ?? upcoming[0] ?? order[0];
  const tasks: Task[] = [];
  if (lesson) {
    const { topic } = g.byId.get(lesson)!;
    const under = again ? blockers(g, l, [again]) : [];
    const gaps = unique([...log.deferred().filter(k => usable(g, k) && !demonstrated(l.state(k))), ...under, ...(again ? [again] : []), ...blockers(g, l, upcoming),
      ...l.gaps(topic).filter(k => usable(g, k) && doubted(l, k))]).filter(k => k !== lesson && !rests(k));
    const repair = gaps[0], due = l.due().filter(k => usable(g, k) && k !== repair);
    const recentIds = recent(g, l);
    // what is due comes as a review already
    const mix = unique([lesson, ...recentIds.filter(k => !due.includes(k)), ...(repair ? [repair] : [])]).slice(0, 4);
    const slow = minutes >= 10 ? slowly(g, l, lesson, now) : [];
    const limit = (slow.length ? 1 : 0) + (minutes >= 10 ? 4 : minutes >= 5 ? 3 : 2);
    if (repair) tasks.push(task("repair", [repair], Math.max(1, Math.round(minutes * 0.3)), repair === again ? { t: "again" } : { t: "blocked", skill: repair, by: under.includes(repair) ? again! : [lesson, ...upcoming].find(k => l.gaps(k).includes(repair)) ?? lesson }));
    const next = task("lesson", [lesson], 0, wanted.includes(lesson) ? { t: "goal" } : { t: "next", topic });
    next.topic = topic;
    if (slow.length) tasks.push(task("warm", slow, slow.length, { t: "warm", by: lesson })); // right before the lesson that uses it
    tasks.push(next);
    // behind what is new, but its problems come in between: see between()
    if (due.length && tasks.length < limit) {
      const rest = minutes * 0.54 - sum(tasks); // what is new keeps at least 30%, the mix takes 16%
      const budget = Math.max(1, Math.min(Math.ceil(minutes * 0.25), due.length * 2, Math.round(rest)));
      tasks.push(task("review", due.slice(0, budget * 3), budget, { t: "due" }));
    }
    if (tasks.length < limit && (tasks.length === (slow.length ? 2 : 1) || minutes >= 10 || recentIds.length)) {
      tasks.push(task("mix", mix, Math.max(1, Math.round(minutes * 0.16)), { t: "mix" }));
    }
    next.minutes = Math.max(1, minutes - sum(tasks));
    for (const t of tasks) t.id = date + "/" + t.id;
  }
  return { date, minutes, tasks };
}

function lessons(g: Graph, l: Learner, ids: string[], minutes: number) {
  const rank = (k: string) => demonstrated(l.state(k)) ? 3 : open(l, k) === "resting" ? 2 : l.status(k) === "placed" ? 1 : 0;
  const order = [...ids].sort((a, b) => rank(a) - rank(b));
  const next = order.slice(0, Math.max(1, Math.floor(minutes / 8)));
  const repair = blockers(g, l, next).find(k => !next.includes(k) && open(l, k) !== "resting"), tasks: Task[] = [];
  if (repair) tasks.push(task("repair", [repair], Math.max(1, Math.round(minutes * 0.3)), { t: "blocked", skill: repair, by: next[0] }));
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

type Source = Pick<Skill, "id" | "qs"> & Partial<Pick<Skill, "auto" | "kind">> & { uses?: string[] };
const uses = (x: Source) => x.uses ?? [x.id];
const source = (g: Graph, id: string) => g.byId.get(id) ?? g.exam.get(id) ?? g.combos.find(c => c.id === id);

// Greedy set cover. An exam or compound problem is only useful as a review
// when the other skills it asks for are already accessible.
function reviews(g: Graph, l: Learner, ids: string[], max: number, not?: string) {
  const due = new Set(ids);
  const candidates = [...g.nodes.filter(n => ids.includes(n.id)), ...g.combos, ...g.exams].filter(x =>
    x.qs.some(q => q.n) && !uses(x).includes(not!) && uses(x).every(k => due.has(k) || ready(l, k)));
  // only what a problem is about: skills it merely rests on get partial credit, which does not settle a review
  const cover = candidates.map(x => ({ x, keys: uses(x) }));
  const picks: string[] = [];
  while (due.size && picks.length < max) {
    const best = cover.map(({ x, keys }) => ({ x, keys, n: keys.filter(k => due.has(k)).length }))
      .sort((a, b) => b.n - a.n || ids.indexOf(uses(a.x)[0]) - ids.indexOf(uses(b.x)[0]))[0];
    if (!best?.n) break;
    picks.push(best.x.id);
    for (const k of best.keys) due.delete(k);
  }
  return picks;
}

async function tasksFor(g: Graph, goal: Goal, l: Learner, minutes: number): Promise<Task[]> {
  switch (goal.t) {
    case "today": {
      const { tasks } = await today(g), left = tasks.filter(t => !t.done);
      return left.length ? left : compose(g, l).tasks; // all done, and wants more
    }
    case "task": {
      const { tasks } = await today(g), t = tasks.find(t => t.id === goal.id);
      // a warm-up is for the lesson, so the lesson follows
      return t ? [t, ...(t.kind === "warm" ? tasks.filter(y => y.kind === "lesson" && !y.done) : [])] : [];
    }
    case "warm": {
      const ids = g.children.get(goal.id)?.length ? pickGridSkills(g, l, goal.id, 4) : [goal.id];
      const skills = ids.filter(k => usable(g, k) && g.byId.get(k)?.auto?.q.length);
      return skills.length ? [task("warm", skills, 1, { t: "goal" })] : [];
    }
    case "topic":
    case "paper": return lessons(g, l, scope(g, [goal.id]).ids, minutes);
    case "skill": return lessons(g, l, usable(g, goal.id) ? [goal.id] : [], minutes);
    case "test": {
      const ids = scope(g, [goal.id]).ids.filter(k => goal.id === k || !demonstrated(l.state(k)));
      return ids.map(k => task("lesson", [k], minutes / ids.length, { t: "goal" }));
    }
    case "cram": return cram(g, l, goal.id, minutes);
    case "fix": {
      const items = unique(goal.lost).filter(k => g.exam.get(k)?.qs.some(q => q.n > 0));
      return items.map(k => task("fix", [k], minutes / items.length, { t: "gap" }));
    }
    case "review": {
      const due = l.due().filter(k => usable(g, k));
      const fallback = recent(g, l);
      // the session takes what is due from the model; a saved session holds at most 64 skills
      return due.length ? [task("review", due.slice(0, 60), Math.ceil(reviews(g, l, due, due.length).length * 1.6), { t: "due" })]
        : fallback.length ? [task("mix", fallback.slice(0, 6), minutes, { t: "mix" })]
        : (await today(g)).tasks.filter(t => t.kind === "lesson" || t.kind === "repair");
    }
    default: return []; // the player runs mock papers itself
  }
}

type Version = { q: string; v: number };
const key = ({ q, v }: Version) => q + "/" + v;
function earlyLoad(g: Graph, l: Learner, id: string, qs: QMeta[]) {
  if (!qs.some(q => q.u?.length)) return;
  const loads = qs.map(q => assessLoad(g, l, id, q.id));
  if (assessLoad(g, l, id).total < C_WM - 0.5 && loads.every(x => x.total < C_WM - 0.5 && !x.blocked.length)) return;
  // Prefer lighter work within the unseen pool. Still cycle through every template.
  return new Map(qs.map((q, i) => [q.id, Math.min(40, loads[i].total * 5) + (loads[i].blocked.length ? 45 : 0)]));
}

// Prefer unseen versions, alternate question types, and only start a new
// cycle after exhausting the pool. Include unfinished-session work on replay.
function pick(s: Session, qs: QMeta[], load?: Map<string, number>, prefer?: string, reserved: Version[] = []): Version | undefined {
  const names = new Set(qs.map(q => q.id)), counts = new Map<string, number>();
  const previous = new Set<string>();
  let last: Version | undefined;
  function see(x: Version) {
    if (!names.has(x.q)) return;
    counts.set(key(x), (counts.get(key(x)) ?? 0) + 1);
    last = x;
  }
  for (const a of log.history()) if (names.has(a.q)) { see(a); previous.add(a.id); }
  for (const { a, attempt } of s.done) if ("q" in a && (!attempt || !previous.has(attempt))) see(a);
  reserved.forEach(see);
  let best: Version | undefined, min = Infinity;
  for (const q of qs) for (let v = 0; v < q.n; v++) {
    const x = { q: q.id, v };
    const score = (counts.get(key(x)) ?? 0) * 100 + (load?.get(q.id) ?? 0) + (prefer && prefer !== q.id ? 8 : 0)
      + (s.run?.wins.some(k => k.startsWith(q.id + "/")) ? 4 : 0)
      + (q.id === last?.q ? 2 : 0) + (q.id === last?.q && v === last.v ? 1 : 0);
    if (score < min) { min = score; best = x; }
  }
  return best;
}

const isRepair = (t: Task) => t.kind === "repair";
const missing = (g: Graph, l: Learner, skills: string[]) => unique(skills.flatMap(k => g.byId.get(k)?.req ?? [])).filter(k => doubted(l, k));
function supply(g: Graph, l: Learner, skills: string[], guided?: string) {
  const supplied = missing(g, l, skills);
  if (guided) {
    const load = assessLoad(g, l, skills[0], guided);
    if (load.overloaded) for (const { id, cost } of load.heavy) {
      if (cost >= 1.1 && l.fluency(id)?.slow && !supplied.includes(id)) supplied.push(id);
    }
  }
  return supplied.length ? { supplied } : {};
}
const lessonOf = (x: Source) => "les" in x && x.les ? loadLesson(x.id).catch(() => undefined) : undefined;
async function problem(g: Graph, l: Learner, s: Session, x: Source, mode: Mode, why?: Why, reserved: Version[] = [], force?: Version): Promise<Activity | null> {
  const ex = (await lessonOf(x))?.ex; // its first version is the example of the lesson
  const load = mode === "practice" && !s.run?.wins.length && !l.mastery(x.id).wins ? earlyLoad(g, l, x.id, x.qs) : undefined;
  const v = force ?? pick(s, x.qs, load, undefined, ex ? [{ q: ex, v: 0 }, ...reserved] : reserved);
  if (!v) return null;
  const m = l.mastery(x.id);
  const labelled = mode === "detour" || (mode === "practice" && Math.max(s.run?.wins.length ?? 0, m.wins) < m.need - 1);
  return { t: "problem", ...v, skills: uses(x), mode, labelled, why, ...supply(g, l, uses(x)) };
}
/** A worked problem with steps left blank: a few late ones first (stage 1), then most. A skill for automaticity is short, so all of it is asked, from the first step on;
 *  the second time without the steps to be done in the head by then, if it has any (null when it has none). */
async function guide(g: Graph, l: Learner, s: Session, x: Source, stage: number, why?: Why): Promise<Activity | null> {
  const ex = (await lessonOf(x))?.ex, own = uses(x)[0];
  for (let qs = x.qs.filter(q => q.steps && q.n); qs.length;) {
    const v = pick(s, qs, stage === 1 ? earlyLoad(g, l, own, qs) : undefined, ex, ex ? [{ q: ex, v: 0 }] : [])!;
    const gone = supply(g, l, uses(x), stage === 1 ? v.q : undefined).supplied ?? [];
    const st = (await loadQuestion(v.q).catch(() => undefined))?.v[v.v]?.st ?? [];
    const all = st.flatMap((step, i) => step.a || step.ba ? [i] : []), drop = st.flatMap((step, i) => step.m ? [i] : []), trick = !!x.auto?.trick, ask = all.filter(i => !gone.includes(st[i].k ?? ""));
    if (trick && stage > 1) {
      if (drop.length && drop.length < all.length) return { t: "guided", ...v, skill: own, blanks: ask.filter(i => !drop.includes(i)), drop, why, ...(gone.length ? { supplied: gone } : {}) };
    } else if (ask.length) {
      const n = x.kind === "skill" && stage === 1 ? ask.length : stage === 1 ? Math.min(2, Math.ceil(ask.length / 3)) : Math.ceil(0.8 * ask.length);
      return { t: "guided", ...v, skill: own, blanks: ask.slice(-n), why, ...(gone.length ? { supplied: gone } : {}) };
    }
    qs = qs.filter(q => q.id !== v.q);
  }
  return null;
}

// ---- a warm-up ----

/** The questions of a warm-up so far, as skill and whether it was right. */
function warmed(all: readonly Attempt[], s: Session) {
  const by = new Map(all.filter(a => a.ctx === s.id && a.mode === "warm").map(a => [a.id, a]));
  return s.done.slice(s.taskStart ?? 0).flatMap(({ a, attempt }) => a.t === "problem" && a.mode === "warm" ? [{ k: a.skills[0], ok: by.get(attempt!)?.first === "right" }] : []);
}
/** What comes next: the skills in turn. One that was missed returns after two others; missed twice, it leaves. */
export function turn(skills: string[], done: { k: string; ok: boolean }[], each: number): { next?: string; left: number } {
  const rows = skills.map((k, i) => {
    const mine = done.filter(x => x.k === k), missed = mine.filter(x => !x.ok).length, back = done.findLastIndex(x => x.k === k);
    const due = mine.length > 0 && !mine.at(-1)!.ok; // still owed another try
    return { k, i, due, wait: due ? back + 3 : done.at(-1)?.k === k ? done.length + 1 : 0, left: missed > 1 ? 0 : Math.max(each - mine.length, due ? 1 : 0), n: mine.length };
  }).filter(x => x.left > 0);
  const free = rows.filter(x => x.wait <= done.length), from = free.length ? free : rows;
  const next = from.sort((a, b) => Number(b.due) - Number(a.due) || (free.length ? 0 : a.wait - b.wait) || a.n - b.n || a.i - b.i)[0];
  return { next: next?.k, left: rows.reduce((n, x) => n + x.left, 0) };
}

const each = (t: Task) => WARM.each + (t.skills.length > 1 ? 0 : 1);
/** How much of a warm-up is done, 0 to 1. */
export function warmth(s: Session) {
  const t = s.queue?.[0], done = warmed(log.history(), s);
  return t?.kind === "warm" ? done.length / (done.length + turn(t.skills, done, each(t)).left) : 1;
}

// ---- a task under way ----

function begin(l: Learner, t: Task, test = false, again = false): Run {
  const known = !again && demonstrated(l.state(t.skills[0])), skip = !again && (known || l.mastery(t.skills[0]).wins > 0); // seen the lesson on another day
  return { wins: [], fast: 0, misses: 0, count: 0, guided: 0, need: skip ? 0 : isRepair(t) || alone(l, t.skills[0]).length > 1 ? 1 : 2, learnt: skip, known, test };
}
/** Counts what was just done. */
function tally(g: Graph, l: Learner, r: Run, t: Task, now: Activity, x?: Attempt) {
  if (t.kind === "warm") {
    if (x && x.first !== "right" && l.attempts(x.skills[0]).filter(a => a.ctx === x.ctx && a.mode === "warm" && a.first !== "right").length > 1) log.defer(x.skills[0]);
    return;
  }
  const failed = x?.failed?.at(-1) ?? x?.tag;
  if (now.t === "learn") r.learnt = true;
  if (now.t === "guided") r.guided++;
  if (t.kind === "fix") {
    if (r.stage === "retry" && x?.first === "right") r.stage = "end";
    else if (r.stage === "retry" || r.stage === "step") {
      r.repair = failed;
      r.guided = 0; r.learnt = false;
      r.stage = failed && usable(g, failed) ? "repair" : r.stage === "retry" ? "step" : "fresh";
    } else if (r.stage === "fresh") r.stage = "end";
  }
  if (now.t !== "problem" || !x) return;
  r.count++;
  if (independent(x)) {
    r.wins = unique([...r.wins, key(now)]); r.misses = 0;
    if (fast(g, x)) r.fast++;
    return;
  }
  r.misses++; r.repair = failed;
  if (x.first !== "right") { r.wins = []; r.fast = 0; }
  // twice in a row: the lesson stops there for today; someone who tested out gets it after all
  if (r.misses > 1 && r.test) Object.assign(r, { test: false, learnt: false, count: 0, need: 2, misses: 0 });
}
/** Everything that is due, without a time limit. What is still due after its problem (skipped, or solved with too much help) is asked once more at the end, by itself; after that it waits for another day. A miss takes a skill out: it has to be learnt again, by the plan. */
function backlog(g: Graph, l: Learner, s: Session) {
  const asked = new Map<string, number>();
  for (const { a } of s.done) if (a.t === "problem" && a.mode === "review") for (const k of a.skills) asked.set(k, (asked.get(k) ?? 0) + 1);
  const due = l.due().filter(k => usable(g, k)), first = due.filter(k => !asked.has(k));
  return reviews(g, l, first, 1)[0] ?? due.find(k => asked.get(k) === 1);
}
/** The next problem of a review task, wherever in the session it comes; null when nothing is due any more or its time is up. not: a skill still being taught. */
function dueNow(g: Graph, l: Learner, s: Session, t: Task, not?: string) {
  if (s.goal.t === "review") return backlog(g, l, s);
  const asked = s.done.filter(({ a }) => a.t === "problem" && a.mode === "review"), ids = new Set(asked.map(x => x.attempt));
  const seen = new Set(asked.flatMap(({ a }) => a.t === "problem" ? a.skills : []));
  if (l.attempts().reduce((ms, a) => ids.has(a.id) ? ms + a.ms : ms, 0) >= t.minutes * minute) return undefined;
  return reviews(g, l, t.skills.filter(k => l.state(k) === "refresh" && !seen.has(k)), 1, not)[0];
}
/** Reviews of the day come between new work: one before each new skill, then one after every problem solved alone. Never during the explanation and the fill-ins, and never after a miss. */
async function between(g: Graph, l: Learner, s: Session, now: Activity): Promise<Activity | null> {
  const [t, ...rest] = s.queue!, r = s.run!, last = s.done.at(-1)?.a, due = rest.find(y => y.kind === "review");
  if (!due || (t.kind !== "lesson" && !isRepair(t))) return null;
  const opening = s.done.length === (s.taskStart ?? 0);
  const won = now.t === "problem" && last?.t === "problem" && (last.mode === "practice" || last.mode === "test") && r.wins.length > 0 && !r.misses;
  if (!opening && !won) return null;
  const next = dueNow(g, l, s, due, t.skills[0]);
  return next ? problem(g, l, s, source(g, next)!, "review", due.why) : null;
}
/** The next activity of the running task; null when it is done. */
async function step(g: Graph, l: Learner, s: Session): Promise<Activity | null> {
  const t = s.queue![0], r = s.run!, [k] = t.skills, x = g.byId.get(k), { why } = t;
  const seen = new Set(s.done.slice(s.taskStart ?? 0).flatMap(({ a }) => a.t === "problem" ? a.skills : []));
  const late = s.ms - (s.taskMs ?? 0) >= t.minutes * minute, cram = s.goal.t === "cram";
  switch (t.kind) {
    case "warm": {
      const { next } = turn(t.skills, warmed(l.attempts(), s), each(t)), y = next && g.byId.get(next);
      if (y) return problem(g, l, s, { id: y.id, qs: y.qs.filter(q => y.auto!.q.includes(q.id)) }, "warm", why);
      if (r.stage === "end") return null;
      r.stage = "end";
      finish(l, t); // also when the student stops at the result
      return { t: "warmed", skills: t.skills, why };
    }
    case "review": {
      const next = dueNow(g, l, s, t);
      return next ? problem(g, l, s, source(g, next)!, "review", why) : null;
    }
    case "mix": {
      const all = t.skills.filter(k => l.state(k) !== "new" || ready(l, k));
      let left = all.filter(k => !seen.has(k));
      if (cram && !late && !left.length && all.length && r.count < 12) left = [all[r.count % all.length]];
      const next = cram && late ? undefined : reviews(g, l, left, 1)[0];
      return next ? problem(g, l, s, source(g, next)!, "check", why) : null;
    }
    case "fix": {
      const exam = g.exam.get(k)!;
      if ((r.stage ??= "retry") === "retry") {
        const lost = l.attempts().findLast(a => a.q.split(".")[0] === k && a.first !== "right");
        return problem(g, l, s, exam, "fix", why, [], lost && { q: lost.q, v: lost.v });
      }
      if (r.stage === "step") { const a = await guide(g, l, s, exam, 2, why); if (a) return a; }
      if (r.stage === "repair") {
        const y = g.byId.get(r.repair!)!;
        if (!r.learnt && y.les) return { t: "learn", skill: y.id, why };
        const a = r.guided ? null : await guide(g, l, s, y, 1, why);
        if (a) return a;
      }
      if (r.stage === "end") return null;
      r.stage = "fresh";
      return problem(g, l, s, exam, "fix", why);
    }
    default: {
      if (!x || !usable(g, k)) return null;
      if (r.count >= ALONE || r.misses > 1 || (cram && late) || (!r.known && r.count && demonstrated(l.state(k)) && !(s.goal.t === "skill" && s.goal.again))) return null;
      if (r.test) return problem(g, l, s, x, "test", why);
      // two quick successes: the last one comes unlabelled in the mix
      if (r.wins.length === 2 && r.fast >= 2 && s.queue!.some(y => y.kind === "mix" && y.skills.includes(k))) return null;
      if (!r.learnt && x.les) return { t: "learn", skill: k, why };
      if (r.guided < r.need) {
        const a = await guide(g, l, s, x, r.guided + 1, why);
        if (a) return a;
        r.guided = r.need;
      }
      return problem(g, l, s, x, "practice", why);
    }
  }
}
/** Ticks the task off, and any other lesson or review of the day that was done on the way. */
function finish(l: Learner, t: Task) {
  if (isRepair(t)) log.defer(t.skills[0], true);
  const d = log.day(), ends = (y: Task) => !y.done && (y.id === t.id || (y.kind === "lesson" || isRepair(y)) && y.skills[0] === t.skills[0] && demonstrated(l.state(y.skills[0])) || y.kind === "review" && y.skills.every(k => l.state(k) !== "refresh"));
  if (d?.tasks.some(ends)) log.setDay({ ...d, tasks: d.tasks.map(y => ends(y) ? { ...y, done: true } : y) });
}
const tested = (l: Learner, s: Session, t: Task) => s.goal.t === "test" || (s.goal.t !== "skill" && t.kind === "lesson" && l.status(t.skills[0]) === "placed");
const COST = { learn: 2.5, guided: 2, problem: 1.6, warm: 0.25 }; // minutes
/** Minutes still ahead if everything goes well from here: what the bar of the session is made of. */
function ahead(g: Graph, l: Learner, s: Session): number {
  return sum((s.queue ?? []).map((t, i) => {
    const r = i ? begin(l, t, tested(l, s, t)) : s.run!, [k] = t.skills, x = g.byId.get(k);
    const spent = i ? 0 : (s.ms - (s.taskMs ?? 0)) / minute, seen = new Set(i ? [] : s.done.slice(s.taskStart ?? 0).flatMap(({ a }) => a.t === "problem" ? a.skills : []));
    const minutes = () => {
      if (s.goal.t === "cram") return Math.max(0.5, t.minutes - spent);
      if (t.kind === "warm") return COST.warm * (turn(t.skills, i ? [] : warmed(l.attempts(), s), each(t)).left + (r.stage === "end" ? 0 : 1));
      if (t.kind === "review") {
        const asked = new Set(s.done.flatMap(({ a }) => a.t === "problem" && a.mode === "review" ? a.skills : []));
        const due = (s.goal.t === "review" ? l.due().filter(k => usable(g, k)) : t.skills.filter(k => l.state(k) === "refresh")).filter(k => !asked.has(k));
        const n = reviews(g, l, due, due.length).length;
        return COST.problem * (s.goal.t === "review" ? Math.max(1, n) : Math.min(n, Math.ceil(t.minutes / COST.problem)));
      }
      if (t.kind === "mix") { const left = t.skills.filter(k => !seen.has(k) && (l.state(k) !== "new" || ready(l, k))); return COST.problem * reviews(g, l, left, left.length).length; }
      if (t.kind === "fix") return COST.problem + (r.stage === "step" ? COST.guided : r.stage === "repair" ? (r.learnt ? 0 : COST.learn) + (r.guided ? 0 : COST.guided) : 0);
      if (!x || !usable(g, k)) return 0;
      const m = l.mastery(k);
      const wins = r.known || r.test ? r.wins.length : Math.max(r.wins.length, m.wins);
      const own = COST.problem * Math.max(1, Math.min(m.need - wins, ALONE - r.count));
      return r.test ? own : own + (r.learnt || !x.les ? 0 : COST.learn) + COST.guided * Math.max(0, r.need - r.guided);
    };
    return { ...t, minutes: minutes() };
  }));
}
/** The bar moves by the share of the rest that was done just now: it never goes back, waits after a miss, and is full only at the end. */
function measure(g: Graph, l: Learner, s: Session): Session {
  const left = ahead(g, l, s), bar = s.bar ?? 0;
  return { ...s, left, bar: s.left ? Math.min(1, bar + (1 - bar) * Math.max(0, s.left - left) / s.left) : bar };
}
/** Goes on to the next activity, over as many finished tasks as it takes. */
async function onward(g: Graph, l: Learner, s: Session): Promise<Session> {
  s.draft = undefined;
  while (s.queue?.length) {
    s.run ??= begin(l, s.queue[0], tested(l, s, s.queue[0]), s.goal.t === "skill" && !!s.goal.again);
    // reviews that all came in between are done, also when the session stops here
    for (const t of s.queue.slice(1)) if (t.kind === "review" && !dueNow(g, l, s, t)) { finish(l, t); s.queue = s.queue.filter(y => y !== t); }
    const now = await step(g, l, s);
    if (now) return measure(g, l, { ...s, now: await between(g, l, s, now) ?? now });
    finish(l, s.queue[0]);
    s = { ...s, queue: s.queue.slice(1), run: undefined, taskStart: s.done.length, taskMs: s.ms };
  }
  return { ...s, now: null, ended: true };
}

// ---- what the player calls ----

const copy = (s: Session): Session => structuredClone(s);
const answered = (d: Draft | null) => !!d && (d.value !== undefined || d.part !== undefined || d.lines.some((l) => l.x));
/** How many problems of a mock have something written. */
export const written = (s: Session) => s.mock?.drafts.filter(answered).length ?? 0;
/** Mocks with answers that were not handed in: the running one and those put on hold. */
export const mocks = (s: Session | null = log.session()): Session[] => {
  if (!s) return [];
  const { paused = [], ...own } = s;
  return [...(own.mock && !own.ended && written(own) ? [own] : []), ...paused];
};
export async function startSession(g: Graph, goal: Goal): Promise<Session> {
  const l = await learner(g), old = log.session();
  // "I can do this" on a lesson: only that task changes, the rest of the session stays
  if (goal.t === "test" && old?.now?.t === "learn" && old.now.skill === goal.id && old.run && !old.open.length && !old.ended) {
    const s = copy(old);
    return onward(g, l, { ...s, run: { ...begin(l, s.queue![0], true), known: false } });
  }
  const wish = goal.t === "cram" ? goal.minutes : goal.t === "test" ? 5 : goal.t === "fix" ? 8 * goal.lost.length : goal.t === "topic" || goal.t === "paper" ? log.profile().minutes ?? 25 : 10;
  // an unfinished mock is put on hold, and picked up again when its paper is chosen
  const kept = copy({ paused: mocks(old) } as Session).paused!, mine = goal.t === "mock" ? kept.find((m) => m.goal.t === "mock" && m.goal.id === goal.id) : undefined, rest = kept.filter((m) => m !== mine), hold = rest.length ? { paused: rest } : {};
  if (mine) return { ...mine, ...hold };
  const base: Session = { ...hold, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), goal, minutes: wish, started: Date.now(), ms: 0, done: [], now: null, open: [] };
  if (goal.t === "mock") return base; // the player lays out the paper
  const queue = await tasksFor(g, goal, l, wish);
  const s = await onward(g, l, { ...base, queue, minutes: Math.max(1, Math.round(sum(queue))), taskStart: 0, taskMs: 0 });
  // a task of the day may have been done on the way, by other practice: then it is ticked off
  if (!s.now && !(queue.length && (goal.t === "task" || goal.t === "today"))) throw new Error("nothing to practise");
  return s;
}
/** After the current activity, with its attempt if it had one. */
export async function advance(g: Graph, from: Session, x?: Attempt): Promise<Session> {
  const s = copy(from), now = s.now, l = await learner(g);
  if (!now) return s;
  s.done.push({ a: now, ...(x ? { attempt: x.id } : {}) });
  s.ms += x?.ms ?? s.draft?.ms ?? 0;
  const o = s.open.at(-1);
  const inserted = now.t === "problem" && now.mode === "review" && s.queue?.[0]?.kind !== "review"; // no part of the lesson it came in
  if (!o) { if (s.run && s.queue?.length && !inserted) tally(g, l, s.run, s.queue[0], now, x); return onward(g, l, s); }
  // a detour: two short problems, one more for each miss, never more than four
  if (now.t === "problem") {
    o.n = (o.n ?? 0) + 1;
    if (x && !independent(x) && o.n + o.left.length < 4) {
      const more = await problem(g, l, s, g.byId.get(o.skill)!, "detour", undefined, o.left.flatMap(a => "q" in a ? [a] : []));
      if (more) o.left.push(more);
    }
  }
  const next = o.left.shift();
  if (next) return { ...s, now: next, draft: undefined };
  if (x && !independent(x)) log.defer(o.skill);
  return leave(s);
}
const leave = (s: Session): Session => { const o = s.open.at(-1)!; return { ...s, open: s.open.slice(0, -1), now: o.a, draft: o.draft }; };
/** Leaves the current problem for a lower skill. Two deep already: unchanged, and the skill waits for another day. */
export async function detour(g: Graph, from: Session, skill: string, draft: Draft): Promise<Session> {
  const x = g.byId.get(skill), a = from.now;
  if (!a || !x || !usable(g, skill) || from.open.length >= 2 || from.open.some(o => o.skill === skill)) { if (x) log.defer(skill); return from; }
  const s = copy(from), l = await learner(g), left: Activity[] = [];
  const first = x.les ? { t: "learn", skill } as Activity : await guide(g, l, s, x, 1);
  if (first) left.push(first);
  for (let i = 0; i < 2; i++) {
    const p = await problem(g, l, s, x, "detour", undefined, left.flatMap(a => "q" in a ? [a] : []));
    if (p) left.push(p);
  }
  return { ...s, open: [...s.open, { a, draft: structuredClone(draft), skill, left: left.slice(1), n: 0 }], now: left[0], draft: undefined };
}
/** Back to the unfinished line before the detour is over. */
export function back(_: Graph, s: Session): Session {
  if (!s.open.length) return s;
  log.defer(s.open.at(-1)!.skill);
  return leave(copy(s));
}
