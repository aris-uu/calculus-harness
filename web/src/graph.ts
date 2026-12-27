// The skill graph: columns by prerequisite depth, bands by strand, MA1101 topics in the last column.
// Lines are drawn for the selected skill's chain only. A list view shows the same content.
import "@material/web/button/filled-tonal-button.js";
import "@material/web/chips/assist-chip.js";
import "@material/web/chips/chip-set.js";
import "@material/web/chips/filter-chip.js";
import "@material/web/iconbutton/filled-tonal-icon-button.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/list/list.js";
import "@material/web/list/list-item.js";
import "@material/web/progress/circular-progress.js";
import "@material/web/tabs/primary-tab.js";
import "@material/web/tabs/tabs.js";
import "@material/web/textfield/filled-text-field.js";
import { html, nothing, render, svg as svgTpl } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { before, isChoice, loadGraph, loadQuestions, type Gate, type Graph, type Question, type Skill } from "./data.ts";
import { key } from "./answers.ts";
import { L, title as named } from "./i18n.ts";
import { icon } from "./icon.ts";
import { able, learn } from "./learning.ts";
import { goBack } from "./parts.ts";
import { estimate, STATE, stateIcon, type Estimate, type State } from "./results.ts";
import { load } from "./store.ts";
import { rich, svg, text } from "./tex.ts";
import "./graph.css";

// ---- layout ----

const W = 168, HGT = 40, COL = W + 44, ROW = HGT + 8, HEAD = 60, PAD = 20, GAP = 20;
interface Box { x: number; y: number }
interface Layout { at: Map<string, Box>; bands: { id: string; y: number; h: number }[]; w: number; h: number; gateX: number }

function layout(g: Graph, ids: Set<string>, gates: Gate[]): Layout {
  const depth = new Map<string, number>();
  const dep = (id: string): number => {
    let d = depth.get(id);
    if (d === undefined) depth.set(id, (d = Math.max(-1, ...g.byId.get(id)!.req.filter((r) => ids.has(r)).map(dep)) + 1));
    return d;
  };
  ids.forEach(dep);
  // rows follow neighbours in the same band; those in other bands would only pull everything to one edge
  const near = new Map<string, string[]>([...ids].map((i) => [i, []]));
  for (const i of ids) for (const r of g.byId.get(i)!.req) if (ids.has(r) && g.byId.get(r)!.strand === g.byId.get(i)!.strand) { near.get(i)!.push(r); near.get(r)!.push(i); }

  const last = Math.max(0, ...depth.values()), at = new Map<string, Box>(), bands: Layout["bands"] = [];
  const cells: { col: string[]; top: number; rows: number }[] = [];
  let y = 0;
  for (const s of g.strands) {
    const cols: string[][] = Array.from({ length: last + 1 }, () => []);
    for (const n of g.nodes) if (n.strand === s.id && ids.has(n.id)) cols[depth.get(n.id)!].push(n.id);
    const rows = Math.max(...cols.map((c) => c.length));
    if (!rows) continue;
    bands.push({ id: s.id, y, h: HEAD + rows * ROW + PAD });
    cols.forEach((col, d) => col.forEach((id, i) => at.set(id, { x: PAD + d * COL, y: y + HEAD + (i + Math.floor((rows - col.length) / 2)) * ROW })));
    cells.push(...cols.filter((c) => c.length).map((col) => ({ col, top: y + HEAD, rows })));
    y += HEAD + rows * ROW + PAD + GAP;
  }
  const mean = (v: string[], or: number) => { const ys = v.flatMap((i) => at.get(i)?.y ?? []); return ys.length ? ys.reduce((a, b) => a + b) / ys.length : or; };
  /** Puts items as near to their wished row as the order allows. */
  const place = (want: [string, number][], x: number | undefined, top: number, rows: number) => {
    want.sort((a, b) => a[1] - b[1]);
    const r = want.map(([, w]) => Math.round((w - top) / ROW));
    const r0 = [...r];
    for (let i = 1; i < r.length; i++) r[i] = Math.max(r[i], r[i - 1] + 1);
    const off = Math.round(r.reduce((t, x, i) => t + x - r0[i], 0) / r.length); // spread to both sides of the wish
    for (let i = 0; i < r.length; i++) r[i] = Math.max(r[i] - off, i ? r[i - 1] + 1 : 0);
    for (let i = r.length - 1; i >= 0; i--) r[i] = Math.min(r[i], i < r.length - 1 ? r[i + 1] - 1 : rows - 1);
    want.forEach(([id], i) => at.set(id, { x: x ?? at.get(id)!.x, y: top + r[i] * ROW }));
  };
  for (let k = 0; k < 10; k++) for (const c of k % 2 ? [...cells].reverse() : cells) place(c.col.map((id) => [id, mean(near.get(id)!, at.get(id)!.y)]), undefined, c.top, c.rows);

  const gateX = PAD * 3 + (last + 1) * COL, rows = Math.max(gates.length, Math.floor((y - HEAD) / ROW));
  if (gates.length) place(gates.map((t) => [t.id, mean(t.req, 0)]), gateX, HEAD, rows);
  return { at, bands, w: gates.length ? gateX + W + PAD : gateX - PAD * 2, h: Math.max(y - GAP, HEAD + (gates.length ? rows * ROW + PAD : 0)), gateX };
}

