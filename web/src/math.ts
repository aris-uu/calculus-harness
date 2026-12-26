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
  | { t: "mixed"; w: number; a: Ast };

export class ParseError extends Error {
  code: string;
  constructor(code: string) { super(code); this.code = code; }
}

const FN: Record<string, string> = {
  sin: "sin", cos: "cos", tan: "tan", tg: "tan", sec: "sec", csc: "csc", cosec: "csc", cot: "cot", ctg: "cot",
  arcsin: "asin", arccos: "acos", arctan: "atan", arctg: "atan", ln: "ln", exp: "exp",
};
const INV: Record<string, string> = { sin: "asin", cos: "acos", tan: "atan" };
const SKIP = new Set(["left", "right", "displaystyle", "mleft", "mright", "big", "Big", "bigl", "bigr", "limits", "quad", ",", ";", ":", "!", " ", "mathrm", "text"]);

type Tok = { k: "num" | "id" | "cmd" | "sym"; v: string };

function lex(s: string): Tok[] {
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
    for (const n of ["arcsin", "arccos", "arctan", "cosec", "sin", "cos", "tan", "sec", "csc", "cot", "exp", "tg", "ln"]) {
      if (out.slice(j, j + n.length).every((t) => t.k === "id") && out.slice(j, j + n.length).map((t) => t.v).join("") === n) {
        out.splice(j, n.length, { k: "cmd", v: n });
        break;
      }
    }
  }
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
    if (t.v === "|") return bars === 0;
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
  function power(): Ast {
    let a = primary();
    for (;;) {
      if (peek("!")) { p++; a = { t: "fact", a }; }
      else if (peek("^")) {
        p++;
        if (peek("{") && T[p + 1]?.v === "circ") { p += 2; eat("}"); a = { t: "mul", s: [a, { t: "div", a: { t: "var", n: "pi" }, b: { t: "num", v: 180 } }] }; }
        else if (T[p]?.v === "circ") { p++; a = { t: "mul", s: [a, { t: "div", a: { t: "var", n: "pi" }, b: { t: "num", v: 180 } }] }; }
        else a = { t: "pow", a, b: group() };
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
    if (t.k === "id") return { t: "var", n: t.v };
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
        e = group();
        if (e.t === "neg" && e.a.t === "num" && e.a.v === 1 && INV[n]) { n = INV[n]; e = null; }
      }
      const f: Ast = { t: "fn", n, a: arg() };
      return e ? { t: "pow", a: f, b: e } : f;
    }
    throw new ParseError("syntax");
  }

  if (!T.length) throw new ParseError("empty");
  const a = expr();
  if (p < T.length) throw new ParseError(peek(")") || peek("|") ? "bracket" : "syntax");
  return a;
}

const near = (x: number) => (Math.abs(x) < 1e-13 ? 0 : x);

