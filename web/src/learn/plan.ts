// STUB: only the interface of docs/ARCHITECTURE.md, so that the player compiles. The real module replaces this file; `FAKE=1` uses dev/fake instead.
import type { Graph } from "../data.ts";
import type { Attempt, Day, Draft, Goal, Session } from "./types.ts";
const none = () => { throw new Error("plan.ts: stub"); };
export async function today(_g: Graph): Promise<Day> { return { date: new Date().toISOString().slice(0, 10), tasks: [], minutes: 0 }; }
export async function startSession(_g: Graph, _goal: Goal): Promise<Session> { return none(); }
export async function advance(_g: Graph, _s: Session, _a?: Attempt): Promise<Session> { return none(); }
export async function detour(_g: Graph, _s: Session, _skill: string, _draft: Draft): Promise<Session> { return none(); }
export function back(_g: Graph, _s: Session): Session { return none(); }
