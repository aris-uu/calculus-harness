// Keep the bar and its two rows independent so each number can travel with its meaning.
import { L } from "../i18n.ts";
import { close, frac, hop, mark, num, op, open, step, type Step, type Tok } from "./tokens.ts";
import type { Make } from "./tricks.ts";

const X = "\\times", D = "\\div";
const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : Math.abs(a);
const pair = (id: string, a: number, b: number) => frac(id, [num(id + "n", a, "a")], [num(id + "d", b, "b")]);
const top = (f: Tok) => f.num![0], bottom = (f: Tok) => f.den![0];
const value = (t: Tok) => Number(t.tex);
const minus = () => op("minus", "-");
const focus = (t: Tok) => [mark("focus", t.id)];
const times = (id: string, a: Tok, b: Tok) => [a, op(id, X), b];
const flip = (f: Tok) => frac(f.id, [hop(bottom(f), 1)], [hop(top(f))]);

/** Multiply or divide both rows. Keep the intermediate operation visible. */
function scale(f: Tok, k: number, divide = false) {
  const row = (t: Tok) => [t, op(t.id + "op", divide ? D : X), num(t.id + "k", k, "b")];
  const result = (t: Tok) => num(t.id + "r", divide ? value(t) / k : value(t) * k, t.role, t.id, t.id + "k");
  return [frac(f.id, row(top(f)), row(bottom(f))), frac(f.id, [result(top(f))], [result(bottom(f))])];
}

/** Start with a computed numerator and a positive denominator. */
function finish(f: Tok, say: string): Step[] {
  const a = value(top(f)), b = value(bottom(f)), k = gcd(a, b), sign = a < 0 ? [minus()] : [];
  const steps = [step(say, focus(f), f)];
  if (a < 0) {
    f = frac(f.id, [num("abs", -a, "a", top(f).id)], [bottom(f)]);
    steps.push(step(L("Tulis tanda minus di depan pecahan.", "Put the minus sign in front of the fraction."), focus(f), ...sign, f));
  }
  if (a % b === 0) {
    steps.push(step(L("Bagi pembilang dengan penyebut.", "Divide the numerator by the denominator."), [mark("focus", "whole")],
      ...sign, num("whole", Math.abs(a) / b, "a", top(f).id, bottom(f).id)));
  } else if (k > 1) {
    const [work, reduced] = scale(f, k, true);
    steps.push(step(L(`Bagi pembilang dan penyebut dengan $${k}$.`, `Divide both by $${k}$.`), focus(work), ...sign, work),
      step(L("Pecahan ini sudah paling sederhana.", "This fraction is in lowest terms."), focus(reduced), ...sign, reduced));
  }
  return steps;
}

function product(left: Tok, right: Tok): Step[] {
  const a = top(left), b = bottom(left), c = top(right), d = bottom(right);
  const f = frac("prod", times("x", a, c), times("y", b, d), left.id, right.id);
  const mul = (id: string, u: Tok, v: Tok) => num(id, value(u) * value(v), u.role, u.id, v.id);
  return [
    step(L("Kalikan pembilang dengan pembilang, penyebut dengan penyebut.", "Multiply the numerators together and the denominators together."),
      [mark("up", a.id, c.id), mark("down", b.id, d.id)], f),
    ...finish(frac("prod", [mul("p", a, c)], [mul("q", b, d)]), L("Hitung kedua hasil kali.", "Work out both products.")),
  ];
}

function divide(left: Tok, right: Tok): Step[] {
  const flipped = flip(right);
  return [
    step(L("Ganti pembagian dengan perkalian. Balik pecahan kedua.", "Change division to multiplication and flip the second fraction."),
      focus(right), left, op("mul", X), flipped),
    ...product(left, frac(right.id, [bottom(right)], [top(right)])),
  ];
}

