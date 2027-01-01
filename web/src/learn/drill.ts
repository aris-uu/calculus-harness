import { isSpeed, trigLessons } from "./modes.ts";
import { NEGATIVE_SUB_LESSONS, negativeFactsFor } from "./negative.ts";
// The order of the cards in a one-minute drill. Pure, so that it runs in the tests; src/drill.ts is the screen.
import { isAtomic, isFact, isTrick, type Graph, type Skill } from "../data.ts";
import type { Fluency, Learner } from "./types.ts";

export type Grade = "quick" | "slow" | "wrong";
export const OPEN = 4; // weak cards going round at once, before another new one joins
const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();
/** Right and quick today: enough for one day, for ordering the next round. */
export const quickToday = (f: Fluency | undefined, now = Date.now()) => { const d = f?.days.at(-1); return !!d?.quick && sameDay(d.t, now); };

/** The facts drilled from here: a family's own, or those around one fact. Empty: the skill itself, by its questions. */
export const facts = (g: Graph, id: string): string[] => trigLessons.has(id)
  ? (g.children.get("d_special") ?? []).filter(k => {
      const [, fn, degrees] = k.split("_");
      if (id === "d_axis") return Number(degrees) % 90 === 0;
      if (id === "d_special_r") return Number(degrees) % 90 !== 0;
      return id.startsWith("d_" + fn);
    })
  : negativeFactsFor(id) ?? g.children.get(id) ?? g.children.get(g.byId.get(id)?.auto?.group ?? "") ?? [];
/** Weak first, what is done for today last. Shuffled within a rank: in the order of the grid each answer gives away the next. */
export function order(g: Graph, l: Learner, ids: string[], random = Math.random, now = Date.now()): string[] {
  const rank = (id: string) => {
    const f = l.fluency(id), last = l.attempts(id).at(-1);
    if (last && last.first !== "right") return 0;
    if (f?.slow) return 1;
    if (quickToday(f, now)) return 5;
    return f?.state === "fluent" ? 4 : f?.days.length ? 2 : 3;
  };
  return ids.map(id => ({ id, r: rank(id), x: random() })).sort((a, b) => a.r - b.r || a.x - b.x).map(x => x.id);
}
export const drillable = (n: Skill | undefined) => isSpeed(n) && !!n?.auto?.q.length;

/** Everything a mixed drill may ask: over all areas only what is already known, for speed; "trik"/"fakta" limit to learned tricks/facts; in one area (strand), chosen by the student, all of it. A family is asked by its facts, not as a whole. */
export const pool = (g: Graph, l: Learner, scope?: string): string[] => g.nodes.filter(n => drillable(n) && !trigLessons.has(n.id) && !NEGATIVE_SUB_LESSONS.has(n.id) && !g.children.get(n.id)?.length && (
  scope === "trik" ? isTrick(n) && l.known(n.id)
  : scope === "fakta" ? isFact(n) && l.known(n.id)
  : scope ? n.strand === scope
  : l.known(n.id)
)).map(n => n.id);
/** The slowest of them, two skills to one fact: there are so many facts that they would fill the round. */
export function mixed(g: Graph, l: Learner, strand?: string, limit = 36, random = Math.random, now = Date.now()): string[] {
  const all = order(g, l, pool(g, l, strand), random, now), fact = (id: string) => isAtomic(g.byId.get(id)!);
  const some = all.filter(fact), rest = all.filter(id => !fact(id)), out: string[] = [];
  while (out.length < limit && (some.length || rest.length)) out.push(...rest.splice(0, 2), ...some.splice(0, 1));
  return out.slice(0, limit);
}

/** Cards in turn. A wrong one returns after one other, a slow one after three, until it went quickly twice. focus: a card that keeps coming back. need: quick answers that make a card done. */
export function deck(ids: string[], focus?: string, need: (id: string) => number = () => 1) {
  const fresh = focus ? [focus, ...ids.filter(x => x !== focus)] : [...ids], back = new Map<string, { at: number; left: number }>(), done: string[] = [];
  let turn = 0, last = "";
  const pick = (): string => {
    const open = [...back].filter(([id]) => id !== last).sort((a, b) => a[1].at - b[1].at), due = open.find(([, x]) => x.at <= turn);
    if (due) return due[0];
    if (fresh.length && open.length < OPEN) return fresh[0];
    // nothing is due: something easy in between keeps the distance
    const easy = done.find(id => id !== last);
    if (easy && (!open.length || open[0][1].at > turn + 1)) return easy;
    return open[0]?.[0] ?? fresh[0] ?? easy ?? last;
  };
  return {
    next: () => pick(),
    /** Out of the round. False: it was the last card. */
    drop(id: string) { back.delete(id); for (const xs of [fresh, done]) if (xs.includes(id)) xs.splice(xs.indexOf(id), 1); return fresh.length + back.size + done.length > 0; },
    answer(id: string, grade: Grade) {
      turn++; last = id;
      const i = fresh.indexOf(id), was = back.get(id);
      if (i >= 0) fresh.splice(i, 1);
      if (done.includes(id)) done.splice(done.indexOf(id), 1);
      const left = grade === "quick" ? (was?.left ?? (i >= 0 ? need(id) : 1)) - 1 : 2;
      if (left > 0) back.set(id, { at: turn + (grade === "wrong" ? 1 : 3), left });
      else if (id === focus) back.set(id, { at: turn + 2, left: 1 });
      else { back.delete(id); done.push(id); }
    },
  };
}
