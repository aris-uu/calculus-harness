// The model and the planner on a small made-up course: a (foundation) <- b <- c, d; an exam problem over c and d.
import { test } from "node:test";
import assert from "node:assert/strict";
import { prepare, type Graph } from "../src/data.ts";
import * as log from "../src/learn/log.ts";
import { learner } from "../src/learn/model.ts";
import { advance, back, detour, mocks, startSession, today } from "../src/learn/plan.ts";
import { readDraft } from "../results-format.ts";
import type { Activity, Attempt, Session } from "../src/learn/types.ts";

const steps = (k: string) => [{ d: "one", x: "1", a: "1", k: "a" }, { d: "two", x: "2", a: "2", ...(k === "a" ? {} : { k: "b" }) }, { d: "three", x: "3", a: "3" }];
const question = (id: string, k: string) => ({ id, kind: "input", space: 9, v: Array.from({ length: 4 }, (_, i) => ({ p: `${i}`, a: ["3"], st: steps(k) })) });
const meta = (id: string) => [id, "input", 4, 0, 1];
const node = (id: string, lv: number, req: string[], topic?: string, les = true) => ({ id, strand: "S", title: id, en: id, lv, req, conf: [], ...(topic ? { topic } : {}), ...(les ? { les: 1 } : {}), qs: [meta(`${id}.0`), meta(`${id}.1`)] });
const graph = (): Graph => prepare({
  strands: [], combos: [],
  nodes: [node("a", 5, []), node("b", 6, ["a"], undefined, false), node("c", 7, ["b"], "t"), node("d", 7, ["b"], "t"), node("e", 8, ["c"], "u")],
  gates: [{ id: "t", title: "T", en: "T", req: ["b"], week: 1, course: "MA1101", skills: [] }, { id: "u", title: "U", en: "U", req: [], week: 2, course: "MA1101", skills: [] }],
  exams: [{ id: "x_1", topics: ["t"], uses: ["c", "d"], pts: 10, qs: [meta("x_1.0")] }],
  quizzes: [{ id: "k1", title: "K", en: "K", min: 60, items: ["x_1"], topics: ["t"], course: "MA1101", kind: "kuis" }],
});
globalThis.fetch = (async (path: string) => {
  const id = path.split("/").at(-1)!.replace(".json", "");
  const body = path.startsWith("l/") ? { idea: "i", ex: `${id}.0` } : (id.startsWith("x_") ? [`${id}.0`] : [`${id}.0`, `${id}.1`]).map((q) => question(q, id));
  return { ok: true, json: async () => body };
}) as unknown as typeof fetch;

let clock = Date.now() - 1000, n = 0, person = 0;
/** A new student for every test. */
const student = async () => { await log.start(`s${++person}`); return graph(); };
const attempt = (o: Partial<Attempt> & { q: string; v: number; skills: string[] }): Attempt => ({ id: `${++n}`, t: ++clock, item: { p: "", a: ["3"], st: steps(o.skills[0]) }, out: "right", first: "right", help: 0, tries: 1, ms: 20000, mode: "practice", labelled: true, ...o });
type P = Extract<Activity, { t: "problem" }>;
/** Answers the current activity and goes on. */
async function play(g: Graph, s: Session, o: Partial<Attempt> = {}) {
  const a = s.now!;
  if (a.t === "learn") return advance(g, s);
  const x = attempt(a.t === "guided" ? { q: a.q, v: a.v, skills: [a.skill], mode: "guided", ...o } : { q: a.q, v: a.v, skills: a.skills, mode: a.mode, labelled: a.labelled, ...o });
  log.record(x);
  return advance(g, s, x);
}
const wrong = { out: "wrong", first: "wrong" } as const;
const name = (a: Activity | null) => a ? a.t === "problem" ? a.mode : a.t : "end";
const wins = (k: string, vs: [number, boolean][]) => vs.forEach(([v, labelled]) => log.record(attempt({ q: `${k}.0`, v, skills: [k], labelled })));

// ---- the model ----

