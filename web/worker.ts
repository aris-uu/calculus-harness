// Cloudflare: serves the site (static files, see wrangler.jsonc), signs people in (auth.ts) and stores runs in a D1 database (migrations/).
// People can read back only their own runs. Everyone's are open to the accounts in the ADMINS secret (server/admin.ts), and to `npm run results`, using your own Cloudflare login.
import { authFor, isOpen, providers, type Env } from "./auth.ts";
import { BATCH_BYTES, displayName, integer, MAX_BYTES, readAttempts, readProfile, readDraft, fields, size, valid } from "./results-format.ts";
import { admin, isAdmin } from "./server/admin.ts";
import { extend, readUpload } from "./server/delta.ts";
import { classes } from "./server/classes.ts";

// both never replace a run with a shorter copy of it, and do nothing when nothing changed
const UPDATE = (t: string) => `DO UPDATE SET n = excluded.n, done = excluded.done, saved = excluded.saved, session = excluded.session
  WHERE excluded.n > ${t}.n OR (excluded.n = ${t}.n AND excluded.done > ${t}.done)`;
const SAVE_NAME = `INSERT INTO runs (name, started, seed, n, done, saved, session) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7) ON CONFLICT (name, started, seed) ${UPDATE("runs")}`;
// at most 200 runs per account
const SAVE_USER = `INSERT INTO run (user_id, started, seed, n, done, saved, session) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7
  WHERE (SELECT count(*) FROM run WHERE user_id = ?1) < 200 OR EXISTS (SELECT 1 FROM run WHERE user_id = ?1 AND started = ?2 AND seed = ?3)
  ON CONFLICT (user_id, started, seed) ${UPDATE("run")}`;

const SECURITY_HEADERS: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};
function harden(res: Response, api = true, https = false): Response {
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);
  if (api) headers.set("cache-control", "no-store");
  if (https) headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}
const isCrossSite = (req: Request) => req.headers.get("sec-fetch-site")?.toLowerCase() === "cross-site";
const isJsonType = (req: Request) => req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "application/json";

async function text(req: Request, limit = MAX_BYTES) {
  const cl = req.headers.get("content-length");
  if (cl !== null && /^\d+$/.test(cl.trim()) && Number(cl.trim()) > limit) {
    await req.body?.cancel();
    throw new Error("too large");
  }
  const dec = new TextDecoder("utf-8", { fatal: true });
  let out = "", n = 0;
  const from = req.body?.getReader();
  try {
    for (let r; from && !(r = await from.read()).done; ) {
      n += r.value.length;
      if (n > limit) { await from.cancel(); throw new Error("too large"); }
      out += dec.decode(r.value, { stream: true });
    }
    out += dec.decode();
  } catch (e) {
    if (e instanceof Error && e.message === "too large") throw e;
    throw new Error("invalid");
  }
  return out;
}
const end = (status: number) => new Response(null, { status, headers: { "cache-control": "no-store" } });

/** Who is signed in, how one can sign in, and the latest run, so that it follows the account to another device. */
async function me(req: Request, env: Env) {
  const origin = req.headers.get("origin");
  if (isCrossSite(req) || (origin && origin !== new URL(req.url).origin)) return end(403);
  const headers = new Headers({ "content-type": "application/json", "cache-control": "no-store" }), ways = providers(env);
  const reply = (x: object, status = 200) => new Response(JSON.stringify({ providers: ways, user: null, ...x }), { status, headers });
  // most first visits end here, without starting the sign-in library (the free plan allows 10 ms per request)
  const auth = req.headers.get("cookie")?.includes("session_token=") ? authFor(env) : null;
  if (!auth) return reply({});
  try {
    const { response, headers: h } = await auth.api.getSession({ headers: req.headers, query: { disableCookieCache: true }, returnHeaders: true });
    for (const c of h.getSetCookie()) headers.append("set-cookie", c);
    if (!response) return reply({});
    const { id, name, email } = response.user;
    const row = await env.DB.prepare("SELECT session FROM run WHERE user_id = ? ORDER BY started DESC LIMIT 1").bind(id).first();
    return reply({ user: { id, name, email, ...(isAdmin(env, id) ? { admin: true } : {}) }, run: row ? JSON.parse(row.session) : null });
  } catch { return reply({}, 503); }
}

