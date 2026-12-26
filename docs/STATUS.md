# Status, 2026-12-27

Branch `course`. Not merged into `main`, not deployed.

## Works
Seen in a browser at 390 px: first visit, dashboard, topics, papers; a whole lesson (explanation, example, fill-ins, practice, end); hints, "Aku bingung", answer key; a detour and the way back, with reloads; a mock paper to its result. `node dev/play.mjs <url> <folder> lesson|help|detour|mock` plays these again.

Content: MA1101 complete as a first version, 419 lessons, 1050 question types, 51 exam problems, 8 papers. Tests re-check derivatives, limits, integrals and curves numerically.

## Missing
- Lessons for `e_explog.py` (21 skills) and `f_more.py` (29).
- MA1201: only the topics (`content/_gates2.py`) and skill ids (`docs/SKILLS.md`).
- English texts of the course content.

## Not checked
- The mathematics and Indonesian of the new content by a second reader. Do this before students use it.
- In a browser: choosing a target, repairing a paper, the new first-test result, the map as a graph, English, most screens at 1280 px, dark mode in the player, keyboard and contrast.
- Classes, sync between devices, offline and account deletion: tests only.
- Real phones, and a screen reader.

## Known flaws
- Wide formulas in the rule box run off the right edge on a phone (they scroll).
- Two different mistakes can give the same number, and the response may name the other one: `b_eval.1`, `b_eval.2`, `b_eval_neg.1`, `b_eval_fr.1`, `b_dist_sub.3`, `b_eq2.1`, `b_exp_fr_eval.2`.

## Before a deploy
Run `python content/build.py` without `VARIANTS`, all tests, and commit `web/public`. The database needs migrations 0002 and 0003.
