import { clearDeck, setIdentity as setRecallIdentity } from "./learn/hafalan.ts";
// Progress lives on this device (localStorage); sync.ts sends a copy of each run to where the app is served from.
// Two ways to say who you are, decided by the server (/api/me): signing in with Google or ITB, or, where that is not set up, only a name.
// A name keeps people's progress apart on one device and protects nothing.
import type { Variant } from "./data.ts";
import type { Event } from "./engine.ts";
import { size } from "../results-format.ts";
import type { Quick } from "./speed.ts";
import { deliver, push } from "./sync.ts";
import * as practice from "./learn/log.ts";
/** `item` is the question as it was asked, so that a later content build cannot change what was answered. */
export interface Answered extends Event { v: number; item?: Variant; typed?: string[]; choice?: number; ms: number }
/** calc: the run covers calculus too; without it, only the foundations. quick: the short questions after it, for speed; paced: that part is over. */
export interface Session { seed: number; started: number; events: Answered[]; done: boolean; calc?: 1; quick?: Quick[]; paced?: 1 }
export interface Account { id: string; name: string; email: string; admin?: true }
interface Who { providers: string[]; user: Account | null }

const PROBE = "calc-trainer.probe.v1", USERS = "calc-trainer.users.v1", WHO = "calc-trainer.account.v1";
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const read = <T>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? "null"); } catch { return null; } };
const write = (k: string, x: unknown) => { try { x == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(x)); } catch { /* private mode or full: goes on in memory */ } };

function cleanWho(x: unknown): Who {
  if (!x || typeof x !== "object" || Array.isArray(x)) return { providers: [], user: null };
  const raw = x as Record<string, unknown>;
  const ps = Array.isArray(raw.providers) ? raw.providers.filter((p): p is string => typeof p === "string") : [];
  const u = raw.user;
  const userObj: Account | null = u && typeof u === "object" && !Array.isArray(u) &&
    typeof (u as Record<string, unknown>).id === "string" &&
    typeof (u as Record<string, unknown>).name === "string" &&
    ((u as Record<string, unknown>).email === undefined || typeof (u as Record<string, unknown>).email === "string")
    ? { id: (u as Account).id, name: (u as Account).name, email: (u as Account).email ?? "", ...((u as Account).admin === true ? { admin: true as const } : {}) }
    : null;
  return { providers: ps, user: userObj };
}
function cleanUsers(x: unknown): { on: boolean; names: string[]; as?: Record<string, string> } {
  if (!x || typeof x !== "object" || Array.isArray(x)) return { on: false, names: [] };
  const raw = x as Record<string, unknown>;
  const names = Array.isArray(raw.names) ? raw.names.filter((n): n is string => typeof n === "string" && !!n.trim()) : [];
  let as: Record<string, string> | undefined;
  if (raw.as && typeof raw.as === "object" && !Array.isArray(raw.as)) {
    as = Object.create(null) as Record<string, string>;
    for (const [k, v] of Object.entries(raw.as as Record<string, unknown>)) {
      if (!FORBIDDEN_KEYS.has(k) && typeof v === "string") as[k] = v;
    }
  }
  return { on: raw.on === true, names, ...(as ? { as } : {}) };
}

let who: Who = cleanWho(read<Who>(WHO));
/** names: most recent first. */
/** as: the name shown, where it was changed; progress stays under the first one. */
let users = cleanUsers(read(USERS));
addEventListener("storage", (e) => { if (e.key === USERS || e.key === WHO) location.reload(); }); // someone else signed in in another tab
const id = (name: string) => name.toLocaleLowerCase("id");
const shown = (n: string) => (users.as && Object.hasOwn(users.as, id(n)) && typeof users.as[id(n)] === "string" ? users.as[id(n)] : n);
const clean = (raw: string) => raw.normalize("NFC").trim().replace(/\s+/g, " ").slice(0, 40).trim();
const named = (name: string) => `${PROBE}:${id(name)}`, owned = (a: Account) => `${PROBE}@${a.id}`;
const cleared = (a: Account) => `${owned(a)}.cleared`; // start of the run last thrown away here: must not come back from the server

/** Ways to sign in; none: a name is enough. */
export const providers = () => who.providers;
export const account = () => (who.providers.length ? who.user : null);
export const user = (): string | null => (who.providers.length ? who.user?.name ?? null : users.on && users.names.length ? shown(users.names[0]) : null);
export const names = () => users.names.map(shown);
const key = () => (who.providers.length ? who.user && owned(who.user) : users.on && users.names.length ? named(users.names[0]) : null);
practice.identity(key, () => load());
setRecallIdentity(() => key()?.slice(PROBE.length) ?? null);

