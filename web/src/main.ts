// Screens by hash; docs/ARCHITECTURE.md lists them all.
// A screen is a function that renders into the root and may return a cleanup function.
import "@fontsource-variable/roboto-flex/wdth.css";
import "@material/web/icon/icon.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import "./base.css";
import { html, render } from "lit";
import { L } from "./i18n.ts";
import { icon } from "./icon.ts";
import { startLearning } from "./learning.ts";
import { trail } from "./parts.ts";
import { shell, type Frame } from "./shell.ts";
import { start, user } from "./store.ts";
import { applyTheme } from "./theme.ts";

applyTheme();
type Screen = (root: HTMLElement, arg: string) => Promise<void | (() => void)> | void | (() => void);
/** open: works without a name. */
const screens: Record<string, { load: () => Promise<{ show: Screen }>; name?: string; frame?: Frame; open?: 1 }> = {
  "": { load: () => import("./home.ts") },
  cek: { load: () => import("./probe.ts"), name: L("Tes awal", "First test"), frame: "none" },
  topik: { load: () => import("./topics.ts"), name: L("Topik", "Topics") },
  materi: { load: () => import("./skill.ts"), name: L("Materi", "Skill"), frame: "wide" },
  latihan: { load: () => import("./player.ts"), name: L("Latihan", "Practice"), frame: "none" },
  soal: { load: () => import("./player.ts"), name: L("Soal", "Problem"), frame: "none", open: 1 },
  kuis: { load: () => import("./papers.ts"), name: L("Kuis", "Quizzes") },
  kemajuan: { load: () => import("./progress.ts"), name: L("Kemajuan", "Progress") },
  setelan: { load: () => import("./settings.ts"), name: L("Setelan", "Settings") },
  kelas: { load: () => import("./classes.ts"), name: L("Kelas", "Class"), frame: "none", open: 1 },
  cetak: { load: () => import("./sheet.ts"), name: L("Cetak", "Print"), frame: "none", open: 1 },
  hasil: { load: () => import("./results.ts"), name: L("Hasil tes awal", "First test result") },
  graf: { load: () => import("./graph.ts"), name: L("Peta materi", "Skill map"), frame: "wide", open: 1 },
};
const app = document.getElementById("app")!;
let leave: void | (() => void), turn = 0;
/** Screens can ask for another frame than their usual one (a form inside a tab, say). */
addEventListener("frame", (e) => shell(app, here().name, (e as CustomEvent<Frame>).detail));
const here = () => { const [name = "", ...rest] = location.hash.replace(/^#\/?/, "").split("/"); return { name: name in screens ? name : "", arg: decodeURIComponent(rest.join("/")) }; };

async function route() {
  const mine = ++turn, { name, arg } = here(), s = screens[name], signedOut = !user() && !s.open;
  const root = document.createElement("main");
  root.style.display = "contents";
  try {
    const { show } = await (signedOut ? screens[""] : s).load();
    if (mine !== turn) return;
    leave?.(); leave = undefined;
    shell(app, name, signedOut ? "none" : s.frame ?? "all");
    document.title = s.name ? `${s.name} · Kalkulus` : "Kalkulus";
    app.replaceChildren(root); // while it is empty, base styles show that something is loading
    scrollTo(0, 0);
    const end = await show(root, signedOut ? "" : arg);
    if (mine === turn) { leave = end; if (history.state?.y) scrollTo(0, history.state.y); } else end?.();
  } catch (e) {
    if (mine !== turn) return;
    console.error(e);
    app.replaceChildren(root);
    render(html`<div class="pg" style="padding-top:35dvh;justify-items:center;text-align:center"><p class="title-m">${navigator.onLine ? L("Halaman ini gagal dimuat.", "This page didn't load.") : L("Halaman ini belum tersimpan di sini. Sambungkan internet.", "This page isn't saved here yet. Connect to the internet.")}</p>
      <md-filled-tonal-button @click=${() => location.reload()}>${icon("refresh", "icon")}${L("Coba lagi", "Try again")}</md-filled-tonal-button></div>`, root);
  }
}
// where the page was, for the way back
let saved = 0;
addEventListener("scroll", () => { clearTimeout(saved); saved = window.setTimeout(() => history.replaceState({ ...history.state, y: scrollY }, ""), 120); }, { passive: true });
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

await start();
await startLearning();
/** Every entry of the history knows its number, so that "back" knows whether there is one of ours before it. */
const count = () => { trail.depth = history.state?.n ?? (trail.depth + 1); if (history.state?.n === undefined) history.replaceState({ ...history.state, n: trail.depth }, ""); };
trail.depth = -1; count();
addEventListener("hashchange", () => { count(); route(); });
route();
