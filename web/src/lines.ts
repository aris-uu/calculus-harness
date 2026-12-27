// Numeric checks on working. Never turn an unsupported expression into a failed attempt.
import { ambiguity, check, close, compare, evaluate, knownMistake, parse, ParseError, samples, some, unfinished, vars, type Ast, type Comparison } from "./math.ts";
import { L } from "./i18n.ts";
import type { InputVariant, Work } from "./data.ts";
import type { Line } from "./learn/types.ts";
export type { Line };

export type LineVerdict =
  | { kind: "ok" } | { kind: "done" }
  | { kind: "nudge"; code: string }
  | { kind: "ask"; text: string; options: [string, string][] }
  | { kind: "side"; text: string }
  | { kind: "wrong"; tag?: string; msg?: string; step?: number }
  | { kind: "unsure" };

type Env = Record<string, number>;
type Rule<K extends keyof Work> = NonNullable<Work[K]>;
const ok = {kind: "ok"} as const, done = {kind: "done"} as const, unsure = {kind: "unsure"} as const;
const side = (text: string): LineVerdict => ({kind: "side", text});
const nudge = (code: string): LineVerdict => code === "unsure" ? unsure : {kind: "nudge", code};
const value = (s: string) => evaluate(parse(s), {});
const clean = (s: string) => s.replace(/\$|\\(?:left|right)|\s/g, "").replace(/=$/, "")
  .replace(/\\d?frac\{d([yu])\}\{dx\}|d([yu])\/dx/g, "$1$2'").replace(/\\prime|′/g, "'").replace(/″/g, "''");
const equalSign = /(?<![<>!])=/;
const split = ({l, x}: Line) => {
  const parts = x.split(equalSign);
  return parts.length === 2 ? {l: clean(parts[0]), x: parts[1]} : {l: clean(l), x};
};

function mistake(v: InputVariant, l: string, a: Ast): LineVerdict {
  const bad = knownMistake(v, [a]);
  if (!bad) return unsure;
  const steps = v.st ?? [];
  let step = bad?.tag ? steps.findIndex(s => s.k === bad.tag) : -1;
  if (step < 0 && l) step = steps.findIndex(s => clean(s.l ?? "") === l);
  if (step < 0) step = steps.findLastIndex(s => !!s.a);
  return {kind: "wrong", ...bad, ...(step < 0 ? {} : {step})};
}

// Isolate polynomial roots using the extrema to split the line into monotone
// intervals. This also finds even roots and roots well outside a plotting grid.
type Polynomial = number[]; // constant first
function polynomial(a: Ast, variable: string): Polynomial | null {
  const mul = (p: Polynomial, q: Polynomial) => {
    const r = Array(p.length + q.length - 1).fill(0);
    p.forEach((x, i) => q.forEach((y, j) => r[i+j] += x*y));
    return r;
  };
  const get = (a: Ast) => polynomial(a, variable);
  if (!vars(a).size) return [evaluate(a,{})];
  if (a.t === "var" && a.n === variable) return [0,1];
  if (a.t === "neg") return get(a.a)?.map(n => -n) ?? null;
  if (a.t === "div" && !vars(a.b).size) return get(a.a)?.map(n => n / evaluate(a.b,{})) ?? null;
  if (a.t === "add" || a.t === "mul") {
    let r = [a.t === "add" ? 0 : 1];
    for (const t of a.s) {
      const p = get(t);
      if (!p) return null;
      if (a.t === "mul") r = mul(r, p);
      else p.forEach((n, i) => r[i] = (r[i] ?? 0) + n);
      if (r.length > 13) return null;
    }
    return r;
  }
  if (a.t === "pow") {
    const p = get(a.a), n = evaluate(a.b,{});
    if (!p || !Number.isInteger(n) || n < 0 || n > 12 || (p.length-1)*n > 12) return null;
    let r = [1];
    for (let i = 0; i < n; i++) r = mul(r, p);
    return r;
  }
  return null;
}

