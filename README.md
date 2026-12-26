# calc-trainer

Finds where a student's gaps start, from arithmetic to precalculus, for the course MA1101 (Kalkulus I).
A short adaptive probe, then a results screen. No live LLM: everything is a static site. Progress lives in the browser, and a copy of each run is saved on the computer that serves the app.

## Run

```
cd web
npm install
npm run dev        # http://localhost:5178, add -- --host 0.0.0.0 to open it on a phone
npm run build      # static site in web/dist
npm test           # answer checker and every baked question
```

Screens: `#/` start and probe, `#/hasil` results, `#/graf` skill graph with every question and its key.

## Names

People sign in with a name only. There is no password: it keeps progress apart on a shared device and protects nothing. Progress is stored on that device, so signing in with the same name on another device starts empty.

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
- Results cannot be read over the web. `npm run results` reads them with your Cloudflare login.
- Anyone with the address can use the app and send runs. If the free daily limit is reached, runs stay on the phone and are sent later.
- `npm run cloud` runs the same thing on this PC, with a local database (`npm run results -- --local`).
- To delete collected results from Cloudflare: `npx wrangler d1 execute DB --remote --command "DELETE FROM runs"`.

## Content

`content/*.py` holds the graph and the question templates; `dsl.py` explains the language.

```
python content/build.py                     # writes web/public/graph.json and web/public/q/*.json
python content/build.py --sample out.txt    # also one version of every template, to proofread
```

Files that did not change are taken from `content/.cache`. After changing content, run `npm test`.

- `q(...)`: typed answer, with known wrong answers mapped to the skill they reveal.
- `mc(...)`: choice, right option first.
- `combo(...)`: a question that needs several skills at once.
- Numbers are drawn at random within constraints (`where`), so one template gives many questions. Up to 40 versions of each are baked; raise `VARIANTS` for more.
- `gates.py`: MA1101 topics and the skills they need. They are not probed. They decide which skills count as needed ("core").

## How the probe works

`web/src/engine.ts`. Bayesian: 500 guesses at the whole student (an ability, plus mastered or not for every core skill), updated after each answer. The next question is the one expected to tell the most. It stops after 12 to 20 questions.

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
- After about 16 questions, roughly 8 in 10 of the suggested starting points are real gaps in simulation (48 students, 2026-12-26), and fewer than half are also the right place to start (all prerequisites known). Treat them as a suggestion to confirm by practice, not a verdict.
- Compound questions did not make the probe shorter in simulation. See `COST.multi` in `engine.ts`.
- Anyone can open the answer keys in the skill graph (`#/graf`).
- There is no practice or teaching yet, only the probe.
- MathLive is pinned: `mathinput.ts` reads its private caret model. Re-run the checks in `web/dev/mathinput.html` before upgrading.
