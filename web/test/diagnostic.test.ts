// Comprehensive diagnostic regression suite (strictly synthetic/anonymized fixtures, zero PII).
// Locks invariants I1-I9 plus regression repros for Engine.missed() and Engine.proved().
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isAtomic, prepare, probeNodes } from "../src/data.ts";
import { Engine, LENGTH, trust, type Event } from "../src/engine.ts";
import { learnerOf } from "../src/learn/model.ts";

const g = prepare(JSON.parse(readFileSync(new URL("../public/graph.json", import.meta.url), "utf8")));
const nonAtomic = g.nodes.filter((n) => !isAtomic(n));

const mk = (id: string, out: "right" | "wrong" | "skip", o: Partial<Event> = {}): Event => {
  const c = g.combos.find((x) => x.id === id);
  const n = g.byId.get(id);
  const uses = c ? c.uses : [id];
  const q = o.q ?? (c ? c.qs[0]?.id : n?.qs[0]?.id) ?? `${id}.1`;
  const guess = o.guess ?? (c ? 0.05 : 0.03);
  return { q, uses, out, guess, ms: o.ms ?? 20000, ...(o.tag ? { tag: o.tag } : {}), ...(o.passed ? { passed: o.passed } : {}) };
};

const hardParents = (id: string) => {
  const n = g.byId.get(id)!;
  return n.req.filter((r) => !n.soft?.includes(r));
};

const hardAncestors = (ids: string[]) => {
  const out = new Set<string>(), st = [...ids];
  while (st.length) {
    const id = st.pop()!;
    if (out.has(id) || !g.byId.has(id)) continue;
    out.add(id);
    for (const p of hardParents(id)) st.push(p);
  }
  return out;
};

const evalRun = (events: Event[], seed = 1, calc = 1) => {
  const ses = { seed, started: 1, done: false, calc, events };
  const E = new Engine(probeNodes(g, ses), g.combos, { seed, events });
  const l = learnerOf(g, { probe: ses, log: [] });
  return { E, l };
};

const checkCoreInvariants = (label: string, events: Event[], seed = 1, calc = 1) => {
  const { E, l } = evalRun(events, seed, calc);
  const dr = E.directRight(), dm = E.directMissed(), proved = E.proved();
  const startSet = new Set(l.start());

  // I3: direct single-skill miss without later direct right is never placed
  for (const id of dm) assert.notEqual(l.status(id), "placed", `${label} I3: ${id}`);

  // I4 & I8: direct low-guess right is never missing and never in start(); start() has no known skills
  for (const id of dr) {
    assert.notEqual(l.status(id), "missing", `${label} I4 missing: ${id}`);
    assert.ok(!startSet.has(id), `${label} I4 start: ${id}`);
  }
  for (const id of startSet) assert.ok(!l.known(id), `${label} I8 known in start: ${id}`);

  // I5: untouched strand with zero hard-req path from right/passed answers has 0 placed
  const anc = hardAncestors(events.flatMap((e) => e.out === "right" ? e.uses : e.passed ?? []));
  const strandsWithPath = new Set([...anc].map((id) => g.byId.get(id)?.strand).filter(Boolean));
  for (const n of nonAtomic) {
    if (!strandsWithPath.has(n.strand)) {
      assert.notEqual(l.status(n.id), "placed", `${label} I5 untouched strand ${n.strand}: ${n.id}`);
    }
  }

  // I6: no topic with zero proved/placed skills gets gate === "can"
  for (const t of g.gates) {
    if (l.gate(t.id) === "can") {
      assert.ok(t.skills.some((s) => proved.has(s) || l.status(s) === "placed"), `${label} I6: ${t.id}`);
    }
  }

  // I7: no inferred (non-directRight) placed skill has a missing hard prerequisite
  for (const n of nonAtomic) {
    if (l.status(n.id) !== "placed" || dr.has(n.id)) continue;
    for (const p of hardParents(n.id)) {
      assert.notEqual(l.status(p), "missing", `${label} I7: ${n.id}<-${p}`);
    }
  }

  return { E, l };
};

test("I1: one arithmetic right answer never places F-strand, algebra, functions, geometry, or topics", () => {
  for (const id of ["a_add", "m_arith2", "m_arith7"]) {
    const { l } = checkCoreInvariants(`I1:${id}`, [mk(id, "right")]);
    for (const f of ["f_fact", "f_comb", "f_logic", "f_mat"]) {
      assert.notEqual(l.status(f), "placed", `${id} placed ${f}`);
    }
    for (const n of nonAtomic) {
      if ("BCDEFLTPXI".includes(n.strand)) {
        assert.notEqual(l.status(n.id), "placed", `${id} placed ${n.id}`);
      }
    }
    assert.equal(g.gates.filter((t) => l.gate(t.id) === "can").length, 0, `${id} placed a topic`);
  }
});