/** The two denominators are already equal. */
function combine(left: Tok, sign: string, right: Tok, negative = false): Step[] {
  const a = top(left), c = top(right), b = bottom(left), d = bottom(right);
  const total = (negative ? -1 : 1) * value(a) + (sign === "+" ? 1 : -1) * value(c);
  const den = num("den", b.tex, "b", b.id, d.id);
  const row = [...(negative ? [minus()] : []), a, op("sign", sign), c];
  return [
    step(sign === "+" ? L("Jumlahkan pembilangnya. Penyebut tetap.", "Add the numerators. Keep the denominator.")
      : L("Kurangi pembilang pertama dengan pembilang kedua. Penyebut tetap.", "Subtract the second numerator from the first. Keep the denominator."),
      [mark("focus", row[0].id, c.id)], frac("sum", row, [den], left.id, right.id)),
    ...finish(frac("sum", [num("total", total, "a", a.id, c.id)], [den]), L(`Pembilangnya $${total}$.`, `The numerator is $${total}$.`)),
  ];
}

function add([a, b, c, d]: number[], sign: string, negative = false, doubleMinus = false): Step[] {
  const common = b / gcd(b, d) * d;
  const fs = [pair("l", a, b), pair("r", c, d)], steps: Step[] = [];
  const prefix = negative ? [minus()] : [];
  if (doubleMinus) steps.push(step(L("Perhatikan dua tanda minus ini.", "Look at these two minus signs."), [mark("focus", "sub", "neg")],
    ...prefix, fs[0], op("sub", "-"), open("open"), op("neg", "-"), fs[1], close("close")));
  const show = (say: string, i?: number) => steps.push(step(say, i === undefined ? fs.map(f => mark(f.id, bottom(f).id)) : focus(fs[i]),
    ...prefix, fs[0], op("sign", sign), fs[1]));
  show(doubleMinus ? L("Mengurangi bilangan negatif sama dengan menambah lawannya.", "Subtracting a negative means adding its opposite.")
    : b === d ? L("Penyebutnya sudah sama.", "The denominators already match.")
    : L(`KPK dari $${b}$ dan $${d}$ adalah $${common}$.`, `The least common multiple of $${b}$ and $${d}$ is $${common}$.`));
  for (const i of [0, 1]) {
    const k = common / value(bottom(fs[i]));
    if (k === 1) continue;
    const [work, scaled] = scale(fs[i], k);
    fs[i] = work;
    show(L(`Kalikan pembilang dan penyebut dengan $${k}$.`, `Multiply both by $${k}$.`), i);
    fs[i] = scaled;
    show(L(`Penyebutnya sekarang $${common}$.`, `The denominator is now $${common}$.`), i);
  }
  return [...steps, ...combine(fs[0], sign, fs[1], negative)];
}

function addInt(ns: number[], first: boolean, sign: string, mixed = false): Step[] {
  const [n, a, b] = first ? ns : [ns[2], ns[0], ns[1]], w = num("w", n), f = pair("f", a, b);
  const row = (t: Tok) => first ? [t, op("sign", sign), f] : [f, op("sign", sign), t];
  const whole = frac("int", [num("wn", n * b, "a", "w")], [num("wd", b, "b")]);
  const steps: Step[] = [];
  if (mixed) steps.push(step(L("Pisahkan bagian bulat dan pecahannya.", "Separate the whole and fractional parts."), focus(w), w, f));
  steps.push(step(L(`Tulis $${n}$ sebagai pecahan berpenyebut $${b}$.`, `Write $${n}$ as a fraction with denominator $${b}$.`), focus(w), ...row(w)),
    step(L(`Pembilangnya $${n} ${X} ${b} = ${n * b}$.`, `The numerator is $${n} ${X} ${b} = ${n * b}$.`), focus(whole), ...row(whole)));
  return [...steps, ...combine(first ? whole : f, sign, first ? f : whole)];
}

