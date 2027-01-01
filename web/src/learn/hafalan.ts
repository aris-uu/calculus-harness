import { formulas } from "./formulas.ts";
// Per-card FSRS scheduling, queue ordering, and account-scoped persistence for Hafalan (Recall).
// Pure scheduling and storage helpers stay DOM-free so they run directly in Node tests.
import type { Graph, Skill } from "../data.ts";
import { interval, retrievability, review, type Memory, type Rating } from "./fsrs.ts";
import { isMemory } from "./modes.ts";
import type { Learner } from "./types.ts";

export const DAY = 86400000;
export const PREFIX = "calc-trainer.hafalan.v1";
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export interface HafalanCard {
  memory: Memory;
  last: number;
  due: number;
  reps: number;
  lapses: number;
  seen: number;
}

export interface HafalanDeck {
  v: 1;
  cards: Record<string, HafalanCard>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const emptyDeck = (): HafalanDeck => ({ v: 1, cards: {} });

function cleanMemory(x: unknown): Memory | null {
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  const m = x as Record<string, unknown>;
  const s = m.stability, f = m.stabilityFast, d = m.difficulty;
  if (typeof s !== "number" || !Number.isFinite(s) || s <= 0) return null;
  if (typeof f !== "number" || !Number.isFinite(f) || f <= 0) return null;
  if (typeof d !== "number" || !Number.isFinite(d) || d < 1 || d > 10) return null;
  return { stability: s, stabilityFast: f, difficulty: d };
}

function cleanCard(x: unknown): HafalanCard | null {
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  const c = x as Record<string, unknown>;
  const memory = cleanMemory(c.memory);
  if (!memory) return null;
  if (typeof c.last !== "number" || !Number.isFinite(c.last) || c.last < 0) return null;
  if (typeof c.due !== "number" || !Number.isFinite(c.due) || c.due < 0) return null;
  const reps = Number.isSafeInteger(c.reps) && (c.reps as number) >= 0 ? (c.reps as number) : 0;
  const lapses = Number.isSafeInteger(c.lapses) && (c.lapses as number) >= 0 ? (c.lapses as number) : 0;
  const seen = Number.isSafeInteger(c.seen) && (c.seen as number) >= 0 ? (c.seen as number) : reps;
  return { memory, last: c.last, due: c.due, reps, lapses, seen };
}

export function parseDeck(raw: unknown): HafalanDeck {
  const out = emptyDeck();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const cards = (raw as Record<string, unknown>).cards;
  if (!cards || typeof cards !== "object" || Array.isArray(cards)) return out;
  for (const [id, val] of Object.entries(cards as Record<string, unknown>)) {
    if (!id || FORBIDDEN_KEYS.has(id) || id in Object.prototype) continue;
    const card = cleanCard(val);
    if (card) out.cards[id] = card;
  }
  return out;
}

export const isCardDue = (card: HafalanCard | undefined, now = Date.now()): boolean =>
  !card || card.due <= now;

const elapsedDays = (card: HafalanCard | undefined, now: number): number =>
  card ? Math.max(0, (now - card.last) / DAY) : 0;

/** Computes the next FSRS-7 state for a card. Grade 1 (Again) keeps the card immediately due. */
export function scheduleCard(card: HafalanCard | undefined, grade: Rating, now = Date.now()): HafalanCard {
  const memory = review(card?.memory ?? null, elapsedDays(card, now), grade);
  const days = grade === 1 ? 0 : interval(memory);
  return {
    memory,
    last: now,
    due: grade === 1 ? now : Math.round(now + days * DAY),
    reps: (card?.reps ?? 0) + 1,
    lapses: (card?.lapses ?? 0) + (grade === 1 ? 1 : 0),
    seen: (card?.seen ?? 0) + 1,
  };
}

/** Predicted intervals (in days) for each of the four FSRS grades. */
export function previewIntervals(card: HafalanCard | undefined, now = Date.now()): Record<Rating, number> {
  const days = elapsedDays(card, now), prev = card?.memory ?? null;
  return {
    1: 0,
    2: interval(review(prev, days, 2)),
    3: interval(review(prev, days, 3)),
    4: interval(review(prev, days, 4)),
  };
}

export const cardRecall = (card: HafalanCard | undefined, now = Date.now()): number =>
  card ? retrievability(card.memory, elapsedDays(card, now)) : 0;

export interface RecallItem { id: string; node: Skill }
export const recallItems = (node: Skill): RecallItem[] =>
  Object.keys(formulas).filter(id => id.split(":")[0] === node.id).map(id => ({id, node}));

export const knownMemoryNodes = (g: Graph, l: Learner, deck = readDeck()) =>
  g.nodes.filter(isMemory).flatMap(node => recallItems(node).filter(x => l.known(node.id) || deck.cards[x.id]));

/** Due known memory nodes: previously reviewed overdue cards first (most urgent first), then new ones in graph order. */
export function dueNodes(g: Graph, l: Learner, deck: HafalanDeck, now = Date.now()): RecallItem[] {
  const order = new Map<string, number>();
  const due: RecallItem[] = [];
  for (const n of knownMemoryNodes(g, l, deck)) {
    order.set(n.id, order.size);
    if (isCardDue(deck.cards[n.id], now)) due.push(n);
  }
  return due.sort((a, b) => {
    const ca = deck.cards[a.id], cb = deck.cards[b.id];
    if (ca && cb) return ca.due - cb.due || order.get(a.id)! - order.get(b.id)!;
    if (ca) return -1;
    if (cb) return 1;
    return order.get(a.id)! - order.get(b.id)!;
  });
}

export const dueCountFromDeck = (g: Graph, l: Learner, deck: HafalanDeck, now = Date.now()): number =>
  dueNodes(g, l, deck, now).length;

/** Earliest future due timestamp among known memory nodes, if all currently reviewed ones are scheduled ahead. */
export function nextDueTime(g: Graph, l: Learner, deck: HafalanDeck, now = Date.now()): number | undefined {
  let earliest: number | undefined;
  for (const n of knownMemoryNodes(g, l, deck)) {
    const c = deck.cards[n.id];
    if (c && c.due > now && (earliest === undefined || c.due < earliest)) earliest = c.due;
  }
  return earliest;
}

/** Updates an active session queue after grading the head card. Grade 1 re-queues shortly later. */
export function advanceQueue<T>(queue: readonly T[], grade: Rating): T[] {
  if (!queue.length) return [];
  const [head, ...rest] = queue;
  if (grade !== 1) return rest;
  const at = Math.min(2, rest.length);
  return [...rest.slice(0, at), head, ...rest.slice(at)];
}

/** Per-card last-write-wins merge for cross-tab or future multi-device sync. */
export function mergeDecks(a: HafalanDeck, b: HafalanDeck): HafalanDeck {
  const out = emptyDeck();
  for (const id of new Set([...Object.keys(a.cards), ...Object.keys(b.cards)])) {
    if (FORBIDDEN_KEYS.has(id) || id in Object.prototype) continue;
    const ca = a.cards[id], cb = b.cards[id];
    if (!ca) out.cards[id] = { ...cb, memory: { ...cb.memory } };
    else if (!cb) out.cards[id] = { ...ca, memory: { ...ca.memory } };
    else {
      const pick = cb.last > ca.last || (cb.last === ca.last && cb.reps > ca.reps) ? cb : ca;
      out.cards[id] = { ...pick, memory: { ...pick.memory } };
    }
  }
  return out;
}

export function formatInterval(days: number, lang: "id" | "en"): string {
  if (days <= 0) return lang === "en" ? "Now" : "Sekarang";
  const mins = days * 1440;
  if (mins < 1) return lang === "en" ? "< 1 min" : "< 1 mnt";
  if (mins < 60) return `${Math.max(1, Math.round(mins))} ${lang === "en" ? "min" : "mnt"}`;
  const hours = days * 24;
  if (hours < 24) return `${Math.max(1, Math.round(hours))} ${lang === "en" ? "h" : "jam"}`;
  if (days < 30) return `${Math.max(1, Math.round(days))} ${lang === "en" ? "d" : "hari"}`;
  if (days < 365) return `${Math.max(1, Math.round(days / 30))} ${lang === "en" ? "mo" : "bln"}`;
  const years = (days / 365).toFixed(days >= 3650 ? 0 : 1).replace(/\.0$/, "");
  return `${years} ${lang === "en" ? "y" : "thn"}`;
}

// ---- Account-scoped persistent store ----

let identify: () => string | null = () => null;
let customStorage: StorageLike | null | undefined;
const memoryStore = new Map<string, HafalanDeck>();
const listeners = new Set<() => void>();

export function setIdentity(fn: () => string | null) { identify = fn; }
export function setStorage(s: StorageLike | null | undefined) { customStorage = s; }
export function changed(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
export function notifyHafalan() { for (const fn of listeners) fn(); }

function storeApi(): StorageLike | null {
  if (customStorage !== undefined) return customStorage;
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch { /* storage blocked */ }
  return null;
}

export function storageKey(owner: string | null): string | null {
  if (!owner) return null;
  return owner.startsWith("@") || owner.startsWith(":") ? `${PREFIX}${owner}` : `${PREFIX}:${owner}`;
}

export function readDeck(owner = identify()): HafalanDeck {
  const k = storageKey(owner);
  if (!k) return memoryStore.get("") ?? emptyDeck();
  const api = storeApi();
  if (api) {
    try {
      const raw = api.getItem(k);
      if (raw === null) {
        memoryStore.delete(k);
        return emptyDeck();
      }
      const parsed = parseDeck(JSON.parse(raw));
      memoryStore.set(k, parsed);
      return parsed;
    } catch { /* corrupt JSON or blocked storage: fall back cleanly */ }
  }
  return memoryStore.get(k) ?? emptyDeck();
}

export function writeDeck(deck: HafalanDeck, owner = identify()): void {
  const k = storageKey(owner);
  memoryStore.set(k ?? "", deck);
  const api = k ? storeApi() : null;
  if (api && k) {
    try { api.setItem(k, JSON.stringify(deck)); } catch { /* quota or private mode: stays in memory */ }
  }
  notifyHafalan();
}

export function recordReview(cardId: string, grade: Rating, now = Date.now(), owner = identify()): HafalanCard {
  const deck = readDeck(owner);
  const next = scheduleCard(deck.cards[cardId], grade, now);
  const updated: HafalanDeck = { v: 1, cards: { ...deck.cards, [cardId]: next } };
  writeDeck(updated, owner);
  return next;
}

export function clearDeck(owner = identify()): void {
  const k = storageKey(owner);
  memoryStore.delete(k ?? "");
  const api = k ? storeApi() : null;
  if (api && k) {
    try { api.removeItem(k); } catch { /* ignore */ }
  }
  notifyHafalan();
}

export function resetMemoryStore(): void { memoryStore.clear(); }

export function dueCount(g: Graph, l: Learner, now = Date.now(), owner = identify()): number {
  return dueCountFromDeck(g, l, readDeck(owner), now);
}
