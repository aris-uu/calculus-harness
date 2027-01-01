import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readRun } from "../results-format.ts";
import { full, isChoice, prepare } from "../src/data.ts";
import { area, bands, defaultRatings, OnboardingController, presetFromDemo, type BandId, type Ratings } from "../src/proto-engines.ts";
import { rng, type Outcome, type Pick } from "../src/engine.ts";

const graph = prepare(JSON.parse(readFileSync(new URL("../public/graph.json", import.meta.url), "utf8")));
const school = presetFromDemo({ activity: "school", stage: "smp" });
const calculus = presetFromDemo({ activity: "college", stage: "calculus" });
const returning = presetFromDemo({ activity: "graduate", stage: "sma", frequency: "long" });

test("Survey presets reflect school, current calculus and a long break", () => {
  assert.deepEqual(school, { frac: "can", alg: "can", fn: "unsure", trig: "new", diff: "new", int: "new" });
  assert.deepEqual(calculus, { frac: "can", alg: "can", fn: "can", trig: "can", diff: "unsure", int: "unsure" });
  assert.deepEqual(returning, { frac: "can", alg: "unsure", fn: "new", trig: "new", diff: "new", int: "new" });
  assert.deepEqual(presetFromDemo({ activity: "school", stage: "prep" }), { frac: "can", alg: "can", fn: "can", trig: "can", diff: "unsure", int: "unsure" });
  assert.deepEqual(presetFromDemo({ activity: "graduate", stage: "post", frequency: "often" }), { frac: "can", alg: "can", fn: "can", trig: "can", diff: "can", int: "unsure" });
  assert.notDeepEqual(returning, presetFromDemo({ activity: "graduate", stage: "post", frequency: "often" }));
});

test("Reviewed ratings change routing without recording evidence", () => {
  const advanced = Object.fromEntries(bands.map(id => [id, "can"])) as Ratings;
  const c = new OnboardingController(graph, advanced);
  const beginner = new OnboardingController(graph, returning);
  const first = c.next()!;
  assert.equal(c.next(), first);
  assert.equal(c.events.length, 0);
  assert.equal(c.engine.proved().size, 0);
  assert.equal(c.snapshot().proved, 0);
  assert.deepEqual(c.roughMap().ready, ["frac"]);
  assert.ok(first.uses.some(id => graph.byId.get(id)!.lv >= 5));
  assert.ok(beginner.next()!.uses.every(id => graph.byId.get(id)!.lv <= 3.6));
});

test("Ambiguous misses and skips isolate a member of the real compound question", () => {
  for (const out of ["wrong", "skip"] as const) {
    const c = new OnboardingController(graph, school);
    const p = c.next()!;
    assert.ok(graph.combos.some(x => x.id === p.id));
    c.answer(out, { ms: 4100 });
    assert.equal(c.events[0].ms, 4100);
    assert.equal(c.events[0].out, out);
    const follow = c.next()!;
    assert.equal(follow.uses.length, 1);
    assert.ok(p.uses.includes(follow.uses[0]));
    assert.equal(follow.combo, false);
  }
});

const prep = presetFromDemo({ activity: "school", stage: "prep" });
const honors = Object.fromEntries(bands.map(b => [b, "can"])) as Ratings;
const main = (p: Pick) => p.uses.map(id => graph.byId.get(id)!).reduce((a, b) => a.lv >= b.lv ? a : b);
const parents: Record<BandId, BandId[]> = {
  frac: [], alg: ["frac"], fn: ["alg"], trig: ["alg"], diff: ["fn", "trig"], int: ["diff"],
};

function coherent(c: OnboardingController) {
  const map = c.roughMap();
  assert.deepEqual(Object.values(map).flat().sort(), [...bands].sort());
  for (const b of bands) {
    if (parents[b].some(parent => !map.strong.includes(parent))) assert.ok(map.later.includes(b), b);
  }
}

type Respond = (b: BandId, p: Pick) => { out: Outcome; tag?: string; passed?: string[] };

function finish(c: OnboardingController, respond: Respond) {
  const before = structuredClone(c.events);
  assert.equal(c.count, 0);
  while (!c.isDone) {
    const p = c.next()!;
    assert.ok(p && p.q.n && ["input", "mc"].includes(p.q.kind));
    assert.ok(!c.events.some(e => e.q === p.q.id));
    const band = area(main(p));
    const gain = p.uses.reduce((sum, id) => sum + (1 - 2 * Math.abs(c.engine.p[c.engine.ix.get(id)!] - 0.5)), 0);
    assert.equal(p.gain, gain);
    const { out, tag, passed } = respond(band, p);
    c.answer(out, { tag, passed, ms: 14000 });
    assert.deepEqual(c.diagnostics().trace.at(-1), { q: p.q.id, band, uses: p.uses, out, tag, passed, ms: 14000 });
    coherent(c);
  }
  assert.equal(c.next(), null);
  assert.equal(c.count, { short: 7, daily: 3, full: 12 }[c.batch]);
  assert.deepEqual(c.events.slice(0, before.length), before);
}

