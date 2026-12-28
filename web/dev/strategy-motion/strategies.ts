// The strategies of the first mockup. The app makes its own from the numbers of a question: src/film/tricks.ts.
import { close, copy, mark, num, op, open, step, type Strategy as Film } from "../../src/film/tokens.ts";

interface Strategy extends Film { id: string; problem: string; name: string }
const X = "\\times";

/** Splitting one number and regrouping: 49 + 36 and 15 × 14 are the same move. */
const regroup = (id: string, name: string, sign: string, [x, y, moved, rest, round, answer]: string[], says: string[]): Strategy => ({
  id, name, problem: `${x} ${sign} ${y}`,
  steps: [
    step(says[0], [mark("g", "y")], num("x", x, "a"), op("s1", sign), num("y", y)),
    step(says[1], [mark("g", "l", "e")], num("x", x, "a"), op("s1", sign), open("l"), num("m", moved, "b", "y"), op("s2", sign), num("r", rest, "plain", "y"), close("e")),
    step(says[2], [mark("g", "l", "e")], open("l", -1), num("x", x, "a"), op("s1", sign), num("m", moved, "b"), close("e", -1), op("s2", sign), num("r", rest)),
    step(says[3], [mark("g", "t")], num("t", round, "a", "x", "m"), op("s2", sign), num("r", rest)),
    step(says[4], [mark("g", "ans")], num("ans", answer, "a", "t", "r")),
  ],
});

export const STRATEGIES: Strategy[] = [
  {
    id: "split", problem: `6 ${X} 48`, name: "Split off a round number",
    steps: [
      step("$48$ is $2$ less than $50$.", [mark("g", "n")], num("k", "6", "a"), op("x1", X), num("n", "48", "b")),
      step("Write $48$ as $50 - 2$.", [mark("g", "l", "r")], num("k", "6", "a"), op("x1", X), open("l"), num("p", "50", "b", "n"), op("m", "-"), num("q", "2", "b", "n"), close("r")),
      step("The $6$ multiplies both parts.", [mark("u", "k", "p", "g"), mark("v", "k2", "q", "g")],
        num("k", "6", "a"), op("x1", X), num("p", "50", "b"), op("m", "-"), copy("k", num("k2", "6", "a")), op("x2", X), num("q", "2", "b")),
      step(`$6 ${X} 50 = 300$ and $6 ${X} 2 = 12$.`, [mark("u", "u"), mark("v", "v")], num("u", "300", "plain", "k", "p"), op("m", "-"), num("v", "12", "plain", "k2", "q")),
      step("$300 - 12 = 288$.", [mark("z", "ans", "ans", "u", "v")], num("ans", "288", "a", "u", "v")),
    ],
  },
  regroup("round", "Round up, then add the rest", "+", ["49", "36", "1", "35", "50", "85"],
    ["$49$ needs $1$ more to reach $50$.", "Take that $1$ from $36$.", "Move the parentheses: add $49$ and $1$ first.", "$49 + 1 = 50$.", "$50 + 35 = 85$."]),
  regroup("double", "Double one, halve the other", X, ["15", "14", "2", "7", "30", "210"],
    ["$14$ is even, and $15$ doubles to $30$.", `Write $14$ as $2 ${X} 7$.`, "Move the parentheses: multiply $15$ and $2$ first.", `$15 ${X} 2 = 30$.`, `$30 ${X} 7 = 210$.`]),
  {
    id: "squares", problem: `28 ${X} 32`, name: "Difference of squares",
    steps: [
      step("$28$ and $32$ are both $2$ away from $30$.", [mark("u", "x"), mark("v", "y")], num("x", "28"), op("t", X), num("y", "32")),
      step("$28$ is $30 - 2$.", [mark("u", "l1", "r1"), mark("v", "y")], open("l1"), num("a1", "30", "a", "x"), op("m", "-"), num("b1", "2", "b", "x"), close("r1"), op("t", X), num("y", "32")),
      step("$32$ is $30 + 2$.", [mark("u", "l1", "r1"), mark("v", "l2", "r2")],
        open("l1"), num("a1", "30", "a"), op("m", "-"), num("b1", "2", "b"), close("r1"), op("t", X), open("l2"), num("a2", "30", "a", "y"), op("p", "+"), num("b2", "2", "b", "y"), close("r2")),
      // the second 30 becomes the exponent of the first, and the same for the 2s
      step(`$(30 - 2)(30 + 2) = 30^2 - 2^2$.`, [mark("u", "a1", "sa"), mark("v", "b2", "sb")],
        num("a1", "30", "a"), { ...num("sa", "{}^2", "a", "a2"), lift: -1 }, op("m", "-"), num("b2", "2", "b"), { ...num("sb", "{}^2", "b", "b1"), lift: 1 }),
      step("$30^2 = 900$ and $2^2 = 4$.", [mark("u", "h"), mark("v", "f")], num("h", "900", "plain", "a1", "sa"), op("m", "-"), num("f", "4", "plain", "b2", "sb")),
      step("$900 - 4 = 896$.", [mark("z", "ans", "ans", "u", "v")], num("ans", "896", "a", "h", "f")),
    ],
  },
];
