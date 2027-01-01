import { isSpeed } from "./learn/modes.ts";
// The second part of the first test: short questions that measure how long a known basic skill takes to think of.
import type { Graph } from "./data.ts";
import type { Learner } from "./learn/types.ts";
import type { Session } from "./store.ts";

/** One answer of the speed part. think: the longest pause, in ms. */
export interface Quick { q: string; v: number; out: "right" | "wrong" | "skip"; ms: number; think: number; t: number }
/** How long one answer to a basic skill took. step: inside a longer problem. test: in the first test. part: used in a question that went quickly there. */
export interface Timed { t: number; ms: number; ok: boolean; quick: boolean; step?: boolean; test?: boolean; part?: boolean; ctx?: string }

export const LOST = 60000; // a longer pause was not thinking
export const MOST = 24; // questions
/** Every basic skill has its own allowance (content/gates.py). It is stretched, at most to twice, for someone whose best answers take longer than that. pace: earlier answers, as shares of their allowance. */
export const allowed = (pace: number[], secs: number) => {
  const xs = pace.slice().sort((a, b) => a - b);
  return secs * 1000 * (xs.length < 5 ? 1.5 : Math.min(2, Math.max(1, 1.3 * xs[xs.length >> 2])));
};
const skill = (q: string) => q.split(".")[0];

/** What the first test says about quickness: only the explicit speed check. */
export function measured(g: Graph, s: Session | null) {
  const basic = (q: string) => { const b = g.byId.get(skill(q))?.auto; return b?.q.includes(q) ? b : undefined; };
  const all = (s?.quick ?? []).filter(e => basic(e.q) && (isSpeed(g.byId.get(skill(e.q))) || g.children.has(skill(e.q))));
  const pace = all.filter((e) => e.out === "right" && e.think! <= LOST).map((e) => e.think! / (basic(e.q)!.s * 1000)).slice(-40);
  const timed = new Map<string, Timed[]>(), add = (k: string, x: Timed) => timed.set(k, [...(timed.get(k) ?? []), x]);
  for (const e of all) {
    const b = basic(e.q)!, most = allowed(pace, b.s), ok = e.out === "right";
    if (e.think === undefined ? !ok || e.ms! > most : e.think > LOST) continue; // older runs kept only the whole time: that can show quick, not slow
    const quick = ok && (e.think ?? e.ms!) <= most;
    add(skill(e.q), { t: e.t, ms: e.think ?? e.ms!, ok, quick, test: true });
    if (quick) for (const k of b.u?.[e.q] ?? []) if (isSpeed(g.byId.get(k))) add(k, { t: e.t, ms: 0, ok, quick, test: true, part: true });
  }
  return { pace, timed };
}

/** The next question: the one that says something about the most known skills not measured yet, then the one that more lessons lean on. left: how many are still to come if all go quickly. */
export function nextQuick(g: Graph, known: (id: string) => boolean, s: Session) {
  const asked = new Set((s.quick ?? []).map((x) => skill(x.q))), seen = measured(g, s).timed;
  const open = new Set(g.nodes.filter((n) => (isSpeed(n) || g.children.has(n.id)) && n.auto && n.auto.probe !== false && known(n.id) && !asked.has(n.id) && !seen.has(n.id)).map((n) => n.id));
  const used = new Map<string, number>();
  for (const n of g.nodes) for (const k of n.drill ?? []) used.set(k, (used.get(k) ?? 0) + 1);
  let first: string | undefined, left = 0;
  for (const room = MOST - (s.quick?.length ?? 0); open.size && left < room; left++) {
    let best = "", most = -1;
    for (const k of open) for (const q of g.byId.get(k)!.auto!.q) {
      const w = [k, ...(g.byId.get(k)!.auto!.u?.[q] ?? [])].filter((x) => open.has(x)).length + (used.get(k) ?? 0) / 1000;
      if (w > most) { most = w; best = q; }
    }
    first ??= best;
    for (const k of [skill(best), ...(g.byId.get(skill(best))!.auto!.u?.[best] ?? [])]) open.delete(k);
  }
  return { q: first, left };
}

/** Ties preserve grid order. Among equally weak facts, revisit the least recently practised first. */
export function pickGridSkills(g: Graph, l: Learner, groupId: string, limit = 4): string[] {
  return (g.children.get(groupId) ?? []).map(id => {
    const f = l.fluency(id)!;
    const rank = f.slow ? 0 : f.state === "no" ? 1 : f.state === "can" ? 2 : 3;
    return { id, rank, last: f.days.at(-1)?.t ?? 0 };
  }).sort((a, b) => a.rank - b.rank || a.last - b.last).slice(0, Math.max(0, limit)).map(x => x.id);
}
