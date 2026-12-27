// mc: choose one option.  flaw: tap the first wrong line of a solution.
import { html, nothing, render } from "lit";
import type { ChoiceVariant, FlawVariant } from "../data.ts";
import { L } from "../i18n.ts";
import { rich, tex } from "../tex.ts";
import { badge, choose, fitter, ic, shuffled, type KindOpts, type KindView, type Mark } from "./ui.ts";

export function mountMc(host: HTMLElement, v: ChoiceVariant, o: KindOpts): KindView {
  const order = o.instant ? v.o.map((_, i) => i).sort((a, b) => (v.o[a] < v.o[b] ? -1 : 1)) : shuffled(v.o.length, o.seed), figs = v.o[0].startsWith("<svg"), shows = v.o.map(rich);
  let sel = -1, off = false, shown = false;
  const pick = (i: number) => { if (off) return; sel = i; draw(); o.onChange(); };
  const mark = (i: number): Mark => (!shown ? "" : i === 0 ? "ok" : i === sel ? "no" : "");
  const draw = () => render(html`<div class="opts ${figs ? "figs" : ""} ${o.instant ? "instant" : ""}" role="radiogroup" aria-label=${L("Pilihan", "Options")} aria-disabled=${off}>
    ${order.map((i, k) => html`<button class="opt" role="radio" aria-checked=${sel === i} data-m=${mark(i)} ?disabled=${off} tabindex=${sel === i || (sel < 0 && !k) ? 0 : -1} @click=${() => { pick(i); if (o.instant) o.onSubmit(); }}>
      <md-ripple ?disabled=${off}></md-ripple><span class=${figs ? "pic" : "fit"}>${shows[i]}</span>${badge(mark(i))}</button>`)}</div>`, host);
  draw();
  const fit = fitter(host), keys = choose(host, { n: order.length, at: () => order.indexOf(sel), pick: (k) => pick(order[k]), submit: o.onSubmit, off: () => off });
  return {
    value: () => (sel < 0 ? null : sel), draft: () => (sel < 0 ? null : sel),
    set(x) { sel = typeof x === "number" && x < order.length ? x : -1; draw(); },
    setDisabled(b) { off = b; draw(); },
    reveal() { shown = off = true; draw(); },
    destroy() { keys(); fit.stop(); },
  };
}

export function mountFlaw(host: HTMLElement, v: FlawVariant, o: KindOpts): KindView {
  const shows = v.lines.map((x) => tex(`\\displaystyle ${x}`)), fix = tex(`\\displaystyle ${v.fix}`);
  let sel = -1, off = false, shown = false;
  const pick = (i: number) => { if (off) return; sel = i; draw(); o.onChange(); };
  const mark = (i: number): Mark => (!shown ? "" : i === v.ok ? "ok" : i === sel ? "no" : "");
  const draw = () => {
    render(html`<div class="lines" role="radiogroup" aria-label=${L("Baris", "Lines")} aria-disabled=${off}>
    ${shows.map((x, i) => html`<button class="line" role="radio" aria-checked=${sel === i} data-m=${mark(i)} ?disabled=${off} tabindex=${sel === i || (sel < 0 && !i) ? 0 : -1} @click=${() => pick(i)}>
      <md-ripple ?disabled=${off}></md-ripple><span class="n" aria-hidden="true">${i + 1}</span>
      <span class="two"><span class="fit one ${shown && i === v.ok ? "old" : ""}">${x}</span>
        ${shown && i === v.ok ? html`<span class="fix"><span class="to" role="img" aria-label=${L("seharusnya", "should be")}>${ic("down")}</span><span class="fit one">${fix}</span></span>` : nothing}</span>${badge(mark(i))}</button>`)}</div>`, host);
    if (shown) fit?.run();
  };
  let fit: ReturnType<typeof fitter> | undefined;
  draw();
  fit = fitter(host);
  const keys = choose(host, { n: v.lines.length, at: () => sel, pick, submit: o.onSubmit, off: () => off });
  return {
    value: () => (sel < 0 ? null : sel), draft: () => (sel < 0 ? null : sel),
    set(x) { sel = typeof x === "number" && x < v.lines.length ? x : -1; draw(); },
    setDisabled(b) { off = b; draw(); },
    reveal() { shown = off = true; draw(); },
    destroy() { keys(); fit!.stop(); },
  };
}