test("I1b: a single 2-option MC coin flip (guess = 0.4) places zero skills", () => {
  const { l } = checkCoreInvariants("I1b:mc04", [mk("b_eq_paren", "right", { guess: 0.4 })]);
  assert.equal(nonAtomic.filter((n) => l.status(n.id) === "placed").length, 0);
  assert.equal(l.status("b_eq_paren"), "unsure");
});

test("a single foundational miss cannot mark hundreds of descendants missing", () => {
  for (const id of ["a_place", "a_equals", "a_compare"]) {
    const { l } = checkCoreInvariants(id, [mk(id, "wrong")]);
    const missing = nonAtomic.filter(n => n.id !== id && l.status(n.id) === "missing");
    assert.equal(missing.length, 0, id);
  }
});

test("foundational slips have limited reach through hard prerequisites in the authored graph", () => {
  const { nodes } = JSON.parse(readFileSync(new URL("../../content/curriculum.json", import.meta.url), "utf8"));
  const children = new Map<string, string[]>();
  for (const n of nodes) for (const parent of n.req) {
    if (n.soft?.includes(parent)) continue;
    if (!children.has(parent)) children.set(parent, []);
    children.get(parent)!.push(n.id);
  }
  for (const id of ["a_place", "a_equals", "a_compare", "a_neg_mul_sign", "b_eq_sol"]) {
    const reached = new Set([id]);
    for (const parent of reached) for (const child of children.get(parent) ?? []) reached.add(child);
    assert.ok(reached.size - 1 < 300, `${id}: ${reached.size - 1} hard descendants`);
  }
});

test("I2: zero right answers place nothing; an unsure single miss never cascades missing across the graph", () => {
  for (const [label, events] of [
    ["1wrong_a_add", [mk("a_add", "wrong")]],
    ["1skip_a_add", [mk("a_add", "skip")]],
    ["1wrong_m_arith1", [mk("m_arith1", "wrong")]],
  ] as const) {
    const { l } = checkCoreInvariants(label, [...events]);
    assert.equal(nonAtomic.filter((n) => l.status(n.id) === "placed").length, 0, label);
    assert.equal(g.gates.filter((t) => l.gate(t.id) === "can").length, 0, label);
    assert.equal(nonAtomic.filter((n) => l.status(n.id) === "missing").length, 0, label);
  }
  // 2 skips including b_like (genuinely p < 0.5) still places 0 skills and 0 "can" topics
  const { l } = checkCoreInvariants("2skip_blike_marith1", [mk("b_like", "skip"), mk("m_arith1", "skip")]);
  assert.equal(nonAtomic.filter((n) => l.status(n.id) === "placed").length, 0);
  assert.equal(g.gates.filter((t) => l.gate(t.id) === "can").length, 0);
});

test("missed() stays symmetric: unsure missed/tagged skills never flood downward and passed children block flood", () => {
  for (const [label, events, unsureId] of [
    ["skip_agcf_pass_afrsimp", [mk("a_gcf", "skip"), mk("a_fr_simp", "right")], "a_gcf"],
    ["skip_bdistneg_pass_child", [mk("b_dist_neg", "skip"), mk("b_eq_paren", "right"), mk("b_foil", "right")], "b_dist_neg"],
    ["wrong_dspecial_pass_desc", [mk("d_special_r", "wrong"), mk("d_ref", "right"), mk("t_chain", "right")], "d_special_r"],
    ["skip_apow_pass_beval", [mk("a_pow", "skip"), mk("b_eval", "right")], "a_pow"],
  ] as const) {
    const { l } = checkCoreInvariants(label, [...events]);
    assert.equal(l.status(unsureId), "unsure", `${label} root status`);
    assert.equal(nonAtomic.filter((n) => l.status(n.id) === "missing").length, 0, `${label} missing count`);
  }

  // Wrong t_idea + right t_chain: t_chain is placed and blocks downward flood
  const { E, l } = checkCoreInvariants("wrong_tidea_pass_tchain", [mk("t_idea", "wrong"), mk("t_chain", "right")]);
  assert.equal(l.status("t_chain"), "placed");
  assert.ok(!E.missed().has("t_chain"), "passed child t_chain must stop downward flood");

  // Anonymized pattern: compound wrong with tag on a mastered skill (a_order) must not flood through passed skills
  const tagEvents: Event[] = [
    mk("m_arith1", "wrong", { tag: "a_order" }),
    mk("a_fr_simp", "right"),
    mk("b_eval", "right"),
    mk("b_dist", "right"),
    mk("b_eq2", "right"),
    mk("b_foil", "right"),
    mk("c_fn_eval", "right"),
    mk("d_circ", "right"),
  ];
  const res = checkCoreInvariants("tag_on_mastered", tagEvents);
  assert.ok(res.E.p[res.E.ix.get("a_order")!] >= 0.5);
  assert.ok(!res.E.missed().has("a_order"), "mastered tagged skill must not seed missed()");
  assert.equal(nonAtomic.filter((n) => res.l.status(n.id) === "missing").length, 0);
});

