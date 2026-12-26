// Dev only: students in different situations, for designing the screens. ?fake=<name>, see CASES.
import { FILES, augment, sample } from "./fake-content.ts";
import type { Graph } from "../src/data.ts";
import type { Attempt, Day, Learner, Mode, Profile, Session, SkillState, Task } from "../src/learn/types.ts";
import { course, iso, midnight, monday, able, type Learning } from "../src/learning.ts";

interface Case { reach: number; base: number; profile: Profile; days: number[]; tasks?: "none" | "some" | "all" | "many"; open?: Session["goal"]; due?: number; before?: string }
const on = (d: number) => iso(new Date(midnight().getTime() + d * 864e5));
/** reach: course skills done so far (share). base: foundation skills held. days: days ago with practice. */
const CASES: Record<string, Case> = {
  first: { reach: 0, base: 0, profile: {}, days: [], tasks: "none" },
  empty: { reach: 0, base: 0, profile: { seen: true, week: 3 }, days: [], tasks: "none" }, // skipped the probe
  typical: { reach: 0.45, base: 0.72, profile: { seen: true, week: 3, minutes: 20, target: { paper: "k2", topics: [], date: on(6) } }, days: [1, 2, 4, 5, 8, 9, 11, 15, 16, 19, 22, 24, 27, 30, 33, 34, 40], tasks: "none", due: 4 },
  going: { reach: 0.45, base: 0.72, profile: { seen: true, week: 3, minutes: 20, target: { paper: "k2", topics: [], date: on(6) } }, days: [0, 1, 2, 4, 5, 8, 9, 11, 15, 16, 19, 22, 24, 27, 30, 33, 34, 40], tasks: "some", open: { t: "today" }, due: 4 },
  done: { reach: 0.46, base: 0.74, profile: { seen: true, week: 3, minutes: 20, target: { paper: "k2", topics: [], date: on(6) } }, days: [0, 1, 2, 5, 8, 9, 11, 15, 16, 19, 22, 24, 27, 30, 33, 34], tasks: "all", due: 1 },
  cram: { reach: 0.43, base: 0.5, profile: { seen: true, week: 3, target: { paper: "k2", topics: [], date: on(1) } }, days: [9, 11, 15], tasks: "none", due: 9 },
  after: { reach: 0.46, base: 0.7, profile: { seen: true, week: 3, target: { paper: "k2", topics: [], date: on(-1) } }, days: [1, 2, 3, 5], tasks: "none", due: 2 },
  back: { reach: 0.43, base: 0.66, profile: { seen: true, week: 3 }, days: [15, 16, 18, 22, 25, 29], tasks: "none", open: { t: "topic", id: "implicit" }, due: 23 },
  over: { reach: 0.86, base: 0.93, profile: { seen: true, week: 5, target: { title: "Ujian Tengah Semester Matematika IA susulan gelombang kedua", topics: ["limit", "limit_inf", "cont", "deriv_rules", "chain", "implicit", "related", "extrema", "sketch", "optim"], date: on(24) } }, days: Array.from({ length: 70 }, (_, i) => i), tasks: "many", due: 61 },
};
const name = new URLSearchParams(location.search).get("fake") || "typical", c = CASES[name] ?? CASES.typical;
const hash = (s: string) => { let h = 7; for (const x of s) h = Math.imul(h ^ x.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };

const real = window.fetch.bind(window);
window.fetch = async (u, o) => {
  const path = String(u instanceof Request ? u.url : u).replace(/^\.?\//, "").replace(/^en\/(?=q\/[ltpix]_|q\/x_|l\/)/, "");
  if (path === "graph.json" || path === "en/graph.json") return Response.json(augment(await (await real("graph.json")).json()));
  return FILES[path] ? Response.json(FILES[path]) : real(u, o);
};

let profile: Profile = { ...c.profile }, session: Session | null = null, day: Day | null = null, log: Attempt[] = [], L: Learner | undefined;
const subs = new Set<() => void>(), tell = () => subs.forEach((f) => f());

function build(g: Graph): Learner {
  const own = course(g).flatMap((t) => t.skills), reach = Math.round(own.length * c.reach), state = new Map<string, SkillState>();
  g.nodes.forEach((n) => { if (!n.topic) state.set(n.id, c.base && hash(n.id) + n.lv / 40 < c.base + 0.1 ? "held" : c.base && hash(n.id + "x") < 0.15 ? "learning" : "new"); });
  own.forEach((s, i) => state.set(s, i < reach ? (i % 9 === 4 ? "refresh" : i > reach - 7 ? "can" : "held") : i < reach + 2 && reach ? "learning" : c.reach > 0.3 && ["t_chain", "p_mono", "p_concave", "t_at"].includes(s) ? "can" : state.get(s) && c.base ? state.get(s)! : "new"));
  const all = [...state].filter(([, s]) => able(s)).map(([i]) => i), recent = own.filter((s) => state.get(s) === "can").slice(-4);
  // the log: successes spread over the days of practice, the latest skills last
  log = [];
  const mine = [...all.filter((s) => g.byId.get(s)!.topic), ...all.filter((s) => !g.byId.get(s)!.topic).slice(0, 30)].filter((s) => !recent.includes(s)), days = [...c.days].sort((a, b) => b - a);
  days.forEach((d, k) => {
    const from = Math.floor((k / days.length) * mine.length), to = Math.max(from + 1, Math.floor(((k + 1) / days.length) * mine.length));
    const now = [...mine.slice(from, to), ...(d < 7 ? recent.filter((_, i) => i % 3 === k % 3) : [])];
    now.forEach((s, j) => { for (let n = 0; n < 3; n++) {
      const it = sample(s), bad = n === 0 && hash(s + "w") < 0.4, t = midnight().getTime() - d * 864e5 + 19 * 36e5 + (j * 3 + n) * 9e4;
      log.push({ id: `${s}-${n}-${d}`, t: Math.min(t, Date.now() - 6e4), q: `${s}.1`, v: n % 2, item: it, skills: [s], out: bad ? "wrong" : "right", first: bad ? "wrong" : "right", help: 0, tries: 1, ms: 48e3, mode: "practice" as Mode, labelled: n < 2, typed: bad ? ["\\cos(3x^{2})"] : it.a, ctx: `s${d}` });
    } });
  });
  if (name === "after") g.quizzes.find((q) => q.id === "k2")!.items.forEach((q, i) => log.push({ id: `mock-${q}`, t: Date.now() - 2 * 864e5 + i * 6e5, q: `${q}.1`, v: 0, item: sample(q), skills: g.exam.get(q)!.uses, out: i % 2 ? "wrong" : "right", first: i % 2 ? "wrong" : "right", help: 0, tries: 1, ms: 6e5, mode: "mock", labelled: false, typed: ["2"], ctx: "mock1:k2" }));
  log.sort((a, b) => a.t - b.t);
  const gaps = (id: string): string[] => {
    const out = new Set<string>(), seen = new Set<string>();
    const walk = (i: string) => { if (seen.has(i)) return; seen.add(i); const below = g.byId.get(i)!.req.filter((r) => !able(state.get(r)!)); if (below.length) below.forEach(walk); else if (!able(state.get(i)!)) out.add(i); };
    (g.topic.get(id)?.skills ?? [id]).filter((s) => !able(state.get(s)!)).forEach(walk);
    return [...out];
  };
  return {
    state: (s) => state.get(s) ?? "new", p: (s) => (able(state.get(s)!) ? 0.95 : state.get(s) === "learning" ? 0.5 : 0.15),
    mastery: (s) => ({ wins: able(state.get(s)!) ? 3 : state.get(s) === "learning" ? 1 + Math.round(hash(s)) : 0, need: 3 }),
    due: () => [...all.filter((s) => state.get(s) === "refresh"), ...all.filter((s) => state.get(s) === "held")].slice(0, c.due ?? 0),
    topic: (id) => { const s = g.topic.get(id)!.skills, can = s.filter((i) => able(state.get(i)!)).length; return { can, total: s.length, state: can && can === s.length ? "held" : s.some((i) => state.get(i) !== "new") ? "learning" : "new" }; },
    gaps, fixed: () => (c.days.some((d) => d < 7) ? recent : []), thenAndNow: () => log.filter((a) => a.out === "wrong" && a.mode === "practice").slice(-3),
    attempts: (s) => (s ? log.filter((a) => a.skills.includes(s)) : log), sessionsThisWeek: () => c.days.filter((d) => midnight().getTime() - d * 864e5 >= monday().getTime()).length,
  };
}
const tasks = (): Task[] => {
  if (name === "back") return [{ id: "1", kind: "review", skills: ["t_pow", "t_sincos", "l_atinf", "l_cont"], minutes: 6, done: false, why: { t: "due" } }, { id: "2", kind: "lesson", skills: ["t_implicit"], topic: "implicit", minutes: 9, done: false, why: { t: "next", topic: "implicit" } }];
  if (name === "empty") return [{ id: "1", kind: "lesson", skills: ["l_idea"], topic: "limit", minutes: 8, done: false, why: { t: "next", topic: "limit" } }, { id: "2", kind: "mix", skills: ["b_rat_simp", "c_read", "b_fac_common"], minutes: 6, done: false, why: { t: "mix" } }];
  const t: Task[] = [
    { id: "1", kind: "repair", skills: ["b_exp_neg"], minutes: 4, done: false, why: { t: "blocked", skill: "b_exp_neg", by: "p_opt" } },
    { id: "2", kind: "lesson", skills: ["t_chain_pow"], topic: "chain", minutes: 9, done: false, why: { t: "goal" } },
    { id: "3", kind: "review", skills: ["t_pow", "t_sincos", "l_atinf"], minutes: 5, done: false, why: { t: "due" } },
  ];
  if (c.tasks === "many") t.splice(1, 0, { id: "4", kind: "fix", skills: ["i_ftc1_chain", "x_invtrig_int"], minutes: 12, done: false, why: { t: "gap" } });
  if (c.tasks === "some") t[0].done = true;
  if (c.tasks === "all") t.forEach((x) => (x.done = true));
  return t;
};
const fake: Learning & { finish(): void } = {
  start: async () => {
    if (c.open) session = { id: "s", goal: c.open, minutes: 18, started: Date.now(), ms: 3e5, done: [], open: [], now: { t: "problem", q: "t_chain_pow.1", v: 0, skills: ["t_chain_pow"], mode: "practice", labelled: true } };
    (window as any).fake = fake;
    (window as any).fakeOffline = () => { Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true }); dispatchEvent(new Event("offline")); };
  },
  attempts: () => log, record: (a) => { log.push(a); tell(); }, profile: () => profile, setProfile: (p) => { profile = { ...profile, ...p }; tell(); },
  session: () => session, setSession: (s) => { session = s; tell(); }, day: () => day, setDay: (d) => { day = d; tell(); }, changed: (f) => { subs.add(f); return () => subs.delete(f); },
  today: async (g) => { L ??= build(g); return (day ??= { date: iso(new Date()), tasks: tasks(), minutes: 18 }); },
  startSession: async (g, goal) => ({ id: "s", goal, minutes: 10, started: Date.now(), ms: 0, done: [], open: [], now: { t: "learn", skill: g.nodes[0].id } }),
  learner: async (g) => (L ??= build(g)),
  /** Finishes the next task, to see the moment on the dashboard. */
  finish: () => { const t = day!.tasks.find((x) => !x.done); if (t) { t.done = true; tell(); } },
};
export default fake;
