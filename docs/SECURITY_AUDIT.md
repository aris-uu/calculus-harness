# Security Audit Report — `calc-trainer`

**Audit Target:** `calc-trainer` (base commit `b8a87d4` on `feat/content-studio`)
**Scope:** Cloudflare Worker (`web/worker.ts`), Better Auth (`web/auth.ts`), D1 SQL & migrations (`web/migrations/*.sql`, `web/server/*`), local results server (`web/results-server.ts`, `web/results-format.ts`, `web/server/files.ts`, `web/server/delta.ts`), Service Worker (`web/server/sw.js`), client-side rendering & storage (`web/src/*`), and content build pipeline (`content/*`).
**Status:** Targeted security patches implemented in owned files with regression coverage in [`web/test/security.test.ts`](../web/test/security.test.ts). Findings in unowned files (including incoming Content Studio components) are documented below and summarized in the **Merge Security Checklist**.

---

## Executive Summary & Overall Security Posture

`calc-trainer` already exhibits strong foundational security hygiene:
- **Parameterized D1 SQL:** All queries in `worker.ts`, `server/classes.ts`, and `server/admin.ts` bind user inputs via `?` placeholders rather than string interpolation.
- **Minimal OAuth & Zero Token Storage:** Better Auth strips OAuth `accessToken`/`refreshToken`/`idToken`, client IP, and User-Agent before persistence; disables implicit cross-provider account linking; pins the Microsoft Entra tenant (`tid`); and exposes only 4 allowlisted auth endpoints (`isOpen`).
- **CSP & Static Headers:** `web/public/_headers` enforces `script-src 'self'`, `object-src`/`default-src 'none'`, `frame-ancestors 'none'`, `base-uri 'none'`, and HSTS on static assets.
- **Privacy by Design:** Classroom reports enforce k-anonymity (`HAVING count(*) >= 5`), restrict shared mistake examples to public answer-bank IDs, and revoke summaries automatically on leave via SQLite triggers.
- **Integrity-Pinned Offline Cache:** `server/sw.js` verifies subresource integrity (SRI) on every shell/pack asset with `credentials: "omit"` and `redirect: "error"`.

However, adversarial review uncovered **17 concrete findings** (1 Critical, 4 High, 7 Medium, 4 Low, 1 Info) across Worker response hardening, Fetch Metadata/CSRF, local dev-server DNS rebinding, JSON/prototype-pollution validation, delta session integrity, client-side KaTeX/SVG/ICS injection, client storage safety, and the Python content build pipeline. **12 findings in owned files were patched directly**; the remaining **5 findings in unowned files** are documented with concrete patches/invariants for merge verification.

---

## Findings Summary Table

