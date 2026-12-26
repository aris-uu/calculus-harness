import { html, nothing, render } from "lit";
import { account } from "./store.ts";
import { classRequest, membershipChanged } from "./sync.ts";
import { codePattern, type Room, type Report } from "./class-data.ts";
import { loadGraph } from "./data.ts";
import { L, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import "./teaching.css";

export async function show(root: HTMLElement, arg: string) {
  const id = account()?.id, graph = await loadGraph();
  const name = (k: string) => {
    const n = graph.byId.get(k) ?? graph.topic.get(k);
    return n ? title(n) : "";
  };
  let rooms: Room[] = [], selected = "", report: Report | undefined;
  let invite: { code: string; teacher: string; title: string } | undefined;
  let error = "", busy = false;
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    busy = true; error = ""; draw();
    try { await fn(); }
    catch (e) {
      error = String(e).includes("429") ? L("Terlalu sering mencoba. Tunggu 10 menit.", "Too many tries. Wait 10 minutes.") :
        /40[04]/.test(String(e)) ? L("Kelas tidak ditemukan. Periksa kode atau namanya.", "Class not found. Check the code or name.") :
        L("Gagal. Periksa koneksimu, lalu coba lagi.", "That failed. Check your connection and try again.");
    } finally { busy = false; draw(); }
  }
  async function refresh(code = selected) {
    rooms = (await classRequest<{ rooms: Room[] }>(undefined,{},id)).rooms;
    selected = rooms.find(r => r.code === code)?.code ?? rooms[0]?.code ?? "";
    report = undefined;
    if (rooms.some(r => r.code === selected && r.owner)) report = await classRequest<Report>("report",{ code: selected },id);
  }
  function submit(action: string, data: object) {
    void run(async () => {
      if (action === "lookup") {
        const result = await classRequest<{ teacher: string; title: string }>(action,data,id);
        invite = { code: (data as { code: string }).code, ...result };
        return;
      }
      const result = await classRequest<{ code: string } | undefined>(action,data,id);
      invite = undefined;
      membershipChanged();
      await refresh(result?.code);
    });
  }
  const field = (label: string, button: string, send: (s: string) => void, code = false, optional = false) =>
    html`<form @submit=${(e: SubmitEvent) => {
      e.preventDefault();
      const input = (e.currentTarget as HTMLFormElement).querySelector("input")!;
      send(input.value.trim());
    }}><label>${label}<input maxlength=${code ? 10 : 60} ?required=${!optional} pattern=${code ? "[A-Za-z2-9]{10}" : ".*"}
      .value=${code && codePattern.test(arg) ? arg : ""}></label>
      <md-filled-button ?disabled=${busy} type="submit">${button}</md-filled-button></form>`;
  const gaps = L("Perlu dilatih minggu ini","Needs practice this week"), ready = L("Topik yang dikuasai","Topics mastered");
  function stats(r: Report) {
    const group = (label: string, rows: [string,number][]) => html`<section>
      <h3 class="title-m">${label}</h3>
      ${rows.map(([k,n]) => name(k) ? html`<a class="class-stat" href=${"#/cetak/"+k}>${name(k)}<b>${n}</b></a>` : nothing)}
      ${!rows.length ? html`<p class="muted body-m">${L("Belum ada yang bisa ditampilkan.", "Nothing to show yet.")}</p>` : nothing}
    </section>`;
    return html`<p class="muted body-m">${L("Jumlah di bawah 5 orang tidak ditampilkan.", "Counts below 5 students are not shown.")}</p>
      ${group(gaps,r.groups.map(g => [g.skill,g.n]))}
      ${group(ready,r.topics.map(t => [t.topic,t.n]))}
      ${r.people.length ? html`<section><h3 class="title-m">${L("Mahasiswa yang menampilkan nama", "Students who share their name")}</h3>
        ${r.people.map(p => html`<details><summary>${p.alias}</summary><p>${gaps} · ${p.gaps.map(name).filter(Boolean).join(", ") || "—"}</p>
          <p>${ready} · ${p.ready.map(name).filter(Boolean).join(", ") || "—"}</p></details>`)}</section>` : nothing}`;
  }
  function detail(r: Room) {
    const remove = r.owner ? L("Hapus kelas","Delete class") : L("Keluar dari kelas","Leave class");
    return html`<section class="teach-card">
      <h2 class="headline-s">${r.title}</h2>
      ${r.owner ? html`<div class="teach-row"><span>${L("Kode kelas","Class code")}</span><strong class="class-code">${r.code}</strong>
        <md-text-button ?disabled=${busy} @click=${() => run(() => refresh())}>${icon("refresh","icon")}${L("Perbarui","Refresh")}</md-text-button></div>
        ${report ? stats(report) : nothing}` : html`<p>${r.alias ? L("Namamu di kelas ini", "Your name in this class")+" · "+r.alias : L("Tanpa nama","Anonymous")}</p>`}
      <md-text-button class="class-delete" ?disabled=${busy} @click=${() => {
        if (confirm(r.owner ? L("Hapus kelas ini untuk semua anggota? Riwayat latihan mereka tetap ada.", "Delete this class for everyone? Their practice history stays.") : remove+"?"))
          submit(r.owner ? "delete" : "leave",{ code: r.code });
      }}>${remove}</md-text-button></section>`;
  }
  function draw() {
    const room = rooms.find(r => r.code === selected), home = L("Beranda","Home");
    render(html`<div class="teaching classes"><div class="bar">
      <md-icon-button href="#/" title=${home} aria-label=${home}>${icon("back")}</md-icon-button>
      <h1 class="title-l">${L("Kelas","Classes")}</h1><span class="sp"></span>
      <md-text-button href="#/cetak">${icon("paper","icon")}${L("Lembar soal","Worksheets")}</md-text-button></div>
      ${error ? html`<p role="alert">${error}<md-text-button @click=${() => run(() => refresh())}>${L("Coba lagi","Retry")}</md-text-button></p>` : nothing}
      ${!id ? html`<p class="teach-card">${L("Masuk dengan akun Google atau ITB untuk memakai kelas.", "Sign in with Google or ITB to use classes.")}</p>` :
        html`<div class="teach-grid"><aside class="teach-card">
          ${rooms.length ? html`<nav>${rooms.map(r => html`<button class="class-stat" aria-pressed=${String(selected===r.code)}
            @click=${() => run(async () => { invite = undefined; await refresh(r.code); })}>${r.title}${r.owner ? icon("person") : nothing}</button>`)}</nav>` : nothing}
          <details ?open=${!rooms.length || codePattern.test(arg)}><summary>${L("Gabung kelas","Join a class")}</summary>
            ${field(L("Kode kelas","Class code"),L("Cari kelas","Find class"),s => submit("lookup",{ code:s.toUpperCase() }),true)}</details>
          <details><summary>${L("Buat kelas","Create class")}</summary>
          ${field(L("Nama kelas","Class name"),L("Buat","Create"),title => submit("create",{ title }))}</details>
        </aside>
        ${invite ? html`<section class="teach-card"><h2 class="headline-s">${invite.title}</h2><p>${invite.teacher}</p>
          <p>${L("Dosen melihat berapa mahasiswa yang perlu latihan dan berapa yang menguasai tiap topik. Jumlah di bawah 5 orang tidak ditampilkan.", "The lecturer sees how many students need practice and how many have mastered each topic. Counts below 5 are not shown.")}</p>
          <p>${L("Isi nama hanya kalau dosen boleh melihat kemajuanmu. Jawabanmu tetap tidak terlihat.", "Enter your name only if the lecturer may see your progress. Your answers stay private.")}</p>
          ${field(L("Nama (opsional)","Name (optional)"),L("Gabung","Join"),s => submit("join",{ code:invite!.code, alias:s || null }),false,true)}
          <md-text-button @click=${() => { invite = undefined; draw(); }}>${L("Batal","Cancel")}</md-text-button></section>` :
          room ? detail(room) : nothing}</div>`}</div>`,root);
  }
  if (id) await run(() => refresh()); else draw();
}