// For polynomial inequalities, test the endpoints themselves and one point
// in every open interval on which neither sign can change.
function inequality(v: InputVariant, raw: string): LineVerdict {
  const parts = (s: string) => {
    const p = s.split(/(\\(?:leq?|geq?|neq?)\b|[<>!]=|[<>≤≥≠])/);
    return p.slice(1).flatMap((op,i) => i%2 ? [] : [parse(p[i]+op+p[i+2])]);
  };
  const expected = v.a.length === 1 ? parts(v.a[0]) : [];
  const source = expected.length ? expected : [...v.p.matchAll(/\$([^$]+)\$/g)].flatMap(m => parts(m[1]));
  const input = parts(raw);
  if (!source.length || !input.length) return unsure;
  const ends = [0];
  for (const r of [...source,...input]) {
    if (r.t !== "rel") return unsure;
    const p = polynomial({t:"add",s:[r.a,{t:"neg",a:r.b}]},"x");
    if (!p || !p.every(Number.isFinite)) return unsure;
    ends.push(...realRoots(p));
  }
  ends.sort((a,b)=>a-b);
  const points = [ends[0]-1, ...ends, ends.at(-1)!+1, ...ends.slice(1).map((x,i)=>(x+ends[i])/2)];
  for (const x of points) {
    if (v.pos && x <= 0) continue;
    const holds = (rs: Ast[]) => rs.every(r => evaluate(r,{x}) === 1);
    if (holds(source) !== holds(input)) return unsure;
  }
  return expected.length ? done : ok;
}

function crossings(f: (x: number) => number, grid: number[]) {
  const roots: number[] = [];
  let lo = grid[0], y = f(lo);
  for (const x of grid) {
    const z = f(x);
    if (Math.abs(z) < 1e-9) roots.push(x);
    if (y * z < 0 && isFinite(y) && isFinite(z)) {
      let hi = x;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (f(mid)*y > 0) lo = mid;
        else hi = mid;
      }
      const root = (lo + hi) / 2;
      if (Math.abs(f(root)) < 1e-7) roots.push(root);
    }
    lo = x; y = z;
  }
  return roots;
}
function realRoots(p: Polynomial): number[] {
  while (p.length > 1 && p.at(-1) === 0) p.pop();
  if (p.length <= 1) return p[0] === 0 ? [0, .371, 2.713, 17.3] : [];
  const bound = 1 + Math.max(...p.slice(0,-1).map(n => Math.abs(n/p.at(-1)!)));
  const extrema = realRoots(p.slice(1).map((n,i) => n*(i+1))).filter(x => Math.abs(x)<bound);
  return crossings(x => p.reduceRight((s,n) => s*x+n,0), [-bound,...extrema,bound]);
}
const grid = Array.from({length: 321}, (_, i) => (i-160)/8);
function solve(v: InputVariant, [name, solutions]: Rule<"solve">, l: string, a: Ast): LineVerdict {
  const b = parse(l), diff: Ast = {t:"add", s:[b,{t:"neg",a}]};
  if ([...vars(diff)].some(n => n !== name)) return unsure;
  const expected = solutions.map(value);
  if (!expected.every(Number.isFinite)) return unsure;
  const f = (x: number) => evaluate(diff, {[name]: x});
  if (expected.some(x => !isFinite(f(x)) || Math.abs(f(x)) > 1e-7)) return unsure;
  const p = polynomial(diff, name);
  if (p && !p.every(Number.isFinite)) return unsure;
  const roots = p ? realRoots(p) : crossings(f,grid);
  if (roots.some(x => (!v.pos || x > 0) && !expected.some(y => close(x,y,1e-6))))
    return unsure;
  if (!p && !roots.length) return unsure;
  return ok;
}

const curveCache = new WeakMap<Rule<"curve">, Env[]>();
function curve(v: InputVariant, rule: Rule<"curve">, l: string, a: Ast): LineVerdict {
  let points = curveCache.get(rule);
  if (!points) {
    const [F,d1,d2] = rule.map(parse);
    points = [];
    for (const {x} of samples(["x"], !!v.pos)) {
      for (const y of crossings(y => evaluate(F,{x,y}), grid)) {
        if (v.pos && y <= 0) continue;
        const env = {x,y,"y'":evaluate(d1,{x,y}),"y''":evaluate(d2,{x,y})};
        if (Object.values(env).every(Number.isFinite)) points.push(env);
      }
      if (points.length >= 32) break;
    }
    curveCache.set(rule,points);
  }
  const rel = a.t === "rel" ? a : {t:"rel", op:"=", a:parse(l), b:a} as Ast;
  let good = 0, bad = 0;
  for (const env of points) {
    const result = evaluate(rel,env);
    if (result === 0) bad++;
    if (result === 1) good++;
  }
  return good >= 5 && !bad ? ok : unsure;
}

