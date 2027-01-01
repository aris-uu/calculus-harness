// The built content: public/graph.json (skills, compound questions, topics, papers), public/q/<skill>.json (question versions), public/l/<skill>.json (lessons).
// English texts are the same files under public/en/. The shapes below are written by content/dsl.py.
import type { ComboMeta, NodeMeta, QKind, QMeta } from "./engine.ts";
import { lang } from "./i18n.ts";
import { negativeQuestions, negativeSkills } from "./learn/negative.ts";
import type { InputVariant as MathVariant } from "./math.ts";

export interface Strand { id: string; title: string; en: string }
export type NodeKind = "concept" | "skill";
export type NodeRole = "concept" | "fact" | "trick" | "skill";
/** Short questions, target seconds and other skills used in each question. Grouped facts can opt out of the probe. trick: a mental-math/pattern trick. fact: a memorized fact. */
export interface AutoSpec { trick?: { set: TrickSet; ex: string }; fact?: { set: FactSet; ex: string }; q: string[]; s: number; u?: Record<string, string[]>; group?: string; grid?: [number, number]; probe?: boolean }
/** drill: the skills used in this node's steps, most frequent first. */
export interface Skill extends Omit<NodeMeta, "core"> { strand: string; title: string; en: string; description?: string; conf: string[]; topic: string; les?: 1; kind: NodeKind; auto?: AutoSpec; drill?: string[] }
export type TrickSet = "add" | "mul" | "pow" | "num" | "frac" | "alg" | "geo";
export type FactSet = "num" | "pow" | "frac" | "alg" | "geo" | "trig";
export const isTrick = (n: Skill | undefined) => !!n?.auto?.trick;
export const isFact = (n: Skill | undefined) => !!n?.auto?.fact || !!n?.auto?.group;
export const isSkill = (n: Skill) => n.kind === "skill";
export const isConcept = (n: Skill) => n.kind === "concept";
export const isProcSkill = (n: Skill | undefined) => !!n && isSkill(n) && !isTrick(n) && !isFact(n);
export const nodeRole = (n: Skill): NodeRole => isConcept(n) ? "concept" : isTrick(n) ? "trick" : isFact(n) ? "fact" : "skill";
export const isAtomic = (n: Skill) => Boolean(n.auto?.group);
/** A topic: a group of skills. skills and strand (the area it is listed under) follow from the skills themselves. */
export interface Gate { id: string; title: string; en: string; strand: string; skills: string[] }
/** An exam-style problem over several skills. Ids start with "x_". */
export interface Exam { id: string; topics: string[]; uses: string[]; pts: number; qs: QMeta[] }
export interface Paper { id: string; title: string; en: string; min: number; items: string[]; topics: string[]; kind: "kuis" | "uts" | "uas" }
export interface Graph {
  strands: Strand[]; nodes: Skill[]; combos: ComboMeta[]; gates: Gate[]; exams: Exam[]; quizzes: Paper[];
  byId: Map<string, Skill>; topic: Map<string, Gate>; exam: Map<string, Exam>;
  children: Map<string, string[]>;
  /** How many skills build on this one, directly or not. */
  opens: Map<string, number>;
}

/** One step of a worked solution. d: what is done. x: its line (LaTeX). a: its value (LaTeX), if it can be asked; l: the left side of it.
 *  k: the skill it uses (none: the question's own). w: why. q: a question that leads to it.
 *  b: a line with a \square for each part to fill in, and ba: what goes into them. m: done in the head once the step is known, so the second guided question leaves it out. */
export interface Step { d: string; x: string; b?: string; ba?: string[]; m?: 1; a?: string; l?: string; k?: string; w?: string; q?: string }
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
interface Common { p: string; f?: string; g?: PlotSpec; st?: Step[]; hints?: string[]; msg?: string }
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

const qm = ([id, kind, n, opts, st, u]: [string, QKind, number, number, 1?, string[]?]): QMeta => ({ id, kind, n, opts, ...(st ? { steps: true } : {}), ...(u ? { u } : {}) });
// Production groups lessons and topic banks by content hash. The dev server keeps using the individual, readable source files.
const manifest = /* bank manifest */ undefined as undefined | { paths: Record<string,string>; integrity: Record<string,string> };
const packs = new Map<string, Promise<Record<string, any>>>();
async function json(path: string) {
  const file = manifest?.paths[path] ?? path;
  const read = async () => {
    if (manifest && !manifest.integrity[file]) throw new Error("Missing translation");
    const r = await fetch(file, manifest ? { integrity: manifest.integrity[file], cache: "no-cache" } : undefined);
    if (!r.ok) throw new Error(`${file}: ${r.status}`);
    return r.json();
  };
  if (file === path) return read();
  return structuredClone((await kept(packs, file, read))[path]);
}
/** Texts in the chosen language; Indonesian where a file has no translation. */
const local = (path: string) => (lang === "en" ? json(`en/${path}`).catch(() => json(path)) : json(path));
const kept = <T>(m: Map<string, Promise<T>>, k: string, get: () => Promise<T>) => { let p = m.get(k); if (!p) { p = get(); m.set(k, p); p.catch(() => m.delete(k)); } return p; };

