# Design handoff: speed drills, heatmap, Hafalan

Design: [Figma](https://www.figma.com/design/I0vJHzDnWvQg6H4V91V7VP). Screen numbers below are the ones on the board.
**Where the board and this page differ, this page wins.** The rules changed after the board was drawn.

## Changed since the board

| On the board | Now |
|---|---|
| Lancar needs two days; "Cepat 1 dari 2 hari" | No day rule. Nothing says "ulangi besok supaya lancar" |
| A cell is red after the last answer was wrong | Speed and accuracy are separate views. No red anywhere in the map |
| Six states with icons | A level from the number itself, and the number is in the cell |
| Bars for the last five drills | A line over time (`chart.ts`), one point per drill |
| Table 2 to 9, all cells fit at 40 px wide | Up to 12 × 12. Still no sideways scrolling at 360 px: cells are about 24 × 40 |
| Subtitles and notes under titles | Leave them out unless the screen can't be used without them |

## Modes

| | Latihan cepat | Hafalan | Materi, Ulang |
|---|---|---|---|
| Clock | 60 seconds, stops for corrections | None | None |
| Says anything about time | Yes | Never | Never |
| Evidence | Right or wrong, and the thinking pause | Self grade 1 to 4 | Right or wrong, steps, help |
| Ends with | Median in ms, accuracy, facts to repeat | Cards done | Why it is right, or where it went wrong |

Each mode is its own session and ends before the next one starts. Every end screen has one filled button: the next task of the plan, or back to where the student came from.

## Heatmap: built from iterations 2 and 3 of the board

`heatmap(g, l, initialFamily?, own?)` in `web/src/heatmap.ts` returns a template for any page. `initialFamily` takes a family id or the id of one fact, which is then chosen. `own` is for the page of one family: no list of maps, only its own. It keeps its state when the page is drawn again. Put it in a parent with a real width, such as `.pg`.

- **Layout** follows its own width: one column with bottom sheets, from 720 px the chosen fact beside the map, from 1000 px the list of maps too.
- **Target** compares with the goal: speed is `0.5 - log2(time / auto.s) / 2`, from twice the target to half of it, and accuracy runs from 50 to 100%. A colour keeps its meaning.
- **Terlemah** compares the facts of the family with each other (`web/src/heat-axis.ts`). The bar runs from the slowest 10% to the fastest 10%, and its ends are never closer than 1.5 to 1 (20 points for accuracy), so equal facts get nearly the same colour. It needs 5 facts with 5 answers (right ones, for speed). Where targets differ inside a family, times are in multiples of the target.
- Too few answers to judge: grey. Nothing measured: an outline.
- Dark mode runs from teal (weak) to mint (strong).
- Strong is on the right of the colour bar in both views. The mark on it is the chosen fact.
- A cell opens its numbers, chart and drill. "Grafik" opens the same for the whole family. A chart needs two sessions.
- Cells are square and empty. Facts that make no table carry their name.
- **Angles** are a unit circle for each of sin, cos and tan; tan 90° and 270° are struck through.
- **Powers and roots** are one map: n² beside √n², each direction with its own question.
- **Negative numbers** have one map per operation and one table per pattern of signs, from `web/src/learn/negative.ts`. They replace the broad `a_neg_*` skills in the map; only the sign question keeps its own. Old ids still open the matching map (`ELSEWHERE`).
- a × b and b × a are one fact in two cells. Subtraction rows are the number taken from; division rows are the result.
- A new family needs an entry in `SHORT` and `categories`, or it is listed under "Lainnya".

## Other screens

- **Belajar hari ini (01, 14, D1):** one row per session and one filled button for the first open one. A row says "1 mnt" and its name. Done rows keep their place with a check.
- **Drill (02, 03, D2):** no score or level while working. A right answer moves on by itself. A wrong one stops the clock, shows the answer and waits until it is typed. Hide the navigation.
- **Result (04):** "24 dari 27 benar" as the title, then median ms and accuracy side by side, then the facts that were wrong or slow. Facts open their own drill.
- **Fact drill result (08):** before and now for that fact. No promise about the next day.
- **Hafalan (09, 10, 11, D4):** prompt alone, then "Lihat jawaban", then Ulangi, Sulit, Bisa, Mudah, each with its next date. Keep the buttons in the same place on every card. Space reveals, 1 to 4 grade. Show progress as "3 dari 8", never as time.
- **Untimed fact (16):** split a fact into ones already known (5 × 8 and 2 × 8 for 7 × 8), then offer the drill.
- **Lesson (12, 13):** as it is today. No clock, and no mention of time in the feedback.

## Shared rules

- Material 3 roles from `theme.ts` only; check both themes. Colour never carries meaning alone.
- Touch targets are 48 px. The map's cells are the exception (squares of 24 to 29 px on phones, in the number tables). A tap there only opens the fact, and the arrows beside its name go to the next one.
- Result and detail show ms (`3.840 ms`). Cells show only a colour; the value is in the detail and in the cell's label for screen readers.
- Texts go through `L()` and follow `STYLE.md`.
