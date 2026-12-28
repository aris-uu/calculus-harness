// Security regression tests covering Worker headers/CSRF/UTF-8, prototype pollution,
// local results-server DNS rebinding & path safety, delta bounds, figures/KaTeX/SVG sanitization,
// ICS calendar injection, auth hardening, and Service Worker scoping.
import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { Readable } from "node:stream";
import { runInNewContext } from "node:vm";
import katex from "katex";
import { SignJWT, exportJWK, generateKeyPair } from "jose";

import worker from "../worker.ts";
import { providers } from "../auth.ts";
import { fileName, readAttempts, readDraft, readProfile, readRun } from "../results-format.ts";
import { extend, prefix, readUpload } from "../server/delta.ts";
import { personPath } from "../server/files.ts";
import { handle, isLocalHost } from "../results-server.ts";
import { figuresIn, trusted } from "../src/figures.ts";

// Allow importing browser-only modules (tex.ts, settings.ts) in Node tests by stubbing CSS, SVG, and Material Web components.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      specifier.endsWith(".css") ||
      /\.svg(?:\?.*)?$/.test(specifier) ||
      specifier.startsWith("@material/web/") ||
      specifier.startsWith("@material-symbols/")
    ) {
      return { url: `data:text/javascript,export default "";`, shortCircuit: true };
    }
    if (specifier === "./theme.ts") {
      return { url: `data:text/javascript,export const setTheme = () => {}, themeChoice = () => null;`, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});

globalThis.addEventListener ??= (() => {}) as any;
const { trustHtmlData, isSafeSvg } = await import("../src/tex.ts");
const { calendar } = await import("../src/settings.ts");
const store = await import("../src/store.ts");

const URL0 = "https://calc.test", ITB = "db6e1183-4c65-405c-82ce-7cd53fa6e9dc";

