# Status, 2026-12-29

Branch `course`. Not merged into `main`. Deployed from here since 2026-12-27.

## Works
Seen in a browser at 390 px: first visit, dashboard, topics, papers; a whole lesson (explanation, example, fill-ins, practice, end); hints, "Aku bingung", answer key; a detour and the way back, with reloads; a mock paper to its result. `node dev/play.mjs <url> <folder> lesson|help|detour|mock` plays these again.

Warm-ups and thinking time (2026-12-27): played in a browser at 360, 390 and 1280 px. The first test measures the known basic skills with up to 24 short questions. The seconds per basic skill are estimates; correct them once real students have answered.

The first version of limits, derivatives and integrals is complete. The course has 74 topics and 693 nodes (396 concepts, 139 macro skills [26 tricks, 21 standalone facts, 2 grid parents, 90 procedural skills], 158 atomic grid facts), 485 lessons, 1,751 question templates across 828 files, 51 exam problems and 8 papers. Tests re-check derivatives, limits, integrals and curves numerically.

`#/kelola` manages students and classes and monitors D1. The dev-only Content Studio (`#/studio`) edits source JSON. The runtime editor and D1 text overrides are gone.

Speed drills (2026-12-29): one-minute rounds at `#/latih/<id>`, `#/latih/campur` (known skills), `#/latih/campur/trik` (all learned tricks), `#/latih/campur/fakta` (all learned standalone facts), and `#/latih/campur/<area>` (everything in the area). `node dev/typed-check.mjs` checks that every drill question accepts its answer; `dev/drill.html` is a test bench.

Tricks vs. facts & pedagogical sweep (2026-12-29): separated **Konsep**, **Hafalan** (`auto.fact` / `auto.group`), **Trik** (`auto.trick`, including `geo` tricks), and **Keterampilan** (procedural skills) across schema, curriculum, topics, and automaticity pages. Added **Drill all learned** buttons on `#/keterampilan/trik` and `#/keterampilan/fakta`. Fixed subtraction/division grid labels, `a_neg_mul_sign`/`d_quad_sign` tap choices, `results-format.ts` step fields (`b`, `ba`, `m`), form checks in `math.ts`, and pedagogical/assessment/collision fixes across Strands A, B, D, and Coordinate Geometry (`coords`). The 3 minutes per lesson are an estimate.

## Missing
- 50 non-atomic nodes lack lessons (47 concepts and 3 skills). Strand E (exponentials and logarithms) lacks 21 and strand F (sequences, logic and other precalculus) lacks 29.
- English texts of the course content.
- Animations for `a_ns_frac_cancel_prod`, `b_ns_rat_fast`, `d_ns_special_tri`, and `d_ns_rad_sym`: they show the written example.

## Not checked
- The mathematics and Indonesian of the new content by a second reader. Do this before students use it.
- In a browser: dark mode in lessons, keyboard and contrast.
- Classes, sync between devices, offline and account deletion: tests only.
- Real phones, and a screen reader.

## Known flaws
- The 7 previously listed `bad` collisions (`b_eval.1`, `b_eval.2`, `b_eval_neg.1`, `b_eval_fr.1`, `b_dist_sub.3`, `b_eq2.1`, `b_exp_fr_eval.2`) were resolved in the 2026-12-29 sweep.
- Wide formulas in the rule box run off the right edge on a phone (they scroll).
- `b_ns_diffsq_fast` still overlaps `b_diffsq` and `b_fac_ds` to keep its film pattern compatible; `c_slope_g` starts at `(0, 1)` and `d_sim` lacks rotated/reduced figure generators.

## Before a deploy
Run `python content/build.py` without `VARIANTS`, all tests, and commit `web/public`. The database needs migrations 0002 to 0005, and the admin page the secret `ADMINS`.
