# How the app is put together

Static, phone-first web app (Vite, TypeScript, Lit templates without components, Material 3 web components, MathLive, KaTeX). No live AI. Content comes ready-made from `content/` (see CONTENT.md). Read `D:/projects/learning/calc-course-plan.md` §2–§8 and §10 for the reasons; where this file differs, this file wins.

## What it feels like

One line: **open it, see today's plan, press one button, learn one thing properly, stop.**

### First visit
1. Name or sign-in, then the **first test**, which everyone does (decided 2026-12-27). Before it starts, one screen says how long it takes and how many questions to expect (`src/length.ts`, from the engine's limits) and that it can be stopped and continued. Until it is done, every screen leads there, except settings and those that work without a name (shared problems, class, print). Someone who already practised without it is not locked out. Styles: the style sheets of visited screens stay loaded, so every rule in a screen's file starts with that screen's own class (`.prog .in`, not `.in`); shared ones go in `parts.css`. `node dev/leaks.mjs <dev server>` finds leaks. Interface copy (decided 2026-12-27): no subtitles unless a screen is unclear without one; put a status at the end of the row; plain words a student would use, the same word for the same thing ("sudah bisa", "belum bisa", "perlu diulang", "yang salah").
2. After the probe: the result as *where you start* (a few skills, by name), then straight into today's plan.

### Dashboard (Beranda)
From top to bottom, on a phone one screen without scrolling for the first three:
1. **Target**: next quiz or exam, days left, "Siap 7 dari 12" as a count of demonstrated skills, never a predicted grade. Only there when a quiz has been chosen; otherwise "Hari ini" is the heading of the page.
2. **Hari ini**: 2 to 4 tasks (`Task`) with kind, skill names, minutes and done state, the warm-up right before the lesson it is for, and one large button, "Mulai" / "Lanjutkan", which runs them in order, with the reviews in between. Any task can be tapped by itself. When all are done, a calm finished state with "Lanjut lagi" for more, and tomorrow's plan under "Besok".
3. **Minggu ini**: the week as 7 dots and "2 dari 3 sesi". No streaks, no loss.
4. **Baru dikuasai**, and one "dulu dan sekarang" card when there is one.

Wide screens: two columns, navigation rail instead of the bottom bar.

### A lesson (Math Academy style, `Task.kind = "lesson"`)
1. **Penjelasan**: idea, rule, picture or interactive plot, the usual trap. One screen.
2. **Contoh**: a worked example, revealed step by step; every step has "Kenapa?".
3. **Lengkapi**: the same kind of problem with steps left blank, first one or two late steps, then more (faded). Only steps with an `a` can be blank.
4. **Latihan**: three problems alone at most (`ALONE`), right or wrong, numbered "Soal 2 dari 3". It stops earlier once the skill is mastered, or after two misses in a row.

**A lesson does not insist on mastery** (decided 2026-12-27). Mastery still takes 3 independent successes on different versions, but they may come on several days. What is not there yet rests for the day, and the plan goes on to the next skill. From the next day on it comes back as a `repair` with the label "Coba lagi", next to something new and never instead of it: one a day, the longest waiting first, with at most one fill-in before the problems. A gap found below it goes first.

The bar shows what is still left if all goes well (`ahead` and `measure` in `plan.ts`): it never goes back and is full only at the end.
Someone who gets the first two independent problems right at a good pace is not made to do more. "Aku sudah bisa" on the first screen starts a test (`Mode "test"`, 2–3 problems without help).

### Warm-up & Automaticity (`Task.kind = "warm"`, `src/warm.ts`, unified Concept/Skill schema)
Procedural skills have to become quick and automatic, so that they cost no attention inside longer conceptual problems.
- **Unified Concept vs. Skill model (`version: 2`)**: Every node in `content/curriculum.json` (`nodes[]`) and `web/public/graph.json` carries `kind: "concept" | "skill"`. Concept nodes (`kind: "concept"`) have no `auto` block; automaticity skills (`kind: "skill"`) carry `auto: { secs, qs?, group?, grid?, probe?, trick?, fact? }` (replacing the legacy top-level `basics[]` array and `basic` property). Across the UI, nodes distinguish four roles (`nodeRole`): **Konsep / Concept** (`concept`), **Hafalan / Fact** (`auto.fact` or `auto.group`), **Trik / Trick** (`auto.trick`), and **Keterampilan / Skill** (`kind: "skill"` without `trick` or `fact`). `trick` and `fact` are mutually exclusive. The build notes which automaticity skills a node's steps use (`drill`).
- **Atomic fluency grids & probe exclusion**: Fine-grained fact families (e.g., mental arithmetic / multiplication fact grids) are modeled as `kind: "skill"` nodes referencing their parent family via `auto.group`, positioned in visual fluency matrices via `auto.grid: [row, col]`, and marked `auto.probe: false` so they are excluded from the MCMC diagnostic probe (`Engine`) to keep the adaptive probe fast while still supporting full per-fact fluency tracking and drills.
- **When**: only if today's lesson leans on automaticity skills that go right but not quickly, or were not measured in the first test. At most three skills, about 3 minutes, right before that lesson, which follows by itself.
- **How**: mixed short questions, four per skill (five for one skill alone). No clock on the screen, only a progress bar. Right goes on by itself; a tap on an option is the answer. A missed skill comes back after two others. The second miss takes it out: it gets a lesson the next day.
- **Thinking time** is the longest pause before or while answering (`pauses` in `playerui.ts`), first tries without help only. Nothing is noted for a question that was reopened, or when the pause is over a minute.
- **First test** (`src/speed.ts`): after the adaptive questions come at most 24 short ones, only on probe-eligible automaticity skills the student knows. The next one is the question that says something about the most skills not measured yet: a quick right answer counts for the automaticity skills inside it too, a slow one only for itself. Kept in the run as `quick`; `paced` when that part is over. Someone who finished the test before this existed gets it from Home (`#/cek/cepat`).
- **Bisa / Lancar** (`fluency` in `model.ts`): fluent is right and quick in the first test, or on two different days, until practice shows it slow. The limit stretches up to twice for students who are slower throughout. Being slow never holds back a lesson and never counts as a mistake.
- **Speed drills** run for one minute on demand. Pick a skill or fact at `#/latih/<id>`, mix known skills at `#/latih/campur`, mix learned tricks at `#/latih/campur/trik`, mix learned standalone facts at `#/latih/campur/fakta`, or practise a whole strand at `#/latih/campur/<area>`. In a drill of one skill, two misses in a row stop the clock and show how that question goes. Weak cards come first and missed cards come back during the round.
- **Mental-math tricks** are the skills with `auto.trick`. Their page and lesson show an animation made from the question itself. The lesson of any automaticity skill asks every step from the first one; for tricks the second question leaves out the steps marked `mental`. `{t: "skill", id, again: 1}` gives the lesson again to someone who knows it.
- **Memorized facts** are the atomic grid skills (`auto.group`) and standalone recall skills with `auto.fact` (grouped by `FACT_SETS` on `#/keterampilan/fakta`).
- **Fill-ins** show the time of each step that was right at once. A skill step that took more than three times its limit goes into the next warm-up.
- `#/keterampilan` (with `#/dasar` kept as an alias) is the Automaticity page: a trick to learn next, the mixed drill, and links to `#/keterampilan/trik` (mental-math tricks, with **Drill all learned** → `#/latih/campur/trik`), `/fakta` (5 number grids plus standalone memorized facts, with **Drill all facts** → `#/latih/campur/fakta`) and `/bidang` (procedural skills only, by area). A node's own page has the times and its drill. `node dev/play.mjs <server> <out> warmup|single|pace|speed` plays them.

### Detour
When a step fails on a lower skill: "Berhenti sebentar: *menjumlah pecahan*" with two buttons, do it now (about 3 minutes) or show this step and go on. Then learn → 2 to 4 short problems → back to the very same line. At most two deep; deeper gaps are given as the step's answer and become a `repair` task for another day.

## All skills are equal (decided 2026-12-27)
The graph (`graph.json`) is the only source for what there is and what comes first. There are no courses or weeks in the data or on the screens. Every skill is in exactly one topic, every topic in one area. What a topic needs follows from the edges. Without a quiz the plan finishes the topic already begun, then takes what the most other skills build on (`route` in `plan.ts`).

## Rules for every screen
- Material 3: components, colour roles, type scale, shape, state layers, motion. No filler text, subtitles, taglines, emoji or explanatory captions. A control has a plain label or a clear icon with an accessible name and tooltip.
- The numbers come from the token files in `web/node_modules/@material/web/tokens/versions/latest`. Shared pieces are in `parts.css`: `.mid` (medium button), `.join` (connected button group), `.chip`, `.group`/`.row` (segmented list), `.lin` (progress); `--el1` to `--el4` are the elevations. `node dev/m3.mjs <dev server> [width] [names] [--dark]` compares every screen with the spec and should report 0 differences.
- Different from Material on purpose: headings use Roboto Flex at its widest (sizes are on the scale); text with formulas has wider lines; the keyboard, plots, answer cards and progress marks have no Material component and only borrow its colours, shapes and states; player bars keep a small title because skill names are long; seven weekday buttons are 41 px wide on a phone; the name on the sign-in page is a wordmark.
- Design for 360 px first, then check 390, 768 and 1280, light and dark, with long names and with nothing in it yet. Nothing may shift, overflow sideways or sit under the keyboard. Touch targets are at least 48 px.
- Never use colour alone. Everything works by keyboard and with a screen reader; every drag has another way (arrow keys or tapping). Respect `prefers-reduced-motion`.
- Tone: short, calm, exact. No "Oops", no "Salah!", no exclamation marks, no praise for easy things. Never name a school level. Wrong is cheap.
- All interface text goes through `L("Indonesian", "English")` and titles through `title(x)` (`i18n.ts`). Indonesian is natural, everyday student language ("kamu").
- Loading: no spinner before 300 ms. Errors say what to do. Everything keeps working offline once loaded, and any screen can be reloaded at any moment without losing a line of work.

## Modules and owners

| File | What |
|---|---|
| `src/data.ts`, `src/i18n.ts`, `src/learn/types.ts` | shared shapes: change only in small, additive ways |
| `src/math.ts` | reading and comparing maths, form of answers |
| `src/lines.ts` | line-by-line checker: `checkLine(v, lines, i): LineVerdict`, `finalLine(...)` |
| `src/worksheet.ts` | the steps under a question, one row each with its left side written, the answer last: `mountSteps(host, v, opts): StepsView` |
| `src/mathinput.ts`, `src/keys.ts` | one maths field and the docked keyboard |
| `src/kinds/index.ts` | all questions without typing: `mountKind(host, kind, v, opts): KindView` |
| `src/plot.ts` | interactive plot: `mountPlot(host, spec, opts): PlotView` |
| `src/learn/log.ts` | attempts, profile, day plan, session on this device (IndexedDB, loaded before the first screen); syncs through `src/sync.ts` |
| `src/learn/model.ts` | `learner(g): Promise<Learner>`: pure function of probe and attempts, and the **only** source for what a student can do (decided 2026-12-27). Screens, plan, results and map read `status`, `known`, `verdict`, `gate`, `gaps` and `start` from it; none of them runs the engine or sets thresholds |
| `src/learn/fsrs.ts` | FSRS-7 |
| `src/learn/plan.ts` | `today()`, `startSession(goal)`, `advance(session, result)`, `detour(...)` |
| `src/drill.ts`, `src/learn/drill.ts`, `src/typed.ts` | `#/latih` screen and timer, card selection and order, conversion of choice questions to typed answers |
| `src/tricks.ts`, `src/film/` | mental-math tricks: groups and the next one to learn; `film(qid, variant)` makes the animation of a question (undefined when it has none), `mountFilm(host, strategy, {steps})` plays it. Adding a trick: a maker in `film/tricks.ts`; `test/film.test.ts` checks its arithmetic. Timing is tuned in `dev/strategy-motion` |
| `src/player.ts` + `src/problem.ts`, `src/lesson.ts`, `src/warm.ts` | runs a `Session`: warm-up, learn, guided, problem, detour, end screen. Routes `latihan` (current session) and `soal/<qid>/<v>` (shared problem) |
| `src/home.ts`, `topics.ts`, `skill.ts`, `papers.ts`, `progress.ts`, `basics.ts`, `settings.ts`, `shell.ts` | screens and navigation |
| `src/classes.ts`, `src/sheet.ts` | lecturer page, printable sheets, quiz builder |
| `src/admin.ts`, `server/admin.ts` | the production admin page (`#/kelola`): student progress, performance analytics, classroom management, individual attempt history, and D1 database monitoring. The server checks `ADMINS` on every request |
| `src/studio/*`, `server/studio.ts` | dev-only local Content Studio (`#/studio`, Vite `configureServer` only — never bundled into production): edits `content/curriculum.json`, `content/lessons/*.json`, and `content/questions/*.json`, previews via `content/studio_cli.py`, tests answers, validates, commits `content/`, and triggers builds |
| `src/figures.ts` | uploaded answers may only show our own figures: anything else drawn as markup could take over the admin's page |
| `worker.ts`, `auth.ts`, `migrations/`, `results-server.ts` | server on Cloudflare and on this PC |
| `src/probe.ts`, `results.ts`, `graph.ts`, `engine.ts` | the first test, its results, the full graph |

### Answer, steps, hints and cards (2026-12-27)

- A typed question starts with **one field with its prefix** (`A =`). The prefix is a name, never a calculation: `34 \times 10 + 6 =` would give the answer away, so there it is only `=`.
- **Tulis langkah** appears after a wrong answer. Each step has its left side (or its name) written; a right step opens the next one. Steps are never required, and are not offered without help or in mock tests.
- A **hint card** keeps what it has shown for this step. Its button names what comes next (rule, example, answer to the step), so Petunjuk below is off until the student moves on.
- A **detour is a card** over its problem: X, a pull down on its top edge, a tap on the problem above it and the browser's back button all return to the problem. X on the problem itself leaves the session. Sheets close the same way.
- Long rules are parted at `\qquad` where there is no room (`ruleParts`).

### Source JSON content & Content Studio (2026-12-28)

- Runtime D1 text overrides (`0006_edit.sql`, `copy.ts`, `edits.ts`, `editor.ts`, `texts.json`, `/api/copy`) are removed. Git-tracked source JSON is the single source of truth:
  - `content/curriculum.json` (`version: 2`) — strands, topics (`gates`), unified curriculum `nodes[]` (`kind: "concept" | "skill"`, with inline `auto: { secs, qs?, group?, grid?, probe? }` on `skill` nodes replacing legacy `basics[]`), combos, exams, quizzes
  - `content/lessons/<skill_id>.json` — skill/concept lessons
  - `content/questions/<owner_id>.json` — question templates for concepts, skills, combos, and exams
  - `content/generators/` — registered Python SVG figure and math helpers
  - `content/expressions.py` — strict AST-validated expression evaluator (no raw `eval()`, no `pickle` cache)
  - `content/schema.py` & `content/studio_cli.py` — validation, preview, single-skill build, and generator catalog CLI
- Content Studio (`#/studio`) provides a unified Concept/Skill node editor (`kind` selector + inline `auto` metadata editor for `secs`, `qs`, `group`, `grid`, and `probe`, with live `req` and `auto.group` cycle detection) and curriculum browser filter chips (`Semua`, `Konsep`, `Keterampilan`, `Fakta atomik`, and `Tanpa pelajaran`).
- Production Student Administration (`#/kelola`) stays hosted on Cloudflare and never ships Content Studio code. Content Studio (`#/studio`) runs only inside the local Vite dev server (`configureServer`) behind loopback `Host`, `Origin`, and `Sec-Fetch-Site` guards.

### Interfaces between them

```ts
// lines.ts
export type LineVerdict =
  | { kind: "ok" } | { kind: "done" }                       // done: this line is the finished answer
  | { kind: "nudge"; code: string }                         // can't be read or isn't finished: not an attempt
  | { kind: "ask"; text: string; options: [string, string][] } // ambiguous: label and the LaTeX it stands for
  | { kind: "side"; text: string }                          // right expression, wrong left side ("Kamu sudah menurunkan. Apakah ini masih f(x)?")
  | { kind: "wrong"; tag?: string; msg?: string; step?: number } // step: the solution step this line most likely belongs to
  | { kind: "unsure" };                                     // couldn't check: said honestly, never counted as wrong
export function checkLine(v: InputVariant, lines: Line[], i: number): LineVerdict;

// worksheet.ts: only opened after a mistake; until then a question has one field, `single(v)` in coach.ts, with `ending(v)` as its prefix
export interface Row extends Line { step: number; name?: string } // step: -1 for the answer; name: shown when the step has no left side
export function mountSteps(host: HTMLElement, v: InputVariant, o: { rows: Row[]; onLine(i: number): void; onChange(): void }): StepsView;

// kinds/index.ts
export interface KindView { value(): unknown | null; set(value: unknown): void; setDisabled(b: boolean): void; reveal(): void; destroy(): void } // null: nothing to check yet; reveal: marks the right answer in place
export interface KindVerdict { out: "right" | "wrong"; tag?: string; msg?: string }
export function mountKind(host: HTMLElement, kind: QKind, v: Variant, o: { seed: number; onChange(): void; onSubmit(): void }): KindView;
export function checkKind(kind: QKind, v: Variant, value: unknown): KindVerdict;

// plot.ts
export interface PlotView { set(slider: string, v: number): void; destroy(): void }
export function mountPlot(host: HTMLElement, g: PlotSpec, o?: { task?: GraphTask; onChange?(value: unknown): void }): PlotView;

// learn/log.ts (all reads are immediate after start())
export function start(): Promise<void>; export function attempts(): Attempt[]; export function record(a: Attempt): void;
export function profile(): Profile; export function setProfile(p: Partial<Profile>): void;
export function session(): Session | null; export function setSession(s: Session | null): void;   // debounced to disk, saved at once on pagehide
export function day(): Day | null; export function setDay(d: Day): void;
export function changed(f: () => void): () => void;

// learn/plan.ts
export function today(g: Graph): Promise<Day>;
export function startSession(g: Graph, goal: Goal): Promise<Session>;
export function advance(g: Graph, s: Session, a?: Attempt): Promise<Session>;                    // next activity, or ended
export function detour(g: Graph, s: Session, skill: string, draft: Draft): Promise<Session>;    // pushes on `open`
export function back(g: Graph, s: Session): Session;                                            // leaves a detour, restores the draft
```

Pure modules (`lines`, `math`, `learn/*` except `log`, `plot` maths, `kinds` checks) must run in Node, because the tests do (`node --test`, TypeScript with types stripped: no enums, no parameter properties, imports with `.ts`).

## How mastery works

- Evidence: `Attempt`. An independent success is `first: "right"`, `help` 0 to 2, not in `guided`. Discussion, reading a lesson or the key is exposure and never counts.
- **Can do** (`can`): 3 independent successes on different versions, at least one with `labelled: false` or in a mixed set when possible. A recognised mistake in an exam problem is evidence against the skill it reveals; other misses there only against the failed steps' skills.
- **Held**: passed again after a delay chosen by FSRS-7. **Refresh**: due. FSRS memory is kept per skill; a success on a skill also counts, with a weight, for the skills it exercises (its solution steps), so that one good problem can clear several reviews.
- Reviews fall due at the start of a day, never on the day of the practice itself (decided 2026-12-27): the plan is made once a day, so a due hour in the afternoon would cost a day.
- The first check of a new skill comes 7 days after it was learnt at the latest. Practice of a skill inside another problem shortens the time since its last review by its share only, never settles a due review, and can at most double the wait the last direct check earned (decided 2026-12-27).
- **Backlog** (decided 2026-12-27): the goal `review` asks everything due, without a time limit, and can be stopped anywhere. Kemajuan lists what is due, and its place in the navigation carries the count. What was skipped or solved with too much help comes once more at the end; a missed skill leaves the reviews and goes back to the plan. `node dev/play.mjs <server> <out> backlog` plays it.
- **Today mixes reviews with new work** (decided 2026-12-27, `between()` in `plan.ts`): one due problem before each new skill or repair, then one after every problem solved alone. Never during the explanation and the fill-ins, and never after a miss. What is left comes after the lesson, before the mix. A single task opened from the list stays by itself. `node dev/play.mjs <server> <out> today` plays such a day.
- One miss is a slip. A gap needs the same mistake in two different problems, or a miss on the skill by itself.
- The probe gives the starting belief for every skill it covers, calculus included; practice overrides it.
- A skill the probe is sure of (p > 0.7) and practice has not touched is **placed** (decided 2026-12-27): the plan goes past it to the first skill that is not, and comes back to placed ones last, as problems without the lesson or help. It counts as "sudah bisa" on every screen, with its own mark (a ring with a tick). Placed is not mastered: that still takes three successes. A miss ends it.
- The results say "can't do yet" only for skills tied to a missed question (its skills, what they need, what builds on them). Anything else with a low chance is "not sure".

## Working on it

```
cd web && npm ci
PORT=5181 RESULTS_DIR=<temp dir> npx vite            # use your own port; ALWAYS set RESULTS_DIR: the default folder holds real people's answers
node dev/shot.mjs http://localhost:5181/ out.png --do steps.mjs   # screenshots and clicks; see the file's header
npm test ; npx tsc --noEmit
```

Look at every screen you change in screenshots (360 and 1280 wide, light and dark) and fix what looks off before calling it done. This PC is short of memory: close servers and browsers when you are not using them. Port 5178 belongs to the owner: leave it alone.
