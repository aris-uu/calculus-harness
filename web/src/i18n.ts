// Interface language. Indonesian is written first; L() picks one: L("Lanjutkan", "Continue"). Content has its own files per language (data.ts).
import { uiText } from "./edits.ts";
export type Lang = "id" | "en";
const KEY = "calc-trainer.lang";
export const lang: Lang = (() => { try { return localStorage.getItem(KEY) === "en" ? "en" : "id"; } catch { return "id"; } })();
export const L = (id: string, en: string) => (lang === "en" ? en : uiText(id));
/** Title of a skill, topic or paper. */
export const title = (x: { title: string; en: string }) => (lang === "en" ? x.en : x.title);
export function setLang(l: Lang) { try { localStorage.setItem(KEY, l); } catch { /* private mode: stays for this visit only */ } location.reload(); }
if (typeof document !== "undefined") document.documentElement.lang = lang;
