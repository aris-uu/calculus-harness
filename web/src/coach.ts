// What the player says and records, without any of the drawing: where someone is in the solution, which hint comes next,
// which line to ask for, where an answer departs from the key, and the Attempt that is kept. Runs in Node for the tests.
import type { Graph, Step, Variant } from "./data.ts";
import type { Activity, Attempt, Draft, Help, Line, Mode, Session, Status } from "./learn/types.ts";
import { check, equal, evaluate, parse, vars, type InputVariant } from "./math.ts";

export type Problem = Extract<Activity, { t: "problem" }>;
export const draft0 = (): Draft => ({ lines: [], at: 0, help: 0, steps: 0, tries: 0, ms: 0 });
/** No hints and no ticks per line. */
export const strict = (m: Mode) => m === "check" || m === "test" || m === "mock" || m === "warm";
export const skillAt = (st: Step[] | undefined, i: number, own: string) => st?.[i]?.k ?? own;

// ---- reading ----
const read = (s: string) => { try { return parse(s); } catch { return null; } };
export const sameValue = (a: string, b: string, pos = false) => { const x = read(a), y = read(b); return !!x && !!y && equal(x, y, pos); };
const sameForm = (a: string, b: string) => { const x = read(a), y = read(b); return !!x && !!y && JSON.stringify(x) === JSON.stringify(y); };
/** Left sides are compared without spacing, dollars and the equals sign. */
const side = (l: string) => l.replace(/[\s$=]|\\[,;!]|\\left|\\right/g, "");

/** The step a line stands for: the same expression if there is one, else the first of equal value. -1: none. */
export function stepOf(st: Step[], line: Line): number {
  const at = st.flatMap((s, i) => (s.a !== undefined && (!line.l || !s.l || side(s.l) === side(line.l)) ? [i] : []));
  return at.find((i) => sameForm(st[i].a!, line.x)) ?? at.find((i) => sameValue(st[i].a!, line.x)) ?? -1;
}
/** The first step not done yet, from the lines that were accepted. other: the student goes a way of their own. */
export function place(st: Step[], lines: Line[], from = 0): { step: number; other: boolean } {
  let far = from - 1, known = !lines.length;
  for (const l of lines) { const i = stepOf(st, l); if (i >= 0) { known = true; far = Math.max(far, i); } }
  return { step: Math.min(far + 1, st.length - 1), other: !known };
}

