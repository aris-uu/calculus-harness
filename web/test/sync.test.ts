import assert from "node:assert/strict";
import test from "node:test";
import type { Session } from "../src/store.ts";

test("diagnostic uploads send only new answers, retry stale bases in full and isolate users", async () => {
  globalThis.addEventListener = () => {};
  const { deliver } = await import("../src/sync.ts");
  const requests: any[] = [];
  globalThis.fetch = async (_url, init) => {
    const { session, base } = JSON.parse(String(init?.body));
    requests.push([session.events.length, session.quick?.length, !!base]);
    return new Response(null, { status:requests.length === 3 ? 409 : 204 });
  };
  const session = { seed: 2, started: 1, done: false, events: [{ q: "a" }] } as Session;
  await deliver("A",session,"one");
  session.events.push(session.events[0]);
  await deliver("A",session,"one");
  session.quick = [{ q:"b", v:1, out:"right", ms:1, think:1, t:5 }];
  await deliver("A",session,"one");
  await deliver("A",session,"two");
  assert.deepEqual(requests, [
    [1,undefined,false], [1,undefined,true], [0,1,true], [2,1,false], [2,1,false],
  ]);
});

test("the capacity pause survives new practice without repeated posts or lost answers", async () => {
  const log = await import("../src/learn/log.ts");
  const { login } = await import("../src/store.ts");
  let posts = 0, warnings = 0;
  globalThis.window = { setTimeout: () => 1 } as any;
  globalThis.alert = () => { warnings++; };
  globalThis.fetch = async () => {
    posts++;
    return new Response(null, { status:409 });
  };
  await login("Test");
  log.record({id:"one",t:1} as any);
  await log.sendNow();
  assert.ok(log.capacityPause() > Date.now());
  log.record({id:"two",t:2} as any);
  await log.sendNow();
  assert.equal(posts,1);
  assert.equal(warnings,1);
  assert.deepEqual(log.pending().map(a => a.id),["one","two"]);
});
