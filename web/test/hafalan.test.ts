import katex from "katex";
import { formulas } from "../src/learn/formulas.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { prepare, type Graph } from "../src/data.ts";
import { interval, review } from "../src/learn/fsrs.ts";
import {
  advanceQueue,
  clearDeck,
  DAY,
  dueCount,
  dueNodes,
  formatInterval,
  isCardDue,
  mergeDecks,
  nextDueTime,
  parseDeck,
  recallItems,
  PREFIX,
  previewIntervals,
  readDeck,
  recordReview,
  resetMemoryStore,
  scheduleCard,
  setIdentity,
  setStorage,
  storageKey,
  type StorageLike,
} from "../src/learn/hafalan.ts";
import { isMemory } from "../src/learn/modes.ts";
import type { Learner } from "../src/learn/types.ts";

function fakeStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => { data.set(k, v); },
    removeItem: (k) => { data.delete(k); },
  };
}

function fakeLearner(knownIds: Iterable<string>): Learner {
  const known = new Set(knownIds);
  return { known: (id: string) => known.has(id) } as Learner;
}

function sampleGraph(): Graph {
  return prepare({
    strands: [{ id: "B", title: "Aljabar", en: "Algebra" }],
    gates: [{ id: "g1", title: "Pangkat", en: "Powers" }],
    combos: [],
    nodes: [
      // Memory nodes (isMemory === true)
      { id: "b_exp_prod", strand: "B", title: "Mengalikan pangkat", en: "Multiplying powers", lv: 1, req: [], conf: [], topic: "g1", kind: "skill", qs: [["b_exp_prod.1", "input", 4, 0, 1]], auto: { s: 4, q: ["b_exp_prod.1"] } },
      { id: "d_parity", strand: "B", title: "sin(-x) dan cos(-x)", en: "sin(-x) and cos(-x)", lv: 2, req: [], conf: [], topic: "g1", kind: "skill", qs: [["d_parity.1", "mc", 4, 4, 0]], auto: { s: 4, q: ["d_parity.1"], fact: { set: "trig", ex: "\\cos(-x)=\\cos x" } } },
      { id: "t_sincos", strand: "B", title: "Turunan sin dan cos", en: "Derivatives of sin and cos", lv: 3, req: [], conf: [], topic: "g1", kind: "skill", qs: [["t_sincos.1", "input", 4, 0, 1]], auto: { s: 5, q: ["t_sincos.1"] } },
      // Speed node (isMemory === false)
      { id: "a_mulfact", strand: "B", title: "Perkalian dasar", en: "Multiplication facts", lv: 1, req: [], conf: [], topic: "g1", kind: "skill", qs: [["a_mulfact.1", "input", 4, 0, 1]], auto: { s: 4, q: ["a_mulfact.1"], fact: { set: "num", ex: "6\\times 7=42" } } },
      // Concept node without auto.q (isMemory === false)
      { id: "c_plain", strand: "B", title: "Konsep", en: "Concept", lv: 1, req: [], conf: [], topic: "g1", kind: "concept", qs: [["c_plain.1", "input", 4, 0, 1]] },
    ],
  });
}

test("scheduleCard uses existing FSRS-7 model for all four grades and tracks reps/lapses/seen", () => {
  const t0 = 1_700_000_000_000;

  // Grade 1 (Again): immediately due, increments lapse
  const g1 = scheduleCard(undefined, 1, t0);
  assert.deepEqual(g1.memory, review(null, 0, 1));
  assert.equal(g1.due, t0);
  assert.equal(g1.reps, 1);
  assert.equal(g1.lapses, 1);
  assert.equal(g1.seen, 1);
  assert.equal(isCardDue(g1, t0), true);

  // Grades 2, 3, 4: strictly increasing future intervals matching FSRS-7
  const g2 = scheduleCard(undefined, 2, t0);
  const g3 = scheduleCard(undefined, 3, t0);
  const g4 = scheduleCard(undefined, 4, t0);
  assert.deepEqual(g2.memory, review(null, 0, 2));
  assert.deepEqual(g3.memory, review(null, 0, 3));
  assert.deepEqual(g4.memory, review(null, 0, 4));
  assert.equal(g2.due, Math.round(t0 + interval(g2.memory) * DAY));
  assert.equal(g3.due, Math.round(t0 + interval(g3.memory) * DAY));
  assert.equal(g4.due, Math.round(t0 + interval(g4.memory) * DAY));
  assert.ok(g2.due > t0 && g3.due > g2.due && g4.due > g3.due);
  assert.equal(isCardDue(g3, t0), false);
  assert.equal(isCardDue(g3, g3.due), true);

  // Subsequent review uses elapsed days from last review
  const t1 = g3.due;
  const elapsed = (t1 - t0) / DAY;
  const next = scheduleCard(g3, 3, t1);
  assert.deepEqual(next.memory, review(g3.memory, elapsed, 3));
  assert.equal(next.reps, 2);
  assert.equal(next.lapses, 0);
  assert.equal(next.seen, 2);
  assert.ok(next.due - t1 > g3.due - t0, "second Good interval should grow");
});

