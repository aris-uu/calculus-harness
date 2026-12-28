import test from "node:test";
import assert from "node:assert/strict";
import "fake-indexeddb/auto";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { savePractice } from "../server/files.ts";
import { prepare } from "../src/data.ts";
import { learner } from "../src/learn/model.ts";
import * as log from "../src/learn/log.ts";
import type { Attempt } from "../src/learn/types.ts";
import { drain } from "../server/queue.ts";

const sample = (i: number): Attempt => ({
  id: String(i), q: "a.1", v: 0, t: i + 1000, item: { p: i === 1 ? "edited" : "original", a: ["2"] },
  skills: ["a"], mode: "practice", first: "right", out: "right", tries: 1, help: 0, ms: 1000, labelled: true,
});
const graph = () => prepare({ nodes: [{ id: "a", lv: 1, req: [], qs: [] }], gates: [], combos: [] });
const result = <T>(req: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

test("cursor, item versions and replay prefix survive a cold start, isolate accounts and clear together", async () => {
  const open = indexedDB.open("calc-trainer.practice.v1", 1);
  open.onupgradeneeded = () => {
    for (const s of ["entries","meta","drafts"]) open.result.createObjectStore(s);
    open.transaction!.objectStore("entries").put({ a: sample(0), sent: true }, ["alice","0"]);
  };
  (await result(open)).close();
  await log.start("alice");
  assert.equal(log.attempts().length, 1);
  await log.importPage(Array.from({length:127}, (_,i) => sample(i+1)), 555);
  const model = await learner(graph(), 100000);
  const db = await result(indexedDB.open("calc-trainer.practice.v1"));
  const store = (s: string) => db.transaction(s).objectStore(s);
  const checkpoint = await result(store("meta").get(["alice","replay"]));
  assert.equal(checkpoint.count, 128);
  assert.equal(checkpoint.data[0][1].seen[0], 0);
  assert.equal((await result(store("items").getAll()))[0].items.length, 2);
  assert.equal((await result(store("entries").get(["alice","1"]))).a.item, undefined);
  const cold = await import("../src/learn/log.ts?cold");
  await cold.start("alice");
  assert.equal(cold.cursor(), 555);
  assert.deepEqual(cold.attempts(), log.attempts());
  assert.equal(cold.pending().length, 0);
  await cold.start("bob");
  assert.equal(cold.cursor(), 0);
  assert.equal(cold.takeCheckpoint(), undefined);
  // Reopen the original module's account with a saved prefix and a new tail.
  await log.clearLocal();
  await log.start("bob");
  await log.start("alice");
  assert.equal(log.cursor(), 0);
  assert.equal(await result(store("items").count()), 0);
  assert.equal(await result(store("meta").get(["alice","replay"])), undefined);
  const tx = db.transaction(["entries","meta"],"readwrite");
  tx.objectStore("meta").put(checkpoint, ["restored","replay"]);
  for (let i=0;i<=128;i++) tx.objectStore("entries").put({a:sample(i),sent:true},["restored",String(i)]);
  await log.start("restored");
  // Reading a prefix item's steps would mean replaying it from scratch.
  const first = log.history()[0], item = first.item;
  Object.defineProperty(first, "item", { configurable:true, get() { throw new Error("replayed prefix"); } });
  const restored = await learner(graph(),100000);
  Object.defineProperty(first, "item", { value:item, writable:true, configurable:true });
  assert.equal(restored.attempts("a").length, model.attempts("a").length + 1);
  const replayed = await learner(graph(),100000);
  assert.equal(restored.p("a"), replayed.p("a"));
  assert.deepEqual(restored.attempts("a"),replayed.attempts("a"));
  db.close();
});

test("a capacity conflict acknowledges the fitting prefix and keeps the rest pending", async () => {
  const acked: string[] = [];
  await assert.rejects(drain([0,1,2,3].map(sample), async rows => {
    if (acked.length + rows.length > 3) throw new Error("409");
  }, ids => acked.push(...ids)), /409/);
  assert.deepEqual(acked, ["0","1","2"]);
});

test("private SQLite exports preserve inline history and deduplicate subsequent snapshots", () => {
  const dir = mkdtempSync(join(tmpdir(), "calc-storage-")), path = join(dir, "person.sqlite");
  try {
    const old = new DatabaseSync(path);
    old.exec("CREATE TABLE attempt(id TEXT PRIMARY KEY, body TEXT NOT NULL)");
    old.prepare("INSERT INTO attempt VALUES (?,?)").run("0", JSON.stringify(sample(0)));
    old.close();
    savePractice(path,"A",[1,2,3].map(sample));
    savePractice(path,"A",[sample(2)]);
    const db = new DatabaseSync(path);
    try {
      assert.equal(db.prepare("SELECT count(*) AS n FROM question_version").get()!.n,2);
      assert.deepEqual(db.prepare("SELECT body FROM attempt ORDER BY id").all().map(r => JSON.parse(String(r.body))),[0,1,2,3].map(sample));
    } finally { db.close(); }
  } finally { rmSync(dir,{recursive:true,force:true}); }
});
