// Reads LaTeX (typed in MathLive or written by SymPy), compares expressions, and checks the form of an answer.

export type Ast =
  | { t: "num"; v: number; dec?: boolean }
  | { t: "var"; n: string }
  | { t: "neg"; a: Ast }
  | { t: "add"; s: Ast[] }
  | { t: "mul"; s: Ast[] }
  | { t: "div"; a: Ast; b: Ast }
  | { t: "pow"; a: Ast; b: Ast }
  | { t: "root"; a: Ast; n: Ast }
  | { t: "fn"; n: string; a: Ast }
  | { t: "log"; b: Ast; a: Ast }
  | { t: "abs"; a: Ast }
  | { t: "fact"; a: Ast }
  | { t: "special"; n: "DNE" | "infty" }
  | { t: "rel"; op: string; a: Ast; b: Ast }
  | { t: "derivative"; v: string; a: Ast }
  | { t: "int"; v: string; a: Ast; lo?: Ast; hi?: Ast }
  | { t: "lim"; v: string; a: Ast; to: Ast; side?: "+" | "-" }
  | { t: "bounds"; a: Ast; lo: Ast; hi: Ast }
  | { t: "mixed"; w: number; a: Ast };

export class ParseError extends Error {
  code: string;
  constructor(code: string) { super(code); this.code = code; }
}

const FN: Record<string, string> = {
  sin: "sin", cos: "cos", tan: "tan", tg: "tan", sec: "sec", csc: "csc", cosec: "csc", cot: "cot", ctg: "cot",
  arcsin: "asin", arccos: "acos", arctan: "atan", arctg: "atan", ln: "ln", exp: "exp",
};
for (const f of ["sinh", "cosh", "tanh"]) {
  FN[f] = f;
  for (const prefix of ["a", "ar", "arc"]) FN[prefix + f] = "a" + f;
}
const WORDS = [...Object.keys(FN), "log", "lim", "DNE", "infty", "sqrt"].sort((a, b) => b.length - a.length);
const INV: Record<string, string> = { sin: "asin", cos: "acos", tan: "atan", sinh: "asinh", cosh: "acosh", tanh: "atanh" };
const SKIP = new Set(["left", "right", "displaystyle", "mleft", "mright", "big", "Big", "bigl", "bigr", "limits", "quad", ",", ";", ":", "!", " ", "mathrm", "text"]);

type Tok = { k: "num" | "id" | "cmd" | "sym"; v: string };

