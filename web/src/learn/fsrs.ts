// FSRS-7, https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm
// Port of the model (including rounding, curve endpoints and default weights) in
// https://github.com/open-spaced-repetition/ts-fsrs/tree/v6.0.1/packages/fsrs/src/models/fsrs-7
// Elapsed time and interval are fractional days. No fuzz or separate learning steps.
/*
MIT License

Copyright (c) 2026 Open Spaced Repetition

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import type { Attempt } from "./types.ts";

export type Rating = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy
export interface Memory { stability: number; stabilityFast: number; difficulty: number }
const w = [
  0.1104, 2.2395, 3.9221, 11.7841, 6.1686, 0.6457, 3.6807,
  1.9795, 0, 1.3826, 0.7024, 0.5999, 0.8146, 0.6398, 1,
  1.3207, 0.6707, 3.8668, 0.4416, 0.0934, 1.8631, 0.6162, 1.0869,
  0.1567, 0.0801, 0.2421, 0.9464, 0.1433, 0.7145, 0, 0.5667, 0.3734, 0.5333, 0.3048,
];
const max = 36500;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const round = (n: number) => Math.round(n * 1e8) / 1e8;
const bounded = (s: number, f: number, d: number): Memory => ({
  stability: clamp(round(s), 0.0001, max), stabilityFast: clamp(round(f), 0.0001, max), difficulty: clamp(round(d), 1, 10),
});
const initialD = (grade: Rating) => w[4] - Math.exp(w[5] * (grade - 1)) + 1;

// Prepare the two power curves once for all iterations of the interval solver.
function curve({ stability: s, stabilityFast: f, difficulty: d }: Memory) {
  const fastDecay = -clamp(w[23] * f ** (w[33] - 0.3), 0.01, 0.95), slowDecay = -w[24];
  const fastScale = (Math.exp(Math.min(60, Math.log(w[25]) / fastDecay)) - 1) / f;
  const slowScale = (w[26] ** (1 / slowDecay) - 1) * Math.exp((d - 5) * (w[32] - 0.3)) / s;
  const wf = w[27] * f ** -w[29], ws = w[28] * s ** w[30] * Math.exp((d - 5) * (w[31] - 0.5));
  return (days: number) => {
    const t = Math.max(0, days), a = 1 + fastScale * t, b = 1 + slowScale * t;
    const fast = a ** fastDecay, slow = b ** slowDecay;
    return {
      fast, recall: (wf * fast + ws * slow) / (wf + ws) * 0.99998 + 0.00001,
      derivative: (wf * fastDecay * fast * fastScale / a + ws * slowDecay * slow * slowScale / b) / (wf + ws) * 0.99998,
    };
  };
}
export const retrievability = (m: Memory, days: number) => curve(m)(days).recall;

export function interval(m: Memory): number {
  const target = 0.9, at = curve(m);
  // Newton steps in log time. Fall back to bisection near the bounds.
  let x = Math.log(Math.max(m.stability, m.stabilityFast));
  for (let i = 0; i < 7; i++) {
    x = clamp(x, Math.log(1 / 86400), Math.log(max));
    const t = Math.exp(x), { recall, derivative } = at(t);
    x -= clamp((recall - target) / Math.min(t * derivative, -1e-12), -4, 4);
  }
  const days = Math.min(max, Math.exp(x));
  if (Math.abs(at(days).recall - target) <= 0.001) return days;
  let lo = 0, hi = max;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (at(mid).recall > target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export function review(previous: Memory | null, days: number, grade: Rating): Memory {
  if (!previous) return bounded(w[grade - 1], 0.8 * w[grade - 1], initialD(grade));
  const { fast, recall } = curve(previous)(days), d = previous.difficulty;
  function next(s: number, r: number, i: number) {
    if (grade === 1) return Math.min(s, w[i + 3] * ((s + 1) ** w[i + 4] - 1) * Math.exp((1 - r) * w[i + 5]));
    const scale = grade === 2 ? w[i + 6] : grade === 4 ? w[i + 7] : 1;
    return s * (1 + Math.exp(w[i] - 1.5) * (11 - d) * s ** -w[i + 1] * (Math.exp((1 - r) * w[i + 2]) - 1) * scale);
  }
  const s = next(previous.stability, recall, 7), f = next(previous.stabilityFast, fast, 15);
  const delta = -w[6] * (grade - 3) * (grade === 1 ? recall + 0.1 : 1);
  return bounded(s, grade === 1 ? Math.min(f, 0.8 * s) : f, 0.01 * initialD(4) + 0.99 * (d + (10 - d) * delta / 9));
}

// Application policy. A first full miss takes precedence over a later correction.
// An answer corrected before submission has first=right and tries>1.
export function rating(a: Attempt, pace?: number): Rating {
  if (a.first !== "right" || a.out !== "right") return 1;
  if (a.help || a.tries > 1 || a.ms > 2 * (pace ?? 30000)) return 2;
  return pace && a.ms > 0 && a.ms < 0.65 * pace ? 4 : 3;
}
