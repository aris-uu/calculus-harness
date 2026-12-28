// The whole sign-in against stand-ins for Google and Microsoft: a real signed token, a real (SQLite) database, no network.
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { SignJWT, exportJWK, generateKeyPair } from "jose";
import worker from "../worker.ts";
import { weekStart } from "../src/class-data.ts";

const URL0 = "https://calc.test", ITB = "db6e1183-4c65-405c-82ce-7cd53fa6e9dc";
/** Just enough of Cloudflare's D1 on top of SQLite. */
function d1() {
  const db = new DatabaseSync(":memory:"); db.exec("PRAGMA foreign_keys = ON"); db.exec(readFileSync(new URL("../migrations/0001_accounts.sql", import.meta.url), "utf8"));
  db.exec(readFileSync(new URL("../migrations/0002_practice.sql", import.meta.url), "utf8"));
  db.exec(readFileSync(new URL("../migrations/0003_draft.sql", import.meta.url), "utf8"));
  db.exec(readFileSync(new URL("../migrations/0004_question_versions.sql", import.meta.url), "utf8"));
  db.exec(readFileSync(new URL("../migrations/0005_practice_rate.sql", import.meta.url), "utf8"));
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

const sample = { id: "a1", t: 5000, q: "a_fr_add.1", v: 0, item: { p: "x", a: ["2"] }, skills: ["a_fr_add"],
  out: "wrong", first: "wrong", help: 1, tries: 1, ms: 4000, mode: "practice", labelled: true, typed: ["private"] };
async function student(env: any, i: number) {
  const b = new Browser(env);
  await b.signIn("google", goog("s"+i, `s${i}@gmail.com`));
  const user = (await b.me()).user.id;
  const write = (path: string, x: object, headers = {}) => b.go("/api/"+path, { method: path === "profile" ? "PUT" : "POST",
    body: { user, ...x }, headers: { origin: URL0, "content-type": "application/json", ...headers } });
  return { b, user, write, send: (action: string, x = {}) => write("classes", { action, ...x }) };
}
test("attempts append once per account and page by arrival, profiles take the newest timestamp", async () => {
  const env = site(), a = await student(env,1), b = await student(env,2), other = await student(env,1);
  const send = (x: object, h = {}) => a.write("attempts", { attempts: [sample], ...x }, h);
  assert.equal((await send({})).status, 204);
  assert.equal((await send({ attempts: [{ ...sample, out: "right" }] })).status, 204);
  assert.equal((await send({ user: b.user })).status, 403);
  assert.equal((await send({}, { origin: "https://evil.example" })).status, 403);
  assert.equal((await send({}, { "content-type": "text/plain" })).status, 403);
  for (const edit of [{ skill: "oops" }, { help: 7 }, { ms: -1 }, { skills: ["../x"] }, { item: {} }, { lines: [null] }, { typed: ["x".repeat(140000)] }])
    assert.equal((await send({ attempts: [{...sample,...edit}] })).status, 400);
  assert.equal((await send({ attempts: Array(41).fill(sample) })).status, 400);
  const first = await (await other.b.go("/api/attempts")).json() as any;
  assert.deepEqual(first.attempts, [sample]);
  assert.deepEqual(((await (await b.b.go("/api/attempts")).json()) as any).attempts, []);
  assert.equal((await b.b.go("/api/attempts", { headers: { "x-account": a.user } })).status, 403);
  assert.equal((await new Browser(env).go("/api/attempts")).status, 401);
  assert.equal((await a.b.go("/api/attempts?since=1%20OR%201")).status, 400);
  const late = { ...sample, id: "late", t: 1 };
  assert.equal((await send({ attempts: [late] })).status, 204);
  assert.deepEqual(((await (await other.b.go("/api/attempts?since="+first.since)).json()) as any).attempts, [late]);
  const newer = { profile: { minutes: 20, seen: true }, profileAt: 100 };
  assert.equal((await a.write("profile", newer)).status, 204);
  assert.equal((await a.write("profile", { profile: {}, profileAt: 99 })).status, 204);
  assert.deepEqual(await (await other.b.go("/api/profile")).json(), newer);
  assert.equal((await b.write("profile", { ...newer, user: a.user })).status, 403);
  assert.equal((await a.write("profile", { profile: { week: 10 }, profileAt: 120 })).status, 400);
  env.DB.raw.exec("UPDATE practice SET n=20000");
  assert.equal((await send({})).status, 204);
  assert.equal((await send({ attempts: [{ ...sample, id: "extra" }] })).status, 204);
  assert.equal(env.DB.raw.prepare("SELECT n FROM practice WHERE account=?").get(a.user).n, 20001);
});
test("classes require accounts and consent, suppress small cells and revoke on leave", async () => {
  const env = site(), teacher = await student(env,0), students = [];
  for (let i=1; i<=5; i++) students.push(await student(env,i));
  assert.equal((await new Browser(site({ AUTH_SECRET: "" })).go("/api/classes")).status, 404);
  assert.equal((await new Browser(env).go("/api/classes")).status, 401);
  assert.equal((await teacher.send("create", { title: "<script>" })).status, 400);
  const { code } = await (await teacher.send("create", { title: "MA1101" })).json() as any;
  assert.match(code, /^[A-Z2-9]{10}$/);
  assert.equal((await students[0].send("lookup", { code })).status, 200);
  assert.equal((await students[0].send("join", { code, alias: "<img onerror=alert(1)>" })).status, 400);
  assert.equal((await students[0].send("report", { code })).status, 404);
  assert.equal((await students[0].send("join", { code: "' OR 1=1--", alias: null })).status, 400);
  const report = async () => await (await teacher.send("report", { code })).json() as any;
  const gap = { skill: "a_fr_add", example: { q: "a_fr_add.1", v: 0, bad: 0 } };
  for (const [i,s] of students.entries()) {
    assert.equal((await s.send("join", { code, alias: i === 4 ? "Ayu" : null })).status, 200);
    assert.equal((await s.send("summary", { summary: { week: weekStart(), ready: ["reals"], gaps: [gap,gap] } })).status, 400);
    assert.equal((await s.send("summary", { summary: { week: weekStart(), ready: ["reals"], gaps: [gap] } })).status, 204);
    if (i < 4) assert.deepEqual(await report(), { groups: [], topics: [], people: [] });
  }
  assert.deepEqual(await report(), { groups: [{ ...gap, n: 5 }], topics: [{ topic: "reals", n: 5 }],
    people: [{ alias: "Ayu", ready: ["reals"], gaps: ["a_fr_add"] }] });
  assert.equal((await students[4].send("leave", { code })).status, 204);
  assert.deepEqual(await report(), { groups: [], topics: [], people: [] });
  assert.equal(env.DB.raw.prepare("SELECT count(*) n FROM summary").get().n, 4);
  for (let i=0; i<24; i++) await students[1].send("lookup", { code: "AAAAAAAAAA" });
  assert.equal((await students[1].send("lookup", { code })).status, 429);
});

test("two devices resume the newest draft, including an explicit end", async () => {
  const env = site(), a = await student(env,1), phone = await student(env,1), b = await student(env,2);
  const session = { id: "s", goal: { t: "today" }, started: 1, minutes: 20, ms: 100, done: [], open: [],
    queue: [{ id: "lesson/a_fr_add", kind: "lesson", skills: ["a_fr_add"], minutes: 10, done: false }],
    run: { wins: [], fast: 0, misses: 0, count: 0, guided: 0, need: 1 },
    now: { t: "learn", skill: "a_fr_add" } };
  const put = (data = {}) => a.write("draft",{ at: 10, session, ...data });
  assert.equal((await put({ user: b.user })).status,403);
  for (const change of [{ now: {} }, { run: {} }, { queue: [null] }, { done: [null] }, { open: [{}] }, { goal: { t: "skill", id: "../../x" } }, { draft: { lines: [] } }])
    assert.equal((await put({ session: { ...session,...change } })).status,400);
  const half = { lines: [], at: 0, part: [{ s: "+ ", z: " " }], help: 0, steps: 0, tries: 0, ms: 1 }; // a sign chart not filled in yet
  assert.equal((await put({ at: 9, session: { ...session, draft: half } })).status,204);
  assert.equal((await put()).status,204);
  assert.deepEqual(await (await phone.b.go("/api/draft")).json(),{ at: 10, session });
  assert.deepEqual(await (await b.b.go("/api/draft")).json(),{ at: 0, session: null });
  assert.equal((await phone.write("draft",{ at: 11, session: null })).status,204);
  await put();
  assert.deepEqual(await (await a.b.go("/api/draft")).json(),{ at: 11, session: null });
});

test("wipe verifies identity, protects occupied classes and cascades only the caller's data", async () => {
  const env = site(), a = await student(env,1), b = await student(env,2);
  const { code } = await (await a.send("create",{ title: "A" })).json() as any;
  const room = await (await b.send("create",{ title: "B" })).json() as any;
  for (const s of [a,b]) {
    await s.b.save(s.user,1);
    await s.write("attempts",{ attempts: [sample] });
    await s.write("draft",{ at: 1, session: null });
    await s.send("join",{ code: s === a ? room.code : code, alias: null });
    await s.send("summary",{ summary: { week: weekStart(), gaps: [], ready: [] } });
  }
  assert.equal((await a.write("wipe",{ user: b.user })).status,403);
  assert.equal((await a.write("wipe",{},{ origin: "https://other.test" })).status,403);
  assert.equal((await a.write("wipe",{})).status,409);
  assert.equal((await b.send("delete",{ code })).status,404);
  assert.equal((await a.send("delete",{ code })).status,204);
  assert.equal((await a.write("wipe",{})).status,204);
  assert.equal((await a.b.me()).user,null);
  assert.equal((await a.write("attempts",{ attempts: [sample] })).status,401);
  for (const [table,col] of Object.entries({ user:"id", session:"userId", account:"userId", run:"user_id", practice:"account",
    attempt:"owner", draft:"account", classroom:"teacher", member:"student", summary:"student", join_limit:"student" })) {
    const count = (id: string) => env.DB.raw.prepare("SELECT count(*) AS n FROM "+table+" WHERE "+col+"=?").get(table==="attempt" ? "u:"+id : id).n;
    assert.equal(count(a.user),0,table);
    assert.equal(count(b.user),["member","summary"].includes(table) ? 0 : 1,table);
  }
});

test("admin page: only the listed accounts, and nobody can tell that it is there", async () => {
  const env = site(), boss = new Browser(env), a = new Browser(env), no = new Browser(env);
  await boss.signIn("google", goog("boss", "boss@gmail.com")); await a.signIn("microsoft", itb("o1", "10125001"));
  const B = (await boss.me()).user.id, A = (await a.me()).user.id;
  assert.equal((await boss.go("/api/admin/people")).status, 404); // nobody is one until ADMINS is set
  env.ADMINS = ` ${B}, someone-else`;
  assert.equal((await boss.me()).user.admin, true); assert.equal((await a.me()).user.admin, undefined);
  const remove = (user: string) => ({ method: "POST", body: { user, code: "ABCDEFGH23" } });
  for (const [path, o] of [["people", {}], ["answers?id=" + B, {}], ["analytics", {}], ["classes", {}], ["db", {}],
    ["class/delete", remove(A)], ["edits", {}], ["edit", remove(A)], ["nothing", {}]] as const) {
    assert.equal((await a.go("/api/admin/" + path, o)).status, 404, path);
    assert.equal((await no.go("/api/admin/" + path, o)).status, 401, path);
  }
  for (const b of [boss, a, no]) assert.equal((await b.go("/api/copy")).status, 404);
  assert.equal((await boss.go("/api/admin/edits")).status, 404);
  assert.equal((await boss.go("/api/admin/edit", { method: "POST", body: { user: B } })).status, 404);
  assert.equal((await boss.go("/api/admin/class/delete", remove(A))).status, 403);
  for (const headers of [{ origin: "https://evil.test" }, { "content-type": "text/plain" }]) {
    assert.equal((await boss.go("/api/admin/class/delete", { ...remove(B), headers })).status, 403);
  }
  for (const path of ["people", "analytics", "classes", "db"]) {
    assert.equal((await boss.go("/api/admin/" + path, { headers: { origin: "https://evil.test" } })).status, 403);
    assert.equal((await boss.go("/api/admin/" + path, remove(B))).status, 405);
  }

  await a.save(A, 3);
  const answer = (id: string, item: object, x = {}) => ({ id, t: 1.7e12 + +id.slice(1), q: "t_pow.1", v: 0, item, skills: ["t_pow"], out: "right", first: "right", help: 0, tries: 1, ms: 5, mode: "practice", labelled: true, typed: ["2 x"], ...x });
  const typed = { p: "Turunkan $x^2$.", a: ["2x"], st: [{ d: "Pangkat", x: "2x", k: "t_pow" }, { d: "Rapikan", x: "2x" }] };
  assert.equal((await a.go("/api/attempts", { method: "POST", body: { user: A, attempts: [answer("a1", typed), answer("a2", { p: "Pilih", o: ["1", "2"] }, { pick: 1 })] } })).status, 204);
  const { people } = await (await boss.go("/api/admin/people")).json() as any, p = people.find((x: any) => x.id === A);
  assert.equal(people.length, 2);
  assert.equal(p.name, "Mhs 10125001"); assert.equal(p.way, "microsoft"); assert.equal(p.answers, 2); assert.equal(p.run.events.length, 3); assert.ok(p.last > 0);
  assert.equal(people.find((x: any) => x.id === B).run, null);
  assert.equal(env.DB.raw.prepare("SELECT count(version) AS n FROM attempt_record").get().n, 2);
  const whole = await (await boss.go(`/api/admin/answers?id=${A}&full`)).json() as any; assert.deepEqual(whole.attempts[0].item, typed); assert.equal(whole.more, false);
  const light = (await (await boss.go(`/api/admin/answers?id=${A}`)).json() as any).attempts;
  assert.deepEqual(light[0].item, { p: "", st: [{ k: "t_pow" }, { k: null }] }); assert.ok("o" in light[1].item); assert.equal(light[1].pick, 1);
  assert.equal(light[0].typed, undefined); assert.equal(light[0].first, "right");
  env.DB.raw.prepare("INSERT INTO attempt_record(owner,id,body) VALUES (?,?,?)").run("u:" + A, "a3", JSON.stringify(answer("a3", typed)));
  const tail = await (await boss.go(`/api/admin/answers?id=${A}&since=1`)).json() as any;
  assert.deepEqual(tail.attempts.map((x: any) => x.item), [{ p: "", st: [], o: [] }, light[0].item]);
  assert.equal(tail.since, 3);
  assert.equal((await boss.go("/api/admin/answers?id=" + A + "&since=x")).status, 400);
});
test("D1 shares only immutable items and deletes the last unreferenced version", async () => {
  const env = site(), a = await student(env,1), b = await student(env,2);
  const changed = { ...sample, id:"changed", item:{ ...sample.item, p:"edited" } };
  await a.write("attempts",{ attempts:[sample,changed] });
  await b.write("attempts",{ attempts:[sample] });
  const db = env.DB.raw, count = () => db.prepare("SELECT count(*) n FROM question_version").get().n;
  assert.equal(count(),2);
  assert.equal(db.prepare("SELECT count(*) n FROM attempt_record WHERE json_type(body,'$.item') IS NULL").get().n,3);
  assert.deepEqual((await (await a.b.go("/api/attempts")).json() as any).attempts,[sample,changed]);
  await a.write("wipe",{});
  assert.equal(count(),1);
  await b.write("wipe",{});
  assert.equal(count(),0);
});

test("diagnostic suffixes require the matching prior events and support a completion-only update", async () => {
  const { prefix } = await import("../server/delta.ts");
  const env = site(), a = await student(env,1);
  const s = { seed:1, started:1.7e12, events:[{q:"a"}], done:false };
  assert.equal(await a.b.save(a.user,1),204);
  const send = (events: unknown[], base:string, done=false) => a.write("results",
    {name:"A",session:{...s,events,done},base});
  const base = await prefix(s);
  assert.equal((await send([{q:"b"}],base)).status,204);
  assert.equal((await send([{q:"c"}],base)).status,409);
  const full = {...s, events:[{q:"a"},{q:"b"}]};
  assert.equal((await send([],await prefix(full),true)).status,204);
  assert.deepEqual((await a.b.me()).run,{...full,done:true});
});

test("account allowance is shared across devices, rolls back a whole batch and refills", async () => {
  const env = site(), a = await student(env,1), other = await student(env,1), b = await student(env,2);
  const db = env.DB.raw;
  const send = (who: typeof a, attempts: typeof sample[]) => who.write("attempts",{attempts});
  for (let i=0;i<6;i++) {
    const batch = Array.from({length:40},(_,j) => ({...sample,id:"batch"+(i*40+j)}));
    assert.equal((await send(a,batch)).status,204);
  }
  const count = () => db.prepare("SELECT n FROM practice WHERE account=?").get(a.user).n;
  assert.equal(count(),240);
  assert.equal((await send(other,[{...sample,id:"batch0"}])).status,204);
  const extra = Array.from({length:40},(_,j) => ({...sample,id:"extra"+j,item:{...sample.item,p:"new"}}));
  db.prepare("UPDATE practice SET refill_at=unixepoch()+230 WHERE account=?").run(a.user);
  const blocked = await send(other,extra);
  assert.equal(blocked.status,429);
  assert.equal(blocked.headers.get("retry-after"),"40");
  assert.equal(count(),240);
  assert.equal(db.prepare("SELECT count(*) n FROM question_version").get().n,1);
  assert.equal((await send(b,extra)).status,204);
  db.prepare("UPDATE practice SET refill_at=refill_at-40 WHERE account=?").run(a.user);
  assert.equal((await send(other,extra)).status,204);
  assert.equal(count(),280);
});

test("anonymous practice retains its lifetime limit", async () => {
  const env = site({ AUTH_SECRET:undefined }), b = new Browser(env);
  const send = (id:string) => b.go("/api/attempts",{ method:"POST",body:{name:"Visitor",attempts:[{...sample,id}]} });
  assert.equal((await send("first")).status,204);
  env.DB.raw.exec("UPDATE practice SET n=20000");
  assert.equal((await send("first")).status,204);
  assert.equal((await send("extra")).status,409);
});

test("admin analytics counts accounts once and buckets practice by UTC day and listed skill", async () => {
  const env = site(), boss = await student(env, 0), a = await student(env, 1), b = await student(env, 2);
  env.ADMINS = boss.user;
  const read = async () => (await boss.b.go("/api/admin/analytics")).json() as Promise<any>;
  const empty = await read();
  assert.deepEqual(empty.summary, { students: 3, active7d: 0, active30d: 0, diagnosticDone: 0, attempts: 0, accuracy: null, firstTryAccuracy: null });
  assert.deepEqual(empty.hardestSkills, []); assert.deepEqual(empty.mostHelped, []); assert.deepEqual(empty.flagged, []);
  const day = 864e5, today = Math.floor(Date.now() / day) * day, date = (n: number) => new Date(today - n * day).toISOString().slice(0, 10);
  for (const started of [today - day, today]) assert.equal(await a.b.save(a.user, 1, started, { done: true }), 204);
  const item = { ...sample, t: today, skills: ["a", "b"] };
  assert.equal((await a.write("attempts", { attempts: [
    { ...item, id: "one", out: "right", help: 3, flagged: "private" },
    { ...item, id: "two", help: 2, flagged: "" },
    { ...item, id: "three", skills: ["a"], help: 4, t: today - 1 },
    { ...item, id: "four", skills: ["b", "c"], out: "right", first: "right", help: 1, t: today - 13 * day },
  ] })).status, 204);
  assert.equal((await b.write("attempts", { attempts: [{ ...sample, t: today - 15 * day }] })).status, 204);
  const x = await read();
  assert.deepEqual(x.summary, { students: 3, active7d: 1, active30d: 2, diagnosticDone: 1, attempts: 5, accuracy: 0.4, firstTryAccuracy: 0.2 });
  assert.equal(x.daily.length, 14);
  assert.deepEqual(x.daily[0], { day: date(13), attempts: 1, right: 1, firstRight: 1 });
  assert.deepEqual(x.daily[1], { day: date(12), attempts: 0, right: 0, firstRight: 0 });
  assert.deepEqual(x.daily.at(-2), { day: date(1), attempts: 1, right: 0, firstRight: 0 });
  assert.deepEqual(x.daily.at(-1), { day: date(0), attempts: 2, right: 1, firstRight: 0 });
  assert.deepEqual(x.hardestSkills, [{ skill: "a", attempts: 3, firstRight: 0, helped: 2, flagged: 2 }, { skill: "b", attempts: 3, firstRight: 1, helped: 1, flagged: 2 }]);
  assert.deepEqual(x.mostHelped, [{ skill: "a", attempts: 3, helped: 2, avgHelp: 3 }, { skill: "b", attempts: 3, helped: 1, avgHelp: 2 }]);
  assert.deepEqual(x.flagged, ["a", "b"].map(skill => ({ skill, q: sample.q, count: 2 })));
  assert.ok(!JSON.stringify(x).includes("private"));
});

test("admin classrooms count this week's summaries and delete only the selected class", async () => {
  const env = site(), boss = await student(env, 0), teacher = await student(env, 1), a = await student(env, 2), b = await student(env, 3);
  env.ADMINS = boss.user;
  const create = async (title: string) => ((await (await teacher.send("create", { title })).json()) as any).code;
  const code = await create("Zeta"), other = await create("Alpha"), stale = await create("Beta");
  for (const [who, room] of [[a, code], [b, code], [a, other]] as const) {
    assert.equal((await who.send("join", { code: room, alias: null })).status, 200);
  }
  assert.equal((await boss.send("join", { code: stale, alias: null })).status, 200);
  for (const who of [a, b, boss]) {
    const gaps = (who === a ? ["a", "b"] : ["b"]).map(skill => ({ skill }));
    assert.equal((await who.send("summary", { summary: { week: weekStart(), gaps, ready: [] } })).status, 204);
  }
  env.DB.raw.prepare("UPDATE summary SET week=0 WHERE student=?").run(boss.user);
  const list = async () => ((await (await boss.b.go("/api/admin/classes")).json()) as any).classes;
  const rooms = await list();
  assert.deepEqual(rooms.map((r: any) => r.title), ["Zeta", "Alpha", "Beta"]);
  assert.deepEqual(rooms[0], { code, title: "Zeta", teacherId: teacher.user, teacherName: "G s1", teacherEmail: "s1@gmail.com",
    members: 2, activeSummaries: 2, topGaps: [{ skill: "b", n: 2 }, { skill: "a", n: 1 }] });
  assert.equal(rooms[2].activeSummaries, 0); assert.deepEqual(rooms[2].topGaps, []);
  const remove = (body: object) => boss.write("admin/class/delete", body);
  assert.equal((await boss.b.go("/api/admin/class/delete")).status, 405);
  for (const bad of [{}, { code: 9 }, { code: "abcdefghij" }, { code: "AAAAAAAAA1" }, { code: "' OR 1=1--" }, { code, extra: true }])
    assert.equal((await remove(bad)).status, 400);
  assert.equal((await remove({ code })).status, 204);
  assert.equal((await remove({ code })).status, 404);
  assert.deepEqual((await list()).map((r: any) => r.code), [other, stale]);
  assert.equal(env.DB.raw.prepare("SELECT count(*) AS n FROM member WHERE code=?").get(code).n, 0);
  const hasSummary = (id: string) => !!env.DB.raw.prepare("SELECT 1 FROM summary WHERE student=?").get(id);
  assert.ok(hasSummary(a.user)); assert.ok(!hasSummary(b.user));
});

test("admin database counts payload bytes, shared items, remaining allowance and near-cap guests", async () => {
  const env = site(), boss = await student(env, 0), a = await student(env, 1), db = env.DB.raw;
  env.ADMINS = boss.user;
  const read = async () => (await boss.b.go("/api/admin/db")).json() as Promise<any>;
  const empty = await read();
  assert.equal(empty.dedup.dedupRatio, 0); assert.deepEqual(empty.rateLimits, []);
  const item = { p: "π", a: ["2"] }, one = { ...sample, item }, two = { ...one, id: "a2" };
  assert.equal((await a.write("attempts", { attempts: [one, two] })).status, 204);
  db.prepare("INSERT INTO attempt_record(owner,id,body) VALUES (?,?,?)").run("u:" + a.user, "a3", JSON.stringify({ ...one, id: "a3" }));
  db.prepare("UPDATE practice SET refill_at=unixepoch()+230 WHERE account=?").run(a.user);
  db.prepare("INSERT INTO practice(owner,account,refill_at) VALUES (?,?,unixepoch()+100)").run("u:" + boss.user, boss.user);
  db.exec("INSERT INTO practice(owner,name,n) VALUES ('n:visitor','Visitor',15000),('n:guest','Guest',14999)");
  const x = await read(), tables = Object.fromEntries(x.tables.map((r: any) => [r.name, r.rows]));
  assert.deepEqual(tables, { user: 2, session: 2, account: 2, run: 0, runs: 0, practice: 4, attempt_record: 3, question_version: 1,
    draft: 0, classroom: 0, member: 0, summary: 0, join_limit: 0 });
  const bytes = Buffer.byteLength(JSON.stringify(item));
  const record = db.prepare("SELECT sum(length(CAST(body AS BLOB))) AS n FROM attempt_record").get().n;
  assert.deepEqual(x.dedup, { totalAttempts: 3, inlineAttempts: 1, versionedAttempts: 2, uniqueVersions: 1, attemptRecordBytes: record,
    questionVersionBytes: bytes, estimatedInlineBytes: record + 2 * bytes, estimatedSavedBytes: bytes, dedupRatio: bytes / (record + 2 * bytes) });
  assert.deepEqual(x.anonymousNearCap, [{ owner: "n:visitor", name: "Visitor", attempts: 15000 }]);
  assert.deepEqual(x.rateLimits.map((r: any) => [r.account, r.throttled]), [[a.user, true], [boss.user, false]]);
  assert.ok(x.rateLimits[0].secondsLeft <= 230 && x.rateLimits[0].secondsLeft > 200);
  assert.equal(x.rateLimits[0].refillAt, db.prepare("SELECT refill_at FROM practice WHERE account=?").get(a.user).refill_at);
  assert.deepEqual(x.topAccounts[0], { account: a.user, email: "s1@gmail.com", name: "G s1", attempts: 3 });
  db.exec("UPDATE practice SET refill_at=unixepoch()");
  assert.deepEqual((await read()).rateLimits, []);
});
