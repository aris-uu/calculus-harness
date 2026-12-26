// tap: choose parts of a formula. The part under the finger is found from the glyphs, so that a small exponent is as easy to hit as a bracket.
// Tapping the same place again goes to the part around it.
import { html, nothing, render } from "lit";
import type { TapVariant } from "../data.ts";
import { L } from "../i18n.ts";
import { tex } from "../tex.ts";
import { parts, say } from "./say.ts";
import { badge, fitter, mine, type KindOpts, type KindView, type Mark } from "./ui.ts";

interface Box { x: number; y: number; r: number; b: number }
interface Part { name: string; say: string; up: number; deep: number; box: Box }
const NONE: Box = { x: 0, y: 0, r: 0, b: 0 };
const REACH = 32;   // px around the formula that still count
const SMALL = 26;   // glyphs of parts smaller than this get a head start, so their area grows into their neighbours'

export function mountTap(host: HTMLElement, v: TapVariant, o: KindOpts): KindView {
  const many = v.ok.length > 1;
  const P: Part[] = parts(v.e).map((p) => ({ name: p.name, say: say(p.tex), up: -1, deep: 0, box: NONE }));
  let glyphs: { box: Box; own: number }[] = [];
  let sel = new Set<string>(), hover = -1, focus = 0, off = false, shown = false;

  render(html`<div class="tap" role=${many ? "group" : "radiogroup"} aria-label=${L("Bagian rumus", "Parts of the formula")}><div class="tap-in"><div class="marks"></div><span class="fit f">${tex(`\\displaystyle ${v.e}`)}</span><div class="btns"></div></div></div>`, host);
  const area = host.querySelector<HTMLElement>(".tap")!, inside = host.querySelector<HTMLElement>(".tap-in")!, f = host.querySelector<HTMLElement>(".f")!;
  const found = [...f.querySelectorAll<HTMLElement>(".katex-html [data-tap]")]; // not in reading order: KaTeX puts denominators first
  const els = P.map((p) => found.splice(found.findIndex((e) => e.dataset.tap === p.name), 1)[0]);
  els.forEach((e, i) => { P[i].up = els.indexOf(e.parentElement!.closest<HTMLElement>("[data-tap]")!); P[i].deep = P[i].up < 0 ? 0 : P[P[i].up].deep + 1; });
  const around = (i: number) => { const c: number[] = []; for (; i >= 0; i = P[i].up) c.push(i); return c; };
  const most = Math.max(0, ...P.map((p) => p.deep));

  /** Where everything is, in px from the corner of .tap-in. */
  function measure() {
    const at = inside.getBoundingClientRect(), leaves: { box: Box; el: Element }[] = [];
    const walk = document.createTreeWalker(f.querySelector(".katex-html")!, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), range = document.createRange();
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      let r: DOMRect | undefined, el: Element;
      if (n.nodeType === 3) {
        el = n.parentElement!;
        if (!n.nodeValue!.replace(/[\s\u200b]/g, "") || el.closest(".vlist-s")) continue;
        range.selectNodeContents(n); r = range.getBoundingClientRect();
        const h = r.height; r = new DOMRect(r.x, r.y + h * 0.16, r.width, h * 0.72); // the line box is taller than the letters
      } else {
        el = n as Element;
        if (!el.matches(".frac-line, .hide-tail, .overline-line, .delimsizing svg")) continue;
        r = el.getBoundingClientRect();
      }
      if (r.width > 0.5) leaves.push({ el, box: { x: r.x - at.x, y: r.y - at.y, r: r.right - at.x, b: r.bottom - at.y } });
    }
    glyphs = [];
    const all: Box[] = P.map(() => ({ x: Infinity, y: Infinity, r: -Infinity, b: -Infinity }));
    for (const { el, box } of leaves) {
      const own = els.indexOf(el.closest<HTMLElement>("[data-tap]")!);
      if (own < 0) continue;
      glyphs.push({ box, own });
      for (const i of around(own)) { const a = all[i]; a.x = Math.min(a.x, box.x); a.y = Math.min(a.y, box.y); a.r = Math.max(a.r, box.r); a.b = Math.max(a.b, box.b); }
    }
    P.forEach((p, i) => { const g = 3 + (most - p.deep) * 4, a = all[i]; p.box = a.r < a.x ? NONE : { x: a.x - g, y: a.y - g, r: a.r + g, b: a.b + g }; });
    draw();
  }
  function hit(e: { clientX: number; clientY: number }): number {
    const at = inside.getBoundingClientRect(), x = e.clientX - at.x, y = e.clientY - at.y;
    let best = -1, least = REACH;
    for (const { box: b, own } of glyphs) {
      const w = P[own].box, small = Math.min(w.r - w.x, w.b - w.y) < SMALL ? 7 : 0;
      const d = Math.hypot(Math.max(b.x - x, 0, x - b.r), Math.max(b.y - y, 0, y - b.b)) - small;
      if (d < least || (d === least && P[own].deep > P[best].deep)) { least = d; best = own; }
    }
    return best;
  }
  /** Inner part, then the ones around it; when several are wanted then all of these together, then none. */
  function tapped(i: number) {
    if (off || i < 0) return;
    const c = around(i).map((k) => P[k].name), on = c.filter((n) => sel.has(n));
    const turns = many ? [...c.map((n) => [n]), ...(c.length > 1 ? [c] : []), []] : c.map((n) => [n]);
    const now = turns.findIndex((t) => on.length > 0 && t.length === on.length && t.every((n) => sel.has(n)));
    if (many) c.forEach((n) => sel.delete(n)); else sel.clear();
    const to = turns[(now + 1) % turns.length];
    to.forEach((n) => sel.add(n));
    focus = to.length ? around(i)[c.indexOf(to.at(-1)!)] : i;
    draw(); o.onChange();
  }
  const toggle = (i: number) => {
    if (off) return;
    const n = P[i].name;
    focus = i;
    if (!many) sel = new Set([n]); else if (!sel.delete(n)) sel.add(n);
    draw(); o.onChange();
  };
  const at = (b: Box) => `left:${b.x}px;top:${b.y}px;width:${b.r - b.x}px;height:${b.b - b.y}px`;

  function draw() {
    const marks: [number, Mark][] = P.flatMap((p, i): [number, Mark][] => { const m: Mark = !shown ? "" : v.ok.includes(p.name) ? "ok" : "no"; return m === "ok" || sel.has(p.name) ? [[i, m]] : []; }).sort((a, b) => Number(a[1] === "no") - Number(b[1] === "no")); // the dashed ring stays on top
    const next = !shown && !many && sel.size ? P[focus].up : -1;
    render(html`${hover >= 0 && !sel.has(P[hover].name) && !off ? html`<i class="over" style=${at(P[hover].box)}></i>` : nothing}
      ${next >= 0 ? html`<i class="next" style=${at(P[next].box)}></i>` : nothing}
      ${marks.map(([i, m]) => html`<i class="on" data-m=${m} style=${at(P[i].box)}>${badge(m)}</i>`)}`, host.querySelector<HTMLElement>(".marks")!);
    render(html`${P.map((p, i) => html`<button role=${many ? "checkbox" : "radio"} aria-checked=${sel.has(p.name)} aria-label=${p.say} ?disabled=${off} tabindex=${i === focus ? 0 : -1} style=${at(p.box)}
      @focus=${() => { focus = i; }} @click=${(e: MouseEvent) => { if (!e.detail) { e.stopPropagation(); toggle(i); } }}></button>`)}`, host.querySelector<HTMLElement>(".btns")!);
  }
  const over = (e: PointerEvent) => { if (e.pointerType !== "mouse" || off) return; const i = e.type === "pointerleave" ? -1 : hit(e); area.style.cursor = i < 0 ? "" : "pointer"; if (i !== hover) { hover = i; draw(); } };
  area.addEventListener("click", (e) => { measure(); tapped(hit(e)); }); // measured again: a font may have arrived
  area.addEventListener("pointermove", over);
  area.addEventListener("pointerleave", over);
  // arrows: left and right through the parts, up to the one around, down into it
  const key = (e: KeyboardEvent) => {
    if (off || !mine(e, host)) return;
    if (e.key === "Enter") { if (!sel.size) return; e.preventDefault(); return o.onSubmit(); }
    const n = P.length, i = e.key === "ArrowRight" ? (focus + 1) % n : e.key === "ArrowLeft" ? (focus - 1 + n) % n : e.key === "ArrowUp" ? P[focus].up : e.key === "ArrowDown" ? P.findIndex((p) => p.up === focus) : -2;
    if (i === -2) return;
    e.preventDefault();
    const to = i < 0 ? focus : !sel.size && !host.contains(document.activeElement) ? focus : i;
    focus = to;
    if (many) draw(); else toggle(to);
    host.querySelectorAll<HTMLElement>(".btns button")[to].focus();
  };
  addEventListener("keydown", key);
  const fit = fitter(host, measure);
  const names = () => [...new Set(P.map((p) => p.name))].filter((n) => sel.has(n));
  return {
    value: () => (sel.size ? names() : null), draft: names,
    set(x) { sel = new Set((Array.isArray(x) ? x : []).filter((n) => P.some((p) => p.name === n))); focus = Math.max(0, P.findIndex((p) => sel.has(p.name))); draw(); },
    setDisabled(b) { off = b; hover = -1; area.classList.toggle("off", b); draw(); },
    reveal() { shown = off = true; hover = -1; area.classList.add("off"); draw(); const b = P.find((p) => v.ok.includes(p.name))!.box; if (b.r > area.scrollLeft + area.clientWidth) area.scrollLeft = b.x - 20; },
    destroy() { removeEventListener("keydown", key); fit.stop(); },
  };
}