function derivative(f: (x: number) => number, x: number) {
  const h = 1e-5 * Math.max(1,Math.abs(x));
  const d = (t: number) => (f(x+t)-f(x-t))/(2*t);
  const small = d(h), large = d(2*h);
  return close(small,large,1e-5) ? (4*small-large)/3 : NaN;
}
function integral(v: InputVariant, [f,name,lo,hi]: Rule<"int">, l: string, a: Ast, previous: Line[]): LineVerdict {
  const source = parse(f), lower = lo ? value(lo) : undefined, upper = hi ? value(hi) : undefined;
  if (["u","dv"].includes(l) && name !== "u") return vars(a).has(name) && vars(a).size === 1 ? ok : unsure;
  const declaration = previous.map(split).findLast(line => line.l === "u");
  const sub = declaration && name !== "u" ? parse(declaration.x) : null;
  const u = (x: number) => sub ? evaluate(sub,{[name]:x}) : x;
  if (l === "v") {
    const dv = previous.map(split).findLast(line => line.l === "dv");
    if (!dv) return unsure;
    const r = integral(v,[withoutDx(dv.x),name],"",a,[]);
    return r.kind === "nudge" && r.code === "constant" ? ok : unsure;
  }
  const differential = l === "du" || l === "u'";
  if (differential && !sub) return nudge("substitution");
  const env = (x: number): Env => ({u:u(x),[name]:x, C:0, c:0, K:0, d:1});
  // dx is an ordinary product in a differential equation, a delimiter in an integral.

  // Integration by parts: differentiate the product term, then add the
  // signed remainder's integrand. A variable coefficient needs a product rule.
  if (a.t === "add" && some(a,b => b.t === "int")) {
    const rate = (b: Ast, x: number): number => {
      if (b.t === "neg") return -rate(b.a,x);
      if (b.t === "int") return b.v === name && !b.lo ? evaluate(b.a,env(x)) : NaN;
      if (!unfinished(b)) return derivative(t => evaluate(b,env(t)),x);
      if (b.t === "mul") return b.s.reduce((p,t) => p*(vars(t).size ? rate(t,x) : evaluate(t,{})),1);
      return NaN;
    };
    let valid = 0;
    for (const {x} of samples(["x"],!!v.pos)) {
      const want = evaluate(source,env(x)), got = a.s.reduce((sum,b)=>sum+rate(b,x),0);
      if (!isFinite(want) || !isFinite(got)) continue;
      if (!close(want,got,1e-5)) return unsure;
      valid++;
    }
    return valid >= 5 ? ok : unsure;
  }
  const ops: Extract<Ast,{t:"int"|"bounds"}>[] = [];
  some(a,b => { if (b.t === "int" || b.t === "bounds") ops.push(b); return false; });
  if (ops.length > 1) return unsure;
  const op = ops[0];
  const variable = op?.t === "int" ? op.v : vars(op?.a ?? a).has("u") && !differential ? "u" : name;
  if (variable !== name && (variable !== "u" || !sub)) return nudge("substitution");
  const change = variable !== name;
  let orientation = 1;
  if (op?.lo && op.hi) {
    if (lower == null || upper == null) return nudge("bounds");
    const b = evaluate(op.lo,{}), c = evaluate(op.hi,{});
    const from = change ? u(lower) : lower, to = change ? u(upper) : upper;
    if (![b,c,from,to].every(Number.isFinite)) return unsure;
    if (close(b,to) && close(c,from) && !close(from,to)) orientation = -1;
    else if (!close(b,from) || !close(c,to)) return unsure;
  }
  // Pull the integrand back to x. Outside constant factors are part of the line.
  let scale = orientation;
  if (op && a !== op) {
    if (a.t !== "mul" && a.t !== "neg" && a.t !== "div") return unsure;
    const one: Ast = {t:"num",v:1};
    if (a.t === "mul" && a.s.includes(op)) scale *= evaluate({...a,s:a.s.map(b => b === op ? one : b)},{});
    else if (a.t === "neg" && a.a === op) scale *= -1;
    else if (a.t === "div" && a.a === op) scale /= evaluate(a.b,{});
    else return unsure;
  }
  let valid = 0, invalid = 0;
  for (const [i,point] of [...samples(["x"],!!v.pos)].entries()) {
    const x = lower != null && upper != null ? lower+(upper-lower)*(i+.37)/80 : point.x;
    const want = differential ? derivative(u,x) : evaluate(source,env(x));
    const got = scale * (differential ? evaluate(a,env(x)) :
      op?.t === "int" ? evaluate(op.a,env(x))*(change ? derivative(u,x) : 1) :
      derivative(t => evaluate(op?.a ?? a,env(t)),x));
    if (!isFinite(want) || Math.abs(want)>1e8) continue;
    if (!isFinite(got)) continue;
    if (close(want,got,1e-5)) valid++; else invalid++;
  }
  if (invalid >= 3) return mistake(v,l,a);
  if (valid < 5 || invalid) return unsure;
  if (op && lower != null && !op.lo) return nudge("bounds");
  if (op || differential || change || lower != null) return ok;
  return nudge("constant");
}