/** Asks the server who is signed in and takes over a newer run made on another device. Without a connection, what was last known stays. */
export async function start() {
  const known = read<Who>(WHO);
  let late = false; // the screen is already up
  const ask = (async () => {
    let r: Response;
    for (let i = 0; ; i++) {
      r = await fetch("./api/me", { headers: { accept: "application/json" }, cache: "no-store" });
      if (r.status < 500) break;
      if (i === 3) return;
      await new Promise((ok) => setTimeout(ok, 400 * 2 ** i));
    }
    const x = r.ok && r.headers.get("content-type")?.startsWith("application/json") ? await r.json() : { providers: [], user: null }; // no such address: the PC version or a plain static site
    const was = who.user?.id, now: Who = cleanWho(x);
    who = now; write(WHO, now.providers.length ? now : null);
    if (now.user && x?.run && typeof x.run === "object" && Array.isArray(x.run.events)) {
      const k = owned(now.user), mine = read<Session>(k), run: Session = x.run;
      const newer = !mine || run.started > mine.started || (run.started === mine.started && run.seed === mine.seed && size(run) > size(mine));
      if (newer && run.started > (read<number>(cleared(now.user)) ?? 0)) write(k, run);
    }
    if (late && (was !== now.user?.id || known?.providers.length !== now.providers.length)) location.reload();
  })().catch(() => {});
  await (known ? Promise.race([ask, new Promise((ok) => setTimeout(ok, 2500))]) : ask);
  late = true;
  syncAll();
}

export async function signIn(provider: string) {
  const r = await fetch("./api/auth/sign-in/social", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ provider, callbackURL: "/", errorCallbackURL: "/?gagal", disableRedirect: true }) });
  if (!r.ok) throw new Error(String(r.status));
  const raw = (await r.json())?.url;
  if (typeof raw !== "string") throw new Error("invalid redirect");
  const target = new URL(raw, location.origin);
  if (target.protocol !== "https:" && !(location.protocol === "http:" && target.origin === location.origin)) throw new Error("invalid redirect");
  location.href = target.href;
}
/** Ends the session on the server too. The run is taken off this device once the server has it: the next person may use the same phone. False without a connection. */
export async function signOut() {
  const me = who.user!, s = load();
  try {
    await practice.sendNow();
    const safe = !s?.events.length || (await deliver(me.name, s, me.id));
    const r = await fetch("./api/auth/sign-out", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    if (!r.ok) return false;
    await practice.forgetSent(owned(me));
    if (safe) { write(owned(me), null); write(cleared(me), null); }
  } catch { return false; }
  who = { ...who, user: null }; write(WHO, who);
  await practice.start();
  return true;
}

export async function login(raw: string) {
  const typed = clean(raw);
  if (!typed) return;
  const known = users.names.find((n) => id(shown(n)) === id(typed));
  let name = known ?? typed;
  if (!known) for (let i = 2; users.names.some((n) => id(n) === id(name)); i++) name = `${typed} ${i}`; // someone who changed their name still has their progress under this one
  // progress from before there were names goes to the first person who signs in
  if (!users.names.length) { const old = read<Session>(PROBE); if (old) { write(named(name), old); write(PROBE, null); } }
  users = { ...users, on: true, names: [name, ...users.names.filter((n) => n !== name)], ...(known || name === typed ? {} : { as: { ...users.as, [id(name)]: typed } }) };
  write(USERS, users);
  await practice.start();
}
/** Changes the name shown and keeps all progress. False: someone else on this device has that name. */
export function rename(raw: string): boolean {
  const typed = clean(raw), me = users.names[0];
  if (!typed || users.names.some((n) => n !== me && id(shown(n)) === id(typed))) return false;
  users = { ...users, as: { ...users.as, [id(me)]: typed } };
  write(USERS, users);
  return true;
}
/** Takes the current person off this device's list; returns where their first test is kept. */
export function forget(): string {
  const me = users.names[0], { [id(me)]: _, ...as } = users.as ?? {};
  clearDeck(`:${id(me)}`);
  users = { on: false, names: users.names.slice(1), as };
  write(USERS, users);
  return named(me);
}
export function logout() { users = { ...users, on: false }; write(USERS, users); void practice.start(); }

export const load = (): Session | null => { const k = key(); return k ? read<Session>(k) : null; };
export const save = (s: Session | null) => {
  const k = key(), me = account();
  if (!k) return;
  if (!s && me) { const old = read<Session>(k); if (old) write(cleared(me), old.started); }
  write(k, s);
  if (s) push(user()!, structuredClone(s), me?.id);
};
/** A new student does the first test before anything else. Someone who already practised without it is not locked out. */
export const needsTest = () => !!user() && !load()?.done && !practice.attempts().length && !practice.profile().seen;
/** Sends what is already on this device, for runs made offline or before results were collected. Never another account's run. */
const syncAll = () => {
  const me = account();
  if (me) { const s = load(); if (s) push(me.name, s, me.id, 0); }
  else if (!who.providers.length) for (const n of users.names) { const s = read<Session>(named(n)); if (s) push(shown(n), s, undefined, 0); }
};