function extend(c: OnboardingController, respond: Respond) {
  c.startDailyBatch();
  finish(c, respond);
  c.startFullProfile();
  finish(c, respond);
  assert.equal(c.events.length, 22);
  assert.equal(new Set(c.diagnostics().trace.map(e => e.band)).size, 6);
}

const personas: [string, Ratings, BandId[], BandId[], BandId[]][] = [
  ["Adult returning to arithmetic", returning, [], ["frac"], []],
  ["SMP with shaky algebra", school, ["frac"], ["alg"], []],
  ["UTBK with two parallel gaps", prep, ["frac", "alg"], ["fn", "trig"], []],
  ["Functions without trigonometry", prep, ["frac", "alg", "fn"], ["trig"], []],
  ["Calc 1 with a careless sign slip", calculus, ["frac", "alg", "fn", "trig"], ["diff"], []],
  ["Calc 1 ready for integrals", { ...calculus, int: "new" }, ["frac", "alg", "fn", "trig", "diff"], [], ["int"]],
  ["Honors calculus", honors, [...bands], [], []],
  ["Honors unsure about integrals", { ...honors, int: "unsure" }, [...bands], [], []],
];

for (const [name, ratings, strong, strengthen, ready] of personas) {
  test(name, () => {
    const slip = strengthen.includes("diff");
    const c = new OnboardingController(graph, ratings, slip ? 2 : 42);
    let slipTag = "";
    const respond: Respond = (b, p) => {
      if (slip && !slipTag && b === "diff") {
        const tag = p.uses.find(id => area(graph.byId.get(id)!) === "frac");
        if (tag) {
          slipTag = tag;
          return { out: "wrong", tag, passed: p.uses.filter(id => id !== tag).slice(0, 1) };
        }
      }
      return { out: strong.includes(b) ? "right" : ratings[b] === "new" ? "skip" : "wrong" };
    };
    if (ratings === calculus) {
      const first = main(c.next()!);
      assert.equal(area(first), "diff");
      assert.ok(first.lv >= 5 && first.lv <= 6.2);
    }
    finish(c, respond);
    const later = bands.filter(b => ![...strong, ...strengthen, ...ready].includes(b));
    assert.deepEqual(c.roughMap(), { strong, strengthen, ready, later });
    assert.equal(area(c.dayOne()), strengthen[0] ?? ready[0] ?? "int");
    const { trace, bands: stats } = c.diagnostics();
    if (slip) {
      const follow = trace[trace.findIndex(e => e.tag === slipTag) + 1];
      assert.ok(slipTag && follow.band === "frac" && follow.uses.includes(slipTag));
      assert.equal(follow.out, "right");
      assert.equal(stats.frac.tagMiss, 1);
      assert.equal(stats.frac.directMiss, 0);
      assert.ok(stats.frac.directRight > 0);
    }
    if (ratings === calculus) assert.ok(["fn", "trig"].every(b => trace.some(e => e.band === b)));
    if (!strong.length) assert.ok(trace.filter(e => e.band !== "frac").length <= 2);
    extend(c, respond);
  });
}

test("Integration skills in mixed X topics belong to integrals", () => {
  for (const id of ["x_exp_int", "x_ln_int", "x_hyp_int", "x_invtrig_int"]) {
    assert.equal(area(graph.byId.get(id)!), "int");
  }
  assert.equal(area(graph.byId.get("x_logdiff")!), "diff");
  assert.equal(area({ ...graph.byId.get("x_logdiff")!, topic: "integration" }), "int");
});

test("A skipped new band stays ready, an attempted error needs work", () => {
  const preInt: Ratings = { frac: "can", alg: "can", fn: "unsure", trig: "unsure", diff: "unsure", int: "new" };
  for (const out of ["skip", "wrong"] as const) {
    const c = new OnboardingController(graph, preInt, 2);
    finish(c, b => {
      if (b !== "int") return { out: "right" };
      const { bands: stats, trace } = c.diagnostics();
      assert.ok(stats.diff.meanP >= 0.65 && !stats.diff.directMiss);
      assert.ok(bands.slice(0, 5).every(id => trace.some(e => e.band === id)));
      return { out };
    });
    const stats = c.diagnostics().bands;
    assert.equal(stats.int.directMiss, 1);
    assert.equal(stats.int.bucket, out === "skip" ? "ready" : "strengthen");
  }
});

test("A passed ingredient in a failed calculus problem cannot certify algebra", () => {
  const c = new OnboardingController(graph, honors);
  const p = c.next()!;
  const ingredient = p.uses.find(id => area(graph.byId.get(id)!) === "alg")!;
  assert.ok(ingredient);
  c.answer("wrong", { passed: [ingredient] });
  assert.equal(c.diagnostics().bands.alg.directRight, 0);
  assert.deepEqual(c.roughMap().strong, []);
});