/** Extrapolate only when successive estimates agree. Oscillation, cancellation
 * and slow convergence are reasons to abstain, not evidence of a wrong limit. */
function approach(a: Ast, name: string, to: number, direction: number) {
  const ys = [1e-3,1e-4,1e-5,1e-6,1e-7].map(h => evaluate(a,{[name]:isFinite(to) ? to + direction*h : Math.sign(to)/h}));
  if (!ys.every(Number.isFinite)) return NaN;
  const [p,q,r] = ys.slice(-3);
  if (close((10*q-p)/9,(10*r-q)/9,1e-6)) return (10*r-q)/9;
  if (Math.abs(r)>1e5 && r/q>5 && q/p>5) return Math.sign(r)*Infinity;
  return NaN;
}
function limit(v: InputVariant, [f,name,target,dir]: Rule<"lim">, l: string, a: Ast): LineVerdict {
  const lim = a.t === "lim" ? a : null;
  if (!lim && !vars(a).has(name)) return mistake(v,l,a);
  const body = lim?.a ?? a, variable = lim?.v ?? name;
  const to = lim ? evaluate(lim.to,{}) : value(target);
  if (Number.isNaN(to)) return unsure;
  const dropped = side(L("Masih ada variabelnya, jadi lim tetap ditulis.", "There is still a variable, so keep writing lim."));
  if (name === variable && to === value(target) && dir === lim?.side && compare(parse(f),body) === "same") return lim ? ok : dropped;
  const directions = lim?.side ? [lim.side === "+" ? 1 : -1] : [-1,1];
  const values = directions.map(d => approach(body,variable,to,d));
  if (values.some(Number.isNaN)) return unsure;
  const expected = parse(v.a[0]);
  const same = (x: number, y: number) => x === y || isFinite(x) && isFinite(y) && close(x,y,1e-6);
  const matches = expected.t === "special" && expected.n === "DNE"
    ? values.length === 2 && !same(values[0],values[1])
    : values.every(x => same(x,evaluate(expected,{})));
  if (!matches) return unsure;
  return lim ? ok : dropped;
}

const withoutDx = (x: string) => x.replace(/(?:\\,|\s)*(?:\\mathrm\{d\}|d)\s*[xt]\s*$/, "") || "1";

