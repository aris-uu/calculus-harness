# Status, 2026-12-27

Branch `course`. Not merged into `main`. Deployed from here since 2026-12-27.

## Works
Seen in a browser at 390 px: first visit, dashboard, topics, papers; a whole lesson (explanation, example, fill-ins, practice, end); hints, "Aku bingung", answer key; a detour and the way back, with reloads; a mock paper to its result. `node dev/play.mjs <url> <folder> lesson|help|detour|mock` plays these again.

Warm-ups and thinking time (2026-12-27): played in a browser at 360, 390 and 1280 px. The first test measures the known basic skills with up to 24 short questions. The seconds per basic skill are estimates; correct them once real students have answered.

Content: limits, derivatives and integrals complete as a first version, 420 lessons, 1052 question types, 51 exam problems, 8 papers. Tests re-check derivatives, limits, integrals and curves numerically.

Admin page (2026-12-28): student list, one student, and the text editor played in a browser on made-up students (`dev/play-admin.mjs`).

Speed drills (2026-12-28): one-minute rounds at `#/latih/<id>`, `#/latih/campur` (known skills) and `#/latih/campur/<area>` (everything in the area); the number sense strategies, division facts and ten more skills. A few questions seen in a browser at 390 px, no whole round played by a script. `node dev/typed-check.mjs` checks that every drill question accepts its answer; `dev/drill.html` is a test bench.

## Missing
- Lessons for `e_explog.py` (21 skills) and `f_more.py` (29).
- Later calculus: only the topics (`content/_gates2.py`) and skill ids (`docs/SKILLS.md`).
- English texts of the course content.

## Not checked
- The mathematics and Indonesian of the new content by a second reader. Do this before students use it.
- In a browser: dark mode in lessons, keyboard and contrast.
- Classes, sync between devices, offline and account deletion: tests only.
- Real phones, and a screen reader.

## Known flaws
- Wide formulas in the rule box run off the right edge on a phone (they scroll).
- Two different mistakes can give the same number, and the response may name the other one: `b_eval.1`, `b_eval.2`, `b_eval_neg.1`, `b_eval_fr.1`, `b_dist_sub.3`, `b_eq2.1`, `b_exp_fr_eval.2`.

## Before a deploy
Run `python content/build.py` without `VARIANTS`, all tests, and commit `web/public`. The database needs migrations 0002 to 0004, and the admin page the secret `ADMINS`.
