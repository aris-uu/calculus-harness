import "@material/web/ripple/ripple.js";
import { html, nothing, render } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import undo from "@material-symbols/svg-400/rounded/undo.svg?raw";
import redo from "@material-symbols/svg-400/rounded/redo.svg?raw";
import copy from "@material-symbols/svg-400/rounded/content_copy.svg?raw";
import remove from "@material-symbols/svg-400/rounded/delete.svg?raw";
import reuse from "@material-symbols/svg-400/rounded/content_paste.svg?raw";
import arrow from "@material-symbols/svg-400/rounded/arrow_drop_down.svg?raw";
import tick from "@material-symbols/svg-400/rounded/check.svg?raw";
import neutral from "@material-symbols/svg-400/rounded/remove.svg?raw";
import { L } from "./i18n.ts";
import { tex, text } from "./tex.ts";
import { mountMathInput, NUDGE } from "./mathinput.ts";
import { checkLine, type LineVerdict } from "./lines.ts";
import type { Line } from "./learn/types.ts";
import type { InputVariant } from "./data.ts";
import "./worksheet.css";

export interface WorksheetView {
  lines(): Line[];
  mark(i: number, v: LineVerdict | null): void;
  focus(i?: number): void;
  setDisabled(b: boolean): void;
  destroy(): void;
}
interface Options {
  lines?: Line[]; live: boolean; onLine(i: number): void; onChange(): void;
  topic?: string; onSubmit?(): void;
}

const label = (s: string) => s.replace(/\$/g,"").trim().replace(/\s*=$/,"");
const icon = (svg: string) => html`<span aria-hidden="true">${unsafeHTML(svg)}</span>`;
const copyLines = (lines: Line[]) => lines.map(t => ({...t}));

// Only visible maths is eligible. Offer whole expressions, groups and individual
// terms, irrespective of what the next step happens to require.
function pieces(v: InputVariant, lines: Line[]) {
  const out = new Set<string>();
  for (const s of [...lines.map(t => t.x).reverse(), ...Array.from(v.p.matchAll(/\$([^$]+)\$/g),m=>m[1])]) {
    for (const part of s.split("=")) {
      const t = part.trim();
      if (!t || t.includes("\\placeholder")) continue;
      out.add(t);
      for (const [group] of t.matchAll(/\([^()]+\)|\{[^{}]+\}/g)) out.add(group.slice(1,-1));
      for (const [term] of t.matchAll(/\d*\s*[a-zA-Z](?:\^\{?\d+\}?)?|\d+(?:\{,\}\d+)?|\\[a-zA-Z]+/g))
        if (!term.startsWith("\\") || /^\\(pi|theta)$/.test(term)) out.add(term.trim());
    }
  }
  return [...out].filter(t => t && t.length <= 200 && !/\\(?:left|right)$/.test(t));
}

