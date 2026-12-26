// signs: a sign chart. Tap a cell to go through + and − on an interval, and 0, undefined, + and − at a point.
import { html, nothing, render } from "lit";
import type { SignsVariant } from "../data.ts";
import { L } from "../i18n.ts";
import { tex, text } from "../tex.ts";
import { say, sayText } from "./say.ts";
import { badge, fitter, ic, mine, type KindOpts, type KindView } from "./ui.ts";

const GAP = ["+", "-"], AT = ["0", "u", "+", "-"];
const NAME: Record<string, string> = { "+": L("positif", "positive"), "-": L("negatif", "negative"), 0: L("nol", "zero"), u: L("tidak terdefinisi", "undefined"), "": L("kosong", "empty") };
const show = (c: string) => (c === "+" ? "+" : c === "-" ? "−" : c === "u" ? L("TD", "und") : c);

export function mountSigns(host: HTMLElement, v: SignsVariant, o: KindOpts): KindView {
  const P = v.x.length, cols = 2 * P + 1, R = v.rows.length;
  const right = v.rows.map((r) => Array.from({ length: cols }, (_, c) => (c % 2 ? r.z : r.s)[c >> 1]));
  let g = v.rows.map(() => new Array<string>(cols).fill("")), at = [0, 0], off = false, shown = false;
  const xs = v.x.map((x) => tex(x)), names = v.rows.map((r) => text(/\$/.test(r.l) ? r.l : `$${r.l}$`)), said = v.rows.map((r) => (/\$/.test(r.l) ? sayText(r.l) : say(r.l))), pts = v.x.map(say);
  const where = (c: number) => (c % 2 ? `x = ${pts[c >> 1]}` : c === 0 ? `x < ${pts[0]}` : c === cols - 1 ? `x > ${pts[P - 1]}` : `${pts[(c >> 1) - 1]} < x < ${pts[c >> 1]}`);
  const put = (r: number, c: number, s: string) => { if (off) return; at = [r, c]; g[r][c] = s; draw(); o.onChange(); };
  const turn = (r: number, c: number, d = 1) => { const t = c % 2 ? AT : GAP, i = t.indexOf(g[r][c]); put(r, c, t[(i + d + t.length + (i < 0 && d < 0 ? 1 : 0)) % t.length]); };

  function draw() {
    render(html`<div class="sg" style="--n:${cols}" role="grid" aria-label=${L("Tabel tanda", "Sign chart")}>
      <div class="sg-axis" role="row"><span class="sg-x">${tex("x")}</span><div class="sg-line">${xs.map((x, i) => html`<span class="sg-pt" style="grid-column:${2 * i + 2}" role="columnheader">${x}</span>`)}</div></div>
      ${v.rows.map((_, r) => html`<div class="sg-row" role="row"><span class="sg-l" role="rowheader">${names[r]}</span><div class="sg-cells">
        ${g[r].map((s, c) => { const ok = right[r][c], bad = shown && s !== ok; return html`<button class="cell ${c % 2 ? "pt" : "iv"} ${s ? "" : "none"}" role="gridcell" data-m=${bad ? "ok" : ""} ?disabled=${off} tabindex=${at[0] === r && at[1] === c ? 0 : -1}
          aria-label=${`${said[r]}, ${where(c)}: ${NAME[bad ? ok : s]}${bad ? L(". Jawabanmu: ", ". Your answer: ") + NAME[s] : ""}`}
          @focus=${() => { at = [r, c]; }} @click=${() => turn(r, c)}>
          <md-ripple ?disabled=${off}></md-ripple>${bad ? html`<span class="v" data-s=${ok}>${show(ok)}</span>${badge("ok")}${s ? html`<span class="mine">${show(s)}${ic("close")}</span>` : nothing}` : html`<span class="v" data-s=${s}>${show(s)}</span>`}</button>`; })}</div></div>`)}</div>`, host);
  }
  draw();
  const root = host.firstElementChild as HTMLElement;
  // names beside the rows when there is room, above them on a phone with many columns
  const fit = fitter(host, () => {
    root.classList.remove("side");
    root.style.removeProperty("--l");
    const w = Math.max(28, ...[...root.querySelectorAll<HTMLElement>(".sg-l")].map((l) => l.scrollWidth)) + 16;
    if (w + cols * 48 <= host.clientWidth) { root.classList.add("side"); root.style.setProperty("--l", `${w}px`); }
    // too many columns: half of one shows at the edge, so that it is clear there is more
    const W = root.clientWidth - 2;
    root.style.setProperty("--c", cols * 44 > W ? `${W / (Math.floor(W / 44 - 0.5) + 0.5)}px` : "44px");
  });
  const full = () => g.every((r) => r.every(Boolean)), any = () => g.some((r) => r.some(Boolean));
  const out = () => g.map((r) => ({ s: r.filter((_, c) => !(c % 2)).map((x) => x || " ").join(""), z: r.filter((_, c) => c % 2).map((x) => x || " ").join("") }));
  const key = (e: KeyboardEvent) => {
    if (off || !mine(e, host)) return;
    let [r, c] = at;
    const cell = host.contains(e.target as Node), sign = ({ "+": "+", "=": "+", "-": "-", "−": "-", 0: "0", u: "u", t: "u" } as Record<string, string>)[e.key.toLowerCase()];
    if (e.key === "ArrowRight") c++; else if (e.key === "ArrowLeft") c--; else if (e.key === "ArrowDown") r++; else if (e.key === "ArrowUp") r--;
    else if (e.key === "Enter") { if (!full()) return; e.preventDefault(); return o.onSubmit(); }
    else if (e.key === "Backspace" || e.key === "Delete") put(r, c, "");
    else if (sign && (c % 2 ? AT : GAP).includes(sign)) { put(r, c, sign); if (c < cols - 1) c++; else if (r < R - 1) { r++; c = 0; } }
    else return;
    e.preventDefault();
    if (cell || sign) at = [Math.max(0, Math.min(R - 1, r)), Math.max(0, Math.min(cols - 1, c))];
    draw();
    host.querySelectorAll<HTMLElement>(".sg-cells")[at[0]].children[at[1]].scrollIntoView?.({ block: "nearest", inline: "nearest" });
    (host.querySelectorAll<HTMLElement>(".sg-cells")[at[0]].children[at[1]] as HTMLElement).focus({ preventScroll: true });
  };
  addEventListener("keydown", key);
  return {
    value: () => (full() ? out() : null), draft: () => (any() ? out() : null),
    set(x: any) { g = v.rows.map((_, r) => Array.from({ length: cols }, (_, c) => ((c % 2 ? x?.[r]?.z : x?.[r]?.s)?.[c >> 1] ?? "").trim())); draw(); },
    setDisabled(b) { off = b; draw(); },
    reveal() { shown = off = true; draw(); },
    destroy() { removeEventListener("keydown", key); fit.stop(); },
  };
}
