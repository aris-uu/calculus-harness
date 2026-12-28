// Setelan: how much to practise, how it looks, reminders as a calendar file, the account, and the student's own data.
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import "@material/web/dialog/dialog.js";
import "@material/web/textfield/outlined-text-field.js";
import type { MdDialog } from "@material/web/dialog/dialog.js";
import type { MdOutlinedTextField } from "@material/web/textfield/outlined-text-field.js";
import { html, nothing, render } from "lit";
import { loadGraph } from "./data.ts";
import { L, lang, setLang, type Lang } from "./i18n.ts";
import { icon } from "./icon.ts";
import { DAY, iso, learn, midnight, monday, replan, target } from "./learning.ts";
import { day, left, mins, row, top } from "./parts.ts";
import { account, load, logout, providers, rename, signOut, user } from "./store.ts";
import { setTheme, themeChoice } from "./theme.ts";
import "./settings.css";

const DAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"], REMIND = "calc-trainer.remind";
const file = (name: string, type: string, body: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([body], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
const icsText = (s: string) => s.replace(/[\r\n\p{Cc}]/gu, "").replace(/([\\;,])/g, "\\$1");
function icsUrl(link: string): string | null {
  const clean = link.replace(/[\r\n\p{Cc}\p{Cf}]/gu, "").trim();
  if (!/^https?:\/\//i.test(clean)) return null;
  try {
    const u = new URL(clean);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return clean.replace(/([\\;,])/g, "\\$1");
  } catch { return null; }
}
/** A weekly event in the student's own time zone, with an alarm; the calendar does the reminding. */
export function calendar(days: number[], time: string, minutes: number, link: string, now = new Date()) {
  const validDays = [...new Set(days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))];
  const useDays = validDays.length ? validDays : [1, 3];
  const safeNow = Number.isFinite(now.getTime()) ? now : new Date();
  const first = [0, 1, 2, 3, 4, 5, 6].map((i) => new Date(midnight(safeNow).getTime() + i * DAY + DAY / 2)).find((d) => useDays.includes((d.getDay() + 6) % 7))!;
  const tm = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  const at = tm ? `${tm[1]}${tm[2]}` : "1900";
  const mins = Number.isFinite(minutes) ? Math.max(1, Math.min(1440, Math.round(minutes))) : 25;
  const label = icsText(L("Latihan kalkulus", "Calculus practice"));
  const safeLink = icsUrl(link);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//calc-trainer//ID", "BEGIN:VEVENT", `UID:calc-trainer-${safeNow.getTime()}`, `DTSTAMP:${safeNow.toISOString().replace(/[-:]|\.\d+/g, "")}`,
    `DTSTART:${iso(first).replace(/-/g, "")}T${at}00`, `DURATION:PT${mins}M`, `RRULE:FREQ=WEEKLY;BYDAY=${useDays.map((d) => DAYS[d]).join(",")}`, `SUMMARY:${label}`, ...(safeLink ? [`URL:${safeLink}`] : []),
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${label}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}

export async function show(root: HTMLElement) {
  const g = await loadGraph();
  let alive = true, note = "", busy = false, failed = false, taken = false;
  const remind: { days: number[]; time: string } = (() => { try { return JSON.parse(localStorage.getItem(REMIND)!) ?? null; } catch { return null; } })() ?? { days: [1, 3], time: "19:00" };
  const dialog = (c: string) => root.querySelector<MdDialog>(`md-dialog.${c}`)!;
  /** One of a few values, all in sight. */
  const seg = <T,>(name: string, now: T, all: [T, string][], set: (v: T) => void) => html`<div class="seg-row"><h3 class="title-m" id="seg-${name}">${name}</h3><div class="join" role="radiogroup" aria-labelledby="seg-${name}"
      @keydown=${(e: KeyboardEvent) => { const d = /Right|Down/.test(e.key) ? 1 : /Left|Up/.test(e.key) ? -1 : 0; if (!d) return; e.preventDefault(); const b = [...(e.currentTarget as HTMLElement).children] as HTMLElement[]; b[(b.indexOf(document.activeElement as HTMLElement) + d + b.length) % b.length].focus(); (document.activeElement as HTMLElement).click(); }}>
    ${all.map(([v, l]) => html`<button role="radio" class="label-l" aria-checked=${v === now} tabindex=${v === now ? 0 : -1} @click=${() => { set(v); draw(); }}><md-ripple></md-ripple>${l}</button>`)}</div></div>`;
  const leave = async () => {
    if (!providers().length) { logout(); location.hash = "#/"; location.reload(); return; }
    note = ""; draw();
    if (await signOut()) { location.hash = "#/"; location.reload(); } else { note = L("Tidak ada koneksi. Coba lagi.", "No connection. Try again."); draw(); }
  };
  const mine = () => file(`kalkulus-${(user() ?? "").replace(/[^\p{L}\p{N}]+/gu, "-")}-${iso(new Date())}.json`, "application/json", JSON.stringify({ name: user(), profile: learn.profile(), probe: load(), attempts: learn.attempts() }, null, 1));
  const wipe = async () => {
    busy = true; failed = false; draw();
    if (!(await learn.wipe?.().catch(() => false))) { busy = false; failed = true; draw(); return; }
    location.hash = "#/"; location.reload();
  };
  const draw = () => {
    if (!alive) return;
    const p = learn.profile(), t = target(g), me = account(), from = monday().getTime();
    render(html`${top({ cls: "w1", back: "#/" })}<div class="pg settings"><h1 class="wide">${L("Setelan", "Settings")}</h1>
      <section><h2 class="sec">${L("Latihan", "Practice")}</h2><div class="panel">
        ${seg(L("Per hari", "Per day"), p.minutes ?? 25, [10, 15, 25, 40].map((n) => [n, mins(n)]), (minutes) => { learn.setProfile({ minutes }); replan(); })}
        ${seg(L("Sesi per minggu", "Sessions a week"), p.week ?? 3, [2, 3, 4, 5, 6].map((n) => [n, String(n)]), (week) => learn.setProfile({ week }))}</div>
        <ul class="group">${row({ href: "#/kuis/atur", start: icon("flag"), head: t ? t.title : L("Pilih kuis", "Choose a quiz"), end: t?.date ? left(t.date) : icon("right") })}</ul></section>
      <section><h2 class="sec">${L("Pengingat", "Reminders")}</h2><div class="panel">
        <div class="join wdays" role="group" aria-label=${L("Hari", "Days")}>${DAYS.map((_, i) => { const d = from + i * DAY + DAY / 2; return html`<button aria-pressed=${remind.days.includes(i)} aria-label=${day(d, { weekday: "long" })} class="label-l" @click=${() => { remind.days = remind.days.includes(i) ? remind.days.filter((x) => x !== i) : [...remind.days, i].sort(); localStorage.setItem(REMIND, JSON.stringify(remind)); draw(); }}><md-ripple></md-ripple>${day(d, { weekday: "short" })}</button>`; })}</div>
        <div class="when"><md-outlined-text-field type="time" label=${L("Jam", "Time")} .value=${remind.time} @input=${(e: Event) => { remind.time = (e.target as HTMLInputElement).value || remind.time; localStorage.setItem(REMIND, JSON.stringify(remind)); }}></md-outlined-text-field>
          <md-filled-tonal-button class="mid" ?disabled=${!remind.days.length} @click=${() => file("latihan-kalkulus.ics", "text/calendar", calendar(remind.days, remind.time, p.minutes ?? 25, location.origin + location.pathname))}>${icon("eventAdd", "icon")}${L("Tambah ke kalender", "Add to calendar")}</md-filled-tonal-button></div></div></section>
      <section><h2 class="sec">${L("Tampilan", "Appearance")}</h2><div class="panel">
        ${seg<Lang>(L("Bahasa", "Language"), lang, [["id", "Indonesia"], ["en", "English"]], (l) => { if (l !== lang) setLang(l); })}
        ${seg(L("Tema", "Theme"), themeChoice(), [[null, L("Otomatis", "Auto")], ["light", L("Terang", "Light")], ["dark", L("Gelap", "Dark")]], setTheme)}</div></section>
      <section><h2 class="sec">${L("Akun", "Account")}</h2><ul class="group">
        ${me ? row({ start: icon("person"), head: user(), sub: me.email }) : row({ click: () => { taken = false; draw(); const f = dialog("name").querySelector<MdOutlinedTextField>("md-outlined-text-field")!; f.value = user() ?? ""; dialog("name").show(); }, start: icon("person"), head: user(), end: L("Ganti nama", "Change name") })}
        ${me?.admin ? row({ href: "#/kelola", start: icon("group"), head: L("Kelola", "Admin"), end: icon("right") }) : nothing}
        ${import.meta.env.DEV ? row({ href: "#/studio", start: icon("edit"), head: L("Studio konten", "Content studio"), end: icon("right") }) : nothing}
        ${row({ click: leave, start: icon("logout"), head: L("Keluar", "Sign out"), sub: note || undefined })}</ul></section>
      <section><h2 class="sec">${L("Datamu", "Your data")}</h2><ul class="group">
        ${row({ click: mine, start: icon("download"), head: L("Unduh semua jawaban", "Download all my answers") })}
        ${row({ click: () => { failed = false; draw(); dialog("wipe").show(); }, cls: "danger", start: icon("trash"), head: providers().length ? L("Hapus akun dan semua data", "Delete my account and all data") : L("Hapus data di perangkat ini", "Delete the data on this device") })}</ul></section>
      <section><h2 class="sec">${L("Tentang", "About")}</h2><div class="panel body-m about"><p>${L("Latihanmu disusun dari jawabanmu. Dosen hanya melihat jumlah mahasiswa, bukan namamu, kecuali kamu mengizinkannya. Pengelola aplikasi bisa melihat nama, email, dan jawabanmu.", "Your answers decide what you practise. Lecturers only see numbers of students, not your name, unless you allow it. The people who run this app can see your name, email and answers.")}</p></div></section>
      <md-dialog class="name"><div slot="headline">${L("Ganti nama", "Change name")}</div>
        <form slot="content" id="rename" @submit=${(e: Event) => { e.preventDefault(); const x = dialog("name").querySelector<MdOutlinedTextField>("md-outlined-text-field")!.value; if (!x.trim()) return; taken = !rename(x); if (!taken) void dialog("name").close(); draw(); }}>
          <md-outlined-text-field label=${L("Nama", "Name")} autocomplete="off" autocapitalize="words" ?error=${taken} error-text=${L("Nama ini sudah dipakai di perangkat ini", "Someone on this device already uses this name")}
            @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); root.querySelector<HTMLFormElement>("#rename")!.requestSubmit(); } }}></md-outlined-text-field></form>
        <div slot="actions"><md-text-button @click=${() => dialog("name").close()}>${L("Batal", "Cancel")}</md-text-button><md-text-button @click=${() => root.querySelector<HTMLFormElement>("#rename")!.requestSubmit()}>${L("Simpan", "Save")}</md-text-button></div></md-dialog>
      <md-dialog class="wipe" @cancel=${(e: Event) => { if (busy) e.preventDefault(); }}><div slot="headline">${providers().length ? L("Hapus akunmu?", "Delete your account?") : L("Hapus data di perangkat ini?", "Delete the data on this device?")}</div>
        <div slot="content"><p>${providers().length
          ? L("Akun, hasil tes, jawaban, kemajuan, dan setelanmu akan dihapus dari perangkat ini dan dari server. Ini tidak bisa dibatalkan.", "Your account, test result, answers, progress and settings will be deleted from this device and the server. This can't be undone.")
          : L("Hasil tes, jawaban, kemajuan, dan setelanmu akan dihapus dari perangkat ini. Salinan di server tetap ada. Ini tidak bisa dibatalkan.", "Your test result, answers, progress and settings will be deleted from this device. Copies on the server stay. This can't be undone.")}</p>
          ${failed ? html`<p class="failed" role="alert">${icon("warn")}${navigator.onLine ? L("Gagal. Datamu mungkin belum terhapus. Coba lagi.", "That failed. Your data may not be deleted. Try again.") : L("Datamu belum terhapus karena kamu offline. Sambungkan internet, lalu coba lagi.", "Your data wasn't deleted because you're offline. Connect to the internet and try again.")}</p>` : nothing}</div>
        <div slot="actions"><md-text-button ?disabled=${busy} @click=${() => dialog("wipe").close()}>${L("Batal", "Cancel")}</md-text-button><md-text-button class="danger" ?disabled=${busy} @click=${wipe}>${busy ? L("Menghapus", "Deleting") : L("Hapus", "Delete")}</md-text-button></div></md-dialog>
    </div>`, root);
  };
  draw();
  return () => { alive = false; };
}