export function mountWorksheet(host: HTMLElement, v: InputVariant, o: Options): WorksheetView {
  const root = document.createElement("div"), toolbar = document.createElement("div");
  root.className = "ws"; toolbar.className = "ws-tools";
  host.append(root);
  const labels = [...new Set([...(v.l ?? []), ...(v.w?.vals ?? []).map(([s]) => s)].map(label).filter(Boolean))];
  const blank = (l = label(v.l?.[0] ?? "")): Line => ({l,x:""});
  let lines = o.lines?.length ? copyLines(o.lines) : [blank()];
  let at = lines.length-1, disabled = false, panel = "", frame = 0;
  type Snapshot = {lines: Line[]; at: number; position: number};
  const past: Snapshot[] = [], future: Snapshot[] = [];
  const marks = new Map<number,LineVerdict>();
  const input = mountMathInput(root,v,{
    worksheet:true, topic:o.topic, onSubmit:next,
    onChange(i) { sync(i); },
    onFocus(i) {
      if (at !== i) { at = i; panel = ""; paint(); }
      reveal();
    },
  });
  root.append(toolbar);
  // A toolbar click must leave physical keystrokes going to the math field.
  root.addEventListener("mousedown", e => {
    if ((e.target as Element).closest("button")) e.preventDefault();
  });

  function reveal() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (disabled || !root.isConnected) return;
      const row = input.field(at)?.closest(".mi-item");
      row?.scrollIntoView({block:"nearest",inline:"nearest"});
    });
  }
  function focus(i = at) {
    if (disabled) return;
    at = Math.max(0,Math.min(lines.length-1,i));
    input.focus(at);
    paint();
    reveal();
  }
  function mark(i: number, verdict: LineVerdict | null) {
    if (!lines[i]) return;
    if (verdict) marks.set(i,verdict); else marks.delete(i);
    paintLine(i);
    if (i === at) reveal();
  }
  function paintLine(i: number) {
    const mf = input.field(i), item = mf.closest<HTMLElement>(".mi-item")!;
    const slot = (cls: string) => {
      let elem = item.querySelector<HTMLElement>("."+cls);
      if (!elem) {
        elem = document.createElement("div"); elem.className = cls;
        if (cls === "ws-feedback") { elem.setAttribute("role","status"); item.append(elem); }
        else if (cls === "ws-label") item.prepend(elem);
        else item.append(elem);
      }
      return elem;
    };
    const l = label(lines[i].l), m = marks.get(i), success = m?.kind === "ok" || m?.kind === "done";
    item.classList.toggle("ws-active",i === at);
    const choose = () => { panel = panel === "labels" && i === at ? "" : "labels"; focus(i); };
    const name = L("Pilih ruas kiri", "Choose the left side");
    render(labels.length ? html`<button type="button" title=${name} aria-label=${name+" "+l} aria-expanded=${panel==="labels" && at===i}
      @click=${choose}>${l ? tex(l+"=") : L("Kosong", "None")}${icon(arrow)}</button>` : nothing,slot("ws-label"));
    render(html`<span class=${success ? "ws-ok" : ""} role="img" aria-label=${success ? L("Benar", "Right") : L("Belum diperiksa", "Not checked")}>${icon(success ? tick : neutral)}</span>`,slot("ws-mark"));
    const message = m?.kind === "side" || m?.kind === "ask" ? m.text : m?.kind === "wrong" ? L("Cek lagi baris ini","Check this line") /* what is wrong stands in the card below */
      : m?.kind === "nudge" ? NUDGE[m.code] : m?.kind === "unsure" ? NUDGE.unsure : "";
    const select = (x: string) => {
      change(i, rows => rows[i].x = x, i);
      mark(i,checkLine(v,lines,i));
      o.onLine(i);
    };
    const chips = at !== i ? [] : panel === "labels" ? [...labels,""] : panel === "reuse" ? pieces(v,lines.slice(0,i)) : [];
    const pick = (s: string) => {
      const isLabel = panel === "labels";
      panel = "";
      if (isLabel) change(i,rows => rows[i].l = s,i);
      else { focus(i); input.insert(s); sync(i); }
    };
    render(html`${message ? html`<div class="ws-message">${text(message)}</div>` : nothing}
      ${m?.kind === "ask" ? html`<div class="ws-chips">${m.options.map(([t,x]) => html`<button type="button" @click=${()=>select(x)}>${tex(t)}</button>`)}</div>` : nothing}
      ${chips.length ? html`<div class="ws-chips">${chips.map(s => html`<button type="button" @click=${()=>pick(s)}>${s ? tex(s+(panel==="labels"?"=":"")) : L("Kosong", "None")}</button>`)}</div>` : nothing}`,slot("ws-feedback"));
  }
  function paint() {
    lines.forEach((_,i) => paintLine(i));
    const tool = (svg: string, name: string, fn: ()=>void, off = false) => html`<button type="button" aria-label=${name} title=${name}
      ?disabled=${off} @click=${fn}><md-ripple></md-ripple>${icon(svg)}</button>`;
    render(html`${tool(undo,L("Urungkan","Undo"),()=>history(false),!past.length)}
      ${tool(redo,L("Ulangi","Redo"),()=>history(true),!future.length)}
      ${tool(copy,lines[at].x ? L("Salin baris ini","Copy this line") : L("Salin baris di atas","Copy line above"),duplicate,at === 0 && !lines[0].x)}
      ${tool(reuse,L("Pakai bagian sebelumnya", "Reuse an earlier part"),()=>{ panel = panel === "reuse" ? "" : "reuse"; focus(); },!pieces(v,lines.slice(0,at)).length)}
      ${tool(remove,L("Hapus baris","Delete line"),erase,lines.length === 1 && !lines[0].x)}`,toolbar);
  }

  function snapshot(): Snapshot { return {lines:copyLines(lines),at,position:input.field(at)?.position ?? 0}; }
  function remember() {
    past.push(snapshot());
    if (past.length>150) past.shift();
    future.length = 0;
  }
  function recheck(from: number) {
    for (let i=from; i<lines.length; i++) {
      if (o.live && lines[i].x.trim() && (i !== at || marks.has(i))) marks.set(i,checkLine(v,lines,i));
      else marks.delete(i);
    }
  }
  function sync(i: number) {
    if (disabled || !lines[i]) return;
    const values = input.values();
    if (values.every((x,j)=>x === lines[j].x)) return;
    remember();
    values.forEach((x,j)=> lines[j].x = x);
    marks.delete(i);
    recheck(i+1);
    paint(); reveal(); o.onChange();
  }
  function restore(from: number, to: number, position = -1) {
    panel = "";
    input.resize(lines.length);
    at = to;
    for (const [i,line] of lines.entries()) {
      const mf = input.field(i);
      if (mf.value !== line.x) mf.setValue(line.x,{silenceNotifications:true});
    }
    for (const i of marks.keys()) if (i >= from) marks.delete(i);
    recheck(from);
    focus();
    input.field(at).position = position;
    o.onChange();
  }
  function change(from: number, fn: (rows: Line[])=>void, to: number) {
    sync(at); remember(); fn(lines); restore(from,to);
  }
  function history(forward: boolean) {
    sync(at);
    const entry = (forward ? future : past).pop();
    if (!entry) return;
    (forward ? past : future).push(snapshot());
    lines = entry.lines; restore(0,entry.at,entry.position);
  }
  function duplicate() {
    if (lines[at].x) change(at+1,rows=>rows.splice(at+1,0,{...rows[at]}),at+1);
    else change(at,rows=>rows[at] = {...rows[at-1]},at);
  }
  function erase() {
    change(at,rows=>rows.length === 1 ? rows[0] = blank() : rows.splice(at,1),Math.max(0,at-1));
  }
  function next() {
    if (disabled) return;
    sync(at);
    if (o.live) {
      const m = checkLine(v,lines,at);
      mark(at,m);
      o.onLine(at);
      if (!root.isConnected || disabled || m.kind === "ask" || m.kind === "nudge" || m.kind === "side" || m.kind === "wrong") return;
    }
    if (at+1 < lines.length) focus(at+1);
    else if (lines[at].x.trim()) change(at+1,rows=>rows.push(blank(label(v.l?.[at+1] ?? rows[at].l))),at+1);
  }
  root.addEventListener("keydown",e=>{
    if (disabled || !(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (!["z","y","enter"].includes(k)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (k === "enter") o.onSubmit?.(); else history(k === "y" || e.shiftKey);
  },true);

  input.resize(lines.length);
  lines.forEach(({x},i) => { if (x) input.field(i).setValue(x,{silenceNotifications:true}); });
  recheck(0); paint();
  const observer = new ResizeObserver(reveal);
  observer.observe(root);
  return {
    lines: () => input.values().map((x,i) => ({l:lines[i].l,x})),
    mark, focus,
    setDisabled(b) { disabled = b; input.setDisabled(b); root.inert = b; },
    destroy() { observer.disconnect(); cancelAnimationFrame(frame); input.destroy(); root.remove(); },
  };
}
