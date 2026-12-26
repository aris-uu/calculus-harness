// Interactive plot: axes, curves, sliders, tangent and secant lines, areas, Riemann rectangles, and the graph questions (point, x, slope, region).
// Drawn in real pixels as SVG. Everything knows which sliders it depends on, so a moving slider redraws only what changes, once per frame.
import "./plot.css";
import { render } from "lit";
import type { GraphTask, PlotSpec } from "./data.ts";
import { L } from "./i18n.ts";
import { say, sayText } from "./kinds/say.ts";
import { regions } from "./kinds/check.ts";
import { badge, frame, mine, type Mark } from "./kinds/ui.ts";
import { compile, curve, digitsOf, num, ofPi, piText, piTick, riemann, slopeAt, snap, snapStep, tick, ticks, type Env, type Expr, type View } from "./plot-math.ts";
import { tex, text } from "./tex.ts";

export interface PlotView {
  set(slider: string, v: number): void;
  destroy(): void;
  /** Only with a task. value: null until the student has done something. */
  value(): unknown | null;
  setValue(x: unknown): void;
  setDisabled(b: boolean): void;
  reveal(): void;
}
const NS = "http://www.w3.org/2000/svg", M = 12;
const s = (tag: string, cls: string, up?: Element) => { const e = document.createElementNS(NS, tag); e.setAttribute("class", cls); up?.append(e); return e; };
const h = (tag: string, cls: string, up?: Element) => { const e = document.createElement(tag); e.className = cls; up?.append(e); return e; };
const at = (e: HTMLElement, x: number, y: number) => { e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; };
let uid = 0;

