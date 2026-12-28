import { html, nothing, render } from "lit";
import "@material/web/button/outlined-button.js";
import { loadGraph, loadQuestions, isInput, isChoice, type Graph, type Variant, type Question } from "./data.ts";
import { icon } from "./icon.ts";
import { L, title } from "./i18n.ts";
import { rich, svg, tex, text } from "./tex.ts";
import "./teaching.css";

type Draft = { ids: string[]; count: number; level: number; seed: number; edits: number[][]; version: number; key: boolean };
type Item = { q: Question; v: Variant; index: number; choices: number[] };
const levels = [L("Campuran","Mixed"), L("Dasar","Basic"), L("Menengah","Intermediate"), L("Lanjutan","Advanced")];
const seed = () => Math.floor(Math.random() * 2147483646) + 1;
const key = "calc-trainer.print.v1";

function skills(g: Graph, id: string) {
  const topic = g.topic.get(id);
  return topic ? topic.skills : g.byId.has(id) ? [id] : [];
}
function shuffled<T>(items: T[], n: number) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; --i) {
    n = (n * 48271) % 2147483647;
    const j = n % (i + 1);
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}
async function bank(ids: string[], level: number) {
  const rows = await Promise.all(ids.map(async id => {
    const questions = (await loadQuestions(id)).filter(q => q.kind === "mc" || q.kind === "input");
    const items = questions.flatMap(q => q.v.flatMap((v,index) =>
      (isInput(v) || isChoice(v)) && !v.g ? [{ q, v, index }] : []));
    // Relative demand within each skill. Prefer longer worked solutions, then
    // allotted working space, then later templates for the harder sets.
    items.sort((a,b) => (a.v.st?.length ?? 0) - (b.v.st?.length ?? 0) || a.q.space - b.q.space || a.q.id.localeCompare(b.q.id));
    if (!level || items.length < 3) return items;
    return items.slice(Math.floor((level-1)*items.length/3), Math.ceil(level*items.length/3));
  }));
  return rows.filter(a => a.length);
}
function make(rows: Awaited<ReturnType<typeof bank>>, d: Draft) {
  const pools = shuffled(rows,d.seed).map((r,i) => shuffled(r,d.seed+i+1));
  const papers: Item[][] = [[],[]];
  // Walk skills round-robin. Use the same skill on A and B at each position.
  for (let round=0; papers[0].length < d.count; round++) {
    let added = false;
    for (const pool of pools) {
      if (round >= pool.length || papers[0].length >= d.count) continue;
      const i = papers[0].length;
      for (const v of [0,1]) {
        const shift = d.edits[v][i] ?? 0;
        const item = pool[(round + v * Math.ceil(pool.length/2) + shift) % pool.length];
        const choices = isChoice(item.v) ? shuffled(item.v.o.map((_,i) => i), d.seed+i+v+shift) : [];
        papers[v].push({ ...item, choices });
      }
      added = true;
    }
    if (!added) break;
  }
  return papers;
}
export function steps(v: Variant) {
  return html`${v.st?.map(s => html`<div class="teach-step">${text(s.d)}<div class="teach-math">${tex(s.x)}</div></div>`)}
    ${v.msg ? html`<p>${text(v.msg)}</p>` : nothing}`;
}
function question(item: Item, answer: boolean) {
  const { v, choices } = item;
  if (answer) return html`<div class="teach-math title-m">${isInput(v) ? v.a.map((x,i) => html`${i ? ", " : ""}${tex((v.l?.[i] ? v.l[i]+"=" : "")+x)}`) :
    isChoice(v) ? html`${String.fromCharCode(65+choices.indexOf(0))}. ${rich(v.o[0])}` : nothing}</div>${steps(v)}`;
  return html`<div class="teach-math">${text(v.p)}</div>${v.f ? svg(v.f) : nothing}
    ${isChoice(v) ? html`<ol type="A">${choices.map(i => html`<li class="teach-math">${rich(v.o[i])}</li>`)}</ol>` : html`<div class="working"></div>`}`;
}

