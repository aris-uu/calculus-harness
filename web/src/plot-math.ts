// The maths behind plot.ts: curves without false joins, ticks, slopes, numbers as they are written. Pure: runs in Node too.
import { evaluate, parse, vars } from "./math.ts";
import { lang } from "./i18n.ts";

export type Env = Record<string, number>;
export interface Expr { at(env: Env): number; deps: Set<string> }
/** A LaTeX expression, ready to be evaluated many times. */
export function compile(latex: string): Expr {
  const a = parse(latex);
  return { at: (env) => evaluate(a, env), deps: vars(a) };
}
/** What a curve is drawn into: ranges and size in px. */
export interface View { x0: number; x1: number; y0: number; y1: number; w: number; h: number }

const FINEST = 11;
/** The curve as unbroken pieces [x, y, x, y, …], broken at poles, jumps and where f has no value. Finer where it bends. */
export function curve(f: (x: number) => number, lo: number, hi: number, v: View): number[][] {
  const kx = v.w / (v.x1 - v.x0), ky = v.h / (v.y1 - v.y0), far = v.y1 - v.y0;
  const out: number[][] = [];
  let run: number[] = [];
  const cut = () => { if (run.length > 2) out.push(run); run = []; };
  const add = (x: number, y: number) => { run.push(x, Math.max(v.y0 - 4 * far, Math.min(v.y1 + 4 * far, y))); };
  /** The last place with a value between a (has one) and b (has none). */
  const edge = (a: number, b: number) => { for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (m === a || m === b) break; if (Number.isFinite(f(m))) a = m; else b = m; } return a; };
  const off = (y: number) => (y > v.y1 + far * 0.1 ? 1 : y < v.y0 - far * 0.1 ? -1 : 0);
  function go(xa: number, ya: number, xb: number, yb: number, d: number) {
    const A = Number.isFinite(ya), B = Number.isFinite(yb);
    if (!A && !B) return cut();
    if (!A) { const e = edge(xb, xa), ye = f(e); cut(); add(e, ye); if (e !== xb) go(e, ye, xb, yb, Math.max(d, 4)); return; }
    if (!B) { const e = edge(xa, xb), ye = f(e); if (e !== xa) go(xa, ya, e, ye, Math.max(d, 4)); cut(); return; }
    if (off(ya) && off(ya) === off(yb)) return add(xb, yb);
    const xm = (xa + xb) / 2, ym = f(xm);
    if (Number.isFinite(ym) && Math.abs(ym - (ya + yb) / 2) * ky < 0.3 && (d > 0 || Math.abs(f(xa + (xb - xa) * 0.27) - ya - (yb - ya) * 0.27) * ky < 0.3)) return add(xb, yb);
    if (d >= FINEST) { if (Math.abs(yb - ya) * ky > 4) { cut(); add(xb, yb); } else add(xb, yb); return; }
    go(xa, ya, xm, ym, d + 1);
    go(xm, ym, xb, yb, d + 1);
  }
  const n = Math.max(6, Math.min(220, Math.ceil(((hi - lo) * kx) / 4)));
  let x = lo, y = f(lo);
  if (Number.isFinite(y)) add(x, y);
  for (let i = 1; i <= n; i++) {
    const xb = i === n ? hi : lo + ((hi - lo) * i) / n, yb = f(xb);
    go(x, y, xb, yb, 0);
    x = xb; y = yb;
  }
  cut();
  return out;
}

