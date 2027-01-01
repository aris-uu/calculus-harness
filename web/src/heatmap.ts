// The speed map: one cell for every fact that is trained for speed, coloured by how quickly or how reliably it is answered.
// heatmap(g, l) goes into any template. What is chosen in it stays while the page around it is drawn again.
// initialFamily: the family it opens with, or one fact, which is then chosen in its family.
import "@material/web/button/filled-button.js";
import "@material/web/button/text-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/ripple/ripple.js";
import { html, nothing, type TemplateResult } from "lit";
import { AsyncDirective } from "lit/async-directive.js";
import { directive, type PartInfo } from "lit/directive.js";
import { ref } from "lit/directives/ref.js";
import { isDark } from "./theme.ts";
import { chart } from "./chart.ts";
import { isAtomic, type Graph, type Skill } from "./data.ts";
import { L, lang, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import { clamp, expression, fixed, LEAST, FACTS, place, signed, signTables, zoomed, type Axis, type NegativeFact, type View } from "./heat-axis.ts";
import { drillable } from "./learn/drill.ts";
import { isSpeed, trigLessons } from "./learn/modes.ts";
import { negativeFacts } from "./learn/negative.ts";
import { median, sessionHistory, speedStats } from "./learn/speed-stats.ts";
import type { Learner } from "./learn/types.ts";
import { day } from "./parts.ts";
import { tex } from "./tex.ts";
import "./heatmap.css";

type Stats = ReturnType<typeof speedStats>;
/** What one cell stands for. Mostly a skill; a square and its root are one skill in two cells, each with its own question.
 *  key: tells the cells apart and is the way to its drill. alone: counted over all questions it is asked by. */
interface Cell extends Skill { key?: string; alone?: true }
/** parts: the tables of a family, one shown at a time; none: tiles. */
interface Family { id: string; name: string; skills: Cell[]; parts: Table[]; drill?: string }
interface Table {
  kind: "plain" | "quadrants" | "circle" | "pairs"; label: string; sign: string; rows: number[]; cols: number[]; at: (r: number, c: number) => Cell | undefined; name: (r: number, c: number) => string;
  /** rows in one of the columns that stand side by side */
  half?: number; heads?: (c: number) => unknown;
}
const keyOf = (n: Cell) => n.key ?? n.id;

const POINTS = 30; // in the line of one fact
const OTHER = "*";
const SHORT: Record<string, string> = { a_mulfact: L("Kali", "Multiply"), a_divfact: L("Bagi", "Divide"), a_add: L("Tambah", "Add"), a_sub: L("Kurang", "Subtract"), a_sqrt: L("Kuadrat dan akar", "Squares and roots"),
  a_ns_cubes: L("Kubik dan akar", "Cubes and roots"), a_ns_pow2: L("Pangkat dari 2", "Powers of 2"), a_ns_pow35: L("Pangkat dari 3–6", "Powers of 3–6"), d_quad_sign: L("Tanda per kuadran","Quadrant signs"), d_special: L("Sudut istimewa", "Special angles"),
  d_ns_pyth_prim: L("Tripel Pythagoras", "Pythagorean triples"), a_ns_frac_dec: L("Pecahan dan desimal", "Fractions and decimals") };

const number = (n: number, digits = 0) => n.toLocaleString(lang === "en" ? "en-GB" : "id-ID", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const ms = (n: number) => `${number(Math.round(n))} ms`;
const percent = (n: number) => `${number(Math.round(n * 100))}%`;
const second = L("detik", "s");
const time = (n?: number) => n === undefined ? "–" : ms(n);
const PICK = L("Jenis soal", "Kind of question"), CLOSE = L("Tutup", "Close"), DRILL = L("Latih · 1 menit", "Practise · 1 min"), NONE = L("belum diukur", "not measured yet");
const MEDIAN = L("Waktu median", "Median time"), RIGHT = L("Ketepatan", "Accuracy"), UNDEFINED = L("tak terdefinisi", "undefined");
const undefinedTan = new Set(["d_tan_90", "d_tan_270"]); // asked and timed like the rest; that it has no value is the answer
const scheme = matchMedia("(prefers-color-scheme: dark)");
const last: { family: string; view: View; weakest: boolean; part: Record<string, number> } = { family: "", view: "speed", weakest: false, part: {} }; // what was open, for coming back from a drill

const angles = new Map([[0,"0"],[30,"π/6"],[45,"π/4"],[60,"π/3"],[90,"π/2"],[120,"2π/3"],[135,"3π/4"],[150,"5π/6"],[180,"π"],[210,"7π/6"],[225,"5π/4"],[240,"4π/3"],[270,"3π/2"],[300,"5π/3"],[315,"7π/4"],[330,"11π/6"]]);
const functions = ["sin","cos","tan"];
/** sin 30° is also sin π/6: a fact is asked in both. */
const name = (n: Skill) => { const m = n.id.match(/^d_(sin|cos|tan)_(\d+)$/), a = m && angles.get(+m[2]); return a && a !== "0" ? `${m![1]} ${a} · ${m![2]}°` : title(n); };
const categories: [string,string[]][] = [
  [L("Aritmetika","Arithmetic"),["a_mulfact","a_divfact","a_add","a_sub","pairs"]],
  [L("Bilangan negatif","Negative numbers"),["neg/add","neg/sub","neg/mul","neg/div","neg"]],
  [L("Pangkat dan akar","Powers and roots"),["a_sqrt","a_ns_cubes","a_ns_pow2","a_ns_pow35"]],
  [L("Pecahan","Fractions"),["a_ns_frac_dec","fractions"]],
  [L("Geometri dan trigonometri","Geometry and trigonometry"),["d_special","d_quad_sign","d_ns_pyth_prim"]],
];
// Interpolate in sRGB, exactly as on the colour bar. Choose the higher contrast ink.
// Dark: teal to mint, lighter as it gets better; the weakest still has 3:1 on the surface.
const palette = () => isDark() ? [[62,106,126],[74,160,134],[184,246,205]] : [[244,235,184],[140,195,155],[15,81,56]];
function shade(x: number) {
  const stops = palette(), t = clamp(x)*2, i = Math.min(1,Math.floor(t));
  const rgb = stops[i].map((a,j) => Math.round(a+(stops[i+1][j]-a)*(t-i)));
  const luminance = rgb.reduce((sum,v,j) => sum + [0.2126,0.7152,0.0722][j]*(v <= 10 ? v/3294.6 : ((v/255+0.055)/1.055)**2.4),0);
  return "background:rgb("+rgb.join(",")+");color:"+(luminance > 0.179 ? "#000" : "#fff");
}

// The operations with negative numbers, and the broad skills that their facts take the place of.
const NEGATIVE: [string, NegativeFact["op"], string, string[]][] = [
  ["neg/add", "+", L("Tambah negatif", "Add negatives"), ["a_neg_add","a_neg_add_same","a_neg_add_diff"]],
  ["neg/sub", "-", L("Kurang negatif", "Subtract negatives"), ["a_neg_sub","a_neg_sub_neg"]],
  ["neg/mul", "*", L("Kali negatif", "Multiply negatives"), ["a_neg_mul"]],
  ["neg/div", "/", L("Bagi negatif", "Divide negatives"), ["a_neg_div"]],
];
/** Old links and broad skills: the map, and the part of it, that they are found in now. */
const ELSEWHERE = new Map<string, [string, number?]>([...NEGATIVE.flatMap(([id,,,old]) => old.map(k => [k, [id]] as [string, [string]])),
  ...[...trigLessons].map(k => [k, ["d_special", ({ d_cos_special: 1, d_tan_val: 2 } as Record<string, number>)[k]]] as [string, [string, number?]]),
  ...["a_sqrt","a_ns_cubes"].flatMap(k => ["/power","/root"].map(x => [k + x, [k]] as [string, [string]]))]);

function families(g: Graph): Family[] {
  const out: Family[] = [], replaced = new Set<string>();
  for (const [id, kids] of g.children) {
    const n = g.byId.get(id), own = kids.map(k => g.byId.get(k)!), skills = n && isSpeed(n) ? own : own.filter(isSpeed);
    if (id.startsWith("neg/") || negativeIds.has(kids[0])) continue;
    if (id === "a_sqrt" || id === "a_ns_cubes") out.push(powers(id, skills));
    else if (n && skills.length) out.push({ id, name: SHORT[id] ?? title(n), skills, parts: id === "d_special" ? circles(skills) : [table(id, skills) ?? []].flat(), drill: id });
  }
  for (const [id, op, name, old] of NEGATIVE) {
    const cells = new Map<string, Cell>(negativeFacts.flatMap(x => { const n = x.op === op && g.byId.get(x.id); return n && n.auto ? [[x.id, { ...n, alone: true }]] : []; }));
    const parts = signTables(negativeFacts.filter(x => cells.has(x.id)), op).map((t): Table => ({
      kind: "plain", label: t.name, sign: { "+": "+", "-": "−", "*": "×", "/": "÷" }[op], rows: t.rows, cols: t.cols,
      at: (r, c) => cells.get(t.at.get(`${r},${c}`)!), name: (r, c) => expression(op, r, c) }));
    if (!parts.length) continue;
    for (const k of old) replaced.add(k);
    out.push({ id, name, skills: [...cells.values()], parts, drill: id });
  }
  const rest = g.nodes.filter(n => !isAtomic(n) && !trigLessons.has(n.id) && !replaced.has(n.id) && !negativeIds.has(n.id) && !g.children.get(n.id)?.length && drillable(n) && isSpeed(n));
  const buckets: [string,string,RegExp][] = [
    ["neg",replaced.size ? L("Tanda hasil kali","Sign of a product") : L("Bilangan negatif","Negative numbers"),/^a_neg/],
    ["fractions",L("Pecahan dan persen","Fractions and percentages"),/^a_(fr|ns_frac|ns_pct)/],
    ["pairs",L("Pasangan angka","Number pairs"),/^a_ns_/],
    [OTHER,L("Lainnya","Others"),/.*/],
  ];
  for (const [id,name,match] of buckets) {
    const skills=rest.filter(n=>match.test(n.id) && !out.some(f=>f.skills.includes(n)));
    if (skills.length) out.push({id,name,skills,parts:[]});
  }
  const first = Object.keys(SHORT), place = (f: Family) => f.id === OTHER ? 99 : first.indexOf(f.id) < 0 ? 98 : first.indexOf(f.id);
  return out.sort((a, b) => place(a) - place(b));
}
const negativeIds = new Set(negativeFacts.map(x => x.id));

/** n² beside √n²: one skill, but each direction measured by its own question. */
function powers(id: string, skills: Skill[]): Family {
  const cube = id === "a_ns_cubes", sides = ["power", "root"], cells = new Map<string, Cell>();
  for (const n of skills) {
    const base = parseInt(title(n)), titles = [n.title.split(" dan "), n.en.split(" and ")];
    sides.forEach((side, i) => cells.set(`${base},${i}`, { ...n, key: `${n.id}/${side}`, title: titles[0][i], en: titles[1][i], auto: { ...n.auto!, q: [n.auto!.q[i]] } }));
  }
  const rows = [...new Set([...cells.keys()].map(k => parseInt(k)))].sort((a, b) => a - b), at = (r: number, c: number) => cells.get(`${r},${c}`);
  const power = cube ? "n^3" : "n^2";
  return { id, name: SHORT[id], skills: [...cells.values()], drill: id, parts: [{ kind: "pairs", label: SHORT[id], sign: "n", rows, cols: [0, 1], half: cube ? 6 : 9, at, name: (r, c) => title(at(r, c)!),
    heads: c => tex(c ? `\\sqrt${cube ? "[3]" : ""}{${power}}` : power) }] };
}
/** One circle for each function: the angles where they are. */
const circles = (skills: Skill[]) => functions.map((fn): Table => ({ kind: "circle", label: fn, sign: "θ", rows: [...angles.keys()], cols: [0],
  at: r => skills.find(n => n.id === `d_${fn}_${r}`), name: r => `${fn} ${angles.get(r)}` }));

/** The facts of a family as a table; nothing if they don't make one. a × b and b × a are one fact in two cells. */
function table(id: string, skills: Skill[]): Table | undefined {
  const label = "";
  if (id === "d_quad_sign") {
    const at = (r:number,c:number) => skills.find(n=>n.id === "d_sign_"+functions[c]+"_"+r);
    return {kind:"quadrants", label, sign:"Q", rows:[1,2,3,4], cols:[0,1,2], at, name:(r,c)=>title(at(r,c)!)};
  }
  const cells = new Map<string, Skill>(), names = new Map<string, string>(), rows = new Set<number>(), cols = new Set<number>();
  let sign = "";
  const mirrored: [number, number, Skill, string][] = [];
  const put = (r: number, c: number, n: Skill, name: string) => { if (cells.has(`${r},${c}`)) return; rows.add(r); cols.add(c); cells.set(`${r},${c}`, n); names.set(`${r},${c}`, name); };
  for (const n of skills) {
    const m = title(n).match(/^(\d+)\s*([×+−–÷-])\s*(\d+)/);
    if (!m) return;
    const sign1 = m[2] === "-" || m[2] === "–" ? "−" : m[2], a = +m[1], b = +m[3];
    if (sign && sign !== sign1) return;
    sign = sign1;
    const name = (r: number, c: number) => sign1 === "÷" ? `${r * c} ÷ ${c}` : `${r} ${sign1} ${c}`;
    const [r, c] = sign === "÷" ? [a / b, b] : [a, b]; // a division stands where its multiplication does
    put(r, c, n, name(r, c));
    if (sign !== "−") mirrored.push([c, r, n, name(c, r)]); // the rows of a subtraction are what is taken from
  }
  for (const x of mirrored) put(...x);
  if (rows.size < 2 || cols.size < 2) return; // one row: shown with its titles instead
  const up = (xs: Set<number>) => [...xs].sort((a, b) => a - b);
  return { kind: "plain", label, sign, rows: up(rows), cols: up(cols), at: (r, c) => cells.get(`${r},${c}`), name: (r, c) => names.get(`${r},${c}`)! };
}

class Heatmap extends AsyncDirective {
  private g!: Graph;
  private l!: Learner;
  private all: Family[] = [];
  private stats = new Map<string, Stats>();
  private family = last.family;
  private view: View = last.view;
  private weakest = last.weakest; // the colours compare the facts with each other, not with the target
  private axis: Axis | undefined; // that comparison, for the map on show
  private chosen: string | undefined;
  private tab = ""; // the one cell that Tab reaches
  private point = -1;
  private sheet: "" | "fact" | "family" = ""; // what is open over the map, where there is no room beside it
  private initial: string | undefined;
  private own = false; // on the page of one family: only its own maps
  private root?: HTMLElement;

  constructor(part: PartInfo) { super(part); scheme.addEventListener("change", this.redraw); }
  disconnected() { scheme.removeEventListener("change", this.redraw); }
  reconnected() { scheme.addEventListener("change", this.redraw); this.redraw(); }

  render(g: Graph, l: Learner, initialFamily?: string, own = false) {
    if (g !== this.g) { this.g = g; this.all = families(g); }
    if (initialFamily !== this.initial) {
      this.initial = initialFamily;
      const [id, part] = ELSEWHERE.get(initialFamily ?? "") ?? [initialFamily], mine = (n: Cell) => !!id && [id, initialFamily].some(x => x === n.id || x === keyOf(n));
      const f = this.all.find(x => x.id === id) ?? this.all.find(x => x.skills.some(mine));
      if (f) {
        this.show(f);
        if (part !== undefined) last.part[f.id] = part;
        const n = f.skills.find(mine);
        if (n) { this.chosen = keyOf(n); this.find(f, this.chosen); }
      }
    }
    this.own = own;
    this.l = l;
    this.stats.clear();
    return this.draw();
  }

  private show(f: Family) { this.family = last.family = f.id; this.chosen = undefined; this.tab = ""; this.point = -1; }
  /** The table on show; of a family without one: nothing. */
  private part(f: Family) { return f.parts[last.part[f.id] ?? 0] ?? f.parts[0]; }
  private cells(t: Table) { return t.rows.flatMap(r => t.cols.flatMap(c => { const n = t.at(r, c); return n ? [{ key: keyOf(n), at: `${r},${c}` }] : []; })); }
  /** Opens the part that a fact is in, with Tab on it. */
  private find(f: Family, key: string) {
    for (const [i, t] of f.parts.entries()) { const cell = this.cells(t).find(x => x.key === key); if (cell) { last.part[f.id] = i; this.tab = cell.at; return; } }
  }
  private redraw = () => { if (this.isConnected) this.setValue(this.draw()); };
  private of(n: Cell) {
    const q = !n.alone && n.auto?.q.length === 1 ? n.auto.q[0] : undefined, key = keyOf(n);
    let s = this.stats.get(key);
    if (!s) this.stats.set(key, s = speedStats(this.l, n.id, q));
    return s;
  }
  /** What is compared: the time as a power of two, in seconds or, where targets differ, in targets; or the share of right answers. */
  private value(n: Cell, even: boolean) {
    const s = this.of(n);
    return this.view === "accuracy" ? s.accuracy : s.ms === undefined ? undefined : Math.log2(s.ms / 1000 / (even ? 1 : n.auto!.s));
  }
  /** Answered often enough to be compared with the others. Of the time only right answers tell. */
  private enough(n: Cell) { const s = this.of(n); return (this.view === "speed" ? Math.round((s.accuracy ?? 0) * s.count) : s.count) >= LEAST; }
  private compare(f: Family) {
    const even = this.even(f);
    return zoomed(this.view, f.skills.filter(n => this.enough(n)).flatMap(n => this.value(n, even) ?? []));
  }
  private even(f: Family) { return f.skills.every(x => x.auto!.s === f.skills[0].auto!.s); }
  /** 0 to 1: the place on the colour bar against the target. Strong is 1 in both views. */
  private score(n: Cell) {
    const s = this.of(n), v = this.value(n, false);
    return v === undefined || this.view === "accuracy" && s.count < LEAST ? undefined : place(v, fixed(this.view));
  }
  /** The same on the colour bar of the map on show. */
  private shown(f: Family, n: Cell) {
    if (!this.weakest) return this.score(n);
    const v = this.value(n, this.even(f));
    return this.axis && v !== undefined && this.enough(n) ? place(v, this.axis) : undefined;
  }
  private blank(n: Cell) { const s = this.of(n); return this.view === "speed" ? s.ms === undefined : !s.count; }
  /** Without a colour: an outline where nothing is measured, plain grey where there is too little to judge. */
  private look(f: Family, n: Cell) { const x = this.shown(f, n); return { cls: this.blank(n) ? "blank" : x === undefined ? "few" : "", style: x === undefined ? "" : shade(x) }; }

  private choose(id: string | undefined) {
    const beside = !!this.root?.querySelector<HTMLElement>(".heat-side")?.getClientRects().length;
    if (beside && this.chosen === id) id = undefined;
    if (this.chosen !== id) this.point = -1;
    this.chosen = id;
    if (id && !beside) this.open("fact"); else this.redraw();
  }
  private open(what: "fact" | "family") {
    if (this.sheet !== what) this.point = -1;
    this.sheet = what;
    this.redraw();
    this.root?.querySelector<HTMLDialogElement>(".heat-more")?.showModal();
  }
  /** The fact before or after this one, in the order of the map. */
  private step(f: Family, by: number) {
    const t = this.part(f), cells = t ? this.cells(t) : f.skills.map(n => ({ key: keyOf(n), at: "" }));
    const order = cells.filter((x, i) => cells.findIndex(y => y.key === x.key) === i), i = order.findIndex(x => x.key === this.chosen), to = order[(i + by + order.length) % order.length];
    this.chosen = to.key; this.tab = to.at; this.point = -1;
    this.redraw();
  }

  private spoken(n: Cell) {
    const s = this.of(n), answer = undefinedTan.has(n.id) ? `${UNDEFINED}, ` : "";
    if (this.blank(n)) return answer + NONE;
    return answer + (this.view === "speed" ? `${number(s.ms! / 1000, 1)} ${second}` : L(`${percent(s.accuracy!)} benar dari ${s.count} jawaban`, `${percent(s.accuracy!)} right of ${s.count} answers`));
  }

  private groups(f: Family) {
    const select = (x: Family, e: Event) => {
      (e.currentTarget as HTMLElement).closest("dialog")?.close();
      if (x === f) return;
      this.show(x);
      this.redraw();
    };
    const option = (x: Family) => {
      const values = x.skills.map(n => this.score(n)).filter(v => v !== undefined).sort((a, b) => a - b);
      return html`<button type="button" class="heat-option label-l" aria-pressed=${x === f} @click=${(e: Event) => select(x, e)}><i class=${values.length ? "" : "blank"} style=${values.length ? shade(values[values.length >> 1]) : ""}></i><span>${x.name}</span></button>`;
    };
    const placed = new Set(categories.flatMap(c => c[1])), others = this.all.filter(x => !placed.has(x.id)).map(x => x.id);
    return [...categories, [L("Lainnya", "Others"), others] as [string, string[]]].map(([label, ids]) => {
      const xs = ids.flatMap(id => this.all.find(x => x.id === id) ?? []);
      return xs.length ? html`<section role="group" aria-label=${label}><h3 class="title-s">${label}</h3><div>${xs.map(option)}</div></section>` : nothing;
    });
  }

  private draw() {
    const f = this.all.find(x => x.id === this.family) ?? this.all[0];
    if (!f) return nothing;
    this.axis = this.weakest ? this.compare(f) : undefined;
    const t = this.part(f), n = f.skills.find(x => keyOf(x) === this.chosen);
    const switcher = (label: string, options: [string, boolean, () => void][], cls = "") => html`<div class="join ${cls}" role="group" aria-label=${label}>${options.map(([name, on, run]) => html`<button type="button" class="label-l" aria-pressed=${on} @click=${() => { run(); this.redraw(); }}><md-ripple></md-ripple>${name}</button>`)}</div>`;
    const view = (v: View, name: string): [string, boolean, () => void] => [name, this.view === v, () => { this.view = last.view = v; }];
    const dialog = (e: Event) => (e.currentTarget as HTMLElement).closest(".heatmap")!.querySelector<HTMLDialogElement>(".heat-pick")!.showModal();
    const outside = (e: Event) => { if (e.target === e.currentTarget) (e.target as HTMLDialogElement).close(); };
    const shut = (e: Event) => (e.currentTarget as HTMLElement).closest("dialog")!.close();
    return html`<div class="heatmap ${this.own ? "own" : ""} ${isDark() ? "night" : ""}" ${ref(el => { this.root = el as HTMLElement | undefined; })}><div class="heat-body">
      ${this.own ? nothing : html`<nav class="heat-list" aria-label=${PICK}>${this.groups(f)}</nav>`}
      <div class="heat-main">
        <div class="heat-tools">
          ${this.own ? html`<span></span>`
            : html`<button type="button" class="heat-picker title-m" aria-haspopup="dialog" aria-label=${`${PICK}: ${f.name}`} @click=${dialog}><span>${f.name}</span>${icon("more")}</button>`}
          <md-filled-tonal-button class="heat-chart" aria-haspopup="dialog" @click=${() => this.open("family")}>${icon("insights", "icon")}${L("Grafik", "Chart")}</md-filled-tonal-button>
        </div>
        ${switcher(L("Warna menunjukkan", "Colour shows"), [view("speed", L("Kecepatan", "Speed")), view("accuracy", L("Ketepatan", "Accuracy"))])}
        ${f.parts.length > 1 ? switcher(f.id === "d_special" ? L("Fungsi", "Function") : L("Tanda", "Signs"), f.parts.map((x, i) => [x.label, x === t, () => { if (x === t) return; last.part[f.id] = i; this.chosen = undefined; this.tab = ""; this.point = -1; }]), f.parts.length > 3 ? "many" : "") : nothing}
        ${this.scale(f, n, switcher(L("Warna dibandingkan dengan", "Colours compared with"), [
          [this.view === "speed" ? L("Target", "Target") : "50–100%", !this.weakest, () => { this.weakest = last.weakest = false; }],
          [L("Terlemah", "Weakest"), this.weakest, () => { this.weakest = last.weakest = true; }]], "small"))}
        ${!t ? this.tiles(f) : t.kind === "circle" ? this.circle(f, t) : this.grid(f, t)}
        ${!f.drill ? nothing : this.own ? html`<md-filled-tonal-button class="heat-all" href="#/latih/${f.drill}">${icon("bolt", "icon")}${DRILL}</md-filled-tonal-button>`
          : html`<md-filled-button class="heat-all" href="#/latih/${f.drill}">${icon("bolt", "icon")}${DRILL}</md-filled-button>`}
      </div>
      <section class="heat-side" aria-label=${n ? name(n) : f.name}>${n ? this.fact(f, n, () => this.choose(undefined)) : this.whole(f)}</section>
    </div>
    ${this.own ? nothing : html`<dialog class="heat-sheet heat-pick" aria-label=${PICK} @click=${outside}><div>
      <header><h2 class="title-l">${PICK}</h2><md-icon-button aria-label=${CLOSE} @click=${shut}>${icon("close")}</md-icon-button></header>${this.groups(f)}</div></dialog>`}
    <dialog class="heat-sheet heat-more" aria-label=${this.sheet === "fact" && n ? name(n) : f.name} @click=${outside} @close=${() => { this.sheet = ""; this.point = -1; this.redraw(); }}>
      ${this.sheet ? html`<div>${this.sheet === "fact" && n ? this.fact(f, n, shut) : this.whole(f, shut)}</div>` : nothing}</dialog></div>`;
  }

  private grid(f: Family, t: Table) {
    const tab = this.tab || this.cells(t)[0].at, half = t.half ?? 0; // long and narrow: in columns side by side
    const [onRow, onCol] = this.chosen ? tab.split(",").map(Number) : [];
    const move = (e: KeyboardEvent, r: number, c: number) => {
      const step = ({ ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] } as Record<string, [number, number]>)[e.key];
      const filled = t.cols.filter(x => t.at(r, x)), edge = e.key === "Home" ? filled[0] : e.key === "End" ? filled.at(-1) : undefined;
      if (!step && edge === undefined || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      let to: string | undefined;
      const next = half && step?.[1] ? t.rows[t.rows.indexOf(r) + step[1] * half] : undefined;
      if (edge !== undefined) to = `${r},${edge}`;
      else if (next !== undefined && !t.cols.includes(c + step[1])) to = `${next},${step[1] > 0 ? t.cols[0] : t.cols.at(-1)}`;
      else for (let i = t.rows.indexOf(r) + step[0], k = t.cols.indexOf(c) + step[1]; i >= 0 && k >= 0 && i < t.rows.length && k < t.cols.length; i += step[0], k += step[1])
        if (t.at(t.rows[i], t.cols[k])) { to = `${t.rows[i]},${t.cols[k]}`; break; }
      if (!to) return;
      const box = (e.currentTarget as HTMLElement).closest('[role="grid"]')!;
      this.tab = to; this.redraw();
      box.querySelector<HTMLElement>(`[data-at="${to}"]`)?.focus();
    };
    const quadrants = t.kind === "quadrants", divide = t.sign === "÷"; // the rows of a division are its results
    const rowName = (r: number) => quadrants ? ["", "I", "II", "III", "IV"][r] : divide ? `=${signed(r)}` : signed(r);
    const corner = quadrants ? L("Kuadran", "Quadrant") : divide ? "" : t.sign;
    const heads = (again = false) => html`<div role=${again ? "presentation" : "row"} aria-hidden=${again ? "true" : "false"}><span class="head" role=${again ? "presentation" : "columnheader"}>${corner}</span>${t.cols.map(c => html`<span class="head ${quadrants ? "label-l" : ""} ${!half && onCol === c ? "on" : ""}" role=${again ? "presentation" : "columnheader"}>${t.heads ? t.heads(c) : quadrants ? functions[c] : divide ? `÷${signed(c)}` : signed(c)}</span>`)}</div>`;
    const row = (r: number) => html`<div role="row"><span class="head ${onRow === r ? "on" : ""}" role="rowheader">${rowName(r)}</span>${t.cols.map(c => {
      const n = t.at(r, c), at = `${r},${c}`, look = n && this.look(f, n), key = n && keyOf(n);
      return n ? html`<button type="button" role="gridcell" class="heat-cell ${look!.cls}" style=${look!.style} data-at=${at} tabindex=${tab === at ? 0 : -1} aria-selected=${this.chosen === key} aria-label=${`${t.name(r, c)}: ${this.spoken(n)}`}
        @click=${() => { this.tab = at; this.choose(key); }} @keydown=${(e: KeyboardEvent) => move(e, r, c)}></button>` : html`<span role="gridcell"></span>`;
    })}</div>`;
    if (half) return html`<div class="heat-pairs" role="grid" aria-label=${f.name} style="--blocks:${Math.ceil(t.rows.length / half)}">${Array.from({ length: Math.ceil(t.rows.length / half) }, (_, i) => html`<div class="heat-grid" role="rowgroup" style="--cols:${t.cols.length}">${heads(i > 0)}${t.rows.slice(i * half, (i + 1) * half).map(row)}</div>`)}</div>`;
    return html`<div class="heat-grid ${quadrants ? "quadrants" : ""} ${t.cols.length > 9 ? "dense" : ""}" role="grid" aria-label=${t.label ? `${f.name}, ${t.label}` : f.name} style="--cols:${t.cols.length}">${heads()}${t.rows.map(row)}</div>`;
  }

  /** The unit circle: every angle where it is, its name inside. Arrow keys go round. */
  private circle(f: Family, t: Table) {
    const tab = this.tab || this.cells(t)[0].at, spot = (d: number, r: number) => `left:${(50 + r * Math.cos(d * Math.PI / 180)).toFixed(2)}%;top:${(50 - r * Math.sin(d * Math.PI / 180)).toFixed(2)}%`;
    const move = (e: KeyboardEvent, r: number) => {
      const by = ({ ArrowRight: -1, ArrowDown: -1, ArrowLeft: 1, ArrowUp: 1 } as Record<string, number>)[e.key], size = t.rows.length;
      if (!by && e.key !== "Home" && e.key !== "End" || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      const box = (e.currentTarget as HTMLElement).closest(".heat-circle")!;
      this.tab = `${by ? t.rows[(t.rows.indexOf(r) + by + size) % size] : e.key === "Home" ? t.rows[0] : t.rows[size - 1]},0`; this.redraw();
      box.querySelector<HTMLElement>(`[data-at="${this.tab}"]`)?.focus();
    };
    return html`<div class="heat-circle" role="group" aria-label=${`${f.name}, ${t.label}`}>${t.rows.map(r => {
      const n = t.at(r, 0);
      if (!n) return nothing;
      const at = `${r},0`, look = this.look(f, n), on = this.chosen === n.id;
      return html`<button type="button" class="heat-cell ${look.cls} ${undefinedTan.has(n.id) ? "undef" : ""}" style="${spot(r, 45)};${look.style}" data-at=${at} tabindex=${tab === at ? 0 : -1} aria-pressed=${on} aria-label=${`${name(n)}: ${this.spoken(n)}`}
        @click=${() => { this.tab = at; this.choose(n.id); }} @keydown=${(e: KeyboardEvent) => move(e, r)}></button><span class="label-l ${on ? "on" : ""}" aria-hidden="true" style=${spot(r, r % 90 ? 33 : 36)}>${angles.get(r)}</span>`;
    })}</div>`;
  }

  private tiles(f: Family) {
    const short = f.skills.every(n => title(n).length <= 6); // 5², √16, 1/8: room for it in a square
    return html`<div class="heat-tiles ${short ? "squares" : ""}">${f.skills.map(n => { const look = this.look(f, n), key = keyOf(n); return html`<button type="button" class="heat-tile label-l ${look.cls}" style=${look.style} aria-pressed=${this.chosen === key} aria-label=${`${title(n)}: ${this.spoken(n)}`} @click=${() => this.choose(key)}>${title(n)}</button>`; })}</div>`;
  }

  /** The colour bar, with the place of the chosen fact on it. */
  private scale(f: Family, n: Cell | undefined, switcher: TemplateResult) {
    const speed = this.view === "speed", even = this.even(f), at = n && this.shown(f, n), a = this.weakest ? this.axis : fixed(this.view, even && speed ? f.skills[0].auto!.s : 1);
    const write = (v: number) => { if (!speed) return percent(v); return (2 ** v).toLocaleString(lang === "en" ? "en-GB" : "id-ID", { maximumSignificantDigits: 3 }) + (even ? "" : "×"); };
    const unit = !speed ? "" : even ? " " + second : " target";
    const ticks = a && [`${speed ? "≥" : "≤"} ${write(a.weak)}${unit}`, write((a.weak + a.strong) / 2), `${speed ? "≤ " : a.strong < 1 ? "≥ " : ""}${write(a.strong)}`];
    const t = this.part(f), cells = t ? t.rows.flatMap(r => t.cols.flatMap(c => t.at(r, c) ?? [])) : f.skills, blank = cells.some(x => this.blank(x)), few = cells.some(x => this.look(f, x).cls === "few"), undef = cells.some(x => undefinedTan.has(x.id));
    return html`<div class="heat-scale label-m">
      <div class="bar-of ${a ? "" : "off"}" style=${a ? `background:linear-gradient(to right,${palette().map(c => `rgb(${c.join(",")})`).join(",")})` : ""}>${at === undefined ? nothing : html`<i style=${`left:${at * 100}%`}></i>`}</div>
      ${ticks ? html`<div class="ticks">${ticks.map(x => html`<span>${x}</span>`)}</div>` : html`<div>${L(`Perlu ${FACTS} sel dengan ${LEAST} jawaban${speed ? " benar" : ""}`, `Needs ${FACTS} cells with ${LEAST} ${speed ? "right " : ""}answers`)}</div>`}
      <div class="under">${switcher}<div class="keys">${blank ? html`<span><i class="blank"></i>${L("Belum diukur", "Not measured yet")}</span>` : nothing}${few ? html`<span><i class="few"></i>${speed ? L(`Kurang dari ${LEAST} jawaban benar`, `Fewer than ${LEAST} right answers`) : L(`Kurang dari ${LEAST} jawaban`, `Fewer than ${LEAST} answers`)}</span>` : nothing}${undef ? html`<span><i class="blank undef"></i>${L("Tak terdefinisi", "Undefined")}</span>` : nothing}</div></div>
    </div>`;
  }

  private numbers(xs: [string, string][]) { return html`<dl>${xs.map(([k, v]) => html`<div><dt class="label-m">${k}</dt><dd class="title-l">${v}</dd></div>`)}</dl>`; }

  private whole(f: Family, close?: (e: Event) => void) {
    const qs = new Set(f.skills.flatMap(n => n.auto!.q)), all = f.skills.map(n => this.of(n)), done = all.filter(s => s.count), count = done.reduce((sum, s) => sum + s.count, 0);
    // facts that share their questions with others: what was asked of them, each answer once
    const attempts = f.skills[0].alone ? [...new Map(f.skills.flatMap(n => this.l.attempts(n.id)).map(a => [a.id, a])).values()].sort((a, b) => a.t - b.t) : this.l.attempts().filter(a => qs.has(a.q));
    return html`<header><h2 class="title-l">${f.name}</h2>${close ? html`<md-icon-button aria-label=${CLOSE} @click=${close}>${icon("close")}</md-icon-button>` : nothing}</header>
      ${this.numbers([[MEDIAN, time(median(all.flatMap(s => s.ms ?? [])))], [RIGHT, count ? percent(done.reduce((sum, s) => sum + s.accuracy! * s.count, 0) / count) : "–"], [L("Terukur", "Measured"), `${done.length}/${all.length}`]])}
      ${this.trend(sessionHistory(attempts))}`;
  }

  private fact(f: Family, n: Cell, close: (e: Event) => void) {
    const s = this.of(n);
    return html`<header><h2 class="title-l">${name(n)}</h2>
        <md-icon-button aria-label=${L("Sebelumnya", "Previous")} @click=${() => this.step(f, -1)}>${icon("left")}</md-icon-button><md-icon-button aria-label=${L("Berikutnya", "Next")} @click=${() => this.step(f, 1)}>${icon("right")}</md-icon-button><md-icon-button aria-label=${CLOSE} @click=${close}>${icon("close")}</md-icon-button></header>
      ${undefinedTan.has(n.id) ? html`<p class="body-m muted">${L("Tak terdefinisi", "Undefined")}</p>` : nothing}
      ${this.numbers([[MEDIAN, time(s.ms)], [RIGHT, s.count ? percent(s.accuracy!) : "–"], [L("Jawaban", "Answers"), number(s.count)]])}
      ${this.trend(s.history)}
      <div class="heat-acts"><md-filled-button href="#/latih/${keyOf(n)}">${icon("bolt", "icon")}${DRILL}</md-filled-button><md-text-button href="#/materi/${n.id}">${L("Materi", "Skill")}</md-text-button></div>`;
  }

  private trend(history: Stats["history"]) {
    const line = history.slice(-POINTS);
    return html`<div class="heat-trend"><h3 class="title-s">${L("Waktu median per sesi", "Median time per session")}</h3>
      ${line.length > 1 ? chart(line.map(x => ({ v: x.ms, value: ms(x.ms), when: day(x.t, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) })), Math.min(this.point, line.length - 1), i => { if (i !== this.point) { this.point = i; this.redraw(); } })
        : html`<p class="body-m">${icon("insights")}<span>${line.length ? L("Satu sesi lagi untuk melihat grafik", "One more session to see the chart") : L("Grafik muncul setelah dua sesi", "The chart appears after two sessions")}</span></p>`}</div>`;
  }
}
const view = directive(Heatmap);

/** own: on the page of one family, which has its own title; only the maps of that family. */
export const heatmap = (g: Graph, l: Learner, initialFamily?: string, own = false): TemplateResult => html`${view(g, l, initialFamily, own)}`;
