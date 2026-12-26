// Sends a copy of each run to where the app is served from: this PC (results-server.ts) or Cloudflare (worker.ts). The copy on the device stays the main one.
import type { Session } from "./store.ts";

/** user: the account it belongs to; the server refuses it when someone else is signed in by now. */
interface Item { name: string; session: Session; user?: string }
const post = (x: Item) => fetch("./api/results", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(x) });
const waiting = new Map<string, Item>();
let timer = 0, busy = false, off = false, wait = 15e3;
export function push(name: string, session: Session, user?: string, delay = 400) {
  if (off || !session.events.length) return;
  waiting.set(`${user ?? name}/${session.started}`, { name, session, user });
  clearTimeout(timer); timer = window.setTimeout(send, delay);
}
/** Sends one run now. True once the server has it. */
export const deliver = async (name: string, session: Session, user?: string) => (await post({ name, session, user })).status === 204;
async function send() {
  if (busy) return;
  busy = true;
  for (const [k, x] of [...waiting]) {
    try {
      const r = await post(x);
      if (r.status === 404 || r.status === 405) { off = true; waiting.clear(); break; } // hosted as a plain static site
      if (r.status === 429 || r.status >= 500) break; // busy or over the daily limit: try later
      wait = 15e3;
      if (waiting.get(k) === x) waiting.delete(k);
    } catch { break; } // offline: stays waiting for the next answer, reconnection or visit
  }
  busy = false;
  if (waiting.size) { clearTimeout(timer); timer = window.setTimeout(send, wait); wait = Math.min(wait * 2, 600e3); }
}
addEventListener("online", () => void send());

import { account, user } from "./store.ts";
import type { Attempt, Learner, Profile } from "./learn/types.ts";
import { loadGraph, type Graph } from "./data.ts";
import { summarize, type Room } from "./class-data.ts";

interface Log {
  attempts(): Attempt[];
  pending(): Attempt[];
  profile(): Profile;
  profileAt(): number;
  markSent(ids: string[], at?: number): void;
  merge(rows: Attempt[], profile?: Profile | null, at?: number): void;
  changed(fn: () => void): () => void;
  installSync(fn: () => Promise<unknown>): void;
}
// Optional in probe-only builds. Bind after the store/log module cycle has initialized.
const log = Object.values(import.meta.glob<Log>("./learn/log.ts", { eager: true }))[0];
const model = Object.values(import.meta.glob<{ learner(g: Graph): Promise<Pick<Learner,"state"|"topic">> }>("./learn/model.ts"))[0];

export async function classRequest<T>(action?: string, data: object = {}, id = account()?.id): Promise<T> {
  if (!id || id !== account()?.id) throw new Error("401");
  const r = await fetch("./api/classes", {
    cache: "no-store", headers: { "content-type": "application/json", "x-account": id },
    ...(action ? { method: "POST", body: JSON.stringify({ ...data, action, user: id }) } : {}),
  });
  if (!r.ok || id !== account()?.id) throw new Error(String(r.status));
  return r.status === 204 ? undefined as T : r.json();
}
export async function mySummary() {
  if (!log || !model) return;
  const g = await loadGraph();
  return summarize(g, await (await model()).learner(g), log.attempts());
}

let retry = 0, pause = 5000, running: Promise<void> | undefined, dirty = false;
let current = "", cursor = 0, sentAt = 0, joined: boolean | undefined, previous = "";
export function membershipChanged() { joined = undefined; previous = ""; schedule(); }
function schedule(delay = 1200) {
  if (!log) return;
  clearTimeout(retry);
  retry = window.setTimeout(() => void sync(false), delay);
}

async function transfer(pull: boolean) {
  const id = account()?.id, name = user();
  if (!name) return;
  const who = id ? { user: id } : { name }, key = JSON.stringify(who);
  if (current !== key) {
    current = key; cursor = sentAt = 0; joined = undefined; previous = ""; pull = true;
  }
  const check = () => {
    if (id !== account()?.id || user() !== name) throw new Error("account changed");
  };
  async function request(path: string, body?: object) {
    check();
    const r = await fetch("./api/" + path, {
      cache: "no-store", headers: { "content-type": "application/json", ...(id ? { "x-account": id } : {}) },
      ...(body ? { method: path === "profile" ? "PUT" : "POST", body: JSON.stringify({ ...who, ...body }) } : {}),
    });
    check();
    if (body ? r.status !== 204 : !r.ok || !r.headers.get("content-type")?.includes("application/json")) throw new Error(String(r.status));
    if (!body) { const x = await r.json(); check(); return x; }
  }
  if (pull && id) {
    const p = await request("profile");
    if (p.profileAt) {
      log.merge([], p.profile, p.profileAt);
      sentAt = p.profileAt;
      log.markSent([], sentAt);
    }
    for (;;) {
      const page = await request("attempts?since=" + cursor);
      if (page.attempts.length) log.merge(page.attempts);
      cursor = page.since;
      if (!page.more) break;
    }
  }
  const at = log.profileAt();
  if (at > sentAt) {
    await request("profile", { profile: log.profile(), profileAt: at });
    check(); sentAt = at; log.markSent([], at);
  }
  const pending = log.pending(), encoder = new TextEncoder();
  for (let i = 0; i < pending.length;) {
    let size = 0;
    const attempts: Attempt[] = [];
    while (i < pending.length && attempts.length < 40) {
      size += encoder.encode(JSON.stringify(pending[i])).length + 1;
      if (attempts.length && size > 126000) break;
      attempts.push(pending[i++]);
    }
    await request("attempts", { attempts });
    check(); log.markSent(attempts.map(a => a.id));
  }
  if (!id || !model) return;
  if (joined === undefined || pull) {
    const { rooms } = await classRequest<{ rooms: Room[] }>(undefined, {}, id);
    joined = rooms.some(r => !r.owner);
  }
  if (joined) {
    const summary = await mySummary(), snapshot = JSON.stringify(summary);
    if (snapshot !== previous) {
      await classRequest("summary", { summary }, id);
      previous = snapshot;
    }
  }
}

async function sync(pull = true): Promise<void> {
  if (running) {
    if (!pull) { dirty = true; return; }
    await running;
    return sync(true);
  }
  clearTimeout(retry);
  running = transfer(pull).then(() => {
    pause = 5000;
    if (dirty) schedule();
  }, () => {
    clearTimeout(retry);
    retry = window.setTimeout(() => void sync(true), pause);
    pause = Math.min(600000, pause * 2);
  }).finally(() => { running = undefined; dirty = false; });
  return running;
}
if (log) queueMicrotask(() => {
  log.installSync(sync);
  log.changed(() => { if (running) dirty = true; else schedule(); });
  addEventListener("online", () => void sync());
});

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  void navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then(async () => {
    const registration = await navigator.serviceWorker.ready;
    const warm = () => {
      const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string; type?: string } }).connection;
      if (navigator.onLine && !net?.saveData && net?.type !== "cellular" && (!net?.effectiveType || net.effectiveType === "4g"))
        registration.active?.postMessage("warm");
    };
    if ("requestIdleCallback" in window) requestIdleCallback(warm);
    else setTimeout(warm, 4000);
    addEventListener("online", warm);
  }).catch(() => { /* still usable without persistent storage */ });
}
