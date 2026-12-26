// What a saved run looks like: shared by the PC server (results-server.ts), Cloudflare (worker.ts) and the download (results-download.ts).
export interface Run { name: string; session: { seed: number; started: number; done: boolean; events: unknown[] } }
export const MAX_BYTES = 1.5e6; // a full run is around 0.1 MB; a D1 row holds at most 2 MB
const int = (x: unknown): x is number => Number.isSafeInteger(x);
/** Returns only the known fields; throws on anything that is not a run. */
export function readRun(x: any): Run {
  const s = x?.session, name = typeof x?.name === "string" ? x.name.trim().slice(0, 40) : "";
  if (!name || !int(s?.seed) || !int(s.started) || s.started < 0 || s.started > 4e12 || !Array.isArray(s.events) || !s.events.length || s.events.length > 500) throw new Error("bad result");
  return { name, session: { seed: s.seed, started: s.started, done: !!s.done, events: s.events } };
}
export function fileName({ name, session: s }: Pick<Run, "name" | "session">) {
  const slug = name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "tanpa-nama";
  return `${slug}_${new Date(s.started).toISOString().slice(0, 16).replace(/:/g, "")}_${Math.abs(s.seed)}.json`;
}

import type { Attempt, Profile } from "./src/learn/types.ts";
export const BATCH_BYTES = 128 * 1024, MAX_ATTEMPTS = 20000;
export const integer = (n: unknown, max = 4e12) => Number.isSafeInteger(n) && Number(n) >= 0 && Number(n) <= max;
export const str = (x: unknown, max = 256) => typeof x === "string" && x.length <= max;
export const key = (x: unknown) => typeof x === "string" && /^[\w.:-]{1,100}$/.test(x) && !(x in Object.prototype);
const list = (xs: any, check: (x: any) => boolean, max = 64) => Array.isArray(xs) && xs.length <= max && xs.every(check);
export const fields = (x: any, allowed: string) => !!x && typeof x === "object" && !Array.isArray(x) && Object.keys(x).every(k => allowed.split(" ").includes(k));
export function valid(ok: unknown): asserts ok { if (!ok) throw new Error("invalid"); }
export function displayName(x: any) {
  valid(str(x, 60) && x.trim() && !/[<>\p{Cc}\p{Cf}]/u.test(x));
  return x.trim() as string;
}
// Snapshots and kind-specific responses are bounded JSON trees. Never interpret
// uploaded figures or choice strings as markup, even on the same account.
function safe(x: any, depth = 0): boolean {
  if (depth > 9) return false;
  if (typeof x === "string") return str(x, 16384);
  if (x == null || typeof x === "boolean" || Number.isFinite(x)) return true;
  if (Array.isArray(x)) return list(x, y => safe(y, depth + 1), 256);
  return Object.keys(x).every(k => key(k) && safe(x[k], depth + 1));
}
const outcome = (x: string) => ["right", "wrong", "skip"].includes(x);
export function readAttempts(x: any): Attempt[] {
  valid(fields(x, "name user attempts") && list(x.attempts, a => {
    if (!fields(a, "id t q v item skills out first help tries ms mode labelled typed lines pick tag failed unknown stuck flagged ctx")) return false;
    const v = a.item;
    return key(a.id) && integer(a.t) && key(a.q) && integer(a.v, 100000) &&
      fields(v, "p f g st msg w a l un form pos bad o t m e ok lines fix items extra r x rows lo hi task") &&
      str(v.p, 8192) && ["a","o","e","lines","items","r","rows","lo","task"].some(k => k in v) &&
      (!("a" in v) || list(v.a, s => str(s, 4096))) && (!("o" in v) || list(v.o, s => str(s, 16384))) &&
      (!("st" in v) || list(v.st, s => fields(s, "d x a l k w q") && str(s.x, 4096) && str(s.d, 4096))) &&
      list(a.skills, key) && a.skills.length && outcome(a.out) && outcome(a.first) &&
      integer(a.help, 6) && integer(a.tries, 100000) && integer(a.ms, 31 * 86400000) &&
      ["guided","practice","detour","review","check","test","fix","mock","shared"].includes(a.mode) && typeof a.labelled === "boolean" &&
      (a.typed === undefined || list(a.typed, s => str(s, 4096))) &&
      (a.lines === undefined || list(a.lines, l => fields(l, "l x") && str(l.l, 1024) && str(l.x, 4096), 128)) &&
      (a.failed === undefined || list(a.failed, key)) && (a.tag === undefined || a.tag === "" || key(a.tag)) &&
      (a.stuck === undefined || ["start","question","algebra","rule"].includes(a.stuck)) &&
      ["unknown","flagged","ctx"].every(k => a[k] === undefined || str(a[k], 4096)) && safe(a) &&
      new TextEncoder().encode(JSON.stringify(a)).length <= 32768;
  }, 40) && x.attempts.length);
  return x.attempts;
}
export function readProfile(x: any): { profile: Profile; profileAt: number } {
  valid(fields(x, "name user profile profileAt") && integer(x.profileAt, Date.now() + 86400000) && x.profileAt > 0);
  const p = x.profile;
  valid(fields(p, "target week minutes seen hide share") && (p.week === undefined || integer(p.week, 7)) &&
    (p.minutes === undefined || integer(p.minutes, 1440)) && (p.seen === undefined || typeof p.seen === "boolean") &&
    (p.hide === undefined || list(p.hide, key, 256)) && (p.share === undefined || (p.share && typeof p.share === "object" && !Array.isArray(p.share) &&
      Object.keys(p.share).length <= 64 && Object.keys(p.share).every(k => key(k) && typeof p.share[k] === "boolean"))));
  const t = p.target;
  if (t !== undefined) valid(fields(t, "paper title topics date") && list(t.topics, key, 256) && (t.title === undefined || str(t.title)) &&
    (t.paper === undefined || key(t.paper)) && (t.date === undefined || (str(t.date, 10) && /^\d{4}-\d\d-\d\d$/.test(t.date) && new Date(t.date).toISOString().startsWith(t.date))));
  return { profile: p, profileAt: x.profileAt };
}
