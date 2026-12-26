// A Monday in Bandung, represented by its UTC start in milliseconds.
export function weekStart(now = Date.now()) {
  const day = 86400000, offset = 3 * day + 7 * 3600000;
  return Math.floor((now + offset) / (7 * day)) * 7 * day - offset;
}
export type Example = { q: string; v: number; bad: number };
export type Gap = { skill: string; example?: Example };
export interface Summary { week: number; gaps: Gap[]; ready: string[] }
export interface Room { code: string; title: string; owner: boolean; alias?: string | null }
export interface Report {
  groups: (Gap & { n: number })[];
  topics: { topic: string; n: number }[];
  people: { alias: string; gaps: string[]; ready: string[] }[];
}
export const codePattern = /^[A-HJ-NP-Z2-9]{10}$/;

import { isInput, type Graph } from "./data.ts";
import type { Attempt, Learner } from "./learn/types.ts";

/** Only current gaps with evidence this week. Match mistakes against public
 * distractors on the phone so no typed text can appear in someone else's UI. */
export function summarize(graph: Graph, learner: Pick<Learner,"state"|"topic">, attempts: Attempt[]): Summary {
  const week = weekStart(), gaps = new Map<string, Gap>();
  for (const a of attempts.slice().sort((a,b) => b.t - a.t)) {
    if (a.t < week) break;
    if (a.first !== "wrong" || a.mode === "guided") continue;
    for (const skill of a.tag ? [a.tag] : a.failed?.length ? a.failed : a.skills.length === 1 ? a.skills : []) {
      if (!graph.byId.has(skill) || learner.state(skill) !== "learning") continue;
      const gap = gaps.get(skill) ?? { skill };
      if (!gap.example && a.out === "wrong" && isInput(a.item) && a.typed?.length === 1) {
        const bad = a.item.bad?.findIndex(([v]) => v === a.typed![0]) ?? -1;
        if (bad >= 0 && /^\w{1,80}\.\d{1,4}$/.test(a.q)) gap.example = { q: a.q, v: a.v, bad };
      }
      gaps.set(skill, gap);
    }
  }
  const ready = graph.gates.filter(t => {
    const s = learner.topic(t.id);
    return s.total > 0 && s.can === s.total;
  }).map(t => t.id);
  return { week, gaps: [...gaps.values()].slice(0,32), ready: ready.slice(0,96) };
}
