// order: put items in order by dragging the handle, with the buttons or with the keys. Items that don't belong go below the line.
// It is one list: the items, then the line, then what is not used.
import { html, nothing, render } from "lit";
import type { OrderVariant } from "../data.ts";
import { L } from "../i18n.ts";
import { text } from "../tex.ts";
import { sayText } from "./say.ts";
import { badge, before, fitter, flip, frame, ic, mine, shuffled, speaker, type KindOpts, type KindView, type Mark } from "./ui.ts";

export function mountOrder(host: HTMLElement, v: OrderVariant, o: KindOpts): KindView {
  const all = [...v.items, ...(v.extra ?? [])], n = all.length, tray = !!v.extra?.length, LINE = -1;
  let start = shuffled(n, o.seed);
  if (n > 1 && start.filter((i) => i < v.items.length).every((i, k, a) => !k || a[k - 1] < i)) start = start.toReversed(); // never in order already
  /** Item numbers from top to bottom, with LINE between used and not used. */
  let seq = tray ? [...start, LINE] : start, sel = -1, touched = false, off = false, mineWas: number[] | null = null;

  const list = document.createElement("div"), bar = document.createElement("div");
  list.className = "ord"; list.setAttribute("role", "listbox"); list.setAttribute("aria-label", L("Urutan", "Order"));
  bar.className = "ord-bar"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", L("Pindahkan", "Move"));
  host.append(list, bar);
  const tell = speaker(host);
  /** The rows stay the same elements throughout, so that they can be moved smoothly. */
  const rows = new Map(all.map((s, i) => {
    const r = document.createElement("div");
    r.className = "row"; r.setAttribute("role", "option");
    r.innerHTML = `<span class="num" aria-hidden="true"></span><span class="fit"></span><span class="end"></span>`;
    render(text(s), r.children[1] as HTMLElement);
    r.addEventListener("click", () => { if (!off) select(sel === i ? -1 : i, true); });
    r.addEventListener("focus", () => { if (!off && r.matches(":focus-visible")) select(i); });
    return [i, r] as const;
  }));
  const line = document.createElement("div");
  line.className = "ord-line"; line.textContent = L("Tidak dipakai", "Not used");
  const el = (i: number) => (i === LINE ? line : rows.get(i)!);
  const used = (s = seq) => (tray ? s.slice(0, s.indexOf(LINE)) : s);

  function draw() {
    const u = used();
    if ([...list.children].some((c, k) => c !== el(seq[k])) || list.children.length !== seq.length) {
      const f = document.activeElement as HTMLElement | null;
      list.replaceChildren(...seq.map(el));
      if (f && list.contains(f)) f.focus({ preventScroll: true });
    }
    for (const [i, r] of rows) {
      const k = u.indexOf(i), was = mineWas ? used(mineWas).indexOf(i) : -1;
      const own = k < 0 && was < 0 ? true : k >= 0 && was >= 0 && all[used(mineWas ?? seq)[k]] === all[i];
      const m: Mark = !mineWas ? "" : own ? "ok" : "no";
      r.children[0].textContent = k < 0 ? "" : String(k + 1);
      r.classList.toggle("out", k < 0);
      r.classList.toggle("sel", sel === i);
      r.setAttribute("aria-selected", String(sel === i));
      r.setAttribute("aria-label", (k < 0 ? line.textContent! : String(k + 1)) + ": " + sayText(all[i]));
      r.setAttribute("aria-disabled", String(off));
      r.dataset.m = m === "ok" && k >= 0 ? "ok" : "";
      r.tabIndex = !off && (sel === i || (sel < 0 && seq[0] === i)) ? 0 : -1;
      // after checking: a tick, or the student's own place for this item, crossed out
      render(!mineWas ? html`<span class="grip">${ic("grip")}</span>`
        : m === "ok" ? (k < 0 ? nothing : badge("ok"))
        : html`<span class="was" role="img" aria-label=${L("Urutanmu: ", "Your place: ") + (was < 0 ? line.textContent : was + 1)}><span>${was < 0 ? "–" : was + 1}</span></span>${badge("no")}`, r.children[2] as HTMLElement);
    }
    const at = seq.indexOf(sel), on = sel >= 0 && !off, inTray = on && !u.includes(sel);
    const b = (name: string, icon: "up" | "down" | "out" | "add", dis: boolean, f: () => void) => html`<md-filled-tonal-icon-button aria-label=${name} title=${name} ?disabled=${!on || dis} @click=${f}>${ic(icon)}</md-filled-tonal-icon-button>`;
    bar.classList.toggle("on", on);
    bar.inert = !on;
    render(html`${b(L("Naik", "Up"), "up", at <= 0, () => step(-1))}${b(L("Turun", "Down"), "down", at === seq.length - 1, () => step(1))}
      ${tray ? b(inTray ? L("Pakai", "Use") : L("Tidak dipakai", "Not used"), inTray ? "add" : "out", false, aside) : nothing}`, bar);
  }
  function select(i: number, focus = false) { if (sel === i) return; sel = i; draw(); if (focus && i >= 0) rows.get(i)!.focus({ preventScroll: true }); }
  function move(i: number, to: number) {
    const from = seq.indexOf(i);
    if (off || to < 0 || to >= seq.length || to === from) return;
    const was = before(list.children as Iterable<HTMLElement> & HTMLCollection);
    seq = seq.toSpliced(from, 1).toSpliced(to, 0, i);
    touched = true;
    draw(); flip(list.children as any, was);
    const k = used().indexOf(i);
    tell(k < 0 ? line.textContent! : L(`Ke ${k + 1} dari ${used().length}`, `To ${k + 1} of ${used().length}`));
    o.onChange();
  }
  const step = (d: number) => move(sel, seq.indexOf(sel) + d);
  const aside = () => { const l = seq.indexOf(LINE); move(sel, seq.indexOf(sel) < l ? seq.length - 1 : l); };

  // dragging: the row follows the finger, the others make room, and on release everything settles
  let end: ((drop: boolean) => void) | null = null;
  list.addEventListener("pointerdown", (e) => {
    const g = (e.target as Element).closest(".end"), r = g?.closest<HTMLElement>(".row");
    if (off || !r || e.button || end) return;
    e.preventDefault();
    const i = [...rows].find(([, x]) => x === r)![0], from = seq.indexOf(i), els = seq.map(el), box = els.map((x) => x.getBoundingClientRect());
    const room = box[from].height + 4, y0 = e.clientY, s0 = scrollY;
    let to = from, y = y0;
    select(i); r.focus({ preventScroll: true });
    list.setPointerCapture(e.pointerId);
    list.classList.add("moving"); r.classList.add("lift");
    const go = frame(() => {
      const edge = 72, v = y < edge ? y - edge : y > innerHeight - edge ? y - innerHeight + edge : 0; // near the edge of the screen the page scrolls along
      if (v) scrollBy(0, v / 5);
      const dy = Math.min(box.at(-1)!.bottom - box[from].bottom + 8, Math.max(box[0].top - box[from].top - 8, y - y0 + scrollY - s0));
      r.style.transform = `translateY(${dy}px) scale(1.02)`;
      const top = box[from].top + dy, low = top + box[from].height;
      to = from;
      for (let k = from + 1; k < els.length && low > (box[k].top + box[k].bottom) / 2; k++) to = k;
      for (let k = from - 1; k >= 0 && top < (box[k].top + box[k].bottom) / 2; k--) to = k;
      els.forEach((x, k) => { if (k !== from) x.style.transform = k > from && k <= to ? `translateY(${-room}px)` : k < from && k >= to ? `translateY(${room}px)` : ""; });
      if (v && end) go();
    });
    const onMove = (m: PointerEvent) => { if (m.pointerId === e.pointerId) { y = m.clientY; go(); } };
    const onUp = (m: PointerEvent) => { if (m.pointerId === e.pointerId) end?.(m.type === "pointerup"); };
    end = (drop) => {
      end = null; go.stop();
      list.removeEventListener("pointermove", onMove); list.removeEventListener("pointerup", onUp); list.removeEventListener("pointercancel", onUp);
      const was = before(els);
      list.classList.remove("moving"); r.classList.remove("lift");
      els.forEach((x) => { x.style.transform = ""; });
      if (drop && to !== from) { seq = seq.toSpliced(from, 1).toSpliced(to, 0, i); touched = true; }
      draw(); flip(els, was);
      if (drop && to !== from) o.onChange();
    };
    list.addEventListener("pointermove", onMove); list.addEventListener("pointerup", onUp); list.addEventListener("pointercancel", onUp);
  });

  // arrows walk through the rows; with Alt or Shift, or after Space, they move the row
  let held = false;
  const key = (e: KeyboardEvent) => {
    const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0, inside = list.contains(e.target as Node);
    if (off || (!inside && !mine(e, host)) || e.ctrlKey || e.metaKey) return;
    if (bar.contains(e.target as Node)) return;
    if (e.key === "Escape") { if (sel < 0) return; held = false; list.classList.remove("held"); select(-1); }
    else if (e.key === "Enter") { if (!touched) return; o.onSubmit(); }
    else if (e.key === " " && inside && sel >= 0) { held = !held; list.classList.toggle("held", held); tell(held ? L("Diangkat", "Lifted") : L("Diletakkan", "Dropped")); }
    else if (d && sel >= 0 && (held || e.altKey || e.shiftKey)) { step(d); rows.get(sel)!.focus({ preventScroll: true }); rows.get(sel)!.scrollIntoView({ block: "nearest" }); }
    else if (d) { const w = seq.filter((i) => i !== LINE), k = w.indexOf(sel); select(w[k < 0 ? (d > 0 ? 0 : w.length - 1) : Math.max(0, Math.min(w.length - 1, k + d))], true); }
    else return;
    e.preventDefault();
  };
  addEventListener("keydown", key);
  // a tap elsewhere puts the row down
  const away = (e: PointerEvent) => { if (sel >= 0 && !host.contains(e.target as Node)) { held = false; list.classList.remove("held"); select(-1); } };
  addEventListener("pointerdown", away);
  draw();
  const fit = fitter(host);
  return {
    value: () => (touched ? used().slice() : null),
    draft: () => (touched ? { seq } : null),
    set(x: any) {
      const s: number[] | undefined = Array.isArray(x) ? [...x, ...(tray ? [LINE, ...start.filter((i) => !x.includes(i))] : [])] : x?.seq;
      if (!s || s.length !== seq.length || !seq.every((i) => s.includes(i))) return;
      seq = [...s]; touched = true; draw();
    },
    setDisabled(b) { if (b) end?.(false); off = b; if (b) sel = -1; list.classList.toggle("off", b); draw(); },
    reveal() {
      if (mineWas) return;
      end?.(false);
      mineWas = seq; off = true; sel = -1; list.classList.add("off", "shown"); bar.hidden = true;
      const was = before(list.children as any);
      // same texts keep the student's place where that is right
      const mineUsed = used(mineWas), left = new Set(all.map((_, i) => i));
      const right = v.items.map((t, k) => { const own = mineUsed[k]; const i = own !== undefined && all[own] === t && left.has(own) ? own : [...left].find((j) => all[j] === t)!; left.delete(i); return i; });
      seq = tray ? [...right, LINE, ...left] : right;
      draw(); flip(list.children as any, was, 500);
    },
    destroy() { end?.(false); removeEventListener("keydown", key); removeEventListener("pointerdown", away); fit.stop(); },
  };
}
