// One row per attempt, with a separate acknowledgement bit. All IndexedDB
// read/modify/write operations run inside a single transaction across tabs.
import type { Session as Probe } from "../store.ts";
import type { Attempt, Day, Profile, Session } from "./types.ts";

interface Meta {
  profile: Profile; at: number; sent: number;
  day: Day | null; later: string[]; cursor?: number; fullUntil?: number; rateUntil?: number;
}
interface Entry { a: Attempt; sent: boolean }
// IndexedDB v1 rows have an inline item. New rows refer to an immutable
// position in the owner's (question, variant) bucket, even after edits.
type StoredEntry = Entry | { a: Omit<Attempt, "item">; version: number; sent: boolean };
interface Bucket { q: string; v: number; items: Attempt["item"][] }
const bucketId = (a: Pick<Attempt, "q" | "v">) => JSON.stringify([a.q, a.v]);
function expand(rows: StoredEntry[], items: Bucket[]): Entry[] {
  const buckets = new Map(items.map(b => [bucketId(b), b.items]));
  return rows.map(row => {
    if (!("version" in row)) return row;
    const item = buckets.get(bucketId(row.a))?.[row.version];
    if (!item) throw new Error("Missing practice snapshot");
    return { a: { ...row.a, item }, sent: row.sent };
  });
}
interface DraftRow { at: number; tab: string; session: Session | null }
function empty() {
  const meta: Meta = { profile: {}, at: 0, sent: 0, day: null, later: [] };
  return { meta, cursor: 0, checkpoint: undefined as unknown, pending: new Set<string>(), list: [] as Attempt[], rows: new Map<string, Entry>(), session: null as Session | null, at: 0 };
}
type Copy = ReturnType<typeof empty>;
const people = new Map<string, Copy>();
let current = empty(), person: string | null = null;
let identify: () => string | null = () => null;
export let probe: () => Probe | null = () => null;
export function identity(key: typeof identify, load: typeof probe) { identify = key; probe = load; }

let sync: (() => Promise<unknown>) | undefined;
export function installSync(send: () => Promise<unknown>) { sync = send; }
const listeners = new Set<() => void>();
export function changed(f: () => void) { listeners.add(f); return () => { listeners.delete(f); }; }
function notify() { for (const f of listeners) f(); }

export const attempts = () => current.list.slice();
/** Append-only in time order. Replaced on a switch or an out-of-order import, for incremental replay. */
export const history = (): readonly Attempt[] => current.list;
export const pending = () => Array.from(current.pending, id => current.rows.get(id)!.a);
// Only a cold read or pages actually received by this tab can advance it.
// A profile update from another tab may carry a newer durable cursor.
export const cursor = () => current.cursor;
export const ratePause = () => current.meta.rateUntil ?? 0;
export function deferUploads(until: number) {
  write([], m => ({ ...m, rateUntil: until }));
}
export const capacityPause = () => current.meta.fullUntil ?? 0;
export function pauseUploads(until: number) {
  write([], m => ({ ...m, fullUntil: until }));
}

// A separate key keeps the replay cache out of ordinary profile updates.
export function takeCheckpoint() {
  const value = current.checkpoint;
  current.checkpoint = undefined;
  return value;
}
export function saveCheckpoint(value: unknown) {
  if (!db || !person) return;
  try { db.transaction("meta", "readwrite").objectStore("meta").put(value, [person, "replay"]); }
  catch { /* optional cache */ }
}
export const profile = () => current.meta.profile;
export const profileAt = () => current.meta.at;
export const day = () => current.meta.day;
export const session = () => current.session;
/** When the session last changed, on whichever device. */
export const sessionAt = () => current.at;
export const deferred = () => current.meta.later;