test("can do: three successes alone, on different versions, one of them unlabelled", async () => {
  const g = await student();
  wins("c", [[0, true], [0, true], [1, true]]);
  assert.deepEqual((await learner(g)).mastery("c"), { wins: 2, need: 3 });
  wins("c", [[2, true]]);
  assert.equal((await learner(g)).state("c"), "learning");
  wins("c", [[3, false]]);
  const l = await learner(g);
  assert.equal(l.state("c"), "can");
  assert.deepEqual(l.fixed(), ["c"]);
  assert.equal(l.state("d"), "new");
});
test("help from the rule on, fill-ins and corrected answers do not count", async () => {
  const g = await student();
  for (const o of [{ help: 3 }, { mode: "guided" }, { first: "wrong" }] as Partial<Attempt>[]) log.record(attempt({ q: "c.0", v: 0, skills: ["c"], labelled: false, ...o }));
  assert.equal((await learner(g)).mastery("c").wins, 0);
});
test("one lost exam problem is a slip, the same step in two is a gap", async () => {
  const g = await student();
  wins("b", [[0, false], [1, false], [2, false]]);
  log.record(attempt({ q: "x_1.0", v: 0, skills: ["c", "d"], ...wrong, failed: ["b"] }));
  assert.notEqual((await learner(g)).state("b"), "learning");
  log.record(attempt({ q: "x_1.0", v: 0, skills: ["c", "d"], ...wrong, failed: ["b"] }));
  assert.notEqual((await learner(g)).state("b"), "learning", "the very same problem again");
  log.record(attempt({ q: "x_1.0", v: 1, skills: ["c", "d"], ...wrong, failed: ["b"] }));
  assert.equal((await learner(g)).state("b"), "learning");
});
test("due after a delay, held once passed again; exercising a skill inside another puts its review off", async () => {
  const g = await student(), old = clock, day = 864e5;
  clock = Date.now() - 100 * day;
  wins("a", [[0, false], [1, false], [2, false]]); wins("b", [[0, false], [1, false], [2, false]]);
  let l = await learner(g);
  assert.deepEqual([l.state("a"), l.state("b")], ["refresh", "refresh"]);
  clock = Date.now() - day;
  log.record(attempt({ q: "b.1", v: 0, skills: ["b"] })); // its first step uses a
  l = await learner(g);
  assert.equal(l.state("b"), "held");
  assert.notEqual(l.state("a"), "refresh");
  assert.ok(l.mastery("a").wins === 3 && !l.attempts("a").some((x) => x.q === "b.1"), "no success of its own");
  clock = old;
});
test("evidence that arrives late is put in its place", async () => {
  const g = await student();
  wins("c", [[0, false], [1, false]]);
  await learner(g);
  log.merge([attempt({ q: "c.0", v: 2, skills: ["c"], t: clock - 50 })]);
  assert.equal((await learner(g)).state("c"), "can");
});

// ---- the day ----

test("a day has two to four tasks and is kept until something it rests on changes", async () => {
  const g = await student(), d = await today(g);
  assert.ok(d.tasks.length >= 2 && d.tasks.length <= 4);
  assert.deepEqual(d.tasks.map((t) => t.kind), ["lesson", "mix"], "nothing is held against an unknown foundation");
  assert.equal(d.tasks[0].skills[0], "c");
  assert.equal(d.tasks.reduce((s, t) => s + t.minutes, 0), 25);
  wins("c", [[0, false], [1, false], [2, false]]);
  assert.deepEqual(await today(g), d);
  log.setProfile({ target: { topics: ["u"] } });
  assert.deepEqual((await today(g)).tasks.map((t) => t.skills[0])[0], "e");
});
test("a known gap below the course comes first, with what it is for", async () => {
  const g = await student();
  log.record(attempt({ q: "b.0", v: 0, skills: ["b"], ...wrong }));
  const [t] = (await today(g)).tasks;
  assert.deepEqual([t.kind, t.skills, t.why], ["repair", ["b"], { t: "blocked", skill: "b", by: "c" }]);
});

// ---- a lesson ----

