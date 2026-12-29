// Mental-math tricks and memorized facts: how they are grouped, and which one comes next.
import { isTrick, type FactSet, type Graph, type Skill, type TrickSet } from "./data.ts";
import { L } from "./i18n.ts";
import type { Learner } from "./learn/types.ts";

export const SETS: [TrickSet, string][] = [
  ["add", L("Tambah dan kurang", "Add and subtract")], ["mul", L("Kali dan bagi", "Multiply and divide")], ["pow", L("Pangkat dan akar", "Powers and roots")],
  ["num", L("Faktor dan kelipatan", "Factors and multiples")], ["frac", L("Pecahan dan persen", "Fractions and percent")], ["alg", L("Aljabar", "Algebra")],
  ["geo", L("Geometri dan trigonometri", "Geometry and trigonometry")],
];
export const FACT_SETS: [FactSet, string][] = [
  ["num", L("Hitungan dan tanda", "Numbers and signs")],
  ["pow", L("Pangkat, kuadrat, dan akar", "Powers, squares and roots")],
  ["frac", L("Pecahan, desimal, dan persen", "Fractions, decimals and percent")],
  ["alg", L("Identitas dan aturan aljabar", "Algebra identities and rules")],
  ["geo", L("Rumus dan tripel geometri", "Geometry formulas and triples")],
  ["trig", L("Nilai dan tanda trigonometri", "Trig values and signs")],
];
export const tricks = (g: Graph): Skill[] => g.nodes.filter(isTrick);
/** Standalone memorized facts (not grid parents or atomic grid children). */
export const standaloneFacts = (g: Graph): Skill[] => g.nodes.filter((n) => !!n.auto?.fact && !g.children.get(n.id)?.length);
/** The easiest trick not learned yet, those with everything they need known first. not: the one just done. */
export function nextTrick(g: Graph, l: Learner, not?: string): Skill | undefined {
  const set = (n: Skill) => SETS.findIndex(([s]) => s === n.auto!.trick!.set), open = (n: Skill) => n.req.filter((k) => !l.known(k)).length;
  return tricks(g).filter((n) => n.id !== not && !l.known(n.id)).sort((a, b) => Number(open(a) > 0) - Number(open(b) > 0) || a.lv - b.lv || set(a) - set(b))[0];
}
/** The easiest standalone fact not learned yet, those with everything they need known first. not: the one just done. */
export function nextFact(g: Graph, l: Learner, not?: string): Skill | undefined {
  const set = (n: Skill) => FACT_SETS.findIndex(([s]) => s === n.auto!.fact!.set), open = (n: Skill) => n.req.filter((k) => !l.known(k)).length;
  return standaloneFacts(g).filter((n) => n.id !== not && !l.known(n.id)).sort((a, b) => Number(open(a) > 0) - Number(open(b) > 0) || a.lv - b.lv || set(a) - set(b))[0];
}
/** Minutes a lesson takes, roughly: the animation, two guided questions and three alone. */
export const LESSON = 3;
