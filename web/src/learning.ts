// The way the screens reach the log, the planner and the model (docs/ARCHITECTURE.md), and the few questions about progress that several screens ask.
import { L, title } from "./i18n.ts";
import { loadGraph, type Gate, type Graph, type Paper } from "./data.ts";
import type { Attempt, Day, Goal, Learner, Profile, Session, SkillState } from "./learn/types.ts";

export interface Learning {
  start(): Promise<void>;
  attempts(): Attempt[]; record(a: Attempt): void;
  profile(): Profile; setProfile(p: Partial<Profile>): void;
  session(): Session | null; setSession(s: Session | null): void;
  day(): Day | null; setDay(d: Day): void;
  changed(f: () => void): () => void;
  today(g: Graph): Promise<Day>; startSession(g: Graph, goal: Goal): Promise<Session>;
  learner(g: Graph): Promise<Learner>;
  /** Deletes everything about this student, here and, with an account, on the server together with the account. False: not done. */
  wipe?(): Promise<boolean>;
}
/** Nothing known and nothing planned: until the modules are there. */
let kept: Profile = {};
const none: Learning = {
  start: async () => {}, attempts: () => [], record: () => {}, profile: () => kept, setProfile: (p) => { kept = { ...kept, ...p }; },
  session: () => null, setSession: () => {}, day: () => null, setDay: () => {}, changed: () => () => {},
  today: async () => ({ date: iso(new Date()), tasks: [], minutes: 0 }), startSession: async () => { throw new Error("no planner"); },
  learner: async (g) => ({
    state: () => "new", p: () => 0, mastery: () => ({ wins: 0, need: 3 }), due: () => [], gaps: () => [], fixed: () => [], thenAndNow: () => [], attempts: () => [], sessionsThisWeek: () => 0,
    topic: (id) => ({ can: 0, total: g.topic.get(id)?.skills.length ?? 0, state: "new" }),
  }),
};
export let learn: Learning = none;
/** Before the first screen. In development ?fake=<situation> replaces everything with dev/fake-learn.ts. */
export async function startLearning() {
  if (import.meta.env.DEV && new URLSearchParams(location.search).has("fake")) learn = (await import("../dev/fake-learn.ts")).default;
  else learn = Object.assign({ ...none }, ...(await Promise.all(Object.values(import.meta.glob("./learn/{log,plan,model}.ts")).map((f) => f()))), { wipe: ((await import("./sync.ts")) as Pick<Learning, "wipe">).wipe });
  await learn.start();
}
export const begin = async (goal: Goal) => { learn.setSession(await learn.startSession(await loadGraph(), goal)); location.hash = "#/latihan"; };

/** Today's plan follows a new target or pace, unless some of it is done already. */
export const replan = () => { const d = learn.day(); if (d && !d.tasks.some((t) => t.done)) learn.setDay({ ...d, date: "" }); };

// ---- dates ----

export const DAY = 864e5;
/** YYYY-MM-DD in the student's own time zone. */
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const date = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const midnight = (t: number | Date = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d; };
/** Days from today; negative in the past. */
export const daysTo = (s: string) => Math.round((date(s).getTime() - midnight().getTime()) / DAY);
export const monday = (t: number | Date = Date.now()) => { const d = midnight(t); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };

// ---- progress ----

/** Shown that they can: what every "7 of 12" counts. Due again still counts, so that the number never drops by waiting. */
export const able = (s: SkillState) => s === "can" || s === "held" || s === "refresh";
const uniq = <T>(v: T[]) => [...new Set(v)];
/** What a paper asks for; without its problems, everything taught in its topics. */
export const paperSkills = (g: Graph, p: Pick<Paper, "topics"> & Partial<Pick<Paper, "items">>) => {
  const uses = uniq((p.items ?? []).flatMap((i) => g.exam.get(i)?.uses ?? [])).filter((s) => g.byId.has(s));
  return uses.length ? uses : uniq(p.topics.flatMap((t) => g.topic.get(t)?.skills ?? []));
};
/** Topics in the order they are taught. */
export const course = (g: Graph, c = "MA1101"): Gate[] => g.gates.map((t, i) => ({ t, i })).filter(({ t }) => t.course === c).sort((a, b) => a.t.week - b.t.week || a.i - b.i).map(({ t }) => t);
/** Where the student is in the course: the topic after the last one they have worked on or can do. */
export function current(g: Graph, L: Learner, hide: string[] = []): Gate {
  const ts = course(g).filter((t) => t.skills.length && !hide.includes(t.id));
  const done = (t: Gate) => t.skills.every((s) => able(L.state(s)));
  const last = Math.max(0, ...ts.map((t, i) => (t.skills.some((s) => L.state(s) !== "new") ? i : 0)));
  return ts.slice(last).find((t) => !done(t)) ?? ts.find((t) => !done(t)) ?? ts[0];
}
/** The own target or the paper behind it, in one shape. */
export interface Target { paper?: Paper; title: string; topics: string[]; date?: string; href: string }
export function target(g: Graph): Target | null {
  const t = learn.profile().target;
  if (!t || (t.date && daysTo(t.date) < -14)) return null;
  const paper = g.quizzes.find((q) => q.id === t.paper), topics = (paper?.topics ?? t.topics).filter((i) => g.topic.has(i));
  if (!paper && !topics.length) return null;
  return { paper, title: paper ? title(paper) : t.title || L("Kuisku", "My quiz"), topics, date: t.date, href: `#/kuis/${paper?.id ?? "lain"}` };
}
export const goalName = (g: Graph, x: Goal): string => {
  const paper = (id: string) => { const p = g.quizzes.find((q) => q.id === id); return p ? title(p) : id.split(",").flatMap((t) => (g.topic.has(t) ? [title(g.topic.get(t)!)] : [])).join(", "); };
  const one = (id: string) => { const n = g.byId.get(id) ?? g.topic.get(id); return n ? title(n) : ""; };
  switch (x.t) {
    case "topic": case "skill": case "test": return one(x.id);
    case "review": return L("Ulangan materi", "Review");
    case "paper": return paper(x.id);
    case "cram": return paper(x.id);
    case "mock": return `${L("Simulasi", "Mock")} ${paper(x.id)}`;
    case "fix": return `${L("Perbaiki", "Fix")} ${paper(x.paper)}`;
    default: return L("Rencana hari ini", "Today's plan");
  }
};
