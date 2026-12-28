// Turns one group of glyphs into another by moving points along their outlines, as Manim's Transform does.
import { GLYPHS } from "./glyphs.ts";

/** A glyph in place: x and y in em from the token's left end and the baseline, s its size (0.7 in an exponent). */
export interface Glyph { ch: string; x: number; y: number; s: number }
type Loop = Float64Array; // x0, y0, x1, y1, …
interface Shape { outer: Loop[]; holes: Loop[] }

const N = 96, cache = new Map<string, Shape>();
const area = (l: Loop) => { let a = 0; for (let i = 0; i < N; i++) { const j = (i + 1) % N; a += l[2 * i] * l[2 * j + 1] - l[2 * j] * l[2 * i + 1]; } return a / 2; };
const center = (l: Loop) => { let x = 0, y = 0; for (let i = 0; i < N; i++) { x += l[2 * i]; y += l[2 * i + 1]; } return [x / N, y / N]; };
const point = ([x, y]: number[]): Loop => Float64Array.from({ length: 2 * N }, (_, i) => i % 2 ? y : x);

/** One closed outline as a polygon. (The browser's getPointAtLength does this too, but takes a quarter of a second for a step.) */
function corners(d: string): number[][] {
  const out: number[][] = []; let x = 0, y = 0;
  for (const [, c, rest] of d.matchAll(/([MLHVQ])([^A-Z]*)/g)) {
    const n = rest.match(/-?[\d.]+/g)!.map(Number);
    if (c === "Q") for (let i = 0; i < n.length; i += 4) {
      const [a, b, e, f] = n.slice(i, i + 4), x0 = x, y0 = y;
      for (let k = 1; k <= 8; k++) { const t = k / 8, u = 1 - t; out.push([u * u * x0 + 2 * u * t * a + t * t * e, u * u * y0 + 2 * u * t * b + t * t * f]); }
      x = e; y = f;
    } else if (c === "H") for (x of n) out.push([x, y]);
    else if (c === "V") for (y of n) out.push([x, y]);
    else for (let i = 0; i < n.length; i += 2) out.push([x = n[i], y = n[i + 1]]);
  }
  return [...out, out[0]];
}
/** A glyph's outlines as N evenly spaced points each. */
function shape(ch: string): Shape {
  let s = cache.get(ch); if (s) return s;
  const loops = GLYPHS[ch].split(/(?=M)/).map(d => {
    const at = corners(d), run = [0]; for (let i = 1; i < at.length; i++) run.push(run[i - 1] + Math.hypot(at[i][0] - at[i - 1][0], at[i][1] - at[i - 1][1]));
    const l = new Float64Array(2 * N);
    for (let i = 0, j = 0; i < N; i++) {
      const s = run.at(-1)! * i / N; while (run[j + 1] < s) j++;
      const p = (s - run[j]) / (run[j + 1] - run[j] || 1); for (const k of [0, 1]) l[2 * i + k] = (at[j][k] + (at[j + 1][k] - at[j][k]) * p) / 1000;
    }
    return l;
  }).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));
  const sign = Math.sign(area(loops[0]));
  cache.set(ch, s = { outer: loops.filter(l => Math.sign(area(l)) === sign), holes: loops.filter(l => Math.sign(area(l)) !== sign) });
  return s;
}
const place = (l: Loop, g: Glyph) => l.map((v, i) => v * g.s + (i % 2 ? g.y : g.x));

/** Starts b's points where they lie closest to a's, so that the outline does not twist. */
function align(a: Loop, b: Loop): Loop {
  const [ax, ay] = center(a), [bx, by] = center(b); let best = Infinity, at = 0;
  for (let k = 0; k < N; k++) {
    let d = 0;
    for (let i = 0; i < N && d < best; i += 2) { const j = (i + k) % N; d += (a[2 * i] - ax - b[2 * j] + bx) ** 2 + (a[2 * i + 1] - ay - b[2 * j + 1] + by) ** 2; }
    if (d < best) { best = d; at = k; }
  }
  return b.map((_, i) => b[(i + 2 * at) % (2 * N)]);
}

/** One glyph's outline at p, from 0 (`f`) to 1 (`t`), in em. A hole with no partner opens or closes at a point. */
export function morph(f: Glyph, t: Glyph): (p: number) => string {
  const pairs: [Loop, Loop][] = [], F = shape(f.ch), T = shape(t.ch);
  for (const k of ["outer", "holes"] as const) for (let j = 0; j < Math.max(F[k].length, T[k].length); j++) {
    const a = F[k][j] && place(F[k][j], f), b = T[k][j] && place(T[k][j], t);
    pairs.push(a && b ? [a, align(a, b)] : a ? [a, point(center(place(T.outer[0], t)))] : [point(center(place(F.outer[0], f))), b]);
  }
  return p => pairs.map(([a, b]) => { let d = ""; for (let i = 0; i < 2 * N; i += 2) d += `${i ? "L" : "M"}${(a[i] + (b[i] - a[i]) * p).toFixed(4)} ${(a[i + 1] + (b[i + 1] - a[i + 1]) * p).toFixed(4)}`; return d + "Z"; }).join("");
}
/** Which glyph becomes which, in reading order. The shorter side shares: 48 to 50 and 2 is 4 to 5, 4 to 0, 8 to 2. */
export function match<A, B>(from: A[], to: B[]): [A, B][] {
  const n = Math.max(from.length, to.length);
  return Array.from({ length: n }, (_, i) => [from[Math.floor(i * from.length / n)], to[Math.floor(i * to.length / n)]]);
}