/** The first two pairs are vertical in question 1 and diagonal in question 2. */
function cancelProduct(ns: number[], cross: boolean) {
  const factors = ns.map((n, i) => num("v" + i, n, i < 2 ? "a" : "b"));
  const expression = () => frac("f", times("x", factors[0], factors[1]), times("y", factors[2], factors[3]));
  const steps = [step(L("Cari faktor yang sama di atas dan di bawah.", "Look for common factors above and below the bar."), [], expression())];
  for (const [i, j] of cross ? [[0, 3], [1, 2]] : [[0, 2], [1, 3], [0, 3], [1, 2]]) {
    const a = factors[i], b = factors[j], k = gcd(value(a), value(b));
    if (k === 1) continue;
    const smaller = (t: Tok) => num(t.id + "r", value(t) / k, t.role, t.id);
    factors[i] = smaller(a); factors[j] = smaller(b);
    steps.push(step(L(`Bagi $${a.tex}$ dan $${b.tex}$ dengan $${k}$.`, `Divide $${a.tex}$ and $${b.tex}$ by $${k}$.`),
      [mark("up", factors[i].id), mark("down", factors[j].id)], expression()));
  }
  const mul = (a: Tok, b: Tok) => num(a.id + "p", value(a) * value(b), a.role, a.id, b.id);
  return [...steps, ...finish(frac("f", [mul(factors[0], factors[1])], [mul(factors[2], factors[3])]),
    L("Kalikan faktor yang tersisa.", "Multiply the remaining factors."))];
}

function equivalent(a: number, b: number, target: number, missingDen: boolean, integer = false) {
  const f = pair("f", a, b), known = missingDen ? a : b, divide = target < known;
  const k = divide ? known / target : target / known, [work, result] = scale(f, k, divide);
  const answer = missingDen ? bottom(result) : top(result);
  const steps: Step[] = [];
  if (integer) steps.push(step(L("Tulis bilangan bulat sebagai pecahan.", "Write the whole number as a fraction."), [], top(f)));
  steps.push(step(divide ? L(`Dari $${known}$ ke $${target}$, bagi dengan $${k}$.`, `To get from $${known}$ to $${target}$, divide by $${k}$.`)
    : L(`Dari $${known}$ ke $${target}$, kalikan dengan $${k}$.`, `To get from $${known}$ to $${target}$, multiply by $${k}$.`), focus(missingDen ? top(f) : bottom(f)), f),
    step(L("Lakukan hal yang sama pada pembilang dan penyebut.", "Do the same to the numerator and denominator."), focus(work), work),
    step(missingDen ? L(`Penyebutnya $${answer.tex}$.`, `The denominator is $${answer.tex}$.`)
      : L(`Pembilangnya $${answer.tex}$.`, `The numerator is $${answer.tex}$.`), focus(answer), result));
  return steps;
}

function multiply(ns: number[], negatives = false) {
  const [a, b, c, d] = ns.length === 3 ? [ns[0], 1, ns[1], ns[2]] : ns;
  const left = pair("l", a, b), right = pair("r", c, d), steps: Step[] = [];
  if (negatives) steps.push(step(L("Kedua pecahan bertanda negatif.", "Both fractions are negative."), [mark("l", "minus"), mark("r", "neg")],
    open("o"), minus(), left, close("c"), op("mul", X), open("o2"), op("neg", "-"), right, close("c2")));
  if (b === 1) steps.push(step(L("Tulis bilangan bulat dengan penyebut satu.", "Write the whole number with denominator one."), focus(top(left)), ...times("mul", top(left), right)));
  steps.push(step(negatives ? L("Negatif kali negatif hasilnya positif.", "A negative times a negative is positive.")
    : L("Perhatikan kedua pembilang dan kedua penyebut.", "Look at the two numerators and the two denominators."), [], ...times("mul", left, right)));
  return [...steps, ...product(left, right)];
}

