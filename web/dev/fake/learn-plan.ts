// Fixed plans, enough to walk through every state of the player.
import type { Graph } from "../../src/data.ts";
import type { Activity, Attempt, Day, Draft, Goal, Mode, Session } from "../../src/learn/types.ts";
import { day, setDay } from "./learn-log.ts";
const P = (q: string, v: number, skills: string[], mode: Mode = "practice", labelled = true): Activity => ({ t: "problem", q, v, skills, mode, labelled, why: { t: "next", topic: "chain" } });
const lesson: Activity[] = [
  { t: "learn", skill: "t_chain", why: { t: "next", topic: "chain" } },
  { t: "guided", q: "t_chain.1", v: 1, skill: "t_chain", blanks: [1, 3] },
  P("t_chain.1", 2, ["t_chain"]), P("t_layers.1", 0, ["t_layers"]), P("t_chain.1", 3, ["t_chain"]), P("t_chain.1", 4, ["t_chain"]),
];
const all: Activity[] = ["t_layers.1", "t_layers.2", "t_layers.3", "t_layers.4", "t_layers.5", "t_layers.6", "t_layers.7", "t_layers.8"].map((q) => P(q, 0, ["t_layers"]));
export async function today(_g: Graph): Promise<Day> {
  const d: Day = day() ?? { date: "2026-12-26", minutes: 20, tasks: [{ id: "a", kind: "lesson", skills: ["t_chain"], topic: "chain", minutes: 12, done: false }, { id: "b", kind: "review", skills: ["a_fr_add", "b_fac_tri"], minutes: 6, done: false }] };
  setDay(d); return d;
}
export async function startSession(g: Graph, goal: Goal): Promise<Session> {
  await today(g);
  const id = "id" in goal ? goal.id : "";
  const list = id === "kinds" ? all : id === "one" ? [P("t_chain.1", 2, ["t_chain"])] : id === "x" ? [P("x_opt.1", 0, ["p_opt", "t_quot", "b_pow_neg"], "fix", false)] : id === "fr" ? [P("a_fr_add.1", 0, ["a_fr_add"])]
    : id === "imp" ? [P("t_implicit.1", 0, ["t_implicit"])] : goal.t === "test" ? [P("t_chain.1", 5, ["t_chain"], "test"), P("t_layers.1", 0, ["t_layers"], "test")] : goal.t === "mock" ? [] : lesson;
  return { id: "s" + Date.now(), goal, minutes: 12, started: Date.now(), ms: 0, done: [], now: list[0] ?? null, open: [], ...({ left: list.slice(1) } as object) };
}
type S = Session & { left: Activity[] };
export async function advance(_g: Graph, s0: Session, a?: Attempt): Promise<Session> {
  const s = s0 as S, done = [...s.done, { a: s.now!, ...(a ? { attempt: a.id } : {}) }], ms = s.ms + (a?.ms ?? s.draft?.ms ?? 0);
  if (s.left.length) return { ...s, done, ms, now: s.left[0], left: s.left.slice(1), draft: undefined } as Session;
  if (s.open.length) return back(_g, { ...s, done, ms });
  const d = day(); if (d) { const t = d.tasks.find((t) => !t.done); if (t) t.done = true; setDay(d); }
  return { ...s, done, ms, now: null, ended: true, draft: undefined };
}
export async function detour(_g: Graph, s0: Session, skill: string, draft: Draft): Promise<Session> {
  const s = s0 as S;
  if (s.open.length >= 2) return s;
  const q = skill === "a_fr_add" ? "a_fr_add.1" : "t_pow.1";
  return { ...s, open: [...s.open, { a: s.now!, draft, skill, left: s.left }], now: { t: "learn", skill, why: { t: "blocked", skill, by: "t_chain" } }, left: [P(q, 1, [skill], "detour"), P(q, 2, [skill], "detour")], draft: undefined } as Session;
}
export function back(_g: Graph, s: Session): Session {
  const o = s.open.at(-1)!;
  return { ...s, now: o.a, draft: o.draft, left: o.left, open: s.open.slice(0, -1) } as Session;
}