test("slow right answer reduces trust but never turns positive evidence negative", () => {
  const before = [mk("a_add", "right", { ms: 15000 }), mk("b_eq1", "right", { ms: 15000 })];
  const slow = mk("b_eq_paren", "right", { ms: 136000 });
  const fast = mk("b_eq_paren", "right", { ms: 15000 });
  assert.ok(trust(before, slow) < trust(before, fast) && trust(before, slow) > 0);
  const { l: ls } = checkCoreInvariants("slow_right", [...before, slow]);
  const { l: lf } = checkCoreInvariants("fast_right", [...before, fast]);
  assert.equal(ls.status("b_eq_paren"), "placed");
  assert.equal(lf.status("b_eq_paren"), "placed");
  assert.ok(ls.p("b_eq_paren") <= lf.p("b_eq_paren"));
});

test("spam-skip tail keeps all core diagnostic invariants intact", () => {
  const events: Event[] = [
    mk("a_fr_add", "right", { ms: 18000 }), mk("b_like", "right", { ms: 12000 }),
    mk("b_eq2", "right", { ms: 15000 }), mk("b_foil", "right", { ms: 20000 }),
    mk("b_quad_fac", "right", { ms: 22000 }), mk("c_fn", "right", { ms: 14000 }),
    mk("c_slope", "right", { ms: 19000 }), mk("c_line_eq", "right", { ms: 21000 }),
    mk("a_exp_rule", "right", { ms: 16000 }), mk("e_log_def", "right", { ms: 25000 }),
    mk("b_frac_eq", "right", { ms: 30000 }), mk("c_quad_v", "right", { ms: 28000 }),
    mk("d_special_r", "wrong", { ms: 25000 }), mk("d_ref", "wrong", { ms: 22000 }),
    mk("e_eq_log", "wrong", { ms: 35000 }), mk("f_comb", "wrong", { ms: 30000 }),
    mk("l_lim_alg", "skip", { ms: 500 }), mk("t_pow", "skip", { ms: 400 }),
    mk("t_chain", "skip", { ms: 600 }), mk("t_prod", "skip", { ms: 500 }),
    mk("i_pow", "skip", { ms: 450 }), mk("i_sub", "skip", { ms: 350 }),
    mk("f_mat", "skip", { ms: 600 }), mk("f_logic", "skip", { ms: 500 }),
    mk("x_ode1_sep", "skip", { ms: 700 }),
  ];
  const { l } = checkCoreInvariants("spam_skip_tail", events);
  assert.ok(l.start().length > 0);
  assert.equal(g.gates.filter((t) => l.gate(t.id) === "can").length, 0);
});

test("I9: partial adaptive probes terminate cleanly and respect all diagnostic invariants", () => {
  const scenarios: [string, (id: string) => boolean][] = [
    ["A_only", (id) => g.byId.get(id)!.strand === "A"],
    ["AB_only", (id) => "AB".includes(g.byId.get(id)!.strand)],
    ["precalc_noF", (id) => "ABCDE".includes(g.byId.get(id)!.strand)],
  ];
  for (const [label, knows] of scenarios) {
    const E = new Engine(probeNodes(g, { calc: 1 }), g.combos, { seed: 1 });
    while (!E.done()) {
      const c = E.next()!;
      E.answer(c, c.uses.every(knows) ? "right" : "skip", undefined, 20000);
    }
    assert.ok(E.events.length >= LENGTH.min && E.events.length <= LENGTH.max, `${label}: n=${E.events.length}`);
    checkCoreInvariants(`probe:${label}`, E.events, 1, 1);
  }
});

test("a miss suspends compounds even after a run of successes", () => {
  for (const out of ["wrong", "skip"] as const) {
    const { E } = evalRun([mk("a_add", "right"), mk("a_mulfact", "right"), mk("m_alg2", out)]);
    const c = E.next()!;
    const previous = Math.max(...E.events.at(-1)!.uses.map(id => g.byId.get(id)!.lv));
    assert.ok(!c.combo && g.byId.get(c.id)!.lv <= previous - 0.3 + 1e-9);
  }
});

test("one answer keeps unconfirmed starts close to the level tested", () => {
  for (const out of ["right", "skip"] as const) {
    const { l } = evalRun([mk("a_add", out)]);
    assert.ok(l.start().length);
    for (const id of l.start()) {
      const n = g.byId.get(id)!;
      assert.ok(out === "right" ? n.lv <= g.byId.get("a_add")!.lv + 0.6 : ["whole", "factors", "negative", "fractions"].includes(n.topic));
    }
  }
});
