// Fetches the texts changed on the admin page. Questions and lessons wait for the newest list; the interface uses the one from the last visit,
// because its texts are needed before anything can be fetched.
import type { Edit } from "./copy.ts";
const KEY = "calc-trainer.edits.v1";
const list = (x: any): Edit[] => (Array.isArray(x) ? x.filter((e) => [e?.at, e?.was, e?.now].every((s) => typeof s === "string")) : []);
const kept: Edit[] = (() => { try { return list(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { return []; } })();
const ui = new Map(kept.filter((e) => e.at === "ui").map((e) => [e.was, e.now]));
export const uiText = (s: string) => ui.get(s) ?? s;

let asked: Promise<Edit[]> | undefined;
async function ask(): Promise<Edit[]> {
  try {
    const r = await fetch("./api/copy", { headers: { accept: "application/json" }, cache: "no-store" });
    if (!r.ok || !r.headers.get("content-type")?.startsWith("application/json")) return r.status === 404 ? [] : kept; // no such address: a plain static site
    const now = list(await r.json());
    try { localStorage.setItem(KEY, JSON.stringify(now)); } catch { /* private mode: asked again next time */ }
    return now;
  } catch { return kept; } // offline
}
/** The current edits; after two seconds without an answer, the ones from the last visit. */
export const edits = (): Promise<Edit[]> => asked ??= typeof document === "undefined" ? Promise.resolve([]) : Promise.race([ask(), new Promise<Edit[]>((ok) => setTimeout(() => ok(kept), 2000))]);
