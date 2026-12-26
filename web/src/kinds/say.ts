// LaTeX in words, for names that a screen reader speaks: "4x^{2}" → "4x kuadrat". Good enough to tell parts apart, not a full reader.
import { L, lang } from "../i18n.ts";

const WORD: Record<string, string> = {
  cdot: L("kali", "times"), times: L("kali", "times"), div: L("bagi", "divided by"), pm: L("plus minus", "plus or minus"),
  le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠", approx: "≈", to: L("menuju", "to"), rightarrow: L("menuju", "to"), Rightarrow: L("maka", "so"), iff: L("jika dan hanya jika", "if and only if"),
  infty: L("tak hingga", "infinity"), int: L("integral", "integral"), sum: L("jumlah", "sum"), lim: "limit", in: L("anggota", "in"), cup: L("gabung", "union"), cap: L("iris", "and"),
  ldots: "…", cdots: "…", dots: "…", prime: L("aksen", "prime"), circ: L("derajat", "degrees"), theta: "theta", pi: "pi",
};
const DROP = new Set(["left", "right", "displaystyle", "textstyle", "limits", "quad", "qquad", "mathrm", "text", "operatorname", "mathbf", "big", "Big", "bigl", "bigr", "Bigl", "Bigr", ",", ";", ":", "!", " ", "{", "}"]);

/** The LaTeX without the marks around tappable parts. */
export function unmark(s: string): string {
  let r = "", i = 0;
  for (;;) {
    const at = s.indexOf("\\htmlData{", i);
    if (at < 0) return r + s.slice(i);
    r += s.slice(i, at);
    i = s.indexOf("}", at) + 1;
  }
}
/** The LaTeX inside each marked part, by name, in reading order. */
export function parts(e: string): { name: string; tex: string }[] {
  const out: { name: string; tex: string }[] = [];
  for (const m of e.matchAll(/\\htmlData\{tap=(\w+)\}\{/g)) {
    let i = m.index + m[0].length, d = 1;
    const from = i;
    for (; i < e.length && d; i++) if (e[i] === "\\") i++; else if (e[i] === "{") d++; else if (e[i] === "}") d--;
    out.push({ name: m[1], tex: unmark(e.slice(from, i - 1)) });
  }
  return out;
}

export function say(latex: string): string {
  const T = unmark(latex).replace(/\{,\}/g, lang === "en" ? "." : ",").match(/\\[a-zA-Z]+|\\.|\d+(?:[.,]\d+)?|[^\s]/g) ?? [];
  let i = 0;
  const group = (): string => {
    if (T[i] !== "{") return i < T.length ? one() : "";
    i++;
    let s = "";
    while (i < T.length && T[i] !== "}") s += one();
    i++;
    return s.trim();
  };
  const long = (s: string) => /[\s+−/]/.test(s);
  const one = (): string => {
    const t = T[i++];
    if (t === "{") { i--; return group(); }
    if (t === "^") {
      const n = group();
      return n === "′" || n === WORD.prime ? ` ${WORD.prime}` : n === WORD.circ ? ` ${n}` : n === "2" ? L(" kuadrat ", " squared ") : L(` pangkat ${n} `, ` to the power ${n} `);
    }
    if (t === "_") return ` ${group()} `;
    if (t === "'") return ` ${WORD.prime} `;
    if (t === "-") return " − ";
    if (/^[+=<>]$/.test(t)) return ` ${t} `;
    if (t[0] !== "\\") return t;
    const c = t.slice(1);
    if (/^[dtc]?frac$/.test(c)) { const a = group(), b = group(); return ` ${a} ${L("per", "over")} ${long(b) ? `(${b})` : b} `; }
    if (c === "sqrt") {
      let n = "";
      if (T[i] === "[") { i++; while (i < T.length && T[i] !== "]") n += one(); i++; }
      return n ? L(` akar pangkat ${n} dari ${group()} `, ` root ${n} of ${group()} `) : L(` akar ${group()} `, ` root ${group()} `);
    }
    if (DROP.has(c)) return c === "," || c === ";" || c === "quad" || c === "qquad" || c === " " ? " " : "";
    return c in WORD ? ` ${WORD[c]} ` : ` ${c} `;
  };
  let s = "";
  while (i < T.length) s += one();
  return s.replace(/\s+/g, " ").replace(/ ([),])/g, "$1").replace(/\( /g, "(").trim();
}
/** Text with $LaTeX$, or an SVG option, in words. */
export const sayText = (s: string) => (s.startsWith("<svg") ? s.match(/aria-label="([^"]*)"/)?.[1] ?? "" : s.split("$").map((t, i) => (i % 2 ? say(t) : t)).join("").replace(/\s+/g, " ").trim());