async function save(req: Request, env: Env) {
  // only this app's own pages
  if (req.method !== "POST" || isCrossSite(req) || !isJsonType(req) || req.headers.get("origin") !== new URL(req.url).origin) return end(403);
  let upload;
  try { upload = readUpload(JSON.parse(await text(req))); } catch { return end(400); }
  const { run, base, claimed } = upload, { name, session: s } = run, auth = authFor(env);
  try {
    let who = name;
    if (!auth && claimed != null) return end(403);
    if (auth) {
      const now = await auth.api.getSession({ headers: req.headers, query: { disableCookieCache: true } });
      if (!now) return end(401);
      if (claimed !== now.user.id) return end(403); // a run left on this device by someone else must not land in this account
      who = now.user.id;
    }
    if (base) {
      const table = auth ? "run" : "runs", owner = auth ? "user_id" : "name";
      const row = await env.DB.prepare(`SELECT session,n,done FROM ${table} WHERE ${owner}=? AND started=? AND seed=?`)
        .bind(who, s.started, s.seed).first();
      if (!row) return end(409);
      let merged;
      try { merged = await extend(run, JSON.parse(row.session), base); } catch { return end(400); }
      if (!merged) return end(409);
      const n = size(merged);
      if (n < row.n || (n === row.n && +merged.done <= row.done)) return end(204);
      // All writers advance (n, done) monotonically. A simultaneous update
      // between the read and write requires a fresh full-session comparison.
      const changed = await env.DB.prepare(`UPDATE ${table} SET session=?, n=?, done=?, saved=?
        WHERE ${owner}=? AND started=? AND seed=? AND n=? AND done=?`)
        .bind(JSON.stringify(merged), n, +merged.done, Date.now(), who, s.started, s.seed, row.n, row.done).run();
      return end(changed.meta.changes ? 204 : 409);
    }
    await env.DB.prepare(auth ? SAVE_USER : SAVE_NAME).bind(who, s.started, s.seed, size(s), +s.done, Date.now(), JSON.stringify(s)).run();
  } catch { return end(503); } // the phone keeps it and tries again
  return end(204);
}