test("previewIntervals predicts all four FSRS grades accurately", () => {
  const t0 = 1_700_000_000_000;
  const first = previewIntervals(undefined, t0);
  assert.equal(first[1], 0);
  assert.ok(first[2] > 0 && first[3] > first[2] && first[4] > first[3]);

  const afterGood = scheduleCard(undefined, 3, t0);
  const second = previewIntervals(afterGood, afterGood.due);
  assert.equal(second[1], 0);
  assert.ok(second[2] > first[2]);
  assert.ok(second[3] > first[3]);
});

test("dueCount and dueNodes include only known isMemory nodes that are due, ordered overdue first", () => {
  const storage = fakeStorage();
  setStorage(storage);
  resetMemoryStore();
  setIdentity(() => "@user-1");

  const g = sampleGraph();
  assert.equal(isMemory(g.byId.get("b_exp_prod")), true);
  assert.equal(isMemory(g.byId.get("d_parity")), true);
  assert.equal(isMemory(g.byId.get("t_sincos")), true);
  assert.equal(isMemory(g.byId.get("a_mulfact")), false);
  assert.equal(isMemory(g.byId.get("c_plain")), false);

  const t0 = 1_700_000_000_000;
  // Known: b_exp_prod, d_parity, a_mulfact (speed), c_plain (concept). Unknown: t_sincos.
  const l = fakeLearner(["b_exp_prod", "d_parity", "a_mulfact", "c_plain"]);
  assert.equal(dueCount(g, l, t0), 3);
  assert.deepEqual(dueNodes(g, l, readDeck(), t0).map((n) => n.id), ["b_exp_prod", "d_parity", "d_parity:cos"]);

  // Grade d_parity as Good -> scheduled in the future, no longer due now
  const savedParity = recordReview("d_parity", 3, t0);
  assert.equal(dueCount(g, l, t0), 2);
  assert.deepEqual(dueNodes(g, l, readDeck(), t0).map((n) => n.id), ["b_exp_prod", "d_parity:cos"]);
  assert.equal(nextDueTime(g, l, readDeck(), t0), savedParity.due);

  // Grade b_exp_prod as Again -> still due immediately!
  recordReview("b_exp_prod", 1, t0);
  assert.equal(dueCount(g, l, t0), 2);

  // Fast-forward past d_parity's due date -> both are due, overdue/lapsed sorted by earliest due first
  const later = savedParity.due + 1000;
  assert.equal(dueCount(g, l, later), 3);
  assert.deepEqual(dueNodes(g, l, readDeck(), later).map((n) => n.id), ["b_exp_prod", "d_parity", "d_parity:cos"]);

  // If t_sincos becomes known too (unreviewed), overdue reviewed cards come before unreviewed ones
  const lAll = fakeLearner(["b_exp_prod", "d_parity", "t_sincos"]);
  assert.deepEqual(dueNodes(g, lAll, readDeck(), later).map((n) => n.id), ["b_exp_prod", "d_parity", "d_parity:cos", "t_sincos", "t_sincos:cos"]);

  setStorage(undefined);
  setIdentity(() => null);
});

test("advanceQueue re-queues Again cards shortly later and removes passed cards", () => {
  const g = sampleGraph();
  const q = [g.byId.get("b_exp_prod")!, g.byId.get("d_parity")!, g.byId.get("t_sincos")!];

  // Grade 1 re-inserts at index 2
  const afterAgain = advanceQueue(q, 1);
  assert.deepEqual(afterAgain.map((n) => n.id), ["d_parity", "t_sincos", "b_exp_prod"]);

  // Single-item queue keeps the card on Again
  const single = advanceQueue([q[0]], 1);
  assert.deepEqual(single.map((n) => n.id), ["b_exp_prod"]);

  // Passing grades (2, 3, 4) remove head
  for (const grade of [2, 3, 4] as const) {
    assert.deepEqual(advanceQueue(q, grade).map((n) => n.id), ["d_parity", "t_sincos"]);
  }
});

