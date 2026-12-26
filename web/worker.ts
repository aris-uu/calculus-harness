// Cloudflare: serves the site (static files, see wrangler.jsonc) and stores each run in a D1 database.
// It only accepts results. There is no way to read them over the web: `npm run results` does that with your own Cloudflare login.
import { MAX_BYTES, readRun } from "./results-format.ts";

interface Statement { bind(...x: unknown[]): Statement; run(): Promise<unknown> }
interface Env { DB: { prepare(sql: string): Statement } }
const TABLE = `CREATE TABLE IF NOT EXISTS runs (name TEXT NOT NULL, started INTEGER NOT NULL, seed INTEGER NOT NULL, n INTEGER NOT NULL, done INTEGER NOT NULL, saved INTEGER NOT NULL, session TEXT NOT NULL, PRIMARY KEY (name, started, seed))`;
// never replaces a run with a shorter copy of it, and does nothing when nothing changed
const SAVE = `INSERT INTO runs (name, started, seed, n, done, saved, session) VALUES (?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT (name, started, seed) DO UPDATE SET n = excluded.n, done = excluded.done, saved = excluded.saved, session = excluded.session
  WHERE excluded.n > runs.n OR (excluded.n = runs.n AND excluded.done <> runs.done)`;

async function text(req: Request) {
  const parts: Uint8Array[] = []; let n = 0;
  const from = req.body?.getReader();
  for (let r; from && !(r = await from.read()).done; ) { n += r.value.length; if (n > MAX_BYTES) { await from.cancel(); throw new Error("too large"); } parts.push(r.value); }
  return new Blob(parts as BlobPart[]).text();
}
export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url), end = (status: number) => new Response(null, { status });
    if (url.pathname !== "/api/results") return end(404);
    // only this app's own pages
    if (req.method !== "POST" || !req.headers.get("content-type")?.startsWith("application/json") || req.headers.get("origin") !== url.origin) return end(403);
    let run;
    try { run = readRun(JSON.parse(await text(req))); } catch { return end(400); }
    const { name, session: s } = run;
    const save = () => env.DB.prepare(SAVE).bind(name, s.started, s.seed, s.events.length, +s.done, Date.now(), JSON.stringify(s)).run();
    try { await save(); } catch (e) {
      if (!/no such table/i.test(String(e))) { console.error(String(e)); return end(503); } // the phone keeps it and tries again
      await env.DB.prepare(TABLE).run(); await save(); // first run ever
    }
    return end(204);
  },
};
