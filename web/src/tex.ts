// Text with $LaTeX$ → Lit templates.
import katex from "katex";
import "katex/dist/katex.min.css";
import { html, type TemplateResult } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";

/** \\htmlData marks the parts of a formula that can be tapped (kinds/tap.ts); nothing else that could touch the page is allowed. */
const trust = (c: { command: string }) => c.command === "\\htmlData";
export const tex = (s: string, display = false) => unsafeHTML(katex.renderToString(s, { throwOnError: false, displayMode: display, strict: false, trust }));
export const text = (s: string): TemplateResult => html`${s.split("$").map((t, i) => (i % 2 ? tex(t) : t))}`;
/** SVG figures and options come from our own build, never from users. */
export const svg = (s: string) => unsafeHTML(s);
/** A question option or figure: SVG or text. */
export const rich = (s: string) => (s.startsWith("<svg") ? svg(s) : text(s));
