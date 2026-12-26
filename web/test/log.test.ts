// The log on this device, without a database: what counts as a change here, and what comes from elsewhere.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as log from "../src/learn/log.ts";
import type { Attempt, Session } from "../src/learn/types.ts";

const session = (id: string): Session => ({ id, goal: { t: "today" }, minutes: 10, started: 0, ms: 0, done: [], now: null, open: [] });
const attempt = (id: string, t: number) => ({ id, t, q: "a.0", v: 0, item: { p: "", a: ["1"] }, skills: ["a"], out: "right", first: "right", help: 0, tries: 1, ms: 1, mode: "practice", labelled: true }) as Attempt;

test("the newest session wins, and one from another device keeps its own time", async () => {
  await log.start("one");
  assert.equal(log.sessionAt(), 0);
  log.setSession(session("here"));
  const at = log.sessionAt();
  assert.ok(at > 0);
  log.setSession(session("here"));
  assert.ok(log.sessionAt() > at);
  log.mergeSession(session("old"), at - 1);
  assert.equal(log.session()?.id, "here");
  log.mergeSession(session("there"), at + 1e6);
  assert.equal(log.session()?.id, "there");
  assert.equal(log.sessionAt(), at + 1e6);
  log.mergeSession(null, at + 2e6);
  assert.equal(log.session(), null);
});

test("attempts stay in time order and are kept once", async () => {
  await log.start("two");
  log.record(attempt("b", 2)); log.record(attempt("b", 2));
  log.merge([attempt("a", 1), attempt("b", 2)]);
  assert.deepEqual(log.attempts().map((a) => a.id), ["a", "b"]);
  assert.equal(log.pending().length, 0);
});

test("a finished task of the day stays finished", async () => {
  await log.start("two");
  const task = { id: "t", kind: "mix" as const, skills: [], minutes: 1, done: true };
  log.setDay({ date: "2026-01-01", minutes: 1, tasks: [task] });
  log.setDay({ date: "2026-01-01", minutes: 1, tasks: [{ ...task, done: false }] });
  assert.equal(log.day()?.tasks[0].done, true);
});

test("clearing removes one person only", async () => {
  await log.start("one"); log.record(attempt("x", 1));
  await log.start("two");
  assert.equal(await log.clearLocal(), true);
  assert.deepEqual([log.attempts().length, log.session(), log.sessionAt()], [0, null, 0]);
  await log.start("one");
  assert.equal(log.attempts().length, 1);
});
