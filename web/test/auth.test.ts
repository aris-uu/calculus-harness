// The whole sign-in against stand-ins for Google and Microsoft: a real signed token, a real (SQLite) database, no network.
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { SignJWT, exportJWK, generateKeyPair } from "jose";
import worker from "../worker.ts";

const URL0 = "https://calc.test", ITB = "db6e1183-4c65-405c-82ce-7cd53fa6e9dc";
/** Just enough of Cloudflare's D1 on top of SQLite. */
function d1() {
  const db = new DatabaseSync(":memory:"); db.exec("PRAGMA foreign_keys = ON"); db.exec(readFileSync(new URL("../migrations/0001_accounts.sql", import.meta.url), "utf8"));
  const st = (sql: string, args: any[] = []): any => {
    const go = () => { const s = db.prepare(sql), a = /\?\d/.test(sql) ? [Object.fromEntries(args.map((v, i) => [`?${i + 1}`, v]))] : args; if (s.columns().length) return { results: s.all(...a), meta: { changes: 0 } }; const r = s.run(...a); return { results: [], meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; };
    return { bind: (...x: any[]) => st(sql, x), run: async () => go(), all: async () => go(), first: async () => go().results[0] ?? null };
  };
  return { raw: db, prepare: (q: string) => st(q), batch: async (x: any[]) => Promise.all(x.map((s) => s.all())), exec: async (q: string) => db.exec(q) };
}
const secrets = { AUTH_SECRET: "0123456789abcdef0123456789abcdef", GOOGLE_CLIENT_ID: "gid", GOOGLE_CLIENT_SECRET: "gs", MICROSOFT_CLIENT_ID: "mid", MICROSOFT_CLIENT_SECRET: "ms" };
const site = (x = {}) => ({ DB: d1(), BASE_URL: URL0, MICROSOFT_TENANT: ITB, ...secrets, ...x }) as any;

const keys = await generateKeyPair("RS256"), jwk = { ...(await exportJWK(keys.publicKey)), kid: "k1", alg: "RS256", use: "sig" };
const sign = (c: object, iss: string, aud: string) => new SignJWT(c as any).setProtectedHeader({ alg: "RS256", kid: "k1" }).setIssuer(iss).setAudience(aud).setIssuedAt().setExpirationTime("1h").sign(keys.privateKey);
let claims: any = {}, asked: { url: string; body: URLSearchParams }[] = [];
globalThis.fetch = (async (u: any, o: any) => {
  const url = String(u.url ?? u), json = (x: object) => new Response(JSON.stringify(x), { headers: { "content-type": "application/json" } });
  if (/\/(keys|certs)$/.test(url)) return json({ keys: [jwk] });
  if (/token$/.test(url)) {
    asked.push({ url, body: new URLSearchParams(String(o?.body ?? "")) });
    const ms = url.includes("microsoft");
    return json({ token_type: "Bearer", access_token: "SECRET-AT", refresh_token: "SECRET-RT", expires_in: 3600, id_token: await sign(claims, ms ? `https://login.microsoftonline.com/${claims.tid}/v2.0` : "https://accounts.google.com", ms ? "mid" : "gid") });
  }
  throw new Error("unexpected request to " + url);
}) as any;

/** A browser: keeps cookies, sends the origin. */
class Browser {
  jar = new Map<string, string>(); set: string[] = []; env: any;
  constructor(env: any) { this.env = env; }
  async go(path: string, o: { method?: string; body?: unknown; headers?: Record<string, string> } = {}) {
    const r = await worker.fetch(new Request(URL0 + path, { method: o.method ?? "GET", headers: { cookie: [...this.jar].map(([k, v]) => `${k}=${v}`).join("; "), "cf-connecting-ip": "1.2.3.4", ...(o.method === "POST" ? { origin: URL0, "content-type": "application/json" } : {}), ...o.headers }, body: o.body === undefined ? undefined : typeof o.body === "string" ? o.body : JSON.stringify(o.body) }), this.env);
    for (const c of r.headers.getSetCookie()) { this.set.push(c); const [, k, v] = c.match(/^([^=]+)=([^;]*)/)!; if (/max-age=0/i.test(c) || !v) this.jar.delete(k); else this.jar.set(k, v); }
    return r;
  }
  me = async () => (await this.go("/api/me")).json() as Promise<any>;
  start = async (provider: string) => new URL(((await (await this.go("/api/auth/sign-in/social", { method: "POST", body: { provider, callbackURL: "/", errorCallbackURL: "/?gagal" } })).json()) as any).url);
  async signIn(provider: string, who: any) { const u = await this.start(provider); claims = who; return this.go(`/api/auth/callback/${provider}?code=c&state=${encodeURIComponent(u.searchParams.get("state")!)}`); }
  save = async (user: string | undefined, n: number, started = 1.7e12, x = {}) => (await this.go("/api/results", { method: "POST", body: { name: "Palsu", user, session: { seed: 1, started, done: false, events: Array.from({ length: n }, () => ({ q: "a" })), ...x } } })).status;
}
const itb = (oid: string, nim: string, x = {}) => ({ sub: "s" + oid, oid, tid: ITB, name: "Mhs " + nim, preferred_username: `${nim}@mahasiswa.itb.ac.id`, ...x });
const goog = (sub: string, email: string) => ({ sub, email, email_verified: true, name: "G " + sub, picture: "https://x/y.png" });

test("without secrets: names only, sign-in closed", async () => {
  const b = new Browser(site({ AUTH_SECRET: undefined }));
  assert.deepEqual(await b.me(), { providers: [], user: null });
  assert.equal((await b.go("/api/auth/sign-in/social", { method: "POST", body: { provider: "google" } })).status, 404);
  assert.equal(await b.save(undefined, 2), 204);
  assert.deepEqual((await new Browser(site({ AUTH_SECRET: "short" })).me()).providers, []);
});
test("Microsoft: right tenant, few permissions, proof key, nothing secret stored", async () => {
  const env = site(), b = new Browser(env), u = await b.start("microsoft");
  assert.equal(u.origin + u.pathname, `https://login.microsoftonline.com/${ITB}/oauth2/v2.0/authorize`);
  assert.equal(u.searchParams.get("redirect_uri"), URL0 + "/api/auth/callback/microsoft");
  assert.deepEqual(u.searchParams.get("scope")!.split(" ").sort(), ["openid", "profile"]);
  assert.equal(u.searchParams.get("code_challenge_method"), "S256");
  const r = await b.signIn("microsoft", itb("o1", "10125001"));
  assert.equal(r.status, 302); assert.equal(new URL(r.headers.get("location")!, URL0).href, URL0 + "/");
  assert.ok(asked.at(-1)!.body.get("code_verifier"));
  const { user } = await b.me();
  assert.equal(user.email, "10125001@mahasiswa.itb.ac.id"); assert.equal(user.name, "Mhs 10125001");
  const cookie = b.set.find((c) => c.includes("session_token") && !/max-age=0/i.test(c))!;
  assert.match(cookie, /^__Secure-/); assert.match(cookie, /HttpOnly/i); assert.match(cookie, /Secure/); assert.match(cookie, /SameSite=Lax/i);
  const all = JSON.stringify(["user", "account", "session"].map((t) => env.DB.raw.prepare(`SELECT * FROM "${t}"`).all()));
  assert.ok(!/SECRET-|1\.2\.3\.4/.test(all), all);
});
test("the same person comes back to the same account, also with a new email", async () => {
  const env = site(), a = new Browser(env), b = new Browser(env);
  await a.signIn("microsoft", itb("o1", "10125001")); const one = (await a.me()).user.id;
  await b.signIn("microsoft", itb("o1", "13525001")); assert.equal((await b.me()).user.id, one);
});
test("an ITB account without an email still works", async () => {
  const env = site(), b = new Browser(env), c = new Browser(env);
  await b.signIn("microsoft", { sub: "x", oid: "o7", tid: ITB }); await c.signIn("microsoft", { sub: "y", oid: "o8", tid: ITB });
  assert.ok((await b.me()).user.id); assert.notEqual((await b.me()).user.id, (await c.me()).user.id);
});
test("other Microsoft organisations are refused", async () => {
  const env = site(), b = new Browser(env);
  const r = await b.signIn("microsoft", itb("o9", "10125001", { tid: "11111111-2222-3333-4444-555555555555" }));
  assert.ok(r.status >= 300); assert.equal((await b.me()).user, null); assert.equal(env.DB.raw.prepare('SELECT count(*) n FROM "user"').get()!.n, 0);
});
test("the same email at Google does not open a Microsoft account", async () => {
  const env = site(), a = new Browser(env), g = new Browser(env);
  await a.signIn("microsoft", itb("o1", "10125001"));
  const r = await g.signIn("google", goog("g1", "10125001@mahasiswa.itb.ac.id"));
  assert.match(r.headers.get("location")!, /gagal.*error=/); assert.equal((await g.me()).user, null);
});
test("runs: only your own, and they follow you to another device", async () => {
  const env = site(), a = new Browser(env), b = new Browser(env), a2 = new Browser(env), no = new Browser(env);
  await a.signIn("microsoft", itb("o1", "10125001")); await b.signIn("google", goog("g2", "budi@gmail.com"));
  const A = (await a.me()).user.id, B = (await b.me()).user.id;
  assert.equal(await a.save(A, 5), 204); assert.equal(await a.save(A, 3), 204); // the shorter copy changes nothing
  assert.equal(await b.save(A, 9), 403); // claiming someone else's account
  assert.equal(await b.save(undefined, 9), 403);
  assert.equal(await no.save(A, 9), 401);
  assert.equal((await b.me()).run, null);
  await a2.signIn("microsoft", itb("o1", "10125001")); assert.equal((await a2.me()).run.events.length, 5);
  assert.equal(await a.save(A, 1, 1.8e12), 204); assert.equal((await a2.me()).run.started, 1.8e12);
  assert.equal(await b.save(B, 2), 204);
  assert.equal(env.DB.raw.prepare("SELECT count(*) n FROM run").get()!.n, 3); assert.equal(env.DB.raw.prepare("SELECT count(*) n FROM runs").get()!.n, 0);
});
test("attacks on the sign-in itself", async () => {
  const env = site(), v = new Browser(env), post = (b: Browser, body: object, headers = {}) => b.go("/api/auth/sign-in/social", { method: "POST", body, headers });
  // someone else's half-finished sign-in cannot be completed in this browser
  const evil = new Browser(env), state = (await evil.start("google")).searchParams.get("state")!; claims = goog("evil", "evil@gmail.com");
  await v.go(`/api/auth/callback/google?code=c&state=${encodeURIComponent(state)}`); assert.equal((await v.me()).user, null);
  const lost = await v.go("/api/auth/callback/google?code=c&state=made-up"); assert.ok(lost.headers.get("location")!.startsWith(URL0 + "/?gagal"), lost.headers.get("location")!); assert.equal((await v.me()).user, null);
  // no sending people elsewhere after sign-in, no other site starting one
  assert.equal((await post(v, { provider: "google", callbackURL: "https://evil.example/" })).status, 403);
  assert.equal((await post(v, { provider: "google", callbackURL: "/" }, { origin: "https://evil.example", "sec-fetch-site": "cross-site", "sec-fetch-mode": "cors" })).status, 403);
  // forged and altered cookies
  await v.signIn("google", goog("g1", "a@gmail.com")); const id = (await v.me()).user.id;
  const f = new Browser(env); for (const [k, x] of v.jar) f.jar.set(k, x.slice(0, -6) + "AAAAAA"); assert.equal((await f.me()).user, null);
  // tokens cannot be handed in directly; the rest of the library is closed
  const t = await sign(goog("g1", "a@gmail.com"), "https://accounts.google.com", "gid"), d = new Browser(env);
  await post(d, { provider: "google", idToken: { token: t } }); assert.equal((await d.me()).user, null);
  for (const [m, p] of [["POST", "/update-user"], ["POST", "/sign-up/email"], ["POST", "/sign-in/email"], ["POST", "/link-social"], ["POST", "/get-access-token"], ["GET", "/list-sessions"], ["GET", "/get-session"], ["POST", "/delete-user"], ["GET", "/callback/github"], ["GET", "/../me"]]) {
    const r = await v.go("/api/auth" + p, { method: m, ...(m === "POST" ? { body: { name: "x" } } : {}) }); if (p !== "/../me") assert.equal(r.status, 404, p);
  }
  // sign-out ends the session itself, not only the cookie
  const kept = new Browser(env); for (const [k, x] of v.jar) if (!k.includes("session_data")) kept.jar.set(k, x);
  assert.equal((await kept.me()).user.id, id);
  assert.equal((await v.go("/api/auth/sign-out", { method: "POST", body: {} })).status, 200); assert.equal((await v.me()).user, null);
  for (const k of [...kept.jar.keys()]) if (k.includes("session_data")) kept.jar.delete(k);
  assert.equal((await kept.me()).user, null);
});
test("a class of 100 behind one address can sign in at once", async () => {
  const env = site();
  for (let i = 0; i < 100; i++) assert.ok((await new Browser(env).start("microsoft")).href);
});
