// The built content: public/graph.json (skills, compound questions, MA1101 topics) and public/q/<skill>.json (question versions).
import type { ComboMeta, NodeMeta, QMeta } from "./engine.ts";
import type { InputVariant } from "./math.ts";

export interface Strand { id: string; title: string; en: string }
export interface Skill extends NodeMeta { strand: string; title: string; en: string; conf: string[] }
export interface Gate { id: string; title: string; en: string; req: string[] }
export interface Graph { strands: Strand[]; nodes: Skill[]; combos: ComboMeta[]; gates: Gate[]; byId: Map<string, Skill> }
/** Choice question: o[0] is right (shuffle before showing); t[i] is the skill that option i points to. Options may be SVG strings. */
export interface ChoiceVariant { p: string; o: string[]; t?: string[]; f?: string }
/** p: text with $LaTeX$. f: an SVG figure. */
export type Variant = InputVariant | ChoiceVariant;
export interface Question { id: string; kind: "input" | "mc"; space: number; v: Variant[] }
export const isChoice = (v: Variant): v is ChoiceVariant => "o" in v;

const qm = ([id, kind, n, opts]: [string, QMeta["kind"], number, number]): QMeta => ({ id, kind, n, opts });

let graph: Promise<Graph> | undefined;
export function loadGraph(): Promise<Graph> {
  return (graph ??= fetch("graph.json").then((r) => r.json()).then((g) => {
    for (const n of [...g.nodes, ...g.combos]) n.qs = n.qs.map(qm);
    g.byId = new Map(g.nodes.map((n: Skill) => [n.id, n]));
    return g as Graph;
  }));
}
const cache = new Map<string, Promise<Question[]>>();
/** Questions of one skill, or of all compound questions ("_combo"). */
export function loadQuestions(id: string): Promise<Question[]> {
  if (!cache.has(id)) cache.set(id, fetch(`q/${id}.json`).then((r) => r.json()));
  return cache.get(id)!;
}
/** Question ids are "<skill>.<n>"; compound ones start with "m_". */
export async function loadQuestion(qid: string): Promise<Question> {
  const f = qid.startsWith("m_") ? "_combo" : qid.split(".")[0];
  return (await loadQuestions(f)).find((q) => q.id === qid)!;
}