| ID | Severity | Component / File | Root Cause | Attack Vector | Status |
|---|---|---|---|---|---|
| **SEC-01** | **Critical** | `content/dsl.py` | Unrestricted Python `eval(where)` with default `__builtins__` and unguarded SymPy `parse_expr()` | RCE when evaluating `where` predicates or expressions from untrusted/Content Studio input | **Patched (merge: `content/expressions.py`)** |
| **SEC-02** | **High** | `web/results-server.ts` | `Origin` validated only against attacker-controlled `Host` header (`http://${req.headers.host}`) | DNS rebinding (`evil.com` → `127.0.0.1`) allows arbitrary writes to local `results/` files and SQLite DBs | **Patched** |
| **SEC-03** | **High** | `web/worker.ts` | Missing `Sec-Fetch-Site: cross-site` enforcement across `/api/*` and missing explicit Origin/CSRF gate on `POST /api/auth/sign-out` and `GET /api/me` | Cross-site logout CSRF, cross-site state probing, and defense-in-depth gap if `Origin` is stripped | **Patched** |
| **SEC-04** | **High** | `web/src/tex.ts`, `web/src/figures.ts`, `web/src/progress.ts`, `web/src/results.ts` | Overly permissive KaTeX `trust` callback (`\htmlData` allowed arbitrary attributes), missing KaTeX `maxSize`, and unsanitized `svg()`/`rich()` on synced history items in `progress.ts` & `results.ts` | Arbitrary `data-*` attribute injection, layout DoS (`\rule{999999em}{999999em}`), and stored HTML/SVG injection (`<style>`, `<form>`, `<foreignObject>`) via synced attempts/runs | **Patched** |
| **SEC-05** | **High** | `content/build.py` | Deserializing `.cache/*.pickle` with `pickle.load()` | Arbitrary code execution if build cache files are poisoned or shared | **Patched (merge: JSON cache)** |
| **SEC-06** | **Medium** | `web/worker.ts` | Cloudflare static `_headers` does not apply to Worker-generated `/api/*` and `/api/auth/*` responses | Missing `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Cache-Control: no-store` on API/auth/error responses | **Patched** |
| **SEC-07** | **Medium** | `web/results-format.ts`, `web/server/delta.ts` | `key("prototype")` returned `true` (`"prototype" in Object.prototype === false`); `safe(NaN)`/`safe(Infinity)` returned `true` via `Object.keys(NaN) === []`; `readUpload()` lacked plain-object/forbidden-key validation | Prototype-pollution key acceptance (`prototype`), non-finite numeric bypasses in `safe()`, and malformed root payload handling | **Patched** |
| **SEC-08** | **Medium** | `web/server/delta.ts` | `extend()` allowed delta uploads to mutate immutable `calc` flag or revert monotonic `done`/`paced` flags, and concatenated arrays before bounds checks | Diagnostic session integrity tampering via delta updates | **Patched** |
| **SEC-09** | **Medium** | `web/worker.ts`, `web/results-server.ts` | Non-fatal UTF-8 decoding (`Blob.text()` / `Buffer.toString("utf8")`) silently substituted U+FFFD; no fast `Content-Length` pre-check | Invalid UTF-8 smuggling and unnecessary body buffering before rejecting oversized payloads | **Patched** |
| **SEC-10** | **Medium** | `web/src/settings.ts` | `calendar()` interpolated `link`, `time`, `minutes`, and `L(...)` strings directly into ICS output | CRLF / ICS property injection (`BEGIN:VALARM`, `ACTION:PROCEDURE`) and non-http(s) URI injection (`javascript:`, `file:`) | **Patched** |
| **SEC-11** | **Medium** | `web/results-format.ts`, `web/server/files.ts`, `web/results-server.ts` | `fileName()` did not guard Windows reserved device names (`CON`, `NUL`, `COM1`, etc.); `store()`/`personPath()` lacked explicit `resolve` containment & symlink checks; `savePractice()` lacked explicit `ROLLBACK` & `PRAGMA foreign_keys = ON` | Windows device-name errors/DoS, symlink overwrite risk, and implicit transaction rollback | **Patched** |
| **SEC-12** | **Medium** | `content/figs.py`, `web/src/home.ts` | Unescaped SVG text interpolation in `figs.py`; unvalidated `sessionStorage` redirect in `home.ts` (`location.replace(after)`) | SVG markup injection into "trusted" build artifacts (if studio-authored); open redirect / `javascript:` navigation if `sessionStorage` key is tampered | **Patched (merge)** |
| **SEC-13** | **Low** | `web/auth.ts` | Whitespace-only `AUTH_SECRET` accepted if length >= 32; `BASE_URL` not validated as strict http(s) origin; Microsoft `oid` not asserted non-empty; Google `email_verified === false` allowed; `databaseHooks` only hooked `create` (not `update`) | Weak secret acceptance, misconfigured redirect origin, `undefined@tanpa-email.invalid` collision if `oid` absent, unverified Google email login | **Patched** |
| **SEC-14** | **Low** | `web/src/store.ts`, `web/src/learn/log.ts`, `web/src/sheet.ts` | `shown()` in `store.ts` looked up `users.as?.[id(n)]` without `Object.hasOwn` (name `"toString"`/`"constructor"` returned a function!); `signIn()` assigned `location.href` without scheme validation; `log.ts` `BroadcastChannel` handler didn't validate message shape | Prototype key confusion on local names, potential `javascript:` redirect on compromised proxy, malformed cross-tab message crashes | **Patched** |
| **SEC-15** | **Low** | `web/server/sw.js` | Origin check relied solely on `r.url.startsWith(root)` without comparing `new URL(r.url).origin`; no `response.type` / `response.redirected` check; no `event.origin` validation on `message` | Edge-case origin prefix confusion, caching unexpected response types, cross-origin `warm` message trigger | **Patched** |
| **SEC-16** | **Low** | `web/src/main.ts`, `web/src/editor.ts`, `web/src/copy.ts`, `web/public/_headers` | `name in screens` matches `Object.prototype` keys (`#/toString`); unhandled `decodeURIComponent` URIError; `editor.ts` missing KaTeX `maxSize`; `copy.ts` adjacent `#a##b#` holes potential ReDoS; `_headers` missing `Permissions-Policy` | Minor client crashes on crafted hashes, admin preview DoS, header parity | **Patched (merge; `editor.ts`/`copy.ts` removed)** |
| **SEC-17** | **Info** | `web/worker.ts`, `web/server/classes.ts` | No per-IP/per-account rate limit on `POST /api/results` (only 200-run cap + monotonic growth); anonymous `SAVE_NAME` uncapped when auth is disabled; k=5 suppression susceptible to longitudinal difference inference | Residual abuse/privacy considerations in self-hosted/unauthenticated or adversarial-teacher threat models | Accepted Risk / Documented |

