// A line through a few days or weeks, with its first and last value written under it; the others on hover, touch or arrow keys.
import { html, nothing, svg as svgt } from "lit";
import "./chart.css";

/** when, how much, and both in words. */
export interface Point { v: number; value: string; when: string }
export function chart(p: Point[], at: number, move: (i: number) => void) {
  const vs = p.map((x) => x.v), lo = Math.min(...vs), hi = Math.max(...vs), X = (i: number) => (i / (p.length - 1)) * 100, Y = (n: number) => (hi === lo ? 50 : 88 - ((n - lo) / (hi - lo)) * 76);
  const pick = (e: PointerEvent) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); move(Math.max(0, Math.min(p.length - 1, Math.round(((e.clientX - r.left) / r.width) * (p.length - 1))))); };
  const i = at < 0 ? p.length - 1 : at, last = p.at(-1)!;
  return html`<figure class="chart" tabindex="0" role="img" aria-label=${p.map((x) => `${x.when}: ${x.value}`).join(", ")}
      @keydown=${(e: KeyboardEvent) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); move(Math.max(0, Math.min(p.length - 1, i + d))); } }}>
    <div class="area" @pointermove=${pick} @pointerdown=${pick} @pointerleave=${() => move(-1)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${svgt`<path d=${"M" + p.map((x, k) => `${X(k)} ${Y(x.v)}`).join("L")}/>`}${at >= 0 ? svgt`<path class="at" d="M${X(i)} 0V100"/>` : nothing}</svg>
      <i style="left:${X(i)}%;top:${Y(p[i].v)}%"></i>
      ${at >= 0 ? html`<span class="tip body-s" style="left:clamp(84px, ${X(i)}%, calc(100% - 84px))"><b>${p[i].value}</b> ${p[i].when}</span>` : nothing}
    </div>
    <figcaption class="body-m"><span><b>${p[0].value}</b>${p[0].when}</span><span><b>${last.value}</b>${last.when}</span></figcaption></figure>`;
}
