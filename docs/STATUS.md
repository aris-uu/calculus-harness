# Status, 2026-12-28

Branch `course`. Not merged into `main`. Deployed from here since 2026-12-27.

## Works
Seen in a browser at 390 px: first visit, dashboard, topics, papers; a whole lesson (explanation, example, fill-ins, practice, end); hints, "Aku bingung", answer key; a detour and the way back, with reloads; a mock paper to its result. `node dev/play.mjs <url> <folder> lesson|help|detour|mock` plays these again.

Warm-ups and thinking time (2026-12-27): played in a browser at 360, 390 and 1280 px. The first test measures the known basic skills with up to 24 short questions. The seconds per basic skill are estimates; correct them once real students have answered.

The first version of limits, derivatives and integrals is complete. The course has 74 topics and 693 nodes (420 concepts, 115 macro skills, 158 atomic grid skills), 485 lessons, 1,555 question templates across 828 files, 51 exam problems and 8 papers. Tests re-check derivatives, limits, integrals and curves numerically.

`#/kelola` manages students and classes and monitors D1. The dev-only Content Studio (`#/studio`) edits source JSON. The runtime editor and D1 text overrides are gone.

Speed drills (2026-12-28): one-minute rounds at `#/latih/<id>`, `#/latih/campur` (known skills) and `#/latih/campur/<area>` (everything in the area); the number sense strategies, division facts and ten more skills. A few questions seen in a browser at 390 px, no whole round played by a script. `node dev/typed-check.mjs` checks that every drill question accepts its answer; `dev/drill.html` is a test bench.

Mental-math tricks (2026-12-28): 35 tricks with a page, a lesson with boxes to fill in, and a drill that shows how a question goes after two misses in a row. Played by a script from lesson to drill for two tricks, at 360 and 1280 px, light and dark. The 3 minutes per lesson are an estimate.

## Missing
- 50 non-atomic nodes lack lessons (47 concepts and 3 skills). Strand E (exponentials and logarithms) lacks 21 and strand F (sequences, logic and other precalculus) lacks 29.
- English texts of the course content.
- Animations for `a_ns_frac_dec`, `a_ns_frac_comp`, `a_ns_frac_cancel_prod`, `b_ns_rat_fast` and `a_ns_cubes.2`: they show the written example.

## Not checked
- The mathematics and Indonesian of the new content by a second reader. Do this before students use it.
- In a browser: dark mode in lessons, keyboard and contrast.
- Classes, sync between devices, offline and account deletion: tests only.
- Real phones, and a screen reader.

## Known flaws
- Wide formulas in the rule box run off the right edge on a phone (they scroll).
- Two different mistakes can give the same number, and the response may name the other one: `b_eval.1`, `b_eval.2`, `b_eval_neg.1`, `b_eval_fr.1`, `b_dist_sub.3`, `b_eq2.1`, `b_exp_fr_eval.2`.

## Before a deploy
Run `python content/build.py` without `VARIANTS`, all tests, and commit `web/public`. The database needs migrations 0002 to 0005, and the admin page the secret `ADMINS`.
