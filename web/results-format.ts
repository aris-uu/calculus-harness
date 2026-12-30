// What a saved run looks like: shared by the PC server (results-server.ts), Cloudflare (worker.ts) and the download (results-download.ts).
export interface Run { name: string; session: { seed: number; started: number; done: boolean; calc?: 1; events: unknown[]; quick?: unknown[]; paced?: 1 } }
/** Grows with every answer: of two copies of a run, the larger one is the later one. */
export const size = (s: { events: unknown[]; quick?: unknown[]; paced?: 1 }) => s.events.length + (s.quick?.length ?? 0) + (s.paced ? 1 : 0);
export const MAX_BYTES = 1.5e6; // a full run is around 0.1 MB; a D1 row holds at most 2 MB
const int = (x: unknown): x is number => Number.isSafeInteger(x);
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const WINDOWS_RESERVED = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
const plain = (x: unknown): x is Record<string, any> =>
  !!x && typeof x === "object" && !Array.isArray(x) && (Object.getPrototypeOf(x) === Object.prototype || Object.getPrototypeOf(x) === null);
/** Returns only the known fields; throws on anything that is not a run. */
export function readRun(x: any, suffix = false): Run {
  valid(fields(x,"user name session") && (x.user === undefined || key(x.user)) &&
    fields(x.session,"seed started done calc events quick paced") && (x.session.calc === undefined || x.session.calc === 1) && (x.session.paced === undefined || x.session.paced === 1) && str(x.name,256));
  const s = x?.session, name = typeof x?.name === "string" ? x.name.trim().slice(0, 40) : "";
  if (!name || !int(s?.seed) || !int(s.started) || s.started < 0 || s.started > 4e12 || !Array.isArray(s.events) || (!suffix && !s.events.length) || s.events.length > 500) throw new Error("bad result");
  valid(typeof s.done === "boolean" && s.events.every((e: any) => fields(e,"q uses out guess tag passed ms think v item typed choice") &&
    key(e.q) && safe(e) && (e.uses === undefined || list(e.uses,key)) && (e.out === undefined || outcome(e.out)) &&
    (e.guess === undefined || Number.isFinite(e.guess) && e.guess >= 0 && e.guess <= 1) &&
    (e.ms === undefined || Number.isFinite(e.ms) && e.ms >= 0) && (e.think === undefined || Number.isFinite(e.think) && e.think >= 0) && (e.v === undefined || integer(e.v)) &&
    (e.passed === undefined || list(e.passed,key)) && (e.tag === undefined || key(e.tag)) && (e.typed === undefined || list(e.typed,t => str(t,4096))) && (e.choice === undefined || integer(e.choice,255)) &&
    (e.item === undefined || variant(e.item) && (Object.hasOwn(e.item, "a") || Object.hasOwn(e.item, "o")))));
  valid(s.quick === undefined || Array.isArray(s.quick) && s.quick.length <= 60 && s.quick.every((e: any) => fields(e,"q v out ms think t") &&
    key(e.q) && integer(e.v) && outcome(e.out) && [e.ms, e.think, e.t].every((n) => Number.isFinite(n) && n >= 0)));
  return { name, session: { seed: s.seed, started: s.started, done: !!s.done, ...(s.calc ? { calc: 1 as const } : {}), events: s.events, ...(s.quick ? { quick: s.quick } : {}), ...(s.paced ? { paced: 1 as const } : {}) } };
}
export function fileName({ name, session: s }: Pick<Run, "name" | "session">) {
  valid(typeof name === "string" && int(s?.started) && s.started >= 0 && s.started <= 4e12 && int(s?.seed));
  let slug = name.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "tanpa-nama";
  if (WINDOWS_RESERVED.test(slug)) slug = `_${slug}`;
  return `${slug}_${new Date(s.started).toISOString().slice(0, 16).replace(/:/g, "")}_${Math.abs(s.seed)}.json`;
}