export function evaluate(a: Ast, env: Record<string, number>): number {
  const E = (b: Ast) => evaluate(b, env);
  switch (a.t) {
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
    case "fact": { const n = E(a.a); let r = 1; if (!Number.isInteger(n) || n < 0) return NaN; for (let i = 2; i <= n; i++) r *= i; return r; }
    case "log": return Math.log(E(a.a)) / Math.log(E(a.b));
    case "fn": {
      const x = E(a.a);
      switch (a.n) {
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

const kids = (a: Ast): Ast[] => {
  switch (a.t) {
    case "num": case "var": return [];
    case "add": case "mul": return a.s;
    case "div": case "pow": return [a.a, a.b];
    case "root": return a.n.t === "num" && a.n.v === 2 ? [a.a] : [a.a, a.n];
    case "log": return [a.b, a.a];
    default: return [a.a];
  }
};
export const size = (a: Ast): number => 1 + kids(a).reduce((s, k) => s + size(k), 0);
const some = (a: Ast, f: (b: Ast) => boolean): boolean => f(a) || kids(a).some((k) => some(k, f));
export function vars(a: Ast, out = new Set<string>()): Set<string> {
  if (a.t === "var" && a.n !== "pi" && a.n !== "e") out.add(a.n);
  kids(a).forEach((k) => vars(k, out));
  return out;
}

const SAMPLES = [0.37, 1.63, 2.71, -0.58, -1.29, -2.43, 0.83, 3.19, -0.21, 5.47, 7.13, -4.61, 0.11, 12.7, -0.93, 23.9];
export function equal(a: Ast, b: Ast, pos = false): boolean {
  const vs = [...new Set([...vars(a), ...vars(b)])];
  const close = (x: number, y: number) => Math.abs(x - y) <= 1e-8 * Math.max(1, Math.abs(x), Math.abs(y));
  if (!vs.length) { const x = evaluate(a, {}), y = evaluate(b, {}); return isFinite(x) && isFinite(y) && close(x, y); }
  let both = 0;
  for (let i = 0; i < SAMPLES.length * 2; i++) {
    const env: Record<string, number> = {};
    vs.forEach((v, j) => { let x = SAMPLES[(i * (j + 1) + j * 5) % SAMPLES.length] + (i >= SAMPLES.length ? 0.077 : 0); if (pos) x = Math.abs(x); env[v] = x; });
    const x = evaluate(a, env), y = evaluate(b, env);
    if (!isFinite(x) || !isFinite(y)) continue;
    if (Math.abs(x) > 1e12) continue;
    if (!close(x, y)) return false;
    both++;
  }
  return both >= 5;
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
  if (a.t === "pow" && a.b.t === "num" && Number.isInteger(a.b.v)) { const f = factors(a.a); return Array.from({ length: a.b.v }, () => f).flat(); }
  return vars(a).size ? [a] : [];
}
const content = (a: Ast): number => { const p = poly(a); if (!p) return 1; const c = [...p.values()].filter((v) => Math.abs(v) > 1e-9); return c.every(Number.isInteger) ? c.reduce((g, v) => gcd(g, v), 0) : 1; };
const sharedVar = (a: Ast): boolean => { const p = poly(a); if (!p || a.t !== "add") return false; const ks = [...p].filter(([, v]) => v).map(([k]) => k); return !!ks.length && [...ks[0]].some((c) => ks.every((k) => k.includes(c))); };
const squarefree = (n: number) => { for (let i = 2; i * i <= n; i++) if (n % (i * i) === 0) return false; return true; };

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
      return d.t === "div" && gcd(evaluate(d.a, {}), evaluate(d.b, {})) !== 1 ? "wrong" : null;
    }
    case "expanded":
      return some(inp, (a) => (a.t === "mul" && a.s.some((s) => s.t === "add")) || (a.t === "pow" && a.a.t === "add") || (a.t === "neg" && a.a.t === "add")) || size(inp) > 1.5 * size(ans) + 4 ? "finish" : null;
    case "factored": {
      if (inp.t === "add" || (inp.t === "neg" && inp.a.t === "add")) return "factor";
      const f = factors(inp);
      return f.length < factors(ans).length || f.some((x) => content(x) > 1 || sharedVar(x)) ? "wrong" : null;
    }
    case "single":
      return some(inp, (a) => a.t === "add" && a.s.some((s) => some(s, (b) => b.t === "div"))) || some(inp, (a) => a.t === "div" && (some(a.a, (b) => b.t === "div") || some(a.b, (b) => b.t === "div"))) ? "single" : size(inp) > 2 * size(ans) + 4 ? "finish" : null;
    case "surd":
      return inp.t === "add" || some(inp, (a) => a.t === "root" && a.a.t === "num" && !squarefree(a.a.v)) ? "finish" : null;
    case "ratden":
      return some(inp, (a) => a.t === "div" && some(a.b, (b) => b.t === "root")) ? "ratden" : null;
  }
  if (lit) return isLit(inp) ? null : "finish";
  return size(inp) > 1.3 * size(ans) + 3 ? "finish" : null;
}

export interface InputVariant { p: string; a: string[]; l?: string[]; un?: 1; form?: string; pos?: 1; f?: string;
  /** Known mistakes: value, the skill it reveals ("" if none), response. */
  bad?: [string, string, string?][]; }
export type Verdict = { kind: "nudge"; code: string; field: number } | { kind: "right" } | { kind: "wrong"; tag: string };

function prompts(p: string): string[] {
  const out: string[] = [];
  for (const m of p.matchAll(/\$([^$]+)\$/g)) { try { out.push(JSON.stringify(parse(m[1]))); } catch { /* not an expression */ } }
  return out;
}

/** Drops a leading "x =" that repeats the label. */
const strip = (s: string) => s.replace(/^\s*[a-zA-Z](_\{?\d\}?)?\s*=\s*/, "");

export function check(v: InputVariant, typed: string[]): Verdict {
  const inp: Ast[] = [];
  const echo = prompts(v.p);
  for (let i = 0; i < v.a.length; i++) {
    try { inp.push(parse(strip(typed[i] ?? ""))); } catch (e) { return { kind: "nudge", code: e instanceof ParseError ? e.code : "syntax", field: i }; }
    const vs = vars(inp[i]);
    if ([...vs].some((n) => !isKnown(n, v))) return { kind: "nudge", code: "letter", field: i };
  }
  const ans = v.a.map(parse);
  const pos = !!v.pos;
  const right = v.un
    ? ans.every((a) => inp.some((b) => equal(a, b, pos))) && inp.every((b) => ans.some((a) => equal(a, b, pos)))
    : ans.every((a, i) => equal(a, inp[i], pos));
  if (right) {
    for (let i = 0; i < inp.length; i++) {
      const target = v.un ? ans.find((a) => equal(a, inp[i], pos))! : ans[i];
      if (v.form !== "any" && inp[i].t !== "num" && echo.includes(JSON.stringify(inp[i])) && JSON.stringify(target) !== JSON.stringify(inp[i])) return { kind: "nudge", code: "finish", field: i };
      const f = checkForm(v.form, inp[i], target);
      if (f === "wrong") return { kind: "wrong", tag: "" };
      if (f) return { kind: "nudge", code: f, field: i };
    }
    return { kind: "right" };
  }
  for (const [w, tag] of v.bad ?? []) if (inp.some((b) => equal(parse(w), b, pos))) return { kind: "wrong", tag };
  return { kind: "wrong", tag: "" };
}
function isKnown(n: string, v: InputVariant): boolean {
  const s = v.p + v.a.join(" ") + (v.l ?? []).join(" ");
  if (n === "th") return s.includes("theta");
  return new RegExp(`(^|[^a-zA-Z\\\\])${n}|[^\\\\a-zA-Z][a-zA-Z]*${n}`).test(s.replace(/\\[a-zA-Z]+/g, " "));
}
