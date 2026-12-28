# calc-trainer

Finds where a student's gaps start, from arithmetic to integrals and their uses.
A short adaptive probe, then a results screen. No live LLM: everything is a static site. Progress lives in the browser, and a copy of each run is saved on the computer that serves the app.

## Run

```
cd web
npm install
npm run dev        # http://localhost:5178, add -- --host 0.0.0.0 to open it on a phone
npm run build      # static site in web/dist
npm test           # answer checker and every baked question
```

Screens: `#/` start and probe, `#/keterampilan` automaticity skills & fluency grids (`#/dasar` alias), `#/kelola` admin page (Cloudflare only), `#/hasil` results, `#/graf` skill graph with every question and its key.

## Names

On this PC, and on Cloudflare until sign-in is set up, people give a name only. There is no password: it keeps progress apart on a shared device and protects nothing. Progress is stored on that device, so signing in with the same name on another device starts empty.

## Collected results

`npm run dev` and `npm run preview` on this PC save every run to `results/<name>_<start, UTC>_<seed>.json`, after each answer. Runs made offline are sent on the next answer or visit. Each answer is stored with its question and the time it took. The files hold people's names and answers: keep them private. Nobody can read them through the app, but anyone on the network can send one (`web/results-server.ts`). Hosted as a plain static site, nothing is collected; the download icon on the results screen still works.

## Host it on Cloudflare

Free, and it collects results too: `web/worker.ts` stores each run in a D1 database. From `web/`:

```
npx wrangler login     # once; opens the browser, needs a free Cloudflare account
npm run deploy         # builds and uploads; the first time it also creates the database and asks for a workers.dev name
npm run results        # copies all runs into ../results
```

- `npm run deploy` again after every change. The first deploy writes the database id into `wrangler.jsonc`: keep it.
- Results can be read on the admin page (below), or with `npm run results` and your Cloudflare login.
- Until sign-in is set up, anyone with the address can use the app and send runs. If the free daily limit is reached, runs stay on the phone and are sent later.
- `npm run cloud` runs the same thing on this PC, with a local database (`npm run results -- --local`).
- To delete collected results from Cloudflare: `npx wrangler d1 execute DB --remote --command "DELETE FROM runs"` (names only) or `"DELETE FROM user"` (accounts, with their runs and sessions).

## Sign-in with ITB (Microsoft) or Google

