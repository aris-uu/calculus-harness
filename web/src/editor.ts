// Teks: every text of the lessons, questions and the interface, as written in content/ and src/. A change is shown to students at once (copy.ts, edits.ts);
// `npm run copy` brings the changes into the content files.
import "@material/web/button/filled-button.js";
import "@material/web/button/text-button.js";
import "@material/web/textfield/outlined-text-field.js";
import type { MdOutlinedTextField } from "@material/web/textfield/outlined-text-field.js";
import katex from "katex";
import { html, nothing, render } from "lit";
import { live } from "lit/directives/live.js";
import interfaceTexts from "virtual:strings";
import { call, tabs } from "./admin.ts";
import { apply, eachText, fault, holes, put, tied, values, type Edit } from "./copy.ts";
import { built, loadGraph, type Question } from "./data.ts";
import { L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import { row, say, top } from "./parts.ts";
import { tex, text } from "./tex.ts";
import "./editor.css";

/** k: skill, problem or title. n: number of the question, 0 for the lesson and titles. at: where the change is kept, the question or k. */
interface Entry { k: string; at: string; n: number; role: string; was: string }
type Values = Map<string, string>;
const roleName = (r: string) => ({ title: L("Judul", "Title"), idea: L("Penjelasan", "Explanation"), rule: L("Rumus", "Formula"), trap: L("Kesalahan umum", "Usual mistake"), p: L("Soal", "Question"), o: L("Pilihan", "Option"), bad: L("Tanggapan jawaban salah", "Response to a wrong answer"), msg: L("Alasan jawaban benar", "Why the answer is right"), d: L("Nama langkah", "Name of a step"), q: L("Petunjuk", "Hint"), x: L("Baris langkah", "Line of a step"), w: L("Kenapa", "Why"), ui: L("Tampilan", "Interface") })[r] ?? r;
const formula = (r: string) => r === "rule" || r === "x";
const FAULTS = { empty: L("Teksnya kosong.", "The text is empty."), long: L("Teksnya terlalu panjang.", "The text is too long."), markup: L("Teks tidak boleh berisi tag seperti <b>.", "The text can't contain tags like <b>."), dollar: L("Ada tanda $ yang belum ditutup.", "A $ is not closed."), hole: L("Bagian #...# hanya boleh yang sudah ada di teks asli.", "Only the #...# parts of the original text can be used.") };
/** Before the questions are there: the expression itself in place of its value. */
const plain = (s: string): Values => new Map(holes(s).map((h) => [h, h.slice(1, -1).replace(/^(\+|d:|s:)/, "").replace(/\*\*(\w+|\([^()]*\))/g, (_, x) => `^{${x.replace(/^\(|\)$/g, "")}}`).replace(/\*\*/g, "^").replace(/(\d)\*(?=\d)/g, "$1\\cdot ").replace(/\*/g, " ").replace(/_/g, "\\_")]));
const shown = (role: string, s: string, v: Values) => { const t = put(s, v); return role === "ui" ? t : formula(role) ? tex(t) : text(t); };
const norm = (s: string) => s.toLowerCase().replace(/[$\s]+/g, " ").trim();

let all: Promise<{ entries: Entry[]; byAt: Map<string, Entry[]> }> | undefined;
const load = () => all ??= built.texts().then((x) => {
  const byAt = new Map(Object.entries(x).map(([k, ts]) => [k, ts.map(([n, role, was]) => ({ k, at: n ? `${k}.${n}` : k, n, role, was }))]));
  byAt.set("ui", interfaceTexts.map(([was]) => ({ k: "ui", at: "ui", n: 0, role: "ui", was })));
  return { entries: [...byAt.values()].flat(), byAt };
}).catch((e) => { all = undefined; throw e; });
const english = new Map(interfaceTexts.map(([id, en]) => [id, en]));

const questions = new Map<string, Promise<Question[]>>();
const rawQuestions = (at: string) => { let q = questions.get(at); if (!q) questions.set(at, q = built.questions(at)); return q; };
/** Real values for a template, one set for each version of the question it is in. */
async function samples(e: Entry): Promise<Values[]> {
  if (!e.n) return [];
  const found = new Map<string, Values>();
  for (const q of await rawQuestions(e.k)) if (q.id === e.at) eachText(q, (s) => { const v = values(e.was, s); if (v) found.set(s, v); return s; });
  return [...found.values()];
}

/** What was searched on the main page, still there on the way back from a skill. */
let kept = "";
export async function show(root: HTMLElement, at: string) {
  const [g, { entries, byAt }, edits] = await Promise.all([loadGraph(), load(), call<Edit[]>("edits")]);
  let query = at ? "" : kept;
  let alive = true, limit = 40, busy = false, problem = "", draft = "", ex: Values[] = [], turn = 0, locked = false;
  let open = ""; // the entry being edited
  const key = (e: { at: string; was: string }) => `${e.at}\n${e.was}`, own = (e: { at: string; was: string }) => edits.find((x) => x.at === e.at && x.was === e.was), current = (e: Entry) => own(e)?.now ?? e.was;
  const place = (at: string) => { const k = at.replace(/\.\d+$/, ""), [m, id] = /^[gsz]:/.test(k) ? [k[0], k.slice(2)] : ["", k], x = m === "g" ? g.topic.get(id) : m === "s" ? g.strands.find((s) => s.id === id) : m === "z" ? g.quizzes.find((q) => q.id === id) : g.byId.get(id); return x ? title(x) : k === "ui" ? L("Tampilan", "Interface") : k.startsWith("x_") ? L("Soal ujian", "Exam problem") + ` ${k.slice(2)}` : k.startsWith("m_") ? L("Soal gabungan", "Compound question") + ` ${k.slice(2)}` : k; };

  const start = async (e: Entry) => {
    if (open === key(e)) { open = ""; draw(); return; }
    open = key(e); draft = current(e); problem = ""; ex = []; turn = 0; locked = false; draw();
    const mine = open, got = await samples(e).catch(() => []);
    const q = e.n && holes(e.was).length ? (await rawQuestions(e.k).catch(() => [])).find((x) => x.id === e.at) : undefined;
    if (alive && open === mine) { ex = got; locked = !!q && tied(q, e.was, byAt.get(e.k)!.filter((x) => x.n === e.n).map((x) => x.was)); draw(); }
  };
  /** What would go wrong for students; "" if nothing. */
  const check = async (e: Entry): Promise<string> => {
    const f = fault(e.was, draft);
    if (f) return FAULTS[f];
    if (e.at === "ui") return "";
    for (const v of ex.length ? ex : [plain(e.was)]) {
      const s = put(draft, v);
      for (const m of formula(e.role) ? [s] : s.split("$").filter((_, i) => i % 2)) try { katex.renderToString(m, { strict: false }); } catch (x) { return `${L("Rumus tidak terbaca", "Formula can't be read")}: ${String((x as Error).message).replace(/^KaTeX parse error: /, "").slice(0, 160)}`; }
    }
    if (e.role === "o" && e.n) for (const q of apply(structuredClone((await rawQuestions(e.k)).filter((q) => q.id === e.at)), [{ at: e.at, was: e.was, now: draft }, ...edits.filter((x) => x.at === e.at && x.was !== e.was)]))
      for (const v of q.v) { const o = "o" in v ? v.o : "items" in v ? [...v.items, ...(v.extra ?? [])] : []; if (new Set(o).size < o.length) return L("Dua pilihan jadi sama.", "Two options would be the same."); }
    return "";
  };
  const send = async (e: { at: string; was: string }, now: string | null) => {
    if (busy) return;
    busy = true; problem = ""; draw();
    try {
      await call("edit", { at: e.at, was: e.was, now });
      const i = edits.findIndex((x) => x.at === e.at && x.was === e.was);
      if (i >= 0) edits.splice(i, 1);
      if (now !== null && now !== e.was) edits.push({ at: e.at, was: e.was, now });
      open = "";
      say(now === null ? L("Teks asli dikembalikan", "Original text restored") : e.at === "ui" ? L("Terbit. Terlihat setelah aplikasi dibuka ulang.", "Published. Visible once the app is opened again.") : L("Terbit", "Published"));
    } catch { problem = L("Gagal menerbitkan. Periksa koneksimu, lalu coba lagi.", "Couldn't publish. Check your connection and try again."); }
    busy = false; draw();
  };
  const publish = async (e: Entry) => {
    const k = key(e), bad = await check(e).catch(() => L("Soalnya gagal dimuat. Coba lagi.", "The question didn't load. Try again."));
    if (!alive || open !== k) return;
    if (bad) { problem = bad; draw(); return; }
    await send(e, draft);
  };

  const form = (e: Entry) => {
    const v = ex[turn % (ex.length || 1)] ?? plain(e.was), hs = holes(e.was), bad = fault(e.was, draft), mine = own(e);
    if (locked) return html`<li class="in form"><p class="body-m">${L("Teks ini mirip dengan teks lain di soal yang sama, jadi hanya bisa diubah di berkas isinya (content/).", "This text looks like another one in the same question, so it can only be changed in the content files (content/).")}</p></li>`;
    return html`<li class="in form">
      <md-outlined-text-field type="textarea" rows="3" label=${roleName(e.role)} .value=${live(draft)} ?error=${!!problem} error-text=${problem} @input=${(x: Event) => { draft = (x.target as MdOutlinedTextField).value; problem = ""; draw(); }}></md-outlined-text-field>
      ${hs.length ? html`<div class="chips" role="group" aria-label=${L("Bagian yang dihitung", "Calculated parts")}>${hs.map((h) => html`<button class="chip label-l" @click=${(x: Event) => { const f = (x.currentTarget as HTMLElement).closest(".form")!.querySelector<MdOutlinedTextField>("md-outlined-text-field")!, i = f.selectionStart ?? draft.length; draft = draft.slice(0, i) + h + draft.slice(f.selectionEnd ?? i); problem = ""; draw(); f.focus(); }}><md-ripple></md-ripple><span>${h}</span></button>`)}</div>` : nothing}
      ${e.at === "ui" ? html`<p class="body-m muted">${L("Inggris", "English")}: ${english.get(e.was)}</p>` : html`<div class="seen"><h3 class="label-l">${L("Pratinjau", "Preview")}</h3><div class="scroll body-l">${bad ? problem ? "–" : FAULTS[bad] : shown(e.role, draft, v)}</div>
        ${ex.length > 1 ? html`<md-text-button @click=${() => { turn++; draw(); }}>${icon("shuffle", "icon")}${L("Angka lain", "Other numbers")}</md-text-button>` : nothing}</div>`}
      ${mine ? html`<div class="seen"><h3 class="label-l">${L("Teks asli", "Original text")}</h3><div class="scroll body-m">${shown(e.role, e.was, v)}</div></div>` : nothing}
      <div class="acts">${mine ? html`<md-text-button ?disabled=${busy} @click=${() => send(e, null)}>${L("Kembalikan teks asli", "Restore the original")}</md-text-button>` : nothing}<span class="sp"></span>
        <md-text-button ?disabled=${busy} @click=${() => { open = ""; draw(); }}>${L("Batal", "Cancel")}</md-text-button><md-filled-button ?disabled=${busy || draft === current(e)} @click=${() => publish(e)}>${L("Terbitkan", "Publish")}</md-filled-button></div></li>`;
  };
  const item = (e: Entry, where = false) => html`${row({ click: () => void start(e), cls: open === key(e) ? "on" : "", head: html`<span class="now">${shown(e.role, current(e), plain(e.was))}</span>`, sub: where ? `${place(e.k)}${e.n ? `, ${L("soal", "question")} ${e.n}` : ""}${e.at === "ui" ? "" : ` · ${roleName(e.role)}`}` : e.at === "ui" ? undefined : roleName(e.role), end: own(e) ? html`<span class="did label-l">${L("Diubah", "Changed")}</span>` : icon("edit") })}${open === key(e) ? form(e) : nothing}`;
  const list = (xs: Entry[], where = false) => html`<ul class="group">${xs.slice(0, limit).map((e) => item(e, where))}</ul>${xs.length > limit ? html`<md-filled-tonal-button class="mid full more" @click=${() => { limit += 40; draw(); }}>${L("Tampilkan lagi", "Show more")}</md-filled-tonal-button>` : nothing}`;
  const none = () => html`<p class="body-l muted nothing">${L("Tidak ditemukan", "Nothing found")}</p>`;
  const search = (label: string) => html`<div class="look"><label>${icon("search")}<input type="search" placeholder=${label} aria-label=${label} .value=${live(query)} @input=${(e: Event) => { query = (e.target as HTMLInputElement).value; if (!at) kept = query; limit = 40; open = ""; draw(); }}></label></div>`;
  const matching = (xs: Entry[]) => { const q = norm(query); return xs.filter((e) => norm(current(e)).includes(q) || norm(e.was).includes(q) || (e.role === "title" && e.k.includes(q))); };

  const main = () => {
    const known = new Set(entries.map((e) => `${e.at}\n${e.was}`)), changed = entries.filter((e, i) => own(e) && entries.findIndex((x) => x.at === e.at && x.was === e.was) === i);
    // its text is neither in the content as it was nor as it became: rewritten there since
    const stray = edits.filter((e) => !known.has(`${e.at}\n${e.was}`) && !known.has(`${e.at}\n${e.now}`));
    const areas = g.strands.map((s) => html`<section class="area"><h2 class="sec">${title(s)}</h2><ul class="group">${g.gates.filter((t) => t.strand === s.id).map((t) => {
      const on = folds.has(t.id);
      return html`${row({ click: () => { on ? folds.delete(t.id) : folds.add(t.id); draw(); }, cls: on ? "on" : "", head: title(t), end: html`<span class="turn ${on ? "on" : ""}">${icon("more")}</span>` })}
        ${on ? html`<li class="in"><ul>${t.skills.map((k) => html`<li><a class="mini" href="#/kelola/teks/${k}"><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring><span>${place(k)}</span></a></li>`)}</ul></li>` : nothing}`;
    })}</ul></section>`);
    const found = query.trim() ? matching(entries) : [];
    return html`${tabs(1)}<div class="pg wide-list">${search(L("Cari teks", "Search texts"))}
      ${query.trim() ? (found.length ? list(found, true) : none()) : html`
        ${changed.length ? html`<section><h2 class="sec">${L("Diubah", "Changed")}<span class="aside">${changed.length}</span></h2>${list(changed, true)}</section>` : nothing}
        ${stray.length ? html`<section><h2 class="sec">${L("Tidak terpakai, teks aslinya sudah diganti", "Not used, the original was rewritten")}</h2><ul class="group">${stray.map((e) => row({ head: e.now, sub: place(e.at), end: html`<md-icon-button ?disabled=${busy} aria-label=${L("Hapus", "Delete")} title=${L("Hapus", "Delete")} @click=${() => send(e, null)}>${icon("trash")}</md-icon-button>` }))}</ul></section>` : nothing}
        <ul class="group">${row({ href: "#/kelola/teks/ui", head: L("Teks tampilan", "Interface texts"), end: icon("right") })}${row({ href: "#/kelola/teks/ujian", head: L("Soal ujian", "Exam problems"), end: icon("right") })}</ul>
        ${areas}`}</div>`;
  };
  const folds = new Set<string>();
  /** The texts of one skill or problem, in the order students meet them. */
  const single = (k: string) => {
    const es = byAt.get(k) ?? [], ns = [...new Set(es.map((e) => e.n))].sort((a, b) => a - b);
    return html`${ns.map((n) => html`<section><h2 class="sec">${n ? `${L("Soal", "Question")} ${n}` : L("Materi", "Skill")}${n && !k.startsWith("m_") ? html`<a class="aside go" href="#/soal/${k}.${n}/0"><md-ripple></md-ripple><md-focus-ring inward></md-focus-ring>${L("Buka soal", "Open question")}</a>` : nothing}</h2>
      <ul class="group">${es.filter((e) => e.n === n).map((e) => item(e))}</ul></section>`)}`;
  };
  const draw = () => {
    if (!alive) return;
    if (!at) { render(html`<div class="edit adm">${main()}</div>`, root); return; }
    const ui = at === "ui", exams = at === "ujian", xs = ui ? matching(byAt.get("ui")!) : [];
    render(html`<div class="edit adm">${top({ cls: "w2", back: "#/kelola/teks" })}<div class="pg wide-list"><h1 class="wide">${exams ? L("Soal ujian", "Exam problems") : ui ? L("Teks tampilan", "Interface texts") : place(at)}</h1>
      ${ui ? html`${search(L("Cari teks", "Search texts"))}${xs.length ? list(xs) : none()}`
      : exams ? html`<ul class="group">${g.exams.map((x) => { const p = byAt.get(x.id)?.find((e) => e.role === "p"); return row({ href: `#/kelola/teks/${x.id}`, head: p ? shown("p", current(p), plain(p.was)) : x.id, end: icon("right") }); })}</ul>`
      : byAt.has(at) ? single(at) : none()}</div></div>`, root);
  };
  draw();
  return () => { alive = false; };
}
