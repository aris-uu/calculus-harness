// The animation of a mental-math trick, made for the numbers of any version of its question. undefined: this one has none, and is explained by its steps.
import { FRACTIONS } from "./fractions.ts";
import { L } from "../i18n.ts";
import { close, copy, hop, mark, num, op, open, pow, rel, step, type Step, type Strategy } from "./tokens.ts";

const X = "\\times", D = "\\div";
type Variant = { p: string; st?: { x: string }[] };
export type Make = (n: number[], v: Variant, qid: string) => Step[] | undefined;
const ints = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
/** The next multiple of 10 above, and how far it is. */
const up = (n: number) => 10 - n % 10;
const signed = (s: string, x: number) => (s === "+" ? x : -x);

/** 27 + 38 + 13: what fits together comes next to each other. */
const pair = (sign: string): Make => (n) => {
  const val = (a: number, b: number) => (sign === "+" ? a + b : a * b), t = `${sign}`;
  if (n.length === 3) {
    const [a, b, c] = n, r = val(a, c);
    return [
      step(L(`$${a}$ dan $${c}$ cocok: $${a} ${t} ${c} = ${r}$.`, `$${a}$ and $${c}$ fit together: $${a} ${t} ${c} = ${r}$.`), [mark("u", "a"), mark("v", "c")], num("a", a, "a"), op("s1", sign), num("b", b), op("s2", sign), num("c", c, "b")),
      step(L(`Urutannya boleh diubah, jadi dekatkan keduanya.`, `The order doesn't matter, so bring them together.`), [mark("u", "a"), mark("v", "c")], num("a", a, "a"), op("s1", sign), hop(num("c", c, "b")), op("s2", sign), num("b", b)),
      step(`$${a} ${t} ${c} = ${r}$.`, [mark("u", "r", "r", "u", "v")], num("r", r, "a", "a", "c"), op("s2", sign), num("b", b)),
      step(`$${r} ${t} ${b} = ${val(r, b)}$.`, [mark("u", "z")], num("z", val(r, b), "a", "r", "b")),
    ];
  }
  if (n.length !== 4) return;
  const [a, b, c, d] = n, r = val(a, c), q = val(b, d);
  return [
    step(L(`$${a}$ dan $${c}$ cocok: $${a} ${t} ${c} = ${r}$.`, `$${a}$ and $${c}$ fit together: $${a} ${t} ${c} = ${r}$.`), [mark("u", "a"), mark("v", "c")], num("a", a, "a"), op("s1", sign), num("b", b), op("s2", sign), num("c", c, "a"), op("s3", sign), num("d", d)),
    step(L(`Urutannya boleh diubah, jadi dekatkan keduanya.`, `The order doesn't matter, so bring them together.`), [mark("u", "a"), mark("v", "c")], num("a", a, "a"), op("s1", sign), hop(num("c", c, "a")), op("s2", sign), num("b", b), op("s3", sign), num("d", d)),
    step(L(`$${a} ${t} ${c} = ${r}$ dan $${b} ${t} ${d} = ${q}$.`, `$${a} ${t} ${c} = ${r}$ and $${b} ${t} ${d} = ${q}$.`), [mark("u", "r", "r", "u", "v"), mark("w", "q")], num("r", r, "a", "a", "c"), op("s2", sign), num("q", q, "b", "b", "d")),
    step(`$${r} ${t} ${q} = ${val(r, q)}$.`, [mark("u", "z", "z", "u", "w")], num("z", val(r, q), "a", "r", "q")),
  ];
};
/** Splitting one number and regrouping: 49 + 36 and 15 × 14 are the same move. */
const regroup = (sign: string, x: number, y: number, moved: number, rest: number, first: string): Step[] => {
  const r = sign === "+" ? x + moved : x * moved, z = sign === "+" ? x + y : x * y;
  return [
    step(first, [mark("g", "y")], num("x", x, "a"), op("s1", sign), num("y", y)),
    step(sign === "+" ? L(`Ambil $${moved}$ dari $${y}$.`, `Take that $${moved}$ from $${y}$.`) : L(`Tulis $${y}$ sebagai $${moved} ${X} ${rest}$.`, `Write $${y}$ as $${moved} ${X} ${rest}$.`), [mark("g", "l", "e")], num("x", x, "a"), op("s1", sign), open("l"), num("m", moved, "b", "y"), op("s2", sign), num("r", rest, "plain", "y"), close("e")),
    step(L(`Pindahkan kurungnya: $${x} ${sign} ${moved}$ dulu.`, `Move the parentheses: $${x} ${sign} ${moved}$ first.`), [mark("g", "l", "e")], open("l", -1), num("x", x, "a"), op("s1", sign), num("m", moved, "b"), close("e", -1), op("s2", sign), num("r", rest)),
    step(`$${x} ${sign} ${moved} = ${r}$.`, [mark("g", "t")], num("t", r, "a", "x", "m"), op("s2", sign), num("r", rest)),
    step(`$${r} ${sign} ${rest} = ${z}$.`, [mark("g", "z")], num("z", z, "a", "t", "r")),
  ];
};
/** 9 × 47 = 10 × 47 − 47, and 12 × 47 = 10 × 47 + 2 × 47. */
const groups = (k: number, round: number, y: number): Step[] => {
  const d = Math.abs(round - k), s = k < round ? "-" : "+", one = d === 1;
  return [
    step(s === "-" ? L(`$${k}$ kurang $${d}$ dari $${round}$.`, `$${k}$ is $${d}$ less than $${round}$.`) : L(`$${k}$ lebih $${d}$ dari $${round}$.`, `$${k}$ is $${d}$ more than $${round}$.`), [mark("g", "k")], num("k", k, "b"), op("x", X), num("y", y, "a")),
    step(L(`Tulis $${k}$ sebagai $${round} ${s} ${d}$.`, `Write $${k}$ as $${round} ${s} ${d}$.`), [mark("g", "l", "r")], open("l"), num("p", round, "b", "k"), op("s", s), num("q", d, "b", "k"), close("r"), op("x", X), num("y", y, "a")),
    one ? step(s === "-" ? L(`$${round}$ kelompok $${y}$, dikurangi satu kelompok.`, `$${round}$ groups of $${y}$, less one group.`) : L(`$${round}$ kelompok $${y}$, ditambah satu kelompok.`, `$${round}$ groups of $${y}$, and one more group.`),
      [mark("u", "p", "y", "g"), mark("v", "y2", "y2", "g")], num("p", round, "b"), op("x", X), num("y", y, "a"), op("s", s), copy("y", num("y2", y, "a")))
      : step(L(`$${round}$ kelompok $${y}$, ditambah $${d}$ kelompok lagi.`, `$${round}$ groups of $${y}$, and $${d}$ more groups.`),
      [mark("u", "p", "y", "g"), mark("v", "q", "y2", "g")], num("p", round, "b"), op("x", X), num("y", y, "a"), op("s", s), num("q", d, "b"), op("x2", X), copy("y", num("y2", y, "a"))),
    step(one ? `$${round} ${X} ${y} = ${round * y}$.` : L(`$${round} ${X} ${y} = ${round * y}$ dan $${d} ${X} ${y} = ${d * y}$.`, `$${round} ${X} ${y} = ${round * y}$ and $${d} ${X} ${y} = ${d * y}$.`), [mark("u", "u"), mark("v", one ? "y2" : "w")],
      num("u", round * y, "plain", "p", "y"), op("s", s), one ? num("y2", y, "a") : num("w", d * y, "plain", "q", "y2")),
    step(`$${round * y} ${s} ${d * y} = ${k * y}$.`, [mark("z", "z", "z", "u", "v")], num("z", k * y, "a", "u", one ? "y2" : "w")),
  ];
};
/** 6 × 48 = 6 × 50 − 6 × 2. */
const spread = (k: number, n: number): Step[] => {
  const less = n % 10 > 5, p = less ? n + up(n) : n - n % 10, q = Math.abs(p - n), s = less ? "-" : "+";
  return [
    step(less ? L(`$${n}$ kurang $${q}$ dari $${p}$.`, `$${n}$ is $${q}$ less than $${p}$.`) : L(`$${n}$ lebih $${q}$ dari $${p}$.`, `$${n}$ is $${q}$ more than $${p}$.`), [mark("g", "n")], num("k", k, "a"), op("x1", X), num("n", n, "b")),
    step(L(`Tulis $${n}$ sebagai $${p} ${s} ${q}$.`, `Write $${n}$ as $${p} ${s} ${q}$.`), [mark("g", "l", "r")], num("k", k, "a"), op("x1", X), open("l"), num("p", p, "b", "n"), op("m", s), num("q", q, "b", "n"), close("r")),
    step(L(`$${k}$ mengalikan kedua bagian.`, `The $${k}$ multiplies both parts.`), [mark("u", "k", "p", "g"), mark("v", "k2", "q", "g")], num("k", k, "a"), op("x1", X), num("p", p, "b"), op("m", s), copy("k", num("k2", k, "a")), op("x2", X), num("q", q, "b")),
    step(L(`$${k} ${X} ${p} = ${k * p}$ dan $${k} ${X} ${q} = ${k * q}$.`, `$${k} ${X} ${p} = ${k * p}$ and $${k} ${X} ${q} = ${k * q}$.`), [mark("u", "u"), mark("v", "v")], num("u", k * p, "plain", "k", "p"), op("m", s), num("v", k * q, "plain", "k2", "q")),
    step(`$${k * p} ${s} ${k * q} = ${k * n}$.`, [mark("z", "z", "z", "u", "v")], num("z", k * n, "a", "u", "v")),
  ];
};
/** Pairs of factors, from 2 on: 2 × 15, 3 × 10, … */
const pairs = (m: number) => Array.from({ length: Math.floor(Math.sqrt(m)) }, (_, i) => i + 1).filter(a => m % a === 0).map(a => [a, m / a] as const);
const search = (m: number, want: number, plus: boolean): Step[] | undefined => {
  const all = pairs(m), fits = ([a, b]: readonly [number, number]) => (plus ? a + b : b - a) === want, at = all.findIndex(fits); if (at < 0) return;
  const s = plus ? "+" : "-", run = all.slice(Math.max(0, at - 2), at + 1);
  return [
    step(plus ? L(`Cari pasangan faktor $${m}$ yang jumlahnya $${want}$.`, `Find the factors of $${m}$ that add up to $${want}$.`) : L(`Cari pasangan faktor $${m}$ yang selisihnya $${want}$.`, `Find the factors of $${m}$ that are $${want}$ apart.`), [mark("g", "m")], num("m", m)),
    ...run.map(([a, b], i) => {
      const r = plus ? a + b : b - a, from = i ? [`a${i - 1}`, `b${i - 1}`] : ["m"], ok = i === run.length - 1;
      return step(`$${b} ${s} ${a} = ${r}$${ok ? L(", cocok.", ", that fits.") : r > want ? L(", terlalu besar.", ", too big.") : L(", terlalu kecil.", ", too small.")}`, [mark("g", `a${i}`, `b${i}`)], num(`a${i}`, a, ok ? "a" : "plain", from[0]), op("x", X), num(`b${i}`, b, ok ? "a" : "plain", from[1] ?? from[0]));
    }),
  ];
};