// ---- the answer and its steps ----
const bare = (l: string) => l.replace(/\$/g, "").trim().replace(/\s*=$/, "").trim();
const NAME = /^(?:\\text\{[^}]*\}|\\d?frac\{d\\?\w*\}\{d\\?\w+\}|(?:\([a-z][+-][a-z]\)|[A-Za-z])(?:_\{?\w+\}?|'|\((?:[\w,.-]|\\pi)*\))*)$/;
/** What the question asks for, written before the field: "A". Empty: only "=". Never a calculation of the last step (34\times10+6), which would give the answer away. */
export function ending(v: InputVariant & { st?: Step[] }): string {
  if (v.l?.[0]) return bare(v.l[0]);
  const last = v.st?.findLast((s) => s.a !== undefined), l = bare(last?.l ?? ""), tight = l.replace(/\s/g, "");
  if (!l || last!.a !== v.a[0] || !NAME.test(tight)) return "";
  return l;
}
/** The question with that prefix, for a single field. */
export const single = <V extends InputVariant>(v: V): V => ({ ...v, l: [`$${ending(v)} =$`] });
/** The steps before the answer that get a line: those with a left side, or all of them when none has one. */
export function stepRows(st: Step[] | undefined): number[] {
  if (!st) return [];
  const last = st.findLastIndex((s) => s.a !== undefined), all = st.map((_, i) => i).filter((i) => i < last), own = all.filter((i) => st[i].l && st[i].a !== undefined);
  return own.length ? own : all;
}
export const stepLine = (st: Step[], i: number): { l: string; x: string; step: number; name?: string } => (st[i].l && st[i].a !== undefined ? { l: bare(st[i].l!), x: "", step: i } : { l: "", x: "", step: i, name: st[i].d });

// ---- hints ----
export type Level = 1 | 2 | 3 | 4 | 5;
/** The levels there is something to say on, for one step. */
export function levels(st: Step[] | undefined, at: number, has: { rule: boolean; alike: boolean }): Level[] {
  const s = st?.[at];
  return [...(s ? [1] : []), ...(s?.q ? [2] : []), ...(has.rule || s?.w ? [3] : []), ...(has.alike ? [4] : []), ...(s ? [5] : [])] as Level[];
}
export const nextLevel = (all: Level[], reached: number): Level | null => all.find((l) => l > reached) ?? null;
export const more = (a: Help, b: number): Help => Math.max(a, b) as Help;
/** From a rule on, a right answer no longer shows that someone can do it alone. */
export const independent = (h: Help) => h <= 2;

// ---- a wrong answer ----
/** The response written for exactly this mistake. */
export function response(v: InputVariant, typed: string[]): { tag: string; msg?: string; passed?: string[] } | null {
  for (const [w, tag, msg, passed] of v.bad ?? []) if (typed.some((t) => sameValue(w, t, !!v.pos))) return { tag, msg, ...(passed ? { passed } : {}) };
  return null;
}
/** The one line to ask for when only a wrong answer is known: the middle of the steps still in doubt. null: nothing left worth asking. */
export function keyStep(st: Step[] | undefined, lo = 0): number | null {
  if (!st) return null;
  const last = st.findLastIndex((s) => s.a !== undefined), end = st[last]?.a;
  const c = st.flatMap((s, i) => (i >= lo && i < last && s.a !== undefined && !sameValue(s.a, end!) ? [i] : []));
  return c.length ? c[(c.length - 1) >> 1] : null;
}
/** One step as a question of its own. What the prompt shows decides the keys, so all steps of a question get the same ones. */
export function stepQuestion(v: Variant, st: Step[], i: number): InputVariant {
  const s = st[i], own = "a" in v ? v : null, letters = new Set(own ? own.a.flatMap((a) => { const x = read(a); return x ? [...vars(x)] : []; }) : []);
  for (const a of s.ba ?? [s.a!]) { const x = read(a); if (x) for (const n of vars(x)) letters.add(n); }
  for (const y of st) for (const n of y.l?.match(/^[a-z](?=')?/) ?? []) letters.add(n); // left sides too: the keys must not move from one step to the next
  const names = [...letters].map((n) => `$${n === "th" ? "\\theta" : n}$`).join(" ");
  const last = i === st.length - 1 && own;
  return { p: `${v.p} ${names}`, a: s.ba ?? [s.a!], l: s.l ? [`$${s.l}$`] : undefined, form: last ? own.form : "any", ...(own?.pos ? { pos: 1 } : {}), ...(last && own.bad ? { bad: own.bad } : {}) };
}
export const checkStep = (q: InputVariant, typed: string[]) => check(q, typed);
/** Whether a step can be left to the student. */
export const askable = (s: Step) => s.a !== undefined || !!s.ba;

// ---- a line with boxes ----
const put = (shape: string, xs: string[]) => { let i = 0; return shape.replace(/\\square ?/g, () => `{${xs[i++] ?? ""}}`); };
/** The innermost brackets of a line, with the boxes that are in them. */
function brackets(shape: string) {
  const out: { s: string; from: number; n: number }[] = [];
  for (const m of shape.matchAll(/\(([^()]*)\)/g)) { const n = m[1].split("\\square").length - 1; if (n) out.push({ s: m[1], from: shape.slice(0, m.index).split("\\square").length - 1, n }); }
  return out;
}
const plainNumber = /^-?\d+$/;
export type Boxes = { kind: "right" } | { kind: "nudge"; field: number; code: string }
  /** bad: the boxes to change. got, want: the value of the bracket they are in, and the number of the question it should be. */
  | { kind: "wrong"; bad: number[]; got?: [line: string, value: string]; want?: string };
/** p: the question, whose numbers a bracket can stand for. Parts that may change places, as in 7 × 23, count either way round. */
export function checkBoxes(s: Step, typed: string[], p = ""): Boxes {
  const want: string[] = s.ba!, shape = s.b!;
  for (const [i, x] of typed.entries()) {
    if (!x.trim()) return { kind: "nudge", field: i, code: "empty" };
    const y = read(x); if (!y) return { kind: "nudge", field: i, code: "unsure" };
    if (plainNumber.test(want[i]) && !plainNumber.test(x.replace(/\s|\{,\}(?=\d{3})/g, "")) && sameValue(x, want[i])) return { kind: "nudge", field: i, code: "finish" };
  }
  const bad = typed.flatMap((x, i) => (sameValue(x, want[i]) ? [] : [i]));
  if (!bad.length) return { kind: "right" };
  const left: string[] = [...want], moved = typed.every((x) => { const i = left.findIndex((w) => sameValue(w, x)); if (i < 0) return false; left.splice(i, 1); return true; });
  const parts = (xs: string[]) => put(shape, xs).split(/=|,\\quad/).filter((x) => x.trim()), inside = brackets(shape);
  const worth = (g: (typeof inside)[number], xs: string[]) => put(g.s, xs.slice(g.from, g.from + g.n));
  if (moved && parts(typed).every((x, i) => x === parts(want)[i] || sameValue(x, parts(want)[i])) && inside.every((g) => sameValue(worth(g, typed), worth(g, want)))) return { kind: "right" };
  const g = inside.find((g) => bad.some((i) => i >= g.from && i < g.from + g.n) && !sameValue(worth(g, typed), worth(g, want)));
  if (g && typed.slice(g.from, g.from + g.n).every((x) => plainNumber.test(x))) {
    const value = (xs: string[]) => { try { return String(evaluate(parse(worth(g, xs)), {})); } catch { return ""; } }, need = value(want);
    if (need && new Set<string>(p.match(/\d+/g)).has(need)) return { kind: "wrong", bad, got: [worth(g, typed).replace(/[{}]/g, ""), value(typed)], want: need };
  }
  return { kind: "wrong", bad };
}

/** Offer to stop for a lower skill? One miss is a slip: only when it happens again here, or when the skill is new. */
export const offerStop = (skill: string, own: string[], missed: number, state: Status, depth: number, declined: string[] = []) =>
  !!skill && !own.includes(skill) && depth < 2 && !declined.includes(skill) && (missed >= 2 || state === "new" || state === "unsure" || state === "missing" || state === "learning" && missed >= 1);

/** The step from which someone's work departs from the key: what they marked, the first wrong line, or the step of a recognised mistake. null: not known, and then not said. worked: the lines are working, not several answers. */
export function departs(st: Step[], d: Draft, own: string, worked = false): number | null {
  const m = d.more ?? {};
  if (m.marked !== undefined) return m.marked;
  if (m.tag) { const i = st.findIndex((s) => (s.k ?? own) === m.tag); if (i >= 0) return i; }
  if (worked && d.lines.length > 1) { const ok = d.lines.filter((l) => l.x).map((l) => stepOf(st, l)), bad = ok.indexOf(-1); if (bad > 0 && ok[bad - 1] >= 0) return Math.min(ok[bad - 1] + 1, st.length - 1); }
  return null;
}

// ---- what is kept ----
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export interface Done { out: "right" | "wrong" | "skip"; lines?: Line[]; typed?: string[]; pick?: unknown }
export function attempt(p: { q: string; v: number; item: Variant; skills: string[]; mode: Mode; labelled: boolean; ctx?: string }, d: Draft, r: Done, now = Date.now()): Attempt {
  const m = d.more ?? {}, uniq = [...new Set(d.failed ?? [])];
  return {
    id: uid(), t: now, q: p.q, v: p.v, item: p.item, skills: p.skills, out: r.out, first: d.first ?? r.out, help: m.key ? 6 : d.help,
    tries: d.tries, ms: Math.max(1, Math.round(d.ms)), mode: p.mode, labelled: p.labelled,
    ...(r.typed?.length ? { typed: r.typed } : {}), ...(r.lines?.length ? { lines: r.lines } : {}), ...(r.pick != null ? { pick: r.pick } : {}),
    ...(m.passed?.length ? { passed: m.passed } : {}), ...(m.tag ? { tag: m.tag } : {}), ...(uniq.length ? { failed: uniq } : {}), ...(m.unknown ? { unknown: m.unknown } : {}),
    ...(d.think ? { think: Math.round(d.think) } : {}), ...(d.pace?.length ? { pace: d.pace.slice(0, 32) } : {}),
    ...(m.stuck ? { stuck: m.stuck } : {}), ...(m.flagged ? { flagged: m.flagged } : {}), ...(p.ctx ? { ctx: p.ctx } : {}),
  };
}

// ---- session ----
/** How far along, as the planner sees it: what is still left decides, not what has been done. Full only at the end. */
export const progress = (s: Session) => (s.ended ? 1 : s.bar ?? 0);
/** Which problem of a lesson this is, counted from 1. Only while a lesson or repair is on its own problems. */
export const counted = (s: Session, a: Problem): number | null => ((a.mode !== "practice" && a.mode !== "test") || s.open.length || !s.run ? null : s.run.count + 1);
/** mm:ss of the time left; with a plus once it has run out. */
export function clock(ms: number): string {
  const s = Math.floor(Math.abs(ms) / 1000);
  return `${ms < 0 ? "+" : ""}${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
/** Skills practised in a session, in order, without the ones only passed on a detour or named by an exam problem. */
export function practised(s: Session, g: Graph): string[] {
  const all = s.done.flatMap((x) => (x.a.t === "problem" && x.a.mode === "warm" ? [] : x.a.t === "problem" ? x.a.skills.length < 3 ? x.a.skills : [] : x.a.t === "warmed" ? [] : [x.a.skill]));
  return [...new Set(all)].filter((k) => g.byId.has(k));
}
/** A stable number for shuffling: the same question looks the same after a reload. */
export const seedOf = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
/** A rule in parts: they stand side by side, or under each other where there is no room. */
export const ruleParts = (s: string) => {
  const out = [""]; let deep = 0;
  for (const t of s.split(/(\\qquad|\\begin|\\end|\\left(?![a-z])|\\right(?![a-z])|\\[{}]|[{}])/)) {
    if (t === "\\qquad" && !deep) { out.push(""); continue; }
    if (t === "{" || t === "\\begin" || t === "\\left") deep++; else if (t === "}" || t === "\\end" || t === "\\right") deep--;
    out[out.length - 1] += t;
  }
  return out.map((x) => x.trim()).filter(Boolean);
};
