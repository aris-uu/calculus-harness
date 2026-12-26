import type { Graph } from "../../src/data.ts";
import type { Learner } from "../../src/learn/types.ts";
import { attempts } from "./learn-log.ts";
export async function learner(_g: Graph): Promise<Learner> {
  const all = attempts(), mine = (k: string) => all.filter((a) => a.skills.includes(k));
  const wins = (k: string) => new Set(mine(k).filter((a) => a.first === "right" && a.help <= 2 && a.mode !== "guided").map((a) => a.q + a.v)).size;
  const state = (k: string) => (wins(k) >= 3 ? "can" as const : mine(k).length ? "learning" as const : "new" as const);
  return { state, p: (k) => wins(k) / 3, mastery: (k) => ({ wins: Math.min(3, wins(k)), need: 3 }), due: () => [], topic: () => ({ can: 0, total: 0, state: "new" }), gaps: () => [], fixed: () => [], thenAndNow: () => [], attempts: (k) => (k ? mine(k) : all), sessionsThisWeek: () => 1 };
}