function complex([a, b, c]: number[], second: boolean) {
  const f = pair("l", a, b);
  if (!second) {
    const divisor = pair("r", c, 1), n = top(divisor);
    return [
      step(L("Garis pecahan utama berarti pembagian.", "The main fraction bar means division."), focus(n), frac("outer", [f], [n])),
      step(L(`Bagi pecahan ini dengan $${c}$.`, `Divide this fraction by $${c}$.`), focus(n), f, op("div", D), n),
      step(L(`Tulis $${c}$ dengan penyebut satu.`, `Write $${c}$ over one.`), focus(divisor), f, op("div", D), divisor),
      ...divide(f, divisor),
    ];
  }
  // (1 + b/c) / (1 - b/c)
  const row = (id: string, sign: string) => [num(id + "w", 1), op(id + "s", sign), pair(id, b, c)];
  const together = (id: string, sign: string) => frac(id, [num(id + "a", c, "b", id + "w"), op(id + "s", sign), num(id + "n", b, "a")], [num(id + "d", c, "b")]);
  const result = (id: string, n: number) => frac(id, [num(id + "sum", n, "a", id + "a", id + "n")], [num(id + "d", c, "b")]);
  const left = result("l", c + b), right = result("r", c - b);
  return [
    step(L("Hitung bagian atas dan bawah secara terpisah.", "Work out the top and bottom separately."), [], frac("outer", row("l", "+"), row("r", "-"))),
    step(L(`Tulis $1$ sebagai $\\frac{${c}}{${c}}$ lalu gabungkan pembilangnya.`, `Write $1$ as $\\frac{${c}}{${c}}$ and combine the numerators.`), [],
      frac("outer", [together("l", "+")], [together("r", "-")])),
    step(L("Jumlahkan di atas. Kurangi di bawah.", "Add on top. Subtract below."), [], frac("outer", [left], [right])),
    step(L("Garis pecahan utama berarti pembagian.", "The main fraction bar means division."), focus(right), left, op("div", D), right),
    ...divide(left, right),
  ];
}


