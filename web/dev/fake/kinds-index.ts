import { html, nothing, render } from "lit";
import "@material/web/ripple/ripple.js";
import type { ChoiceVariant, FlawVariant, GraphVariant, LineVariant, MatchVariant, OrderVariant, SignsVariant, TapVariant, Variant } from "../../src/data.ts";
import { rng, type QKind } from "../../src/engine.ts";
import { rich, tex, text } from "../../src/tex.ts";
import { mountPlot } from "./plot.ts";
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const key = (k: QKind, v: any): unknown => ({ mc: 0, tap: v.ok, flaw: v.ok, order: v.items?.map((_: string, i: number) => i), match: v.l?.map((_: string, i: number) => i), signs: v.rows?.map((r: any) => r.s), numline: v.ok, graph: v.task?.ok } as any)[k];
export function checkKind(kind: QKind, v: Variant, value: any) {
  const ok = eq(kind === "graph" || kind === "tap" ? [...value].sort() : value, kind === "graph" || kind === "tap" ? [...(key(kind, v) as [])].sort() : key(kind, v)), c = v as any;
  const i = kind === "tap" ? value[0] : value;
  return ok ? { out: "right" as const } : { out: "wrong" as const, ...(c.t?.[i] && typeof c.t !== "string" ? { tag: c.t[i] } : {}), ...(c.m?.[i] ? { msg: c.m[i] } : {}) };
}
export function mountKind(host: HTMLElement, kind: QKind, v: Variant, o: { seed: number; onChange(): void; onSubmit(): void }) {
  const root = document.createElement("div"); root.className = "probe"; root.style.cssText = "min-height:0;display:grid;gap:8px"; host.append(root);
  let val: any = null, off = false, shown = false;
  const r = rng(o.seed), mix = (n: number) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const order = mix((v as any).o?.length ?? (v as any).items?.length ?? 0), put = (x: unknown) => { if (off) return; val = x; draw(); o.onChange(); };
  const plot = kind === "graph" ? mountPlot(root, (v as GraphVariant).g, { task: (v as GraphVariant).task, onChange: (x) => put(x) }) : null;
  const opt = (on: boolean, body: unknown, f: () => void) => html`<button class="opt" role="radio" aria-checked=${on} ?disabled=${off} @click=${f}><md-ripple></md-ripple><span>${body}</span></button>`;
  const draw = () => {
    const x = shown ? key(kind, v) as any : val;
    if (kind === "graph") return;
    render(kind === "mc" ? html`<div class="opts">${order.map((i) => opt(x === i, rich((v as ChoiceVariant).o[i]), () => put(i)))}</div>`
      : kind === "flaw" ? html`<div class="opts">${(v as FlawVariant).lines.map((l, i) => opt(x === i, tex(l), () => put(i)))}</div>`
      : kind === "tap" ? html`<div class="opts">${(v as TapVariant).ok.concat("s", "o").map((k) => opt(!!x?.includes(k), k === "i" ? tex("1+x^2") : k === "s" ? tex("x^2") : tex("\\sqrt{1+x^2}"), () => put([k])))}</div>`
      : kind === "order" ? html`<div class="opts">${order.map((i) => opt(!!x?.includes(i), html`${x?.includes(i) ? `${x.indexOf(i) + 1}. ` : nothing}${text((v as OrderVariant).items[i])}`, () => put(x?.includes(i) ? x.filter((j: number) => j !== i) : [...(x ?? []), i])))}</div>`
      : kind === "match" ? html`<div class="opts">${(v as MatchVariant).l.map((l, i) => opt(false, html`${text(l)} — ${x?.[i] != null ? text((v as MatchVariant).r[x[i]]) : "…"}`, () => { const a = [...(x ?? [])]; a[i] = ((a[i] ?? -1) + 1) % (v as MatchVariant).r.length; put(a); }))}</div>`
      : kind === "signs" ? html`<div class="opts">${(v as SignsVariant).rows.map((w, j) => html`<div style="display:flex;gap:8px">${[...w.s].map((_, i) => opt(false, x?.[j]?.[i] ?? "·", () => { const a = [...(x ?? [w.s.replace(/./g, "·")])], s = [...a[j]]; s[i] = s[i] === "+" ? "-" : "+"; a[j] = s.join(""); put(a); }))}</div>`)}</div>`
      : html`<div class="opts">${[(v as LineVariant).ok, [[-2, 3, true, true]]].map((k: any) => opt(eq(x, k), tex(`${k[0][2] ? "[" : "("}${k[0][0]},\\,${k[0][1]}${k[0][3] ? "]" : ")"}`), () => put(k)))}</div>`, root);
  };
  draw();
  return { value: () => val, set(x: unknown) { val = x; draw(); }, setDisabled(b: boolean) { off = b; draw(); }, reveal() { shown = true; draw(); }, destroy() { plot?.destroy(); root.remove(); } };
}