let graph: Promise<Graph> | undefined;
export function prepare(g: any): Graph {
  for (const n of [...g.nodes, ...g.combos, ...(g.exams ??= [])]) n.qs = n.qs.map(qm);
  g.quizzes ??= [];
  if (g.nodes.some((n: Skill) => n.id === "a_neg_add")) {
    const have = new Set(g.nodes.map((n: Skill) => n.id));
    for (const s of negativeSkills()) if (!have.has(s.id)) g.nodes.push(s);
  }
  g.byId = new Map(g.nodes.map((n: Skill) => [n.id, n]));
  const children = new Map<string, string[]>();
  for (const n of g.nodes) {
    // Older cached graphs predate the concept/skill split.
    if (n.basic) { n.kind = "skill"; n.auto = n.basic; delete n.basic; }
    n.kind ??= "concept";
    const group = n.auto?.group;
    if (group) {
      if (!children.has(group)) children.set(group, []);
      children.get(group)!.push(n.id);
    }
  }
  const grid = (id: string) => g.byId.get(id).auto.grid ?? [Infinity, Infinity];
  for (const ids of children.values()) ids.sort((a, b) => grid(a)[0] - grid(b)[0] || grid(a)[1] - grid(b)[1] || a.localeCompare(b));
  g.children = children;
  g.exam = new Map(g.exams.map((x: Exam) => [x.id, x]));
  for (const t of g.gates as Gate[]) { const own = (g.nodes as Skill[]).filter((n) => n.topic === t.id && !isAtomic(n)); t.skills = own.map((n) => n.id); t.strand = own[0]?.strand ?? ""; }
  const above = new Map<string, Set<string>>((g.nodes as Skill[]).map((n) => [n.id, new Set()]));
  for (const n of (g.nodes as Skill[]).slice().reverse()) for (const r of n.req) { const x = above.get(r); if (x) { x.add(n.id); above.get(n.id)!.forEach((k) => x.add(k)); } } // the skills are in order: what builds on n comes after it
  g.opens = new Map([...above].map(([k, x]) => [k, x.size]));
  g.topic = new Map(g.gates.map((t: Gate) => [t.id, t]));
  return g as Graph;
}
export function loadGraph(): Promise<Graph> {
  if (!graph) { graph = json("graph.json").then(prepare); graph.catch(() => { graph = undefined; }); }
  return graph;
}
/** What has to be there before a topic: what its skills build on from other topics. */
export const before = (g: Graph, t: Gate): string[] => [...new Set(t.skills.flatMap((k) => g.byId.get(k)?.req ?? []))].filter((k) => g.byId.get(k)?.topic !== t.id);
const CALCULUS = ["L", "T", "P", "I", "X"]; // Calc 1 areas
const CALC2 = ["K", "W", "S", "R", "V", "U", "G", "N"]; // Calc 2 areas
/** What the probe may use: it only knows typed and choice questions. Runs from before it covered calculus (no `calc`) keep to what comes before it. */
export const probeNodes = (g: Graph, run: { calc?: 1 | 2 }): (Skill & NodeMeta)[] => g.nodes.filter(n => n.auto?.probe !== false).map(n => {
  const req = n.req.filter(id => g.byId.get(id)?.auto?.probe !== false);
  const core = run.calc === 2 ? true : run.calc === 1 ? !CALC2.includes(n.strand) : (!CALCULUS.includes(n.strand) && !CALC2.includes(n.strand));
  return { ...n, req, ...(n.soft ? { soft: n.soft.filter(id => req.includes(id)) } : {}),
    core, qs: n.qs.filter(q => q.kind === "input" || q.kind === "mc") };
});

/** Puts the step texts shared by all versions back into each version. */
export function full(qs: (Question & { st?: Partial<Step>[] })[]): Question[] {
  for (const q of qs) if (q.st) { for (const v of q.v) v.st = v.st!.map((s, i) => ({ ...q.st![i], ...s })); delete q.st; }
  return qs;
}
const questions = new Map<string, Promise<Question[]>>(), lessons = new Map<string, Promise<Lesson>>();
/** Questions of one skill or exam problem, or of all compound questions ("_combo"). */
export const loadQuestions = (id: string) => {
  const neg = negativeQuestions(id);
  return neg ? Promise.resolve(neg) : kept(questions, id, () => local(`q/${id}.json`).then(full));
};
/** Question ids are "<skill or exam problem>.<n>"; compound ones start with "m_". */
export async function loadQuestion(qid: string): Promise<Question> {
  const f = qid.startsWith("m_") ? "_combo" : qid.split(".")[0];
  return (await loadQuestions(f)).find((q) => q.id === qid)!;
}
/** Only for skills with `les`. */
export const loadLesson = (id: string) => kept(lessons, id, () => local(`l/${id}.json`));