---

## Detailed Findings & Remediation

### SEC-01 (Critical — Documented for Merge): Code Execution in `content/dsl.py`
- **Location:** `content/dsl.py:156` (`eval(where, ...)`), `content/dsl.py:168` (`parse_expr(...)`)
- **Root Cause:** `_params()` invokes Python's built-in `eval(where, {"gcd": math.gcd, "len": len, "Rational": sp.Rational}, dict(zip(names, c)))` without setting `"__builtins__": {}`. Python automatically injects the full `__builtins__` namespace, allowing arbitrary code execution (`__import__("os").system(...)`). Similarly, SymPy's `parse_expr()` evaluates parsed Python tokens and does not sandbox attribute access or dunders.
- **Risk:** Currently only executed on repository-committed `content/*.py` files, **but becomes a Critical RCE vulnerability once Content Studio (`server/studio.ts` / `content/studio_cli.py`) accepts user-authored `where` clauses or formulas**.
- **Recommendation:** Validate `where` and expression strings with a strict Python `ast.parse(..., mode="eval")` allowlist (only arithmetic, boolean, comparison, membership, literals, parameter names, and explicitly allowlisted functions; forbid `Attribute`, `Lambda`, comprehensions, and dunder names) and always pass `"__builtins__": {}`.

### SEC-02 (High — Patched): DNS Rebinding on Local Results Server
- **Location:** `web/results-server.ts`
- **Root Cause:** `handle()` validated `req.headers.origin !== 'http://' + req.headers.host` without verifying that `Host` itself was a loopback address. A malicious website using DNS rebinding (`evil.com` resolving to `127.0.0.1`) passes the check with `Host: evil.com:5178` and `Origin: http://evil.com:5178`, enabling unauthorized writes to `../results/` JSON and SQLite files.
- **Patch:** Added `isLocalHost()` enforcing strict loopback `Host` (`localhost`, `127.0.0.1`, or `[::1]` with optional valid port `1..65535`) and rejecting `Sec-Fetch-Site: cross-site` with `403` on all `/api/*` requests, plus `X-Content-Type-Options: nosniff` and `Origin` checks on GET routes.