test("lesson: explanation, two fill-ins, then alone until three successes", async () => {
  const g = await student();
  let s = await startSession(g, { t: "skill", id: "c" });
  const seen: string[] = [], versions = new Set<string>(), blanks: number[] = [];
  while (s.now) {
    const a = s.now; seen.push(name(a));
    if (a.t !== "learn") { assert.ok(!versions.has(`${a.q}/${a.v}`), "a version comes only once"); versions.add(`${a.q}/${a.v}`); assert.ok(`${a.q}/${a.v}` !== "c.0/0", "that was the example"); }
    if (a.t === "guided") blanks.push(a.blanks.length);
    s = await play(g, s);
  }
  assert.deepEqual(seen, ["learn", "guided", "guided", "practice", "practice", "practice"]);
  assert.ok(blanks[0] < blanks[1]);
  assert.ok(s.ended && (await learner(g)).state("c") === "can");
});
test("two misses in a row lead back to a fill-in of the step that failed", async () => {
  const g = await student();
  let s = await startSession(g, { t: "skill", id: "c" });
  for (let i = 0; i < 3; i++) s = await play(g, s);
  s = await play(g, s, { ...wrong, failed: ["b"] });
  assert.equal(name(s.now), "practice");
  s = await play(g, s, { ...wrong, failed: ["b"] });
  assert.ok(s.now?.t === "guided" && s.now.blanks.join() === "1");
  assert.ok(!s.now.supplied?.includes("b"), "the blank step is not given away");
  s = await play(g, s);
  assert.equal(name(s.now), "practice");
});
test("a lesson ends in sight even when nothing works", async () => {
  const g = await student();
  let s = await startSession(g, { t: "skill", id: "c" }), i = 0;
  while (s.now && i++ < 40) s = await play(g, s, wrong);
  assert.ok(s.ended && i < 20, `${i}`);
});
test("testing out: three without help, or the lesson after two misses", async () => {
  let g = await student(), s = await startSession(g, { t: "skill", id: "c" });
  log.setSession(s); s = await startSession(g, { t: "test", id: "c" });
  assert.equal(s.goal.t, "skill", "the session it was asked in goes on");
  for (let i = 0; i < 3; i++) { assert.equal(name(s.now), "test"); s = await play(g, s); }
  assert.ok(s.ended && (await learner(g)).state("c") === "can");
  g = await student(); s = await startSession(g, { t: "test", id: "d" });
  s = await play(g, s, wrong); s = await play(g, s, wrong);
  assert.equal(name(s.now), "learn");
});

// ---- detours ----

test("a detour returns to the same line, two deep at most", async () => {
  const g = await student();
  let s = await startSession(g, { t: "skill", id: "c" });
  for (let i = 0; i < 3; i++) s = await play(g, s);
  const problem = s.now, draft = { lines: [{ l: "y", x: "2x" }, { l: "y", x: "2x+" }], at: 1, help: 1 as const, steps: 0, tries: 1, ms: 5000 };
  s = await detour(g, s, "b", draft);
  assert.equal(name(s.now), "guided", "b has no lesson yet");
  s = JSON.parse(JSON.stringify(s)); // a reload
  s = await detour(g, s, "a", { ...draft, at: 0 });
  assert.deepEqual([s.open.length, name(s.now)], [2, "learn"]);
  const same = await detour(g, s, "d", draft);
  assert.equal(same.open.length, 2); assert.deepEqual(log.deferred(), ["d"]);
  s = await play(g, s); s = await play(g, s, { mode: "detour" }); s = await play(g, s);
  assert.deepEqual([s.open.length, name(s.now), s.draft?.at], [1, "guided", 0]);
  s = await play(g, s); s = await play(g, s, wrong); s = await play(g, s); // one miss: one more
  assert.equal(s.open.length, 1);
  s = await play(g, s);
  assert.equal(s.open.length, 0); assert.deepEqual(s.now, problem); assert.deepEqual(s.draft, draft);
  assert.equal(s.run?.count, 0, "the detour is no part of the lesson");
});
test("leaving a detour early keeps the line and puts the skill on a later day", async () => {
  const g = await student();
  let s = await startSession(g, { t: "skill", id: "c" });
  const a = s.now, draft = { lines: [], at: 0, help: 0 as const, steps: 0, tries: 0, ms: 1 };
  s = back(g, await detour(g, s, "a", draft));
  assert.deepEqual([s.now, s.draft, s.open.length], [a, draft, 0]);
  assert.equal((await today(g)).tasks[0].skills[0], "a");
});

// ---- the other goals ----

