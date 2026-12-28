// Mental-math tricks: which there are, how they are grouped, and which one comes next.
import { isTrick, type Graph, type Skill, type TrickSet } from "./data.ts";
import { L } from "./i18n.ts";
import type { Learner } from "./learn/types.ts";

export const SETS: [TrickSet, string][] = [
  ["add", L("Tambah dan kurang", "Add and subtract")], ["mul", L("Kali dan bagi", "Multiply and divide")], ["pow", L("Pangkat dan akar", "Powers and roots")],
  ["num", L("Faktor dan kelipatan", "Factors and multiples")], ["frac", L("Pecahan dan persen", "Fractions and percent")], ["alg", L("Aljabar", "Algebra")],
];
export const tricks = (g: Graph): Skill[] => g.nodes.filter(isTrick);
/** The easiest trick not learned yet, those with everything they need known first. not: the one just done. */
export function nextTrick(g: Graph, l: Learner, not?: string): Skill | undefined {
  const set = (n: Skill) => SETS.findIndex(([s]) => s === n.auto!.trick!.set), open = (n: Skill) => n.req.filter((k) => !l.known(k)).length;
  return tricks(g).filter((n) => n.id !== not && !l.known(n.id)).sort((a, b) => Number(open(a) > 0) - Number(open(b) > 0) || a.lv - b.lv || set(a) - set(b))[0];
}
/** Minutes a lesson takes, roughly: the animation, two guided questions and three alone. */
export const LESSON = 3;
