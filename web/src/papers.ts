// Kuis: papers, how ready the student is for each, and the four ways to use one: study, cram, mock, repair.
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import "@material/web/checkbox/checkbox.js";
import "@material/web/radio/radio.js";
import "@material/web/textfield/outlined-text-field.js";
import type { MdOutlinedTextField } from "@material/web/textfield/outlined-text-field.js";
import { html, nothing, render } from "lit";
import { given, key } from "./answers.ts";
import { loadGraph, loadQuestions, type Graph, type Paper, type Variant } from "./data.ts";
import { figuresIn, trusted } from "./figures.ts";
import { L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import type { Attempt, Learner, Profile } from "./learn/types.ts";
import { mocks, written } from "./learn/plan.ts";
import { able, date, DAY, iso, learn, paperSkills, replan, target } from "./learning.ts";
import { day, go, left, mins, ofTotal, row, skillRow, strip, top } from "./parts.ts";
import { svg, text } from "./tex.ts";
import "./papers.css";

const frame = (f: string) => dispatchEvent(new CustomEvent("frame", { detail: f }));
export async function show(root: HTMLElement, arg: string) {
  const g = await loadGraph(), learner = await learn.learner(g), [id, sub] = arg.split("/");
  if (id === "atur") return choose(root, g, sub);
  const own = target(g), p = g.quizzes.find((q) => q.id === id) ?? (id === "lain" && own && !own.paper ? { id: "lain", title: own.title, en: own.title, min: 0, items: [], topics: own.topics, kind: "kuis" as const } : undefined);
  if (!p) return list(root, g, learner);
  if (sub === "perbaiki" && p.items.length) return repair(root, g, p);
  if (sub === "hasil" && last(g, p)) return outcome(root, g, learner, p);
  return paper(root, g, learner, p);
}
const about = (p: Paper) => [p.items.length ? L(`${p.items.length} soal`, `${p.items.length} problems`) : "", p.min ? mins(p.min) : ""].filter(Boolean).join(" · ");
const examOf = (q: string) => q.split(".")[0];
/** The answers of the latest mock of a paper, by problem. */
function last(g: Graph, p: Paper): Map<string, Attempt> | null {
  const of = learn.attempts().filter((a) => a.mode === "mock" && p.items.includes(examOf(a.q))), end = of.at(-1);
  return end ? new Map(of.filter((a) => (a.ctx ? a.ctx === end.ctx : end.t - a.t < DAY / 4)).map((a) => [examOf(a.q), a])) : null;
}
const ready = (learner: Learner, ids: string[]) => ids.filter((s) => learner.known(s)).length;

// ---- all papers ----

function list(root: HTMLElement, g: Graph, learner: Learner) {
  const own = target(g);
  const item = (href: string, name: string, sub: string, ids: string[], here: boolean) => {
    const n = ready(learner, ids);
    return row({ href, cls: here ? "here" : "", head: name, sub: html`${sub ? html`<span>${sub}</span>` : nothing}${strip(learner, ids, 18)}`, end: n ? html`<span aria-label=${L("Sudah bisa", "Can do") + " " + ofTotal(n, ids.length)}>${n}/${ids.length}</span>` : undefined });
  };
  const GROUPS: [Paper["kind"], string][] = [["kuis", L("Kuis", "Quizzes")], ["uts", "UTS"], ["uas", "UAS"]];
  render(html`<div class="papers"><div class="bar w1"><h1 class="wide">${L("Kuis", "Quizzes")}</h1></div><div class="pg">
    ${own ? html`<ul class="group">${item(own.href, own.title, own.date ? left(own.date) : "", paperSkills(g, own.paper ?? own), true)}</ul>` : nothing}
    ${GROUPS.map(([k, name]) => { const ps = g.quizzes.filter((q) => q.kind === k && q !== own?.paper); return ps.length ? html`<section><h2 class="sec">${name}</h2><ul class="group">${ps.map((p) => item(`#/kuis/${p.id}`, title(p), "", paperSkills(g, p), false))}</ul></section>` : nothing; })}
    <div class="new">${own ? html`<md-filled-tonal-button class="mid" href="#/kuis/atur/lain">${icon("add", "icon")}${L("Kuis lain", "Another quiz")}</md-filled-tonal-button>`
      : html`<md-filled-button class="mid" href="#/kuis/atur">${icon("event", "icon")}${L("Pilih kuis", "Choose a quiz")}</md-filled-button>`}</div>
  </div></div>`, root);
}

// ---- one paper ----

function paper(root: HTMLElement, g: Graph, learner: Learner, p: Paper) {
  const own = target(g), mine = p.id === "lain" || (!!own?.paper && own.paper.id === p.id), ids = paperSkills(g, p), n = ready(learner, ids), mock = last(g, p), study = p.id === "lain" ? { t: "today" } as const : { t: "paper", id: p.id } as const;
  const held = mocks().find((m) => m.goal.t === "mock" && m.goal.id === p.id);
  const yes = ids.filter((s) => learner.known(s)), no = ids.filter((s) => !learner.known(s));
  render(html`<div class="papers">${top({ cls: "w2", back: "#/kuis" })}<div class="pg w2">
    <div class="col">
      <header class="aim-at"><h1 class="wide">${title(p)}</h1>
        ${mine ? html`<a class="when label-l" href="#/kuis/atur"><md-ripple></md-ripple><md-focus-ring></md-focus-ring>${icon("event")}${own!.date ? `${day(date(own!.date), { weekday: "long", day: "numeric", month: "short" })} · ${left(own!.date).toLowerCase()}` : L("Pilih tanggal", "Pick a date")}${icon("edit")}</a>`
        : html`<a class="when label-l" href="#/kuis/atur/${p.id}"><md-ripple></md-ripple><md-focus-ring></md-focus-ring>${icon("flag")}${L("Aku ikut kuis ini", "I'm taking this one")}</a>`}</header>
      <section class="ready">${strip(learner, ids, 18)}<p class="title-m">${n ? `${L("Sudah bisa", "Can do")} ${ofTotal(n, ids.length)}` : L(`${ids.length} materi`, `${ids.length} skills`)}</p></section>
      <md-filled-button class="mid full" @click=${() => go(study)}>${icon("play", "icon")}${p.kind === "kuis" ? L("Belajar untuk kuis ini", "Study for this quiz") : L("Belajar untuk ujian ini", "Study for this exam")}</md-filled-button>
      <section><h2 class="sec">${L("Punya waktu berapa?", "How much time do you have?")}</h2><div class="join tall" role="group">${[20, 40, 90].map((m) => html`<button class="title-m" @click=${() => go({ t: "cram", id: p.id === "lain" ? p.topics.join(",") : p.id, minutes: m })}><md-ripple></md-ripple>${mins(m)}</button>`)}</div></section>
      ${p.items.length ? html`<ul class="group">
        ${row({ click: () => go({ t: "mock", id: p.id }), start: icon("timer"), head: held ? L("Lanjutkan simulasi", "Continue the practice test") : L("Simulasi", "Practice test"), end: held ? `${written(held)}/${p.items.length}` : about(p) })}
        ${row({ href: `#/kuis/${p.id}/perbaiki`, start: icon("fix"), head: L("Perbaiki yang salah", "Fix the wrong ones"), end: icon("right") })}
        ${mock ? row({ href: `#/kuis/${p.id}/hasil`, start: icon("history"), head: L(`Hasil simulasi ${day([...mock.values()].at(-1)!.t)}`, `Mock of ${day([...mock.values()].at(-1)!.t)}`), end: `${[...mock.values()].filter((a) => a.first === "right").length}/${p.items.length}` }) : nothing}</ul>` : nothing}
    </div><div class="col">
      ${no.length ? html`<section><h2 class="sec">${L("Belum bisa", "Can't do yet")}<span class="aside">${no.length}</span></h2><ul class="group">${no.slice(0, 12).map((s) => skillRow(g, learner, s))}</ul></section>` : nothing}
      ${yes.length ? html`<section><h2 class="sec">${L("Sudah bisa", "Can do")}<span class="aside">${yes.length}</span></h2><ul class="group">${yes.slice(0, 12).map((s) => skillRow(g, learner, s))}</ul></section>` : nothing}
    </div></div></div>`, root);
}

// ---- after a mock ----

async function outcome(root: HTMLElement, g: Graph, learner: Learner, p: Paper) {
  const mock = last(g, p)!, items = p.items.filter((i) => mock.has(i)), lost = items.filter((i) => mock.get(i)!.first !== "right");
  const seen = [...new Set(items.flatMap((i) => mock.get(i)!.failed ?? (lost.includes(i) ? g.exam.get(i)!.uses : [])))].filter((s) => g.byId.has(s) && !able(learner.state(s)));
  const yes = [...new Set(items.filter((i) => !lost.includes(i)).flatMap((i) => g.exam.get(i)!.uses))].filter((s) => g.byId.has(s) && learner.known(s));
  const own = new Map(await Promise.all(items.map(async (i) => [i, figuresIn(await loadQuestions(i).catch(() => []))] as const)));
  const answers = html`<ol class="marked">${items.map((i) => { const raw = mock.get(i)!, a = { ...raw, item: trusted(raw.item, own.get(i) ?? new Set(), L("(gambar)", "(figure)")) }, ok = a.first === "right"; return html`<li class=${ok ? "right" : "wrong"}>
    <span class="no" role="img" aria-label="${p.items.indexOf(i) + 1}, ${ok ? L("benar", "right") : L("belum tepat", "not right")}">${ok ? icon("check") : icon("close")}</span>
    <div><p class="ask">${text(a.item.p)}</p>${a.item.f ? svg(a.item.f) : nothing}${ok ? nothing : html`<div class="mine scroll"><span class="label-l">${L("Jawabanmu", "Your answer")}</span>${given(a)}</div>`}<div class="key scroll"><span class="label-l">${L("Kunci", "Solution")}</span>${key(a.item)}</div></div></li>`; })}</ol>`;
  render(html`<div class="papers">${top({ cls: "w2", back: `#/kuis/${p.id}`, title: `${L("Simulasi", "Practice test")} ${title(p)}` })}<div class="pg w2"><div class="col">
    <header><h1 class="wide">${L(`${items.length - lost.length} dari ${items.length} soal benar`, `${items.length - lost.length} of ${items.length} right`)}</h1></header>
    ${lost.length ? html`<md-filled-button class="mid full" @click=${() => go({ t: "fix", paper: p.id, lost })}>${icon("fix", "icon")}${L("Perbaiki yang salah", "Fix the wrong ones")}</md-filled-button>` : nothing}
    ${answers}</div><div class="col">
    ${seen.length ? html`<section><h2 class="sec">${L("Belum bisa", "Can't do yet")}</h2><ul class="group">${seen.map((s) => skillRow(g, learner, s))}</ul></section>` : nothing}
    ${yes.length ? html`<section><h2 class="sec">${L("Sudah bisa", "Can do")}</h2><ul class="group">${yes.map((s) => skillRow(g, learner, s))}</ul></section>` : nothing}
  </div></div></div>`, root);
}

// ---- repairing a paper that was handed back ----

async function repair(root: HTMLElement, g: Graph, p: Paper) {
  frame("wide");
  const others = g.quizzes.filter((q) => q.items.length), mock = last(g, p), lost = new Set(mock ? [...mock].filter(([, a]) => a.first !== "right").map(([i]) => i) : []);
  const first = await Promise.all(p.items.map((i) => loadQuestions(i).then((qs) => qs[0]?.v[0] as Variant | undefined, () => undefined)));
  const start = async () => { learn.setProfile({ seen: true }); await go({ t: "fix", paper: p.id, lost: p.items.filter((i) => lost.has(i)) }); };
  const draw = () => render(html`<div class="papers focus">${top({ back: `#/kuis/${p.id}` })}<div class="pg">
    <h1 class="wide">${L("Soal mana yang salah?", "Which ones did you get wrong?")}</h1>
    ${others.length > 1 ? html`<div class="chips" role="group" aria-label=${L("Kuis", "Paper")}>${others.map((q) => html`<button class="chip label-l" aria-pressed=${q.id === p.id} @click=${() => location.replace(`#/kuis/${q.id}/perbaiki`)}><md-ripple></md-ripple><span>${title(q)}</span></button>`)}</div>` : nothing}
    <ul class="group pick">${p.items.map((i, k) => html`<li class=${lost.has(i) ? "on" : ""}><label class="row"><md-ripple></md-ripple>
      <span class="num wide" aria-hidden="true">${k + 1}</span><span class="txt">${first[k] ? html`<span class="ask">${text(first[k]!.p)}</span>${first[k]!.f ? svg(first[k]!.f!) : nothing}` : html`<span class="head">${L("Soal", "Problem")} ${k + 1}</span>`}</span>
      <md-checkbox touch-target="wrapper" aria-label="${L("Soal", "Problem")} ${k + 1}" ?checked=${lost.has(i)} @change=${(e: Event) => { (e.target as HTMLInputElement).checked ? lost.add(i) : lost.delete(i); draw(); }}></md-checkbox></label></li>`)}</ul></div>
    <div class="dock"><md-filled-button class="mid" ?disabled=${!lost.size} @click=${start}>${icon("play", "icon")}${lost.size ? L(`Perbaiki ${lost.size} soal`, `Fix ${lost.size}`) : L("Perbaiki", "Fix")}</md-filled-button></div></div>`, root);
  draw();
}

// ---- setting the target ----

function choose(root: HTMLElement, g: Graph, pre?: string) {
  frame("wide");
  const now = learn.profile().target, known = g.quizzes.length > 0;
  let pick = pre ?? now?.paper ?? (now?.topics.length || !known ? "lain" : ""), name = now?.title ?? "", when = pre && pre !== now?.paper ? "" : now?.date ?? "";
  const topics = new Set(now?.paper ? [] : now?.topics);
  const ok = () => (pick === "lain" ? topics.size > 0 : !!pick);
  const save = () => { const t: NonNullable<Profile["target"]> = { topics: pick === "lain" ? [...topics] : g.quizzes.find((q) => q.id === pick)!.topics, ...(pick === "lain" ? (name.trim() ? { title: name.trim() } : {}) : { paper: pick }), ...(when ? { date: when } : {}) }; learn.setProfile({ target: t, seen: true }); replan(); };
  const soon = (n: number) => iso(new Date(Date.now() + n * DAY));
  const draw = () => render(html`<div class="papers focus">${top({ back: "#/kuis" })}<div class="pg">
    <h1 class="wide">${known ? L("Kuis yang mana?", "Which quiz?") : L("Topik kuisnya apa saja?", "Which topics are on the quiz?")}</h1>
    ${known ? html`<ul class="group pick" role="radiogroup">${[...g.quizzes.map((q) => [q.id, title(q)]), ["lain", L("Kuis lain", "Another quiz")]].map(([id, n]) => html`<li class=${pick === id ? "on" : ""}><label class="row"><md-ripple></md-ripple>
      <md-radio touch-target="wrapper" name="paper" aria-label=${n} ?checked=${pick === id} @change=${() => { pick = id; draw(); }}></md-radio><span class="txt"><span class="head">${n}</span></span></label></li>`)}</ul>` : nothing}
    ${pick === "lain" ? html`<section class="lain"><md-outlined-text-field label=${L("Nama", "Name")} placeholder=${L("Kuis 3", "Quiz 3")} maxlength="60" .value=${name} @input=${(e: Event) => (name = (e.target as HTMLInputElement).value)}></md-outlined-text-field>
      <h2 class="sec">${L("Topik", "Topics")}${topics.size ? html`<span class="aside">${topics.size}</span>` : nothing}</h2>
      ${g.strands.map((x) => html`<div class="area"><h3 class="title-s muted">${title(x)}</h3><div class="chips">${g.gates.filter((t) => t.strand === x.id).map((t) => html`<button class="chip label-l" aria-pressed=${topics.has(t.id)} @click=${() => { topics.has(t.id) ? topics.delete(t.id) : topics.add(t.id); draw(); }}><md-ripple></md-ripple>${topics.has(t.id) ? icon("check") : nothing}<span>${title(t)}</span></button>`)}</div></div>`)}</section>` : nothing}
    <section class="date"><h2 class="sec">${L("Kapan?", "When?")}</h2><div class="chips">
      ${([[1, L("Besok", "Tomorrow")], [2, L("Lusa", "In 2 days")], [7, L("Minggu depan", "Next week")]] as const).map(([n, l]) => html`<button class="chip label-l" aria-pressed=${when === soon(n)} @click=${() => { when = when === soon(n) ? "" : soon(n); draw(); }}><md-ripple></md-ripple><span>${l}</span></button>`)}</div>
      <md-outlined-text-field type="date" label=${L("Tanggal", "Date")} min=${soon(0)} .value=${when} @input=${(e: Event) => { when = (e.target as MdOutlinedTextField).value; draw(); }}></md-outlined-text-field></section>
    ${now ? html`<md-text-button class="drop" @click=${() => { learn.setProfile({ target: undefined }); replan(); location.hash = "#/kuis"; }}>${L("Hapus dari rencana", "Remove from my plan")}</md-text-button>` : nothing}</div>
    <div class="dock"><md-text-button class="mid" ?disabled=${!ok()} @click=${() => { save(); location.hash = "#/"; }}>${L("Simpan", "Save")}</md-text-button>
      <md-filled-button class="mid" ?disabled=${!ok()} @click=${() => { save(); go(pick === "lain" ? { t: "today" } : { t: "paper", id: pick }); }}>${icon("play", "icon")}${L("Mulai belajar", "Start studying")}</md-filled-button></div></div>`, root);
  draw();
}