test("today: its tasks in order, each ticked off", async () => {
  const g = await student();
  let s = await startSession(g, { t: "today" }), i = 0;
  while (s.now && i++ < 40) s = await play(g, s);
  assert.ok(s.ended && log.day()!.tasks.every((t) => t.done));
  assert.ok((await startSession(g, { t: "today" })).now, "more on request");
});
test("review: due skills only, together where one problem covers them", async () => {
  const g = await student(), old = clock;
  clock = Date.now() - 100 * 864e5;
  for (const k of ["c", "d"]) wins(k, [[0, false], [1, false], [2, false]]);
  clock = old;
  let s = await startSession(g, { t: "review" });
  assert.equal((s.now as P).q, "x_1.0");
  s = await play(g, s);
  assert.ok(s.ended);
  assert.deepEqual((await learner(g)).due(), []);
});
test("fix: the lost version, the skill that failed, then fresh numbers", async () => {
  const g = await student();
  log.record(attempt({ q: "x_1.0", v: 2, skills: ["c", "d"], ...wrong, mode: "mock" }));
  let s = await startSession(g, { t: "fix", paper: "k1", lost: ["x_1"] });
  assert.equal((s.now as P).v, 2);
  s = await play(g, s, { ...wrong, failed: ["c"] });
  assert.deepEqual(s.now?.t === "learn" && s.now.skill, "c");
  s = await play(g, s); assert.equal(name(s.now), "guided");
  s = await play(g, s);
  assert.ok(s.now?.t === "problem" && s.now.q === "x_1.0" && s.now.v !== 2);
  s = await play(g, s); assert.ok(s.ended);
});
test("fix: a miss nobody can name is looked for step by step", async () => {
  const g = await student();
  let s = await startSession(g, { t: "fix", paper: "k1", lost: ["x_1"] });
  s = await play(g, s, wrong);
  assert.ok(s.now?.t === "guided" && s.now.q === "x_1.0");
  s = await play(g, s, { ...wrong, failed: ["b"] });
  assert.ok(s.now?.t === "guided" && s.now.skill === "b");
});
test("cram keeps to its time and ends with a mix", async () => {
  const g = await student();
  let s = await startSession(g, { t: "cram", id: "k1", minutes: 20 }), i = 0, last = "";
  while (s.now && i++ < 60) { last = name(s.now); s = await play(g, { ...s, draft: { lines: [], at: 0, help: 0, steps: 0, tries: 0, ms: 9e4 } }, { ms: 9e4 }); }
  assert.ok(s.ended && s.ms <= 26 * 6e4, `${s.ms / 6e4} min`);
  assert.equal(last, "check");
});
test("paper, topic and mock", async () => {
  const g = await student();
  for (const goal of [{ t: "paper", id: "k1" }, { t: "topic", id: "t" }] as const) { const s = await startSession(g, goal); assert.ok(s.now?.t === "learn" && ["c", "d"].includes(s.now.skill)); }
  assert.equal((await startSession(g, { t: "test", id: "t" })).queue?.length, 2);
  assert.equal((await startSession(g, { t: "mock", id: "k1" })).now, null);
  await assert.rejects(startSession(g, { t: "skill", id: "nothing" }));
});

test("an unfinished mock is put on hold and picked up where it was", async () => {
  const g = await student(), draft = (x: string) => ({ lines: [{ l: "", x }], help: 0, tries: 0, steps: 0, at: 1, ms: 5 });
  const mock: Session = { ...(await startSession(g, { t: "mock", id: "k1" })), ms: 90, mock: { items: [{ q: "x_1.0", v: 0, skills: ["c", "d"], pts: 10 }], drafts: [draft("7")] } } as Session;
  log.setSession(mock);
  const lesson = await startSession(g, { t: "topic", id: "t" });
  log.setSession(await advance(g, lesson));
  assert.equal(mocks().length, 1);
  readDraft({ user: "u", at: Date.now(), session: log.session() }); // the server takes it
  assert.throws(() => readDraft({ user: "u", at: Date.now(), session: { ...lesson, paused: [{ ...lesson, paused: undefined }] } }));
  const again = await startSession(g, { t: "mock", id: "k1" });
  assert.equal(again.id, mock.id); assert.equal(again.ms, 90); assert.equal(again.mock!.drafts[0]!.lines[0].x, "7"); assert.equal(again.paused, undefined);
  log.setSession({ ...again, ended: true });
  assert.equal(mocks().length, 0); // handed in: nothing left to resume
  log.setSession({ ...mock, mock: { ...mock.mock!, drafts: [null] } });
  assert.equal(mocks().length, 0); // nothing written: nothing to keep
});
