// The steps of one answer, opened after a mistake: a line per step with its left side already written, and the answer below them.
import "@material/web/ripple/ripple.js";
import { html, nothing, render } from "lit";
import { icon } from "./icon.ts";
import { L } from "./i18n.ts";
import { tex, text } from "./tex.ts";
import { mountMathInput, NUDGE } from "./mathinput.ts";
import type { LineVerdict } from "./lines.ts";
import type { Line } from "./learn/types.ts";
import type { InputVariant } from "./data.ts";
import "./worksheet.css";

/** step: number of the solution step a line stands for; -1: none. name: shown when the step has no left side. */
export interface Row extends Line { step: number; name?: string }
export interface StepsView {
  /** The last one is the answer. */
  lines(): Line[];
  steps(): number[];
  mark(i: number, v: LineVerdict | null): void;
  add(i: number, row: Row): void;
  set(i: number, x: string): void;
  focus(i?: number): void;
  setDisabled(b: boolean): void;
  destroy(): void;
}

export function mountSteps(host: HTMLElement, v: InputVariant, o: { rows: Row[]; onLine(i: number): void; onChange(): void }): StepsView {
  const root = document.createElement("div"), rows = o.rows.map((r) => ({ ...r })), marks = new Map<number, LineVerdict>();
  root.className = "ws"; host.append(root);
  let at = 0, disabled = false, frame = 0;
  const input = mountMathInput(root, v, {
    worksheet: true, onSubmit: () => { if (!disabled) { sync(at); o.onLine(at); } }, onChange: sync,
    onFocus(i) { if (at !== i) { at = i; paint(); } reveal(); },
  });
  function reveal() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { if (!disabled && root.isConnected) input.field(at)?.closest(".mi-item")?.scrollIntoView({ block: "nearest", inline: "nearest" }); });
  }
  function sync(i: number) {
    if (disabled || !rows[i]) return;
    const x = input.values()[i];
    if (x === rows[i].x) return;
    rows[i].x = x;
    if (marks.delete(i)) paint();
    o.onChange();
  }
  const slot = (item: Element, name: string, first = false) => {
    let e = item.querySelector<HTMLElement>("." + name);
    if (!e) { e = document.createElement("div"); e.className = name; if (first) item.prepend(e); else item.append(e); }
    return e;
  };
  function paint() {
    rows.forEach((r, i) => {
      const f = input.field(i), item = f.closest(".mi-item")!, m = marks.get(i), last = i === rows.length - 1, good = m?.kind === "ok" || m?.kind === "done";
      item.classList.toggle("ws-active", i === at); item.classList.toggle("ws-answer", last);
      f.setAttribute("aria-label", `${last ? L("Jawaban", "Answer") : L(`Langkah ${i + 1}`, `Step ${i + 1}`)} ${r.l.replace(/[$\\{}_]/g, "")}`.trim());
      render(r.name ? text(r.name) : nothing, slot(item, "ws-name", true));
      render(r.l || last ? tex(`${r.l}=`) : nothing, slot(item, "ws-label"));
      render(good ? html`<span role="img" aria-label=${L("Benar", "Right")}>${icon("check")}</span>` : nothing, slot(item, "ws-mark"));
      const said = m?.kind === "side" || m?.kind === "ask" ? m.text : m?.kind === "nudge" ? NUDGE[m.code] : m?.kind === "unsure" ? NUDGE.unsure : "";
      const say = slot(item, "ws-feedback"); say.setAttribute("role", "status");
      render(html`${said ? html`<div class="ws-message">${text(said)}</div>` : nothing}${m?.kind === "ask" ? html`<div class="ws-chips">${m.options.map(([t, x]) => html`<button type="button" @click=${() => { f.setValue(x, { silenceNotifications: true }); sync(i); focus(i); }}><md-ripple></md-ripple>${tex(t)}</button>`)}</div>` : nothing}`, say);
    });
  }
  function focus(i = at) { if (disabled) return; at = Math.max(0, Math.min(rows.length - 1, i)); paint(); input.focus(at); reveal(); }
  function refill() { input.resize(rows.length); rows.forEach((r, i) => { const f = input.field(i); if (f.value !== r.x) f.setValue(r.x, { silenceNotifications: true }); }); }
  root.addEventListener("mousedown", (e) => { if ((e.target as Element).closest("button")) e.preventDefault(); }); // the keys stay with the field
  refill(); paint();
  const seen = new ResizeObserver(reveal); seen.observe(root);
  return {
    lines: () => rows.map(({ l, x }) => ({ l, x })), steps: () => rows.map((r) => r.step),
    mark(i, m) { if (!rows[i]) return; if (m) marks.set(i, m); else marks.delete(i); paint(); if (i === at) reveal(); },
    add(i, row) {
      rows.splice(i, 0, { ...row });
      const old = [...marks]; marks.clear(); for (const [j, m] of old) marks.set(j >= i ? j + 1 : j, m);
      refill(); focus(i); o.onChange();
    },
    set(i, x) { rows[i].x = x; refill(); },
    focus,
    setDisabled(b) { disabled = b; input.setDisabled(b); root.inert = b; if (b) { at = -1; paint(); } },
    destroy() { seen.disconnect(); cancelAnimationFrame(frame); input.destroy(); root.remove(); },
  };
}
