// The log on localStorage.
import type { Attempt, Day, Profile, Session } from "../../src/learn/types.ts";
const get = <T>(k: string, d: T): T => JSON.parse(localStorage.getItem("fake." + k) ?? "null") ?? d, put = (k: string, x: unknown) => localStorage.setItem("fake." + k, JSON.stringify(x));
const subs = new Set<() => void>(), tell = () => subs.forEach((f) => f());
export async function start() {}
export const attempts = () => get<Attempt[]>("attempts", []);
export function record(a: Attempt) { put("attempts", [...attempts(), a]); tell(); }
export const profile = () => get<Profile>("profile", {});
export function setProfile(p: Partial<Profile>) { put("profile", { ...profile(), ...p }); tell(); }
export const session = () => get<Session | null>("session", null);
export function setSession(s: Session | null) { put("session", s); }
export const day = () => get<Day | null>("day", null);
export function setDay(d: Day) { put("day", d); tell(); }
export const changed = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
