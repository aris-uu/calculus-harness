// STUB: only the interface of docs/ARCHITECTURE.md, so that the player compiles. The real module replaces this file; `FAKE=1` uses dev/fake instead.
import type { Graph } from "../data.ts";
import type { Learner } from "./types.ts";
export async function learner(_g: Graph): Promise<Learner> {
  return { state: () => "new", p: () => 0.5, mastery: () => ({ wins: 0, need: 3 }), due: () => [], topic: () => ({ can: 0, total: 0, state: "new" }), gaps: () => [], fixed: () => [], thenAndNow: () => [], attempts: () => [], sessionsThisWeek: () => 0 };
}