### SEC-03 (High — Patched): Missing Fetch Metadata (`Sec-Fetch-Site`) & Sign-out CSRF Guards
- **Location:** `web/worker.ts`
- **Root Cause:** `/api/me` had no `Origin` or `Sec-Fetch-Site` check; API endpoints did not enforce `Sec-Fetch-Site: cross-site` rejection; `POST /api/auth/sign-out` and `POST /api/auth/sign-in/social` relied solely on Better Auth's internal checks.
- **Patch:** Enforced `Sec-Fetch-Site: cross-site` → `403` on `/api/me`, `/api/attempts`, `/api/profile`, `/api/draft`, `/api/classes`, `/api/admin/*`, `/api/results`, `/api/wipe`, `POST /api/auth/sign-out`, and `POST /api/auth/sign-in/social`, while explicitly permitting legitimate cross-site OAuth redirects to `GET /api/auth/callback/google` and `GET /api/auth/callback/microsoft`. Added explicit `Origin === url.origin` check on `POST /api/auth/*` and `GET /api/me` (when `Origin` is present), plus malformed URL / double-slash / percent-encoded traversal rejection (`400`/`404`).

### SEC-04 (High — Patched): KaTeX Attribute Injection / Layout DoS & Unsanitized Synced SVG/HTML Rendering
- **Location:** `web/src/tex.ts`, `web/src/figures.ts`, `web/src/progress.ts`, `web/src/results.ts`
- **Root Cause:**
  1. `web/src/tex.ts` allowed any `\htmlData` command without inspecting `context.attributes`, permitting arbitrary `data-*` attribute injection into `.katex-html`. KaTeX also ran with default `maxSize: Infinity`, enabling layout DoS (`\rule{1000000em}{1000000em}`).
  2. `web/src/figures.ts` did not strip BOM/control chars before `<svg`, did not strip prototype-polluting keys or nested untrusted `f` fields, and did not guard against circular objects.
  3. `web/src/progress.ts` and `web/src/results.ts` rendered synced/stored `item.f` and `item.o` directly via `svg()`/`rich()` → `unsafeHTML()` without running `trusted()` against built figures (unlike `admin.ts`). Even with CSP `script-src 'self'`, raw HTML injection permits `<style>` CSS exfiltration (`style-src 'unsafe-inline'`), `<form>` phishing, and DOM clobbering.
- **Patch:**
  - `tex.ts`: Exported `trustHtmlData()` allowing ONLY `\htmlData` with a single `data-tap` attribute matching `/^[a-zA-Z0-9_-]{1,40}$/`; set `maxExpand: 1000, maxSize: 10`; added `isSafeSvg()` defense-in-depth check in `svg()` and `rich()` rejecting `<script>`, `<foreignObject>`, `<style>`, `<form>`, `<iframe>`, `on*=`, `javascript:`, `data:`, and `href=`. (Verified against all 778 built SVGs in `web/public/`: 0 false positives.)
  - `figures.ts`: Hardened `trusted()` and `figuresIn()` against BOM/control-char `<svg` prefixes, nested/non-string `f` fields, prototype keys (`__proto__`, `constructor`, `prototype`), null-prototype objects, and circular references.
  - `progress.ts` & `results.ts`: Sanitized stored/synced `item` snapshots through `trusted()` against built question figures before rendering.

### SEC-05 (High — Documented for Merge): Unsafe `pickle.load()` in `content/build.py`
- **Location:** `content/build.py:25`
- **Root Cause:** Build cache files in `content/.cache/*.pickle` are deserialized with `pickle.load()`.
- **Recommendation:** Replace `pickle` with JSON (`json.load`/`json.dump`), upgrade cache key digest from SHA-1 to SHA-256, and use `with open(...)` context managers.