`web/auth.ts`, with [Better Auth](https://better-auth.com). Each button appears once its two secrets and `AUTH_SECRET` are set. From then on the app needs a sign-in, and progress follows the account to other devices. Deploy first, then:

**Google**: [console.cloud.google.com](https://console.cloud.google.com/auth/overview)

1. Create a project, then set up Google Auth Platform: app name, your email, audience *External*.
2. *Clients* > *Create client* > *Web application*. Authorised redirect URI: `https://calc-trainer.arisuuarisuu.workers.dev/api/auth/callback/google`
3. *Audience* > *Publish app*.

**Microsoft**: [entra.microsoft.com](https://entra.microsoft.com), signed in with your ITB account

1. *Entra ID* > *App registrations* > *New registration*. Account type: *Single tenant only*. Redirect URI, type *Web*: `https://calc-trainer.arisuuarisuu.workers.dev/api/auth/callback/microsoft`
2. The client ID is *Application (client) ID* on the overview page.
3. *Certificates & secrets* > *New client secret*. Copy its *Value*, not its ID. It expires after 24 months at most; sign-in with ITB stops then, until you set a new one.

If ITB does not let you register an app, register it in a Microsoft directory of your own (signing up for Azure creates one) with account type *Multiple Entra ID tenants*. Nothing else changes: `MICROSOFT_TENANT` stays ITB's, so still only ITB accounts get in. If students are then told that an administrator must approve, only ITB's IT department (DTI) can do that. Google works without any of this.

**Secrets**, from `web/`. Each command asks for the value; never put them in a file that is committed.

```
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put MICROSOFT_CLIENT_ID
npx wrangler secret put MICROSOFT_CLIENT_SECRET
npx wrangler secret put AUTH_SECRET             # 32 or more random characters; changing it signs everyone out
```

- Only ITB's own Microsoft accounts get in (`MICROSOFT_TENANT` in `wrangler.jsonc`). Any Google account does.
- Google and ITB accounts are never merged, even with the same email: that would let one take over the other.
- Stored: name, email, the provider's account number, runs. Not stored: passwords (the app never sees them), Google's and Microsoft's tokens, photos, IP addresses.
- Another address for the site: change `BASE_URL` in `wrangler.jsonc` and both redirect URIs.

## Admin page

`#/kelola`, also under Setelan for those who may open it: student progress, performance analytics, classroom management, individual attempt history, and D1 database monitoring. Needs sign-in. It opens only for the accounts listed in the secret `ADMINS`, by account id (not email); everyone else gets "not found" from the server.

```
npx wrangler d1 execute DB --remote --command "SELECT id, name FROM user"     # find your id
npx wrangler secret put ADMINS                                               # one id, or several with commas
```

Deleting your account and signing in again gives a new id.

To try it on this PC with made-up students: `node dev/seed-admin.mjs <empty folder>` and the commands it prints, then `node dev/play-admin.mjs`.

## Content & local Content Studio

All curriculum, lessons, and question templates live in version-controlled source JSON under `content/`:
- `content/curriculum.json` (`version: 2`) — strands, topics (`gates`), unified `nodes[]` where every node has `kind: "concept" | "skill"` (with `auto: { secs, qs?, group?, grid?, probe? }` on `skill` nodes replacing the legacy `basics[]` array), combos, exams, and quizzes
- `content/lessons/<skill_id>.json` — lessons for concepts and skills
- `content/questions/<owner_id>.json` — question templates (all 9 kinds)
- `content/generators/` — Python SVG figure and math helper generators
- `content/schema.py` & `content/studio_cli.py` — validation, preview, single-skill rebuild, and generator catalog CLI

Atomic fluency facts (e.g. fact grids) use `kind: "skill"` with `auto.group` (parent family), `auto.grid: [row, col]` (matrix placement on `#/keterampilan`), and `auto.probe: false` so they are excluded from the MCMC diagnostic probe while retaining full automaticity tracking.

In local development (`npm run dev`), open `#/studio` (or the link in Setelan) to browse and filter nodes (`Semua` / `Konsep` / `Keterampilan` / `Fakta atomik` / `Tanpa pelajaran`), edit Concept/Skill metadata and `auto` configuration, lessons, question templates, steps, hints, and run validation, Git commits (scoped to `content/`), and builds. Content Studio is dev-only and is never bundled into production builds or the Cloudflare Worker.

```
python content/build.py                     # writes web/public/graph.json, l/*.json, and q/*.json
python content/build.py --sample out.txt    # also one version of every template, to proofread
python content/studio_cli.py validate       # full schema and curriculum graph validation
```

Unchanged content is cached as JSON under `content/.cache` (no `pickle`). After changing content, run `npm test`.

- `q(...)`: typed answer, with known wrong answers mapped to the skill they reveal.
- `mc(...)`: choice, right option first.
- `combo(...)`: a question that needs several skills at once.
- Numbers are drawn at random within constraints (`where`), so one template gives many questions. Up to 40 versions of each are baked; raise `VARIANTS` for more.
- The MCMC diagnostic probe covers all probe-eligible nodes (`auto.probe !== false`), excluding atomic fact-grid skills so diagnostics stay fast.

## How the probe works

`web/src/engine.ts`. Bayesian: 500 guesses at the whole student (an ability, plus mastered or not for every skill), updated after each answer. The next question is the one expected to tell the most. It stops after 15 to 25 questions. It covers calculus as well as the foundations: someone without limits is hardly asked about derivatives, someone who has them is taken on to integrals. Runs saved before 2026-12-27 have no `calc` and keep to the foundations until they are continued.

A right answer that took more than twice the student's own usual time counts less, down to 40% at six times (`trust` in `engine.ts`). It never counts against a skill. Time with the app in the background is left out.

`web/src/math.ts` reads the typed LaTeX, compares it with the key at many points, and checks the form (simplified, factored...). A right but unfinished answer gets a nudge and does not count as an attempt.

```
node sim/check.ts              # sampler against exact enumeration
node sim/report.ts 3 16 20     # simulated students: 3 processes, 16 each, 20 questions
```

`SIM_WORLD=shaky` gives students half-learnt skills that show as slow answers; `SIM_TIME=0` hides the time from the engine.

## Known limits

- The answer-time rule is a guess. With 60 simulated students per setting it made no clear difference, good or bad, even when slowness did mean half-learnt.
- All accuracy figures come from simulated students. Slip and guess rates and the time per question type are assumptions until real students use it.
- When it stops, 7 to 8 in 10 of the suggested starting points are real gaps in simulation (24 students per level, 2026-12-27), and fewer than half are also the right place to start (all prerequisites known). For students who already know nearly all of the course it is about 5 in 10. Treat them as a suggestion to confirm by practice, not a verdict.
- Compound questions did not make the probe shorter in simulation. See `COST.multi` in `engine.ts`.
- Anyone can open the answer keys in the skill graph (`#/graf`).
- There is no practice or teaching yet, only the probe.
- MathLive is pinned: `mathinput.ts` reads its private caret model. Re-run the checks in `web/dev/mathinput.html` before upgrading.
