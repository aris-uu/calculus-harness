import { isAtomic, type Graph, type Skill } from "../data.ts";
import type { Event } from "../engine.ts";
import type { Learner, Why } from "./types.ts";

// Snapshot supplied by the model, including for offline/admin replay.
export type PlanningLearner = Learner & { planning?: {
  broad: boolean; events: readonly Event[]; hidden: ReadonlySet<string>;
  missed: ReadonlySet<string>; directMissed: ReadonlySet<string>; directRight: ReadonlySet<string>;
  gaps: ReadonlySet<string>;
} };
export const hard = (n: Skill) => n.req.filter(id => !n.soft?.includes(id));

export function likelyReady(g: Graph, l: PlanningLearner, id: string) {
  const e = l.planning;
  if (l.known(id)) return true;
  if (l.status(id) !== "unsure" || l.p(id) < 0.9 || e?.missed.has(id) || e?.directMissed.has(id) || e?.gaps.has(id)) return false;
  if (e) return e.broad;
  const known = g.nodes.filter(n => !isAtomic(n) && l.known(n.id));
  return known.length >= 5 && new Set(known.map(n => n.topic)).size >= 2;
}
export const planReady = likelyReady;

type Recommendation = { id: string; tier: 1 | 2 | 3 | 4; why: Why };
const foundations = new Set(["whole", "factors", "negative", "fractions"]);

export function recommend(g: Graph, l: PlanningLearner): Recommendation[] {
  const e = l.planning, events = e?.events ?? [];
  const sparse = events.length > 0 && events.length < 5;
  const right = events.some(x => x.out === "right");
  const maxTestedLv = Math.max(0, ...events.flatMap(x => x.uses.map(k => g.byId.get(k)?.lv ?? 0)));
  const eligible = g.nodes.filter(n => !isAtomic(n) && n.auto?.probe !== false && !e?.hidden.has(n.topic)
    && n.qs.some(q => q.n > 0) && !planReady(g, l, n.id) && (!e?.directRight.has(n.id) || e.gaps.has(n.id)));
  const candidates = new Map(eligible.map(n => [n.id, n]));
  const max = Math.log1p(Math.max(0, ...g.opens.values()));
  const direct = (id: string) => !!e?.directMissed.has(id);
  const confirmed = (id: string) => !!e?.gaps.has(id) || l.status(id) === "missing" || (direct(id) && l.p(id) < 0.5);
  const ranked = new Map<string, Recommendation & { score: number }>();
  function add(id: string, tier: Recommendation["tier"], why: Why) {
    const n = candidates.get(id), old = ranked.get(id);
    if (!n || (old && old.tier <= tier)) return;
    if (sparse && !confirmed(id) && (right ? n.lv > maxTestedLv + 0.6 : !foundations.has(n.topic))) return;
    const opens = max ? Math.log1p(g.opens.get(id) ?? 0) / max : 0;
    const score = 4 * +direct(id) + 2 * +confirmed(id) + (1 - l.p(id)) + 0.5 * opens - 0.2 * n.lv;
    ranked.set(id, { id, tier, why, score });
  }
  for (const n of eligible) {
    const { id, topic } = n;
    if (confirmed(id)) {
      const tier = foundations.has(topic) ? 1 : 2;
      const gaps = l.gaps(id);
      if (gaps.length) for (const skill of gaps) add(skill, tier, { t: "blocked", skill, by: id });
      else add(id, tier, { t: "gap" });
    } else if (hard(n).every(k => planReady(g, l, k))) {
      // A distant skill can have a low prior solely because of its level.
      const nearTest = events.length > 0 && n.lv <= maxTestedLv + 0.25;
      const priority = l.p(id) < 0.5 && (e?.missed.has(id) || direct(id) || nearTest);
      add(id, priority ? 3 : 4, { t: "next", topic });
    }
  }
  return [...ranked.values()].sort((a, b) => a.tier - b.tier || b.score - a.score).map(({ id, tier, why }) => ({ id, tier, why }));
}
