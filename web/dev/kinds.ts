// Try-out page for questions without typing and plots, with hard examples. ?k=<kind or plot>&i=<number>; without i all of that kind.
// &real=<version> shows the built content instead (python content/build.py): every question of that kind, or every plot of a lesson or question; &id=<start of an id>.
// window.K is the list of views on the page, with their variants.
import "@fontsource-variable/roboto-flex";
import "@material/web/button/filled-button.js";
import "@material/web/button/text-button.js";
import "../src/base.css";
import { html, render } from "lit";
import { loadGraph, loadLesson, loadQuestions, type PlotSpec, type Variant } from "../src/data.ts";
import type { QKind } from "../src/engine.ts";
import { checkKind, mountKind, type KindView } from "../src/kinds/index.ts";
import { mountPlot } from "../src/plot.ts";
import { text } from "../src/tex.ts";
import { applyTheme, toggleTheme } from "../src/theme.ts";

applyTheme();
const R = String.raw;
/** <<name:...>> as in content/dsl.py */
const T = (s: string) => { for (;;) { const u = s.replace(/<<(\w+):((?:(?!<<|>>)[^])*)>>/g, (_, n, x) => `\\htmlData{tap=${n}}{${x}}`); if (u === s) return s; s = u; } };
const fig = (f: (x: number) => number, c = 1) => {
  let d = "", pen = false;
  for (let i = 0; i <= 80; i++) { const x = -3 + (6 * i) / 80, y = f(x); if (Math.abs(y) > 3.1) { pen = false; continue; } d += `${pen ? "L" : "M"}${(60 + x * 18).toFixed(1)} ${(60 - y * 18).toFixed(1)}`; pen = true; }
  return `<svg class="fig" viewBox="0 0 120 120" role="img" aria-label="grafik"><path class="g" d="M6 24H114M6 42H114M6 78H114M6 96H114M24 6V114M42 6V114M78 6V114M96 6V114"/><path class="ax" d="M6 60H114M60 6V114"/><path class="c${c}" d="${d}"/></svg>`;
};
const cubic: PlotSpec = { x: [-3, 5], y: [-6, 6], fns: [{ e: R`\frac{x^{3}}{4} - \frac{3 x^{2}}{4} - \frac{9 x}{4} + 2` }] };
const Q: [QKind, any][] = [
  ["mc", { p: R`Turunkan $y = \dfrac{x^2 + 1}{\sqrt{3x - 1}}$.`, o: [R`$y' = \dfrac{2x\sqrt{3x-1} - \dfrac{3(x^2+1)}{2\sqrt{3x-1}}}{3x-1}$`, R`$y' = \dfrac{2x}{\dfrac{3}{2\sqrt{3x-1}}}$`, R`$y' = \dfrac{2x\sqrt{3x-1} + \dfrac{3(x^2+1)}{2\sqrt{3x-1}}}{3x-1}$`, R`Tidak punya turunan karena penyebutnya nol di $x = \tfrac13$, jadi fungsi ini tidak terdefinisi di sana.`], t: ["", "t_quot", "t_quot", ""], m: ["", R`Pembilang dan penyebut diturunkan sendiri-sendiri. Coba $\dfrac{x^2}{x}$: apakah hasilnya $1$?`, "", ""] }],
  ["mc", { p: R`Grafik $f$ naik lalu turun lalu naik. Mana grafik $f'$?`, o: [fig((x) => x * x - 1.5), fig((x) => -x * x + 1.5), fig((x) => x), fig((x) => x * x * x / 3 - x)] }],
  ["tap", { p: R`Ketuk fungsi dalam dari $\cos^3(4x^2 - 2x)$.`, e: T(R`<<all:\cos^{<<p:3>>}\left(<<in:<<a:4x^{<<e:2>>}>> - 2x>>\right)>>`), ok: ["in"], t: { p: "c_decomp" }, m: { p: R`Pangkat $3$ dikerjakan paling akhir, jadi paling luar. Apa yang dimasukkan ke dalam $\cos$?` } }],
  ["tap", { p: R`Ketuk semua faktor yang membuat $f'(x)$ nol.`, e: T(R`f'(x) = \frac{<<a:(x-3)>><<b:e^{-<<k:2x>>}>><<c:x^{<<d:2>>}>>}{<<den:\sqrt{x^2+1}>>}`), ok: ["a", "c"] }],
  ["tap", { p: R`Ketuk turunan dari penyebut.`, e: T(R`\frac{<<n1:(6x^{<<x1:2>>}-4)>><<g:\sqrt{x^{<<x2:3>>}+1}>> - <<f:(2x^{<<x3:3>>}-4x+1)>>\cdot<<dg:\frac{3x^{2}}{2\sqrt{x^{3}+1}}>>}{<<gg:\left(\sqrt{x^{3}+1}\right)^{2}>>}`), ok: ["dg"] }],
  ["flaw", { p: R`Ketuk baris pertama yang salah.`, lines: [R`y = \sin(3x^2) \cdot e^{2x}`, R`y' = \cos(3x^2)\cdot 6x \cdot e^{2x} + \sin(3x^2)\cdot e^{2x}`, R`y' = e^{2x}\left(6x\cos(3x^2) + \sin(3x^2)\right)`, R`y'(0) = e^{0}\left(0\cdot\cos 0 + \sin 0\right) = 0`], ok: 1, fix: R`y' = \cos(3x^2)\cdot 6x \cdot e^{2x} + \sin(3x^2)\cdot 2e^{2x}`, t: "t_chain" }],
  ["order", { p: R`Urutkan langkah mencari nilai maksimum volume.`, items: [R`Tulis volume $V = x^2 h$ dan syarat $x^2 + 4xh = 12$.`, R`Dari syarat, $h = \dfrac{12 - x^2}{4x}$.`, R`Substitusi: $V(x) = 3x - \dfrac{x^3}{4}$.`, R`Turunkan: $V'(x) = 3 - \dfrac{3x^2}{4}$.`, R`$V'(x) = 0$ memberi $x = 2$.`, R`$V''(2) < 0$, jadi maksimum.`] }],
  ["order", { p: R`Susun bukti dengan definisi turunan.`, items: [R`$f'(x) = \lim_{h\to 0}\dfrac{(x+h)^2 - x^2}{h}$`, R`$= \lim_{h\to 0}\dfrac{2xh + h^2}{h}$`, R`$= \lim_{h\to 0}(2x + h)$`, R`$= 2x$`], extra: [R`$= \dfrac{0}{0} = 1$`, R`$= \lim_{h\to 0}\dfrac{h^2}{h}$`] }],
  ["match", { p: "Pasangkan fungsi dengan turunannya.", l: [R`$\sin 2x$`, R`$\ln(x^2+1)$`, R`$\dfrac{1}{x^2}$`, R`$x\,e^{x}$`], r: [R`$2\cos 2x$`, R`$\dfrac{2x}{x^2+1}$`, R`$-\dfrac{2}{x^3}$`, R`$(1+x)e^{x}$`, R`$\dfrac{1}{x^2+1}$`] }],
  ["match", { p: "Pasangkan fungsi dengan grafiknya.", l: [R`$x^2 - 2$`, R`$|x| - 2$`, R`$2\sin x$`], r: [fig((x) => x * x - 2), fig((x) => Math.abs(x) - 2), fig((x) => 2 * Math.sin(x))] }],
  ["signs", { p: R`Isi tanda $f'(x) = 3(x+1)(x-3)$.`, x: ["-1", "3"], rows: [{ l: "f'(x)", s: "+-+", z: "00" }] }],
  ["signs", { p: R`$f(x) = \dfrac{x^2}{x^2-4}$. Isi tabel tandanya.`, x: ["-2", "0", "2"], rows: [{ l: "f'(x)", s: "++--", z: "u0u" }, { l: "f''(x)", s: "+--+", z: "u-u" }] }],
  ["signs", { p: "Empat titik.", x: [R`-\sqrt{3}`, "-1", "1", R`\sqrt{3}`], rows: [{ l: "g'(x)", s: "+-+-+", z: "0u00" }] }],
  ["numline", { p: R`Selesaikan $\dfrac{x-3}{x+2} \ge 0$.`, lo: -6, hi: 6, ok: [[null, -2, false, false], [3, null, true, false]] }],
  ["numline", { p: R`Daerah asal $\sqrt{4 - x}\cdot\ln(x+1)$.`, lo: -8, hi: 10, ok: [[-1, 4, false, true]] }],
  ["numline", { p: R`Selesaikan $(x+2)^2(x-1) \le 0$ untuk $x \ge -4$ dan $x \neq 0$.`, lo: -6, hi: 6, ok: [[-4, 0, true, false], [0, 1, false, true]] }],
  ["graph", { p: R`Seret titik ke minimum lokal $f$.`, g: cubic, task: { t: "point", x: 3, y: -4.75, tol: 0.3 } }],
  ["graph", { p: R`Ketuk kurva di semua titik kritis.`, g: cubic, task: { t: "x", ok: [-1, 3], tol: 0.25 } }],
  ["graph", { p: R`Putar garis sampai menyinggung kurva di $x = 1$.`, g: cubic, task: { t: "slope", at: 1, ok: -3, tol: 0.25 } }],
  ["graph", { p: R`Ketuk selang tempat $f$ naik.`, g: cubic, task: { t: "region", cuts: [-1, 3], ok: [0, 2] } }],
  ["graph", { p: R`Ketuk titik maksimum $\sin x$ pada $[0, 2\pi]$.`, g: { x: [-0.5, 6.8], y: [-1.6, 1.6], pi: 1, fns: [{ e: R`\sin x`, lo: "0", hi: R`2\pi` }] }, task: { t: "x", ok: [Math.PI / 2], tol: 0.27 } }],
];
const plots: [string, PlotSpec][] = [
  ["Garis singgung.", { x: [-3, 3], y: [-2, 4], fns: [{ e: R`\frac{x^{3}}{3} - x + 1`, l: "$y = f(x)$" }], sliders: [{ n: "a", min: -2.5, max: 2.5, step: 0.1, v: -1.6 }], tangent: { fn: 0, at: "a" } }],
  ["Tali busur menuju garis singgung.", { x: [-1, 5], y: [-1, 5], fns: [{ e: R`\frac{x^{2}}{4} + 1` }], pts: [{ x: "2", y: "2", l: "$P$" }], sliders: [{ n: "h", min: -2, max: 2, step: 0.05, v: 1.5 }], secant: { fn: 0, a: "2", h: "h" }, tangent: { fn: 0, at: "2" } }],
  ["Jumlah Riemann.", { x: [-0.5, 4.5], y: [-1, 5], fns: [{ e: R`4 - \frac{\left(x-2\right)^{2}}{1}` }], sliders: [{ n: "n", min: 1, max: 40, step: 1, v: 8 }], rects: { fn: 0, lo: "0", hi: "4", n: "n", at: "l" } }],
  ["Luas antara dua kurva.", { x: [-2, 3], y: [-1, 5], fns: [{ e: "x + 2", l: "$y = x+2$" }, { e: "x^{2}", c: 2, l: "$y = x^2$" }], fill: { fn: 0, g: 1, lo: "-1", hi: "2" }, pts: [{ x: "2", y: "4", l: "$(2, 4)$" }, { x: "-1", y: "1" }] }],
  ["Luas bertanda.", { x: [-7, 7], y: [-2, 2], pi: 1, fns: [{ e: R`\sin x` }], sliders: [{ n: "b", min: 0, max: 2 * Math.PI, step: Math.PI / 12, v: 1.5 * Math.PI }], fill: { fn: 0, lo: "0", hi: "b" } }],
  ["Kutub, lompatan, lubang.", { x: [-5, 5], y: [-5, 5], fns: [{ e: R`\frac{x^{2}}{x^{2}-4}` }, { e: R`\frac{2\left|x\right|}{x}`, c: 2, lo: "-2", hi: "2" }, { e: R`\ln\left(x\right) - 3`, c: 3, dash: 1 }], vlines: ["-2", "2"], hlines: ["1"], pts: [{ x: "1", y: "1", open: 1 }, { x: "1", y: "-2", l: "$f(1)$" }] }],
  ["Tangen dan parameter.", { x: [-4.8, 4.8], y: [-4, 4], pi: 1, fns: [{ e: R`\tan\left(k x\right)` }], sliders: [{ n: "k", min: 0.5, max: 2, step: 0.25, v: 1 }] }],
];

