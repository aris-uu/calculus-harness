// match: join left cards to right cards. A right card moves next to its partner, so there are no crossing lines to follow.
// Tap one card, then its partner, or drag one onto the other. Tap a joined pair twice to part it.
import { html, nothing, render } from "lit";
import type { MatchVariant } from "../data.ts";
import { L } from "../i18n.ts";
import { rich } from "../tex.ts";
import { sayText } from "./say.ts";
import { badge, before, fitter, flip, mine, shuffled, speaker, type KindOpts, type KindView } from "./ui.ts";

type Card = ["l" | "r", number];
export function mountMatch(host: HTMLElement, v: MatchVariant, o: KindOpts): KindView {
  const n = v.l.length, m = v.r.length, pic = (s: string) => s.startsWith("<svg");
  const left = shuffled(n, o.seed ^ 0x5bd1), start = shuffled(m, o.seed);
  /** Right cards from top to bottom; row k holds left[k] and slots[k]. */
  let slots = [...start];
  if (n > 1 && left.every((l, k) => v.r[slots[k]] === v.r[l])) slots.unshift(slots.pop()!);
  /** For each left card its right card. */
  let pair: (number | null)[] = v.l.map(() => null);
  let sel: Card | null = null, off = false, was: (number | null)[] | null = null, at: Card = ["l", left[0]];

  const box = document.createElement("div");
  box.className = `mat${v.l.some(pic) ? " lpic" : ""}${v.r.some(pic) ? " rpic" : ""}`;
  host.append(box);
  const tell = speaker(host);
  const card = (c: Card, s: string) => {
    const b = document.createElement("button");
    b.className = `card ${c[0]}`;
    b.innerHTML = `<md-ripple></md-ripple><span class="${pic(s) ? "pic" : "fit"}"></span><span class="end"></span>`;
    render(rich(s), b.children[1] as HTMLElement);
    b.addEventListener("click", () => tap(c));
    b.addEventListener("focus", () => { at = c; });
    return b;
  };
  const ls = v.l.map((s, i) => card(["l", i], s)), rs = v.r.map((s, i) => card(["r", i], s));
  const el = ([s, i]: Card) => (s === "l" ? ls : rs)[i];
  const owner = (r: number) => pair.indexOf(r);
  const partner = ([s, i]: Card): Card | null => { const p = s === "l" ? pair[i] : owner(i); return p === null || p < 0 ? null : [s === "l" ? "r" : "l", p]; };
  const same = (a: Card | null, b: Card) => !!a && a[0] === b[0] && a[1] === b[1];

  function draw() {
    const want: Element[] = [];
    for (let k = 0; k < m; k++) { if (k < n) want.push(ls[left[k]]); want.push(rs[slots[k]]); }
    if (want.some((e, k) => box.children[k] !== e)) box.replaceChildren(...want);
    for (const [s, list, texts] of [["l", ls, v.l], ["r", rs, v.r]] as const) list.forEach((b, i) => {
      const c: Card = [s, i], p = partner(c);
      b.style.gridRow = String((s === "l" ? left : slots).indexOf(i) + 1);
      b.classList.toggle("sel", same(sel, c));
      b.classList.toggle("on", !!p);
      b.setAttribute("aria-pressed", String(same(sel, c)));
      b.setAttribute("aria-label", sayText(texts[i]) + (p ? L(", berpasangan dengan ", ", matched with ") + sayText((p[0] === "l" ? v.l : v.r)[p[1]]) : ""));
      b.disabled = off;
      b.tabIndex = same(at, c) ? 0 : -1;
      if (was && s === "l") b.dataset.m = v.r[was[i] ?? -1] === v.r[i] ? "ok" : "";
      if (was && s === "r") {
        const l = owner(i), mineR = l < 0 ? null : was[l], ok = l >= 0 && mineR !== null && v.r[mineR] === v.r[l];
        b.dataset.m = l < 0 ? "" : "ok";
        b.classList.toggle("spare", l < 0);
        render(html`${l >= 0 ? badge("ok") : nothing}${l >= 0 && !ok && mineR !== null ? html`<span class="mine"><span class=${pic(v.r[mineR]) ? "pic" : "fit"}>${rich(v.r[mineR])}</span>${badge("no")}</span>` : nothing}`, b.children[2] as HTMLElement);
      }
    });
  }
  /** Puts right card r in the row of left card l. */
  const align = (l: number, r: number) => { const a = left.indexOf(l), b = slots.indexOf(r); [slots[a], slots[b]] = [slots[b], slots[a]]; };
  function join(l: number, r: number) {
    const from = before([...ls, ...rs]), old = owner(r);
    if (old >= 0) pair[old] = null;
    pair[l] = r; align(l, r); sel = null;
    draw(); flip(rs, from);
    tell(`${sayText(v.l[l])} – ${sayText(v.r[r])}`);
    o.onChange();
  }
  function part(c: Card) { const l = c[0] === "l" ? c[1] : owner(c[1]); pair[l] = null; sel = null; draw(); o.onChange(); }
  function tap(c: Card) {
    if (off || dragged) return;
    at = c;
    if (same(sel, c)) { if (partner(c)) part(c); else { sel = null; draw(); } }
    else if (sel && sel[0] !== c[0]) { if (same(partner(sel), c)) part(c); else join(sel[0] === "l" ? sel[1] : c[1], c[0] === "r" ? c[1] : sel[1]); }
    else { sel = c; draw(); }
  }

  // dragging a card onto one on the other side
  let dragged = false, stop: (() => void) | null = null;
  box.addEventListener("pointerdown", (e) => {
    dragged = false;
    const b = (e.target as Element).closest<HTMLElement>(".card");
    if (off || !b || e.button || stop) return;
    const c: Card = b.classList.contains("l") ? ["l", ls.indexOf(b as HTMLButtonElement)] : ["r", rs.indexOf(b as HTMLButtonElement)];
    const others = c[0] === "l" ? rs : ls;
    let over: HTMLElement | null = null;
    const onMove = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      const dx = m.clientX - e.clientX, dy = m.clientY - e.clientY;
      if (!dragged) {
        if (Math.hypot(dx, dy) < 10) return;
        dragged = true; box.setPointerCapture(e.pointerId); b.classList.add("lift"); box.classList.add("moving");
      }
      b.style.transform = `translate(${dx}px, ${dy}px) scale(1.03)`;
      const t = others.find((x) => { const r = x.getBoundingClientRect(); return m.clientX > r.left - 8 && m.clientX < r.right + 8 && m.clientY > r.top - 4 && m.clientY < r.bottom + 4; }) ?? null;
      if (t !== over) { over?.classList.remove("over"); t?.classList.add("over"); over = t; }
    };
    const onEnd = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      stop!();
      if (!dragged) return;
      const from = before([b]);
      b.style.transform = "";
      if (over && m.type === "pointerup") { const i = (others as HTMLElement[]).indexOf(over); join(c[0] === "l" ? c[1] : i, c[0] === "l" ? i : c[1]); }
      flip([b], from);
      setTimeout(() => { dragged = false; }); // the click that follows is not a tap
    };
    stop = () => {
      stop = null; over?.classList.remove("over"); b.classList.remove("lift"); box.classList.remove("moving");
      removeEventListener("pointermove", onMove); removeEventListener("pointerup", onEnd); removeEventListener("pointercancel", onEnd);
    };
    addEventListener("pointermove", onMove); addEventListener("pointerup", onEnd); addEventListener("pointercancel", onEnd);
  });

  const key = (e: KeyboardEvent) => {
    if (off || !mine(e, host)) return;
    const row = (at[0] === "l" ? left : slots).indexOf(at[1]);
    let to: Card | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { const c = at[0] === "l" ? left : slots; to = [at[0], c[(row + (e.key === "ArrowDown" ? 1 : -1) + c.length) % c.length]]; }
    else if (e.key === "ArrowRight") to = ["r", slots[row]];
    else if (e.key === "ArrowLeft") to = ["l", left[Math.min(row, n - 1)]];
    else if (e.key === "Escape" && sel) { sel = null; draw(); }
    else if (e.key === "Enter" && !sel && done()) { e.preventDefault(); return o.onSubmit(); }
    else if (e.key === " " && box.contains(e.target as Node) || e.key === "Enter" && box.contains(e.target as Node)) {
      e.preventDefault();
      const c = at, joins = !!sel && sel[0] !== c[0];
      tap(c);
      if (joins) { const next = left.find((l) => pair[l] === null); if (next !== undefined) to = ["l", next]; } else if (sel && c[0] === "l") to = ["r", slots[row]];
      if (!to) return;
    }
    else return;
    e.preventDefault();
    if (!box.contains(document.activeElement)) to = at;
    if (to) { at = to; draw(); el(to).focus(); }
  };
  addEventListener("keydown", key);
  const done = () => pair.every((r) => r !== null);
  draw();
  const fit = fitter(host);
  return {
    value: () => (done() ? [...pair] : null),
    draft: () => (pair.some((r) => r !== null) ? [...pair] : null),
    set(x) {
      pair = v.l.map((_, i) => { const r = Array.isArray(x) ? x[i] : null; return Number.isInteger(r) && r >= 0 && r < m ? r : null; });
      pair.forEach((r, l) => { if (r !== null) align(l, r); });
      sel = null; draw();
    },
    setDisabled(b) { stop?.(); off = b; if (b) sel = null; draw(); },
    reveal() {
      if (was) return;
      stop?.();
      was = pair; off = true; sel = null;
      const from = before([...ls, ...rs]);
      pair = v.l.map((_, l) => { const w = was![l], r = w !== null && v.r[w] === v.r[l] ? w : l; return r; });
      pair.forEach((r, l) => align(l, r!));
      box.classList.add("shown");
      draw(); fit.run(); flip([...ls, ...rs], from, 500);
    },
    destroy() { stop?.(); removeEventListener("keydown", key); fit.stop(); },
  };
}
