// What a saved run looks like: shared by the PC server (results-server.ts), Cloudflare (worker.ts) and the download (results-download.ts).
export interface Run { name: string; session: { seed: number; started: number; done: boolean; events: unknown[] } }
export const MAX_BYTES = 1.5e6; // a full run is around 0.1 MB; a D1 row holds at most 2 MB
const int = (x: unknown): x is number => Number.isSafeInteger(x);
/** Returns only the known fields; throws on anything that is not a run. */
export function readRun(x: any): Run {
  const s = x?.session, name = typeof x?.name === "string" ? x.name.trim().slice(0, 40) : "";
  if (!name || !int(s?.seed) || !int(s.started) || s.started < 0 || s.started > 4e12 || !Array.isArray(s.events) || !s.events.length || s.events.length > 500) throw new Error("bad result");
  return { name, session: { seed: s.seed, started: s.started, done: !!s.done, events: s.events } };
}
export function fileName({ name, session: s }: Pick<Run, "name" | "session">) {
  const slug = name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "tanpa-nama";
  return `${slug}_${new Date(s.started).toISOString().slice(0, 16).replace(/:/g, "")}_${Math.abs(s.seed)}.json`;
}