const q = new URLSearchParams(location.search), app = document.getElementById("app")!, K: any[] = (window as any).K = [];
const kind = q.get("k") ?? "mc", only = q.get("i"), seed = Number(q.get("seed") ?? 7);
const real = q.get("real"), id = q.get("id") ?? "";
if (real !== null) {
  const G = await loadGraph(), of = [...G.nodes, ...G.exams].filter((n) => n.id.startsWith(id.split(".")[0]));
  if (kind === "plot") plots.length = 0; else Q.length = 0;
  for (const n of of) {
    if (kind === "plot" && "les" in n && n.les) { const l = await loadLesson(n.id); if (l.g) plots.push([`${n.id}: ${l.idea}`, l.g]); }
    for (const x of n.qs.some((m) => m.kind === kind || kind === "plot") ? await loadQuestions(n.id) : []) {
      const v = x.v[+real % x.v.length];
      if (!x.id.startsWith(id)) continue;
      if (x.kind === kind) Q.push([x.kind, { ...v, p: `${x.id}: ${v.p}` }]);
      else if (kind === "plot" && x.kind !== "graph" && v.g) plots.push([`${x.id}: ${v.p}`, v.g]);
    }
  }
}
const kinds = ["mc", "tap", "flaw", "order", "match", "signs", "numline", "graph", "plot"];
render(html`<div class="bar" style="overflow-x:auto">${kinds.map((k) => html`<md-text-button href="/dev/kinds.html?k=${k}${real === null ? "" : "&real=0"}">${k}</md-text-button>`)}<md-text-button @click=${toggleTheme}>◐</md-text-button></div>
  <main style="padding:8px 16px 80px;display:grid;grid-template-columns:minmax(0,1fr);gap:56px;width:100%;max-width:640px;margin:0 auto"></main>`, app);
