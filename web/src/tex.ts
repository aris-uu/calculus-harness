// Text with $LaTeX$ → Lit templates.
import katex from "katex";
import "katex/dist/katex.min.css";
import { html, type TemplateResult } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";

const TAP_NAME = /^[a-zA-Z0-9_-]{1,40}$/;
const BAD_SVG = /<(?:script|foreignObject|iframe|object|embed|style|link|meta|form|base|a|input|button|textarea|select|animate[a-z]*|set|use)\b|\bon[a-z]+\s*=|\bstyle\s*=|javascript:|data:|xlink:href|\bhref\s*=/i;

/** \\htmlData marks the parts of a formula that can be tapped (kinds/tap.ts); nothing else that could touch the page is allowed. */
export function trustHtmlData(c: { command: string; attributes?: Record<string, unknown> }): boolean {
  if (c.command !== "\\htmlData" || !c.attributes || typeof c.attributes !== "object") return false;
  const keys = Object.keys(c.attributes);
  if (keys.length !== 1 || keys[0] !== "data-tap") return false;
  const val = c.attributes["data-tap"];
  return typeof val === "string" && TAP_NAME.test(val);
}
export const isSafeSvg = (s: unknown): s is string =>
  typeof s === "string" &&
  /^<svg(?=[\s>])/.test(s) &&
  s.endsWith("</svg>") &&
  !BAD_SVG.test(s) &&
  !/<svg(?=$|[\s>/])/i.test(s.slice(4)) &&
  !/<\/svg(?=$|[\s>/])/i.test(s.slice(0, -6));

export const tex = (s: string, display = false) =>
  unsafeHTML(katex.renderToString(s, {
    throwOnError: false,
    displayMode: display,
    strict: false,
    maxExpand: 1000,
    maxSize: 10,
    trust: (c) => trustHtmlData(c as { command: string; attributes?: Record<string, unknown> }),
  }));
export function text(s: string): TemplateResult {
  const parts = s.split("$");
  return html`${parts.map((part, i) => {
    if (!(i % 2)) return part;
    const punct = parts[i + 1]?.match(/^[.,;:?!)]+/)?.[0];
    if (!punct) return tex(part);
    parts[i + 1] = parts[i + 1].slice(punct.length);
    return html`<span class="nowrap">${tex(part)}${punct}</span>`;
  })}`;
}
/** SVG figures and options come from our own build, never from users. */
export const svg = (s: string) => (isSafeSvg(s) ? unsafeHTML(s) : html``);
/** A question option or figure: SVG or text. */
export const rich = (s: string) => (s.startsWith("<svg") ? (isSafeSvg(s) ? unsafeHTML(s) : text(s)) : text(s));