const json = (x: unknown) => Response.json(x, { headers: { "cache-control": "no-store" } });
/** Everyone else gets the same answer as for an address that does not exist. */
async function manage(req: Request, env: Env, path: string) {
  const url = new URL(req.url), get = req.method === "GET", origin = req.headers.get("origin"), auth = authFor(env);
  if (!auth) return end(404);
  if (isCrossSite(req) || ((!get || origin) && origin !== url.origin)) return end(403);
  const id = (await auth.api.getSession({ headers: req.headers, query: { disableCookieCache: true } }))?.user.id;
  if (!id) return end(401);
  if (!isAdmin(env, id)) return end(404);
  if (!get && !isJsonType(req)) return end(403);
  const x = get ? null : JSON.parse(await text(req, 65536));
  if (!get && x?.user !== id) return end(403);
  const out = await admin(env.DB, path, req.method, url, x);
  return typeof out === "number" ? end(out) : typeof out === "string" ? new Response(out, { headers: { "content-type": "application/json", "cache-control": "no-store" } }) : json(out);
}
async function practice(req: Request, env: Env, path: string) {
  const url = new URL(req.url), method = req.method, get = method === "GET";
  if (!get && method !== (path === "/api/profile" ? "PUT" : "POST")) return end(405);
  const origin = req.headers.get("origin");
  if (isCrossSite(req) || ((!get || origin) && origin !== url.origin)) return end(403);
  if (!get && !isJsonType(req)) return end(403);
  const auth = authFor(env), db = env.DB;
  if (!auth && ["/api/classes","/api/wipe","/api/draft"].includes(path)) return end(404);
  const id = auth ? (await auth.api.getSession({ headers: req.headers, query: { disableCookieCache: true } }))?.user.id : null;
  if (auth && !id) return end(401);
  // A cookie can change while a tab still holds another person's unsent log.
  const x = get ? null : JSON.parse(await text(req, path === "/api/attempts" || path === "/api/draft" ? BATCH_BYTES : 16384));
  if (id && (get ? req.headers.get("x-account") && req.headers.get("x-account") !== id : x?.user !== id)) return end(403);
  if (path === "/api/wipe") {
    if (get) return end(405);
    valid(fields(x, "user"));
    // Check membership in the delete itself, including joins racing this request.
    const removed = await db.prepare(`DELETE FROM user WHERE id=? AND NOT EXISTS
      (SELECT 1 FROM classroom JOIN member USING(code) WHERE teacher=?) RETURNING id`).bind(id,id).first();
    return end(removed ? 204 : 409);
  }
  if (path === "/api/draft") {
    if (get) {
      const row = await db.prepare("SELECT at,body FROM draft WHERE account=?").bind(id).first();
      return json({ at: row?.at ?? 0, session: row ? JSON.parse(row.body) : null });
    }
    readDraft(x);
    await db.prepare(`INSERT INTO draft(account,at,body) VALUES (?,?,?)
      ON CONFLICT(account) DO UPDATE SET at=excluded.at,body=excluded.body WHERE excluded.at>draft.at`)
      .bind(id,x.at,JSON.stringify(x.session)).run();
    return end(204);
  }
  if (path === "/api/classes") {
    const out = await classes(db, id!, method, x);
    return typeof out === "number" ? end(out) : json(out);
  }
  if (get && !id) return json(path === "/api/profile" ? { profile: null, profileAt: 0 } : { attempts: [], since: 0, more: false });
  if (!id && x?.user != null) return end(403);
  const name = id ? null : displayName(x?.name);
  const owner = id ? "u:" + id : "n:" + name!.normalize("NFC").toLowerCase();
  if (path === "/api/profile") {
    if (get) {
      const row = await db.prepare("SELECT profile,profile_at FROM practice WHERE owner=?").bind(owner).first();
      return json({ profile: row?.profile ? JSON.parse(row.profile) : null, profileAt: row?.profile_at ?? 0 });
    }
    const { profile, profileAt } = readProfile(x);
    await db.prepare(`INSERT INTO practice(owner,account,name,profile,profile_at) VALUES (?,?,?,?,?)
      ON CONFLICT(owner) DO UPDATE SET profile=excluded.profile,profile_at=excluded.profile_at WHERE excluded.profile_at>practice.profile_at`)
      .bind(owner, id, name, JSON.stringify(profile), profileAt).run();
    return end(204);
  }
  if (get) {
    const raw = url.searchParams.get("since") ?? "0", since = Number(raw);
    valid(/^\d+$/.test(raw) && integer(since, Number.MAX_SAFE_INTEGER));
    const { results } = await db.prepare("SELECT seq,body FROM attempt WHERE owner=? AND seq>? ORDER BY seq LIMIT 40").bind(owner, since).all();
    // Already validated and encoded. Avoid parsing and re-encoding an entire page on the Worker.
    return new Response(`{"attempts":[${results.map((r: any) => r.body).join(",")}],"since":${results.at(-1)?.seq ?? since},"more":${results.length === 40}}`,
      { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }
  // Hash the actual item, including translated text and steps. Never trust a
  // client-supplied version or substitute today's content for an old answer.
  const attempts = await Promise.all(readAttempts(x).map(async a => {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(a.item)));
    return { a, version: btoa(String.fromCharCode(...new Uint8Array(digest))) };
  }));
  await db.batch([
    db.prepare("INSERT OR IGNORE INTO practice(owner,account,name) VALUES (?,?,?)").bind(owner, id, name),
    db.prepare(`INSERT INTO incoming_attempt(owner,id,body,version)
      SELECT ?,value->>'$.a.id',value->'a',value->>'version' FROM json_each(?)`).bind(owner, JSON.stringify(attempts)),
  ]);
  return end(204);
}

async function route(req: Request, env: Env): Promise<Response> {
  let url: URL;
  try { url = new URL(req.url); } catch { return end(400); }
  const { pathname } = url;
  if (pathname.includes("//") || /%(?:00|2f|5c)/i.test(pathname)) return end(404);
  const managing = pathname.startsWith("/api/admin/");
  if (managing || ["/api/attempts","/api/profile","/api/classes","/api/draft","/api/wipe"].includes(pathname)) {
    try { return await (managing ? manage : practice)(req, env, pathname); }
    catch (e) {
      if (pathname === "/api/attempts" && String(e).includes("practice rate exceeded")) {
        // At one new slot per second a full batch fits again after 40s.
        return new Response(null, { status: 429, headers: { "retry-after": "40", "cache-control": "no-store" } });
      }
      if (String(e).includes("anonymous practice full")) return end(409);
      if (e instanceof SyntaxError || (e instanceof Error && ["invalid","too large"].includes(e.message))) return end(400);
      return end(503);
    }
  }
  if (pathname === "/api/results") return save(req, env);
  if (pathname === "/api/me") return req.method === "GET" ? me(req, env) : end(405);
  if (isOpen(req.method, pathname)) {
    const auth = authFor(env);
    if (!auth) return end(404);
    if (req.method === "POST" && (isCrossSite(req) || req.headers.get("origin") !== url.origin)) return end(403);
    return await auth.handler(req);
  }
  return end(404);
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    let https = false;
    try { https = new URL(req.url).protocol === "https:"; } catch { https = false; }
    return harden(await route(req, env), true, https);
  },
};