export async function show(root: HTMLElement, arg: string) {
  const retry = L("Coba lagi", "Try again");
  const home = L("Beranda","Home"), heading = L("Lembar soal","Worksheets");
  let g: Graph;
  try { g = await loadGraph(); }
  catch { render(html`<md-text-button @click=${() => location.reload()}>${retry}</md-text-button>`,root); return; }
  const label = (id: string) => title((g.topic.get(id) ?? g.byId.get(id))!);
  let d: Draft = { ids: [skills(g,arg).length ? arg : g.gates.find(t => skills(g,t.id).length)?.id ?? g.nodes[0].id],
    count: 6, level: 0, seed: seed(), edits: [[],[]], version: 0, key: false };
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (stored && (!arg || stored.arg === arg) && Array.isArray(stored.ids) && stored.ids.length <= 12 &&
      stored.ids.every((id: string) => skills(g,id).length) && [0,1].includes(stored.version) &&
      [0,1,2,3].includes(stored.level) && Number.isInteger(stored.count) && stored.count > 0 && stored.count <= 24 &&
      Number.isSafeInteger(stored.seed) && stored.seed > 0 && typeof stored.key === "boolean" &&
      Array.isArray(stored.edits) && stored.edits.length === 2 && stored.edits.every((xs: unknown) =>
        Array.isArray(xs) && xs.length <= 24 && xs.every(n => n === null || Number.isSafeInteger(n) && n >= 0))) {
      d = { ids: [...stored.ids], count: stored.count, level: stored.level, seed: stored.seed, edits: stored.edits.map((xs: (number | null)[]) => xs.map(n => n ?? 0)), version: stored.version, key: stored.key };
    }
  } catch { /* optional session storage */ }
  let rows: Awaited<ReturnType<typeof bank>> = [], error = false, loading = false, request = 0;
  const selected = () => [...new Set(d.ids.flatMap(id => skills(g,id)))];
  async function build(reset = true) {
    const n = ++request;
    if (reset) { d.edits = [[],[]]; d.key = false; d.seed = seed(); }
    loading = true; error = false; rows = []; draw();
    try {
      const data = await bank(selected(),d.level);
      if (n === request) rows = data;
    } catch { if (n === request) error = true; }
    if (n === request) { loading = false; draw(); }
  }
  function draw() {
    try { sessionStorage.setItem(key, JSON.stringify({ ...d, arg })); } catch { /* memory only */ }
    const ids = selected(), required = [...new Set(ids.flatMap(id => g.byId.get(id)?.req ?? []))].filter(k => g.byId.has(k) && !ids.includes(k));
    const items = make(rows,d)[d.version], version = d.version ? "B" : "A";
    const options = (items: { id: string; title: string; en: string }[]) => items.filter(t => !d.ids.includes(t.id) && skills(g,t.id).length)
      .map(t => html`<option value=${t.id}>${title(t)}</option>`);
    function add(id: string) { if (id && d.ids.length < 12 && !d.ids.includes(id)) { d.ids.push(id); void build(); } }
    const shuffle = L("Ganti soal", "Swap question");
    render(html`<div class="teaching worksheets">
      <div class="bar no-paper"><md-icon-button href="#/" title=${home} aria-label=${home}>${icon("back")}</md-icon-button>
        <h1 class="title-l">${heading}</h1><span class="sp"></span>
        <md-filled-button ?disabled=${!items.length} @click=${async () => { await document.fonts.ready; window.print(); }}>${L("Cetak","Print")}</md-filled-button></div>
      <div class="teach-grid">
        <aside class="teach-card no-paper">
          <label>${L("Topik atau materi", "Topic or skill")}
            <select ?disabled=${d.ids.length >= 12} @change=${(e: Event) => { const s = e.target as HTMLSelectElement; add(s.value); s.value = ""; }}>
              <option value="">${L("Tambahkan…","Add…")}</option>
              <optgroup label=${L("Topik","Topics")}>${options(g.gates)}</optgroup>
              ${g.strands.map(b => html`<optgroup label=${title(b)}>${options(g.nodes.filter(n => n.strand === b.id))}</optgroup>`)}
            </select>
          </label>
          <div class="teach-row">${d.ids.map(id => html`<button class="chip closes label-l" aria-label=${L("Hapus ","Remove ")+label(id)}
            @click=${() => { d.ids = d.ids.filter(x => x !== id); void build(); }}><md-ripple></md-ripple><span>${label(id)}</span>${icon("close")}</button>`)}</div>
          <div class="sheet-fields">
            <label>${L("Jumlah","Count")}<select @change=${(e: Event) => { d.count = Number((e.target as HTMLSelectElement).value); draw(); }}>
              ${Array.from({length:24},(_,i) => html`<option ?selected=${d.count === i+1}>${i+1}</option>`)}</select></label>
            <label>${L("Kesulitan","Difficulty")}<select @change=${(e: Event) => { d.level = Number((e.target as HTMLSelectElement).value); void build(); }}>
              ${levels.map((l,i) => html`<option value=${i} ?selected=${d.level === i}>${l}</option>`)}</select></label>
          </div>
          ${required.length ? html`<details><summary class="label-l">${L("Materi dasar yang belum dipilih", "Basics not selected")} (${required.length})</summary>
            ${required.map(id => html`<md-text-button ?disabled=${d.ids.length >= 12} @click=${() => add(id)}>${icon("add","icon")}${label(id)}</md-text-button>`)}</details>` : nothing}
        </aside>
        <section class="sheet-page">
          <div class="teach-row no-paper">
            ${["A","B"].map((v,i) => html`<button class="chip label-l" aria-pressed=${String(i === d.version)} @click=${() => { d.version = i; draw(); }}><md-ripple></md-ripple>${L("Versi ","Version ")}${v}</button>`)}
            <button class="chip label-l" aria-pressed=${String(d.key)} @click=${() => { d.key = !d.key; draw(); }}><md-ripple></md-ripple>${icon("check")}${L("Kunci", "Solution")}</button>
          </div>
          ${error ? html`<md-text-button @click=${() => build(false)}>${retry}</md-text-button>` : loading ? nothing :
            !items.length ? html`<p role="status">${L("Belum ada soal cetak untuk topik ini. Pilih topik lain.", "No printable questions for this topic. Choose another.")}</p>` :
            html`<div class="paper">
              <h2 class="title-l">${d.key ? L("Kunci jawaban","Answer key") : L("Kalkulus","Calculus")} · ${version}</h2>
              ${d.key ? nothing : html`<div class="name-line">${L("Nama","Name")}<span></span></div>`}
              ${items.length < d.count ? html`<p class="no-paper" role="status">${L("Soal tersedia","Available questions")} · ${items.length}</p>` : nothing}
              ${items.map((item,i) => html`<article><b>${i+1}.</b><div>${question(item,d.key)}</div>
                ${d.key ? nothing : html`<md-icon-button class="no-paper" title=${shuffle} aria-label=${shuffle+" "+(i+1)}
                  @click=${() => { const edits = d.edits[d.version]; edits[i] = (edits[i] ?? 0)+1; draw(); }}>${icon("shuffle")}</md-icon-button>`}
              </article>`)}
            </div>`}
        </section>
      </div>
    </div>`,root);
  }
  await build(false);
}