const name = "calc-trainer.practice.v1";
let db: IDBDatabase | undefined, opened: Promise<void> | undefined;
let channel: BroadcastChannel | undefined;
const range = (key: string) => IDBKeyRange.bound([key], [key, []]);
function connect() {
  return new Promise<void>((resolve) => {
    try {
      const req = indexedDB.open(name, 2);
      req.onupgradeneeded = () => {
        for (const store of ["meta", "entries", "drafts", "items"])
          if (!req.result.objectStoreNames.contains(store)) req.result.createObjectStore(store);
      };
      req.onerror = req.onblocked = () => resolve();
      req.onsuccess = () => {
        db = req.result;
        db.onversionchange = () => { db?.close(); db = undefined; };
        try {
          if (typeof window !== "undefined") {
            channel = new BroadcastChannel(name);
            channel.onmessage = e => receive(e.data);
          }
        } catch { /* transactions still serialize across tabs */ }
        resolve();
      };
    } catch { resolve(); } // storage blocked
  });
}

interface Change { key: string; rows?: Entry[]; meta?: Meta; clear?: boolean }
function receive(msg: unknown) {
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) return;
  const { key, rows, meta, clear } = msg as Change;
  if (typeof key !== "string") return;
  const copy = people.get(key);
  if (!copy) return;
  if (clear) {
    people.delete(key);
    if (current === copy) current = empty();
  } else {
    if (Array.isArray(rows)) append(copy, rows.filter((r): r is Entry => !!r && typeof r === "object" && !!r.a && typeof r.a.id === "string" && typeof r.a.t === "number"));
    if (meta && typeof meta === "object" && !Array.isArray(meta) && typeof meta.at === "number" && meta.at >= copy.meta.at) copy.meta = { ...empty().meta, ...meta };
  }
  if (key === person) notify();
}

const compare = (a: Attempt, b: Attempt) => a.t - b.t || (a.id < b.id ? -1 : a.id === b.id ? 0 : 1);
function append(copy: Copy, rows: Entry[]) {
  let sort = false;
  for (const row of rows) {
    const a = row.a, old = copy.rows.get(a.id);
    if (row.sent) copy.pending.delete(a.id);
    if (old) { old.sent ||= row.sent; continue; }
    if (!row.sent) copy.pending.add(a.id);
    copy.rows.set(a.id, row);
    if (copy.list.length && compare(copy.list.at(-1)!, a) > 0) sort = true;
    copy.list.push(a);
  }
  if (sort) copy.list = copy.list.slice().sort(compare);
}

let tab = "";
function tabKey() {
  if (!tab) {
    tab = Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(36)).join("-");
    try {
      const old = sessionStorage.getItem(name);
      if (old) tab = old;
      else sessionStorage.setItem(name, tab);
    } catch { /* use the latest saved session on reload */ }
  }
  return tab;
}

async function read(key: string, copy: Copy) {
  await (opened ??= connect());
  if (!db) return;
  return new Promise<void>(resolve => {
    try {
      const tx = db!.transaction(["entries", "meta", "drafts", "items"]);
      const rows = tx.objectStore("entries").getAll(range(key)), meta = tx.objectStore("meta").get(key);
      const items = tx.objectStore("items").getAll(range(key));
      const drafts = tx.objectStore("drafts").getAll(range(key));
      const checkpoint = tx.objectStore("meta").get([key, "replay"]);
      tx.oncomplete = () => {
        try { append(copy, expand(rows.result, items.result)); } catch { resolve(); return; }
        copy.checkpoint = checkpoint.result;
        if (meta.result && typeof meta.result === "object" && !Array.isArray(meta.result)) {
          copy.meta = { ...empty().meta, ...meta.result };
          copy.cursor = Number.isSafeInteger(copy.meta.cursor) ? copy.meta.cursor! : 0;
        }
        const saved = (drafts.result as DraftRow[]).sort((a, b) => b.at - a.at);
        const mine = saved.find(d => d.tab === tabKey()) ?? saved[0];
        if (mine) { copy.session = mine.session; copy.at = mine.at; }
        resolve();
      };
      tx.onabort = () => resolve();
    } catch { resolve(); }
  });
}

