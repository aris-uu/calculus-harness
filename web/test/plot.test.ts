import { test } from "node:test";
import assert from "node:assert/strict";
import { compile, curve, digitsOf, num, ofPi, piText, riemann, slopeAt, snap, snapStep, tick, ticks, type View } from "../src/plot-math.ts";
const V: View = { x0: -5, x1: 5, y0: -5, y1: 5, w: 340, h: 340 };
const f = (s: string) => { const c = compile(s); return (x: number) => c.at({ x }); };
const R = String.raw;
const ends = (p: number[][]) => p.map((s) => [s[0], s.at(-2)!]);
const close = (a: number, b: number, e = 1e-3) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);

test("a smooth curve is one piece, close to the function everywhere", () => {
  const p = curve(f(R`\sin\left(3x\right)\cdot 4`), -5, 5, V);
  assert.equal(p.length, 1);
  let worst = 0;
  for (let i = 2; i < p[0].length; i += 2) { const x = (p[0][i] + p[0][i - 2]) / 2; worst = Math.max(worst, Math.abs((p[0][i + 1] + p[0][i - 1]) / 2 - 4 * Math.sin(3 * x)) * 34); }
  assert.ok(worst < 1.5, `${worst} px off`);
  assert.ok(p[0].length < 4000);
});
test("gaps at poles, jumps and outside the domain", () => {
  const pole = curve(f(R`\frac{1}{x-1}`), -5, 5, V);
  assert.equal(pole.length, 2);
  close(pole[0].at(-2)!, 1, 0.01); close(pole[1][0], 1, 0.01);
  assert.ok(pole[0].at(-1)! < -5 && pole[1][1] > 5, "both sides leave the plot");
  assert.equal(curve(f(R`\frac{x^{2}}{x^{2}-4}`), -5, 5, V).length, 3);
  assert.equal(curve(f(R`\tan x`), -5, 5, V).length, 5); // poles at ±π/2 and ±3π/2
});
test("jumps", () => {
  const p = curve(Math.floor, -2, 2, V);
  assert.deepEqual(ends(p).map(([a, b]) => [Math.round(a) + 0, Math.round(b) + 0]).slice(0, 4), [[-2, -1], [-1, 0], [0, 1], [1, 2]]);
  for (const s of p) for (let i = 3; i < s.length; i += 2) assert.equal(s[i], s[1]);
  assert.equal(curve(f(R`\frac{\left|x\right|}{x}`), -5, 5, V).length, 2);
});
test("domain edges are reached", () => {
  const p = curve(f(R`\sqrt{x-0.123}`), -5, 5, V);
  assert.equal(p.length, 1); close(p[0][0], 0.123, 1e-4); close(p[0][1], 0, 0.02);
  const l = curve(f(R`\ln x`), -5, 5, V);
  assert.equal(l.length, 1); assert.ok(l[0][1] < -5);
});
test("steep but unbroken, and a hole that is not a break to the eye", () => {
  assert.equal(curve(f(R`\sqrt[3]{x}`), -5, 5, V).length, 1);
  assert.equal(curve(f(R`x^{5} - 20 x`), -5, 5, V).length, 1);
  const p = curve(f(R`\frac{x^{2}-1}{x-1}`), -5, 5, V);
  if (p.length === 2) close(p[0].at(-2)!, p[1][0], 1e-3);
});
test("slopes, and none at a corner, jump or vertical tangent", () => {
  close(slopeAt(f("x^{3}"), 2)!, 12); close(slopeAt(f(R`\sin x`), 0)!, 1);
  assert.equal(slopeAt(f(R`\left|x\right|`), 0), null);
  assert.equal(slopeAt(f(R`\sqrt[3]{x}`), 0), null);
  assert.equal(slopeAt(f(R`\sqrt{x}`), 0), null);
  assert.equal(slopeAt(Math.floor, 1), null);
});
test("Riemann sums", () => {
  assert.equal(riemann((x) => x, 0, 4, 4, "l").sum, 6); assert.equal(riemann((x) => x, 0, 4, 4, "r").sum, 10); assert.equal(riemann((x) => x, 0, 4, 4, "m").sum, 8);
  close(riemann((x) => x * x, 0, 3, 400, "m").sum, 9, 0.001);
});
test("ticks, steps and numbers", () => {
  assert.equal(tick(10, 340, 34), 1); assert.equal(tick(12, 340, 34), 2); assert.equal(tick(1, 340, 34), 0.1);
  assert.deepEqual(ticks(-2.5, 2.2, 1), [-2, -1, 0, 1, 2]);
  assert.equal(snapStep(0.3), 0.25); assert.equal(snapStep(0.1), 0.1); close(snapStep(0.27, true), Math.PI / 12, 1e-9);
  for (const t of [0.05, 0.07, 0.2, 0.5, 1, 3]) assert.ok(snapStep(t) <= t + 1e-9);
  assert.equal(snap(0.30000001, 0.1), 0.3); assert.equal(Object.is(snap(-0.01, 0.1), 0), true);
  assert.deepEqual(ofPi(-0.75 * Math.PI), [-3, 4]); assert.equal(ofPi(1), null);
  assert.equal(piText(Math.PI / 2), "π/2"); assert.equal(piText(-Math.PI), "−π"); assert.equal(piText(0), "0"); assert.equal(piText(1.5 * Math.PI), "3π/2");
  assert.equal(num(-1.5), "−1,5"); assert.equal(num(-0.0001, 2), "0,00"); assert.equal(num(2, 2), "2,00"); assert.equal(num(NaN), "–");
  assert.equal(digitsOf(0.25), 2); assert.equal(digitsOf(1), 0); assert.equal(digitsOf(0.1), 1);
});
