import { html, nothing, render } from "lit";
import type { InputVariant } from "../../src/data.ts";
import type { Line } from "../../src/learn/types.ts";
import type { LineVerdict } from "../../src/lines.ts";
import { mountMathInput, type MathInput } from "../../src/mathinput.ts";
import { icon } from "../../src/icon.ts";
import { tex, text } from "../../src/tex.ts";
export function mountWorksheet(host: HTMLElement, v: InputVariant, o: { lines?: Line[]; live: boolean; onLine(i: number): void; onChange(): void }) {
  const sides = v.w?.vals?.map(([l]) => l) ?? [(v.l?.[0] ?? "").replace(/\$/g, "")], first = (v.l?.[0] ?? "").replace(/\$/g, "");
  const lines: Line[] = o.lines?.length ? structuredClone(o.lines) : [{ l: first || sides[0], x: "" }], marks: (LineVerdict | null)[] = [];
  const root = document.createElement("div"), slot = document.createElement("div");
  root.style.cssText = "display:grid;gap:4px"; host.append(root);
  let at = lines.length - 1, mi: MathInput | undefined, off = false;
  const mount = () => {
    mi?.destroy(); slot.replaceChildren();
    mi = mountMathInput(slot, { ...v, a: [v.a[0]], l: [`$${lines[at].l}$`] }, { onSubmit() { keep(); if (!lines[at].x) return mi!.focus(0); o.onLine(at); }, onChange() { keep(); if (marks[at]) { marks[at] = null; draw(); } o.onChange(); } });
    if (lines[at].x) (slot.querySelector("math-field") as any).setValue(lines[at].x);
    slot.querySelector<HTMLElement>(".mi-label")!.onpointerdown = (e) => { e.stopPropagation(); e.preventDefault(); keep(); lines[at].l = sides[(sides.indexOf(lines[at].l) + 1) % sides.length]; mount(); mi!.focus(0); };
  };
  const keep = () => { lines[at].x = mi!.values()[0]; };
  const draw = () => render(html`${lines.map((l, i) => html`<div style="display:grid;grid-template-columns:20px 1fr 24px;align-items:center;gap:8px;min-height:44px">
    <span class="muted label-l">${i + 1}</span>${i === at && !off ? slot : html`<div style="overflow:auto hidden;padding:4px 0" @click=${() => { if (off) return; keep(); at = i; mount(); draw(); mi!.focus(0); }}>${tex(`${l.l} ${l.x}`)}</div>`}
    <span style=${`color:var(--md-sys-color-${marks[i]?.kind === "wrong" ? "error" : "primary"})`}>${marks[i]?.kind === "ok" || marks[i]?.kind === "done" ? icon("check") : marks[i]?.kind === "wrong" ? icon("close") : nothing}</span>
    ${marks[i]?.kind === "side" ? html`<div class="body-m" style="grid-column:2">${text((marks[i] as { text: string }).text)}</div>` : nothing}</div>`)}`, root);
  draw(); mount(); draw();
  return {
    lines: () => { if (!off) keep(); return structuredClone(lines.filter((l) => l.x)); },
    mark(i: number, m: LineVerdict | null) { marks[i] = m; if (m?.kind === "nudge") { mi!.nudge(0, m.code); marks[i] = null; } draw(); },
    focus(i = at) { if (off) return; keep(); if (i > lines.length - 1) lines.push({ l: lines.at(-1)!.l, x: "" }); if (i !== at) { at = i; mount(); draw(); } mi!.focus(0); },
    setDisabled(b: boolean) { if (b) keep(); off = b; if (b) mi?.setDisabled(true); draw(); },
    destroy() { mi?.destroy(); root.remove(); },
  };
}