let ready = Promise.resolve();
export function start(key = identify()): Promise<void> {
  if (key === person) return ready;
  flush();
  person = key;
  const copy = current = (key && people.get(key)) || empty();
  const first = key && !people.has(key);
  if (key) people.set(key, copy);
  return ready = (async () => {
    if (first) await read(key, copy);
    if (current !== copy) return;
    notify();
    if (key) void sync?.().catch(() => {}); // offline startup must never block the first screen
  })();
}

type Edit = (m: Meta) => Meta;
let revision = 0;
// Persist just the change. A stale tab cannot replace another tab's log, settings,
// or completed tasks with an earlier snapshot.
function write(rows: Entry[], edit?: Edit, committed?: (ok: boolean) => void) {
  const key = person, copy = current, rev = edit ? ++revision : revision;
  append(copy, rows);
  if (edit) copy.meta = edit(copy.meta);
  if (key && db) {
    try {
      const tx = db.transaction(["entries", "meta", "items"], "readwrite");
      const entries = tx.objectStore("entries"), meta = tx.objectStore("meta");
      const change: Change = { key, rows };
      tx.onabort = () => committed?.(false);
      const items = tx.objectStore("items"), groups = new Map<string, Entry[]>();
      for (const row of rows) {
        const k = [key, row.a.id], get = entries.get(k);
        get.onsuccess = () => {
          if (get.result) {
            if (row.sent && !get.result.sent) entries.put({ ...get.result, sent: true }, k);
            return;
          }
          const { q, v } = row.a, id = bucketId(row.a);
          // All entry reads precede the bucket read in this transaction.
          if (groups.has(id)) { groups.get(id)!.push(row); return; }
          const group = [row], bucketKey = [key, q, v];
          groups.set(id, group);
          const request = items.get(bucketKey);
          request.onsuccess = () => {
            const bucket: Bucket = request.result ?? { q, v, items: [] };
            const before = bucket.items.length;
            for (const { a: { item, ...a }, sent } of group) {
              const snapshot = JSON.stringify(item);
              let version = bucket.items.findIndex(x => JSON.stringify(x) === snapshot);
              if (version < 0) version = bucket.items.push(item) - 1;
              entries.put({ a, version, sent }, [key, a.id]);
            }
            if (bucket.items.length !== before) items.put(bucket, bucketKey);
          };
        };
      }
      if (edit) {
        const get = meta.get(key);
        get.onsuccess = () => { change.meta = edit(get.result ?? empty().meta); meta.put(change.meta, key); };
      }
      tx.oncomplete = () => {
        if (change.meta && rev === revision && current === copy) copy.meta = change.meta;
        committed?.(true);
        channel?.postMessage(change);
      };
    } catch { committed?.(false); }
  } else {
    committed?.(true); // memory-only session
  }
  notify();
}

export function record(a: Attempt) {
  if (!current.rows.has(a.id)) write([{ a: structuredClone(a), sent: false }]);
}
export function markSent(ids: readonly string[], at = 0) {
  const rows: Entry[] = [];
  for (const id of ids) {
    const row = current.rows.get(id);
    if (row && !row.sent) rows.push({ a: row.a, sent: true });
  }
  const ack = at > current.meta.sent && at <= profileAt();
  if (rows.length || ack) write(rows, ack ? m => ({ ...m, sent: Math.max(m.sent, at) }) : undefined);
}
export function merge(items: Attempt[], p?: Profile | null, at = 0) {
  const rows = items.filter(a => !current.rows.get(a.id)?.sent).map(a => ({ a, sent: true }));
  const newer = p && at > current.meta.sent && at >= profileAt();
  if (rows.length || newer) write(rows, newer ? m => at >= m.at ? { ...m, at, sent: at, profile: p! } : m : undefined);
}
/** Advance the durable cursor in the very transaction that saves its rows.
 * Retry all rows (even in-memory hits) after a failed IndexedDB transaction. */