function lex(s: string): Tok[] {
  if (s.length > 3000) throw new ParseError("unsure");
  s = s.replace(/\\(?:mathrm|text|operatorname)\{(d[xyut]?|DNE)\}/g, "$1")
    .replace(/\\(?:left|right|mleft|mright)(?![a-z])|\\[,;! ]/g, "")
    .replace(/\\(?:lvert|rvert|vert|mid)\b/g, "|")
    .replace(/\\(?:d|t)?frac\s*\{\s*d\s*([yuf]?)\s*\}\s*\{\s*d\s*([xut])\s*\}/g, "d$1/d$2")
    .replace(/\\(?:d|t)?frac\{d\^\{?2\}?y\}\{dx\^\{?2\}?\}/g, "y''")
    .replace(/d\s*([yuf])\s*\/\s*d\s*x/g, "$1'")
    .replace(/\\(?:d|t)?frac\{\s*d\s*([a-zA-Z])\s*\}\{\s*d\s*([a-zA-Z])\s*\}|d([a-zA-Z])\/d([a-zA-Z])/g, "{\\diff$2$4 $1$3}")
    .replace(/d\s*\/\s*d\s*([xut])/g, "\\diff$1 ")
    .replace(/\^\{((?:\\prime\s*)+)\}/g, "$1").replace(/\\prime|′/g, "'").replace(/″/g, "''")
    .replace(/([fg]'*)\s*\(\s*x\s*\)/g, "$1")
    .replace(/\\(?:to|rightarrow)(?![a-z])|->/g, "→").replace(/∞/g, "\\infty ").replace(/∫/g, "\\int ")
    .replace(/⁻¹/g, "^{-1}").replace(/²/g, "^{2}").replace(/³/g, "^{3}")
    .replace(/\\(?:geq?|leq?|neq?)\b|[<>!]=/g, m => m.includes("g") || m[0] === ">" ? "≥" : m.includes("l") || m[0] === "<" ? "≤" : "≠")
    .replace(/\\arc\s+\\?/g, "\\arc").replace(/arc\s+\\/g, "\\arc")
    .replace(/\\(lim|int)\b\s*\\limits/g, "\\$1")
    .replace(/(\\lim|lim)\s*[_]?\s*\{?\s*([a-z])\s*→\s*(-?(?:\\infty|\d+(?:[.,]\d+)?|[a-z]))\s*(?:\^?\{?([+-])\}?)?\s*\}?/g,
      (_, f, v, n, side) => f + "_{" + v + "→" + n + (side ?? "") + "} ")
    .replace(/\\big(?:g)?[lr]?\s*\./gi, "").replace(/^\s*\./, m => s.includes("|_") ? "" : m);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const r = s.slice(i);
    let m: RegExpMatchArray | null;
    if ((m = r.match(/^\s+/))) { i += m[0].length; continue; }
    if ((m = r.match(/^(\d+(?:(?:\{,\}|[.,])\d+)?|(?:\{,\}|[.,])\d+)/))) { out.push({ k: "num", v: m[0].replace("{,}", ".").replace(",", ".") }); i += m[0].length; continue; }
    if ((m = r.match(/^\\operatorname\{([a-z]+)\}/))) { out.push({ k: "cmd", v: m[1] }); i += m[0].length; continue; }
    if ((m = r.match(/^\\([a-zA-Z]+|.)/))) {
      i += m[0].length;
      const c = m[1];
      if (SKIP.has(c)) continue;
      if (c === "lvert" || c === "rvert" || c === "vert" || c === "mid" || c === "|") out.push({ k: "sym", v: "|" });
      else if (c === "cdot" || c === "times" || c === "ast") out.push({ k: "sym", v: "*" });
      else if (c === "div") out.push({ k: "sym", v: "/" });
      else if (c === "dfrac" || c === "tfrac" || c === "cfrac") out.push({ k: "cmd", v: c === "tfrac" ? "tfrac" : "frac" });
      else if (c === "lbrace") out.push({ k: "sym", v: "(" });
      else if (c === "rbrace") out.push({ k: "sym", v: ")" });
      else if (c === "exponentialE") out.push({ k: "id", v: "e" });
      else out.push({ k: "cmd", v: c });
      continue;
    }
    const c = s[i++];
    if (/[a-zA-Z]/.test(c)) out.push({ k: "id", v: c });
    else if (c === "−" || c === "–") out.push({ k: "sym", v: "-" });
    else if (c === "·" || c === "×") out.push({ k: "sym", v: "*" });
    else if (c === "÷") out.push({ k: "sym", v: "/" });
    else if (c === "π") out.push({ k: "cmd", v: "pi" });
    else out.push({ k: "sym", v: c });
  }
  // letters typed one by one: s i n → sin
  for (let j = 0; j < out.length; j++) {
    if (out[j].k !== "id") continue;
    for (const n of WORDS) {
      if (out.slice(j, j + n.length).every((t) => t.k === "id") && out.slice(j, j + n.length).map((t) => t.v).join("") === n) {
        out.splice(j, n.length, { k: "cmd", v: n });
        break;
      }
    }
  }
  let integral = false;
  for (let j = 0; j < out.length; j++) {
    if (out[j].v === "int") integral = true;
    if (integral && out[j].v === "d" && /^[xut]$/.test(out[j+1]?.v)) {
      out.splice(j, 2, { k: "sym", v: "d" + out[j+1].v });
      integral = false;
    }
  }
  if (out.length > 512) throw new ParseError("unsure");
  return out;
}

export function parse(src: string): Ast {
  const T = lex(src);
  let p = 0;
  const peek = (v?: string) => (v === undefined ? T[p] : T[p] && T[p].k === "sym" && T[p].v === v);
  const eat = (v: string) => { if (!peek(v)) throw new ParseError(v === ")" || v === "}" ? "bracket" : "syntax"); p++; };
  let bars = 0;

  function expr(): Ast {
    const s: Ast[] = [];
    let neg = false;
    if (peek("+")) p++;
    else if (peek("-")) { p++; neg = true; }
    let a = term();
    s.push(neg ? { t: "neg", a } : a);
    while (peek("+") || peek("-")) {
      const m = T[p++].v === "-";
      a = term();
      s.push(m ? { t: "neg", a } : a);
    }
    return s.length === 1 ? s[0] : { t: "add", s };
  }
  function starts(): boolean {
    const t = T[p];
    if (!t) return false;
    if (t.k !== "sym") return true;
    if (t.v === "|") return bars === 0 && T[p+1]?.v !== "_";
    return t.v === "(" || t.v === "{" || t.v === "[";
  }
  function term(): Ast {
    let s: Ast[] = [signed()];
    const wrap = (): Ast => (s.length === 1 ? s[0] : { t: "mul", s });
    for (;;) {
      if (peek("*")) { p++; s.push(signed()); }
      else if (peek("/") || peek(":")) { p++; s = [{ t: "div", a: wrap(), b: signed() }]; }
      else if (starts()) {
        const prev = T[p - 1], next = T[p];
        const b = power();
        if (prev.k === "num" && /^\d+$/.test(prev.v) && next.k === "cmd" && (next.v === "frac" || next.v === "tfrac") && b.t === "div" && b.a.t === "num" && b.b.t === "num")
          s[s.length - 1] = { t: "mixed", w: Number(prev.v), a: b };
        else s.push(b);
      } else break;
    }
    return wrap();
  }
  function signed(): Ast {
    if (peek("-")) { p++; return { t: "neg", a: signed() }; }
    return power();
  }
  function group(): Ast {
    if (peek("{")) {
      p++;
      if (peek("}")) throw new ParseError("empty");
      const save = bars; bars = 0;
      const a = expr();
      bars = save;
      eat("}");
      return a;
    }
    const t = T[p];
    if (!t) throw new ParseError("empty");
    if (t.k === "num" && t.v.length > 1 && !t.v.includes(".")) { T.splice(p, 1, { k: "num", v: t.v[0] }, { k: "num", v: t.v.slice(1) }); }
    return primary();
  }
  function bounds() {
    let lo: Ast | undefined, hi: Ast | undefined;
    for (let i = 0; i < 2 && (peek("_") || peek("^")); i++) {
      const lower = T[p++].v === "_";
      const n = peek("-") ? signed() : group();
      if (lower) lo = n; else hi = n;
    }
    return { lo, hi };
  }
  function power(): Ast {
    const square = peek("[");
    let a = primary();
    if (square && peek("_")) {
      const {lo, hi} = bounds();
      if (!lo || !hi) throw new ParseError("bounds");
      return { t: "bounds", a, lo, hi };
    }
    for (;;) {
      if (peek("!")) { p++; a = { t: "fact", a }; }
      else if (peek("^")) {
        p++;
        if (peek("{") && T[p + 1]?.v === "circ") { p += 2; eat("}"); a = { t: "mul", s: [a, { t: "div", a: { t: "var", n: "pi" }, b: { t: "num", v: 180 } }] }; }
        else if (T[p]?.v === "circ") { p++; a = { t: "mul", s: [a, { t: "div", a: { t: "var", n: "pi" }, b: { t: "num", v: 180 } }] }; }
        else a = { t: "pow", a, b: peek("-") ? signed() : primary() };
      } else return a;
    }
  }
  function arg(): Ast {
    if (!T[p] || (T[p].k === "sym" && !"({[|".includes(T[p].v))) throw new ParseError("noarg");
    if (peek("(") || peek("{") || peek("[")) return power1();
    const s: Ast[] = [];
    while (starts() && !(T[p].k === "cmd" && (T[p].v in FN || T[p].v === "log"))) s.push(power());
    if (!s.length) throw new ParseError("noarg");
    return s.length === 1 ? s[0] : { t: "mul", s };
  }
  function power1(): Ast { // bracketed argument: sin(x)^2 is read as (sin x)^2 by the caller
    return primary();
  }
  function primary(): Ast {
    const t = T[p++];
    if (!t) throw new ParseError("empty");
    if (t.k === "num") return { t: "num", v: Number(t.v), ...(t.v.includes(".") ? { dec: true } : {}) };
    if (t.k === "id") {
      let n = t.v;
      while (peek("'")) { n += "'"; p++; }
      return { t: "var", n };
    }
    if (t.k === "sym") {
      if (t.v === "(" || t.v === "[" || t.v === "{") {
        const close = t.v === "(" ? ")" : t.v === "[" ? "]" : "}";
        if (peek(close)) throw new ParseError("empty");
        const save = bars; bars = 0;
        const a = expr();
        bars = save;
        eat(close);
        return a;
      }
      if (t.v === "|") { const save = bars; bars = 1; const a = expr(); bars = save; if (!peek("|")) throw new ParseError("bracket"); p++; return { t: "abs", a }; }
      throw new ParseError(t.v === ")" ? "bracket" : "syntax");
    }
    const c = t.v;
    if (c === "infty" || c === "DNE") return { t: "special", n: c };
    if (c.startsWith("diff")) return { t: "derivative", v: c.slice(4), a: term() };
    if (c === "int") {
      const {lo, hi} = bounds();
      if (!!lo !== !!hi) throw new ParseError("bounds");
      const a: Ast = /^d[xut]$/.test(T[p]?.v) ? { t: "num", v: 1 } : expr();
      if (!/^d[xut]$/.test(T[p]?.v)) throw new ParseError("dx");
      return { t: "int", v: T[p++].v[1], a, lo, hi };
    }
    if (c === "lim") {
      eat("_"); eat("{");
      const v = T[p++]?.v;
      eat("→");
      let side: "+" | "-" | undefined;
      const end = T.findIndex((t, i) => i >= p && t.v === "}");
      if (["+", "-"].includes(T[end-1]?.v)) side = T.splice(end-1, 1)[0].v as "+" | "-";
      const to = expr();
      eat("}");
      return { t: "lim", v, to, side, a: expr() };
    }
    if (c === "pi") return { t: "var", n: "pi" };
    if (c === "theta") return { t: "var", n: "th" };
    if (c === "placeholder") throw new ParseError("empty");
    if (c === "frac" || c === "tfrac") { const a = group(); return { t: "div", a, b: group() }; }
    if (c === "sqrt") {
      let n: Ast = { t: "num", v: 2 };
      if (peek("[")) { p++; n = expr(); eat("]"); }
      return { t: "root", a: group(), n };
    }
    if (c === "lfloor") { const a = expr(); if (T[p]?.v !== "rfloor") throw new ParseError("bracket"); p++; return { t: "fn", n: "floor", a }; }
    if (c === "log") {
      let b: Ast = { t: "num", v: 10 };
      if (peek("_")) { p++; b = group(); }
      return { t: "log", b, a: arg() };
    }
    if (c in FN) {
      let n = FN[c], e: Ast | null = null;
      if (peek("^")) {
        p++;
        e = peek("-") ? signed() : group();
        if (e.t === "neg" && e.a.t === "num" && e.a.v === 1 && INV[n]) { n = INV[n]; e = null; }
      }
      const f: Ast = { t: "fn", n, a: arg() };
      return e ? { t: "pow", a: f, b: e } : f;
    }
    throw new ParseError("syntax");
  }

  if (!T.length) throw new ParseError("empty");
  let a = expr();
  if (peek("|") && T[p+1]?.v === "_") {
    p++;
    const {lo, hi} = bounds();
    if (!lo || !hi) throw new ParseError("bounds");
    a = { t: "bounds", a, lo, hi };
  }
  if (T[p] && ["=", "≥", "≤", "<", ">", "≠"].includes(T[p].v)) a = { t: "rel", op: T[p++].v, a, b: expr() };
  if (p < T.length) throw new ParseError(peek(")") || peek("|") ? "bracket" : "syntax");
  return a;
}

const near = (x: number) => (Math.abs(x) < 1e-13 ? 0 : x);

export function evaluate(a: Ast, env: Record<string, number>): number {
  const E = (b: Ast) => evaluate(b, env);
  switch (a.t) {
    case "special": return a.n === "infty" ? Infinity : NaN;
    case "rel": {
      const x = E(a.a), y = E(a.b);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return NaN;
      const same = close(x, y);
      return Number(a.op === "=" ? same : a.op === "≠" ? !same : a.op === "<" ? x < y && !same :
        a.op === ">" ? x > y && !same : a.op === "≤" ? x < y || same : x > y || same);
    }
    case "num": return a.v;
    case "var": return a.n === "pi" ? Math.PI : a.n in env ? env[a.n] : a.n === "e" ? Math.E : NaN;
    case "neg": return -E(a.a);
    case "add": return a.s.reduce((x, b) => x + E(b), 0);
    case "mul": return a.s.reduce((x, b) => x * E(b), 1);
    case "mixed": return a.w + E(a.a);
    case "div": { const d = near(E(a.b)); return d === 0 ? NaN : E(a.a) / d; }
    case "root": { const x = E(a.a), n = E(a.n); return x < 0 && Math.abs(n % 2) === 1 ? -Math.pow(-x, 1 / n) : n === 2 ? Math.sqrt(x) : Math.pow(x, 1 / n); }
    case "pow": {
      const x = E(a.a), n = E(a.b);
      if (x < 0 && !Number.isInteger(n)) {
        for (const d of [3, 5, 7]) { const m = n * d; if (Math.abs(m - Math.round(m)) < 1e-9) return Math.round(m) % 2 ? -Math.pow(-x, n) : Math.pow(-x, n); }
        return NaN;
      }
      if (x === 0 && n < 0) return NaN;
      return Math.pow(x, n);
    }
    case "abs": return Math.abs(E(a.a));
    case "fact": { const n = E(a.a); let r = 1; if (!Number.isInteger(n) || n < 0 || n > 170) return NaN; for (let i = 2; i <= n; i++) r *= i; return r; }
    case "log": return Math.log(E(a.a)) / Math.log(E(a.b));
    case "fn": {
      const x = E(a.a);
      switch (a.n) {
        case "sinh": case "cosh": case "tanh":
        case "asinh": case "acosh": case "atanh": return Math[a.n](x);
        case "sin": return near(Math.sin(x));
        case "cos": return near(Math.cos(x));
        case "tan": { const c = near(Math.cos(x)); return c === 0 ? NaN : Math.sin(x) / c; }
        case "sec": { const c = near(Math.cos(x)); return c === 0 ? NaN : 1 / c; }
        case "csc": { const c = near(Math.sin(x)); return c === 0 ? NaN : 1 / c; }
        case "cot": { const c = near(Math.sin(x)); return c === 0 ? NaN : Math.cos(x) / c; }
        case "asin": return Math.asin(x);
        case "acos": return Math.acos(x);
        case "atan": return Math.atan(x);
        case "ln": return Math.log(x);
        case "exp": return Math.exp(x);
        case "floor": return Math.floor(x);
      }
    }
  }
  return NaN;
}

export const kids = (a: Ast): Ast[] => {
  switch (a.t) {
    case "num": case "var": case "special": return [];
    case "lim": return [a.to, a.a];
    case "bounds": case "int": return [a.a, ...(a.lo && a.hi ? [a.lo, a.hi] : [])];
    case "rel": return [a.a, a.b];
    case "add": case "mul": return a.s;
    case "div": case "pow": return [a.a, a.b];
    case "root": return a.n.t === "num" && a.n.v === 2 ? [a.a] : [a.a, a.n];
    case "log": return [a.b, a.a];
    default: return [a.a];
  }
};
export const size = (a: Ast): number => 1 + kids(a).reduce((s, k) => s + size(k), 0);
export const some = (a: Ast, f: (b: Ast) => boolean): boolean => f(a) || kids(a).some((k) => some(k, f));
export function vars(a: Ast, out = new Set<string>()): Set<string> {
  if (a.t === "var" && a.n !== "pi" && a.n !== "e") out.add(a.n);
  kids(a).forEach((k) => vars(k, out));
  return out;
}

export const close = (x: number, y: number, tol = 1e-8) =>
  Math.abs(x - y) <= tol * Math.max(1, Math.abs(x), Math.abs(y));

// Fixed seed, independent coordinates, both signs, including points close to
// zero. Rational grids can make a nonzero periodic function look identically 0.
export function* samples(names: string[], pos = false) {
  let state = 987654321;
  const random = () => ((state = Math.imul(state, 1664525) + 1013904223 | 0) >>> 0) / 2 ** 32;
  for (let i = 0; i < 80; i++) {
    const env: Record<string, number> = {};
    for (const name of names) {
      const scale = [1, 3, 10, 1, .1, 3, 30, 100][i % 8];
      env[name] = scale * (.04 + random()) * (pos || random() < .5 ? 1 : -1);
    }
    yield env;
  }
}

export type Comparison = "same" | "different" | "unsure";
export function unfinished(a: Ast) {
  return some(a, b => ["derivative", "int", "lim", "bounds"].includes(b.t) || b.t === "var" && b.n.includes("'"));
}
const special = (a: Ast) => a.t === "special" ? a.n : a.t === "neg" && a.a.t === "special" && a.a.n === "infty" ? "-infty" : null;

/** Compare on the key's domain. Ignore isolated holes, but not a missing interval.
 * Null evidence (including overflow) cannot establish a counterexample. */
export function compare(key: Ast, input: Ast, pos = false, upToConstant = false): Comparison {
  if (special(key) || special(input)) return special(key) === special(input) ? "same" : "different";
  if (some(key, b => b.t === "rel") || some(input, b => b.t === "rel")) return "unsure";
  const names = [...new Set([...vars(key), ...vars(input)])];
  if (!names.length) {
    const x = evaluate(key, {}), y = evaluate(input, {});
    return !isFinite(x) || !isFinite(y) ? "unsure" : upToConstant || close(x, y) ? "same" : "different";
  }
  const constants = new Set(["C", "K", "c"]);
  const points = samples(upToConstant ? names.filter(n => !constants.has(n)) : names, pos);
  let both = 0, missing = 0, mismatches = 0;
  const offsets: number[] = [];
  for (const env of points) {
    for (let j = 0; j < (upToConstant ? 2 : 1); j++) {
      if (upToConstant) Object.assign(env, j ? { C: 3.17, K: -1.27, c: .71 } : { C: 0, K: 0, c: 0 });
      const x = evaluate(key, env), y = evaluate(input, env);
      if (!isFinite(x) || Math.abs(x) > 1e12) continue;
      if (!isFinite(y)) {
        if (Number.isNaN(y) && !j) missing++;
        continue;
      }
      if (Math.abs(y) > 1e12) continue;
      const shift = upToConstant ? offsets[j] ??= y - x : 0;
      if (!close(x + shift, y, 1e-6)) {
        if (++mismatches >= 2) return "different";
      } else if (!j) both++;
    }
  }
  if (missing >= 3 && both >= 3) return "different";
  if (both < 5 || mismatches || missing > 1) return "unsure";
  return "same";
}
export function equal(a: Ast, b: Ast, pos = false): boolean {
  return compare(a, b, pos) === "same";
}

/** The two replacements are whole lines, so choosing one preserves the rest of the work. */
export function ambiguity(s: string): [string, string][] | null {
  const slash = /(\d+|[a-z])\s*\/\s*(\d+)\s*([a-z](?:\^(?:\{[^{}]+\}|\d+))?|\([^()]+\))/i;
  const trig = /\\?(sinh|cosh|tanh|sin(?!h)|cos(?!h)|tan(?!h)|tg|ctg|cot|cosec|csc|sec)\s*([a-z])\s*(\^(?:\{[0-9]+\}|\d+)|²|³)/i;
  const options = (re: RegExp, a: string, b: string): [string, string][] => [a, b].map(t => [s.match(re)![0].replace(re, t), s.replace(re, t)]);
  if (slash.test(s)) return options(slash, "\\frac{$1}{$2}$3", "\\frac{$1}{$2$3}");
  if (trig.test(s)) return options(trig, "\\operatorname{$1}($2$3)", "(\\operatorname{$1}($2))$3");
  return null;
}

// ---- form of the answer ----
const isLit = (a: Ast): boolean => a.t === "num" || a.t === "mixed" || (a.t === "neg" && isLit(a.a) && a.a.t !== "neg") || (a.t === "div" && plain(a.a) && plain(a.b));
const plain = (a: Ast): boolean => (a.t === "num" && !a.dec) || (a.t === "neg" && plain(a.a));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

type Poly = Map<string, number>;
function poly(a: Ast): Poly | null {
  const one = (k: string, v: number): Poly => new Map([[k, v]]);
  const mul = (x: Poly, y: Poly): Poly => {
    const r: Poly = new Map();
    for (const [k, v] of x) for (const [l, w] of y) {
      const m = (k + l).split("").sort().join("");
      r.set(m, (r.get(m) ?? 0) + v * w);
    }
    return r;
  };
  switch (a.t) {
    case "num": return one("", a.v);
    case "var": return a.n.length === 1 ? one(a.n, 1) : null;
    case "neg": { const p = poly(a.a); return p && mul(p, one("", -1)); }
    case "add": { const r: Poly = new Map(); for (const s of a.s) { const p = poly(s); if (!p) return null; for (const [k, v] of p) r.set(k, (r.get(k) ?? 0) + v); } return r; }
    case "mul": { let r: Poly = one("", 1); for (const s of a.s) { const p = poly(s); if (!p) return null; r = mul(r, p); } return r; }
    case "pow": { const p = poly(a.a); if (!p || a.b.t !== "num" || !Number.isInteger(a.b.v) || a.b.v < 0 || a.b.v > 8) return null; let r: Poly = one("", 1); for (let i = 0; i < a.b.v; i++) r = mul(r, p); return r; }
  }
  return null;
}
function factors(a: Ast): Ast[] {
  if (a.t === "neg") return factors(a.a);
  if (a.t === "mul") return a.s.flatMap(factors);
  if (a.t === "pow" && a.b.t === "num" && Number.isInteger(a.b.v) && a.b.v <= 32) { const f = factors(a.a); return Array.from({ length: a.b.v }, () => f).flat(); }
  return vars(a).size ? [a] : [];
}
const content = (a: Ast): number => { const p = poly(a); if (!p) return 1; const c = [...p.values()].filter((v) => Math.abs(v) > 1e-9); return c.every(Number.isInteger) ? c.reduce((g, v) => gcd(g, v), 0) : 1; };
const sharedVar = (a: Ast): boolean => { const p = poly(a); if (!p || a.t !== "add") return false; const ks = [...p].filter(([, v]) => v).map(([k]) => k); return !!ks.length && [...ks[0]].some((c) => ks.every((k) => k.includes(c))); };
const squarefree = (n: number) => { if (n > 1e10) return false; for (let i = 2; i * i <= n; i++) if (n % (i * i) === 0) return false; return true; };

const isPrime = (n: number) => { if (!Number.isInteger(n) || n < 2 || n > 1e10) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };

const hasNegExp = (b: Ast): boolean => b.t === "neg" || (b.t === "num" && b.v < 0) || (b.t === "div" && (b.a.t === "neg" || (b.a.t === "num" && b.a.v < 0)));
const countVars = (a: Ast): number => (a.t === "var" && a.n !== "pi" && a.n !== "e" ? 1 : 0) + kids(a).reduce((s, k) => s + countVars(k), 0);

/** null: fine. "wrong": right value, but the form is what was being tested. Otherwise the code of a nudge; not an attempt. */
export function checkForm(form: string | undefined, inp: Ast, ans: Ast): string | null {
  const lit = isLit(ans);
  switch (form) {
    case "any": return null;
    case "decimal": return isLit(inp) && !some(inp, (a) => a.t === "div") ? null : "decimal";
    case "fraction": return isLit(inp) && !some(inp, (a) => a.t === "mixed" || (a.t === "num" && !!a.dec)) ? null : "fraction";
    case "lowest": {
      if (!isLit(inp) || some(inp, (a) => a.t === "num" && !!a.dec)) return "fraction";
      const d = inp.t === "neg" ? inp.a : inp;
      if (d.t !== "div") return null;
      const den = evaluate(d.b, {});
      return Math.abs(den) === 1 || gcd(evaluate(d.a, {}), den) !== 1 ? "wrong" : null;
    }
    case "signed": {
      if (!isLit(inp)) return "finish";
      const hasNeg = (a: Ast) => some(a, x => x.t === "neg");
      if (evaluate(ans, {}) >= 0) return hasNeg(inp) ? "wrong" : null;
      if (inp.t === "neg") return hasNeg(inp.a) ? "wrong" : null;
      if (inp.t === "div" && !hasNeg(inp.b) && hasNeg(inp.a)) return "frontsign";
      return "wrong";
    }
    case "expanded":
      return some(inp, (a) => (a.t === "mul" && a.s.some((s) => s.t === "add")) || (a.t === "pow" && a.a.t === "add") || (a.t === "neg" && a.a.t === "add")) || size(inp) > 1.5 * size(ans) + 4 ? "finish" : null;
    case "collected":
      if (some(inp, (a) => (a.t === "mul" && a.s.some((s) => s.t === "add")) || (a.t === "pow" && a.a.t === "add") || (a.t === "neg" && a.a.t === "add"))) return "finish";
      return (ans.t !== "add" ? inp.t === "add" : inp.t === "add" && inp.s.length > ans.s.length) ? "finish" : null;
    case "nofrac":
      return some(inp, (a) => (a.t === "div" && vars(a.b).size > 0) || (a.t === "pow" && a.a.t === "div")) ? "finish" : null;
    case "nonegpow":
      return some(inp, (a) => a.t === "pow" && vars(a.a).size > 0 && hasNegExp(a.b)) ? "finish" : null;
    case "negpow":
      return some(inp, (a) => a.t === "pow" && vars(a.a).size > 0 && hasNegExp(a.b)) && !some(inp, (a) => a.t === "div" && vars(a.b).size > 0) ? null : "finish";
    case "singlepow":
      return countVars(inp) > countVars(ans) || some(inp, (a) => a.t === "root" || (a.t === "div" && vars(a.b).size > 0) || (a.t === "pow" && (a.b.t === "add" || a.b.t === "mul" || a.a.t === "pow"))) ? "finish" : null;
    case "factored": {
      if (inp.t === "add" || (inp.t === "neg" && inp.a.t === "add")) return "factor";
      const f = factors(inp);
      return f.length < factors(ans).length || f.some((x) => content(x) > 1 || sharedVar(x)) ? "wrong" : null;
    }
    case "single":
      return some(inp, (a) => a.t === "add" && a.s.some((s) => some(s, (b) => b.t === "div"))) || some(inp, (a) => a.t === "div" && (some(a.a, (b) => b.t === "div") || some(a.b, (b) => b.t === "div"))) ? "single" : size(inp) > 2 * size(ans) + 4 ? "finish" : null;
    case "primes": { // a product of prime numbers, powers allowed
      const all = (a: Ast): boolean => a.t === "mul" ? a.s.every(all) : a.t === "pow" ? a.b.t === "num" && Number.isInteger(a.b.v) && a.b.v > 0 && all(a.a) : a.t === "num" && isPrime(a.v);
      return all(inp) ? null : "primes";
    }
    case "surd":
      return inp.t === "add" || some(inp, (a) => a.t === "root" && !vars(a.a).size && (a.a.t !== "num" || !Number.isInteger(a.a.v) || !squarefree(a.a.v))) ? "finish" : null;
    case "ratden":
      return some(inp, (a) => a.t === "div" && some(a.b, (b) => b.t === "root")) ? "ratden" : null;
  }
  if (lit) return isLit(inp) ? null : "finish";
  return size(inp) > 1.3 * size(ans) + 3 ? "finish" : null;
}

export interface InputVariant { p: string; a: string[]; l?: string[]; un?: 1; form?: string; pos?: 1; f?: string;
  /** Known mistakes: value, the skill it reveals ("" if none), response, skills demonstrated. */
  bad?: [string, string, string?, string[]?][]; }
export type Verdict = { kind: "nudge"; code: string; field: number } | { kind: "right" } | { kind: "wrong"; tag: string; msg?: string; reason?: "lowest" | "signed"; passed?: string[] };

function prompts(p: string): string[] {
  const out: string[] = [];
  for (const m of p.matchAll(/\$([^$]+)\$/g)) { try { out.push(JSON.stringify(parse(m[1]))); } catch { /* not an expression */ } }
  return out;
}

/** A repeated label is fine, an unevaluated operator is not. */
export const strip = (s: string) => s.replace(/^\s*(?:[a-zA-Z](?:_\{?\d\}?)?'*(?:\(x\))?|dy\/dx|\\(?:d)?frac\{dy\}\{dx\})\s*=\s*/, "");

export function knownMistake(v: InputVariant, inp: Ast[]) {
  for (const [w, tag, msg, passed] of v.bad ?? []) {
    try {
      const mistake = parse(w);
      if (inp.some(b => equal(mistake, b, !!v.pos))) return { tag, ...(msg ? { msg } : {}), ...(passed ? { passed } : {}) };
    } catch { /* a response we can't read is not evidence */ }
  }
}

export function check(v: InputVariant, typed: string[]): Verdict {
  let ans: Ast[];
  try { ans = v.a.map(parse); } catch { return { kind: "nudge", code: "unsure", field: 0 }; }
  const inp: Ast[] = [];
  const echo = prompts(v.p);
  const nudge = (code: string, field: number): Verdict => ({ kind: "nudge", code, field });
  // An initial-value problem can have integral working but a fixed constant.
  const anti = (a: Ast) => vars(a).has("C");
  for (let i = 0; i < ans.length; i++) {
    const s = strip(typed[i] ?? "");
    if (ambiguity(s)) return nudge("ask", i);
    try { inp.push(parse(s)); } catch (e) { return nudge(e instanceof ParseError ? e.code : "syntax", i); }
    if (unfinished(inp[i])) return nudge("finish", i);
    if (inp[i].t === "rel") return nudge("unsure", i);
    if ([...vars(inp[i])].some(n => !isKnown(n, v) && !(anti(ans[i]) && ["C", "K", "c"].includes(n)))) return nudge("letter", i);
  }
  const remaining = [...ans];
  for (const [i, a] of inp.entries()) {
    const pool = v.un ? remaining : [ans[i]];
    const matches = pool.map(b => compare(b, a, !!v.pos, anti(b)));
    const at = matches.indexOf("same");
    if (at < 0) {
      const bad = knownMistake(v, inp);
      if (!bad && matches.includes("unsure")) return nudge("unsure", i);
      return { kind: "wrong", tag: "", ...bad };
    }
    const target = v.un ? remaining.splice(at, 1)[0] : ans[i];
    if (anti(target)) {
      if (![...vars(a)].some(n => ["C", "K", "c"].includes(n))) {
        const bad = knownMistake(v,[a]);
        return bad ? {kind:"wrong", ...bad} : nudge("constant", i);
      }
      continue;
    }
    if (v.form !== "any" && a.t !== "num" && echo.includes(JSON.stringify(a)) && JSON.stringify(target) !== JSON.stringify(a)) return nudge("finish", i);
    const f = checkForm(v.form, a, target);
    if (f === "wrong") {
      if (v.form === "lowest") return { kind: "wrong", tag: "a_fr_simp", reason: "lowest" };
      if (v.form === "signed") return { kind: "wrong", tag: "a_fr_sign", reason: "signed" };
      return { kind: "wrong", tag: "" };
    }
    if (f) return nudge(f, i);
  }
  return { kind: "right" };
}
function isKnown(n: string, v: InputVariant): boolean {
  const s = v.p + v.a.join(" ") + (v.l ?? []).join(" ");
  if (n === "th") return s.includes("theta");
  return new RegExp(`(^|[^a-zA-Z\\\\])${n}|[^\\\\a-zA-Z][a-zA-Z]*${n}`).test(s.replace(/\\[a-zA-Z]+/g, " "));
}