const main = app.querySelector("main")!;
const section = (p: string) => { const s = document.createElement("section"); s.style.cssText = "display:grid;gap:20px;grid-template-columns:minmax(0,1fr)"; s.innerHTML = `<p class="title-l" style="line-height:34px"></p><div></div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"></div>`; render(text(p), s.children[0] as HTMLElement); main.append(s); return s; };
if (kind === "plot") plots.forEach(([p, g], i) => { if (only === null || +only === i) K.push(mountPlot(section(p).children[1] as HTMLElement, g)); });
else Q.filter(([k]) => k === kind).forEach(([k, v], i) => {
  if (only !== null && +only !== i) return;
  const s = section(v.p), host = s.children[1] as HTMLElement, foot = s.children[2] as HTMLElement;
  let view: KindView, out = "";
  const check = () => { const x = view.value(); if (x === null) return; view.setDisabled(true); const r = checkKind(k, v as Variant, x); out = JSON.stringify(r); foots(); };
  const foots = () => render(html`<md-filled-button ?disabled=${view.value() === null || !!out} @click=${check}>Jawab</md-filled-button>
    <md-text-button @click=${() => { view.setDisabled(true); view.reveal(); }}>Kunci</md-text-button>
    <md-text-button @click=${() => { const d = view.draft(); mount(); view.set(d); foots(); }}>Muat lagi</md-text-button>
    <md-text-button @click=${mount}>Ulang</md-text-button><code class="body-m" style="overflow-wrap:anywhere">${out} ${JSON.stringify(view.value())}</code>`, foot);
  function mount() { view?.destroy(); out = ""; view = mountKind(host, k, v as Variant, { seed, onChange: foots, onSubmit: check }); K[i] = { get view() { return view; }, v, check, mount }; foots(); }
  mount();
});
