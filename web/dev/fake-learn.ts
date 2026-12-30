// Dev only: students in different situations, for designing the screens. ?fake=<name>, see CASES.
import { isInput, loadQuestions, type Graph, type Question } from "../src/data.ts";
import type { Attempt, Day, Fluency, Learner, Mode, Profile, Session, SkillState, Task } from "../src/learn/types.ts";
import { iso, midnight, monday, able, type Learning } from "../src/learning.ts";

interface Case { reach: number; base: number; profile: Profile; days: number[]; tasks?: "none" | "some" | "all" | "many"; open?: Session["goal"]; due?: number; before?: string }
const on = (d: number) => iso(new Date(midnight().getTime() + d * 864e5));
/** reach: calculus skills done so far (share). base: skills before calculus held. days: days ago with practice. */
const CASES: Record<string, Case> = {
  first: { reach: 0, base: 0, profile: {}, days: [], tasks: "none" },
  empty: { reach: 0, base: 0, profile: { seen: true, week: 3 }, days: [], tasks: "none" }, // skipped the probe
  day1: { reach: 0, base: 0.25, profile: { seen: true, week: 3 }, days: [0], tasks: "some" },
  typical: { reach: 0.45, base: 0.72, profile: { seen: true, week: 3, minutes: 25, target: { paper: "kuis-19-okt", topics: [], date: on(6) } }, days: [1, 2, 4, 5, 8, 9, 11, 15, 16, 19, 22, 24, 27, 30, 33, 34, 40], tasks: "none", due: 4 },
  going: { reach: 0.45, base: 0.72, profile: { seen: true, week: 3, minutes: 25, target: { paper: "kuis-19-okt", topics: [], date: on(6) } }, days: [0, 1, 2, 4, 5, 8, 9, 11, 15, 16, 19, 22, 24, 27, 30, 33, 34, 40], tasks: "some", open: { t: "today" }, due: 4 },
  done: { reach: 0.46, base: 0.74, profile: { seen: true, week: 3, minutes: 25, target: { paper: "kuis-19-okt", topics: [], date: on(6) } }, days: [0, 1, 2, 5, 8, 9, 11, 15, 16, 19, 22, 24, 27, 30, 33, 34], tasks: "all", due: 1 },
  cram: { reach: 0.43, base: 0.5, profile: { seen: true, week: 3, target: { paper: "kuis-19-okt", topics: [], date: on(1) } }, days: [9, 11, 15], tasks: "none", due: 9 },
  after: { reach: 0.46, base: 0.7, profile: { seen: true, week: 3, target: { paper: "kuis-19-okt", topics: [], date: on(-1) } }, days: [1, 2, 3, 5], tasks: "none", due: 2 },
  back: { reach: 0.43, base: 0.66, profile: { seen: true, week: 3 }, days: [15, 16, 18, 22, 25, 29], tasks: "none", open: { t: "topic", id: "related" }, due: 23 },
  over: { reach: 0.86, base: 0.93, profile: { seen: true, week: 5, target: { title: "Ujian Tengah Semester Matematika IA susulan gelombang kedua", topics: ["limit", "limit_inf", "cont", "deriv_rules", "chain", "implicit", "related", "extrema", "sketch", "optim"], date: on(24) } }, days: Array.from({ length: 70 }, (_, i) => i), tasks: "many", due: 61 },
};
const name = new URLSearchParams(location.search).get("fake") || "typical", c = CASES[name] ?? CASES.typical;
const hash = (s: string) => { let h = 7; for (const x of s) h = Math.imul(h ^ x.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };

let profile: Profile = { ...c.profile }, session: Session | null = null, day: Day | null = null, log: Attempt[] = [], L: Learner | undefined;
const subs = new Set<() => void>(), tell = () => subs.forEach((f) => f());

async function build(g: Graph): Promise<Learner> {
  const calc = (id: string) => "LTPIX".includes(g.byId.get(id)!.strand), own = g.nodes.filter((n) => calc(n.id)).map((n) => n.id), reach = Math.round(own.length * c.reach), state = new Map<string, SkillState>();
  g.nodes.forEach((n) => { if (!calc(n.id)) state.set(n.id, c.base && hash(n.id) + n.lv / 40 < c.base + 0.1 ? "held" : c.base && hash(n.id + "x") < 0.15 ? "learning" : "new"); });
  own.forEach((s, i) => state.set(s, i < reach ? (i % 9 === 4 ? "refresh" : i > reach - 7 ? "can" : "held") : i < reach + 2 && reach ? "learning" : state.get(s) && c.base ? state.get(s)! : "new"));
  const all = [...state].filter(([, s]) => able(s)).map(([i]) => i), recent = own.filter((s) => state.get(s) === "can").slice(-4);
  const items = new Map<string, Question | undefined>();
  const fetchAll = async (ids: string[]) => { await Promise.all(ids.map(async (i) => { const qs = await loadQuestions(i).catch(() => []); items.set(i, qs.find((q) => q.v[0] && isInput(q.v[0])) ?? qs[0]); })); };
  // the log: successes spread over the days of practice, the latest skills last
  log = [];
  const mine = [...all.filter(calc), ...all.filter((s) => !calc(s)).slice(0, 30)].filter((s) => !recent.includes(s)), days = [...c.days].sort((a, b) => b - a);
  await fetchAll([...mine, ...recent]);
  days.forEach((d, k) => {
    const from = Math.floor((k / days.length) * mine.length), to = Math.max(from + 1, Math.floor(((k + 1) / days.length) * mine.length));
    const now = [...mine.slice(from, to), ...(d < 7 ? recent.filter((_, i) => i % 3 === k % 3) : [])];
    now.forEach((s, j) => { for (let n = 0; n < 3; n++) {
      const q = items.get(s); if (!q) return; const it = q.v[n % 2 ? q.v.length - 1 : 0], bad = n === 0 && hash(s + "w") < 0.4, t = midnight().getTime() - d * 864e5 + 19 * 36e5 + (j * 3 + n) * 9e4 - (bad ? 9 * 864e5 : 0);
      log.push({ id: `${s}-${n}-${d}`, t: Math.min(t, Date.now() - 6e4), q: q.id, v: n % 2, item: it, skills: [s], out: bad ? "wrong" : "right", first: bad ? "wrong" : "right", help: 0, tries: 1, ms: 48e3, mode: "practice" as Mode, labelled: n < 2, ...(isInput(it) ? { typed: bad ? it.a.map(() => "0") : it.a } : { pick: bad ? 1 : 0 }), ctx: `s${d}` });
    } });
  });
  if (name === "after") {
    const paper = g.quizzes.find((q) => q.id === "kuis-19-okt")!;
    await fetchAll(paper.items);
    paper.items.forEach((x, i) => { const q = items.get(x)!, it = q.v[0], bad = i % 2 === 1; log.push({ id: `mock-${x}`, t: Date.now() - 2 * 864e5 + i * 6e5, q: q.id, v: 0, item: it, skills: g.exam.get(x)!.uses, out: bad ? "wrong" : "right", first: bad ? "wrong" : "right", help: 0, tries: 1, ms: 6e5, mode: "mock", labelled: false, ...(isInput(it) ? { typed: bad ? it.a.map(() => "2") : it.a } : {}), ctx: paper.id }); });
  }
  log.sort((a, b) => a.t - b.t);
  const gaps = (id: string): string[] => {
    const out = new Set<string>(), seen = new Set<string>();
    const walk = (i: string) => { if (seen.has(i)) return; seen.add(i); const below = g.byId.get(i)!.req.filter((r) => !able(state.get(r)!)); if (below.length) below.forEach(walk); else if (!able(state.get(i)!)) out.add(i); };
    (g.topic.get(id)?.skills ?? [id]).filter((s) => !able(state.get(s)!)).forEach(walk);
    return [...out];
  };
  return {
    state: (s) => state.get(s) ?? "new", p: (s) => (able(state.get(s)!) ? 0.95 : state.get(s) === "learning" ? 0.5 : 0.15), recall: () => 1,
    mastery: (s) => ({ wins: able(state.get(s)!) ? 3 : state.get(s) === "learning" ? 1 + Math.round(hash(s)) : 0, need: 3 }),
    due: () => [...all.filter((s) => state.get(s) === "refresh"), ...all.filter((s) => state.get(s) === "held")].slice(0, c.due ?? 0),
    topic: (id) => { const s = g.topic.get(id)!.skills, can = s.filter((i) => able(state.get(i)!)).length; return { can, total: s.length, state: can && can === s.length ? "held" : s.some((i) => state.get(i) !== "new") ? "learning" : "new" }; },
    status: (s) => state.get(s) ?? "new", known: (s) => able(state.get(s)!), verdict: (s) => (able(state.get(s)!) ? "yes" : state.get(s) === "learning" ? "unsure" : undefined), gate: () => undefined, fluency: (s) => fluent(g, s, able(state.get(s)!)), start: () => [], gaps, fixed: () => (c.days.some((d) => d < 7) ? recent : []), thenAndNow: () => log.filter((a) => a.out === "wrong" && a.mode === "practice").reverse(),
    attempts: (s) => (s ? log.filter((a) => a.skills.includes(s)) : log), sessionsThisWeek: () => c.days.filter((d) => midnight().getTime() - d * 864e5 >= monday().getTime()).length,
  };
}
/** Some skills quick, some slow, some getting slower. */
function fluent(g: Graph, s: string, can: boolean): Fluency | undefined {
  const b = g.byId.get(s)?.auto; if (!b) return undefined;
  const h = hash(s + "f"), at = (d: number, k: number, quick = false) => ({ t: midnight().getTime() - d * 864e5, ms: b.s * 1000 * k, quick });
  if (!can) return { state: "no", days: [], slow: false };
  return h < 0.35 ? { state: "fluent", days: [at(20, 2.4), at(14, 1.7), at(8, 1.1, true), at(3, 0.8, true)], slow: false }
    : h < 0.55 ? { state: "can", days: [at(12, 1.1, true), at(2, 2.2)], slow: true } : h < 0.8 ? { state: "can", days: [at(9, 2.1), at(2, 1.2, true)], slow: false } : { state: "can", days: [], slow: false };
}
let building: Promise<Learner> | undefined;
const once = async (g: Graph) => (L = await (building ??= build(g)));
function tasks(g: Graph, l: Learner): Task[] {
  const ts = g.gates.filter((t) => "LTPIX".includes(t.strand)), topic = ts.find((t) => t.skills.some((s) => !able(l.state(s)))) ?? ts[0], next = topic.skills.find((s) => !able(l.state(s))) ?? topic.skills[0];
  const gap = l.gaps(next).find((s) => s !== next) ?? "b_exp_neg", due = l.due().slice(0, 4);
  const t: Task[] = [
    ...(c.base ? [{ id: "1", kind: "repair", skills: [gap], minutes: 4, done: false, why: { t: "blocked", skill: next, by: gap } } as Task] : []),
    ...(c.base > 0.5 ? [{ id: "0", kind: "warm", skills: ["b_exp_neg", "b_dist", "t_pow"], minutes: 3, done: false, why: { t: "warm", by: next } } as Task] : []),
    { id: "2", kind: "lesson", skills: [next], topic: topic.id, minutes: 9, done: false, why: profile.target ? { t: "goal" } : { t: "next", topic: topic.id } },
    due.length ? { id: "3", kind: "review", skills: due, minutes: 5, done: false, why: { t: "due" } } : { id: "3", kind: "mix", skills: [next], minutes: 4, done: false, why: { t: "mix" } },
  ];
  if (c.tasks === "many") t.splice(1, 0, { id: "4", kind: "fix", skills: g.quizzes[0].items.slice(0, 2), minutes: 12, done: false, why: { t: "gap" } });
  if (c.tasks === "some") t[0].done = true;
  if (c.tasks === "all") t.forEach((x) => (x.done = true));
  return t;
}
const fake: Learning & { finish(): void } = {
  start: async () => {
    if (c.open) session = { id: "s", goal: c.open, minutes: 18, started: Date.now(), ms: 3e5, done: [], open: [], now: { t: "problem", q: "t_pow.1", v: 0, skills: ["t_pow"], mode: "practice", labelled: true } };
    (window as any).fake = fake;
    (window as any).fakeOffline = () => { Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true }); dispatchEvent(new Event("offline")); };
  },
  attempts: () => log, record: (a) => { log.push(a); tell(); }, profile: () => profile, setProfile: (p) => { profile = { ...profile, ...p }; tell(); },
  session: () => session, setSession: (s) => { session = s; tell(); }, day: () => day, setDay: (d) => { day = d; tell(); }, changed: (f) => { subs.add(f); return () => subs.delete(f); },
  today: async (g) => { await once(g); return (day ??= { date: iso(new Date()), tasks: tasks(g, L!), minutes: 18 }); },
  tomorrow: async (g) => ({ date: on(1), tasks: tasks(g, await once(g)).map((t) => ({ ...t, done: false })), minutes: 18 }),
  startSession: async (g, goal) => ({ id: "s", goal, minutes: 10, started: Date.now(), ms: 0, done: [], open: [], now: { t: "learn", skill: g.nodes[0].id } }),
  learner: once,
  /** Finishes the next task, to see the moment on the dashboard. */
  finish: () => { const t = day!.tasks.find((x) => !x.done); if (t) { t.done = true; tell(); } },
};
export default fake;