/** Slope of f at x, or null where there is no tangent (corner, jump, vertical, no value). */
export function slopeAt(f: (x: number) => number, x: number, size = 1): number | null {
  const h = 1e-5 * size, y = f(x), r = (f(x + h) - y) / h, l = (y - f(x - h)) / h;
  if (!Number.isFinite(r) || !Number.isFinite(l) || Math.abs(r - l) > 1e-2 * (1 + Math.abs(r) + Math.abs(l)) || Math.abs(r) > 1e4) return null;
  if (Math.abs(r) > 20 && Math.abs((f(x + h / 8) - y) / (h / 8)) > 1.5 * Math.abs(r)) return null; // still growing: vertical
  return (r + l) / 2;
}
/** Riemann sum: left edges and heights of the rectangles. */
export function riemann(f: (x: number) => number, lo: number, hi: number, n: number, at: "l" | "r" | "m") {
  const k = Math.max(1, Math.min(400, Math.round(n))), dx = (hi - lo) / k;
  const y = Array.from({ length: k }, (_, i) => f(lo + dx * (i + (at === "l" ? 0 : at === "r" ? 1 : 0.5))));
  return { dx, y, sum: y.reduce((s, v) => s + v, 0) * dx };
}

/** 1, 2 or 5 times a power of ten: the smallest that leaves at least `least` px between ticks. */
export function tick(range: number, px: number, least: number): number {
  const raw = (range * least) / px, p = 10 ** Math.floor(Math.log10(raw));
  return p * [1, 2, 5, 10].find((m) => m * p >= raw * (1 - 1e-9))!;
}
export const PI_STEPS = [Math.PI / 6, Math.PI / 4, Math.PI / 2, Math.PI, 2 * Math.PI, 5 * Math.PI, 10 * Math.PI];
export const piTick = (range: number, px: number, least: number) => PI_STEPS.slice(1).find((s) => (s * px) / range >= least) ?? 20 * Math.PI;
export function ticks(lo: number, hi: number, step: number): number[] {
  const out: number[] = [];
  for (let k = Math.ceil(lo / step - 1e-9); k * step <= hi + step * 1e-9; k++) out.push(k ? k * step : 0);
  return out;
}
/** The step for dragging: as large as possible, but fine enough to land within tol. */
export function snapStep(tol: number, pi = false): number {
  if (pi) return [2, 4, 6, 12, 24, 48].map((d) => Math.PI / d).find((s) => s <= tol * (1 + 1e-9)) ?? Math.PI / 96;
  const p = 10 ** Math.floor(Math.log10(tol) + 1e-9);
  return p * [5, 2.5, 1].find((m) => m * p <= tol * (1 + 1e-9))!;
}
export const snap = (x: number, s: number) => { const k = Math.round(x / s); return k ? Number((k * s).toPrecision(12)) : 0; };

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** x as p/q of π in lowest terms, q up to 12; null if it is not one. */
export function ofPi(x: number): [number, number] | null {
  for (const q of [1, 2, 3, 4, 6, 8, 12]) { const p = (x / Math.PI) * q; if (Math.abs(p - Math.round(p)) < 1e-6) { const r = Math.round(p), g = gcd(Math.abs(r), q) || 1; return [r / g, q / g]; } }
  return null;
}
/** π/2, −3π/4, as plain text. */
export function piText(x: number): string {
  const r = ofPi(x);
  if (!r) return num(x);
  const [p, q] = r;
  return p === 0 ? "0" : `${p < 0 ? "−" : ""}${Math.abs(p) === 1 ? "" : Math.abs(p)}π${q === 1 ? "" : `/${q}`}`;
}
/** A number as it is written here: comma, real minus. digits: exactly this many; without it as many as it needs, at most 4. */
export function num(x: number, digits?: number): string {
  if (!Number.isFinite(x)) return "–";
  let s = digits === undefined ? String(Number(x.toFixed(4))) : x.toFixed(digits);
  if (Number(s) === 0) s = s.replace("-", "");
  return s.replace("-", "−").replace(".", lang === "en" ? "." : ",");
}
/** Decimals that show every value of a slider with this step. */
export const digitsOf = (step: number) => { for (let d = 0; d < 4; d++) if (Math.abs(step * 10 ** d - Math.round(step * 10 ** d)) < 1e-6) return d; return 2; };
