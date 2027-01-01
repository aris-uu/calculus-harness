// Screens by hash; docs/ARCHITECTURE.md lists them all.
// A screen is a function that renders into the root and may return a cleanup function.
import "@fontsource-variable/roboto-flex/wdth.css";
import "@material/web/icon/icon.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import "./base.css";
import { render } from "lit";
import { L } from "./i18n.ts";
import { loadGraph } from "./data.ts";
import { learn, startLearning } from "./learning.ts";
import { noLoad, trail } from "./parts.ts";
import { badge, shell, type Frame } from "./shell.ts";
import { needsTest, start, user } from "./store.ts";
import { applyTheme } from "./theme.ts";

applyTheme();
type Screen = (root: HTMLElement, arg: string) => Promise<void | (() => void)> | void | (() => void);
/** open: works without a name. free: also before the first test. */
const screens: Record<string, { load: () => Promise<{ show: Screen }>; name?: string; frame?: Frame; open?: 1; free?: 1 }> = {
  "": { load: () => import("./home.ts") },
  cek: { load: () => import("./onboarding.ts"), name: L("Tes awal", "First test"), frame: "none", free: 1 },
  topik: { load: () => import("./topics.ts"), name: L("Topik", "Topics") },
  materi: { load: () => import("./skill.ts"), name: L("Materi", "Skill"), frame: "wide" },
  hafalan: { load: async () => { const { hafalan } = await import("./hafalan.ts"); return { show: async (root: HTMLElement, id: string) => hafalan(root, await loadGraph(), id || undefined) }; }, name: L("Hafalan", "Recall"), frame: "none" },
  latih: { load: () => import("./drill.ts"), name: L("Latihan cepat", "Drill"), frame: "none" },
  latihan: { load: () => import("./player.ts"), name: L("Latihan", "Practice"), frame: "none" },
  soal: { load: () => import("./player.ts"), name: L("Soal", "Problem"), frame: "none", open: 1 },
  kuis: { load: () => import("./papers.ts"), name: L("Kuis", "Quizzes") },
  kemajuan: { load: () => import("./progress.ts"), name: L("Kemajuan", "Progress") },
  keterampilan: { load: () => import("./basics.ts"), name: L("Otomatisasi", "Automaticity"), frame: "wide" },
  dasar: { load: () => import("./basics.ts"), name: L("Otomatisasi", "Automaticity"), frame: "wide" },
  setelan: { load: () => import("./settings.ts"), name: L("Setelan", "Settings"), free: 1 },
  kelas: { load: () => import("./classes.ts"), name: L("Kelas", "Class"), frame: "none", open: 1 },
  cetak: { load: () => import("./sheet.ts"), name: L("Cetak", "Print"), frame: "none", open: 1 },
  kelola: { load: () => import("./admin.ts"), name: L("Kelola", "Admin"), frame: "none", free: 1 },
  hasil: { load: () => import("./results.ts"), name: L("Hasil tes awal", "First test result") },
  graf: { load: () => import("./graph.ts"), name: L("Peta materi", "Skill map"), frame: "wide", open: 1 },
  proto: { load: () => import("./proto.ts"), name: L("Prototipe tes awal", "Diagnostic prototypes"), frame: "none", open: 1, free: 1 },
  ...(import.meta.env.DEV ? { studio: { load: () => import("./studio/index.ts"), name: L("Studio konten", "Content studio"), frame: "none" as const, open: 1 as const, free: 1 as const } } : {}),
};
const app = document.getElementById("app")!;
let leave: void | (() => void), turn = 0;
/** Screens can ask for another frame than their usual one (a form inside a tab, say). */
addEventListener("frame", (e) => shell(app, here().name, (e as CustomEvent<Frame>).detail));
const here = () => {
  const [name = "", ...rest] = location.hash.replace(/^#\/?/, "").split("/");
  let arg = "";
  try { arg = decodeURIComponent(rest.join("/")); } catch { arg = ""; }
  return { name: Object.hasOwn(screens, name) ? name : "", arg };
};

async function route() {
  const mine = ++turn, { name, arg } = here(), s = screens[name], toHome = !s.open && (!user() || (!s.free && needsTest())); // signing in, then the first test, come before the other screens
  const root = document.createElement("main");
  root.style.display = "contents";
  try {
    const { show } = await (toHome ? screens[""] : s).load();
    if (mine !== turn) return;
    leave?.(); leave = undefined;
    shell(app, name, toHome ? "none" : s.frame ?? "all");
    document.title = s.name ? `${s.name} · Kalkulus` : "Kalkulus";
    app.replaceChildren(root); // while it is empty, base styles show that something is loading
    scrollTo(0, 0);
    const end = await show(root, toHome ? "" : arg);
    if (mine === turn) void count_due();
    if (mine === turn) { leave = end; if (history.state?.y) scrollTo(0, history.state.y); } else end?.();
  } catch (e) {
    if (mine !== turn) return;
    console.error(e);
    app.replaceChildren(root);
    render(noLoad(() => location.reload()), root);
  }
}
/** Not on the pages without navigation: nobody sees it there, and every answer would wait for it. */
async function count_due() {
  if (app.dataset.frame === "none") return;
  if (!user() || !learn.attempts().length) return badge(0);
  try { badge((await learn.learner(await loadGraph())).due().length); } catch { /* offline before the first load: no badge */ }
}
// where the page was, for the way back
let saved = 0;
addEventListener("scroll", () => { clearTimeout(saved); saved = window.setTimeout(() => history.replaceState({ ...history.state, y: scrollY }, ""), 120); }, { passive: true });
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

await start();
await startLearning();
learn.changed(() => void count_due());
/** Every entry of the history knows its number, so that "back" knows whether there is one of ours before it. */
const count = () => { trail.depth = history.state?.n ?? (trail.depth + 1); if (history.state?.n === undefined) history.replaceState({ ...history.state, n: trail.depth }, ""); };
trail.depth = -1; count();
addEventListener("hashchange", () => { count(); route(); });
route();
