// Cloudflare: serves the site (static files, see wrangler.jsonc), signs people in (auth.ts) and stores runs in a D1 database (migrations/).
// People can read back only their own latest run. Everyone's results are read with `npm run results`, using your own Cloudflare login.
import { authFor, isOpen, providers, type Env } from "./auth.ts";
import { MAX_BYTES, readRun } from "./results-format.ts";

// both never replace a run with a shorter copy of it, and do nothing when nothing changed
const UPDATE = (t: string) => `DO UPDATE SET n = excluded.n, done = excluded.done, saved = excluded.saved, session = excluded.session
  WHERE excluded.n > ${t}.n OR (excluded.n = ${t}.n AND excluded.done <> ${t}.done)`;
const SAVE_NAME = `INSERT INTO runs (name, started, seed, n, done, saved, session) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7) ON CONFLICT (name, started, seed) ${UPDATE("runs")}`;
// at most 200 runs per account
const SAVE_USER = `INSERT INTO run (user_id, started, seed, n, done, saved, session) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7
  WHERE (SELECT count(*) FROM run WHERE user_id = ?1) < 200 OR EXISTS (SELECT 1 FROM run WHERE user_id = ?1 AND started = ?2 AND seed = ?3)
  ON CONFLICT (user_id, started, seed) ${UPDATE("run")}`;

async function text(req: Request) {
  const parts: Uint8Array[] = []; let n = 0;
  const from = req.body?.getReader();
  for (let r; from && !(r = await from.read()).done; ) { n += r.value.length; if (n > MAX_BYTES) { await from.cancel(); throw new Error("too large"); } parts.push(r.value); }
  return new Blob(parts as BlobPart[]).text();
}
const end = (status: number) => new Response(null, { status, headers: { "cache-control": "no-store" } });

/** Who is signed in, how one can sign in, and the latest run, so that it follows the account to another device. */
async function me(req: Request, env: Env) {
  const headers = new Headers({ "content-type": "application/json", "cache-control": "no-store" }), ways = providers(env);
  const reply = (x: object, status = 200) => new Response(JSON.stringify({ providers: ways, user: null, ...x }), { status, headers });
  // most first visits end here, without starting the sign-in library (the free plan allows 10 ms per request)
  const auth = req.headers.get("cookie")?.includes("session_token=") ? authFor(env) : null;
  if (!auth) return reply({});
  try {
    const { response, headers: h } = await auth.api.getSession({ headers: req.headers, returnHeaders: true });
    for (const c of h.getSetCookie()) headers.append("set-cookie", c);
    if (!response) return reply({});
    const { id, name, email } = response.user;
    const row = await env.DB.prepare("SELECT session FROM run WHERE user_id = ? ORDER BY started DESC LIMIT 1").bind(id).first();
    return reply({ user: { id, name, email }, run: row ? JSON.parse(row.session) : null });
  } catch (e) { console.error(String(e)); return reply({}, 503); }
}

async function save(req: Request, env: Env) {
  // only this app's own pages
  if (req.method !== "POST" || !req.headers.get("content-type")?.startsWith("application/json") || req.headers.get("origin") !== new URL(req.url).origin) return end(403);
  let run, claimed: unknown;
  try { const x = JSON.parse(await text(req)); run = readRun(x); claimed = x.user; } catch { return end(400); }
  const { name, session: s } = run, auth = authFor(env);
  try {
    let who = name;
    if (auth) {
      const now = await auth.api.getSession({ headers: req.headers });
      if (!now) return end(401);
      if (claimed !== now.user.id) return end(403); // a run left on this device by someone else must not land in this account
      who = now.user.id;
    }
    await env.DB.prepare(auth ? SAVE_USER : SAVE_NAME).bind(who, s.started, s.seed, s.events.length, +s.done, Date.now(), JSON.stringify(s)).run();
  } catch (e) { console.error(String(e)); return end(503); } // the phone keeps it and tries again
  return end(204);
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url);
    if (pathname === "/api/results") return save(req, env);
    if (pathname === "/api/me") return req.method === "GET" ? me(req, env) : end(405);
    if (isOpen(req.method, pathname)) return (await authFor(env)?.handler(req)) ?? end(404);
    return end(404);
  },
};
