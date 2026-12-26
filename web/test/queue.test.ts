import test from "node:test";
import assert from "node:assert/strict";
import * as log from "../src/learn/log.ts";
import { drain } from "../server/queue.ts";
import type { Attempt } from "../src/learn/types.ts";

test("a lost response keeps the batch pending across user switches and retries", async () => {
  await log.start("first");
  for (let i=0; i<45; i++) log.record({ id:String(i),t:i } as Attempt);
  const received = new Set<string>();
  const post = async (batch: Attempt[]) => { for (const a of batch) received.add(a.id); };
  await assert.rejects(drain(log.pending(),async batch => {
    await post(batch);
    if (batch.length < 40) throw new Error("offline");
  },log.markSent));
  assert.equal(log.pending().length,5);
  await log.start("second");
  assert.equal(log.pending().length,0);
  await log.start("first");
  await drain(log.pending(),post,log.markSent);
  assert.equal(received.size,45);
  assert.equal(log.pending().length,0);
});

test("invalid rows stay unacknowledged without blocking later answers", async () => {
  const rows = ["a","bad","b"].map(id => ({ id } as Attempt)), sent: string[] = [];
  await drain(rows,async batch => {
    if (batch.some(a => a.id === "bad")) throw new Error("400");
  },ids => sent.push(...ids));
  assert.deepEqual(sent,["a","b"]);
});
