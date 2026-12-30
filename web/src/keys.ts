// Which keys a question gets. Pure, so that a script can check it against every question.
import type { InputVariant } from "./math.ts";

/** Character and function keys are their own id ("7", "x", "sin", "pi"); the rest are named. */
export type KeyId = string;
export interface Pad { simple: boolean; context: KeyId[]; main: KeyId[] }

export const FUNCTIONS = ["sin", "cos", "tan", "ln", "sinh", "cosh", "tanh", "arcsin", "arccos", "arctan"];
export const MORE = [
  ["x", "y", "u", "t", "e", "pi", "sin", "cos", "tan", "sec", "csc", "cot",
   "arcsin", "arccos", "arctan", "ln", "log", "exp", "sinh", "cosh", "tanh", "asinh", "acosh", "atanh"],
  ["lim", "infty", "-infty", "plusSide", "minusSide", "DNE", "diff", "prime", "doublePrime", "fprime", "dy", "theta",
   "int", "defint", "dx", "du", "constant", "bounds", "=", "<", ">", "le", "ge", "ne"],
  [..."abcdfghijklmnpqrsvwzCFKL"],
];

const SIMPLE = ["7", "8", "9", "backspace", "4", "5", "6", "-", "frac", "1", "2", "3", "left", "right", ",", "0", "submit"];
const FULL = [
  "(", ")", "7", "8", "9", "backspace",
  "frac", "pow", "4", "5", "6", "+",
  "root", "abs", "1", "2", "3", "-",
  "left", "right", ",", "0", "*", "submit",
];

const math = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);

/** Letters that stand for a number: not names of functions (f(x), f^{-1}, g'), not d in dx, not e, not sum indices. */
function letters(parts: string[]): string[] {
  const out = new Set<string>(), index = new Set<string>();
  for (let s of parts) {
    const formula = s.includes("=") && !/\\(sin|cos|tan|angle)/.test(s);
    s = s.replace(/\\(begin|end)\{[^}]*\}/g, " ");
    s = s.replace(/\\(text|mathrm|operatorname)\{[^}]*\}/g, " ").replace(/\\sum_\{(\w)=/g, (_, k) => { index.add(k); return " "; });
    s = s.replace(/\\int/g, "§").replace(/\\[a-zA-Z]+/g, " ").replace(/\\./g, " ").replace(/[a-zA-Z]_(\{[^}]*\}|\w)/g, " ");
    s = s.replace(/\bd(?=[xyt]\b)/g, " ").replace(/\{d\}|\{dx\}/g, " ");
    s = s.replace(/[fgFG](\^\{-1\}|')?/g, " ").replace(/[A-Za-z]\s*(?=\(([a-z]|\d+)\)\s*(=|$))/g, " ");
    for (const c of s.match(/[a-zA-Z]/g) ?? []) if (c !== "e" && (formula || c > "Z")) out.add(c); // a lone capital names a point or an angle
  }
  index.forEach((k) => out.delete(k));
  return [...out];
}

/** Uses only what the student can see (prompt and labels), never the answer. */
export function padFor(v: InputVariant, topic = "", worksheet = false): Pad {
  const shown = [...math(v.p), ...(v.l ?? []).flatMap(math)], all = shown.join(" ");
  // "x =" asks for x, so x itself is no part of the answer
  const asked = new Set((v.l ?? []).flatMap(math).map((l) => l.match(/^\s*([a-zA-Z])(_\{?\w\}?)?\s*=\s*$/)?.[1]).filter(Boolean));
  // "in the form m√n": m and n stand for the numbers to find, unless the question uses them elsewhere too
  const form = math(v.p.match(/bentuk (\$[^$]+\$)/)?.[1] ?? ""), rest = shown.filter((s) => !form.includes(s));
  const blanks = new Set(letters(form).filter((c) => !"xy".includes(c) && !letters(rest).includes(c)));
  const line = asked.has("y") && /garis/i.test(v.p); // a line is written in x
  const vars = [...new Set([...letters(shown), ...(line ? ["x"] : [])])].filter((c) => !asked.has(c) && !blanks.has(c)).sort((a, b) => "xy".includes(b) ? ("xy".includes(a) ? a.localeCompare(b) : 1) : "xy".includes(a) ? -1 : a.localeCompare(b));
  const trig = /\\(sin|cos|tan|sec|csc|cot|arc\w+|theta)|\^\{?\\circ|radian/.test(all + v.p);
  const log = /\\(ln|log|exp)|(^|[^a-zA-Z\\])e(?![a-zA-Z])/.test(all) || /waktu paruh|half-life/i.test(v.p);
  const context = [
    ...vars,
    ...(/\\theta/.test(all) ? ["theta"] : []),
    ...(trig || /\\pi/.test(all) || /lingkaran|kerucut|tabung|\bbola\b|busur|juring/i.test(v.p) ? ["pi"] : []),
    ...(trig ? ["sin", "cos", "tan"] : []),
    ...(log ? ["e", "ln"] : []),
  ];
  const lengths = /\b(?:jarak|sisi|panjang|diagonal|hipotenusa)\b|segitiga siku|(?:\$r\$|jari-jari).*Cartesius/i.test(v.p); // may need a root
  const simple = !context.length && !lengths && !/\\sqrt|\|/.test(all) && !/[a-zA-Z)]\^/.test(all.replace(/\\[a-zA-Z]+/g, " ")) && !["surd", "ratden", "factored", "primes"].includes(v.form ?? "");
  const mixed = /mixed|mock|campur/i.test(topic);
  const row = mixed ? ["x","y","=","sin","ln"]
    : /limit|^lim/i.test(topic) || /\\lim|limit/i.test(v.p) ? ["x","lim","infty","DNE","sin"]
    : /integr|^int|^i_/i.test(topic) || /\\int|integral/i.test(v.p) ? ["x","int","defint","dx","constant"]
    : /hyper|log|exp/i.test(topic) || /\\(?:sinh|cosh|tanh)/.test(all) ? ["x","ln","exp","sinh","cosh"]
    : /deriv|chain|turun|^t_/i.test(topic) || /turun|derivative|differentiat|[fy]'|\\frac\{d/.test(v.p)
      ? ["x", ...(/y/.test(all) ? ["y","prime"] : ["diff","fprime"]), "sin","cos"] : [];
  if (!worksheet && !row.length && simple) return { simple, context, main: SIMPLE };
  const extra = worksheet ? ["x","=","sin","cos","ln"] : [];
  const top = [...new Set([...row,...context,...extra])];
  return { simple:false, context:[...top.slice(0,5),"more"], main: FULL };

}

/** Keys that are needed to type an answer written in LaTeX. */
export function keysNeeded(tex: string): KeyId[] {
  const out = new Set<KeyId>();
  const cmd: Record<string, string[]> = { frac: ["frac"], dfrac: ["frac"], sqrt: ["root"], pi: ["pi"], theta: ["theta"], cdot: ["*"], times: ["*"], left: [], right: [] };
  for (const [t, c] of tex.replace(/\{,\}/g, ",").replace(/\\left\|/g, "|").matchAll(/\\([a-zA-Z]+)|[^\s{}\\]/g)) {
    if (c) (cmd[c] ?? [c]).forEach((k) => out.add(k));
    else out.add(t === "^" ? "pow" : t === "|" ? "abs" : t === "." ? "," : t);
  }
  return [...out];
}
