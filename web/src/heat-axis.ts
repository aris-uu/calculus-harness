// Where a value stands on the colour bar of the speed map. Pure, so that it runs in the tests.
// fixed: against the target, always the same. zoomed: against the learner's own facts, so that the weakest stand out.
export const LEAST = 5;  // answers before a fact is judged
export const FACTS = 5;  // facts before they can be compared with each other
const TAIL = 0.1;        // this share at either end goes beyond the bar, so that one odd fact doesn't stretch it
const SPAN = { speed: Math.log2(1.5), accuracy: 0.2 }; // the bar never covers less, or chance would look like a weakness

export type View = "speed" | "accuracy";
/** weak and strong: the values at the two ends. Speed: log2 of the time; accuracy: the share of right answers. */
export interface Axis { weak: number; strong: number }
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const place = (v: number, a: Axis) => clamp((v - a.weak) / (a.strong - a.weak));

/** From half to double the target, or from 50% to 100%. */
export const fixed = (view: View, target = 1): Axis => view === "speed" ? { weak: Math.log2(target) + 1, strong: Math.log2(target) - 1 } : { weak: 0.5, strong: 1 };

/** Undefined while there is too little to compare. */
export function zoomed(view: View, values: number[]): Axis | undefined {
  if (values.length < FACTS) return;
  const xs = values.slice().sort((a, b) => a - b);
  const at = (p: number) => { const i = p * (xs.length - 1), k = Math.floor(i); return xs[k] + ((xs[k + 1] ?? xs[k]) - xs[k]) * (i - k); };
  let low = at(TAIL), high = at(1 - TAIL);
  const short = SPAN[view] - (high - low);
  if (short > 0) { low -= short / 2; high += short / 2; }
  if (view === "accuracy" && high > 1) { low = Math.min(low, Math.max(0, low - (high - 1))); high = 1; }
  if (view === "accuracy" && low < 0) { high = Math.min(1, high - low); low = 0; }
  return view === "speed" ? { weak: high, strong: low } : { weak: low, strong: high };
}

export interface NegativeFact { id: string; op: "+" | "-" | "*" | "/"; left: number; right: number }
export interface SignTable { name: string; rows: number[]; cols: number[]; at: Map<string, string> }
const PATTERNS: Record<NegativeFact["op"], [string, number, number][]> = {
  "+": [["−a + b", -1, 1], ["−a + (−b)", -1, -1]],
  "-": [["a − b", 1, 1], ["−a − b", -1, 1], ["a − (−b)", 1, -1], ["−a − (−b)", -1, -1]],
  "*": [["−a × b", -1, 1], ["−a × (−b)", -1, -1]],
  "/": [["−a ÷ b", -1, 1], ["a ÷ (−b)", 1, -1], ["−a ÷ (−b)", -1, -1]],
};
/** One table for each pattern of signs. a + b and b + a are one fact in two cells; a division stands where its multiplication does, its result in front. */
export function signTables(facts: NegativeFact[], op: NegativeFact["op"]): SignTable[] {
  const mine = facts.filter(f => f.op === op), bySize = (xs: Set<number>) => [...xs].sort((a, b) => Math.abs(a) - Math.abs(b));
  return PATTERNS[op].flatMap(([name, left, right]) => {
    const at = new Map<string, string>(), rows = new Set<number>(), cols = new Set<number>();
    const put = (l: number, r: number, id: string) => {
      if (Math.sign(l) !== left || Math.sign(r) !== right) return;
      const row = op === "/" ? l / r : l, key = `${row},${r}`;
      if (at.has(key)) return;
      at.set(key, id); rows.add(row); cols.add(r);
    };
    for (const f of mine) put(f.left, f.right, f.id);
    if (op === "+" || op === "*") for (const f of mine) put(f.right, f.left, f.id);
    return at.size ? [{ name, rows: bySize(rows), cols: bySize(cols), at }] : [];
  });
}
export const signed = (n: number) => String(n).replace("-", "−");
const SIGN = { "+": "+", "-": "−", "*": "×", "/": "÷" };
export const expression = (op: NegativeFact["op"], row: number, col: number) => `${signed(op === "/" ? row * col : row)} ${SIGN[op]} ${col < 0 ? `(${signed(col)})` : col}`;