export function mountPlot(host: HTMLElement, g: PlotSpec, o: { task?: GraphTask; onChange?(value: unknown): void } = {}): PlotView {
  const id = `p${++uid}`, env: Env = {}, task = o.task;
  const root = h("div", "plot", host), box = h("div", "plot-box", root);
  const pic = s("svg", "plot-svg", box) as SVGSVGElement, over = h("div", "plot-over", box);
  pic.setAttribute("role", "img");
  pic.innerHTML = `<defs><clipPath id="${id}c"><rect/></clipPath>
    <pattern id="${id}h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="hatch" d="M0 0V8"/></pattern></defs>`;
  const clip = pic.querySelector("clipPath rect")!, back = s("g", "", pic), inside = s("g", "", pic);
  inside.setAttribute("clip-path", `url(#${id}c)`);
  const bands = s("g", "bands", inside), fills = s("g", "", inside), axes = s("g", "axes", pic), lines = s("g", "", inside), curves = s("g", "", inside), marks = s("g", "", pic);
  for (const x of g.sliders ?? []) env[x.n] = x.v;

  // ---- places ----
  const [x0, x1] = g.x, [y0, y1] = g.y;
  let W = 0, H = 0, V: View = { x0, x1, y0, y1, w: 1, h: 1 };
  const X = (x: number) => M + ((x - x0) / (x1 - x0)) * (W - 2 * M), Y = (y: number) => H - M - ((y - y0) / (y1 - y0)) * (H - 2 * M);
  const Xi = (p: number) => x0 + ((p - M) / (W - 2 * M)) * (x1 - x0), Yi = (p: number) => y0 + ((H - M - p) / (H - 2 * M)) * (y1 - y0);
  const kx = () => (W - 2 * M) / (x1 - x0), ky = () => (H - 2 * M) / (y1 - y0);
  const ratio = Math.max(0.62, Math.min(1, (y1 - y0) / (x1 - x0)));
  box.style.maxWidth = `${Math.round(Math.min(560, 440 / ratio))}px`;

  // ---- what is drawn: `on` says which sliders matter ----
  const jobs: { on: Set<string>; run(): void }[] = [];
  const job = (on: Iterable<string>, run: () => void) => { jobs.push({ on: new Set([...on].filter((n) => n in env)), run }); };
  const e = (x: string | number): Expr => compile(String(x)); // the content writes some limits as plain numbers
  const fns = (g.fns ?? []).map((f) => {
    const c = e(f.e), lo = f.lo === undefined ? null : e(f.lo), hi = f.hi === undefined ? null : e(f.hi);
    const here: Env = Object.create(env);
    const y = (x: number) => { here.x = x; return c.at(here); };
    /** With its domain: no value outside. */
    const fx = (x: number) => ((lo && x < lo.at(env) - 1e-9) || (hi && x > hi.at(env) + 1e-9) ? NaN : y(x));
    return { ...f, y, fx, lo, hi, deps: [...c.deps, ...(lo?.deps ?? []), ...(hi?.deps ?? [])], px: [] as number[][] };
  });
  const path = (pieces: number[][]) => pieces.map((p) => { let d = ""; for (let i = 0; i < p.length; i += 2) d += `${i ? "L" : "M"}${p[i].toFixed(1)} ${p[i + 1].toFixed(1)}`; return d; }).join("");
  const toPx = (pieces: number[][]) => pieces.map((p) => p.map((v, i) => (i % 2 ? Y(v) : X(v))));

  function drawAxes() {
    const sx = g.pi ? piTick(x1 - x0, W, 40) : tick(x1 - x0, W, 34), sy = tick(y1 - y0, H, 30);
    const ax = Math.min(Math.max(0, y0), y1), ay = Math.min(Math.max(0, x0), x1), bx = Y(ax), by = X(ay);
    const gx = ticks(Xi(0), Xi(W), sx), gy = ticks(Yi(H), Yi(0), sy);
    back.innerHTML = `<path class="grid" d="${gx.map((x) => `M${X(x).toFixed(1)} 0V${H}`).join("")}${gy.map((y) => `M0 ${Y(y).toFixed(1)}H${W}`).join("")}"/>`;
    let t = `<path class="ax" d="M0 ${bx.toFixed(1)}H${W - 3}M${by.toFixed(1)} ${H}V3"/><path class="tip" d="M${W - 1} ${bx.toFixed(1)}l-9 -4.5v9zM${by.toFixed(1)} 1l-4.5 9h9z"/>`;
    const low = bx < H - (g.pi ? 34 : 24), right = by < 30, dy = Math.max(1, Math.ceil(-Math.log10(sy) - 1e-9)) * (sy < 1 ? 1 : 0), dx = Math.max(1, Math.ceil(-Math.log10(sx) - 1e-9)) * (sx < 1 ? 1 : 0);
    for (const x of gx) {
      const px = X(x);
      if (Math.abs(px - by) < 1 ? !(Math.abs(ay) > 1e-9) : px < 14 || px > W - 26) continue;
      t += `<path class="tk" d="M${px.toFixed(1)} ${(bx - 3).toFixed(1)}v6"/>`;
      const r = g.pi ? ofPi(x) : null;
      if (r && r[1] > 1) { // a fraction, stacked
        const y = low ? bx + 15 : bx - 24, wide = Math.abs(r[0]) > 9 ? 9 : Math.abs(r[0]) > 1 ? 7.5 : 5;
        t += `<text x="${px}" y="${y}">${Math.abs(r[0]) > 1 ? Math.abs(r[0]) : ""}π</text><path class="fr" d="M${px - wide} ${y + 3.5}h${2 * wide}"/><text x="${px}" y="${y + 15}">${r[1]}</text>${r[0] < 0 ? `<text x="${px - wide - 5}" y="${y + 7.5}">−</text>` : ""}`;
      } else t += `<text x="${px}" y="${low ? bx + 16 : bx - 8}">${g.pi ? piText(x) : num(x, dx || undefined)}</text>`;
    }
    for (const y of gy) {
      const py = Y(y);
      if (Math.abs(py - bx) < 1 ? !(Math.abs(ax) > 1e-9) : py < 22 || py > H - 8) continue;
      t += `<path class="tk" d="M${(by - 3).toFixed(1)} ${py.toFixed(1)}h6"/><text class="${right ? "st" : "en"}" x="${right ? by + 8 : by - 8}" y="${py + 4}">${num(y, dy || undefined)}</text>`;
    }
    t += `<text class="nm" x="${W - 10}" y="${low || bx > H - 14 ? bx - 10 : bx + 20}">x</text><text class="nm" x="${by + (by > W - 20 ? -14 : 14)}" y="14">y</text>`;
    axes.innerHTML = t;
  }

  // areas and rectangles, under the curves
  if (g.fill) {
    const { fn, g: gn, lo, hi } = g.fill, f = fns[fn], k = gn == null ? null : fns[gn], a = e(lo), b = e(hi);
    const up = s("path", "area", fills), down = s("path", "area neg", fills), hatch = s("path", "", fills), ends = s("path", "ends", fills);
    hatch.setAttribute("fill", `url(#${id}h)`);
    job([...f.deps, ...(k?.deps ?? []), ...a.deps, ...b.deps], () => {
      const p = a.at(env), q = b.at(env), l = Math.min(p, q), r = Math.max(p, q), pieces = r > l ? curve(f.y, l, r, V) : [];
      const area = (cut: (y: number) => number) => toPx(pieces.map((c) => {
        const back: number[] = [];
        const top = c.map((v, i) => (i % 2 ? cut(v) : v));
        for (let i = c.length - 2; i >= 0; i -= 2) { const z = k ? k.y(c[i]) : 0; back.push(c[i], Number.isFinite(z) ? Math.max(y0 - 9 * (y1 - y0), Math.min(y1 + 9 * (y1 - y0), z)) : 0); }
        return [...top, ...back];
      })).map((c) => path([c]) + "Z").join("");
      if (k) up.setAttribute("d", area((y) => y));
      else { up.setAttribute("d", area((y) => Math.max(0, y))); const n = area((y) => Math.min(0, y)); down.setAttribute("d", n); hatch.setAttribute("d", n); }
      ends.setAttribute("d", [l, r].map((x) => `M${X(x).toFixed(1)} ${Y(k ? k.y(x) : 0).toFixed(1)}V${Y(f.y(x)).toFixed(1)}`).filter((d) => !d.includes("NaN")).join(""));
    });
  }
  let sum = NaN;
  if (g.rects) {
    const { fn, lo, hi, n, at: where } = g.rects, f = fns[fn], a = e(lo), b = e(hi), c = e(n), p = s("path", "rects", fills);
    job([...f.deps, ...a.deps, ...b.deps, ...c.deps], () => {
      const l = a.at(env), r = riemann(f.y, l, b.at(env), c.at(env), where), z = Y(0);
      sum = r.sum;
      p.classList.toggle("thin", r.dx * kx() < 7);
      p.setAttribute("d", r.y.map((y, i) => (Number.isFinite(y) ? `M${X(l + i * r.dx).toFixed(1)} ${z.toFixed(1)}V${Y(y).toFixed(1)}H${X(l + (i + 1) * r.dx).toFixed(1)}V${z.toFixed(1)}Z` : "")).join(""));
    });
  }
  for (const [list, up] of [[g.vlines, true], [g.hlines, false]] as const) for (const x of list ?? []) {
    const c = e(x), l = s("path", "asym", lines);
    job(c.deps, () => { const v = c.at(env); l.setAttribute("d", !Number.isFinite(v) ? "" : up ? `M${X(v).toFixed(1)} 0V${H}` : `M0 ${Y(v).toFixed(1)}H${W}`); });
  }
  for (const f of fns) {
    const p = s("path", `fn c${f.c ?? 1}${f.dash ? " dash" : ""}`, curves);
    job(f.deps, () => {
      const lo = Math.max(Xi(0), f.lo?.at(env) ?? -Infinity), hi = Math.min(Xi(W), f.hi?.at(env) ?? Infinity);
      f.px = hi > lo ? toPx(curve(f.y, lo, hi, V)) : [];
      p.setAttribute("d", path(f.px));
    });
  }

  // ---- labels keep clear of the curves and of each other ----
  const labels: { el: HTMLElement; w: number; h: number; spots(): [number, number][]; was: number; box?: number[] }[] = [];
  const label = (t: string, cls: string, spots: () => [number, number][]) => { const el = h("div", `plot-l ${cls}`, over); render(text(t), el); labels.push({ el, w: 0, h: 0, spots, was: 0 }); };
  const DIRS = [[1, -1], [-1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [1, 0], [-1, 0]];
  const measure = () => { for (const l of labels) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } };
  function place() {
    for (const l of labels) {
      let best = Infinity, bx = 0, by = 0, pick = 0;
      l.box = undefined;
      l.spots().forEach(([px, py], k) => DIRS.forEach(([dx, dy], j) => {
        const x = px + dx * (dx && dy ? 7 : 11) - (dx < 0 ? l.w : dx ? 0 : l.w / 2), y = py + dy * (dx && dy ? 5 : 10) - (dy < 0 ? l.h : dy ? 0 : l.h / 2);
        let c = j * 0.2 + k * 0.5 - (l.was === k * 8 + j ? 2 : 0);
        c += 40 * (Math.max(0, 4 - x) + Math.max(0, x + l.w - W + 4) + Math.max(0, 4 - y) + Math.max(0, y + l.h - H + 4)) / 10;
        for (const f of fns) for (const p of f.px) for (let i = 0; i < p.length; i += 2) if (p[i] > x - 3 && p[i] < x + l.w + 3 && p[i + 1] > y - 1 && p[i + 1] < y + l.h + 1) c += 1.5;
        for (const q of labels) if (q.box && x < q.box[2] && x + l.w > q.box[0] && y < q.box[3] && y + l.h > q.box[1]) c += 30;
        if (Math.abs(y + l.h / 2 - Y(0)) < l.h / 2 + 2) c += 1;
        if (Y(0) + 11 > y && Y(0) + 11 < y + l.h) c += 2;
        if (c < best) { best = c; bx = x; by = y; pick = k * 8 + j; }
      }));
      l.el.hidden = best === Infinity;
      l.was = pick; l.box = [bx, by, bx + l.w, by + l.h];
      at(l.el, bx, by);
    }
  }
  fns.forEach((f) => {
    if (f.l) label(f.l, `c${f.c ?? 1}`, () => {
      const all = f.px.flatMap((p) => Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], p[2 * i + 1]] as [number, number])).filter(([x, y]) => x > 24 && x < W - 24 && y > 24 && y < H - 16);
      return [0.92, 0.75, 0.08, 0.25, 0.5].map((q) => all[Math.floor(q * all.length)]).filter(Boolean);
    });
  });

  // ---- points, tangent, secant ----
  /** Points that move a slider when dragged. */
  const grips: { el: HTMLElement; pos(): [number, number] }[] = [];
  const slider = (n: string) => g.sliders?.find((x) => x.n === n);
  const grip = (cls: string, pos: () => [number, number], to: (x: number) => void) => {
    const el = h("div", `plot-grip ${cls}`, over);
    el.setAttribute("aria-hidden", "true"); // the slider does the same for the keyboard and screen readers
    drag(el, (px) => to(Xi(px)));
    grips.push({ el, pos });
  };
  (g.pts ?? []).forEach((p) => {
    const x = e(p.x), y = e(p.y), c = s("circle", `pt${p.open ? " open" : ""}`, marks);
    c.setAttribute("r", p.open ? "5" : "5.5");
    let P: [number, number] = [0, 0];
    job([...x.deps, ...y.deps], () => { P = [X(x.at(env)), Y(y.at(env))]; const ok = P.every(Number.isFinite) && P[1] > -9 && P[1] < H + 9; c.setAttribute("visibility", ok ? "visible" : "hidden"); if (ok) { c.setAttribute("cx", P[0].toFixed(1)); c.setAttribute("cy", P[1].toFixed(1)); } });
    if (p.l) label(p.l, "", () => (P.every(Number.isFinite) && P[1] > -9 && P[1] < H + 9 ? [P] : []));
    if (slider(p.x)) grip("", () => P, (v) => set(p.x, v));
  });
  /** A line through (x, y) with slope m, right across the plot. */
  const across = (x: number, y: number, m: number) => `M${X(Xi(0)).toFixed(1)} ${Y(y + m * (Xi(0) - x)).toFixed(1)}L${X(Xi(W)).toFixed(1)} ${Y(y + m * (Xi(W) - x)).toFixed(1)}`;
  const span = (x1 - x0) / 10;
  let mt: number | null = null, ms: number | null = null;
  if (g.tangent) {
    const { fn, at: a } = g.tangent, f = fns[fn], c = e(a), l = s("path", "tan", lines), p = s("circle", "pt c2", marks);
    p.setAttribute("r", "6");
    let P: [number, number] = [0, 0];
    job([...f.deps, ...c.deps], () => {
      const x = c.at(env), y = f.fx(x);
      mt = Number.isFinite(y) ? slopeAt(f.y, x, span) : null; P = [X(x), Y(y)];
      l.setAttribute("d", mt === null ? "" : across(x, y, mt));
      p.setAttribute("visibility", Number.isFinite(P[1]) ? "visible" : "hidden");
      if (Number.isFinite(P[1])) { p.setAttribute("cx", P[0].toFixed(1)); p.setAttribute("cy", P[1].toFixed(1)); }
    });
    if (slider(a)) grip("c2", () => P, (v) => set(a, v));
  }
  if (g.secant) {
    const { fn, a, h: dh } = g.secant, f = fns[fn], ca = e(a), ch = e(dh), l = s("path", "sec", lines), legs = s("path", "legs", lines), dots = [0, 1].map(() => { const c = s("circle", "pt c3", marks); c.setAttribute("r", "6"); return c; });
    let P: [number, number] = [0, 0], Q: [number, number] = [0, 0];
    job([...f.deps, ...ca.deps, ...ch.deps], () => {
      const x = ca.at(env), d = ch.at(env), y = f.fx(x), z = f.fx(x + d);
      ms = Math.abs(d) > 1e-9 && Number.isFinite(y) && Number.isFinite(z) ? (z - y) / d : null; // with h = 0 there is no line
      P = [X(x), Y(y)]; Q = [X(x + d), Y(z)];
      l.setAttribute("d", ms === null ? "" : across(x, y, ms));
      legs.setAttribute("d", ms === null ? "" : `M${P[0].toFixed(1)} ${P[1].toFixed(1)}H${Q[0].toFixed(1)}V${Q[1].toFixed(1)}`);
      [P, Q].forEach((p, i) => { dots[i].setAttribute("visibility", Number.isFinite(p[1]) ? "visible" : "hidden"); if (Number.isFinite(p[1])) { dots[i].setAttribute("cx", p[0].toFixed(1)); dots[i].setAttribute("cy", p[1].toFixed(1)); } });
    });
    if (slider(a)) grip("c3", () => P, (v) => set(a, v));
    if (slider(dh)) grip("c3", () => Q, (v) => set(dh, v - ca.at(env)));
  }

  // ---- numbers under the plot ----
  const read = h("div", "plot-read", root), reads: (() => void)[] = [];
  const readout = (cls: string, name: string, spoken: string, get: () => number | null) => {
    const r = h("span", `plot-r ${cls}`, read);
    if (cls) r.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 28 8" aria-hidden="true"><path class="${cls}" d="M2 4H26"/></svg>`);
    render(tex(`${name} =`), h("span", "", r));
    const n = h("span", "plot-n", r);
    reads.push(() => { const v = get(), t = v === null ? "–" : num(v, 2); if (n.textContent !== t) n.textContent = t; });
    said.push(() => `${spoken} ${n.textContent}`);
  };
  const said: (() => string)[] = [];
  if (g.tangent) readout("tan", "m", L("Kemiringan garis singgung", "Slope of the tangent"), () => mt);
  if (g.secant) readout("sec", "\\dfrac{\\Delta y}{\\Delta x}", L("Kemiringan tali busur", "Slope of the secant"), () => ms);
  if (g.rects && [...e(g.rects.n).deps].some((n) => n in env)) readout("", "\\sum f(x_i)\\,\\Delta x", L("Jumlah luas persegi panjang", "Sum of the rectangles"), () => sum);

  // ---- sliders ----
  const sliders = new Map((g.sliders ?? []).map((x) => {
    const row = h("label", "plot-s", root), name = h("span", "plot-v", row), n = `${x.n === "theta" || x.n === "th" ? "\\theta" : x.n}`;
    render(tex(`${n} =`), h("span", "", name));
    const val = h("span", "plot-n", name), box = h("span", "sl", row);
    const count = Math.round((x.max - x.min) / x.step), dig = digitsOf(x.step), pi = !!ofPi(x.step) && dig === 2;
    const show = (v: number) => (pi ? piText(v) : num(v, dig));
    val.style.minWidth = `${Math.max(show(x.min).length, show(x.max).length, show(x.min + x.step).length) * 0.56 + 0.1}em`;
    box.innerHTML = `<input type="range" min="0" max="${count}" step="1"><i class="l"></i><i class="r"></i>${count <= 12 ? Array.from({ length: count + 1 }, (_, i) => `<i class="st" style="--q:${i / count}"></i>`).join("") : `<i class="st" style="--q:1"></i>`}<i class="th"></i>`;
    const inp = box.querySelector("input")!;
    inp.setAttribute("aria-label", say(n));
    inp.addEventListener("input", () => set(x.n, x.min + +inp.value * x.step));
    const draw = () => {
      const k = (env[x.n] - x.min) / x.step, p = Math.max(0, Math.min(1, k / count));
      if (+inp.value !== Math.round(k)) inp.value = String(Math.round(k));
      box.style.setProperty("--p", String(p)); val.textContent = show(env[x.n]);
      box.querySelectorAll<HTMLElement>(".st").forEach((d) => d.classList.toggle("on", +d.style.getPropertyValue("--q") <= p));
    };
    return [x.n, { x, count, inp, draw, show }] as const;
  }));

  // ---- drawing ----
  let dirty: Set<string> | null = null, all = true;
  const quiet = { t: 0 };
  function draw() {
    if (!W) return;
    for (const j of jobs) if (all || (dirty && [...j.on].some((n) => dirty!.has(n)))) j.run();
    if (all || dirty) { place(); reads.forEach((f) => f()); grips.forEach(({ el, pos }) => { const [x, y] = pos(), ok = Number.isFinite(y) && y > -20 && y < H + 20; el.hidden = !ok; if (ok) at(el, x, y); }); }
    for (const [n, sl] of sliders) if (all || dirty?.has(n)) sl.draw();
    T?.draw();
    if (all || dirty) { clearTimeout(quiet.t); quiet.t = window.setTimeout(speak, all ? 0 : 250); }
    dirty = null; all = false;
  }
  const soon = frame(draw);
  function set(n: string, v: number) {
    const sl = sliders.get(n);
    if (sl) { v = Math.max(sl.x.min, Math.min(sl.x.max, v)); v = Number((sl.x.min + Math.round((v - sl.x.min) / sl.x.step) * sl.x.step).toPrecision(12)); }
    if (env[n] === v) return;
    env[n] = v; (dirty ??= new Set()).add(n); soon();
  }
  function speak() {
    const v = (x: number) => (g.pi ? piText(x) : num(x));
    pic.setAttribute("aria-label", [
      L("Grafik", "Graph") + (fns.length ? " " + fns.map((f) => `${f.l ? sayText(f.l) + ": " : ""}y = ${say(f.e)}`).join("; ") : ""),
      L(`x dari ${v(x0)} sampai ${v(x1)}, y dari ${num(y0)} sampai ${num(y1)}`, `x from ${v(x0)} to ${v(x1)}, y from ${num(y0)} to ${num(y1)}`),
      ...(g.pts ?? []).map((p) => `${p.l ? sayText(p.l) : L("titik", "point")} (${v(e(p.x).at(env))}; ${num(e(p.y).at(env))})${p.open ? L(" kosong", " open") : ""}`),
      ...said.map((f) => f()),
    ].join(". "));
    for (const { inp, x, show } of sliders.values()) inp.setAttribute("aria-valuetext", [show(env[x.n]), ...said.map((f) => f())].join(". "));
  }
  function resize() {
    const w = box.clientWidth;
    if (!w || w === W) return;
    W = w; H = Math.round(w * ratio);
    V = { x0, x1, y0, y1, w: W - 2 * M, h: H - 2 * M };
    box.style.height = `${H}px`;
    pic.setAttribute("viewBox", `0 0 ${W} ${H}`);
    clip.setAttribute("width", String(W)); clip.setAttribute("height", String(H));
    measure(); drawAxes(); all = true; draw();
  }

  /** Follows a finger or mouse from el, in px of the plot. tap: it did not move. */
  function drag(el: HTMLElement | SVGElement, move: (x: number, y: number) => void, end?: (tap: boolean, x: number, y: number) => void) {
    el.addEventListener("pointerdown", ((ev: PointerEvent) => {
      if (ev.button || T?.off) return;
      ev.preventDefault(); ev.stopPropagation();
      const r = box.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(el).transform);
      const dx = el === pic || !m.e ? 0 : m.e - (ev.clientX - r.left), dy = el === pic || !m.e ? 0 : m.f - (ev.clientY - r.top); // keep the finger where it took hold
      let far = false;
      el.setPointerCapture(ev.pointerId); el.classList.add("held");
      (el as HTMLElement).focus?.({ preventScroll: true });
      const go = (q: PointerEvent) => { if (!far && Math.hypot(q.clientX - ev.clientX, q.clientY - ev.clientY) < 4) return; far = true; move(q.clientX - r.left + dx, q.clientY - r.top + dy); };
      const up = (q: PointerEvent) => { el.classList.remove("held"); el.removeEventListener("pointermove", go as any); el.removeEventListener("pointerup", up as any); el.removeEventListener("pointercancel", up as any); end?.(!far && q.type === "pointerup", q.clientX - r.left, q.clientY - r.top); };
      el.addEventListener("pointermove", go as any); el.addEventListener("pointerup", up as any); el.addEventListener("pointercancel", up as any);
    }) as any);
  }

  // ---- questions on the plot ----
  interface Task { draw(): void; off: boolean; value(): unknown | null; set(x: any): void; reveal(): void; key?(ev: KeyboardEvent): boolean }
  const changed = () => { T!.draw(); o.onChange?.(T!.value()); };
  const inv = (x: number, y: number) => [Math.max(x0, Math.min(x1, Xi(x))), Math.max(y0, Math.min(y1, Yi(y)))] as const;
  /** A mark at a point: a ring with a tick or a cross once the answer is shown. */
  const spot = (cls: string) => { const el = h("div", `plot-m ${cls}`, over); el.innerHTML = "<i></i><b></b>"; return el; };
  const badged = (el: HTMLElement, m: Mark) => { el.dataset.m = m; render(badge(m), el.querySelector("b")!); };
  const tag = (cls: string) => h("div", `plot-tag ${cls}`, over);
  const step = task && "tol" in task ? { x: snapStep(Math.min(task.tol, (g.pi ? Math.PI / 4 : tick(x1 - x0, 330, 34) / 2)), !!g.pi), y: snapStep(Math.min(task.tol, tick(y1 - y0, 330, 34) / 2)) } : { x: 1, y: 1 };
  const xs = (x: number) => (g.pi ? piText(x) : num(x));
  /** Tapping the plot itself. Panning the page stays possible. */
  const onTap = (f: (x: number, y: number) => void) => pic.addEventListener("click", (ev) => { if (T?.off) return; const r = box.getBoundingClientRect(); f(ev.clientX - r.left, ev.clientY - r.top); });
  const arrows = (ev: KeyboardEvent): [number, number] | null => { const k = ev.shiftKey ? 5 : 1; return ({ ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, k], ArrowDown: [0, -k] } as Record<string, [number, number]>)[ev.key] ?? null; };

  function pointTask(t: Extract<GraphTask, { t: "point" }>): Task {
    let P = [snap((x0 + x1) / 2, step.x), snap((y0 + y1) / 2, step.y)], done = false, shown = false;
    if (Math.abs(P[0] - t.x) <= t.tol * 2 && Math.abs(P[1] - t.y) <= t.tol * 2) P = [snap(x0 + (x1 - x0) * 0.25, step.x), snap(y0 + (y1 - y0) * 0.75, step.y)];
    const guide = s("path", "guide", marks), el = h("button", "plot-h", over), tx = tag("x"), ty = tag("y"), key = spot("key"), keyGuide = s("path", "guide ok", marks), kx = tag("x ok"), ky = tag("y ok");
    el.innerHTML = "<i></i><b></b>";
    const put = (x: number, y: number) => { P = [snap(Math.max(x0, Math.min(x1, x)), step.x), snap(Math.max(y0, Math.min(y1, y)), step.y)]; done = true; changed(); };
    drag(el, (x, y) => put(...inv(x, y)));
    onTap((x, y) => { put(...inv(x, y)); el.focus({ preventScroll: true }); });
    const legs = (x: number, y: number) => `M${X(x).toFixed(1)} ${Y(y).toFixed(1)}V${H}M${X(x).toFixed(1)} ${Y(y).toFixed(1)}H0`;
    const tags = (a: HTMLElement, b: HTMLElement, x: number, y: number) => { a.textContent = xs(x); b.textContent = num(y); at(a, Math.max(a.offsetWidth / 2 + 2, Math.min(W - a.offsetWidth / 2 - 2, X(x))), H); at(b, 0, Math.max(12, Math.min(H - 12, Y(y)))); };
    return {
      off: false,
      draw() {
        const right = Math.abs(P[0] - t.x) <= t.tol + 1e-9 && Math.abs(P[1] - t.y) <= t.tol + 1e-9, both = shown && !(done && right);
        el.classList.toggle("new", !done); (el as HTMLButtonElement).disabled = this.off;
        el.hidden = shown && !done;
        el.setAttribute("aria-label", L(`Titik (${xs(P[0])}; ${num(P[1])})`, `Point (${xs(P[0])}; ${num(P[1])})`));
        at(el, X(P[0]), Y(P[1])); badged(el, !shown ? "" : right ? "ok" : "no");
        const see = done && !both;
        guide.setAttribute("d", see ? legs(P[0], P[1]) : ""); tx.hidden = ty.hidden = !see; if (see) tags(tx, ty, P[0], P[1]);
        key.hidden = kx.hidden = ky.hidden = !both; keyGuide.setAttribute("d", both ? legs(t.x, t.y) : "");
        if (both) { at(key, X(t.x), Y(t.y)); badged(key, "ok"); tags(kx, ky, t.x, t.y); }
      },
      value: () => (done ? [...P] : null),
      set(x) { done = Array.isArray(x) && x.length === 2; if (done) P = [...x]; },
      reveal() { shown = true; },
      key(ev) { const d = arrows(ev); if (!d) return false; put(P[0] + d[0] * step.x, P[1] + d[1] * step.y); el.focus({ preventScroll: true }); return true; },
    };
  }

  function xTask(t: Extract<GraphTask, { t: "x" }>): Task {
    interface Hit { x: number; el: HTMLButtonElement; tag: HTMLElement; line: SVGElement }
    let on: Hit[] = [], shown = false, cur = snap((x0 + x1) / 2, step.x);
    const yOf = (x: number) => { const y = fns.map((f) => f.fx(x)).find(Number.isFinite) ?? 0; return Math.max(y0, Math.min(y1, y)); };
    const caret = h("button", "plot-cur", over) as HTMLButtonElement;
    const clear = (p: Hit) => { p.el.remove(); p.tag.remove(); p.line.remove(); on = on.filter((q) => q !== p); };
    const make = (x: number, cls = ""): Hit => {
      const p: Hit = { x, el: h("button", `plot-h ${cls}`, over) as HTMLButtonElement, tag: tag(`x ${cls}`), line: s("path", `guide ${cls}`, marks) };
      p.el.innerHTML = "<i></i><b></b>";
      if (!cls) drag(p.el, (px) => { const q = snap(inv(px, 0)[0], step.x); if (q !== p.x && !on.some((r) => r !== p && Math.abs(r.x - q) < step.x / 2)) { p.x = q; changed(); } }, (tap) => { if (tap) { clear(p); changed(); } });
      return p;
    };
    const toggle = (x: number) => { const p = on.find((q) => Math.abs(q.x - x) < step.x / 2); if (p) clear(p); else on.push(make(x)); changed(); };
    onTap((px, py) => {
      let best = 44, x = inv(px, py)[0]; // near the curve: the place on the curve, not straight below the finger
      for (const p of fns.flatMap((f) => f.px)) for (let i = 0; i < p.length; i += 2) { const d = Math.hypot(p[i] - px, p[i + 1] - py); if (d < best) { best = d; x = Xi(p[i]); } }
      cur = snap(Math.max(x0, Math.min(x1, x)), step.x); toggle(cur);
    });
    const show = (p: Hit, m: Mark) => {
      const x = X(p.x), y = Y(yOf(p.x));
      at(p.el, x, y); badged(p.el, m); p.tag.textContent = xs(p.x); at(p.tag, Math.max(p.tag.offsetWidth / 2 + 2, Math.min(W - p.tag.offsetWidth / 2 - 2, x)), H);
      p.line.setAttribute("d", `M${x.toFixed(1)} ${y.toFixed(1)}V${H}`);
    };
    const keys: Hit[] = [];
    return {
      off: false,
      draw() {
        const good = (p: Hit) => t.ok.some((x) => Math.abs(x - p.x) <= t.tol + 1e-9);
        for (const p of on) { show(p, !shown ? "" : good(p) ? "ok" : "no"); p.el.disabled = this.off; p.el.setAttribute("aria-label", `x = ${xs(p.x)}`); p.el.title = this.off ? "" : L("Hapus", "Remove"); p.tag.hidden = shown && !good(p); p.line.classList.toggle("no", shown && !good(p)); }
        keys.forEach((p) => show(p, "ok"));
        at(caret, X(cur), 0); caret.disabled = this.off; caret.setAttribute("aria-label", L(`Tandai x = ${xs(cur)}`, `Mark x = ${xs(cur)}`));
      },
      value: () => (on.length ? on.map((p) => p.x).sort((a, b) => a - b) : null),
      set(x) { [...on].forEach(clear); on = (Array.isArray(x) ? x : []).map((q: number) => make(q)); },
      reveal() { if (shown) return; shown = true; for (const x of t.ok) if (!on.some((p) => Math.abs(p.x - x) <= t.tol + 1e-9)) { const p = make(x, "key"); p.el.disabled = true; p.el.setAttribute("aria-label", `x = ${xs(x)}`); keys.push(p); } },
      key(ev) {
        const p = on.find((q) => q.el === document.activeElement), d = arrows(ev);
        if (p && (ev.key === "Delete" || ev.key === "Backspace")) { clear(p); changed(); caret.focus(); return true; }
        if (ev.key === " ") { if (p) { cur = p.x; clear(p); changed(); } else if (document.activeElement === caret) toggle(cur); else return false; caret.focus({ preventScroll: true }); return true; }
        if (!d || !d[0]) return false;
        if (p) { p.x = snap(Math.max(x0, Math.min(x1, p.x + d[0] * step.x)), step.x); changed(); } else { cur = snap(Math.max(x0, Math.min(x1, cur + d[0] * step.x)), step.x); this.draw(); caret.focus({ preventScroll: true }); }
        return true;
      },
    };
  }

  function slopeTask(t: Extract<GraphTask, { t: "slope" }>): Task {
    const y = fns[0].y(t.at), st = snapStep(t.tol), most = 24 * ((y1 - y0) / (x1 - x0));
    let m = Math.abs(t.ok) <= 2 * t.tol ? snap(ky() > 0 ? (y1 - y0) / (x1 - x0) : 1, st) || st : 0, done = false, shown = false;
    const right = s("path", "turn ok", lines), line = s("path", "turn", lines), mid = s("circle", "pt c2", marks), ends = [h("button", "plot-h turn", over), h("button", "plot-h turn", over)] as HTMLButtonElement[], key = spot("key");
    mid.setAttribute("r", "6");
    ends.forEach((el) => { el.innerHTML = "<i></i><b></b>"; });
    readout("turn", "m", L("Kemiringan garis", "Slope of the line"), () => m);
    const r = read.lastElementChild as HTMLElement, rk = h("span", "plot-r", read), rb = h("b", "", r);
    r.prepend(rb); rk.hidden = true;
    const to = (px: number, py: number) => {
      const dx = (px - X(t.at)) / kx(), dy = -(py - Y(y)) / ky();
      if (Math.hypot(px - X(t.at), py - Y(y)) < 12) return;
      const q = Math.abs(dx) < 1e-9 ? Math.sign(dy) * most : dy / dx;
      m = snap(Math.max(-most, Math.min(most, q)), st); done = true; changed();
    };
    ends.forEach((el) => drag(el, to));
    onTap((x, y) => { to(x, y); ends[1].focus({ preventScroll: true }); });
    /** Where along the line, d to the left (−1) or right (1), a handle fits in the plot. */
    const hold = (k: number, d: number): [number, number] => {
      const ux = kx(), uy = -k * ky(), l = Math.hypot(ux, uy), cx = X(t.at), cy = Y(y), pad = 22;
      const lim = (c: number, u: number, size: number) => (Math.abs(u) < 1e-9 ? Infinity : ((u > 0 ? size - pad : pad) - c) / u);
      const q = Math.max(30, Math.min(Math.min(W, H) * 0.36, lim(cx, (d * ux) / l, W), lim(cy, (d * uy) / l, H)));
      return [cx + (q * d * ux) / l, cy + (q * d * uy) / l];
    };
    return {
      off: false,
      draw() {
        const ok = Math.abs(m - t.ok) <= t.tol + 1e-9, both = shown && !(done && ok);
        line.setAttribute("d", shown && !done ? "" : across(t.at, y, m)); line.classList.toggle("no", shown && !ok); line.classList.toggle("ok", shown && ok);
        right.setAttribute("d", both ? across(t.at, y, t.ok) : "");
        mid.setAttribute("cx", X(t.at).toFixed(1)); mid.setAttribute("cy", Y(y).toFixed(1));
        ends.forEach((el, i) => { at(el, ...hold(m, i ? 1 : -1)); el.disabled = this.off; el.hidden = shown && (i === 0 || !done); el.setAttribute("aria-label", L(`Kemiringan ${num(m)}`, `Slope ${num(m)}`)); el.tabIndex = i ? 0 : -1; });
        badged(ends[1], !shown ? "" : ok ? "ok" : "no");
        key.hidden = !both; if (both) { at(key, ...hold(t.ok, -1)); badged(key, "ok"); }
        rb.dataset.m = !shown ? "" : ok ? "ok" : "no"; render(badge(rb.dataset.m as Mark), rb); r.hidden = shown && !done;
        reads.forEach((f) => f());
        if (both && rk.hidden) { rk.hidden = false; const b = h("b", "", rk); render(badge("ok"), b); render(tex("m ="), h("span", "", rk)); h("span", "plot-n", rk).textContent = num(t.ok, 2); }
      },
      value: () => (done ? m : null),
      set(x) { done = typeof x === "number"; if (done) m = x; },
      reveal() { shown = true; },
      key(ev) { const d = arrows(ev); if (!d) return false; m = snap(Math.max(-most, Math.min(most, m + (d[0] || d[1]) * st)), st); done = true; changed(); ends[1].focus({ preventScroll: true }); return true; },
    };
  }

  function regionTask(t: Extract<GraphTask, { t: "region" }>): Task {
    const R = regions(g.x, t.cuts), on = new Set<number>();
    let shown = false;
    const els = R.map(([a, b], i) => {
      const el = h("button", "plot-b", over) as HTMLButtonElement, band = s("path", "", bands), hatch = s("path", "", bands);
      hatch.setAttribute("fill", `url(#${id}h)`);
      el.setAttribute("role", "checkbox"); el.innerHTML = "<b></b>";
      el.setAttribute("aria-label", L(`x dari ${xs(a)} sampai ${xs(b)}`, `x from ${xs(a)} to ${xs(b)}`));
      el.addEventListener("click", () => { if (!on.delete(i)) on.add(i); changed(); });
      return { el, band, hatch };
    }), cuts = s("path", "cuts", lines);
    return {
      off: false,
      draw() {
        cuts.setAttribute("d", R.slice(1).map(([a]) => `M${X(a).toFixed(1)} 0V${H}`).join(""));
        els.forEach(({ el, band, hatch }, i) => {
          const l = i ? X(R[i][0]) : 0, r = i < R.length - 1 ? X(R[i][1]) : W, ok = t.ok.includes(i), has = on.has(i), m: Mark = !shown ? "" : ok ? "ok" : has ? "no" : "";
          el.style.left = `${l}px`; el.style.width = `${r - l}px`; el.disabled = this.off; el.setAttribute("aria-checked", String(has)); badged(el, shown ? m : has ? "ok" : "");
          el.dataset.m = m; el.classList.toggle("on", has);
          const d = `M${l.toFixed(1)} 0H${r.toFixed(1)}V${H}H${l.toFixed(1)}Z`, fill = shown ? ok : has;
          band.setAttribute("class", `band${fill ? " on" : ""}`); band.setAttribute("d", d); hatch.setAttribute("d", fill ? d : "");
        });
      },
      value: () => (on.size ? [...on].sort((a, b) => a - b) : null),
      set(x) { on.clear(); if (Array.isArray(x)) x.forEach((i) => { if (i >= 0 && i < R.length) on.add(i); }); },
      reveal() { shown = true; },
      key(ev) {
        const d = arrows(ev), i = els.findIndex((x) => x.el === document.activeElement);
        if (!d || !d[0]) return false;
        els[i < 0 ? 0 : Math.max(0, Math.min(els.length - 1, i + Math.sign(d[0])))].el.focus(); return true;
      },
    };
  }

  const T: Task | null = !task ? null : task.t === "point" ? pointTask(task) : task.t === "x" ? xTask(task) : task.t === "slope" ? slopeTask(task) : regionTask(task);
  if (T) root.classList.add("task", task!.t);
  read.hidden = !read.children.length;
  const key = (ev: KeyboardEvent) => { if (T && !T.off && mine(ev, host) && !(ev.target as Element).matches?.("input") && T.key?.(ev)) ev.preventDefault(); };
  if (T) addEventListener("keydown", key);

  const ro = new ResizeObserver(resize);
  ro.observe(box); resize();
  const fonts = () => { measure(); all = true; soon(); };
  document.fonts?.ready.then(fonts); document.fonts?.addEventListener("loadingdone", fonts);
  return {
    set: (n, v) => set(n, v),
    destroy() { ro.disconnect(); soon.stop(); clearTimeout(quiet.t); removeEventListener("keydown", key); document.fonts?.removeEventListener("loadingdone", fonts); root.remove(); },
    value: () => T?.value() ?? null,
    setValue(x) { T?.set(x); if (W) T?.draw(); },
    setDisabled(b) { if (T) { T.off = b; root.classList.toggle("off", b); if (W) T.draw(); } },
    reveal() { if (T) { T.off = true; T.reveal(); root.classList.add("off", "shown"); if (W) T.draw(); } },
  };
}
