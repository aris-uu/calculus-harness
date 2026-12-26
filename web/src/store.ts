// Progress lives on this device (localStorage); sync.ts sends a copy of each run to where the app is served from. A "login" is only a name: it keeps people's progress apart, it protects nothing.
import type { Variant } from "./data.ts";
import type { Event } from "./engine.ts";
import { push } from "./sync.ts";
/** `item` is the question as it was asked, so that a later content build cannot change what was answered. */
export interface Answered extends Event { v: number; item?: Variant; typed?: string[]; choice?: number; ms: number }
export interface Session { seed: number; started: number; events: Answered[]; done: boolean }

const PROBE = "calc-trainer.probe.v1", USERS = "calc-trainer.users.v1";
const read = <T>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? "null"); } catch { return null; } };
const write = (k: string, x: unknown) => { try { x == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(x)); } catch { /* private mode or full: goes on in memory */ } };

/** names: most recent first. */
let users = read<{ on: boolean; names: string[] }>(USERS) ?? { on: false, names: [] };
addEventListener("storage", (e) => { if (e.key === USERS) location.reload(); }); // someone else signed in in another tab
const id = (name: string) => name.toLocaleLowerCase("id");
const key = (name: string) => `${PROBE}:${id(name)}`;

export const user = (): string | null => (users.on ? users.names[0] ?? null : null);
export const names = () => users.names;
export function login(raw: string) {
  const typed = raw.normalize("NFC").trim().replace(/\s+/g, " ").slice(0, 40).trim();
  if (!typed) return;
  const name = users.names.find((n) => id(n) === id(typed)) ?? typed;
  // progress from before there were names goes to the first person who signs in
  if (!users.names.length) { const old = read<Session>(PROBE); if (old) { write(key(name), old); write(PROBE, null); } }
  users = { on: true, names: [name, ...users.names.filter((n) => n !== name)] };
  write(USERS, users);
}
export function logout() { users = { ...users, on: false }; write(USERS, users); }

export const load = (): Session | null => { const u = user(); return u ? read<Session>(key(u)) : null; };
export const save = (s: Session | null) => { const u = user(); if (!u) return; write(key(u), s); if (s) push(u, structuredClone(s)); };
/** Sends what is already on this device, for runs made offline or before results were collected. */
export const syncAll = () => { for (const n of users.names) { const s = read<Session>(key(n)); if (s) push(n, s, 0); } };
