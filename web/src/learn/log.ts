// STUB: only the interface of docs/ARCHITECTURE.md, so that the player compiles. The real module replaces this file; `FAKE=1` uses dev/fake instead.
import type { Attempt, Day, Profile, Session } from "./types.ts";
let all: Attempt[] = [], p: Profile = {}, s: Session | null = null, d: Day | null = null;
const subs = new Set<() => void>(), tell = () => subs.forEach((f) => f());
export async function start(): Promise<void> {}
export const attempts = (): Attempt[] => all;
export function record(a: Attempt): void { all = [...all, a]; tell(); }
export const profile = (): Profile => p;
export function setProfile(x: Partial<Profile>): void { p = { ...p, ...x }; tell(); }
export const session = (): Session | null => s;
export function setSession(x: Session | null): void { s = x; }
export const day = (): Day | null => d;
export function setDay(x: Day): void { d = x; tell(); }
export const changed = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
