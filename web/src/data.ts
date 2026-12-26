// The built content: public/graph.json (skills, compound questions, topics, papers), public/q/<skill>.json (question versions), public/l/<skill>.json (lessons).
// English texts are the same files under public/en/. The shapes below are written by content/dsl.py.
import type { ComboMeta, NodeMeta, QKind, QMeta } from "./engine.ts";
import { lang } from "./i18n.ts";
import type { InputVariant as MathVariant } from "./math.ts";

export interface Strand { id: string; title: string; en: string }
/** topic: the course topic it is taught in; without one it is a foundation skill (arithmetic to precalculus). core: the probe covers it. */
export interface Skill extends NodeMeta { strand: string; title: string; en: string; conf: string[]; topic?: string; les?: 1 }
/** A course topic. req: foundation skills it needs. skills: what is learnt in it, in order. */
export interface Gate { id: string; title: string; en: string; req: string[]; week: number; course: string; skills: string[] }
/** An exam-style problem over several skills. Ids start with "x_". */
export interface Exam { id: string; topics: string[]; uses: string[]; pts: number; qs: QMeta[] }
export interface Paper { id: string; title: string; en: string; min: number; items: string[]; topics: string[]; course: string; kind: "kuis" | "uts" | "uas" }
export interface Graph {
  strands: Strand[]; nodes: Skill[]; combos: ComboMeta[]; gates: Gate[]; exams: Exam[]; quizzes: Paper[];
  byId: Map<string, Skill>; topic: Map<string, Gate>; exam: Map<string, Exam>;
}

/** One step of a worked solution. d: what is done. x: its line (LaTeX). a: its value (LaTeX), if it can be asked; l: the left side of it.
 *  k: the skill it uses (none: the question's own). w: why. q: a question that leads to it. */
export interface Step { d: string; x: string; a?: string; l?: string; k?: string; w?: string; q?: string }
/** What the line checker needs; see work() in content/dsl.py. */
export interface Work {
  vals?: [label: string, value: string][];
  solve?: [variable: string, solutions: string[]];
  curve?: [F: string, d1: string, d2: string];
  int?: [f: string, variable: string, lo?: string, hi?: string];
  lim?: [f: string, variable: string, to: string, side?: "+" | "-"];
}
/** An interactive plot; see plotspec() in content/dsl.py. All strings are LaTeX expressions in x and the slider names. */
export interface PlotSpec {
  x: [number, number]; y: [number, number]; pi?: 1;
  fns?: { e: string; lo?: string; hi?: string; dash?: 1; c?: 1 | 2 | 3; l?: string }[]; // l: text beside the curve
  pts?: { x: string; y: string; open?: 1; l?: string }[];
  sliders?: { n: string; min: number; max: number; step: number; v: number }[];
  tangent?: { fn: number; at: string }; secant?: { fn: number; a: string; h: string };
  fill?: { fn: number; g?: number; lo: string; hi: string }; rects?: { fn: number; lo: string; hi: string; n: string; at: "l" | "r" | "m" };
  vlines?: string[]; hlines?: string[];
}
/** p: prompt, text with $LaTeX$. f: an SVG figure. g: an interactive plot. msg: why the right answer is right. */
interface Common { p: string; f?: string; g?: PlotSpec; st?: Step[]; msg?: string }
export interface InputVariant extends MathVariant, Omit<Common, "p" | "f"> { w?: Work }
/** Choice question: o[0] is right (shuffle before showing); t[i] is the skill that option i points to, m[i] the response to it. Options may be SVG strings. */
export interface ChoiceVariant extends Common { o: string[]; t?: string[]; m?: string[] }
/** Parts of e carry \htmlData{tap=<name>}; ok: all names to tap. */
export interface TapVariant extends Common { e: string; ok: string[]; t?: Record<string, string>; m?: Record<string, string> }
/** Tap the first wrong line; fix: that line put right. */
export interface FlawVariant extends Common { lines: string[]; ok: number; fix: string; t?: string }
export interface OrderVariant extends Common { items: string[]; extra?: string[] }
/** l[i] goes with r[i]; r may be longer. */
export interface MatchVariant extends Common { l: string[]; r: string[] }
/** x: points; rows: s has one sign per interval, z one character per point (0, u for undefined, + or -). */
export interface SignsVariant extends Common { x: string[]; rows: { l: string; s: string; z: string }[] }
/** ok: [from, to, from included, to included]; null is infinity; a point has from = to. */
export interface LineVariant extends Common { lo: number; hi: number; ok: [number | null, number | null, boolean, boolean][] }
/** x: places on the first curve. slope: of a line through the first curve at x = at. region: the cuts split the visible x-range; the parts are numbered from the left, from 0, outer ones included. */
export type GraphTask = { t: "point"; x: number; y: number; tol: number } | { t: "x"; ok: number[]; tol: number } | { t: "slope"; at: number; ok: number; tol: number } | { t: "region"; cuts: number[]; ok: number[] };
export interface GraphVariant extends Common { g: PlotSpec; task: GraphTask }

