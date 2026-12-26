// Screens by hash; docs/ARCHITECTURE.md lists them all.
// A screen is a function that renders into the root and may return a cleanup function.
import "@fontsource-variable/roboto-flex";
import "@material/web/icon/icon.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/button/filled-button.js";
import "@material/web/button/text-button.js";
import "./base.css";
import { start } from "./store.ts";
import { start as startPractice } from "./learn/log.ts";
import { applyTheme } from "./theme.ts";

applyTheme();
type Screen = (root: HTMLElement, arg: string) => Promise<void | (() => void)> | void | (() => void);
const screens: Record<string, () => Promise<{ show: Screen }>> = {
  "": () => import("./home.ts"),
  cek: () => import("./probe.ts"),
  topik: () => import("./topics.ts"),
  materi: () => import("./skill.ts"),
  latihan: () => import("./player.ts"),
  soal: () => import("./player.ts"),
  kuis: () => import("./papers.ts"),
  kemajuan: () => import("./progress.ts"),
  setelan: () => import("./settings.ts"),
  kelas: () => import("./classes.ts"),
  cetak: () => import("./sheet.ts"),
  hasil: () => import("./results.ts"),
  graf: () => import("./graph.ts"),
};
const app = document.getElementById("app")!;
let leave: void | (() => void);
async function route() {
  const [name = "", ...rest] = location.hash.replace(/^#\/?/, "").split("/"), arg = rest.join("/");
  const { show } = await (screens[name] ?? screens[""])();
  leave?.();
  const root = document.createElement("main");
  root.style.display = "contents";
  app.replaceChildren(root);
  scrollTo(0, 0);
  leave = await show(root, decodeURIComponent(arg));
}
await start();
await startPractice();
addEventListener("hashchange", route);
route();