export const FRACTIONS: Record<string, Make> = {
  a_ns_frac_cancel_prod: (ns, _, id) => cancelProduct(ns, id.endsWith(".2")),
  a_ns_frac_comp: (ns, _, id) => addInt(ns, !id.endsWith(".2"), "-"),
  a_fr_equiv: ([a, b, target], _, id) => equivalent(a, b, target, id.endsWith(".2")),
  a_fr_int: ([n, target], _, id) => equivalent(n, 1, target, id.endsWith(".2"), true),
  a_fr_simp: ([a, b]) => finish(pair("f", a, b), L(`FPB dari $${a}$ dan $${b}$ adalah $${gcd(a, b)}$.`, `The greatest common factor of $${a}$ and $${b}$ is $${gcd(a, b)}$.`)),
  a_fr_cancel: ([k, a, , b], _, id) => {
    if (id.endsWith(".2")) return;
    const f = pair("f", a, b);
    return [
      step(L(`Pembilang dan penyebut punya faktor $${k}$.`, `The numerator and denominator share a factor of $${k}$.`),
        [mark("u", "k"), mark("v", "k2")], frac("f", times("x", num("k", k), top(f)), times("y", num("k2", k), bottom(f)))),
      ...finish(f, L(`Bagi keduanya dengan $${k}$.`, `Divide both by $${k}$.`)),
    ];
  },
  a_fr_mixed: (ns, _, id) => {
    if (!id.endsWith(".2")) return addInt(ns, true, "+", true);
    const [a, b] = ns, q = Math.floor(a / b), r = a % b, f = pair("f", a, b);
    const whole = num("q", q, "a", "fn"), rest = num("r", r, "b", "fn");
    return [
      step(L(`Berapa kali $${b}$ masuk ke $${a}$?`, `How many times does $${b}$ fit into $${a}$?`), focus(top(f)), f),
      step(L(`Hasil baginya $${q}$, sisanya $${r}$.`, `The quotient is $${q}$ and the remainder is $${r}$.`), [mark("q", "q"), mark("r", "r")],
        frac("f", [...times("x", whole, num("b", b)), op("plus", "+"), rest], [bottom(f)])),
      step(L("Tulis sisanya sebagai pembilang.", "Use the remainder as the numerator."), [mark("q", "q"), mark("r", "r")], whole, frac("f", [rest], [bottom(f)])),
    ];
  },
  a_fr_add1: (ns, _, id) => add(ns, id.endsWith(".2") ? "-" : "+"),
  a_fr_add: (ns, _, id) => add(ns, id.endsWith(".2") ? "-" : "+"),
  a_fr_addint: (ns, _, id) => addInt(ns, !id.endsWith(".1"), id.endsWith(".2") ? "+" : "-"),
  a_fr_mul: ns => multiply(ns),
  a_fr_recip: ([a, b], _, id) => {
    if (id.endsWith(".4")) return;
    const f = pair("f", a, b ?? 1), one = num("one", 1), div = op("div", D), steps: Step[] = [];
    if (!b) steps.push(step(L("Kebalikan suatu bilangan adalah satu dibagi bilangan itu.", "The reciprocal of a number is one divided by that number."), [], one, div, top(f)));
    steps.push(step(b ? L("Untuk mencari kebalikannya, bagi satu dengan pecahan ini.", "To find the reciprocal, divide one by this fraction.")
      : L("Tulis pembagi dengan penyebut satu.", "Write the divisor over one."), focus(f), one, div, f));
    return [...steps, ...finish(flip(f), L("Tukar posisi pembilang dan penyebut.", "Swap the numerator and denominator."))];
  },
  a_fr_div: (ns) => {
    const [a, b, c, d] = ns.length === 3 ? [ns[0], 1, ns[1], ns[2]] : ns, left = pair("l", a, b), right = pair("r", c, d);
    const steps = [step(L("Perhatikan pembaginya.", "Look at the divisor."), focus(right), b === 1 ? top(left) : left, op("div", D), right)];
    if (b === 1) steps.push(step(L("Tulis bilangan bulat dengan penyebut satu.", "Write the whole number over one."), focus(left), left, op("div", D), right));
    return [...steps, ...divide(left, right)];
  },
  a_fr_sign: ([a, b], _, id) => {
    if (id.endsWith(".1")) return;
    const f = pair("f", a, b), neg = op("neg", "-");
    if (id.endsWith(".2")) return [
      step(L("Tanda minus ada di penyebut.", "The minus sign is in the denominator."), focus(neg), frac("f", [top(f)], [neg, bottom(f)])),
      step(L("Pindahkan tanda minus ke depan pecahan.", "Move the minus sign in front of the fraction."), focus(neg), hop(neg), f),
    ];
    const outside = id.endsWith(".4");
    return [
      step(L("Ada dua tanda minus.", "There are two minus signs."), [mark("u", "minus"), mark("v", "neg")],
        ...(outside ? [minus()] : []), frac("f", [neg, top(f)], [...(outside ? [] : [minus()]), bottom(f)])),
      step(L("Kedua tanda minus saling menghapus.", "The two minus signs cancel."), focus(f), f),
    ];
  },
  a_fr_neg: (ns, _, id) => {
    if (id.endsWith(".3")) return multiply(ns, true);
    if (!id.endsWith(".2")) return add(ns, id.endsWith(".1") ? "-" : "+", true, id.endsWith(".5"));
    const [a, b, n] = ns, f = pair("f", a, b), k = n / b;
    return [
      step(L(`$${n}$ habis dibagi $${b}$.`, `$${n}$ is divisible by $${b}$.`), [mark("u", "fd"), mark("v", "n")],
        open("o"), minus(), f, close("c"), op("x", X), num("n", n)),
      step(L(`$${n} ${D} ${b} = ${k}$.`, `$${n} ${D} ${b} = ${k}$.`), [mark("focus", "k")], minus(), ...times("x", top(f), num("k", k, "b", "n", "fd"))),
      step(L("Negatif kali positif hasilnya negatif.", "A negative times a positive is negative."), [], minus(), num("result", a * k, "a", "fn", "k")),
    ];
  },
  a_fr_complex: (ns, _, id) => complex(ns, id.endsWith(".2")),
};