function checkAt(v: InputVariant, lines: Line[], i: number): LineVerdict {
  if (!lines[i]?.x.trim()) return nudge("empty");
  const row = lines[i], raw = row.x.trim();
  // Display-only steps can include prose, multiple equations or notation outside our grammar.
  const authored = v.st?.find(s => s.x.trim() === raw && (!row.l || clean(s.l ?? "") === clean(row.l)));
  if (authored && !v.a.includes(raw)) {
    if (authored.a && v.a.length === 1 && authored.a === v.a[0] &&
        (!v.l?.length || clean(authored.l ?? "") === clean(v.l[0]))) return done;
    return ok;
  }
  if (/\\(?:leq?|geq?|neq?)\b|[<>≤≥≠]|!=/.test(raw)) return inequality(v,raw);
  const chain = raw.split(equalSign);
  if (chain.length > 2) {
    if (chain.some(s => !s.trim())) return nudge("finish");
    const last = chain.pop()!;
    if (!chain.slice(1).every(s => compare(parse(last),parse(s),!!v.pos) === "same")) return unsure;
    return checkAt(v,[...lines.slice(0,i),{l:chain[0],x:last}],i);
  }
  const options = ambiguity(raw);
  if (options) return {kind:"ask",text:L("Maksudmu yang mana?", "Which did you mean?"),options};
  const {l,x} = split(lines[i]), w = v.w;
  let a: Ast;
  try {
    a = parse(l === "du" || l === "dv" ? withoutDx(x) : x);
  } catch (e) { return nudge(e instanceof ParseError ? e.code : "syntax"); }
  const matches = (s: string): Comparison => compare(parse(s),a,!!v.pos);
  const label = v.l?.findIndex(t => clean(t) === l) ?? -1;
  const target = label >= 0 ? label : 0;
  const answer = check({...v, bad:undefined, a:[v.a[target]], form: w && !v.form ? "any" : v.form},[x]);
  const final = v.a.length === 1 && answer.kind === "right";
  if (final && (!l || label >= 0)) return done;

  // Author-supplied labelled values also cover intermediate quantities such
  // as u and u' which may not appear among the selectable left sides.
  const step = v.st?.some(s => s.a && clean(s.l ?? "") === l && matches(s.a) === "same");
  const vals = w?.vals ?? [];
  const chosen = vals.find(([t]) => clean(t) === l);
  // Without a label of its own, the question is answered under the label of its last step ("A = 125/6").
  const end = clean(v.st?.findLast(s => s.a)?.l ?? "");
  if (step) return final && !v.l?.length && l === end ? done : ok;
  if (chosen) {
    const result = matches(chosen[1]);
    if (result === "same") return final && !v.l?.length ? done : ok;
    if (result === "unsure") return unfinished(a) ? nudge("finish") : unsure;
    const other = vals.find(([,s]) => matches(s) === "same");
    if (other) {
      const t = "$" + clean(other[0]) + "$";
      return side(L("Hasil ini cocok untuk " + t + ". Cek ruas kirinya.", "This is the value of " + t + ". Check the left side."));
    }
    if (!w?.curve && !w?.int) return mistake(v,l,a);
  }
  if (w?.solve && l === w.solve[0] && !vars(a).size) {
    if (w.solve[1].some(s => matches(s) === "same")) return final ? done : ok;
    return mistake(v,l,a);
  }
  if (w?.solve && l) return solve(v,w.solve,l,a);
  if (w?.curve && (l || a.t === "rel")) {
    if (final && (label >= 0 || /^y'{1,2}$/.test(l)) && !unfinished(a)) return done;
    return curve(v,w.curve,l,a);
  }
  if (w?.int && (l === "u" || l === "v" || l === "dv" || l === "du" || l === "u'" || unfinished(a) || vars(a).has("u") || vars(a).has(w.int[1]) && !final)) {
    if (some(a,b => b.t === "derivative" || b.t === "lim")) return nudge("finish");
    return integral(v,w.int,l,a,lines.slice(0,i));
  }
  if (raw.includes("=") && !chosen && label < 0) {
    if (compare(parse(l),a,!!v.pos) !== "same") return unsure;
    return answer.kind === "right" && v.a.length === 1 ? done : ok;
  }
  if (!l && (vals.some(([,s]) => matches(s) === "same") || v.st?.some(s => s.a && matches(s.a) === "same"))) return ok;
  if (unfinished(a) && a.t !== "lim") return nudge("finish");
  if (w?.lim) return limit(v,w.lim,l,a);
  if (l && vals.length && !chosen && label < 0) return unsure;
  if (v.a.length > 1 && v.a.some(s => matches(s) === "same")) return ok;
  if (answer.kind === "nudge") return nudge(answer.code);
  return mistake(v,l,a);
}

export function checkLine(v: InputVariant, lines: Line[], i: number): LineVerdict {
  try { return checkAt(v, lines, i); } catch { return unsure; }
}

/** Submission skips a trailing blank created by Enter. */
export function finalLine(v: InputVariant, lines: Line[], i = lines.findLastIndex(t => !!t.x.trim())): LineVerdict {
  if (i < 0) return nudge("empty");
  if (v.a.length === 1) {
    const verdict = checkLine(v,lines,i);
    if (verdict.kind === "nudge" && verdict.code === "constant") {
      const {l,x} = split(lines[i]);
      const r = mistake(v,l,parse(x));
      if (r.kind === "wrong") return r;
    }
    return verdict.kind === "ok" ? nudge("finish") : verdict;
  }
  const filled = lines.slice(0,i+1).filter(t => t.x.trim()).map(split);
  const typed = v.l && !v.un ? v.l.map(l => filled.findLast(t => t.l === clean(l))?.x ?? "") : filled.slice(-v.a.length).map(t => t.x);
  const r = check(v,typed);
  return r.kind === "right" ? done : r.kind === "nudge" ? nudge(r.code) : r.tag || r.msg ? {kind:"wrong",tag:r.tag,msg:r.msg} : unsure;
}