export type Variant = InputVariant | ChoiceVariant | TapVariant | FlawVariant | OrderVariant | MatchVariant | SignsVariant | LineVariant | GraphVariant;
export interface Question { id: string; kind: QKind; space: number; v: Variant[] }
/** idea: text. rule: LaTeX. ex: question whose steps are the worked example. trap: the usual mistake. */
export interface Lesson { idea: string; ex: string; rule?: string; f?: string; g?: PlotSpec; trap?: string }
export const isChoice = (v: Variant): v is ChoiceVariant => "o" in v;
export const isInput = (v: Variant): v is InputVariant => "a" in v;

const qm = ([id, kind, n, opts, st]: [string, QKind, number, number, 1?]): QMeta => ({ id, kind, n, opts, ...(st ? { steps: true } : {}) });
const json = async (path: string) => { const r = await fetch(path); if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json(); };
/** Texts in the chosen language; Indonesian where a file has no translation. */
const local = (path: string) => (lang === "en" ? json(`en/${path}`).catch(() => json(path)) : json(path));
const kept = <T>(m: Map<string, Promise<T>>, k: string, get: () => Promise<T>) => { let p = m.get(k); if (!p) { p = get(); m.set(k, p); p.catch(() => m.delete(k)); } return p; };

let graph: Promise<Graph> | undefined;
export function prepare(g: any): Graph {
  for (const n of [...g.nodes, ...g.combos, ...(g.exams ??= [])]) n.qs = n.qs.map(qm);
  g.quizzes ??= [];
  g.byId = new Map(g.nodes.map((n: Skill) => [n.id, n]));
  g.exam = new Map(g.exams.map((x: Exam) => [x.id, x]));
  for (const t of g.gates as Gate[]) { const own = g.nodes.filter((n: Skill) => n.topic === t.id).map((n: Skill) => n.id); t.skills = [...(t.skills ?? []), ...own]; t.week ??= 0; t.course ??= "MA1101"; }
  g.topic = new Map(g.gates.map((t: Gate) => [t.id, t]));
  return g as Graph;
}
export function loadGraph(): Promise<Graph> {
  if (!graph) { graph = json("graph.json").then(prepare); graph.catch(() => { graph = undefined; }); }
  return graph;
}
/** What has to be there before a topic: its foundations, and what its own skills build on from other topics. */
export const before = (g: Graph, t: Gate): string[] => [...new Set([...t.req, ...t.skills.flatMap((k) => { const n = g.byId.get(k); return n?.topic ? n.req : []; })])].filter((k) => g.byId.get(k)?.topic !== t.id);
/** What the probe may use: it only knows typed and choice questions. Runs from before it covered calculus (no `calc`) keep to the foundations. */
export const probeNodes = (g: Graph, run: { calc?: 1 }): Skill[] => g.nodes.map((n) => ({ ...n, core: n.core && (!!run.calc || !n.topic), qs: n.qs.filter((q) => q.kind === "input" || q.kind === "mc") }));

/** Puts the step texts shared by all versions back into each version. */
export function full(qs: (Question & { st?: Partial<Step>[] })[]): Question[] {
  for (const q of qs) if (q.st) { for (const v of q.v) v.st = v.st!.map((s, i) => ({ ...q.st![i], ...s })); delete q.st; }
  return qs;
}
const questions = new Map<string, Promise<Question[]>>(), lessons = new Map<string, Promise<Lesson>>();
/** Questions of one skill or exam problem, or of all compound questions ("_combo"). */
export const loadQuestions = (id: string) => kept(questions, id, () => local(`q/${id}.json`).then(full));
/** Question ids are "<skill or exam problem>.<n>"; compound ones start with "m_". */
export async function loadQuestion(qid: string): Promise<Question> {
  const f = qid.startsWith("m_") ? "_combo" : qid.split(".")[0];
  return (await loadQuestions(f)).find((q) => q.id === qid)!;
}
/** Only for skills with `les`. */
export const loadLesson = (id: string) => kept(lessons, id, () => local(`l/${id}.json`));