import type { Attempt, Profile } from "./src/learn/types.ts";
export const BATCH_BYTES = 128 * 1024, MAX_ATTEMPTS = 20000;
export const integer = (n: unknown, max = 4e12) => Number.isSafeInteger(n) && Number(n) >= 0 && Number(n) <= max;
export const str = (x: unknown, max = 256) => typeof x === "string" && x.length <= max;
export const key = (x: unknown) => typeof x === "string" && /^[\w.:-]{1,100}$/.test(x) && !FORBIDDEN_KEYS.has(x) && !(x in Object.prototype);
const list = (xs: any, check: (x: any) => boolean, max = 64) => Array.isArray(xs) && xs.length <= max && xs.every(check);
export const fields = (x: any, allowed: string) => {
  if (!plain(x)) return false;
  const allow = allowed.split(" ");
  return Object.keys(x).every(k => !FORBIDDEN_KEYS.has(k) && allow.includes(k));
};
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
  if (!plain(x)) return false;
  const ks = Object.keys(x);
  return ks.length <= 256 && ks.every(k => key(k) && safe(x[k], depth + 1));
}
const outcome = (x: string) => ["right", "wrong", "skip"].includes(x);
const numPair = (x: unknown) => Array.isArray(x) && x.length === 2 && x.every(n => typeof n === "number" && Number.isFinite(n));
const plotSpec = (g: any) => fields(g, "x y pi fns pts sliders tangent secant fill rects vlines hlines") && numPair(g.x) && numPair(g.y) && (g.pi === undefined || g.pi === 1);
function variant(v: any) {
  const strings = (xs: any) => list(xs,s => str(s,16384));
  if (!fields(v,"p f g st hints msg w a l un form pos bad o t m e ok lines fix items extra r x rows lo hi task") ||
    !str(v.p,8192) || (v.f !== undefined && !str(v.f,16384)) || (v.g !== undefined && !plotSpec(v.g)) || (v.msg !== undefined && !str(v.msg,8192)) ||
    (v.hints !== undefined && !list(v.hints, s => str(s, 4096), 16)) ||
    (v.st !== undefined && !list(v.st, s => fields(s, "d x a l k w q b ba m") && str(s.x, 4096) && str(s.d, 4096) &&
      ["a", "l", "k", "w", "q", "b"].every(k => s[k] === undefined || str(s[k], 4096)) &&
      (s.ba === undefined || list(s.ba, t => str(t, 4096), 16)) &&
      (s.m === undefined || s.m === 1))) || (v.l !== undefined && !strings(v.l)) ||
    (v.bad !== undefined && !list(v.bad,b => Array.isArray(b) && b.length >= 2 && b.length <= 4 && strings(b.slice(0,3)) && (b.length < 4 || list(b[3],key))))) return false;
  if (Object.hasOwn(v, "a")) return strings(v.a) && v.a.length > 0;
  if (Object.hasOwn(v, "o")) return strings(v.o) && v.o.length > 1;
  if (Object.hasOwn(v, "e")) return str(v.e,8192) && strings(v.ok);
  if (Object.hasOwn(v, "lines")) return strings(v.lines) && integer(v.ok,v.lines.length-1) && str(v.fix,4096);
  if (Object.hasOwn(v, "items")) return strings(v.items) && (v.extra === undefined || strings(v.extra));
  if (Object.hasOwn(v, "r")) return strings(v.r) && strings(v.l);
  if (Object.hasOwn(v, "rows")) return strings(v.x) && list(v.rows,r => fields(r,"l s z") && str(r.l) && str(r.s) && str(r.z));
  if (Object.hasOwn(v, "lo")) return Number.isFinite(v.lo) && Number.isFinite(v.hi) && list(v.ok,i => Array.isArray(i) && i.length === 4 &&
    i.slice(0,2).every(n => n === null || Number.isFinite(n)) && i.slice(2).every(n => typeof n === "boolean"));
  return !!v.g && plotSpec(v.g) && fields(v.task, "t x y tol ok at cuts") && ["point","x","slope","region"].includes(v.task.t);
}
export function readAttempts(x: any): Attempt[] {
  valid(fields(x, "name user attempts") && list(x.attempts, a => {
    if (!fields(a, "id t q v item skills out first help tries ms mode labelled typed lines pick tag passed failed unknown stuck flagged ctx think pace")) return false;
    const v = a.item;
    return key(a.id) && integer(a.t) && key(a.q) && integer(a.v, 100000) &&
      variant(v) &&
      list(a.skills, key) && a.skills.length && outcome(a.out) && outcome(a.first) &&
      integer(a.help, 6) && integer(a.tries, 100000) && integer(a.ms, 31 * 86400000) &&
      modes.includes(a.mode) && typeof a.labelled === "boolean" &&
      (a.typed === undefined || list(a.typed, s => str(s, 4096))) &&
      (a.lines === undefined || list(a.lines, l => fields(l, "l x") && str(l.l, 1024) && str(l.x, 4096), 128)) &&
      (a.passed === undefined || list(a.passed, key)) && (a.failed === undefined || list(a.failed, key)) && (a.tag === undefined || a.tag === "" || key(a.tag)) &&
      (a.stuck === undefined || ["start","question","algebra","rule"].includes(a.stuck)) &&
      (a.think === undefined || integer(a.think, 31 * 86400000)) &&
      (a.pace === undefined || list(a.pace, p => Array.isArray(p) && p.length === 2 && key(p[0]) && integer(p[1], 31 * 86400000))) &&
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
    (p.hide === undefined || list(p.hide, key, 256)) && (p.share === undefined || (plain(p.share) &&
      Object.keys(p.share).length <= 64 && Object.keys(p.share).every(k => key(k) && typeof p.share[k] === "boolean"))));
  const t = p.target;
  if (t !== undefined) valid(fields(t, "paper title topics date") && list(t.topics, key, 256) && (t.title === undefined || str(t.title)) &&
    (t.paper === undefined || key(t.paper)) && (t.date === undefined || (str(t.date, 10) && /^\d{4}-\d\d-\d\d$/.test(t.date) && Number.isFinite(Date.parse(t.date)) && new Date(t.date).toISOString().startsWith(t.date))));
  return { profile: p, profileAt: x.profileAt };
}
const modes = ["guided","practice","detour","review","check","test","fix","mock","shared","warm"];
const question = (a: any) => key(a.q) && integer(a.v,100000);
function activity(a: any) {
  if (!fields(a,"t q v skill skills mode labelled blanks supplied why") ||
    (a.supplied !== undefined && !list(a.supplied,key))) return false;
  if (a.t === "learn") return key(a.skill);
  if (a.t === "warmed") return list(a.skills,key);
  if (!question(a)) return false;
  return a.t === "guided" ? key(a.skill) && list(a.blanks,i => integer(i,255)) :
    a.t === "problem" && list(a.skills,key) && modes.includes(a.mode) && typeof a.labelled === "boolean";
}
function draft(d: any) {
  return fields(d,"lines at value part help steps tries ms first failed more think pace") &&
    list(d.lines,l => fields(l,"l x") && str(l.l,1024) && str(l.x,4096),128) &&
    integer(d.at,256) && integer(d.help,6) && integer(d.tries) && integer(d.steps) && integer(d.ms) &&
    (d.failed === undefined || list(d.failed,key)) && (d.first === undefined || ["right","wrong"].includes(d.first)) &&
    (d.think === undefined || integer(d.think, 31 * 86400000)) &&
    (d.pace === undefined || list(d.pace, p => Array.isArray(p) && p.length === 2 && key(p[0]) && integer(p[1], 31 * 86400000))) &&
    (d.more === undefined || fields(d.more,"card reached hintAt stuck flagged tag passed unknown missed declined key marked typed shown rows"));
}
export function readDraft(x: any) {
  valid(fields(x,"user at session") && integer(x.at,Date.now()+86400000) && x.at > 0);
  if (x.session !== null) practice(x.session);
}
/** paused: mocks on hold inside another session, never deeper than one level. */
function practice(s: any, held = false) {
  valid(s && typeof s === "object" && (!held || s.mock) && (s.paused === undefined || (!held && Array.isArray(s.paused) && s.paused.length <= 32)));
  for (const p of s.paused ?? []) practice(p,true);
  valid(fields(s,"id goal minutes started ms done now open draft ended mock paused queue taskStart taskMs run bar left") && safe({ ...s, paused: null }) && key(s.id) &&
    integer(s.minutes,1440) && integer(s.started) && integer(s.ms) && (s.ended === undefined || typeof s.ended === "boolean") &&
    (s.now === null || activity(s.now)) && (s.draft === undefined || draft(s.draft)) &&
    list(s.done,d => fields(d,"a attempt") && activity(d.a) && (d.attempt === undefined || key(d.attempt)),256) &&
    list(s.open,o => fields(o,"a draft skill left n") && (o.n === undefined || integer(o.n)) && activity(o.a) && draft(o.draft) && key(o.skill) && list(o.left,activity),2));
  const g = s.goal;
  valid(fields(g,"t id paper lost minutes") && (["today","review"].includes(g.t) ||
    (g.t === "fix" && key(g.paper) && list(g.lost,key)) ||
    (["task","topic","skill","paper","cram","test","mock","warm"].includes(g.t) &&
      typeof g.id === "string" && /^[\w:-]+([/,][\w:-]+)*$/.test(g.id) && (g.t !== "cram" || integer(g.minutes,1440)))));
  if (s.queue !== undefined) valid(list(s.queue,t => fields(t,"id kind skills topic minutes done why") &&
    str(t.id) && ["lesson","repair","review","mix","fix","warm"].includes(t.kind) && list(t.skills,key) &&
    (t.topic === undefined || key(t.topic)) && Number.isFinite(t.minutes) && t.minutes >= 0 && typeof t.done === "boolean"));
  for (const [n, max] of [[s.bar,1],[s.left,100000]]) if (n !== undefined) valid(typeof n === "number" && n >= 0 && n <= max);
  for (const n of [s.taskStart,s.taskMs]) if (n !== undefined) valid(integer(n));
  const r = s.run;
  if (r !== undefined) valid(fields(r,"wins fast misses count guided need learnt known test stage repair") &&
    list(r.wins,w => str(w)) && [r.fast,r.misses,r.count,r.guided,r.need].every(n => integer(n)) &&
    [r.learnt,r.known,r.test].every(v => v === undefined || typeof v === "boolean") &&
    (r.stage === undefined || ["retry","step","repair","fresh","end"].includes(r.stage)) && (r.repair === undefined || key(r.repair)));
  const m = s.mock;
  if (m !== undefined) valid(fields(m,"items drafts hide") && (m.hide === undefined || typeof m.hide === "boolean") &&
    list(m.items,i => fields(i,"q v skills pts") && question(i) && list(i.skills,key) && Number.isFinite(i.pts)) &&
    list(m.drafts,d => d === null || draft(d)) && m.items.length === m.drafts.length);
}