function d1() {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  for (const m of [
    "0001_accounts.sql",
    "0002_practice.sql",
    "0003_draft.sql",
    "0004_question_versions.sql",
    "0005_practice_rate.sql",
  ]) {
    db.exec(readFileSync(new URL(`../migrations/${m}`, import.meta.url), "utf8"));
  }
  const st = (sql: string, args: any[] = []): any => {
    const go = () => {
      const s = db.prepare(sql);
      const a = /\?\d/.test(sql) ? [Object.fromEntries(args.map((v, i) => [`?${i + 1}`, v]))] : args;
      if (s.columns().length) return { results: s.all(...a), meta: { changes: 0 } };
      const r = s.run(...a);
      return { results: [], meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
    };
    return {
      bind: (...x: any[]) => st(sql, x),
      run: async () => go(),
      all: async () => go(),
      first: async () => go().results[0] ?? null,
    };
  };
  return {
    raw: db,
    prepare: (q: string) => st(q),
    batch: async (x: any[]) => Promise.all(x.map((s) => s.all())),
    exec: async (q: string) => db.exec(q),
  };
}

const secrets = {
  AUTH_SECRET: "0123456789abcdef0123456789abcdef",
  GOOGLE_CLIENT_ID: "gid",
  GOOGLE_CLIENT_SECRET: "gs",
  MICROSOFT_CLIENT_ID: "mid",
  MICROSOFT_CLIENT_SECRET: "ms",
};
const site = (x = {}) => ({ DB: d1(), BASE_URL: URL0, MICROSOFT_TENANT: ITB, ...secrets, ...x }) as any;

const keys = await generateKeyPair("RS256");
const jwk = { ...(await exportJWK(keys.publicKey)), kid: "k1", alg: "RS256", use: "sig" };
const sign = (c: object, iss: string, aud: string) =>
  new SignJWT(c as any).setProtectedHeader({ alg: "RS256", kid: "k1" }).setIssuer(iss).setAudience(aud).setIssuedAt().setExpirationTime("1h").sign(keys.privateKey);

let claims: any = {};
globalThis.fetch = (async (u: any) => {
  const url = String(u.url ?? u);
  const json = (x: object) => new Response(JSON.stringify(x), { headers: { "content-type": "application/json" } });
  if (/\/(keys|certs)$/.test(url)) return json({ keys: [jwk] });
  if (/token$/.test(url)) {
    const ms = url.includes("microsoft");
    return json({
      token_type: "Bearer",
      access_token: "AT",
      refresh_token: "RT",
      expires_in: 3600,
      id_token: await sign(claims, ms ? `https://login.microsoftonline.com/${claims.tid}/v2.0` : "https://accounts.google.com", ms ? "mid" : "gid"),
    });
  }
  throw new Error("unexpected fetch: " + url);
}) as any;

function assertSecurityHeaders(res: Response, label: string) {
  assert.equal(res.headers.get("x-content-type-options"), "nosniff", `${label}: nosniff`);
  assert.equal(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin", `${label}: referrer-policy`);
  assert.equal(res.headers.get("x-frame-options"), "DENY", `${label}: x-frame-options`);
  assert.equal(res.headers.get("permissions-policy"), "camera=(), microphone=(), geolocation=()", `${label}: permissions-policy`);
  assert.equal(res.headers.get("cache-control"), "no-store", `${label}: cache-control`);
}

class Browser {
  jar = new Map<string, string>();
  env: any;
  constructor(env: any) { this.env = env; }
  async go(path: string, o: { method?: string; body?: unknown; headers?: Record<string, string> } = {}) {
    const method = o.method ?? "GET";
    const headers: Record<string, string> = {
      cookie: [...this.jar].map(([k, v]) => `${k}=${v}`).join("; "),
      "cf-connecting-ip": "1.2.3.4",
      ...(method === "POST" || method === "PUT" ? { origin: URL0, "content-type": "application/json" } : {}),
      ...o.headers,
    };
    const body = o.body === undefined ? undefined : typeof o.body === "string" || o.body instanceof Uint8Array ? o.body : JSON.stringify(o.body);
    const r = await worker.fetch(new Request(URL0 + path, { method, headers, body: body as BodyInit | undefined }), this.env);
    for (const c of r.headers.getSetCookie()) {
      const m = c.match(/^([^=]+)=([^;]*)/);
      if (!m) continue;
      if (/max-age=0/i.test(c) || !m[2]) this.jar.delete(m[1]);
      else this.jar.set(m[1], m[2]);
    }
    return r;
  }
  async signIn(provider: string, who: any) {
    const r0 = await this.go("/api/auth/sign-in/social", { method: "POST", body: { provider, callbackURL: "/", errorCallbackURL: "/?gagal" } });
    const u = new URL(((await r0.json()) as any).url);
    claims = who;
    return this.go(`/api/auth/callback/${provider}?code=c&state=${encodeURIComponent(u.searchParams.get("state")!)}`, {
      headers: { "sec-fetch-site": "cross-site" },
    });
  }
}

const sampleAttempt = {
  id: "a1", t: 5000, q: "a_fr_add.1", v: 0, item: { p: "x", a: ["2"] }, skills: ["a_fr_add"],
  out: "right", first: "right", help: 0, tries: 1, ms: 1000, mode: "practice", labelled: true,
};

test("Worker sets security headers on 200, 204, 400, 401, 403, 404, 405, and 429 responses", async () => {
  const env = site(), b = new Browser(env);
  // 200
  const r200 = await b.go("/api/me");
  assert.equal(r200.status, 200);
  assertSecurityHeaders(r200, "200 /api/me");

  // 405
  const r405 = await b.go("/api/me", { method: "POST", body: {} });
  assert.equal(r405.status, 405);
  assertSecurityHeaders(r405, "405 /api/me");

  // 404
  const r404 = await b.go("/api/nope");
  assert.equal(r404.status, 404);
  assertSecurityHeaders(r404, "404 /api/nope");

  // 401
  const r401 = await b.go("/api/attempts");
  assert.equal(r401.status, 401);
  assertSecurityHeaders(r401, "401 /api/attempts");

  // 403
  const r403 = await b.go("/api/results", { method: "POST", body: {}, headers: { origin: "https://evil.example" } });
  assert.equal(r403.status, 403);
  assertSecurityHeaders(r403, "403 /api/results");

  // Sign in (also verifies cross-site callback succeeds with security headers)
  const cb = await b.signIn("google", { sub: "g1", email: "a@gmail.com", email_verified: true, name: "A" });
  assert.equal(cb.status, 302);
  assertSecurityHeaders(cb, "302 oauth callback");
  const uid = ((await (await b.go("/api/me")).json()) as any).user.id;

  // 400
  const r400 = await b.go("/api/attempts", { method: "POST", body: "not-json" });
  assert.equal(r400.status, 400);
  assertSecurityHeaders(r400, "400 /api/attempts");

  // 204
  const r204 = await b.go("/api/attempts", { method: "POST", body: { user: uid, attempts: [sampleAttempt] } });
  assert.equal(r204.status, 204);
  assertSecurityHeaders(r204, "204 /api/attempts");

  // 429
  env.DB.raw.prepare("UPDATE practice SET refill_at = unixepoch() + 240 WHERE account = ?").run(uid);
  const r429 = await b.go("/api/attempts", { method: "POST", body: { user: uid, attempts: [{ ...sampleAttempt, id: "a2" }] } });
  assert.equal(r429.status, 429);
  assertSecurityHeaders(r429, "429 /api/attempts");
});

test("Worker enforces Sec-Fetch-Site: cross-site and Origin CSRF guards on API and sign-out, while allowing OAuth callbacks", async () => {
  const env = site(), b = new Browser(env);
  await b.signIn("google", { sub: "g2", email: "b@gmail.com", email_verified: true, name: "B" });
  const uid = ((await (await b.go("/api/me")).json()) as any).user.id;
  env.ADMINS = uid;

  for (const [method, path, body] of [
    ["GET", "/api/me", undefined],
    ["GET", "/api/attempts", undefined],
    ["POST", "/api/attempts", { user: uid, attempts: [sampleAttempt] }],
    ["GET", "/api/profile", undefined],
    ["PUT", "/api/profile", { user: uid, profile: { seen: true }, profileAt: 10 }],
    ["GET", "/api/draft", undefined],
    ["POST", "/api/draft", { user: uid, at: 10, session: null }],
    ["GET", "/api/classes", undefined],
    ["GET", "/api/admin/people", undefined],
    ["POST", "/api/results", { name: "B", user: uid, session: { seed: 1, started: 1000, done: false, events: [{ q: "a" }] } }],
    ["POST", "/api/wipe", { user: uid }],
    ["POST", "/api/auth/sign-out", {}],
    ["POST", "/api/auth/sign-in/social", { provider: "google" }],
  ] as const) {
    const r = await b.go(path, { method, body, headers: { "sec-fetch-site": "cross-site" } });
    assert.equal(r.status, 403, `cross-site should be blocked on ${method} ${path}`);
  }

  // POST /api/auth/sign-out with mismatched Origin must be rejected with 403
  const badSignOut = await b.go("/api/auth/sign-out", { method: "POST", body: {}, headers: { origin: "https://evil.example" } });
  assert.equal(badSignOut.status, 403);
  // Session must still be intact
  assert.equal(((await (await b.go("/api/me")).json()) as any).user.id, uid);

  // Double slash and percent-encoded traversal in pathname rejected
  assert.equal((await b.go("/api//me")).status, 404);
  assert.equal((await b.go("/api/admin/%2e%2e%2fme")).status, 404);
});

test("Worker rejects invalid UTF-8 and oversized Content-Length bodies", async () => {
  const env = site({ AUTH_SECRET: undefined }), b = new Browser(env);
  const badUtf8 = new Uint8Array([0x7b, 0xff, 0xfe, 0x7d]);
  assert.equal((await b.go("/api/results", { method: "POST", body: badUtf8 })).status, 400);
  assert.equal((await b.go("/api/attempts", { method: "POST", body: badUtf8 })).status, 400);
  assert.equal((await b.go("/api/results", { method: "POST", body: "{}", headers: { "content-length": "99999999" } })).status, 400);
});

test("results-format and delta reject prototype-polluting keys and non-finite safe() values", () => {
  const baseRun = { name: "A", session: { seed: 1, started: 1000, done: false, events: [{ q: "a" }] } };
  const baseProfile = { name: "A", profile: { seen: true }, profileAt: 100 };
  const baseDraft = { user: "u1", at: 100, session: null };
  const baseAttempts = { name: "A", attempts: [sampleAttempt] };

  for (const payload of [
    '{"__proto__":{"polluted":1},"name":"A","session":{"seed":1,"started":1000,"done":false,"events":[{"q":"a"}]}}',
    '{"name":"A","session":{"__proto__":{"x":1},"seed":1,"started":1000,"done":false,"events":[{"q":"a"}]}}',
    '{"name":"A","session":{"seed":1,"started":1000,"done":false,"events":[{"q":"prototype"}]}}',
    '{"name":"A","session":{"seed":1,"started":1000,"done":false,"events":[{"q":"constructor"}]}}',
    '{"name":"A","session":{"seed":1,"started":1000,"done":false,"events":[{"q":"toString"}]}}',
  ]) {
    assert.throws(() => readRun(JSON.parse(payload)), `readRun should reject ${payload}`);
    assert.throws(() => readUpload(JSON.parse(payload)), `readUpload should reject ${payload}`);
  }
  assert.throws(() => readUpload(null));
  assert.throws(() => readUpload(JSON.parse('{"__proto__":{"x":1},"base":"' + "A".repeat(43) + '="}')));

  // readAttempts
  assert.throws(() => readAttempts(JSON.parse('{"__proto__":{"x":1},"name":"A","attempts":[]}')));
  assert.throws(() => readAttempts({ ...baseAttempts, attempts: [{ ...sampleAttempt, id: "prototype" }] }));
  assert.throws(() => readAttempts({ ...baseAttempts, attempts: [{ ...sampleAttempt, pick: { prototype: 1 } }] }));
  assert.throws(() => readAttempts({ ...baseAttempts, attempts: [{ ...sampleAttempt, pick: NaN }] }));
  assert.throws(() => readAttempts({ ...baseAttempts, attempts: [{ ...sampleAttempt, pick: Infinity }] }));

  // readProfile
  assert.throws(() => readProfile(JSON.parse('{"__proto__":{"x":1},"name":"A","profile":{},"profileAt":100}')));
  assert.throws(() => readProfile({ ...baseProfile, profile: { share: { prototype: true } } }));
  assert.throws(() => readProfile({ ...baseProfile, profile: { share: { constructor: true } } }));
  assert.throws(() => readProfile({ ...baseProfile, profile: { hide: ["prototype"] } }));

  // readDraft
  assert.throws(() => readDraft(JSON.parse('{"__proto__":{"x":1},"user":"u1","at":100,"session":null}')));
  assert.throws(() => readDraft({ ...baseDraft, session: JSON.parse('{"__proto__":{"x":1},"id":"s","goal":{"t":"today"},"minutes":10,"started":1,"ms":1,"done":[],"open":[],"now":null}') }));
  assert.ok(readRun(baseRun));
});

test("readAttempts validates optional authored hints arrays on question variants", () => {
  const withHints = (hints: unknown) => ({
    name: "A",
    attempts: [{ ...sampleAttempt, item: { p: "x", a: ["2"], hints } }],
  });
  assert.ok(readAttempts(withHints(["Try factoring", "Check sign"])));
  assert.throws(() => readAttempts(withHints("not-an-array")));
  assert.throws(() => readAttempts(withHints([123])));
  assert.throws(() => readAttempts(withHints(["x".repeat(4097)])));
  assert.throws(() => readAttempts(withHints(Array(17).fill("hint"))));
});

test("delta extend enforces merged bounds and prevents mutating calc/done/paced", async () => {
  const old = { seed: 7, started: 1000, done: false, calc: 1 as const, events: Array.from({ length: 499 }, () => ({ q: "a" })), quick: Array.from({ length: 59 }, () => ({ q: "a", v: 0, out: "right", ms: 1, think: 1, t: 1 })) };
  const b = await prefix(old);

  // Exceeds 500 events after merge
  await assert.rejects(() => extend({ name: "A", session: { seed: 7, started: 1000, done: false, calc: 1, events: [{ q: "a" }, { q: "b" }] } }, old, b));
  // Exceeds 60 quick entries after merge
  await assert.rejects(() => extend({ name: "A", session: { seed: 7, started: 1000, done: false, calc: 1, events: [], quick: [{ q: "a", v: 0, out: "right", ms: 1, think: 1, t: 2 }, { q: "a", v: 0, out: "right", ms: 1, think: 1, t: 3 }] } }, old, b));
  // Mutating immutable calc flag
  await assert.rejects(() => extend({ name: "A", session: { seed: 7, started: 1000, done: false, events: [{ q: "b" }] } }, old, b));
  // Reverting done: true -> false
  const doneOld = { seed: 7, started: 1000, done: true, paced: 1 as const, events: [{ q: "a" }] };
  const doneBase = await prefix(doneOld);
  await assert.rejects(() => extend({ name: "A", session: { seed: 7, started: 1000, done: false, paced: 1, events: [{ q: "b" }] } }, doneOld, doneBase));
  // Reverting paced: 1 -> undefined
  await assert.rejects(() => extend({ name: "A", session: { seed: 7, started: 1000, done: true, events: [{ q: "b" }] } }, doneOld, doneBase));
});

test("fileName and personPath prevent path traversal and Windows reserved device names", () => {
  const dir = mkdtempSync(join(tmpdir(), "calc-path-"));
  try {
    for (const reserved of ["CON", "prn", "AUX", "nul", "COM1", "com9", "LPT1", "lpt9"]) {
      const f = fileName({ name: reserved, session: { seed: 1, started: 1.7e12, done: false, events: [] } });
      assert.ok(!/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:[._]|$)/i.test(f), `reserved name leaked: ${f}`);
      assert.ok(resolve(dir, f).startsWith(resolve(dir) + sep));
    }
    for (const traversal of ["../../etc/passwd", "..\\..\\windows\\win.ini", "...", "/etc/shadow"]) {
      const f = fileName({ name: traversal, session: { seed: 1, started: 1.7e12, done: false, events: [] } });
      assert.ok(!f.includes("..") && !f.includes("/") && !f.includes("\\"), `traversal in fileName: ${f}`);
      assert.ok(resolve(dir, f).startsWith(resolve(dir) + sep));
      const p = personPath(dir, traversal);
      assert.ok(p.startsWith(resolve(dir) + sep));
    }
    assert.throws(() => personPath(dir, "   "));
    assert.throws(() => personPath("/tmp\0evil", "Alice"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("results-server blocks DNS rebinding Host, cross-site Sec-Fetch-Site, oversized body, and invalid UTF-8", async () => {
  assert.equal(isLocalHost("localhost"), true);
  assert.equal(isLocalHost("localhost:5178"), true);
  assert.equal(isLocalHost("127.0.0.1:8080"), true);
  assert.equal(isLocalHost("[::1]:5178"), true);
  assert.equal(isLocalHost("evil.com"), false);
  assert.equal(isLocalHost("evil.com:5178"), false);
  assert.equal(isLocalHost("localhost.evil.com"), false);
  assert.equal(isLocalHost("localhost:99999"), false);
  assert.equal(isLocalHost(undefined), false);

  const dir = mkdtempSync(join(tmpdir(), "calc-srv-"));
  const prevDir = process.env.RESULTS_DIR;
  process.env.RESULTS_DIR = dir;

  async function invoke(url: string, method: string, headers: Record<string, string>, rawBody?: Buffer | string) {
    const req = Readable.from(rawBody !== undefined ? [Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody)] : []) as any;
    req.url = url;
    req.method = method;
    req.headers = headers;
    const outHeaders: Record<string, string> = {};
    let statusCode = 200;
    let bodyText = "";
    const res: any = {
      setHeader(k: string, v: string) { outHeaders[k.toLowerCase()] = String(v); },
      get statusCode() { return statusCode; },
      set statusCode(v: number) { statusCode = v; },
      end(chunk?: string) { if (chunk) bodyText += chunk; },
    };
    await new Promise<void>((resolveDone) => {
      const origEnd = res.end;
      res.end = (chunk?: string) => { origEnd(chunk); resolveDone(); };
      void handle(req, res, () => resolveDone());
    });
    return { statusCode, headers: outHeaders, bodyText };
  }

  try {
    // DNS rebinding Host: evil.com with matching Origin: http://evil.com must be rejected with 403
    const rebind = await invoke("/api/results", "POST", {
      host: "evil.com:5178",
      origin: "http://evil.com:5178",
      "content-type": "application/json",
    }, JSON.stringify({ name: "Attacker", session: { seed: 1, started: 1000, done: false, events: [{ q: "a" }] } }));
    assert.equal(rebind.statusCode, 403);
    assert.equal(rebind.headers["x-content-type-options"], "nosniff");

    // DNS rebinding on GET /api/me also rejected
    const rebindMe = await invoke("/api/me", "GET", { host: "evil.com:5178" });
    assert.equal(rebindMe.statusCode, 403);

    // Sec-Fetch-Site: cross-site rejected on localhost
    const crossSite = await invoke("/api/results", "POST", {
      host: "localhost:4173",
      origin: "http://localhost:4173",
      "sec-fetch-site": "cross-site",
      "content-type": "application/json",
    }, "{}");
    assert.equal(crossSite.statusCode, 403);

    // Invalid UTF-8 rejected with 400
    const badUtf8 = await invoke("/api/results", "POST", {
      host: "127.0.0.1:4173",
      origin: "http://127.0.0.1:4173",
      "content-type": "application/json",
    }, Buffer.from([0x7b, 0xff, 0xfe, 0x7d]));
    assert.equal(badUtf8.statusCode, 400);

    // Oversized body rejected with 400
    const oversized = await invoke("/api/profile", "PUT", {
      host: "localhost:4173",
      origin: "http://localhost:4173",
      "content-type": "application/json",
      "content-length": "999999",
    }, "{}");
    assert.equal(oversized.statusCode, 400);

    // Legitimate localhost write succeeds into temp RESULTS_DIR
    const ok = await invoke("/api/results", "POST", {
      host: "localhost:4173",
      origin: "http://localhost:4173",
      "sec-fetch-site": "same-origin",
      "content-type": "application/json",
    }, JSON.stringify({ name: "CON", session: { seed: 42, started: 1.7e12, done: false, events: [{ q: "a" }] } }));
    assert.equal(ok.statusCode, 204);
    assert.equal(ok.headers["x-content-type-options"], "nosniff");
    const saved = fileName({ name: "CON", session: { seed: 42, started: 1.7e12, done: false, events: [] } });
    assert.ok(existsSync(join(dir, saved)));
  } finally {
    if (prevDir === undefined) delete process.env.RESULTS_DIR;
    else process.env.RESULTS_DIR = prevDir;
    rmSync(dir, { recursive: true, force: true });
  }
});

test("figures.ts trusted() blocks SVG bypasses, prototype keys, nested untrusted f, and circular objects", () => {
  const realSvg = '<svg class="fig" viewBox="0 0 10 10"><path d="M0 0L10 10"/></svg>';
  const own = figuresIn({ v: [{ f: realSvg, o: [realSvg, "x"] }] });

  // Uppercase, leading BOM, leading control char, whitespace
  for (const evil of [
    "<SVG onload=alert(1)>",
    "\uFEFF<svg onload=alert(1)>",
    "\x00 <svg onload=alert(1)>",
    "  \n\t<SvG><script>alert(1)</script></svg>",
  ]) {
    assert.deepEqual(trusted({ o: [evil, realSvg] }, own, "?"), { o: ["?", realSvg] });
  }

  // Non-string f and nested untrusted f
  assert.ok(!("f" in trusted({ f: 123 } as any, own, "?")));
  assert.ok(!("f" in trusted({ f: "<img src=x onerror=alert(1)>" }, own, "?")));
  assert.deepEqual(trusted({ nested: { f: "<img src=x>", ok: 1 } }, own, "?"), { nested: { ok: 1 } });
  assert.deepEqual(trusted({ f: realSvg }, own, "?"), { f: realSvg });

  // Prototype keys stripped
  const polluted = JSON.parse('{"__proto__":{"polluted":true},"constructor":"bad","prototype":"bad","p":"ok"}');
  const cleaned = trusted(polluted, own, "?");
  assert.deepEqual(Object.keys(cleaned), ["p"]);
  assert.equal(({} as any).polluted, undefined);

  // Null-prototype object & circular object do not throw
  const nullProto = Object.assign(Object.create(null), { p: "hi", f: "<svg>bad</svg>" });
  assert.deepEqual(trusted(nullProto, own, "?"), { p: "hi" });
  const circ: any = { p: "loop" };
  circ.self = circ;
  assert.equal(trusted(circ, own, "?").p, "loop");
  assert.equal(figuresIn(circ).size, 0);
});

test("tex.ts trustHtmlData and isSafeSvg block unsafe KaTeX attributes and malicious SVGs", () => {
  assert.equal(trustHtmlData({ command: "\\htmlData", attributes: { "data-tap": "part_1-a" } }), true);
  assert.equal(trustHtmlData({ command: "\\htmlData", attributes: { "data-evil": "x" } }), false);
  assert.equal(trustHtmlData({ command: "\\htmlData", attributes: { "data-tap": "ok", "data-extra": "no" } }), false);
  assert.equal(trustHtmlData({ command: "\\htmlData", attributes: { "data-tap": "bad name!" } }), false);
  assert.equal(trustHtmlData({ command: "\\htmlData", attributes: { "data-tap": "a".repeat(41) } }), false);
  assert.equal(trustHtmlData({ command: "\\href", attributes: { "data-tap": "ok" } }), false);
  assert.equal(trustHtmlData({ command: "\\htmlData" }), false);

  // Runtime integration with KaTeX renderToString
  const allowedHtml = katex.renderToString("\\htmlData{tap=term1}{x^2}", {
    throwOnError: false, strict: false, maxExpand: 1000, maxSize: 10,
    trust: (c) => trustHtmlData(c as any),
  });
  assert.match(allowedHtml, /data-tap="term1"/);

  const blockedHtml = katex.renderToString("\\htmlData{evil=1}{x^2}", {
    throwOnError: false, strict: false, maxExpand: 1000, maxSize: 10,
    trust: (c) => trustHtmlData(c as any),
  });
  assert.ok(!blockedHtml.includes("data-evil"));

  // isSafeSvg
  assert.equal(isSafeSvg('<svg class="fig" viewBox="0 0 10 10"><path d="M0 0"/></svg>'), true);
  assert.equal(isSafeSvg('<svg onload="alert(1)"></svg>'), false);
  assert.equal(isSafeSvg('<svg><script>alert(1)</script></svg>'), false);
  assert.equal(isSafeSvg('<svg><foreignObject><b>x</b></foreignObject></svg>'), false);
  assert.equal(isSafeSvg('<img src=x onerror=alert(1)>'), false);
  assert.equal(isSafeSvg('<svg><a href="javascript:alert(1)">x</a></svg>'), false);
  assert.equal(isSafeSvg('<svg style="position:fixed"></svg>'), false);
  assert.equal(isSafeSvg('<svg><input/></svg>'), false);
  assert.equal(isSafeSvg('<svg><animate attributeName="x"/></svg>'), false);
  assert.equal(isSafeSvg('<svg><use/></svg>'), false);
  assert.equal(isSafeSvg('<svg></svg><img/><svg></svg>'), false);
  assert.equal(isSafeSvg('<svg></svg ><img src=x></svg>'), false);
  assert.equal(isSafeSvg('<svg></svg/x><div>x</div></svg>'), false);
  assert.equal(isSafeSvg('<svgx><img src=x></svg>'), false);
  assert.equal(isSafeSvg('<svg><animateTransform attributeName=transform/></svg>'), false);
  assert.equal(isSafeSvg('<svg><animateMotion/></svg>'), false);
});

test("worker.ts emits HSTS header on HTTPS responses and omits it on HTTP", async () => {
  const httpsRes = await worker.fetch(new Request("https://calc.test/api/me"), site());
  assert.equal(httpsRes.headers.get("strict-transport-security"), "max-age=31536000; includeSubDomains");
  const httpRes = await worker.fetch(new Request("http://calc.test/api/me"), site());
  assert.equal(httpRes.headers.get("strict-transport-security"), null);
});

test("settings.ts calendar() sanitizes CRLF/special chars and rejects non-http(s) URLs", () => {
  const now = new Date("2026-01-05T10:00:00Z");
  const injected = calendar([1, 3], "19:00\r\nX-BAD:1", 25, "https://calc.test/app\r\nBEGIN:VALARM\r\nACTION:PROCEDURE;a,b\\c", now);
  assert.ok(!injected.includes("\r\nX-BAD:"));
  assert.ok(!injected.includes("ACTION:PROCEDURE\r\n"));
  assert.ok(!injected.includes("\r\nBEGIN:VALARM\r\nACTION:PROCEDURE"));
  // Valid URL present with escaped delimiters and safe fallback time (1900)
  assert.match(injected, /DTSTART:\d{8}T190000/);
  assert.match(injected, /URL:https:\/\/calc\.test\/appBEGIN:VALARMACTION:PROCEDURE\\;a\\,b\\\\c\r\n/);

  for (const badUrl of ["javascript:alert(1)", "data:text/html,<script>alert(1)</script>", "file:///etc/passwd", "ftp://evil.test"]) {
    const ics = calendar([1], "08:30", 15, badUrl, now);
    assert.ok(!ics.includes("URL:"), `non-http(s) URL should be omitted: ${badUrl}`);
    assert.ok(!ics.includes(badUrl));
  }
});

test("sw.js refuses cross-origin, API, non-GET caching, opaque responses, and cross-origin messages", async () => {
  const script = readFileSync(new URL("../server/sw.js", import.meta.url), "utf8");
  const root = "https://example.test/", events = new Map<string, Function>(), stores = new Map<string, Map<string, Response>>();
  let fetched: string[] = [];
  const self = {
    registration: { scope: root },
    clients: { claim() {} },
    addEventListener(name: string, fn: Function) { events.set(name, fn); },
    skipWaiting() {},
  };
  const caches = {
    keys: () => [...stores.keys()],
    delete: (k: string) => stores.delete(k),
    open(k: string) {
      if (!stores.has(k)) stores.set(k, new Map());
      const store = stores.get(k)!;
      return {
        keys: () => [...store.keys()].map((url) => ({ url })),
        delete: (r: { url: string }) => store.delete(r.url),
        match: (url: string) => store.get(url)?.clone(),
        put: (url: string, r: Response) => store.set(url, r),
      };
    },
  };
  runInNewContext(script, {
    version: "v1",
    self,
    URL,
    caches,
    shell: { "index.html": "sha256-a" },
    content: { "q/x.json": "sha256-c" },
    fetch(u: string) {
      fetched.push(u);
      return new Response("ok");
    },
  });

  const fireFetch = (method: string, url: string, mode = "cors") => {
    let handled: Promise<any> | undefined;
    events.get("fetch")!({ request: { method, url, mode }, respondWith(p: Promise<any>) { handled = p; } });
    return handled;
  };

  assert.equal(fireFetch("POST", root + "index.html"), undefined);
  assert.equal(fireFetch("GET", "https://evil.example/index.html"), undefined);
  assert.equal(fireFetch("GET", "https://example.test.evil.com/index.html"), undefined);
  assert.equal(fireFetch("GET", root + "api/me"), undefined);
  assert.equal(fireFetch("GET", root + "api"), undefined);
  assert.equal(fireFetch("GET", root + "/api/me"), undefined);
  assert.equal(fireFetch("GET", root + "API/me"), undefined);

  // Cross-origin message ignored
  let waited: Promise<any> | undefined;
  events.get("message")!({ origin: "https://evil.example", data: "warm", waitUntil(p: Promise<any>) { waited = p; } });
  assert.equal(waited, undefined);
  assert.equal(fetched.length, 0);
});

test("auth.ts rejects weak/whitespace AUTH_SECRET and invalid BASE_URL", () => {
  assert.deepEqual(providers(site({ AUTH_SECRET: " ".repeat(40) })), []);
  assert.deepEqual(providers(site({ BASE_URL: "javascript:alert(1)" })), []);
  assert.deepEqual(providers(site({ BASE_URL: "not-a-url" })), []);
  assert.deepEqual(providers(site({ BASE_URL: "https://user:pass@calc.test" })), []);
  assert.deepEqual(providers(site()), ["microsoft", "google"]);
});

test("store.ts safely handles prototype-named local users without prototype pollution", async () => {
  const prevWin = globalThis.window;
  globalThis.window = { setTimeout: () => 1 } as any;
  try {
    await store.login("toString");
    assert.equal(store.user(), "toString");
    assert.equal(typeof store.user(), "string");
    await store.login("constructor");
    assert.equal(store.user(), "constructor");
    assert.equal(typeof store.user(), "string");
  } finally {
    globalThis.window = prevWin;
  }
});
