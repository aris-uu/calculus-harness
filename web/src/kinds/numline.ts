// numline: mark a set on a number line, the way it is done on paper: put the ends, say for each whether it is included, then shade the parts between them.
// Tap the line for an end, tap an end to open or close it, tap a part to shade it. Dragging along the line does all three at once.
import { html, nothing, render } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { LineVariant } from "../data.ts";
import { L } from "../i18n.ts";
import { tex } from "../tex.ts";
import { joined, type Interval } from "./check.ts";
import { badge, ic, mine, speaker, type KindOpts, type KindView } from "./ui.ts";

interface Dot { id: number; k: number; on: boolean }
const PAD = 30;
const num = (k: number) => String(k).replace("-", "−");
/** The set in interval notation, as LaTeX. */
export const notation = (s: Interval[]) => s.map(([a, b, p, q]) => (a !== null && a === b ? `\\{${a}\\}` : `${p ? "[" : "("}${a ?? "-\\infty"},\\ ${b ?? "\\infty"}${q ? "]" : ")"}`)).join(" \\cup ");

export function mountNumline(host: HTMLElement, v: LineVariant, o: KindOpts): KindView {
  let ids = 0, dots: Dot[] = [], shade = [false], sel = -1, held = -1, cursor = Math.round((v.lo + v.hi) / 2), W = 0, off = false, shown = false;
  const X = (k: number | null, end: 0 | 1 = 0) => (k === null ? (end ? W - 7 : 7) : PAD + ((k - v.lo) / (v.hi - v.lo)) * (W - 2 * PAD));
  const near = (x: number) => Math.max(v.lo + 1, Math.min(v.hi - 1, Math.round(v.lo + ((x - PAD) / (W - 2 * PAD)) * (v.hi - v.lo))));
  const from = (i: number) => dots[i - 1]?.k ?? null, to = (i: number) => dots[i]?.k ?? null;

  function read(): Interval[] {
    return joined([...shade.flatMap((s, i): Interval[] => (s ? [[from(i), to(i), !!dots[i - 1]?.on, !!dots[i]?.on]] : [])), ...dots.filter((d) => d.on).map((d): Interval => [d.k, d.k, true, true])]);
  }
  function write(s: Interval[]) {
    const ends = new Map<number, boolean>();
    for (const [a, b, p, q] of s) { if (a !== null) ends.set(a, p || !!ends.get(a)); if (b !== null) ends.set(b, q || !!ends.get(b)); }
    dots = [...ends].sort((a, b) => a[0] - b[0]).map(([k, on]) => ({ id: ids++, k, on }));
    shade = Array.from({ length: dots.length + 1 }, (_, i) => { const a = from(i) ?? -Infinity, b = to(i) ?? Infinity; return s.some((t) => (t[0] ?? -Infinity) <= a && (t[1] ?? Infinity) >= b); });
  }
  const changed = () => { draw(); o.onChange(); };
  /** Adds an end at k, or finds the one there. */
  function put(k: number): Dot {
    const old = dots.find((d) => d.k === k);
    if (old) return old;
    const d = { id: ids++, k, on: true }, i = dots.filter((x) => x.k < k).length;
    dots.splice(i, 0, d); shade.splice(i, 0, shade[i]);
    return d;
  }
  function drop(id: number) {
    const i = dots.findIndex((d) => d.id === id);
    if (i < 0) return;
    dots.splice(i, 1); shade.splice(i, 2, shade[i] && shade[i + 1]); sel = -1; changed();
  }
  /** Moves an end, but not past its neighbours. */
  function move(d: Dot, k: number) {
    const i = dots.indexOf(d), t = Math.max((dots[i - 1]?.k ?? v.lo) + 1, Math.min((dots[i + 1]?.k ?? v.hi) - 1, k));
    if (t === d.k) return false;
    d.k = t; return true;
  }
  /** Where a part's button goes; a narrow one reaches over its neighbours, so that a finger can hit it. */
  const strip = (i: number) => { const l = X(from(i)) + (i ? 2 : 0), w = X(to(i), 1) - (i < dots.length ? 2 : 0) - l, more = Math.max(0, 44 - w) / 2; return `left:${l - more}px;width:${w + 2 * more}px;padding-inline:${more}px;z-index:${more ? 1 : 0}`; };
  const part = (i: number) => { const a = from(i), b = to(i); return a === null && b === null ? L("semua bilangan", "all numbers") : a === null ? L(`kurang dari ${num(b!)}`, `less than ${num(b!)}`) : b === null ? L(`lebih dari ${num(a)}`, `more than ${num(a)}`) : L(`antara ${num(a)} dan ${num(b)}`, `between ${num(a)} and ${num(b)}`); };

  host.innerHTML = `<div class="nl"><svg aria-hidden="true"></svg><div class="nl-on" role="group"></div></div><div class="nl-foot"><span class="nl-set"></span><span class="nl-del"></span></div>`;
  const area = host.querySelector<HTMLElement>(".nl")!, axis = area.querySelector("svg")!, on = host.querySelector<HTMLElement>(".nl-on")!, foot = host.querySelector<HTMLElement>(".nl-set")!, del = host.querySelector<HTMLElement>(".nl-del")!;
  on.setAttribute("aria-label", L("Garis bilangan", "Number line"));
  const tell = speaker(host);

  function drawAxis() {
    axis.setAttribute("viewBox", `0 0 ${W} 124`);
    const gap = X(v.lo + 1) - X(v.lo), every = [1, 2, 5, 10, 20, 50].find((s) => s * gap >= 21) ?? 100;
    let s = `<path class="ax" d="M8 80H${W - 8}M15 74L8 80L15 86M${W - 15} 74L${W - 8} 80L${W - 15} 86"/>`;
    for (let k = v.lo; k <= v.hi; k++) { const big = k % every === 0; s += `<path class="ax" d="M${X(k).toFixed(1)} ${big ? 74 : 76}V${big ? 86 : 84}"/>` + (big ? `<text x="${X(k).toFixed(1)}" y="112" text-anchor="middle">${num(k)}</text>` : ""); }
    axis.innerHTML = s;
  }
  const seg = (s: Interval, cls: string, y: number) => html`<i class="seg ${cls} ${s[0] === null ? "la" : ""} ${s[1] === null ? "ra" : ""}" style="left:${X(s[0])}px;width:${X(s[1], 1) - X(s[0])}px;top:${y}px"></i>`;
  function draw() {
    if (!W) return;
    const key = (i: number) => (i ? dots[i - 1].id : -1), now = read(), right = joined(v.ok as Interval[]), same = shown && notation(now) === notation(right);
    render(html`
      ${shown ? nothing : repeat(shade, (_, i) => key(i), (s, i) => html`<button class="part" role="checkbox" aria-checked=${s} aria-label=${part(i)} ?disabled=${off} style=${strip(i)}
        @click=${() => { if (off) return; shade[i] = !shade[i]; changed(); }}><span><md-ripple ?disabled=${off}></md-ripple>${ic(s ? "check" : "add")}</span></button>`)}
      ${repeat(shade, (_, i) => key(i), (s, i) => html`<i class="seg own ${s ? "" : "no"} ${shown && !same ? "bad" : ""} ${i ? "" : "la"} ${i < dots.length ? "" : "ra"}" style="left:${X(from(i))}px;width:${X(to(i), 1) - X(from(i))}px"></i>`)}
      <button class="cur" aria-label=${L(`Taruh ujung di ${num(cursor)}`, `Put an end at ${num(cursor)}`)} ?disabled=${off} style="left:${X(cursor)}px" @click=${(e: MouseEvent) => { if (!e.detail) { sel = put(cursor).id; changed(); } }}></button>
      ${repeat(dots, (d) => d.id, (d) => html`<button class="dot ${d.on ? "in" : ""} ${sel === d.id ? "sel" : ""} ${held === d.id ? "held" : ""} ${shown && !same ? "bad" : ""}" role="slider" ?disabled=${off} style="left:${X(d.k)}px"
        aria-label=${L("Ujung", "End")} aria-valuemin=${v.lo + 1} aria-valuemax=${v.hi - 1} aria-valuenow=${d.k} aria-valuetext=${`${num(d.k)}, ${d.on ? L("termasuk", "included") : L("tidak termasuk", "not included")}`}
        @click=${(e: MouseEvent) => { if (!e.detail) { d.on = !d.on; changed(); } }} @focus=${() => { if (sel !== d.id) { sel = d.id; draw(); } }}><i></i><b>${num(d.k)}</b></button>`)}
      ${shown && !same ? html`<div class="key" role="img" aria-label=${L("Jawaban benar", "Right answer")}>${right.map((s) => html`${s[0] !== null && s[0] === s[1] ? nothing : seg(s, "ans", 32)}
        ${s[0] === null ? nothing : html`<i class="end ${s[2] ? "in" : ""}" style="left:${X(s[0])}px"></i>`}${s[1] === null || s[1] === s[0] ? nothing : html`<i class="end ${s[3] ? "in" : ""}" style="left:${X(s[1])}px"></i>`}`)}</div>` : nothing}`, on);
    render(shown ? html`${badge("ok")}${tex(notation(right) || "\\varnothing")}${same ? nothing : html`<span class="own">${badge("no")}${tex(notation(now) || "\\varnothing")}</span>`}` : now.length ? tex(notation(now)) : dots.length || off ? nothing : html`<small>${L("Ketuk garis untuk menaruh ujung", "Tap the line to put an end")}</small>`, foot);
    render(sel >= 0 && !off ? html`<md-icon-button aria-label=${L("Hapus ujung ini", "Remove this end")} title=${L("Hapus ujung ini", "Remove this end")} @click=${() => drop(sel)}>${ic("del")}</md-icon-button>` : nothing, del);
  }
  const ro = new ResizeObserver(() => { const w = area.clientWidth; if (w && w !== W) { W = w; area.classList.add("jump"); drawAxis(); draw(); requestAnimationFrame(() => area.classList.remove("jump")); } });
  ro.observe(area);

  let stop: (() => void) | null = null;
  area.addEventListener("pointerdown", (e) => {
    if (off || e.button || stop || (e.target as Element).closest(".part")) return;
    const left = area.getBoundingClientRect().left, x0 = e.clientX - left;
    const d0 = [...dots].sort((a, b) => Math.abs(X(a.k) - x0) - Math.abs(X(b.k) - x0))[0];
    let d: Dot | undefined = d0 && Math.abs(X(d0.k) - x0) < Math.max(14, (W - 2 * PAD) / (v.hi - v.lo) / 2) ? d0 : undefined, moved = false, other: Dot | undefined;
    const fresh = !d, start = near(x0);
    if (d) { sel = held = d.id; draw(); }
    const onMove = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      const x = m.clientX - left;
      if (!moved) { if (Math.abs(x - x0) < 8) return; moved = true; area.setPointerCapture(e.pointerId); }
      const k = near(x);
      if (fresh && !d) { // a new piece: from where the finger came down to where it is now
        if (k === start) return;
        const i = dots.filter((q) => q.k < start).length;
        if (dots.some((q) => q.k === start) || (dots[i] && k >= dots[i].k) || (i && k <= dots[i - 1].k)) return;
        other = put(start); d = put(k); shade[Math.max(dots.indexOf(other), dots.indexOf(d))] = true;
        sel = held = d.id; changed();
      } else if (d) {
        // a new piece can still turn around its first end
        if (other && Math.sign(k - other.k) === -Math.sign(d.k - other.k)) { const i = dots.indexOf(d), j = dots.indexOf(other), l = Math.min(i, j), a = dots[l - 1]?.k ?? v.lo, b = dots[l + 2]?.k ?? v.hi; if (k > a && k < b) { const t = other.k; dots.splice(l, 2, ...(k < t ? [d, other] : [other, d])); d.k = k; changed(); } }
        else if (k !== other?.k && move(d, k)) changed();
      }
    };
    const onEnd = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      stop!();
      if (m.type === "pointerup" && !moved) {
        if (d) { d.on = !d.on; tell(`${num(d.k)}, ${d.on ? L("termasuk", "included") : L("tidak termasuk", "not included")}`); } else { cursor = start; sel = put(start).id; }
        changed();
        on.querySelector<HTMLElement>(".dot.sel")?.focus({ preventScroll: true });
      } else draw();
    };
    stop = () => { stop = null; held = -1; removeEventListener("pointermove", onMove); removeEventListener("pointerup", onEnd); removeEventListener("pointercancel", onEnd); };
    addEventListener("pointermove", onMove); addEventListener("pointerup", onEnd); addEventListener("pointercancel", onEnd);
  });
  const key = (e: KeyboardEvent) => {
    if (off || !mine(e, host)) return;
    const t = e.target as HTMLElement, d = t.classList.contains("dot") ? dots.find((x) => x.id === sel) : undefined, by = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (e.key === "Enter") { if (t.closest("md-icon-button") || !read().length) return; e.preventDefault(); return o.onSubmit(); }
    if (d && by) { if (move(d, d.k + by)) changed(); }
    else if (d && (e.key === "Delete" || e.key === "Backspace")) { drop(d.id); on.querySelector<HTMLElement>(".cur")!.focus(); }
    else if (by && (t.classList.contains("cur") || !host.contains(t))) { cursor = Math.max(v.lo + 1, Math.min(v.hi - 1, cursor + by)); draw(); on.querySelector<HTMLElement>(".cur")!.focus(); }
    else return;
    e.preventDefault();
  };
  addEventListener("keydown", key);
  return {
    value: () => { const r = read(); return r.length ? r : null; },
    draft: () => (dots.length || shade[0] ? { d: dots.map((d) => [d.k, d.on]), s: [...shade] } : null),
    set(x: any) {
      sel = -1;
      if (Array.isArray(x)) write(joined(x));
      else if (x?.d && x.s?.length === x.d.length + 1) { dots = x.d.map(([k, on]: [number, boolean]) => ({ id: ids++, k, on })); shade = [...x.s]; }
      else { dots = []; shade = [false]; }
      draw();
    },
    setDisabled(b) { stop?.(); off = b; if (b) sel = -1; area.classList.toggle("off", b); draw(); },
    reveal() { stop?.(); shown = off = true; sel = -1; area.classList.add("off"); draw(); },
    destroy() { stop?.(); removeEventListener("keydown", key); ro.disconnect(); },
  };
}
