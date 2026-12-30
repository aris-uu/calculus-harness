import { isSkill, type Graph } from "../data.ts";
import type { Learner } from "./types.ts";

export const C_WM = 4.0, C_NEW = 1.5;

/** Cost of retrieving one prerequisite. Unknown skills need instruction first. */
export function cognitiveCost(g: Graph, l: Learner, k: string) {
  const node = g.byId.get(k);
  if (!node || !l.known(k) || l.p(k) < 0.5) return Infinity;
  const state = l.status(k), rust = Math.min(0.8, (1 - l.recall(k)) * 2);
  if (!isSkill(node)) return (state === "refresh" ? 0.9 : state === "can" ? 0.45 : 0.2) + rust;
  const f = l.fluency(k);
  return (f?.slow ? 1.2 : f?.state === "fluent" ? 0.15 : 0.6) + rust;
}

export function demandOf(g: Graph, skillId: string, qid?: string): string[] {
  const node = g.byId.get(skillId);
  if (!node) return [];
  const u = qid && node.qs.find(q => q.id === qid)?.u;
  const ids = u?.length ? u : node.drill?.length ? node.drill : node.req;
  return [...new Set(ids)].filter(id => id !== skillId);
}

export function assessLoad(g: Graph, l: Learner, target: string, qid?: string) {
  let total = C_NEW;
  const blocked: string[] = [], heavy: { id: string; cost: number; fanout: number; score: number }[] = [];
  for (const id of demandOf(g, target, qid)) {
    const cost = cognitiveCost(g, l, id);
    if (!Number.isFinite(cost)) { blocked.push(id); continue; }
    total += cost;
    const fanout = g.opens.get(id) ?? 0;
    heavy.push({ id, cost, fanout, score: cost * (1 + fanout) });
  }
  heavy.sort((a, b) => b.score - a.score);
  return { total, budget: C_WM, overloaded: !blocked.length && total > C_WM, blocked, heavy };
}