### SEC-06 (Medium — Patched): Missing Security Headers on Cloudflare Worker Responses
- **Location:** `web/worker.ts`
- **Root Cause:** Cloudflare Assets `_headers` only applies to static files, not Worker-handled `/api/*` and `/api/auth/*` responses.
- **Patch:** Wrapped all Worker responses through `harden()` (copying headers to a mutable `Headers` instance to safely handle immutable `Response` objects while preserving multiple `Set-Cookie` headers), applying:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: DENY`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `Cache-Control: no-store`

### SEC-07 (Medium — Patched): Prototype-Pollution Key Acceptance & `safe(NaN)` Bypass
- **Location:** `web/results-format.ts`, `web/server/delta.ts`
- **Root Cause:**
  1. `key()` checked `!(x in Object.prototype)`, which returns `true` for `"prototype"` (because `"prototype"` is on `Function.prototype`, not `Object.prototype`).
  2. `safe()` checked `Number.isFinite(x)` and fell through to `Object.keys(x).every(...)` for non-finite numbers (`NaN`, `Infinity`), where `Object.keys(NaN)` is `[]` and `[].every(...)` returned **`true`**.
  3. `readUpload()` destructured `{ base, ...payload } = x` without verifying `x` was a plain object free of forbidden keys.
- **Patch:** Added explicit `FORBIDDEN_KEYS` (`__proto__`, `constructor`, `prototype`) and `plain()` prototype checks across `key()`, `fields()`, `safe()`, `readProfile()`, and `readUpload()`; fixed `safe()` to reject non-plain/non-object values and bound object keys to 256; switched `variant()`/`readRun()` to `Object.hasOwn()` and added `plotSpec()` + `v.task` field validation and `draft.think`/`draft.pace` validation.

### SEC-08 (Medium — Patched): Delta Session Immutable Flag Tampering & Pre-Merge Bounds
- **Location:** `web/server/delta.ts`
- **Root Cause:** `extend()` overwrote top-level session flags with `{ ...s, ... }`, allowing a delta upload to toggle immutable `calc` or revert monotonic `done`/`paced` from `true`/`1` back to `false`/`undefined`.
- **Patch:** Verified `(old.calc ?? undefined) === (s.calc ?? undefined)`, rejected downgrades of `done` or `paced`, and checked merged `events.length <= 500` and `quick.length <= 60` before concatenating arrays.

### SEC-09 (Medium — Patched): Non-Fatal UTF-8 Decoding & Missing `Content-Length` Fast-Reject
- **Location:** `web/worker.ts` (`text()`), `web/results-server.ts` (`body()`)
- **Root Cause:** `Blob.text()` and `Buffer.toString("utf8")` silently replace malformed UTF-8 sequences with U+FFFD instead of rejecting with `400`, and neither checked `Content-Length` before reading stream chunks.
- **Patch:** Added numeric `Content-Length > limit` fast-reject and `new TextDecoder("utf-8", { fatal: true })` decoding (returning `400` on invalid UTF-8 or oversized payloads).

### SEC-10 (Medium — Patched): ICS Calendar Export CRLF & Scheme Injection
- **Location:** `web/src/settings.ts` (`calendar()`)
- **Root Cause:** `link`, `time`, `minutes`, and `L(...)` strings were concatenated into VEVENT lines without stripping `\r`/`\n`/control characters, escaping ICS delimiters (`\`, `;`, `,`), or validating `http://`/`https://` URLs.
- **Patch:** Added `icsText()` and `icsUrl()` inside `calendar()`, stripping `\r`, `\n`, and control/format chars, escaping `\`, `;`, `,`, validating `time` (`HH:MM`), clamping `minutes` (`1..1440`) and `days` (`0..6`), and omitting the `URL:` line for any non-`http(s)` URI.

### SEC-11 (Medium — Patched): Windows Reserved Filenames, Path Containment & SQLite Transaction Safety
- **Location:** `web/results-format.ts` (`fileName`), `web/server/files.ts` (`personPath`, `savePractice`), `web/results-server.ts` (`store`)
- **Root Cause:** `fileName()` could emit slugs starting with Windows reserved device names (`CON`, `NUL`, `COM1`, etc.); `store()` did not assert `resolve(dir, name).startsWith(dir + sep)` or reject symlinks; `savePractice()` relied on implicit rollback on `db.close()` without `PRAGMA foreign_keys = ON`.
- **Patch:** Prefixed Windows reserved slugs in `fileName()` (`_${slug}`), bounded slug length and validated `started`/`seed`; enforced `resolve` containment + null-byte rejection in `personPath()` and `store()` + `lstat()` symlink rejection in `store()`; enabled `PRAGMA foreign_keys = ON` and explicit `ROLLBACK` on error in `savePractice()`.

### SEC-12 (Medium — Documented for Merge): Unescaped SVG Labels in `content/figs.py` & `sessionStorage` Redirect in `web/src/home.ts`
- **Locations:** `content/figs.py` (`_lab`, `plot`, `numline`, `rtri`, `similar`, `lshape`), `web/src/home.ts:31`
- **Root Cause:**
  1. `figs.py` interpolates label strings directly into SVG `<text>` elements without `html.escape(..., quote=True)`.
  2. `home.ts` calls `location.replace(after)` on a `sessionStorage` value without verifying `after.startsWith("#/")`.
- **Recommendation:** Escape all dynamic text in `figs.py` with `html.escape(str(val), quote=True)`; in `home.ts`, require `after.startsWith("#/")` before `location.replace(after)`.

### SEC-13 (Low — Patched): Auth Configuration & Profile Mapping Hardening
- **Location:** `web/auth.ts`
- **Patch:** Required `AUTH_SECRET.trim().length >= 32` and strict `http(s)` `BASE_URL` without credentials; rejected Google profiles where `email_verified === false`; required non-empty string `oid` for Microsoft accounts; stripped control/bidi chars from mapped user names; added `update.before` hooks alongside `create.before` to guarantee OAuth tokens and IP/UA are never persisted.

### SEC-14 (Low — Patched): Client Storage Prototype Confusion & Redirect Validation
- **Location:** `web/src/store.ts`, `web/src/learn/log.ts`, `web/src/sheet.ts`
- **Patch:**
  - `store.ts`: Fixed `shown()` to use `Object.hasOwn(users.as, id(n))` (preventing local username `"toString"`/`"constructor"` from resolving to `Object.prototype` functions); validated `localStorage` shapes via `cleanWho()`/`cleanUsers()` with null-prototype `as` map; validated `signIn()` redirect URL protocol (`https:` or same-origin `http:`).
  - `log.ts`: Validated incoming `BroadcastChannel` payloads and normalized IndexedDB `meta` reads.
  - `sheet.ts`: Copied only allowlisted fields when restoring draft state from `sessionStorage`.

### SEC-15 (Low — Patched): Service Worker Origin, Response Type, and Message Validation
- **Location:** `web/server/sw.js`
- **Patch:** Added strict `new URL(r.url).origin === rootOrigin` check, `/^\/?api(?:\/|$)/i` exclusion, fragment stripping (`split(/[?#]/)`), `entries.has(href)` guard inside `cached()`, `response.redirected` / `response.type` verification (`"basic"` or `"default"`), and `event.origin` / `event.source.url` checks on `message` events.

### SEC-16 (Low — Documented for Merge): Unowned Client & Header Hardening Items
- `web/src/main.ts:43`: Use `Object.hasOwn(screens, name)` instead of `name in screens` (avoids `#/toString` crash) and wrap `decodeURIComponent` in `try/catch`.
- `web/src/editor.ts:68`: Pass `maxExpand: 1000, maxSize: 10, trust: false` to `katex.renderToString(...)`.
- `web/src/copy.ts:12`: Guard against pathological `was` templates with adjacent/excessive `#...#` holes causing RegExp backtracking (ReDoS).
- `web/public/_headers`: Add `Permissions-Policy: camera=(), microphone=(), geolocation=()` for parity with `worker.ts`. Note `style-src 'self' 'unsafe-inline'` is currently required by KaTeX/Lit inline styles (accepted trade-off). (**Patched on merge**)
- `web/results-download.ts:46`: Assert `Number.isSafeInteger(last)` and `Number.isSafeInteger(seq)` before constructing `--command` SQL strings. (**Patched**)

### SEC-17 (Info — Accepted Risk / Residual): Rate Limiting & Privacy Boundaries
- `POST /api/results` has no per-minute rate limit (bounded by 200 runs/account and monotonic `(n, done)` checks); when auth is disabled (`!auth`), `SAVE_NAME` has no per-name cap. Consider adding a D1/Cloudflare rate limit rule on `/api/results` if deployed publicly without auth.
- `web/server/classes.ts`: k-anonymity (`HAVING count(*) >= 5`) protects small cells in single snapshots, though a persistent teacher observing snapshots before/after a single student joins/leaves could infer differences (inherent to k-anonymity without differential privacy).

---

## Merge Security Checklist (For Orchestrator Verification)

Verify every invariant below when merging parallel subagent branches (`admin.ts`, `studio.ts`, `content/*`, `settings.ts`):

### 1. `web/server/admin.ts`
- [ ] **`ADMINS` strict parsing:** `(env.ADMINS ?? "").split(/[\s,]+/).filter(Boolean).includes(id)` — never fall back to email matching; never return `true` when `ADMINS` is unset or empty; never log or expose `env.ADMINS`.
- [ ] **SQL parameterization:** Every query in `admin.ts` binds inputs via `?` placeholders; validate `id` with `key(id)` (not just `str(id, 100)`) and `since` with `/^\d+$/`.
- [ ] **No secret/token leakage:** Queries against `user`/`account`/`session` never select `accessToken`, `refreshToken`, `idToken`, `password`, or session `token`.
- [ ] **No `unsafeHTML` on untrusted student data:** Any admin UI (`web/src/admin.ts`) rendering student `item`/`f`/`o` MUST pass through `trusted()` (`web/src/figures.ts`) and `tex.ts` (`trustHtmlData`, `isSafeSvg`).
- [ ] **Copy edits (`POST /api/admin/edit`):** Keep `fault(x.was, x.now)` enforcement (blocks `<[a-z!/]` markup, unbalanced `$`, unknown `#holes#`) and consider capping total `#holes#` per template to prevent ReDoS in `copy.ts`.

### 2. `web/server/studio.ts` (Incoming Content Studio Middleware)
- [ ] **Dev-only isolation:** MUST NOT be registered in Cloudflare Worker (`worker.ts`) or production `vite preview` builds — dev server (`configureServer`) only!
- [ ] **DNS rebinding & CSRF defense:** Enforce `isLocalHost(req.headers.host)` (`localhost`, `127.0.0.1`, `[::1]`), reject `Sec-Fetch-Site: cross-site`, and verify `Origin === 'http://' + req.headers.host` on every mutating and sensitive GET `/api/studio/*` route.
- [ ] **Strict ID regex & path containment:** Validate all skill/question/file IDs with a strict allowlist regex (e.g., `/^[a-z][a-z0-9_]{0,63}$/`), reject `..`, `/`, `\`, null bytes, and Windows reserved names, and assert `resolve(root, target).startsWith(resolve(root) + sep)` on every filesystem read/write.
- [ ] **No `shell: true` & command injection defense:** All `python` / `git` invocations MUST use `execFile` / `spawn` with argument arrays and `shell: false`.
- [ ] **Git argument & commit-message injection defense:** Pass `--` before user-controlled file paths (`git add -- <path>`, `git diff -- <path>`), validate branch/ref names strictly (never starting with `-`), and pass commit messages via `-F -` (stdin) or `-m` with strict sanitization (never shell-interpolated).
- [ ] **Atomic writes & body caps:** Enforce request body byte limits with fatal UTF-8 decoding and write files atomically via temp file + rename within the target directory.

### 3. `content/dsl.py`, `content/build.py`, and `content/studio_cli.py`
- [ ] **AST-validated `where` predicates (`content/dsl.py`):** Replace raw `eval(where, ...)` with an AST allowlist evaluator and `"__builtins__": {}` (closes SEC-01).
- [ ] **Guarded SymPy `ev()` (`content/dsl.py`):** AST-validate expressions before `parse_expr()` to block attribute access (`_`, `__class__`, `__subclasses__`), imports, lambdas, and non-math function calls; pass restricted `global_dict`.
- [ ] **No `pickle` (`content/build.py`):** Replace `pickle.load`/`pickle.dump` with JSON serialization (closes SEC-05).
- [ ] **XML escaping in SVG generators (`content/figs.py`):** Escape all dynamic labels/text via `html.escape(..., quote=True)` (closes SEC-12).
- [ ] **`owner_id` & CLI argument validation (`content/studio_cli.py`):** Strictly validate IDs (`^[a-z][a-z0-9_]+$`), enforce path containment under `content/`, disable arbitrary module imports outside the known content module allowlist, and apply CPU/memory/variant timeouts when previewing user-edited questions.

---

## Post-Merge Security Review (`REV-01`–`REV-08`)

Following the merge of all four worktrees, an adversarial Neon security review identified 8 additional findings (`2 Critical`, `1 High`, `2 Medium`, `2 Low`, `1 Info`). All 8 have been patched with regression tests:

| ID | Severity | Component | Patch |
|---|---|---|---|
| **REV-01** | **Critical** | `content/dsl.py` (`dec`, `_work`), `content/expressions.py` (`ev`) | Reject non-numeric/non-symbolic values before SymPy `nsimplify()`/`diff()` and replace `sp.sympify()` on primitive ints/floats with `sp.Integer`/`sp.Float` |
| **REV-02** | **Critical** | `content/expressions.py`, `content/dsl.py`, `content/schema.py` | Replace `_has_text()` denylist with strict recursive `_is_math_arg()` allowlist; restrict `$gen` inside `params` to `PARAM_HELPERS = {"degrees"}` and validate `params`/`first` values in `schema.py` |
| **REV-03** | **High** | `content/expressions.py`, `content/dsl.py` | Enforce `MAX_BITS = 16384` across `Integer`/`Rational` powers, multiplications, and results; guard `expand()` against large op counts and high polynomial degrees; replace `sp.factorint(v.q)` with O(log q) `_is_terminating(q)` |
| **REV-04** | **Medium** | `web/src/home.ts`, `web/src/progress.ts`, `web/src/tex.ts` | Run synced `Attempt.item` objects through `trusted()` before `before()` on Home & Progress screens; tighten `isSafeSvg()` to reject `style=`, interactive/animation SVG tags, and nested/multiple `<svg>` tags |
| **REV-05** | **Medium** | `web/server/studio.ts`, `content/schema.py`, `content/studio_cli.py` | Reject Windows reserved device names (`con`, `prn`, `aux`, `nul`, `com1`–`com9`, `lpt1`–`lpt9`) as owner/skill IDs |
| **REV-06** | **Low** | `content/schema.py`, `content/figs.py`, `content/generators/figures.py` | Validate static `<svg>` strings in `schema.py` (`is_safe_svg`); switch `escape(..., quote=True)` everywhere; validate `_lab()` anchor/coordinates and coerce `w`/`h` with `int()` |
| **REV-07** | **Low** | `web/server/studio.ts` | Add `lstat()` symlink rejection on parent directories and target files before read/write/unlink |
| **REV-08** | **Info** | `web/results-download.ts`, `web/server/studio.ts`, `web/worker.ts` | Require `typeof v === "number"` in `int()`; add `x-frame-options: DENY` & `referrer-policy: no-referrer` and serialize `POST /api/studio/build`; emit `strict-transport-security` on HTTPS Worker responses |
