import { recoveredNegativeId } from "./negative.ts";
import type { Learner, Attempt } from "./types.ts";

export function median(values: number[]) {
  const xs = values.slice().sort((a,b) => a-b), mid = xs.length >> 1;
  return xs.length ? Math.round((xs[mid] + xs[(xs.length-1) >> 1]) / 2) : undefined;
}

export const WINDOW = 20;
/** Misses count toward accuracy only. Keep one point per drill, including
 * multiple sessions on the same day. A pause is never a speed sample. */
export function speedStats(l: Learner, id: string, question?: string) {
  const rows = l.attempts(id).filter(a => (!question || a.q === question) && a.mode === "warm" && a.skills.length === 1 && (a.skills[0] === id || recoveredNegativeId(a) === id) && a.think !== undefined && a.think > 0 && a.think <= 60000);

  const recent = rows.slice(-WINDOW), correct: number[] = [];
  for (const [i,a] of rows.entries()) {
    if (a.first !== "right" || a.out !== "right") continue;

    if (i >= rows.length-WINDOW) correct.push(a.think!);
  }
  const history = sessionHistory(rows);
  return {ms:median(correct), accuracy:recent.length ? correct.length/recent.length : undefined, count:recent.length, history};
}

export function sessionHistory(rows: Attempt[]) {
  const sessions = new Map<string, {t:number, values:number[]}>();
  for (const a of rows) {
    if (a.mode !== "warm" || a.first !== "right" || a.out !== "right" || !a.think || a.think > 60000) continue;
    const key = a.ctx || a.id;
    const session = sessions.get(key) ?? {t:a.t, values:[] as number[]};
    session.values.push(a.think);
    sessions.set(key,session);
  }
  return Array.from(sessions.values(), s => ({t:s.t, ms:median(s.values)!})).sort((a,b)=>a.t-b.t);
}