test("persistence isolates accounts and local users, sanitizes corrupt data, and merges per card", () => {
  const storage = fakeStorage();
  setStorage(storage);
  resetMemoryStore();
  let owner: string | null = "@acct-a";
  setIdentity(() => owner);

  const t0 = 1_700_000_000_000;
  recordReview("b_exp_prod", 3, t0);
  assert.ok(storage.data.has(`${PREFIX}@acct-a`));
  assert.equal(readDeck().cards.b_exp_prod?.reps, 1);

  // Switch to another account -> completely isolated
  owner = "@acct-b";
  assert.equal(readDeck().cards.b_exp_prod, undefined);
  recordReview("d_parity", 4, t0 + 5000);
  assert.ok(storage.data.has(`${PREFIX}@acct-b`));

  // Local named user uses ":" prefix matching store.ts
  owner = ":budi";
  assert.equal(storageKey(owner), `${PREFIX}:budi`);
  recordReview("t_sincos", 2, t0 + 10000);
  assert.ok(storage.data.has(`${PREFIX}:budi`));

  // Signed out (null) does not leak any account's cards
  owner = null;
  assert.deepEqual(readDeck().cards, {});

  // Returning to acct-a restores its persisted card
  owner = "@acct-a";
  assert.equal(readDeck().cards.b_exp_prod?.reps, 1);
  assert.equal(readDeck().cards.d_parity, undefined);

  // Clearing storage externally is reflected immediately (no stale cache)
  storage.removeItem(`${PREFIX}@acct-a`);
  assert.deepEqual(readDeck().cards, {});

  // Clear helper removes key
  recordReview("b_exp_prod", 3, t0);
  clearDeck();
  assert.equal(storage.data.has(`${PREFIX}@acct-a`), false);

  // Sanitization rejects prototype pollution and invalid numbers
  const dirty = parseDeck({
    v: 1,
    cards: {
      __proto__: { memory: { stability: 1, stabilityFast: 1, difficulty: 5 }, last: 1, due: 2, reps: 1, lapses: 0, seen: 1 },
      bad_mem: { memory: { stability: -1, stabilityFast: 1, difficulty: 5 }, last: 1, due: 2, reps: 1, lapses: 0, seen: 1 },
      ok: { memory: { stability: 4, stabilityFast: 3, difficulty: 5 }, last: 100, due: 200, reps: 2, lapses: 0, seen: 2 },
    },
  });
  assert.deepEqual(Object.keys(dirty.cards), ["ok"]);

  // Per-card merge keeps newest timestamp per card
  const deckA = { v: 1 as const, cards: { a: scheduleCard(undefined, 3, t0), b: scheduleCard(undefined, 2, t0 + 1000) } };
  const deckB = { v: 1 as const, cards: { a: scheduleCard(deckA.cards.a, 4, t0 + 5000), c: scheduleCard(undefined, 3, t0) } };
  const merged = mergeDecks(deckA, deckB);
  assert.deepEqual(Object.keys(merged.cards).sort(), ["a", "b", "c"]);
  assert.equal(merged.cards.a.last, t0 + 5000);
  assert.equal(merged.cards.b.last, t0 + 1000);
  assert.equal(merged.cards.c.last, t0);

  setStorage(undefined);
  setIdentity(() => null);
});

test("formatInterval renders concise Indonesian and English durations", () => {
  assert.equal(formatInterval(0, "id"), "Sekarang");
  assert.equal(formatInterval(0, "en"), "Now");
  assert.equal(formatInterval(0.0003, "id"), "< 1 mnt");
  assert.equal(formatInterval(0.0003, "en"), "< 1 min");
  assert.equal(formatInterval(15 / 1440, "id"), "15 mnt");
  assert.equal(formatInterval(15 / 1440, "en"), "15 min");
  assert.equal(formatInterval(0.6, "id"), "14 jam");
  assert.equal(formatInterval(0.6, "en"), "14 h");
  assert.equal(formatInterval(4.8, "id"), "5 hari");
  assert.equal(formatInterval(4.8, "en"), "5 d");
  assert.equal(formatInterval(60, "id"), "2 bln");
  assert.equal(formatInterval(60, "en"), "2 mo");
  assert.equal(formatInterval(540, "id"), "1.5 thn");
  assert.equal(formatInterval(540, "en"), "1.5 y");
});

test("all recall formulas render and link to real lessons", () => {
  const g = prepare(JSON.parse(readFileSync(new URL("../public/graph.json", import.meta.url), "utf8")));
  const ids = g.nodes.filter(isMemory).flatMap(recallItems).map(x=>x.id);
  assert.deepEqual(ids.sort(), Object.keys(formulas).sort());
  for (const [prompt,answer] of Object.values(formulas)) {
    for (const x of [prompt,answer]) katex.renderToString(x,{throwOnError:true});
  }
});