const TRICKS: Record<string, Make> = {
  ...FRACTIONS,
  a_ns_pair10: pair("+"),
  a_ns_mul_pair: pair(X),
  a_ns_cancel_add: ([a, b, c], v, qid) => {
    const q = c - b;
    if (qid.endsWith(".1") || (!/\.([23])$/.test(qid) && /-/.test(v.p.split("+").at(-1)!) && c === a)) return [
      step(L(`$${a}$ ditambah lalu dikurangi lagi.`, `$${a}$ is added, then taken away.`), [mark("u", "a"), mark("v", "c")], num("a", a, "a"), op("s1", "+"), num("b", b), op("s2", "-"), num("c", c, "a")),
      step(L("Dekatkan keduanya, beserta tandanya.", "Bring them together, each with its sign."), [mark("u", "a"), mark("v", "c")], num("a", a, "a"), hop(op("s2", "-")), hop(num("c", c, "a")), op("s1", "+"), num("b", b)),
      step(`$${a} - ${a} = 0$.`, [mark("u", "o", "o", "u", "v")], num("o", 0, "a", "a", "c"), op("s1", "+"), num("b", b)),
      step(L(`Tinggal $${b}$.`, `Only $${b}$ is left.`), [mark("u", "z")], num("z", b, "a", "o", "b")),
    ];
    if (qid.endsWith(".2") || (!qid.endsWith(".3") && Math.abs(q) < 5)) return [
      step(L(`Kurangi $${b}$, lalu tambah $${c}$. Keduanya hampir sama.`, `Take away $${b}$, then add $${c}$. They are nearly equal.`), [mark("u", "b"), mark("v", "c")], num("a", a, "a"), op("s1", "-"), num("b", b, "b"), op("s2", "+"), num("c", c, "b")),
      step(q > 0 ? L(`Perubahan totalnya hanya $+${q}$.`, `The change in total is just $+${q}$.`) : L(`Perubahan totalnya hanya $-${-q}$.`, `The change in total is just $-${-q}$.`), [mark("u", "q", "q", "u", "v")], num("a", a, "a"), q > 0 ? op("s2", "+") : op("s1", "-"), num("q", Math.abs(q), "b", "b", "c")),
      step(`$${a} ${q > 0 ? "+" : "-"} ${Math.abs(q)} = ${a + q}$.`, [mark("u", "z")], num("z", a + q, "a", "a", "q")),
    ];
    return [
      step(L(`$${a}$ dan $${c}$ sama-sama ditambahkan: $${a} + ${c} = ${a + c}$.`, `$${a}$ and $${c}$ are both added: $${a} + ${c} = ${a + c}$.`), [mark("u", "a"), mark("v", "c")], num("a", a, "a"), op("s1", "-"), num("b", b), op("s2", "+"), num("c", c, "a")),
      step(L("Dekatkan keduanya, beserta tandanya.", "Bring them together, each with its sign."), [mark("u", "a"), mark("v", "c")], num("a", a, "a"), hop(op("s2", "+")), hop(num("c", c, "a")), op("s1", "-"), num("b", b)),
      step(`$${a} + ${c} = ${a + c}$.`, [mark("u", "o", "o", "u", "v")], num("o", a + c, "a", "a", "c"), op("s1", "-"), num("b", b)),
      step(`$${a + c} - ${b} = ${a + c - b}$.`, [mark("u", "z")], num("z", a + c - b, "a", "o", "b")),
    ];
  },
  a_ns_comp_add: ([x, y], _, qid) => {
    if (!qid.endsWith(".2") && up(x) <= 3 && y > up(x)) return regroup("+", x, y, up(x), y - up(x), L(`$${x}$ kurang $${up(x)}$ untuk menjadi $${x + up(x)}$.`, `$${x}$ needs $${up(x)}$ more to reach $${x + up(x)}$.`));
    const d = up(y), t = y + d;
    return [
      step(L(`$${y}$ kurang $${d}$ dari $${t}$.`, `$${y}$ is $${d}$ less than $${t}$.`), [mark("g", "y")], num("x", x), op("s", "+"), num("y", y, "a")),
      step(L(`Tambahkan $${t}$, lalu ambil lagi $${d}$.`, `Add $${t}$, then take $${d}$ back.`), [mark("g", "t", "d")], num("x", x), op("s", "+"), num("t", t, "a", "y"), op("m", "-"), num("d", d, "b", "y")),
      step(`$${x} + ${t} = ${x + t}$.`, [mark("g", "u")], num("u", x + t, "a", "x", "t"), op("m", "-"), num("d", d, "b")),
      step(`$${x + t} - ${d} = ${x + y}$.`, [mark("g", "z")], num("z", x + y, "a", "u", "d")),
    ];
  },
  a_ns_comp_sub: ([a, b]) => {
    const near = b % 10 > 5, d = near ? up(b) : b % 10, s = near ? "+" : "-", t = b + signed(s, d), u = a + signed(s, d);
    return [
      step(near ? L(`$${b}$ kurang $${d}$ dari $${t}$.`, `$${b}$ is $${d}$ less than $${t}$.`) : L(`$${b}$ lebih $${d}$ dari $${t}$.`, `$${b}$ is $${d}$ more than $${t}$.`), [mark("u", "a"), mark("v", "b")], num("a", a), op("m", "-"), num("b", b, "a")),
      step(near ? L(`Tambah keduanya $${d}$. Selisihnya tetap.`, `Add $${d}$ to both. The difference stays the same.`) : L(`Kurangi keduanya $${d}$. Selisihnya tetap.`, `Take $${d}$ from both. The difference stays the same.`), [mark("u", "l1", "r1"), mark("v", "l2", "r2")],
        open("l1"), num("a", a), op("s1", s), num("d1", d, "b"), close("r1"), op("m", "-"), open("l2"), num("b", b, "a"), op("s2", s), num("d2", d, "b"), close("r2")),
      step(L(`Sekarang pengurangnya $${t}$.`, `Now you are taking away $${t}$.`), [mark("u", "u"), mark("v", "t")], num("u", u, "plain", "a", "d1"), op("m", "-"), num("t", t, "a", "b", "d2")),
      step(`$${u} - ${t} = ${a - b}$.`, [mark("z", "z", "z", "u", "v")], num("z", a - b, "a", "u", "t")),
    ];
  },
  a_ns_double_half: ([x, y]) => regroup(X, x, y, 2, y / 2, L(`$${y}$ genap, dan $${x}$ dikali dua menjadi $${2 * x}$.`, `$${y}$ is even, and $${x}$ doubles to $${2 * x}$.`)),
  a_ns_mul_5_25: ([n, m]) => {
    const k = { 5: 2, 25: 4, 50: 2, 125: 8 }[m]; if (!k) return;
    const P = m * k, first = step(L(`$${m}$ itu $${P} ${D} ${k}$.`, `$${m}$ is $${P} ${D} ${k}$.`), [mark("g", "m")], num("n", n, "a"), op("x", X), num("m", m, "b"));
    const split = step(L(`Ganti $${m}$ dengan $${P} ${D} ${k}$.`, `Put $${P} ${D} ${k}$ in place of $${m}$.`), [mark("g", "P", "k")], num("n", n, "a"), op("x", X), num("P", P, "b", "m"), op("d", D), num("k", k, "b", "m"));
    return n % k ? [first, split,
      step(`$${n} ${X} ${P} = ${n * P}$.`, [mark("g", "u")], num("u", n * P, "a", "n", "P"), op("d", D), num("k", k, "b")),
      step(`$${n * P} ${D} ${k} = ${n * m}$.`, [mark("g", "z")], num("z", n * m, "a", "u", "k"))]
      : [first, split,
      step(L(`Bagi dulu: $${n} ${D} ${k}$.`, `Divide first: $${n} ${D} ${k}$.`), [mark("g", "n", "k")], num("n", n, "a"), hop(op("d", D)), hop(num("k", k, "b")), op("x", X), num("P", P, "b")),
      step(`$${n} ${D} ${k} = ${n / k}$.`, [mark("g", "u")], num("u", n / k, "a", "n", "k"), op("x", X), num("P", P, "b")),
      step(`$${n / k} ${X} ${P} = ${n * m}$.`, [mark("g", "z")], num("z", n * m, "a", "u", "P"))];
  },
  a_ns_div_5_25: ([n, m]) => {
    const k = { 5: 2, 25: 4, 50: 2 }[m]; if (!k) return;
    return [
      step(L(`$${m}$ menjadi $${m * k}$ kalau dikali $${k}$.`, `$${m}$ becomes $${m * k}$ when multiplied by $${k}$.`), [mark("u", "n"), mark("v", "m")], num("n", n, "a"), op("d", D), num("m", m, "b")),
      step(L(`Kalikan keduanya dengan $${k}$. Hasil baginya tetap.`, `Multiply both by $${k}$. The quotient stays the same.`), [mark("u", "l1", "r1"), mark("v", "l2", "r2")], open("l1"), num("n", n, "a"), op("x1", X), num("k1", k), close("r1"), op("d", D), open("l2"), num("m", m, "b"), op("x2", X), num("k2", k), close("r2")),
      step(L(`$${n} ${X} ${k} = ${n * k}$ dan $${m} ${X} ${k} = ${m * k}$.`, `$${n} ${X} ${k} = ${n * k}$ and $${m} ${X} ${k} = ${m * k}$.`), [mark("u", "u"), mark("v", "v")], num("u", n * k, "a", "n", "k1"), op("d", D), num("v", m * k, "b", "m", "k2")),
      step(`$${n * k} ${D} ${m * k} = ${n / m}$.`, [mark("z", "z", "z", "u", "v")], num("z", n / m, "a", "u", "v")),
    ];
  },
  a_ns_div_factor: ([n, m], v) => {
    const [, p, q] = ints(v.st?.[0].x ?? ""); if (p * q !== m) return;
    return [
      step(`$${m} = ${p} ${X} ${q}$.`, [mark("g", "m")], num("n", n, "a"), op("d", D), num("m", m, "b")),
      step(L(`Membagi $${m}$ sama dengan membagi $${p}$, lalu membagi $${q}$.`, `Dividing by $${m}$ is dividing by $${p}$, then by $${q}$.`), [mark("u", "p", "p", "g"), mark("v", "q", "q", "g")], num("n", n, "a"), op("d", D), num("p", p, "b", "m"), op("d2", D), num("q", q, "b", "m")),
      step(`$${n} ${D} ${p} = ${n / p}$.`, [mark("u", "u"), mark("v", "q")], num("u", n / p, "a", "n", "p"), op("d2", D), num("q", q, "b")),
      step(`$${n / p} ${D} ${q} = ${n / m}$.`, [mark("z", "z", "z", "u", "v")], num("z", n / m, "a", "u", "q")),
    ];
  },
  a_ns_mul_9_99: ([k, n]) => groups(k, k + 1, n),
  a_ns_mul_11: ([k, n]) => groups(k, 10, n),
  a_ns_dist_split: ([k, n]) => spread(k, n),
  a_ns_factor_common: ([a, b, , c], v) => {
    const s = v.p.includes("-") ? "-" : "+", t = b + signed(s, c);
    return [
      step(L(`Kedua suku punya faktor $${a}$.`, `Both terms have the factor $${a}$.`), [mark("u", "a"), mark("v", "a2")], num("a", a, "a"), op("x", X), num("b", b), op("s", s), num("a2", a, "a"), op("x2", X), num("c", c)),
      step(L(`Tulis $${a}$ sekali, di depan kurung.`, `Write $${a}$ once, in front of the parentheses.`), [mark("u", "k", "k", "u", "v"), mark("w", "l", "r")], num("k", a, "a", "a", "a2"), op("x", X), open("l"), num("b", b), op("s", s), num("c", c), close("r")),
      step(`$${b} ${s} ${c} = ${t}$.`, [mark("u", "k"), mark("w", "t")], num("k", a, "a"), op("x", X), num("t", t, "b", "b", "c")),
      step(`$${a} ${X} ${t} = ${a * t}$.`, [mark("u", "z", "z", "u", "w")], num("z", a * t, "a", "k", "t")),
    ];
  },
  a_ns_diffsq_num: ([x, y]) => {
    const c = (x + y) / 2, d = Math.abs(x - c), s1 = x < y ? "-" : "+", s2 = x < y ? "+" : "-";
    return [
      step(L(`$${x}$ dan $${y}$ sama-sama berjarak $${d}$ dari $${c}$.`, `$${x}$ and $${y}$ are both $${d}$ away from $${c}$.`), [mark("u", "x"), mark("v", "y")], num("x", x), op("t", X), num("y", y)),
      step(L(`$${x}$ itu $${c} ${s1} ${d}$.`, `$${x}$ is $${c} ${s1} ${d}$.`), [mark("u", "l1", "r1"), mark("v", "y")], open("l1"), num("a1", c, "a", "x"), op("m", s1), num("b1", d, "b", "x"), close("r1"), op("t", X), num("y", y)),
      step(L(`$${y}$ itu $${c} ${s2} ${d}$.`, `$${y}$ is $${c} ${s2} ${d}$.`), [mark("u", "l1", "r1"), mark("v", "l2", "r2")], open("l1"), num("a1", c, "a"), op("m", s1), num("b1", d, "b"), close("r1"), op("t", X), open("l2"), num("a2", c, "a", "y"), op("p", s2), num("b2", d, "b", "y"), close("r2")),
      // the second 30 becomes the exponent of the first, and the same for the 2s
      step(`$(${c} ${s1} ${d})(${c} ${s2} ${d}) = ${c}^2 - ${d}^2$.`, [mark("u", "a1", "sa"), mark("v", "b2", "sb")], num("a1", c, "a"), hop(pow("sa", 2, "a", "a2")), op(s1 === "-" ? "m" : "p", "-"), num("b2", d, "b"), hop(pow("sb", 2, "b", "b1"), 1)),
      step(L(`$${c}^2 = ${c * c}$ dan $${d}^2 = ${d * d}$.`, `$${c}^2 = ${c * c}$ and $${d}^2 = ${d * d}$.`), [mark("u", "h"), mark("v", "f")], num("h", c * c, "plain", "a1", "sa"), op(s1 === "-" ? "m" : "p", "-"), num("f", d * d, "plain", "b2", "sb")),
      step(`$${c * c} - ${d * d} = ${x * y}$.`, [mark("z", "z", "z", "u", "v")], num("z", x * y, "a", "h", "f")),
    ];
  },
  a_ns_sq_5: ([n]) => {
    const t = (n - 5) / 10, h = 100 * t * (t + 1);
    return [
      step(L(`Di depan $5$ ada $${t}$.`, `In front of the $5$ is $${t}$.`), [mark("u", "t"), mark("v", "f")], num("t", t, "a"), num("f", 5, "b"), pow("e", 2, "b")),
      step(L(`Kalikan $${t}$ dengan bilangan sesudahnya, $${t + 1}$.`, `Multiply $${t}$ by the number after it, $${t + 1}$.`), [mark("u", "t", "s"), mark("v", "q")], num("t", t, "a"), op("x", X), copy("t", num("s", t + 1, "a")), op("x2", X), num("c", 100), op("p", "+"), num("q", 25, "b", "f", "e")),
      step(L(`Hasilnya $${t * (t + 1)}$ ratusan.`, `That makes $${t * (t + 1)}$ hundreds.`), [mark("u", "h"), mark("v", "q")], num("h", h, "a", "t", "s", "c"), op("p", "+"), num("q", 25, "b")),
      step(L(`Tulis $25$ di belakang $${t * (t + 1)}$: $${n * n}$.`, `Write $25$ after $${t * (t + 1)}$: $${n * n}$.`), [mark("z", "z", "z", "u", "v")], num("z", n * n, "a", "h", "q")),
    ];
  },
  a_ns_sq_near: ([n]) => {
    const s = n % 10 === 1 ? "+" : "-", t = n - signed(s, 1);
    return [
      step(s === "+" ? L(`$${n}$ lebih $1$ dari $${t}$.`, `$${n}$ is $1$ more than $${t}$.`) : L(`$${n}$ kurang $1$ dari $${t}$.`, `$${n}$ is $1$ less than $${t}$.`), [mark("g", "n", "e")], num("n", n), pow("e", 2)),
      step(L(`Tulis $${n}$ sebagai $${t} ${s} 1$.`, `Write $${n}$ as $${t} ${s} 1$.`), [mark("g", "l", "e")], open("l"), num("t", t, "a", "n"), op("s", s), num("o", 1, "b", "n"), close("r"), pow("e", 2)),
      step(`$(${t} ${s} 1)^2 = ${t}^2 ${s} 2 ${X} ${t} + 1$.`, [mark("g", "t", "e"), mark("h", "w", "t2", "g"), mark("i", "o", "o", "g")], num("t", t, "a"), pow("e", 2), op("s", s), num("w", 2), op("x", X), copy("t", num("t2", t, "a")), op("p", "+"), num("o", 1, "b")),
      step(L(`$${t}^2 = ${t * t}$ dan $2 ${X} ${t} = ${2 * t}$.`, `$${t}^2 = ${t * t}$ and $2 ${X} ${t} = ${2 * t}$.`), [mark("g", "u"), mark("h", "v"), mark("i", "o")], num("u", t * t, "a", "t", "e"), op("s", s), num("v", 2 * t, "a", "w", "t2"), op("p", "+"), num("o", 1, "b")),
      step(`$${t * t} ${s} ${2 * t} + 1 = ${n * n}$.`, [mark("g", "z", "z", "g", "h", "i")], num("z", n * n, "a", "u", "v", "o")),
    ];
  },
  a_ns_pct_bench: ([p, n]) => {
    const t = n / 10;
    if (p === 5) return [
      step(L(`$10\\%$ dulu: bagi $10$.`, `Start with $10\\%$: divide by $10$.`), [mark("g", "n")], num("n", n)),
      step(L(`$5\\%$ itu setengahnya.`, `$5\\%$ is half of that.`), [mark("g", "t")], num("t", t, "a", "n"), op("d", D), num("w", 2, "b")),
      step(`$${t} ${D} 2 = ${t / 2}$.`, [mark("g", "z")], num("z", t / 2, "a", "t", "w"))];
    if (p === 15) return [
      step(L(`$10\\%$ dulu: bagi $10$.`, `Start with $10\\%$: divide by $10$.`), [mark("g", "n")], num("n", n)),
      step(`$10\\%$: $${t}$.`, [mark("g", "t")], num("t", t, "a", "n")),
      step(L(`$5\\%$ itu setengahnya: $${t / 2}$.`, `$5\\%$ is half of that: $${t / 2}$.`), [mark("g", "t"), mark("h", "h", "h", "g")], num("t", t, "a"), op("s", "+"), copy("t", num("h", t / 2, "b"))),
      step(`$15\\%$: $${t} + ${t / 2} = ${1.5 * t}$.`, [mark("g", "z", "z", "g", "h")], num("z", 1.5 * t, "a", "t", "h"))];
    if (p === 20) return [
      step(L(`$10\\%$ dulu: bagi $10$.`, `Start with $10\\%$: divide by $10$.`), [mark("g", "n")], num("n", n)),
      step(L(`$20\\%$ itu dua kalinya.`, `$20\\%$ is twice that.`), [mark("g", "t")], num("t", t, "a", "n"), op("d", X), num("w", 2, "b")),
      step(`$${t} ${X} 2 = ${2 * t}$.`, [mark("g", "z")], num("z", 2 * t, "a", "t", "w"))];
    const [a, b] = ({ 10: [1, 10], 25: [1, 4], 50: [1, 2], 75: [3, 4] } as Record<number, number[]>)[p] ?? []; if (!a) return;
    return [
      step(`$${p}\\% = \\frac{${a}}{${b}}$.`, [mark("g", "n")], num("n", n, "a")),
      step(L(`Bagi $${b}$${a > 1 ? `, lalu kalikan $${a}$` : ""}.`, `Divide by $${b}$${a > 1 ? `, then multiply by $${a}$` : ""}.`), [mark("g", "n", "b")], num("n", n, "a"), op("d", D), num("b", b, "b"), ...(a > 1 ? [op("x", X), num("a", a, "b")] : [])),
      ...(a > 1 ? [step(`$${n} ${D} ${b} = ${n / b}$.`, [mark("g", "u")], num("u", n / b, "a", "n", "b"), op("x", X), num("a", a, "b"))] : []),
      step(a > 1 ? `$${n / b} ${X} ${a} = ${a * n / b}$.` : `$${n} ${D} ${b} = ${n / b}$.`, [mark("g", "z")], num("z", a * n / b, "a", ...(a > 1 ? ["u", "a"] : ["n", "b"]))),
    ];
  },
  b_ns_diffsq_fast: (n, v) => {
    if (v.p.includes("(")) {
      const [p, a] = n;
      return [
        step(L("Isi kurungnya sama, hanya beda tanda.", "Both brackets hold the same terms. Only the sign differs."), [mark("u", "l1", "r1"), mark("v", "l2", "r2")], open("l1"), num("p", p, "a"), num("x", "x", "a"), op("m", "-"), num("a1", a, "b"), close("r1"), open("l2"), num("p2", p, "a"), num("x2", "x", "a"), op("s", "+"), num("a2", a, "b"), close("r2")),
        step(L("Hasilnya kuadrat pertama dikurangi kuadrat kedua.", "That makes the first square minus the second."), [mark("u", "l1", "e"), mark("v", "a1", "f")], open("l1"), num("p", p, "a"), num("x", "x", "a"), close("r1"), hop(pow("e", 2, "a", "p2", "x2")), op("m", "-"), num("a1", a, "b"), hop(pow("f", 2, "b", "a2"), 1)),
        step(L(`$(${p}x)^2 = ${p * p}x^2$ dan $${a}^2 = ${a * a}$.`, `$(${p}x)^2 = ${p * p}x^2$ and $${a}^2 = ${a * a}$.`), [mark("u", "q", "e"), mark("v", "b")], num("q", p * p, "a", "p"), num("x", "x", "a"), pow("e", 2, "a"), op("m", "-"), num("b", a * a, "b", "a1", "f")),
      ];
    }
    const P = n[0], A = n.at(-1)!, p = Math.sqrt(P), a = Math.sqrt(A); if (!Number.isInteger(p) || !Number.isInteger(a)) return;
    return [
      step(L("Dua kuadrat dengan tanda kurang di antaranya.", "Two squares with a minus between them."), [mark("u", "q", "e"), mark("v", "b")], num("q", P, "a"), num("x", "x", "a"), pow("e", 2, "a"), op("m", "-"), num("b", A, "b")),
      step(L(`$${P}x^2 = (${p}x)^2$ dan $${A} = ${a}^2$.`, `$${P}x^2 = (${p}x)^2$ and $${A} = ${a}^2$.`), [mark("u", "l1", "e"), mark("v", "a1", "f")], open("l1"), num("p", p, "a", "q"), num("x", "x", "a"), close("r1"), pow("e", 2, "a"), op("m", "-"), num("a1", a, "b", "b"), pow("f", 2, "b", "b")),
      step(L("Tulis selisihnya kali jumlahnya.", "Write the difference times the sum."), [mark("u", "l1", "r1"), mark("v", "l2", "r2")], open("l1"), num("p", p, "a"), num("x", "x", "a"), op("m", "-"), num("a1", a, "b"), close("r1"), open("l2"), copy("p", num("p2", p, "a")), copy("x", num("x2", "x", "a")), op("s", "+"), copy("a1", num("a2", a, "b")), close("r2")),
    ];
  },
  b_ns_psq_fast: (_, v) => {
    const m = v.p.match(/x\^2 ([+-])(\d+)x \+ (c|\d+)/); if (!m) return;
    const s = m[1], h = Number(m[2]) / 2, c = m[3] === "c", sg = s === "-" ? "-" : "";
    const hS = `${sg}${h}`, twoHS = `${sg}${2 * h}`;
    return [
      step(L(`Koefisien $x$ adalah $${twoHS}$. Separuhnya $${hS}$.`, `The coefficient of $x$ is $${twoHS}$. Half is $${hS}$.`), [mark("g", "b")], num("x", "x", "a"), pow("e", 2, "a"), op("s", s), num("b", 2 * h, "b"), num("y", "x", "a"), op("p", "+"), num("c", c ? "c" : h * h, "b")),
      step(s === "-" ? L(`Tulis suku tengahnya sebagai $2 ${X} (${hS})x$.`, `Write the middle term as $2 ${X} (${hS})x$.`) : L(`Tulis suku tengahnya sebagai $2 ${X} ${h}x$.`, `Write the middle term as $2 ${X} ${h}x$.`), [mark("g", "w", "h")], num("x", "x", "a"), pow("e", 2, "a"), op("s", s), num("w", 2, "plain", "b"), op("t", X), num("h", h, "b", "b"), num("y", "x", "a"), op("p", "+"), num("c", c ? "c" : h * h, "b")),
      step(c ? (s === "-" ? L(`$c$ harus kuadratnya: $(${hS})^2 = ${h * h}$.`, `$c$ has to be its square: $(${hS})^2 = ${h * h}$.`) : L(`$c$ harus kuadratnya: $${h}^2 = ${h * h}$.`, `$c$ has to be its square: $${h}^2 = ${h * h}$.`))
        : (s === "-" ? L(`Konstantanya cocok: $${h * h} = (${hS})^2$.`, `The constant fits: $${h * h} = (${hS})^2$.`) : L(`Konstantanya cocok: $${h * h} = ${h}^2$.`, `The constant fits: $${h * h} = ${h}^2$.`)),
        [mark("g", "h"), mark("i", "k", "f")], num("x", "x", "a"), pow("e", 2, "a"), op("s", s), num("w", 2), op("t", X), num("h", h, "b"), num("y", "x", "a"), op("p", "+"), num("k", h, "b", "c"), pow("f", 2, "b", "c")),
      step(L(`Jadi bentuknya $(x ${s} ${h})^2$.`, `So it is $(x ${s} ${h})^2$.`), [mark("g", "l", "f", "g", "i")], open("l"), num("x", "x", "a"), op("s", s), num("k", h, "b"), close("r"), pow("f", 2, "b")),
    ];
  },
  b_ns_vieta_pairs: (_, v) => {
    const s = Number(v.p.match(/p \+ q = (-?\d+)/)?.[1]), m = Number(v.p.match(/q = (-?\d+)\$?$/)?.[1]), run = search(Math.abs(m), Math.abs(s), m > 0); if (!run) return;
    const last = run.at(-1)!, a = last.toks[0], b = last.toks[2], neg = (t: typeof a, on: boolean, k: string) => (on ? [open(`l${k}`), num(`n${k}`, `-${t.tex}`, "a", t.id), close(`r${k}`)] : [num(t.id, t.tex, "a")]);
    const na = m > 0 ? s < 0 : s > 0, nb = s < 0; // the larger one has the sign of the sum
    const first = { ...run[0], say: m > 0 ? L(`Hasil kali $${m}$ positif, jadi tandanya sama. Cari yang jumlahnya $${Math.abs(s)}$.`, `The product $${m}$ is positive, so the signs are the same. Look for a sum of $${Math.abs(s)}$.`) : L(`Hasil kali $${m}$ negatif, jadi tandanya berlawanan. Cari yang selisihnya $${Math.abs(s)}$.`, `The product $${m}$ is negative, so the signs differ. Look for a difference of $${Math.abs(s)}$.`) };
    const A = (na ? -1 : 1) * Number(a.tex), B = (nb ? -1 : 1) * Number(b.tex), par = (x: number) => (x < 0 ? `(${x})` : x);
    if (!na && !nb) return [first, ...run.slice(1), step(L(`Tulis yang lebih besar dulu: $${B}$ dan $${A}$, karena $${B} + ${A} = ${s}$.`, `Write the larger one first: $${B}$ and $${A}$, since $${B} + ${A} = ${s}$.`), [], num(b.id, b.tex, "a"), op("x", X), num(a.id, a.tex, "a"))];
    return [first, ...run.slice(1), step(L(`Beri tanda supaya jumlahnya $${s}$: $${B} + ${par(A)} = ${s}$.`, `Choose the signs so that the sum is $${s}$: $${B} + ${par(A)} = ${s}$.`), [], ...neg(b, nb, "b"), op("x", X), ...neg(a, na, "a"))];
  },
  b_ns_samebase: (_, v) => {
    const one = v.p.match(/(\d+)\^\{(\d+)\/(\d+)\}/);
    if (one) {
      const [N, m, k] = one.slice(1).map(Number), b = Math.round(N ** (1 / k));
      return [
        step(`$${N} = ${b}^{${k}}$.`, [mark("g", "N")], num("N", N, "a"), pow("e", `${m}/${k}`, "b")),
        step(L(`Ganti $${N}$ dengan $${b}^{${k}}$.`, `Put $${b}^{${k}}$ in place of $${N}$.`), [mark("g", "l", "r")], open("l"), num("b", b, "a", "N"), pow("k", k, "a", "N"), close("r"), pow("e", `${m}/${k}`, "b")),
        step(L(`Kalikan pangkatnya: $${k} ${X} \\frac{${m}}{${k}} = ${m}$.`, `Multiply the exponents: $${k} ${X} \\frac{${m}}{${k}} = ${m}$.`), [mark("g", "b", "f")], num("b", b, "a"), pow("f", m, "b", "k", "e")),
        ...(m > 1 ? [step(`$${b}^{${m}} = ${b ** m}$.`, [mark("g", "z")], num("z", b ** m, "a", "b", "f"))] : []),
      ];
    }
    const two = v.p.match(/^\$(\d+)\^x = (\d+)\$$/);
    if (two) {
      const [N, M] = two.slice(1).map(Number), [, b, k] = ints(v.st?.[0].x ?? ""), m = Math.round(Math.log(M) / Math.log(b));
      if (b ** k !== N) return;
      return [
        step(L(`$${N}$ dan $${M}$ sama-sama pangkat $${b}$.`, `$${N}$ and $${M}$ are both powers of $${b}$.`), [mark("u", "N"), mark("v", "M")], num("N", N, "a"), pow("x", "x", "b"), rel("q"), num("M", M, "a")),
        step(L(`$${N} = ${b}^{${k}}$ dan $${M} = ${b}^{${m}}$.`, `$${N} = ${b}^{${k}}$ and $${M} = ${b}^{${m}}$.`), [mark("u", "l", "r"), mark("v", "c", "m")], open("l"), num("b", b, "a", "N"), pow("k", k, "b", "N"), close("r"), pow("x", "x", "b"), rel("q"), num("c", b, "a", "M"), pow("m", m, "b", "M")),
        step(L(`Kalikan pangkatnya: $${k} ${X} x = ${k}x$.`, `Multiply the exponents: $${k} ${X} x = ${k}x$.`), [mark("u", "b", "kx"), mark("v", "c", "m")], num("b", b, "a"), pow("kx", `${k}x`, "b", "k", "x"), rel("q"), num("c", b, "a"), pow("m", m, "b")),
        step(L("Basisnya sama, jadi pangkatnya juga sama.", "The bases are equal, so the exponents are too."), [mark("u", "k2", "x2"), mark("v", "m2")], num("k2", k, "b", "kx"), num("x2", "x", "b", "kx"), rel("q"), num("m2", m, "b", "m")),
        step(L(`Bagi dengan $${k}$.`, `Divide by $${k}$.`), [mark("v", "m2", "k2")], num("x2", "x", "b"), rel("q"), num("m2", m, "b"), num("s", "/"), hop(num("k2", k, "b"))),
      ];
    }
    const three = v.p.match(/(\d+)\^\{(\d+)\} = (\d+)\^n/); if (!three) return;
    const [N, j, b] = three.slice(1).map(Number), k = Math.round(Math.log(N) / Math.log(b));
    return [
      step(`$${N} = ${b}^{${k}}$.`, [mark("g", "N")], num("N", N, "a"), pow("j", j, "b"), rel("q"), num("b", b, "a"), pow("n", "n", "b")),
      step(L(`Ganti $${N}$ dengan $${b}^{${k}}$.`, `Put $${b}^{${k}}$ in place of $${N}$.`), [mark("g", "l", "r")], open("l"), num("c", b, "a", "N"), pow("k", k, "b", "N"), close("r"), pow("j", j, "b"), rel("q"), num("b", b, "a"), pow("n", "n", "b")),
      step(L(`Kalikan pangkatnya: $${k} ${X} ${j} = ${k * j}$.`, `Multiply the exponents: $${k} ${X} ${j} = ${k * j}$.`), [mark("g", "c", "f"), mark("h", "b", "n")], num("c", b, "a"), pow("f", k * j, "b", "k", "j"), rel("q"), num("b", b, "a"), pow("n", "n", "b")),
      step(L(`Basisnya sama, jadi $n = ${k * j}$.`, `The bases are equal, so $n = ${k * j}$.`), [mark("g", "f"), mark("h", "n")], num("n", "n", "b"), rel("q"), num("f", k * j, "b")),
    ];
  },
  d_ns_pyth_scaled: (n, _, qid) => {
    if (n.length !== 2) return;
    const [u, w] = n, gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : x), k = gcd(u, w);
    if (k < 2) return;
    const p1 = u / k, p2 = w / k, leg = qid.endsWith(".2");
    const m = leg ? Math.round(Math.sqrt(p1 * p1 - p2 * p2)) : Math.round(Math.hypot(p1, p2));
    if (m <= 0 || (leg ? p1 * p1 - p2 * p2 !== m * m : p1 * p1 + p2 * p2 !== m * m)) return;
    const [s1, s2] = (leg ? [m, p2] : [p1, p2]).sort((a, b) => a - b), s3 = leg ? p1 : m;
    const slots = leg
      ? [
          { id: s1 === m ? "m" : "p2", v: s1, role: (s1 === m ? "b" : "a") as "a" | "b", from: s1 === m ? ["p1", "p2"] : ["p2"] },
          { id: s2 === m ? "m" : "p2", v: s2, role: (s2 === m ? "b" : "a") as "a" | "b", from: s2 === m ? ["p1", "p2"] : ["p2"] },
          { id: "p1", v: s3, role: "a" as "a" | "b", from: ["p1"] },
        ]
      : [
          { id: s1 === p1 ? "p1" : "p2", v: s1, role: "a" as "a" | "b", from: [s1 === p1 ? "p1" : "p2"] },
          { id: s2 === p1 ? "p1" : "p2", v: s2, role: "a" as "a" | "b", from: [s2 === p1 ? "p1" : "p2"] },
          { id: "m", v: s3, role: "b" as "a" | "b", from: ["p1", "p2"] },
        ];
    const [t0, t1, t2] = slots;
    return [
      step(L(`Kedua sisi kelipatan $${k}$.`, `Both sides are multiples of $${k}$.`), [mark("u", "u"), mark("v", "w")], num("u", u, "a"), op("c", ","), num("w", w, "a")),
      step(L(`Keluarkan faktor $${k}$: $${u} = ${k} ${X} ${p1}$ dan $${w} = ${k} ${X} ${p2}$.`, `Pull out $${k}$: $${u} = ${k} ${X} ${p1}$ and $${w} = ${k} ${X} ${p2}$.`), [mark("u", "k1", "p1"), mark("v", "k2", "p2")],
        num("k1", k, "b", "u"), op("x1", X), num("p1", p1, "a", "u"), op("c", ","), num("k2", k, "b", "w"), op("x2", X), num("p2", p2, "a", "w")),
      step(leg ? L(`Tripel dasarnya $(${s1}, ${s2}, ${s3})$, jadi sisi siku-siku yang lain $${m}$.`, `The base triple is $(${s1}, ${s2}, ${s3})$, so the other leg is $${m}$.`)
        : L(`Tripel dasarnya $(${s1}, ${s2}, ${s3})$, jadi sisi miringnya $${m}$.`, `The base triple is $(${s1}, ${s2}, ${s3})$, so the hypotenuse is $${m}$.`),
        [mark("g", t0.id, t2.id)],
        num("k", k, "b", "k1", "k2"), open("l"), num(t0.id, t0.v, t0.role, ...t0.from), op("c1", ","), num(t1.id, t1.v, t1.role, ...t1.from), op("c2", ","), num(t2.id, t2.v, t2.role, ...t2.from), close("r")),
      step(L(`Kalikan kembali dengan $${k}$.`, `Scale back by $${k}$.`), [mark("g", "k", "m")], num("k", k, "b"), op("x", X), num("m", m, "b")),
      step(`$${k} ${X} ${m} = ${k * m}$.`, [mark("g", "z")], num("z", k * m, "a", "k", "m")),
    ];
  },
};

/** q: a skill or one of its questions, "a_ns_sq_5.1". */
export function film(q: string, v: Variant): Strategy | undefined {
  const steps = TRICKS[q.split(".")[0]]?.(ints(v.p), v, q);
  return steps && { steps };
}
/** Whether a skill has animations at all. */
export const filmed = (skill: string) => Object.hasOwn(TRICKS, skill);
