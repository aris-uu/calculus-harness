// Lessons, worked solutions and the questions without typing: every text renders, every reference exists, and what can be
// worked out again numerically (derivatives, limits, integrals, curves) agrees with the key. Independent of content/dsl.py.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import katex from "katex";
import { full, prepare, type Question, type Variant, type Lesson, type InputVariant } from "../src/data.ts";
import { evaluate, parse } from "../src/math.ts";

const pub = new URL("../public/", import.meta.url), read = (p: string) => JSON.parse(readFileSync(new URL(p, pub), "utf8"));
const g = prepare(read("graph.json"));
const qs = readdirSync(new URL("q/", pub)).flatMap((f) => full(read(`q/${f}`))) as Question[];
const lessons: [string, Lesson][] = existsSync(new URL("l/", pub)) ? readdirSync(new URL("l/", pub)).map((f) => [f.replace(".json", ""), read(`l/${f}`)]) : [];
const report = (bad: string[]) => assert.equal(bad.length, 0, `${bad.length} problems\n` + [...new Set(bad)].slice(0, 60).join("\n"));

const seen = new Map<string, string>();
/** "" if the text with $LaTeX$ renders. */
function broken(s: string, maths = false): string {
  const k = (maths ? "m" : "t") + s; let r = seen.get(k);
  if (r !== undefined) return r;
  r = "";
  if (!s.startsWith("<svg")) {
    const parts = maths ? ["", s] : s.split("$");
    if (!maths && parts.length % 2 === 0) r = "odd number of $";
    for (let i = 1; i < parts.length && !r; i += 2) try { katex.renderToString(parts[i], { throwOnError: true, strict: false, trust: true }); } catch (e) { r = String((e as Error).message).slice(0, 120); }
    if (!r && !maths && /\\[a-z]+|\^|_\{|#[a-z]/i.test(parts.filter((_, i) => i % 2 === 0).join(" "))) r = "maths outside $";
    if (!r && /#[^#]+#/.test(s)) r = "unfilled #...#";
  }
  seen.set(k, r);
  return r;
}

test("all texts render", () => {
  const bad: string[] = [];
  const t = (id: string, s?: string, m = false) => { if (s === undefined) return; const e = broken(s, m); if (e) bad.push(`${id}: ${e}: ${s.slice(0, 160)}`); };
  for (const q of qs) for (const v of q.v as any[]) {
    t(q.id, v.p); t(q.id, v.msg);
    for (const s of v.st ?? []) { t(q.id, s.d); t(q.id, s.w); t(q.id, s.q); t(q.id, s.x, true); t(q.id, s.l, true); t(q.id, s.a, true); }
    for (const b of v.bad ?? []) t(q.id, b[2]);
    if (q.kind === "input") for (const l of v.l ?? []) t(q.id, l);
    if (q.kind === "mc") { v.o.forEach((o: string) => t(q.id, o)); v.m?.forEach((o: string) => t(q.id, o)); }
    if (q.kind === "tap") { t(q.id, v.e, true); Object.values(v.m ?? {}).forEach((o) => t(q.id, o as string)); }
    if (q.kind === "flaw") { v.lines.forEach((o: string) => t(q.id, o, true)); t(q.id, v.fix, true); }
    if (q.kind === "order") [...v.items, ...(v.extra ?? [])].forEach((o: string) => t(q.id, o));
    if (q.kind === "match") [...v.l, ...v.r].forEach((o: string) => t(q.id, o));
    if (q.kind === "signs") { v.x.forEach((o: string) => t(q.id, o, true)); v.rows.forEach((r: any) => t(q.id, r.l)); }
  }
  for (const [id, l] of lessons) { t(id, l.idea); t(id, l.trap); t(id, l.rule, true); }
  report(bad);
});

test("references exist and shapes are complete", () => {
  const bad: string[] = [], ids = new Set(qs.map((q) => q.id));
  for (const q of qs) for (const v of q.v as any[]) {
    const n = (v.st ?? []).length;
    if (v.st) for (const s of v.st) { if (!s.d || !s.x) bad.push(`${q.id}: step without text`); if (s.k && !g.byId.has(s.k)) bad.push(`${q.id}: step skill ${s.k}`); }
    if (v.st && !n) bad.push(`${q.id}: empty solution`);
    if (q.kind === "tap") for (const o of v.ok) if (!v.e.includes(`tap=${o}}`)) bad.push(`${q.id}: tap ${o}`);
    if (q.kind === "tap" && (v.e.match(/tap=/g) ?? []).length < 2) bad.push(`${q.id}: only one part to tap`);
    if (q.kind === "flaw" && !(v.ok >= 0 && v.ok < v.lines.length)) bad.push(`${q.id}: flaw line`);
    if (q.kind === "order" && new Set([...v.items, ...(v.extra ?? [])]).size !== v.items.length + (v.extra ?? []).length) bad.push(`${q.id}: same item twice`);
    if (q.kind === "match" && new Set(v.r).size !== v.r.length) bad.push(`${q.id}: same right side twice`);
  }
  for (const [id, l] of lessons) if (!ids.has(l.ex)) bad.push(`${id}: example ${l.ex}`);
  for (const p of g.quizzes) for (const i of p.items) if (!g.exam.has(i)) bad.push(`${p.id}: ${i}`);
  for (const t of g.gates) if (!t.skills.length) console.log(`topic without skills: ${t.id}`);
  report(bad);
});

// ---- the calculus, worked out again ----
const E = (s: string) => { const a = parse(s); return (env: Record<string, number>) => evaluate(a, env); };
const near = (a: number, b: number, tol = 1e-4) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const XS = [0.31, 0.77, 1.19, 1.83, 2.41, 3.3, -0.43, -1.27, -2.2, 0.052, 5.9];
/** Compares f' with d at the points where both exist; null if there are too few. */
function derives(f: (x: number) => number, d: (x: number) => number): boolean | null {
  let n = 0;
  for (const x of XS) {
    const h = 1e-6 * Math.max(1, Math.abs(x)), v = [-2, -1, 1, 2].map((k) => f(x + k * h)), y = d(x);
    if (![...v, y].every(Number.isFinite) || Math.abs(y) > 1e6 || Math.max(...v.map(Math.abs)) > 1e7) continue;
    const z = (v[0] - 8 * v[1] + 8 * v[2] - v[3]) / (12 * h);
    if (!near(z, y, 1e-3)) return false;
    n++;
  }
  return n >= 3 ? true : null;
}
// The three Gauss weights sum to two on [-1, 1]. Each panel maps that interval to width h.
const quad = (f: (x: number) => number, a: number, b: number) => { const n = 4000, h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) { const m = a + (i + 0.5) * h, r = (h / 2) * Math.sqrt(0.6); s += (5 * f(m - r) + 8 * f(m) + 5 * f(m + r)) / 9; } return s * h / 2; };

test("derivatives, limits, integrals and curves agree with numbers", (t) => {
  const bad: string[] = [], n = { d: 0, lim: 0, int: 0, curve: 0 };
  for (const q of qs.filter((q) => q.kind === "input")) for (const v of q.v as InputVariant[]) {
    const w = v.w; if (!w) continue;
    const say = (s: string) => bad.push(`${q.id}: ${s} | ${v.p.slice(0, 140)}`);
    try {
      const vals = new Map((w.vals ?? []).map(([l, e]) => [l.replace(/[\s=$]/g, "").replace(/\\left|\\right/g, ""), e]));
      for (const [l, e] of vals) {
        const up = l.includes("(") ? l.replace(/('*)\(([a-z])\)$/, "$1'($2)") : `${l}'`, x = l.match(/\(([a-z])\)$/)?.[1] ?? "x";
        const d = vals.get(up); if (!d || up === l) continue;
        const f = E(e), k = E(d), free = [...new Set([...e.replace(/\\[a-z]+/gi, "").matchAll(/[a-z]/g)].map((m) => m[0]))].filter((c) => c !== x && c !== "e"), env = Object.fromEntries(free.map((c, i) => [c, 1.37 + i * 0.6]));
        const r = derives((z) => f({ ...env, [x]: z }), (z) => k({ ...env, [x]: z }));
        if (r === false) say(`${up} = ${d} is not the derivative of ${e}`); else if (r) n.d++;
      }
      if (w.int && w.int.length === 2) {
        const f = E(w.int[0]), F = E(v.a[0]), x = w.int[1];
        const r = derives((z) => F({ [x]: z, C: 0 }), (z) => f({ [x]: z }));
        if (r === false) say(`${v.a[0]} is not an antiderivative of ${w.int[0]}`); else if (r) n.int++;
      } else if (w.int && w.int.length === 4 && !/[a-df-z]/.test((w.int[2] + w.int[3]).replace(/\\[a-z]+/gi, ""))) {
        const f = E(w.int[0]), a = E(w.int[2])({}), b = E(w.int[3])({}), r = quad((z) => f({ [w.int![1]]: z }), a, b), k = E(v.a[0])({});
        if (Number.isFinite(r) && Number.isFinite(k)) { if (!near(r, k, 2e-3)) say(`integral of ${w.int[0]} is ${r}, key ${v.a[0]}`); else n.int++; }
      }
      if (w.lim && !/infty/.test(w.lim[2])) {
        const [f0, x, to, side] = w.lim, f = E(f0), a = E(to)({}), k = E(v.a[0])({});
        const at = (h: number) => (side === "+" ? f({ [x]: a + h }) : side === "-" ? f({ [x]: a - h }) : (f({ [x]: a + h }) + f({ [x]: a - h })) / 2), r = at(1e-4);
        if (Number.isFinite(r) && Number.isFinite(k)) { if (!near(r, k, 5e-3)) say(`limit of ${f0} is about ${r}, key ${v.a[0]}`); else n.lim++; }
      }
      if (w.curve) {
        const [F, d1] = [E(w.curve[0]), E(w.curve[1])]; let ok = 0;
        for (const x of XS) for (let y0 = -4; y0 < 4; y0 += 0.5) {
          if (!(F({ x, y: y0 }) * F({ x, y: y0 + 0.5 }) < 0)) continue;
          const root = (z: number) => { let a = y0 - 0.2, b = y0 + 0.7; if (!(F({ x: z, y: a }) * F({ x: z, y: b }) < 0)) return NaN; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (F({ x: z, y: a }) * F({ x: z, y: c }) <= 0) b = c; else a = c; } return (a + b) / 2; };
          const h = 1e-4, z = (root(x + h) - root(x - h)) / (2 * h), k = d1({ x, y: root(x) });
          if (!Number.isFinite(z) || !Number.isFinite(k) || Math.abs(k) > 50) continue;
          if (!near(z, k, 1e-2)) say(`slope of the curve at x=${x} is ${z}, not ${k}`); else ok++;
        }
        if (ok) n.curve++;
      }
    } catch (e) { say(String(e)); }
  }
  t.diagnostic(`checked again: ${n.d} derivatives, ${n.lim} limits, ${n.int} integrals, ${n.curve} curves`);
  report(bad);
});