test("Adversarial sequences preserve prerequisite order after every answer", () => {
  for (let seed = 1; seed <= 8; seed++) {
    const c = new OnboardingController(graph, honors, seed);
    const random = rng(seed);
    const respond: Respond = (b, p) => {
      if (seed <= 2) return { out: b === (seed === 1 ? "diff" : "frac") ? "wrong" : "right" };
      const out = (["right", "wrong", "skip"] as const)[Math.floor(random() * 3)];
      if (out !== "wrong" || !p.combo || random() < 0.5) return { out };
      const [tag, ...passed] = p.uses;
      return { out, tag, passed };
    };
    finish(c, respond);
    extend(c, respond);
    if (seed <= 2) {
      const stats = c.diagnostics().bands;
      assert.ok(stats.int.directRight && stats[seed === 1 ? "diff" : "frac"].directMiss);
      assert.equal(stats.int.bucket, "later");
    }
  }
});

test("Daily micro-diagnostic stays on active strengthen/ready bands instead of locked later bands", () => {
  const c = new OnboardingController(graph, presetFromDemo({ activity: "school", stage: "smp" }), 42);
  finish(c, b => ({ out: b === "frac" ? "right" : "skip" }));
  const map = c.roughMap();
  assert.deepEqual(map.strong, ["frac"]);
  assert.deepEqual(map.strengthen, ["alg"]);
  assert.ok(map.later.includes("fn") && map.later.includes("trig"));
  c.startDailyBatch();
  const dailyBands: BandId[] = [];
  for (let i = 0; i < 3; i++) {
    const p = c.next()!;
    const band = area(p.uses.map(id => graph.byId.get(id)!).reduce((a, b) => a.lv >= b.lv ? a : b));
    dailyBands.push(band);
    c.answer("skip");
  }
  assert.ok(dailyBands.every(b => b === "alg"), `expected daily check on active alg band, got ${dailyBands.join(",")}`);
});

test("Struggling learners step down in difficulty and get foundational Day-1 recommendations", () => {
  const c = new OnboardingController(graph, presetFromDemo({ activity: "graduate", stage: "sma", frequency: "long" }), 42);
  const levels: number[] = [];
  finish(c, (_b, p) => {
    const lv = Math.max(...p.uses.map(id => graph.byId.get(id)!.lv));
    levels.push(lv);
    return { out: "skip" };
  });
  assert.ok(Math.min(...levels.slice(2)) <= 1.2, `expected step-down to foundational arithmetic <= 1.2, got ${levels.join(",")}`);
  assert.ok(c.dayOne().lv <= 1.5, `expected foundational Day-1 lesson, got ${c.dayOne().id} (lv ${c.dayOne().lv})`);
});

test("OnboardingController resumes cleanly from persisted events and passes server readRun() validation", () => {
  const seed = 777;
  const firstHalf = new OnboardingController(graph, calculus, seed);
  const answered: any[] = [];
  const loadVariant = (qid: string, idx: number) => {
    const owner = qid.startsWith("m_") ? "_combo" : qid.split(".")[0];
    const qs = full(JSON.parse(readFileSync(new URL(`../public/q/${owner}.json`, import.meta.url), "utf8")));
    const q = qs.find(x => x.id === qid)!;
    const v = idx % q.v.length;
    return { v, item: q.v[v] };
  };
  const step = (c: OnboardingController, out: Outcome) => {
    const p = c.next()!;
    const { v, item } = loadVariant(p.q.id, c.events.length);
    c.answer(out, { ms: 5200 });
    const ev = c.events.at(-1)!;
    answered.push({
      ...ev, v, item, ms: 5200, think: 2100,
      ...(isChoice(item) ? { choice: 0 } : { typed: item.a }),
    });
  };
  for (let i = 0; i < 3; i++) step(firstHalf, "right");
  assert.equal(firstHalf.count, 3);
  assert.equal(firstHalf.isDone, false);

  // Resume mid-short-check after reload
  const resumed = new OnboardingController(graph, calculus, seed, answered);
  assert.equal(resumed.count, 3);
  while (!resumed.isDone) step(resumed, "right");
  assert.equal(resumed.events.length, 7);

  // Extend into full profile from persisted events with defaultRatings fallback
  const fullCtrl = new OnboardingController(graph, defaultRatings(), seed, answered);
  fullCtrl.startFullProfile();
  assert.equal(fullCtrl.count, 0);
  assert.equal(fullCtrl.limit, 12);
  while (!fullCtrl.isDone) step(fullCtrl, "right");
  assert.equal(fullCtrl.events.length, 19);

  // Server validation accepts the persisted session unchanged
  const parsed = readRun({
    name: "Faris",
    session: { seed, started: Date.now(), done: true, calc: 1, events: answered },
  });
  assert.equal(parsed.session.events.length, 19);
  assert.equal(parsed.session.calc, 1);
  assert.equal(parsed.session.done, true);
});
