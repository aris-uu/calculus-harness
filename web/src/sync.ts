// Sends a copy of each run to where the app is served from: this PC (results-server.ts) or Cloudflare (worker.ts). The copy on the device stays the main one.
import type { Session } from "./store.ts";
import { prefix } from "../server/delta.ts";

/** user: the account it belongs to; the server refuses it when someone else is signed in by now. */
interface Item { name: string; session: Session; user?: string }

// Only retain lengths. Recomputing the prefix on the current run detects
// edits and stale acknowledgements without keeping another copy of events.
const offsets = new Map<string, [number, number]>();
const runKey = (x: Item) => JSON.stringify([x.user ?? null, x.name, x.session.started, x.session.seed]);
async function post(x: Item) {
  const k = runKey(x), offset = offsets.get(k), s = x.session;
  const send = (session: Session, base?: string) => fetch("./api/results", { method: "POST",
    headers: { "content-type": "application/json" }, body: JSON.stringify({ ...x, session, base }) });
  let result: Response | undefined;
  if (offset && globalThis.crypto?.subtle && s.events.length >= offset[0] && (s.quick?.length ?? 0) >= offset[1]) {
    result = await send({ ...s, events: s.events.slice(offset[0]), quick: s.quick?.slice(offset[1]) },
      await prefix(s, ...offset));
  }
  if (!result || result.status === 409 || result.status === 400) result = await send(s);
  if (result.status === 204) {
    if (s.done) offsets.delete(k);
    else offsets.set(k, [s.events.length, s.quick?.length ?? 0]);
  }
  return result;
}
const waiting = new Map<string, Item>();
let timer = 0, busy = false, off = false, wait = 15e3;
export function push(name: string, session: Session, user?: string, delay = 400) {
  if (off || deleting || !session.events.length) return;
  waiting.set(runKey({ user, name, session }), { name, session, user });
  clearTimeout(timer); timer = window.setTimeout(send, delay);
}
/** Sends one run now. True once the server has it. */
export const deliver = async (name: string, session: Session, user?: string) => (await post({ name, session, user })).status === 204;
async function send() {
  if (busy || deleting) return;
  busy = true;
  for (const [k, x] of [...waiting]) {
    if (deleting || !waiting.has(k)) break;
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

import { account, forget, user } from "./store.ts";
import { drain } from "../server/queue.ts";
import { L } from "./i18n.ts";
import * as log from "./learn/log.ts";
import { loadGraph } from "./data.ts";
import { summarize, type Room } from "./class-data.ts";

export async function classRequest<T>(action?: string, data: object = {}, id = account()?.id): Promise<T> {
  if (!id || id !== account()?.id) throw new Error("401");
  const r = await fetch("./api/classes", {
    cache: "no-store", headers: { "content-type": "application/json", "x-account": id },
    ...(action ? { method: "POST", body: JSON.stringify({ ...data, action, user: id }) } : {}),
  });
  if (!r.ok || id !== account()?.id) throw new Error(String(r.status));
  const result = r.status === 204 ? undefined : await r.json();
  if (id !== account()?.id) throw new Error("401");
  return result as T;
}
export async function mySummary() {
  const g = await loadGraph();
  const { learner } = await import("./learn/model.ts");
  return summarize(g, await learner(g), log.attempts());
}

let retry = 0, pause = 5000, running: Promise<void> | undefined, dirty = false;
let deleting = false, draftAt = 0;
let current = "", sentAt = 0, joined: boolean | undefined, previous = "";
export function membershipChanged() { joined = undefined; previous = ""; schedule(); }
function schedule(delay = 1200) {
  clearTimeout(retry);
  retry = window.setTimeout(() => void sync(false), delay);
}

class RateLimit extends Error {
  until: number;
  constructor(response: Response) {
    super("429");
    const seconds = Number(response.headers.get("retry-after"));
    this.until = Date.now() + (seconds > 0 && Number.isFinite(seconds) ? seconds : 40) * 1000;
  }
}

async function transfer(pull: boolean) {
  const id = account()?.id, name = user();
  if (!name || deleting) return;
  const who = id ? { user: id } : { name }, key = JSON.stringify(who);
  if (current !== key) {
    current = key; draftAt = sentAt = 0; joined = undefined; previous = ""; pull = true;
  }
  const check = () => {
    if (deleting || id !== account()?.id || user() !== name) throw new Error("account changed");
  };
  async function request(path: string, body?: object) {
    check();
    const r = await fetch("./api/" + path, {
      cache: "no-store", headers: { "content-type": "application/json", ...(id ? { "x-account": id } : {}) },
      ...(body ? { method: path === "profile" ? "PUT" : "POST", body: JSON.stringify({ ...who, ...body }) } : {}),
    });
    check();
    if (path === "attempts" && body && r.status === 429) throw new RateLimit(r);
    if (body ? r.status !== 204 : !r.ok || !r.headers.get("content-type")?.includes("application/json")) throw new Error(String(r.status));
    if (!body) { const x = await r.json(); check(); return x; }
  }
  if (pull && id) {
    const p = await request("profile");
    check();
    if (p.profileAt) {
      log.merge([], p.profile, p.profileAt);
      sentAt = p.profileAt;
      log.markSent([], sentAt);
    }
    const d = await request("draft");
    check();
    draftAt = d.at;
    if (d.at) log.mergeSession(d.session,d.at);
    for (;;) {
      const since = log.cursor();
      const page = await request("attempts?since=" + since);
      check();
      if (!page.attempts.length) break;
      if (page.since <= since) throw new Error("Non-advancing attempt page");
      await log.importPage(page.attempts, page.since);
      check();
      if (!page.more) break;
    }
  }
  check();
  const at = log.profileAt();
  if (at > sentAt) {
    await request("profile", { profile: log.profile(), profileAt: at });
    check(); sentAt = at; log.markSent([], at);
  }
  if (Date.now() >= (id ? log.ratePause() : log.capacityPause())) {
    try {
      await drain(log.pending(), async attempts => { await request("attempts", { attempts }); },
        ids => { check(); log.markSent(ids); });
      if (log.capacityPause()) log.pauseUploads(0);
      if (log.ratePause()) log.deferUploads(0);
    } catch (e) {
      check();
      if (id && e instanceof RateLimit) log.deferUploads(e.until);
      else if (!id && e instanceof Error && e.message === "409") {
        log.pauseUploads(Date.now() + 86400000);
        alert(L("Penyimpanan latihan di server penuh. Jawaban baru hanya tersimpan di perangkat ini. Jangan hapus data situs. Hubungi pengelola.",
          "Practice storage is full. New answers are only on this device. Keep your site data and contact the administrator."));
      } else throw e;
    }
  }
  if (!id) return;
  check();
  const stamp = log.sessionAt();
  if (stamp > draftAt) {
    await request("draft", { at: stamp, session: log.session() });
    check(); draftAt = stamp;
  }
  if (joined === undefined || pull) {
    const { rooms } = await classRequest<{ rooms: Room[] }>(undefined, {}, id);
    joined = rooms.some(r => !r.owner);
  }
  check();
  if (joined) {
    const summary = await mySummary(), snapshot = JSON.stringify(summary);
    if (snapshot !== previous) {
      await classRequest("summary", { summary }, id);
      previous = snapshot;
    }
  }
}

async function sync(pull = true): Promise<void> {
  if (deleting) return;
  if (running) {
    if (!pull) { dirty = true; return; }
    await running;
    return sync(true);
  }
  clearTimeout(retry);
  running = transfer(pull).then(() => {
    pause = 5000;
    if (dirty) schedule();
    else if (account() && log.ratePause() && log.pending().length) schedule(Math.max(0, log.ratePause() - Date.now()));
  }, () => {
    clearTimeout(retry);
    retry = window.setTimeout(() => void sync(true), pause);
    pause = Math.min(600000, pause * 2);
  }).finally(() => { running = undefined; dirty = false; });
  return running;
}
queueMicrotask(() => {
  log.installSync(sync);
  addEventListener("focus", () => { if (account()) void sync(); });
  log.changed(() => { if (running) dirty = true; else schedule(); });
  addEventListener("online", () => void sync());
});

export async function wipe(): Promise<boolean> {
  const id = account()?.id, name = user();
  if (!name || deleting) return false;
  deleting = true;
  try {
    await running;
    if (id !== account()?.id || name !== user()) return false;
    if (id) {
      const r = await fetch("./api/wipe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ user: id }) });
      if (r.status === 409) alert(L("Kelasmu masih punya anggota. Hapus kelasnya dulu.", "Your class still has members. Delete the class first."));
      if (r.status !== 204 || id !== account()?.id) return false;
    }
    clearTimeout(retry);
    for (const [k,x] of waiting) if (id ? x.user === id : !x.user && name === x.name) waiting.delete(k);
    if (!await log.clearLocal()) return false;
    const key = id ? "calc-trainer.probe.v1@" + id : forget();
    localStorage.removeItem(key);
    if (id) {
      localStorage.removeItem(key + ".cleared");
      localStorage.removeItem("calc-trainer.account.v1");
    }
    offsets.clear();
    current = "";
    return true;
  } catch { return false; }
  finally { deleting = false; }
}

if (import.meta.env?.PROD && "serviceWorker" in navigator) {
  let controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (controlled) { log.flush(); location.reload(); }
    controlled = true;
  });
  void navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then(async () => {
    const registration = await navigator.serviceWorker.ready;
    addEventListener("online", () => void registration.update().catch(() => {}));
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