export function importPage(items: Attempt[], since: number) {
  if (!Number.isSafeInteger(since) || since < 1) throw new Error("Invalid attempt page");
  if (since <= cursor()) return Promise.resolve();
  const copy = current;
  return new Promise<void>((resolve, reject) => {
    write(items.map(a => ({ a, sent: true })), m => ({ ...m, cursor: Math.max(m.cursor ?? 0, since) }), ok => {
      if (ok) { copy.cursor = Math.max(copy.cursor, since); resolve(); }
      else reject(new Error("Could not store attempt page"));
    });
  });
}
export function setProfile(p: Partial<Profile>) {
  const at = Date.now();
  write([], m => ({ ...m, at: Math.max(m.at + 1, at), profile: { ...m.profile, ...p } }));
}
export function setDay(d: Day) {
  write([], m => {
    const done = new Set(m.day?.date === d.date ? m.day.tasks.filter(t => t.done).map(t => t.id) : []);
    return { ...m, day: { ...d, tasks: d.tasks.map(t => done.has(t.id) ? { ...t, done: true } : t) } };
  });
}
export function defer(skill: string, done = false) {
  write([], m => ({ ...m, later: done ? m.later.filter(k => k !== skill) : [...new Set([...m.later, skill])] }));
}

let timer: ReturnType<typeof setTimeout> | undefined;
export function setSession(s: Session | null) {
  put(s, Math.max(current.at + 1, Date.now()));
}
/** Takes a session from another device if it is newer. Not a change made here: its own time is kept. */
export function mergeSession(s: Session | null, at: number) {
  if (at > current.at) put(s, at);
}
function put(s: Session | null, at: number) {
  current.session = s; current.at = at;
  clearTimeout(timer);
  timer = setTimeout(flush, 180);
  notify();
}
export function flush() {
  if (!timer) return;
  clearTimeout(timer); timer = undefined;
  if (!person || !db) return;
  try {
    const row: DraftRow = { tab: tabKey(), at: current.at, session: current.session };
    const tx = db.transaction("drafts", "readwrite");
    tx.objectStore("drafts").put(row, [person, row.tab]);
    tx.commit?.();
  } catch { /* memory only */ }
}
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", flush);
}

export async function sendNow() {
  flush();
  try { await sync?.(); } catch { /* any unacknowledged rows stay local */ }
}
const safe = (m: Meta) => m.sent >= m.at;
/** Deletes everything of one person on this device, if ok() still holds inside the transaction. */
async function erase(key: string, ok: (m: Meta | undefined, rows: Entry[]) => boolean): Promise<boolean> {
  flush();
  if (db) {
    const cleared = await new Promise<boolean>(resolve => {
      try {
        const tx = db!.transaction(["entries", "meta", "drafts", "items"], "readwrite");
        const entries = tx.objectStore("entries"), meta = tx.objectStore("meta");
        const get = meta.get(key), rows = entries.getAll(range(key));
        let done = false;
        rows.onsuccess = () => {
          if (!ok(get.result, rows.result)) return;
          entries.delete(range(key)); tx.objectStore("items").delete(range(key)); meta.delete(key); meta.delete([key, "replay"]); tx.objectStore("drafts").delete(range(key));
          done = true;
        };
        tx.oncomplete = () => resolve(done);
        tx.onabort = () => resolve(false);
      } catch { resolve(false); }
    });
    if (!cleared) return false;
    channel?.postMessage({ key, clear: true });
  }
  people.delete(key);
  if (person === key) { current = empty(); people.set(key, current); notify(); }
  return true;
}
/** Called only after server sign-out. Checks *again* in the deletion transaction,
 * including any work another tab has saved since the last successful sync. */
export async function forgetSent(key: string) {
  if (person !== key || pending().length || !safe(current.meta)) return;
  await erase(key, (m, rows) => (!m || safe(m)) && rows.every(x => x.sent));
}
/** Removes the current person's practice from this device, sent or not. False: not done. */
export const clearLocal = async () => !!person && erase(person, () => true);