// ---- the screen ----

type View = "list" | "map";
type Tab = "skills" | "combos" | "topics";
interface Cam { x: number; y: number; k: number }
const wide = matchMedia("(min-width: 840px)"), still = matchMedia("(prefers-reduced-motion: reduce)");
// kept while the app is open
let view: View | undefined, tab: Tab = "skills", cam: Cam | undefined;
const opened = new Set<string>();
const K0 = 0.12, K1 = 1.8, LABELS = 0.5;

export async function show(root: HTMLElement, arg: string) {
  render(html`<div class="wait"><md-circular-progress indeterminate aria-label=${L("Memuat", "Loading")}></md-circular-progress></div>`, root);
  const [g, combos] = await Promise.all([loadGraph(), loadQuestions("_combo")]);
  const learner = await learn.learner(g), begun = g.nodes.some((n) => learner.state(n.id) !== "new");
  if (!root.isConnected) return;
  render(nothing, root);
  view ??= wide.matches ? "map" : "list";

  const kids = new Map<string, string[]>(g.nodes.map((n) => [n.id, []]));
  for (const n of g.nodes) for (const r of n.req) kids.get(r)!.push(n.id);
  const gate = new Map(g.gates.map((t) => [t.id, t])), combo = new Map(g.combos.map((c, i) => [c.id, { ...c, i }]));
  const comboQ = new Map(combos.map((q) => [q.id, q]));
  const full = layout(g, new Set(g.nodes.map((n) => n.id)), g.gates);

  let est: Estimate | undefined, lay = full, only = false, query = "", dead = false;
  const known = () => begun || !!est;
  let sel: string | undefined;
  let chain = new Set<string>();
  let qs: Question[] | undefined;
  const filter = new Set<State | "start">();
  const pick = new Map<string, number>(); // question → version shown
  const has = (id: string) => g.byId.has(id) || gate.has(id) || combo.has(id);
  const title = (id: string) => { const n = g.byId.get(id) ?? gate.get(id); return n ? named(n) : `${L("Soal gabungan", "Combined problem")} ${combo.get(id)!.i + 1}`; };
  /** What practice has shown goes first, then the first test. A topic: whether what comes before it is there. */
  const skillState = (id: string): State | undefined => { const s = learner.state(id); return able(s) ? "yes" : s === "learning" ? "unsure" : est?.state(id); };
  const stateOf = (id: string): State | undefined => {
    if (!gate.has(id)) return skillState(id);
    const st = before(g, gate.get(id)!).map(skillState);
    return st.includes("no") ? "no" : st.includes("unsure") ? "unsure" : st.length && st.every((s) => s === "yes") ? "yes" : undefined;
  };
  const starts = (id: string) => !!est?.start.includes(id);

  // ---- selection ----

  function walk(from: string[], next: (id: string) => string[]) {
    const out = new Set<string>(), st = [...from];
    while (st.length) { const i = st.pop()!; if (!out.has(i)) { out.add(i); st.push(...next(i)); } }
    return out;
  }
  function select(id: string | undefined, move = true) {
    if (id && !has(id)) id = undefined;
    sel = id; qs = undefined; pick.clear();
    chain = new Set();
    if (id) {
      const base = gate.get(id)?.req ?? combo.get(id)?.uses;
      chain = walk(base ?? [id], (i) => g.byId.get(i)!.req);
      if (!base) {
        const up = walk([id], (i) => kids.get(i)!);
        up.forEach((i) => chain.add(i));
        for (const t of g.gates) if (t.req.some((r) => up.has(r))) chain.add(t.id);
      }
      chain.add(id);
      if (g.byId.has(id)) loadQuestions(id).then((q) => { if (sel === id && !dead) { qs = q; update(); } });
      else if (combo.has(id)) qs = combo.get(id)!.qs.map((q) => comboQ.get(q.id)!);
    } else only = false;
    history.replaceState(null, "", id ? `#/graf/${id}` : "#/graf");
    relayout(false);
    update();
    root.querySelector(".sheet .body")?.scrollTo(0, 0);
    if (id && move) requestAnimationFrame(() => reveal(id!));
  }
  function relayout(fitting = true) {
    lay = only && sel ? layout(g, new Set([...chain].filter((i) => g.byId.has(i))), g.gates.filter((t) => chain.has(t.id))) : full;
    if (fitting) update();
  }

  // ---- camera ----

  const port = () => root.querySelector<HTMLElement>(".port");
  let anim = 0;
  function apply() {
    const el = port();
    if (!el || !cam) return;
    const w = el.clientWidth, h = el.clientHeight, m = 80;
    cam.x = Math.min(w - m, Math.max(m - lay.w * cam.k, cam.x));
    cam.y = Math.min(h - m, Math.max(m - lay.h * cam.k, cam.y));
    el.querySelector<HTMLElement>(".layer")!.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.k})`;
    el.classList.toggle("far", cam.k < LABELS);
    el.querySelectorAll<HTMLElement>(".band-name").forEach((n) => {
      const x = Math.max(12, cam!.x + +n.dataset.x! * cam!.k + 12);
      const y = cam!.y + +n.dataset.y! * cam!.k + 6;
      n.style.transform = `translate(${x}px,${y}px)`;
      n.style.visibility = known() && y > h - 76 ? "hidden" : ""; // under the filter chips
    });
  }
  function fly(to: Cam) {
    cancelAnimationFrame(anim);
    if (!cam || still.matches) { cam = to; apply(); return; }
    const from = { ...cam }, t0 = performance.now();
    const step = (t: number) => {
      const u = Math.min(1, Math.max(0, (t - t0) / 450)), e = 1 - (1 - u) ** 4;
      cam = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, k: from.k + (to.k - from.k) * e };
      apply();
      if (u < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  /** The part of the canvas that the bottom sheet leaves free. */
  const free = () => { const el = port()!, s = !wide.matches && root.querySelector<HTMLElement>(".sheet"); return { w: el.clientWidth, h: s ? Math.max(160, s.getBoundingClientRect().top - el.getBoundingClientRect().top) : el.clientHeight }; };
  function reveal(id: string) {
    const b = lay.at.get(id);
    if (!port()?.clientWidth || !b) return;
    const { w, h } = free(), k = Math.max(cam?.k ?? 0, wide.matches ? 0.85 : 0.75);
    fly({ k, x: w / 2 - (b.x + W / 2) * k, y: h / 2 - (b.y + HGT / 2) * k });
  }
  function fit() {
    const { w, h: h0 } = free(), h = known() && h0 === port()!.clientHeight ? h0 - 48 : h0, k = Math.max(K0, Math.min(1, (w - 32) / lay.w, (h - 32) / lay.h));
    fly({ k, x: (w - lay.w * k) / 2, y: (h - lay.h * k) / 2 });
  }
  function zoom(f: number, cx?: number, cy?: number, smooth = false) {
    if (!cam) return;
    const { w, h } = free(), x = cx ?? w / 2, y = cy ?? h / 2, k = Math.min(K1, Math.max(K0, cam.k * f)), r = k / cam.k;
    const to = { k, x: x - (x - cam.x) * r, y: y - (y - cam.y) * r };
    if (smooth) fly(to); else { cancelAnimationFrame(anim); cam = to; apply(); }
  }
  function home() {
    if (cam) return apply();
    const first = sel && lay.at.has(sel) ? sel : est?.start[0];
    cam = { k: wide.matches ? 0.85 : 0.75, x: 8, y: 8 };
    if (first) { const b = lay.at.get(first)!, { w, h } = free(); cam.x = w / 2 - (b.x + W / 2) * cam.k; cam.y = h / 2 - (b.y + HGT / 2) * cam.k; }
    apply();
  }
  const ptr = new Map<number, { x: number; y: number }>();
  let moved = false, travel = 0;
  const local = (e: PointerEvent | WheelEvent) => { const r = port()!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const down = (e: PointerEvent) => { if (e.button) return; if (!ptr.size) { moved = false; travel = 0; } ptr.set(e.pointerId, local(e)); cancelAnimationFrame(anim); };
  const drag = (e: PointerEvent) => {
    const a = ptr.get(e.pointerId);
    if (!a || !cam) return;
    if (e.pointerType === "mouse" && !e.buttons) { ptr.delete(e.pointerId); return; } // released outside
    const b = local(e), other = [...ptr].find(([i]) => i !== e.pointerId)?.[1];
    travel += Math.hypot(b.x - a.x, b.y - a.y);
    if (!moved && travel < 6 && !other) { ptr.set(e.pointerId, b); return; }
    if (!moved) { moved = true; ptr.forEach((_, i) => port()!.setPointerCapture(i)); }
    if (other) {
      const d0 = Math.hypot(a.x - other.x, a.y - other.y), d1 = Math.hypot(b.x - other.x, b.y - other.y);
      cam.x += (b.x - a.x) / 2; cam.y += (b.y - a.y) / 2;
      zoom(d1 / Math.max(1, d0), (b.x + other.x) / 2, (b.y + other.y) / 2);
    } else { cam.x += b.x - a.x; cam.y += b.y - a.y; apply(); }
    ptr.set(e.pointerId, b);
  };
  const up = (e: PointerEvent) => { ptr.delete(e.pointerId); };
  const wheel = {
    handleEvent(e: WheelEvent) {
      e.preventDefault();
      const c = local(e), notch = e.deltaMode !== 0 || (!e.deltaX && Math.abs(e.deltaY) >= 60);
      if (e.ctrlKey || (notch && !e.shiftKey)) zoom(Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * (notch ? 0.0018 : 0.01)), c.x, c.y);
      else if (cam) { cancelAnimationFrame(anim); cam.x -= e.shiftKey ? e.deltaY : e.deltaX; cam.y -= e.shiftKey ? 0 : e.deltaY; apply(); }
    },
    passive: false,
  };

  // ---- canvas ----

  const cls = (id: string) => {
    const s = stateOf(id), hit = !filter.size || (s && filter.has(s)) || (filter.has("start") && starts(id));
    const dim = !hit || (sel && lay.at.has(sel) || combo.has(sel ?? "") ? !chain.has(id) : false);
    return `node ${gate.has(id) ? "gate" : ""} ${s ?? ""} ${starts(id) ? "start" : ""} ${id === sel ? "sel" : ""} ${dim ? "dim" : ""}`;
  };
  const line = (a: string, b: string) => {
    const p = lay.at.get(a)!, q = lay.at.get(b)!, x = p.x + W, y = p.y + HGT / 2, Y = q.y + HGT / 2, c = Math.min(90, (q.x - x) / 2 + 10);
    return `M${x} ${y}C${x + c} ${y} ${q.x - c} ${Y} ${q.x} ${Y}`;
  };
  function lines() {
    let direct = "", rest = "", all = "";
    const add = (a: string, b: string) => {
      if (!lay.at.has(a) || !lay.at.has(b)) return;
      if (!sel) all += line(a, b);
      else if (a === sel || b === sel) direct += line(a, b);
      else if (chain.has(a) && chain.has(b)) rest += line(a, b);
      else all += line(a, b);
    };
    for (const n of g.nodes) for (const r of n.req) add(r, n.id);
    for (const t of g.gates) for (const r of t.req) add(r, t.id);
    return svgTpl`<path class=${sel ? "all back" : "all"} d=${all}/><path class="rest" d=${rest}/><path class="direct" d=${direct}/>`;
  }
  /** Arrow keys: along the prerequisites, or up and down a column. */
  function arrow(e: KeyboardEvent) {
    const id = (e.target as HTMLElement).dataset.id;
    if (!id) return;
    const a = lay.at.get(id)!, ids = [...lay.at.keys()];
    const near = (v: string[]) => v.filter((i) => lay.at.has(i)).sort((x, y) => Math.abs(lay.at.get(x)!.y - a.y) - Math.abs(lay.at.get(y)!.y - a.y))[0];
    const to = e.key === "ArrowLeft" ? near(gate.get(id)?.req ?? g.byId.get(id)!.req)
      : e.key === "ArrowRight" ? near([...(kids.get(id) ?? []), ...g.gates.filter((t) => t.req.includes(id)).map((t) => t.id)])
      : e.key === "ArrowUp" ? near(ids.filter((i) => lay.at.get(i)!.x === a.x && lay.at.get(i)!.y < a.y))
      : e.key === "ArrowDown" ? near(ids.filter((i) => lay.at.get(i)!.x === a.x && lay.at.get(i)!.y > a.y)) : undefined;
    if (!to) return;
    e.preventDefault();
    select(to);
    root.querySelector<HTMLElement>(`.node[data-id="${to}"]`)?.focus({ preventScroll: true });
  }
  const canvas = () => {
    const ids = [...lay.at.keys()], tabbable = sel && lay.at.has(sel) ? sel : ids[0];
    return html`<div class="port" @pointerdown=${down} @pointermove=${drag} @pointerup=${up} @pointercancel=${up} @wheel=${wheel} @keydown=${arrow}
        @click=${(e: MouseEvent) => {
          if (moved) { moved = false; return; }
          const id = (e.target as HTMLElement).closest<HTMLElement>(".node")?.dataset.id;
          if (id) select(id, cam!.k < LABELS || !wide.matches); else if (sel) select(undefined);
        }}>
      <div class="layer" style="width:${lay.w}px;height:${lay.h}px">
        ${lay.bands.map((b) => html`<div class="band" style="top:${b.y}px;height:${b.h}px;width:${lay.gateX - PAD * 2}px"></div>`)}
        <svg class="lines" width=${lay.w} height=${lay.h} aria-hidden="true">${lines()}</svg>
        ${repeat(ids, (i) => i, (id) => {
          const b = lay.at.get(id)!, s = stateOf(id);
          return html`<button class=${cls(id)} data-id=${id} title=${title(id)} style="transform:translate(${b.x}px,${b.y}px)" tabindex=${id === tabbable ? 0 : -1}
              aria-pressed=${id === sel} aria-label=${s ? `${title(id)}, ${STATE[s].label}` : title(id)}>
            ${starts(id) ? icon("flag") : s ? icon(gate.has(id) && s === "no" ? "lock" : STATE[s].icon) : nothing}<span>${title(id)}</span></button>`;
        })}
      </div>
      ${lay.bands.map((b) => html`<div class="band-name title-s" data-x="0" data-y=${b.y}>${named(g.strands.find((s) => s.id === b.id)!)}</div>`)}
      ${lay.w > lay.gateX ? html`<div class="band-name title-s" data-x=${lay.gateX - 12} data-y="0">${L("Topik", "Topics")}</div>` : nothing}
    </div>
    <div class="tools">
      ${sel && !combo.has(sel) ? html`<md-filled-tonal-icon-button toggle ?selected=${only} aria-label=${L("Tampilkan yang terkait saja", "Show related only")} title=${L("Tampilkan yang terkait saja", "Show related only")}
          @click=${() => { only = !only; relayout(); requestAnimationFrame(() => (only ? fit() : reveal(sel!))); }}>${icon("focus")}${icon("focus", "selected")}</md-filled-tonal-icon-button>` : nothing}
      <md-filled-tonal-icon-button aria-label=${L("Tampilkan semua", "Show everything")} title=${L("Tampilkan semua", "Show everything")} @click=${fit}>${icon("fit")}</md-filled-tonal-icon-button>
      <md-filled-tonal-icon-button aria-label=${L("Perbesar", "Zoom in")} title=${L("Perbesar", "Zoom in")} @click=${() => zoom(1.5, undefined, undefined, true)}>${icon("add")}</md-filled-tonal-icon-button>
      <md-filled-tonal-icon-button aria-label=${L("Perkecil", "Zoom out")} title=${L("Perkecil", "Zoom out")} @click=${() => zoom(1 / 1.5, undefined, undefined, true)}>${icon("remove")}</md-filled-tonal-icon-button>
    </div>`;
  };

  // ---- lists ----

  const norm = (s: string) => s.toLowerCase();
  const match = (n: { id: string; title: string; en: string }) => norm(query).split(/\s+/).every((w) => norm(`${n.title} ${n.en} ${n.id}`).includes(w));
  const passes = (id: string) => !filter.size || filter.has(stateOf(id)!) || (filter.has("start") && starts(id));
  const item = (id: string, move = true) => html`<md-list-item type="button" class=${id === sel ? "on" : ""} @click=${() => { if (view === "map") query = ""; select(id, move); }}>
    <div slot="headline">${title(id)}</div>
    ${starts(id) ? html`<span slot="end" class="found-st start" role="img" aria-label=${L("Mulai dari sini", "Start here")} title=${L("Mulai dari sini", "Start here")}>${icon("flag")}</span>` : nothing}
    ${gate.has(id) && stateOf(id) === "no" ? html`<span slot="end" class="found-st no" role="img" aria-label=${L("Belum siap", "Not ready")} title=${L("Belum siap", "Not ready")}>${icon("lock")}</span>` : stateOf(id) ? stateIcon(stateOf(id)!, "end") : nothing}
  </md-list-item>`;
  const none = () => html`<p class="none muted">${icon("search")}<span>${L("Tidak ditemukan", "Nothing found")}</span></p>`;
  const lists: Record<Tab, () => unknown> = {
    skills: () => {
      const all = !!query || !!filter.size;
      const parts = g.strands.map((s) => ({ s, ns: g.nodes.filter((n) => n.strand === s.id && match(n) && passes(n.id)) })).filter((p) => p.ns.length);
      return parts.length ? parts.map(({ s, ns }) => {
        const on = all || opened.has(s.id);
        return html`<section>
          <md-list><md-list-item class="head" type=${all ? "text" : "button"} aria-expanded=${on} @click=${() => { if (all) return; on ? opened.delete(s.id) : opened.add(s.id); update(); }}>
            <div slot="headline">${named(s)}</div><span slot="end" class="muted label-l">${ns.length}</span>
            ${all ? nothing : html`<span slot="end" class="turn ${on ? "on" : ""}">${icon("more")}</span>`}
          </md-list-item></md-list>
          ${on ? html`<md-list class="group">${ns.map((n) => item(n.id))}</md-list>` : nothing}
        </section>`;
      }) : none();
    },
    combos: () => {
      const cs = g.combos.filter((c) => !query || c.uses.some((u) => match(g.byId.get(u)!)) || norm(comboQ.get(c.qs[0].id)!.v[0].p).includes(norm(query)));
      return cs.length ? html`<md-list class="group">${cs.map((c) => html`<md-list-item type="button" class=${c.id === sel ? "on" : ""} @click=${() => select(c.id)}>
        <span slot="start" class="num label-l muted">${combo.get(c.id)!.i + 1}</span><div slot="headline" class="prompt">${text(comboQ.get(c.qs[0].id)!.v[0].p)}</div></md-list-item>`)}</md-list>` : none();
    },
    topics: () => { const ts = g.gates.filter((t) => match(t) && (!filter.size || filter.has(stateOf(t.id)!))); return ts.length ? html`<md-list class="group">${ts.map((t) => item(t.id))}</md-list>` : none(); },
  };
  const TABS: [Tab, string][] = [["skills", L("Materi", "Skills")], ["combos", L("Gabungan", "Combined")], ["topics", L("Topik", "Topics")]];
  const listing = () => html`
    <md-tabs aria-label=${L("Isi", "Contents")} @change=${(e: Event) => { const t = TABS[(e.target as any).activeTabIndex]?.[0]; if (t && t !== tab) { tab = t; update(); root.querySelector(".rows")?.scrollTo(0, 0); } }}>
      ${TABS.map(([id, label]) => html`<md-primary-tab id="tab-${id}" aria-controls="rows" ?active=${tab === id}>${label}</md-primary-tab>`)}</md-tabs>
    ${known() && tab !== "combos" ? html`<div class="filters">${chips()}</div>` : nothing}
    <div class="rows" id="rows" role="tabpanel" aria-labelledby="tab-${tab}">${lists[tab]()}</div>`;
  const chips = () => html`<md-chip-set aria-label=${L("Penguasaan", "State")}>${(["start", "yes", "unsure", "no"] as const).filter((k) => k !== "start" || est).map((k) => html`
    <md-filter-chip class=${k} label=${k === "start" ? L("Mulai dari sini", "Start here") : STATE[k].label} ?selected=${filter.has(k)}
      @click=${(e: Event) => { const on = (e.currentTarget as any).selected; queueMicrotask(() => { on ? filter.add(k) : filter.delete(k); update(); }); }}>${icon(k === "start" ? "flag" : STATE[k].icon, "icon")}</md-filter-chip>`)}</md-chip-set>`;
  const results = () => {
    const hits = [...g.nodes, ...g.gates].filter(match).sort((a, b) => +!norm(named(a)).startsWith(norm(query)) - +!norm(named(b)).startsWith(norm(query))).slice(0, 8);
    return html`<div class="hits">${hits.length ? html`<md-list>${hits.map((n) => item(n.id))}</md-list>` : none()}</div>`;
  };

  // ---- sheet ----

  const chipRow = (label: string, ids: string[]) => ids.length ? html`<section><h3 class="title-s muted">${label}</h3><md-chip-set aria-label=${label}>${repeat(ids, (i) => i, (id) => {
    const s = stateOf(id);
    return html`<md-assist-chip label=${title(id)} title=${title(id)} @click=${() => select(id)}>${s ? icon(gate.has(id) && s === "no" ? "lock" : STATE[s].icon, "icon") : nothing}</md-assist-chip>`;
  })}</md-chip-set></section>` : nothing;
  const question = (q: Question) => {
    const i = pick.get(q.id) ?? 0, v = q.v[i];
    const roll = () => { pick.set(q.id, (i + 1 + Math.floor(Math.random() * (q.v.length - 1))) % q.v.length); update(); };
    return html`<article>
      <div class="qhead"><span class="label-l muted">${q.space} ${L("versi", "versions")}</span>
        ${q.v.length > 1 ? html`<md-icon-button aria-label=${L("Versi lain", "Another version")} title=${L("Versi lain", "Another version")} @click=${roll}>${icon("shuffle")}</md-icon-button>` : nothing}</div>
      <p class="body-l prompt">${text(v.p)}</p>
      ${v.f ? svg(v.f) : nothing}
      ${isChoice(v)
        ? html`<ul class="opts">${v.o.map((o, k) => html`<li class=${k ? "" : "ok"}><span class="scroll">${rich(o)}</span>${k ? nothing : html`<span role="img" aria-label=${L("Jawaban yang benar", "The right answer")} title=${L("Jawaban yang benar", "The right answer")}>${icon("check")}</span>`}</li>`)}</ul>`
        : html`<div class="key"><span role="img" aria-label=${L("Jawaban", "Answer")} title=${L("Jawaban", "Answer")}>${icon("check")}</span><div class="scroll">${key(v)}</div></div>`}
    </article>`;
  };
  const sheet = () => {
    if (!sel) return nothing;
    const id = sel, n: Skill | undefined = g.byId.get(id), t = gate.get(id), c = combo.get(id), s = stateOf(id);
    return html`<aside class="sheet" aria-label=${title(id)}>
      <button class="handle" aria-label=${L("Ubah tinggi", "Change the height")} @pointerdown=${grab} @click=${tall}></button>
      <header><h2 class="title-l">${title(id)}</h2><md-icon-button aria-label=${L("Tutup", "Close")} title=${L("Tutup", "Close")} @click=${() => select(undefined)}>${icon("close")}</md-icon-button></header>
      <div class="body">
        ${s ? html`<div class="state label-l">${t && s === "no" ? html`<span class="found-st no">${icon("lock")}</span>` : stateIcon(s)}${t ? { yes: L("Siap", "Ready"), unsure: STATE.unsure.label, no: L("Belum siap", "Not ready") }[s] : STATE[s].label}
          ${starts(id) ? html`<span class="found-st start">${icon("flag")}</span>${L("Mulai dari sini", "Start here")}` : nothing}</div>` : nothing}
        ${c ? nothing : html`<md-filled-tonal-button href=${t ? `#/topik/${id}` : `#/materi/${id}`}>${t ? L("Buka topik", "Open the topic") : L("Buka materi", "Open the skill")}</md-filled-tonal-button>`}
        ${n ? html`${chipRow(L("Pelajari dulu", "Learn first"), n.req)}${chipRow(L("Dipakai untuk", "Used for"), kids.get(id)!)}${chipRow(L("Topik", "Topics"), g.gates.filter((x) => x.req.includes(id)).map((x) => x.id))}` : nothing}
        ${t ? chipRow(L("Pelajari dulu", "Learn first"), t.req) : nothing}
        ${c ? chipRow(L("Materi", "Skills"), c.uses) : nothing}
        ${t ? nothing : qs ? html`<div class="qs">${qs.map(question)}</div>` : html`<div class="wait"><md-circular-progress indeterminate aria-label=${L("Memuat", "Loading")}></md-circular-progress></div>`}
        ${n ? chipRow(L("Soal gabungan", "Combined problems"), g.combos.filter((x) => x.uses.includes(id)).map((x) => x.id)) : nothing}
      </div>
    </aside>`;
  };
  // bottom sheet: half or full height; drag down to close
  let grabbed = false;
  const el = () => root.querySelector<HTMLElement>(".sheet")!;
  const tall = () => { if (grabbed) { grabbed = false; return; } el().style.height = ""; el().classList.toggle("tall"); };
  const grab = (e: PointerEvent) => {
    const h = e.currentTarget as HTMLElement, s = el(), y0 = e.clientY, h0 = s.offsetHeight;
    h.setPointerCapture(e.pointerId); grabbed = false;
    const mv = (m: PointerEvent) => { if (Math.abs(m.clientY - y0) > 5) grabbed = true; if (grabbed) { s.style.transition = "none"; s.style.height = `${h0 + y0 - m.clientY}px`; } };
    const end = () => {
      h.removeEventListener("pointermove", mv); h.removeEventListener("pointerup", end); h.removeEventListener("pointercancel", end);
      if (!grabbed) return;
      const r = s.offsetHeight / innerHeight;
      s.style.transition = ""; s.style.height = "";
      if (r < 0.3) select(undefined); else s.classList.toggle("tall", r > 0.68);
      setTimeout(() => (grabbed = false));
    };
    h.addEventListener("pointermove", mv); h.addEventListener("pointerup", end); h.addEventListener("pointercancel", end);
  };

  // ---- page ----

  function update() {
    if (dead) return;
    render(html`<div class="graf ${view} ${known() ? "known" : ""}">
      <div class="bar">
        <md-icon-button aria-label=${L("Kembali", "Back")} title=${L("Kembali", "Back")} @click=${() => goBack("#/topik")}>${icon("back")}</md-icon-button>
        <div class="search">
          <md-filled-text-field type="search" aria-label=${L("Cari", "Search")} placeholder=${L("Cari", "Search")} .value=${query} @input=${(e: Event) => { query = (e.target as HTMLInputElement).value.trimStart(); update(); }}
            @keydown=${(e: KeyboardEvent) => { if (e.key === "Escape") { query = ""; update(); } }}>
            ${icon("search", "leading-icon")}
            ${query ? html`<md-icon-button slot="trailing-icon" aria-label=${L("Hapus", "Clear")} title=${L("Hapus", "Clear")} @click=${() => { query = ""; update(); }}>${icon("close")}</md-icon-button>` : nothing}
          </md-filled-text-field>
          ${view === "map" && query ? results() : nothing}
        </div>
        <md-icon-button aria-label=${view === "map" ? L("Daftar", "List") : L("Peta", "Map")} title=${view === "map" ? L("Daftar", "List") : L("Peta", "Map")}
          @click=${() => { view = view === "map" ? "list" : "map"; query = ""; update(); if (view === "map") { if (sel) requestAnimationFrame(() => reveal(sel!)); } }}>${icon(view === "map" ? "list" : "graph")}</md-icon-button>
      </div>
      <div class="main">
        <div class="stage">${view === "map" ? html`${known() ? html`<div class="filters over">${chips()}</div>` : nothing}${canvas()}` : listing()}</div>
        ${sheet()}
      </div>
    </div>`, root);
    if (view === "map") home();
  }
  const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && !query && sel) select(undefined); };
  const resize = () => update();
  addEventListener("keydown", esc); addEventListener("resize", resize);

  const session = load();
  if (arg && has(arg)) { if (g.byId.has(arg)) opened.add(g.byId.get(arg)!.strand); if (combo.has(arg)) { tab = "combos"; } select(arg, !!cam); }
  else update();
  if (session?.events.length) estimate(g, session).then((x) => { if (dead) return; est = x; if (!arg && !sel) cam = undefined; update(); });
  return () => { dead = true; cancelAnimationFrame(anim); removeEventListener("keydown", esc); removeEventListener("resize", resize); };
}
