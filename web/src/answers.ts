// Shows an answer as it was given, and the right one, for every kind of question.
import { html, nothing } from "lit";
import { isChoice, isInput, type Variant } from "./data.ts";
import { L } from "./i18n.ts";
import type { Attempt } from "./learn/types.ts";
import { rich, tex, text } from "./tex.ts";

const math = (s: string) => tex(`\\displaystyle ${s}`);
/** Values with their left sides. */
export const values = (v: Variant, a: string[]) => html`<span class="vals">${a.map((x, i) => html`<span>${isInput(v) && v.l?.[i] ? html`${text(v.l[i])} ` : nothing}${math(x)}</span>`)}</span>`;
const many = (a: unknown[]) => html`<span class="vals">${a.map((x) => html`<span>${x}</span>`)}</span>`;
/** The right answer, or nothing where words can't give it (a graph). */
export function key(v: Variant): unknown {
  if (isChoice(v)) return rich(v.o[0]);
  if (isInput(v)) return values(v, v.a);
  if ("fix" in v) return html`<span class="vals"><span>${L("Baris", "Line")} ${v.ok + 1}</span><span>${text(v.fix)}</span></span>`;
  if ("items" in v) return many(v.items.map((x) => text(x)));
  if ("r" in v) return many(v.l.map((x, i) => html`${text(x)} → ${text(v.r[i])}`));
  if ("lo" in v) return many(v.ok.map(([a, b, x, y]) => math(a === b ? `x = ${a}` : `${x && a !== null ? "[" : "("}${a ?? "-\\infty"},\\,${b ?? "\\infty"}${y && b !== null ? "]" : ")"}`)));
  return v.msg ? text(v.msg) : nothing;
}
/** What was answered, as far as it can be shown. */
export function given(a: Attempt): unknown {
  const v = a.item;
  if (a.out === "skip") return L("Dilewati", "Skipped");
  if (isChoice(v) && typeof a.pick === "number") return rich(v.o[a.pick]);
  if (a.typed?.length) return values(v, a.typed);
  return nothing;
}
