// The model and the planner on a small made-up graph: a <- b <- c, d; an exam problem over c and d.
import { test } from "node:test";
import "fake-indexeddb/auto";
import { pickGridSkills } from "../src/speed.ts";
import assert from "node:assert/strict";
import { prepare, type Graph } from "../src/data.ts";
import * as log from "../src/learn/log.ts";
import { learner } from "../src/learn/model.ts";
import { advance, back, detour, mocks, startSession, today, tomorrow, turn, warmth } from "../src/learn/plan.ts";
import { counted, progress } from "../src/coach.ts";
import { readAttempts, readDraft } from "../results-format.ts";
import type { Activity, Attempt, Session } from "../src/learn/types.ts";

const steps = (k: string) => [{ d: "one", x: "1", a: "1", k: "a" }, { d: "two", x: "2", a: "2", ...(k === "a" ? {} : { k: "b" }) }, { d: "three", x: "3", a: "3" }];
const question = (id: string, k: string) => ({ id, kind: "input", space: 9, v: Array.from({ length: 4 }, (_, i) => ({ p: `${i}`, a: ["3"], st: steps(k) })) });
const meta = (id: string) => [id, "input", 4, 0, 1];
const node = (id: string, lv: number, req: string[], topic?: string, les = true) => ({ id, strand: "S", title: id, en: id, lv, req, conf: [], ...(topic ? { topic } : {}), ...(les ? { les: 1 } : {}), qs: [meta(`${id}.0`), meta(`${id}.1`)] });
const graph = (): Graph => prepare({
  strands: [], combos: [],
  nodes: [node("a", 5, [], "s"), node("b", 6, ["a"], "s", false), node("c", 7, ["b"], "t"), node("d", 7, ["b"], "t"), node("e", 8, ["c"], "u")],
  gates: ["s", "t", "u"].map((id) => ({ id, title: id, en: id })),
  exams: [{ id: "x_1", topics: ["t"], uses: ["c", "d"], pts: 10, qs: [meta("x_1.0")] }],
  quizzes: [{ id: "k1", title: "K", en: "K", min: 60, items: ["x_1"], topics: ["t"], kind: "kuis" }],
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
  if (a.t === "learn" || a.t === "warmed") return advance(g, s);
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
  clock = Date.now() - 30 * day;
  wins("a", [[0, false], [1, false], [2, false]]); wins("b", [[0, false], [1, false], [2, false]]);
  let l = await learner(g);
  assert.deepEqual([l.state("a"), l.state("b")], ["refresh", "refresh"]);
  clock = Date.now() - 29 * day + 7 * day;
  log.record(attempt({ q: "b.1", v: 1, skills: ["b"] }));
  assert.equal((await learner(g)).state("a"), "refresh", "the first check has to be about the skill itself");
  log.record(attempt({ q: "a.1", v: 0, skills: ["a"], item: { p: "", a: ["3"] } }));
  assert.equal((await learner(g)).state("a"), "held");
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
  assert.equal(d.tasks[0].skills[0], "a", "what the most other skills build on");
  assert.equal(d.tasks.reduce((s, t) => s + t.minutes, 0), 25);
  wins("a", [[0, false], [1, false], [2, false]]);
  assert.deepEqual(await today(g), d);
  log.setProfile({ target: { topics: ["u"] } });
  assert.deepEqual((await today(g)).tasks.map((t) => t.skills[0])[0], "e");
});
test("a known gap comes first, with what it is for", async () => {
  const g = await student();
  wins("a", [[0, false], [1, false], [2, false]]);
  log.setProfile({ target: { topics: ["t"] } });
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
test("a lesson has three problems alone at most, and stops after two misses in a row", async () => {
  for (const [outs, state] of [["rrr", "can"], ["rwr", "learning"], ["wrw", "learning"], ["rrw", "learning"], ["ww", "learning"], ["rww", "learning"]] as const) {
    const g = await student(); let s = await startSession(g, { t: "skill", id: "c" });
    for (let i = 0; i < 3; i++) s = await play(g, s);
    for (const o of outs) { assert.equal(name(s.now), "practice", outs); s = await play(g, s, o === "w" ? wrong : {}); }
    assert.ok(s.ended, outs); assert.equal((await learner(g)).state("c"), state, outs);
  }
});
test("not there yet: something else the same day, and a short second try on another one, next to something new", async () => {
  const at = async (days: number, outs: string) => {
    const g = await student(), old = clock; log.setProfile({ target: { topics: ["t"] } }); if (days) clock = Date.now() - days * 864e5;
    [...outs].forEach((o, i) => log.record(attempt({ q: "c.1", v: i, skills: ["c"], ...(o === "w" ? wrong : {}) }))); clock = old;
    return g;
  };
  let g = await at(0, "rwr"), d = await today(g);
  assert.ok(!d.tasks.some((t) => (t.kind === "lesson" || t.kind === "repair") && t.skills[0] === "c"), "not again today");
  assert.equal(d.tasks.find((t) => t.kind === "lesson")!.skills[0], "d");
  for (const [outs, first] of [["rwr", "practice"], ["ww", "learn"]]) {
    g = await at(2, outs); d = await today(g);
    assert.deepEqual(d.tasks.slice(0, 2).map((t) => [t.kind, t.skills[0]]), [["repair", "c"], ["lesson", "d"]]);
    assert.deepEqual(d.tasks[0].why, { t: "again" });
    let s = await startSession(g, { t: "task", id: d.tasks[0].id }); const seen: string[] = [];
    while (s.now) { seen.push(name(s.now)); s = await play(g, s); }
    assert.equal(seen[0], first); assert.equal(seen.filter((x) => x === "guided").length, first === "learn" ? 1 : 0);
    assert.equal((await learner(g)).state("c"), "can");
  }
  // nothing else left: then it is the lesson itself
  g = await at(2, "ww"); { const old = clock; clock = Date.now() - 1.5 * 864e5; for (const k of ["a", "b", "d", "e"]) wins(k, [[0, false], [1, false], [2, false]]); clock = old; }
  assert.equal((await today(g)).tasks[0].skills[0], "c");
});
test("a lesson ends in sight even when nothing works", async () => {
  const g = await student();
  let s = await startSession(g, { t: "skill", id: "c" }), i = 0;
  while (s.now && i++ < 40) s = await play(g, s, wrong);
  assert.ok(s.ended && i === 5, `${i}`);
});
test("the bar shows what is left: steady when all goes well, never back, full only at the end", async () => {
  const g = await student();
  let s = await startSession(g, { t: "skill", id: "c" }); const bars: number[] = [];
  while (s.now) { bars.push(Math.round(progress(s) * 100)); s = await play(g, s); }
  assert.deepEqual(bars, [0, 22, 40, 58, 72, 86]); assert.equal(progress(s), 1);
  for (const goal of [{ t: "skill", id: "d" }, { t: "today" }] as const) for (let seed = 1; seed < 9; seed++) {
    const g = await student(); let s = await startSession(g, goal), i = 0, last = 0, rest = 0;
    while (s.now && i++ < 60) {
      const b = progress(s); assert.ok(b >= last && b < 1); last = b; rest = b > 0.95 ? rest + 1 : 0;
      const miss = (seed * 7 + i * i * 3) % 5 < 2; s = await play(g, s, miss ? wrong : {});
      assert.ok(s.ended || !miss || s.run?.count === 0 || progress(s) - b < 0.35);
    }
    assert.ok(s.ended && rest <= 2, `${rest} pages with a full bar`);
  }
});
test("the problems of a lesson are numbered, and only those", async () => {
  const g = await student(), seen: (number | null)[] = [];
  let s = await startSession(g, { t: "skill", id: "c" }), a = s.now;
  while (s.now) { a = s.now; seen.push(a.t === "problem" ? counted(s, a) : null); if (a.t === "problem") assert.equal(counted({ ...s, open: [{} as never] }, a), null); s = await play(g, s, seen.length === 5 ? { help: 3 } : {}); }
  assert.deepEqual(seen, [null, null, null, 1, 2, 3]);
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
test("today: due reviews come between the new problems, not through the explanation or after a miss", async () => {
  const g = await student(), old = clock;
  clock = Date.now() - 100 * 864e5;
  for (const k of ["a", "b", "d"]) wins(k, [[0, false], [1, false], [2, false]]);
  clock = old;
  assert.deepEqual((await today(g)).tasks.map((t) => t.kind), ["lesson", "review", "mix"]);
  assert.ok(!(await today(g)).tasks[2].skills.some((k) => ["a", "b", "d"].includes(k)), "no skill twice");
  // each problem clears only the skill it is about, so that all three stay due until asked
  const seen: string[] = []; let s = await startSession(g, { t: "today" }), i = 0, missed = false;
  while (s.now && i++ < 40) {
    const a = s.now, review = a.t === "problem" && a.mode === "review"; seen.push(name(a));
    if (review) { assert.ok(!a.skills.includes("c") && !a.labelled); assert.deepEqual(a.why, { t: "due" }); }
    const wins = s.run?.wins.length, miss = name(a) === "practice" && !missed;
    s = await play(g, s, miss ? wrong : {});
    if (miss) { missed = true; assert.equal(name(s.now), "practice", "straight on after a miss"); }
    if (review && s.queue?.[0]?.kind === "lesson") assert.equal(s.run?.wins.length, wins, "no part of the lesson");
  }
  assert.equal(seen.slice(0, 4).join(), "review,learn,guided,guided");
  assert.ok(s.ended && log.day()!.tasks.every((t) => t.done), seen.join());
  assert.deepEqual((await learner(g)).due(), []);
});
test("today: several reviews alternate with the lesson; a task done on the way is ticked off", async () => {
  const g = await student(), old = clock;
  // skills without anything in common, so that no problem clears two of them
  for (const id of ["p", "q", "r"]) { const n = { ...g.byId.get("a")!, id, req: [], qs: g.byId.get("a")!.qs.map((q) => ({ ...q, id: q.id.replace("a.", `${id}.`) })) }; g.nodes.push(n); g.byId.set(id, n); }
  clock = Date.now() - 100 * 864e5;
  for (const k of ["p", "q", "r"]) for (const v of [0, 1, 2]) log.record(attempt({ q: `${k}.0`, v, skills: [k], labelled: false, item: { p: "", a: ["3"] } }));
  clock = old;
  let s = await startSession(g, { t: "today" }), i = 0; const seen: string[] = [];
  while (s.now && i++ < 40) { seen.push(name(s.now)); s = await play(g, s); if (seen.filter((x) => x === "review").length === 3) break; }
  assert.equal(seen.join(), "review,learn,guided,guided,practice,review,practice,review");
  assert.equal(name(s.now), "practice");
  const day = log.day()!, review = day.tasks.find((t) => t.kind === "review")!;
  assert.ok(review.done && !day.tasks[0].done, "ticked off although the lesson goes on");
  assert.ok((await startSession(g, { t: "task", id: review.id })).ended, "opened again: finished, not an error");
});
test("a plan made before older answers arrived is made again, until something in it is done", async () => {
  const g = await student(), long = Date.now() - 100 * 864e5, old = (k: string) => [0, 1, 2].map((v) => attempt({ q: `${k}.0`, v, skills: [k], labelled: false, t: long + v }));
  assert.deepEqual((await today(g)).tasks.map((t) => t.kind), ["lesson", "mix"]);
  log.merge(old("d"));
  const d = await today(g);
  assert.deepEqual(d.tasks.map((t) => t.kind), ["lesson", "review", "mix"]);
  log.setDay({ ...d, tasks: d.tasks.map((t, i) => ({ ...t, done: !i })) });
  log.merge(old("a"));
  assert.deepEqual((await today(g)).tasks.map((t) => t.skills), d.tasks.map((t) => t.skills));
});
test("due from the start of a day, and never on the day itself", async () => {
  const g = await student(), old = clock, at = (days: number, h: number) => { const d = new Date(); d.setDate(d.getDate() + days); return d.setHours(h, 0, 0, 0); };
  clock = at(-1, 20);
  for (const v of [0, 1, 2]) log.record(attempt({ q: "a.0", v, skills: ["a"], labelled: false, help: 2 })); // hard: due again within hours
  assert.equal((await learner(g)).state("a"), "refresh", "yesterday evening: due today, whatever the hour");
  const h = await student();
  clock = Date.now() - 1000;
  for (const v of [0, 1, 2]) log.record(attempt({ q: "a.0", v, skills: ["a"], labelled: false, help: 2 }));
  assert.equal((await learner(h)).state("a"), "can");
  clock = old;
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
test("review: the whole backlog, however large; skipped ones once more; the review of the day is ticked off", async () => {
  const g = await student(), old = clock, many = Array.from({ length: 80 }, (_, i) => `n${i}`);
  for (const id of many) { const n = { ...g.byId.get("a")!, id, req: [], qs: g.byId.get("a")!.qs.map((q) => ({ ...q, id: q.id.replace("a.", `${id}.`) })) }; g.nodes.push(n); g.byId.set(id, n); }
  clock = Date.now() - 50 * 864e5;
  for (const k of many) for (const v of [0, 1, 2]) log.record(attempt({ q: `${k}.0`, v, skills: [k], labelled: false, item: { p: "", a: ["3"] } }));
  clock = old;
  assert.ok((await today(g)).tasks.some((t) => t.kind === "review"));
  let s = await startSession(g, { t: "review" }), i = 0; const seen: string[] = [];
  readDraft({ user: "u", at: Date.now(), session: s });
  while (s.now && i++ < 200) {
    const k = (s.now as P).skills[0]; seen.push(k);
    s = await play(g, s, { ms: 6e4, ...(k === "n3" && seen.filter((x) => x === k).length === 1 ? { first: "skip", out: "skip" } : k === "n5" ? wrong : k === "n7" ? { help: 5 } : {}) } as Partial<Attempt>);
  }
  const l = await learner(g);
  assert.equal(seen.length, 82); assert.deepEqual(seen.slice(-2), ["n3", "n7"]);
  assert.deepEqual(l.due(), ["n7"], "twice with too much help: another day");
  assert.equal(l.state("n5"), "learning", "missed: to be learnt again");
  const review = log.day()!.tasks.find((t) => t.kind === "review")!;
  assert.equal(review.done, !review.skills.includes("n7"));
});
test("review: a problem that only rests on what is due does not stand in for it", async () => {
  const g = await student(), old = clock, copy = (id: string, req: string[]) => { const n = { ...g.byId.get("a")!, id, req, qs: g.byId.get("a")!.qs.map((q) => ({ ...q, id: q.id.replace("a.", `${id}.`) })) }; g.nodes.push(n); g.byId.set(id, n); return n; };
  copy("p", []); copy("q", []); const top = copy("top", ["p", "q"]);
  g.combos.push({ id: "m", uses: ["top"], qs: top.qs } as unknown as Graph["combos"][number]);
  const won = (k: string) => { for (const v of [0, 1, 2]) log.record(attempt({ q: `${k}.0`, v, skills: [k], labelled: false, item: { p: "", a: ["3"] } })); };
  clock = Date.now() - 30 * 864e5; won("p"); won("q");
  clock = old; won("top");
  let s = await startSession(g, { t: "review" }), i = 0; const seen: string[] = [];
  while (s.now && i++ < 20) { seen.push(...(s.now as P).skills); s = await play(g, s); }
  assert.deepEqual(seen, ["p", "q"]); assert.deepEqual((await learner(g)).due(), []);
});
test("the first check comes within a week, and indirect practice cannot put a review off for ever", async () => {
  const g = await student(), old = clock, day = 864e5; let start = Date.now() - 10 * day;
  clock = start; for (const v of [0, 1, 2]) log.record(attempt({ q: "a.0", v, skills: ["a"], labelled: false, ms: 9000 }));
  clock = start + 8 * day; log.record(attempt({ q: "a.1", v: 0, skills: ["a"], labelled: false, item: { p: "", a: ["3"] }, ms: 20000 }));
  assert.equal((await learner(g)).state("a"), "held", "due after seven days at the latest, so the eighth counts");
  const h = await student();
  start = Date.now() - 100 * day;
  clock = start; for (const v of [0, 1, 2]) log.record(attempt({ q: "a.0", v, skills: ["a"], labelled: false }));
  clock = start + 7.5 * day; log.record(attempt({ q: "a.1", v: 0, skills: ["a"], item: { p: "", a: ["3"] } })); // held, due after 40 days or so
  for (let d = 9; d < 99; d += 3) { clock = start + d * day; log.record(attempt({ q: "b.1", v: d % 4, skills: ["b"] })); } // uses a every time
  assert.deepEqual([(await learner(h)).state("a"), (await learner(h)).due().includes("a")], ["refresh", true]);
  clock = old;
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

// ---- a warm-up ----

const DAY = 864e5;
/** Skill a becomes a basic one: b's steps use it. */
const basics = async () => { const g = await student(); Object.assign(g.byId.get("a")!, { kind: "skill", auto: { q: ["a.0"], s: 4 } }); g.byId.get("b")!.drill = ["a"]; g.byId.get("c")!.drill = ["a"]; log.setProfile({ target: { topics: ["t"] } }); return g; };
const quick = (days: number, secs: number[], o: Partial<Attempt> = {}) => secs.forEach((x, i) => log.record(attempt({ q: "a.0", v: i % 4, skills: ["a"], mode: "warm", labelled: false, think: x * 1000, t: Date.now() - days * DAY + i, ...o })));

test("fluent: recent speed counts immediately and guided steps never affect it", async () => {
  const g = await basics(), f = async () => { const x = (await learner(g)).fluency("a")!; return [x.state, x.slow]; };
  assert.deepEqual(await f(), ["no", false]);
  assert.equal((await learner(g)).fluency("b"), undefined);
  quick(9, [9, 9, 9]); assert.deepEqual(await f(), ["can", true]);
  quick(5, [3, 3, 3]); assert.deepEqual(await f(), ["fluent", false]);
  quick(5, [3, 3]); assert.deepEqual(await f(), ["fluent", false], "no second day required");
  quick(3, [3, 80, 3]); assert.deepEqual(await f(), ["fluent", false], "a break is not thinking time");
  log.record(attempt({ q: "c.0", v: 0, skills: ["c"], mode: "guided", pace: [["a", 40000]] })); assert.deepEqual(await f(), ["fluent", false]);
});
test("only a lesson whose basic skills go right but slowly gets a warm-up", async () => {
  let g = await basics();
  assert.ok(!(await today(g)).tasks.some((t) => t.kind === "warm"), "not yet learnt: that is a lesson");
  g = await basics(); quick(2, [9, 9, 9]);
  const d = await today(g);
  assert.deepEqual([d.tasks[0].kind, d.tasks[0].skills, d.tasks[0].why], ["warm", ["a"], { t: "warm", by: "c" }]);
  assert.equal(d.tasks.reduce((s, t) => s + t.minutes, 0), 25);
  g = await basics(); quick(5, [3, 3, 3]); quick(2, [3, 3, 3]);
  assert.ok(!(await today(g)).tasks.some((t) => t.kind === "warm"), "fluent already");
});
test("after a repair the warm-up still comes right before its lesson, which keeps its time", async () => {
  const g = await basics(); quick(2, [9, 9, 9]); log.record(attempt({ q: "b.0", v: 0, skills: ["b"], ...wrong, t: Date.now() - DAY }));
  const { tasks } = await today(g);
  assert.deepEqual(tasks.slice(0, 3).map((t) => t.kind), ["repair", "warm", "lesson"]);
  assert.ok(tasks[2].minutes >= 7, `${tasks[2].minutes}`);
});
test("a warm-up ends with its result, and the lesson follows", async () => {
  const g = await basics(); quick(2, [9, 9, 9]);
  let s = await startSession(g, { t: "task", id: (await today(g)).tasks[0].id }); const seen: string[] = [];
  while (s.now && seen.at(-1) !== "learn") { seen.push(name(s.now)); assert.ok(warmth(s) <= 1); s = await play(g, s, { think: 3000, ctx: s.id }); }
  assert.deepEqual(seen, [...Array(5).fill("warm"), "warmed", "learn"]);
  assert.ok(log.day()!.tasks[0].done);
});
test("one miss in a warm-up is a slip, the second one takes the skill out and brings it back as a lesson", async () => {
  const g = await basics(); quick(2, [9, 9, 9]);
  let s = await startSession(g, { t: "warm", id: "a" });
  s = await play(g, s, { ...wrong, mode: "warm", ctx: s.id });
  assert.ok((await learner(g)).known("a")); assert.equal(name(s.now), "warm");
  s = await play(g, s, { ...wrong, mode: "warm", ctx: s.id });
  assert.equal(name(s.now), "warmed");
  assert.ok(!(await learner(g)).known("a") && log.deferred().includes("a"));
  assert.ok((await tomorrow(g)).tasks.some((t) => t.kind === "repair" && t.skills[0] === "a"));
});
test("a missed skill returns after two others", () => {
  const skills = ["x", "y", "z"], done: { k: string; ok: boolean }[] = [], order: string[] = [];
  for (let i = 0; i < 40; i++) { const { next } = turn(skills, done, 4); if (!next) break; order.push(next); done.push({ k: next, ok: i !== 1 }); }
  assert.equal(order.length, 12); assert.equal(order[1], "y"); assert.equal(order.indexOf("y", 2), 4);
  assert.ok(order.every((k, i) => i > 9 || k !== order[i + 1]), order.join(""));
});
test("the server accepts warm-ups, their times and a saved result", () => {
  const a = attempt({ q: "a.0", v: 0, skills: ["a"], mode: "warm", think: 2500, pace: [["a", 900]] });
const draft = { lines: [], at: 0, help: 0, steps: 0, tries: 1, ms: 5, think: 2500, pace: [["a", 900]], more: { shown: [1], rows: [-1] } } as Session["draft"];
  const now: Activity = { t: "problem", q: "a.0", v: 0, skills: ["a"], mode: "warm", labelled: false, why: { t: "warm", by: "c" } }, queue: Session["queue"] = [{ id: "w", kind: "warm", skills: ["a"], minutes: 1, done: false }];
  for (const x of [now, { t: "warmed", skills: ["a"] } as Activity]) readDraft({ user: "x", at: 1, session: { id: "s", goal: { t: "warm", id: "a" }, minutes: 5, started: 1, ms: 0, done: [{ a: now, attempt: "k" }], now: x, open: [], queue, draft } });
  assert.ok(readAttempts({ name: "x", attempts: [a] }).length === 1);
});

const family = () => prepare({
  strands: [], gates: [{ id: "s" }], combos: [],
  nodes: [node("family", 3, [], "s"), ...["fresh", "old", "new", "miss", "slow"].map((id, i) => ({
    ...node(id, 1, [], "s", false), kind: "skill", auto: { s: 2, q: [`${id}.0`], group: "family", grid: [1, i + 1], probe: false },
  }))],
});

test("untouched facts inherit knowledge but no speed until a direct answer or a diagnosed miss", async () => {
  await student();
  const g = family();
  assert.deepEqual((await learner(g)).fluency("new"), { state: "no", days: [], slow: false });
  wins("family", [[0, false], [1, false], [2, false]]);
  const before = await learner(g);
  assert.equal(before.fluency("family"), undefined);
  assert.ok(before.known("new"));
  assert.deepEqual(before.fluency("new"), { state: "can", days: [], slow: false });
  log.record(attempt({ q: "miss.0", v: 0, skills: ["miss"], mode: "warm", ...wrong }));
  log.record(attempt({ q: "family.0", v: 0, skills: ["family"], failed: ["fresh"], ...wrong }));
  log.record(attempt({ q: "slow.0", v: 0, skills: ["slow"], mode: "warm", think: 10000 }));
  const after = await learner(g);
  assert.ok(after.known("family") && after.known("new"));
  assert.ok(!after.known("miss") && !after.known("fresh"));
  assert.equal(after.fluency("miss")?.state, "no");
  assert.ok(after.fluency("slow")?.slow);
  assert.ok(before.known("miss"), "older views retain their own evidence count");
  assert.deepEqual((await today(g)).tasks.find(t => t.kind === "lesson")?.skills, ["family"]);
});

test("a one-minute family warm-up prioritizes slow, missed, unmeasured, then oldest fluent facts", async () => {
  await student();
  const g = family();
  wins("family", [[0, false], [1, false], [2, false]]);
  const timed = (id: string, daysAgo: number, think: number) => {
    for (let v = 0; v < 3; v++) log.record(attempt({ q: `${id}.0`, v, t: Date.now() - daysAgo * DAY + v, skills: [id], mode: "warm", labelled: false, think }));
  };
  timed("old", 5, 1000); timed("old", 4, 1000);
  timed("fresh", 3, 1000); timed("fresh", 2, 1000);
  timed("slow", 1, 9000);
  log.record(attempt({ q: "miss.0", v: 0, skills: ["miss"], ...wrong }));
  const l = await learner(g);
  assert.equal(l.fluency("old")?.state, "fluent");
  assert.deepEqual(pickGridSkills(g, l, "family", 5), ["slow", "miss", "new", "old", "fresh"]);
  const s = await startSession(g, { t: "warm", id: "family" });
  assert.equal(s.minutes, 1);
  assert.deepEqual(s.queue![0].skills, ["slow", "miss", "new", "old"]);
  assert.equal((s.now as P).q, "slow.0");
  const one = await startSession(g, { t: "warm", id: "new" });
  assert.deepEqual(one.queue![0].skills, ["new"]);
});

test("facts that were practised long ago come back with their family, not in the reviews", async () => {
  await student();
  const g = family(), ago = Date.now() - 200 * DAY;
  for (const id of ["family", "old"]) for (const v of [0, 1, 2]) log.record(attempt({ q: `${id}.0`, v, t: ago + v, skills: [id], labelled: false }));
  const l = await learner(g);
  assert.equal(l.state("old"), "refresh");
  assert.deepEqual(l.due(), ["family"]);
});

test("replay checkpoints use version 6 for drill-only speed and negative fact recovery", async () => {
  const g = await student();
  for (let i = 0; i < 128; i++) log.record(attempt({ q: "a.0", v: i % 4, skills: ["a"] }));
  await learner(g);
  const result = <T>(req: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  const db = await result(indexedDB.open("calc-trainer.practice.v1"));
  const saved = await result(db.transaction("meta").objectStore("meta").get([`s${person}`, "replay"]));
  db.close();
  assert.equal(JSON.parse(saved.stamp)[0], 6);
  for (const field of ["proved", "directMissed", "directRight"]) assert.ok(saved[field] instanceof Set);
});

test("a confirmed gap leads back to an unproved hard prerequisite, but Pelajari opens the chosen skill", async () => {
  const g = await student();
  log.record(attempt({ q: "b.0", v: 0, skills: ["b"], ...wrong }));
  const l = await learner(g);
  assert.deepEqual(l.gaps("c"), ["a"]);
  assert.equal(l.start()[0], "a");
  assert.equal((await today(g)).tasks[0].skills[0], l.start()[0]);
  wins("a", [[0, false], [1, false], [2, false]]);
  assert.deepEqual((await learner(g)).gaps("c"), ["b"]);
  const s = await startSession(g, { t: "skill", id: "c" });
  assert.deepEqual(s.queue?.map(t => t.kind), ["lesson"]);
  assert.ok(s.now?.t === "learn" && s.now.skill === "c");
  g.byId.get("c")!.soft = ["b"];
  assert.deepEqual((await learner(g)).gaps("c"), []);
});

test("untimed successes do not trigger a warm-up", async () => {
  const g = await basics();
  wins("a", [[0, false], [1, false], [2, false]]);
  assert.equal((await learner(g)).fluency("a")?.state, "can");
  assert.ok(!(await today(g)).tasks.some(t => t.kind === "warm"));
});

test("the plan follows an incomplete probe, completion and speed measurement", async () => {
  const g = await student();
  const probe: NonNullable<ReturnType<typeof log.probe>> = { started: 1, seed: 1, calc: 1, done: false, events: [] };
  log.identity(() => null, () => probe);
  try {
    const day = await today(g), keys = [day.from];
    log.setDay({ ...day, tasks: day.tasks.map(t => ({ ...t, done: true })) });
    probe.events.push({ q: "a.0", v: 0, uses: ["a"], out: "right", guess: 0.03, ms: 5000 });
    keys.push((await today(g)).from);
    probe.done = true;
    keys.push((await today(g)).from);
    probe.paced = 1;
    keys.push((await today(g)).from);
    assert.equal(new Set(keys).size, 4);
  } finally { log.identity(() => null, () => null); }
});
