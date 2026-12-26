// Invented questions, enough for every state of the player. Not course content.
import type { Lesson, Question, Step } from "../../src/data.ts";
const R = String.raw;
const chain = (a: number, n: number) => {
  const u = `${a} x^{${n}}`, du = n === 2 ? `${a * n} x` : `${a * n} x^{${n - 1}}`, y = R`${du} \cos{\left(${u} \right)}`;
  const st: Step[] = [
    { d: "Fungsi dalam", l: "u =", a: u, x: `u = ${u}`, k: "t_layers", q: R`Apa yang dimasukkan ke dalam $\sin$?`, w: R`$\sin$ menerima satu masukan. Masukannya di sini $${u}$.` },
    { d: "Turunan dalam", l: "u' =", a: du, x: `u' = ${du}`, k: "t_pow", q: `Berapa turunan $${u}$?`, w: "Pangkatnya turun menjadi pengali, lalu pangkat baru berkurang satu." },
    { d: "Turunan luar", x: R`\cos\left(${u}\right)`, k: "t_sincos", q: R`Berapa turunan $\sin u$ terhadap $u$?`, w: "Isinya tidak berubah saat luarnya diturunkan." },
    { d: "Kalikan", l: "y' =", a: y, x: `y' = ${y}`, q: "Bagaimana kedua turunan digabung?", w: "Laju luar dikali laju dalam." },
  ];
  return { p: R`Turunkan $y = \sin\left(${u}\right)$.`, a: [y], l: ["$y' =$"], st,
    bad: [[R`\cos{\left(${u} \right)}`, "t_chain", R`Luarnya sudah benar. Bagaimana dengan $${u}$ di dalamnya?`], [R`\cos{\left(${du} \right)}`, "t_chain", `$${du}$ memang turunan dalamnya. Apakah ia mengganti isi, atau mengalikan?`]] as [string, string, string][],
    w: { vals: [["y =", R`\sin{\left(${u} \right)}`], ["y' =", y], ["u =", u], ["u' =", du]] as [string, string][] } };
};
const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
const frac = (a: number, b: number, c: number, d: number) => {
  const m = (b * d) / g(b, d), p = (a * m) / b, r = (c * m) / d;
  return { p: R`Hitung $\dfrac{${a}}{${b}} + \dfrac{${c}}{${d}}$.`, a: [R`\frac{${p + r}}{${m}}`],
    bad: [[R`\frac{${a + c}}{${b + d}}`, "a_fr_add", R`Apakah $\frac{${a + c}}{${b + d}}$ lebih besar atau lebih kecil dari $\frac{${a}}{${b}}$?`]] as [string, string, string][],
    st: [
      { d: "Penyebut bersama", x: `${m}`, a: `${m}`, k: "a_lcm", q: `Bilangan terkecil apa yang habis dibagi ${b} dan ${d}?`, w: "Pecahan baru bisa dijumlah kalau potongannya sama besar." },
      { d: "Ubah kedua pecahan", x: R`\frac{${p}}{${m}} + \frac{${r}}{${m}}`, a: R`\frac{${p}}{${m}} + \frac{${r}}{${m}}`, k: "a_fr_equiv", q: `Berapa per ${m} masing-masing pecahan?`, w: "Pembilang dan penyebut dikali bilangan yang sama, jadi nilainya tetap." },
      { d: "Jumlahkan pembilang", x: R`\frac{${p + r}}{${m}}`, a: R`\frac{${p + r}}{${m}}`, q: "Bagian mana yang dijumlah?", w: "Penyebut hanya menyebut besar potongan, jadi tidak ikut dijumlah." }] as Step[] };
};
const pow = (a: number, n: number) => ({ p: `Turunkan $y = ${a}x^{${n}}$.`, a: [n === 2 ? `${a * n} x` : `${a * n} x^{${n - 1}}`], l: ["$y' =$"],
  bad: [[`${a} x^{${n - 1}}`, "t_pow", `Ke mana perginya pangkat $${n}$ setelah turun?`]] as [string, string, string][],
  st: [{ d: "Pangkat jadi pengali", x: `${n} \\cdot ${a} = ${a * n}`, a: `${a * n}`, k: "a_mulfact", q: "Berapa koefisien barunya?", w: "Pangkat turun ke depan." }, { d: "Pangkat berkurang satu", l: "y' =", x: `y' = ${a * n} x^{${n - 1}}`, a: `${a * n} x^{${n - 1}}`, q: "Berapa pangkat barunya?", w: R`Aturan pangkat: $(x^n)' = nx^{n-1}$.` }] as Step[] });
const Q = (id: string, kind: Question["kind"], v: any[]): Question => ({ id, kind, space: v.length, v });
const lay = { d: "Dari luar ke dalam", x: R`(\;\cdot\;)^3 \leftarrow \cos \leftarrow 5x`, q: "Operasi mana yang dihitung terakhir?", w: "Yang dihitung terakhir adalah lapisan paling luar." };

export const q: Record<string, Question[]> = {
  t_chain: [Q("t_chain.1", "input", [chain(2, 3), chain(5, 2), chain(3, 2), chain(4, 3), chain(7, 2), chain(6, 4)])],
  t_pow: [Q("t_pow.1", "input", [pow(3, 2), pow(4, 3), pow(5, 2), pow(2, 5)])],
  a_fr_add: [Q("a_fr_add.1", "input", [frac(5, 6, 3, 4), frac(1, 2, 1, 3), frac(2, 5, 1, 4)])],
  t_implicit: [Q("t_implicit.1", "input", [{
    p: R`Tentukan $\dfrac{dy}{dx}$ untuk kurva $x^2 + xy + y^2 = 7$.`, a: [R`- \frac{2 x + y}{x + 2 y}`], l: ["$y' =$"], w: { curve: ["x^{2} + x y + y^{2} - 7", R`- \frac{2 x + y}{x + 2 y}`, "0"] },
    bad: [[R`- \frac{2 x}{x + 2 y}`, "t_prod", R`Suku $xy$ adalah hasil kali. Berapa bagian turunannya?`]],
    st: [{ d: "Turunkan kedua ruas", x: R`2x + \left(y + xy'\right) + 2yy' = 0`, k: "t_prod", q: "Suku mana yang memuat $y$, dan apa akibatnya?", w: "$y$ bergantung pada $x$, jadi setiap kali $y$ diturunkan muncul $y'$." },
      { d: "Kumpulkan $y'$", x: R`(x + 2y)\,y' = -(2x + y)`, k: "b_lit", q: "Suku mana saja yang memuat $y'$?", w: "Suku tanpa $y'$ pindah ke ruas kanan." },
      { d: "Bagi", l: "y' =", x: R`y' = -\frac{2x + y}{x + 2y}`, a: R`- \frac{2 x + y}{x + 2 y}`, q: "Dibagi dengan apa supaya $y'$ sendiri?", w: "Berlaku selama $x + 2y$ bukan nol." }] }])],
  t_layers: [
    Q("t_layers.1", "mc", [{ p: R`Mana fungsi dalam pada $y = \cos^3(5x)$ yang dihitung paling dulu?`, o: ["$5x$", R`$\cos x$`, "$x^3$", R`$\cos 5$`], m: ["", "Apa yang harus diketahui sebelum kosinus bisa dihitung?", "", ""], t: ["", "t_layers", "", ""], msg: "$5x$ dihitung dulu, lalu kosinusnya, lalu pangkat tiga.", st: [lay] }]),
    Q("t_layers.2", "tap", [{ p: "Ketuk fungsi dalamnya.", e: R`\htmlData{tap=o}{\sqrt{\htmlData{tap=i}{1 + \htmlData{tap=s}{x^2}}}}`, ok: ["i"], m: { s: "Hanya $x^2$ yang masuk ke akar?" }, st: [lay] }]),
    Q("t_layers.3", "flaw", [{ p: "Ketuk baris pertama yang keliru.", lines: [R`y = (2x+1)^3`, R`y' = 3(2x+1)^2 \cdot 2x`, R`y' = 6x(2x+1)^2`], ok: 1, fix: R`y' = 3(2x+1)^2 \cdot 2`, msg: "Turunan $2x + 1$ adalah $2$." }]),
    Q("t_layers.4", "order", [{ p: R`Urutkan langkah menurunkan $e^{\sin x^2}$.`, items: ["Turunkan $e^u$", R`Kalikan turunan $\sin v$`, "Kalikan turunan $x^2$"], msg: "Dari luar ke dalam." }]),
    Q("t_layers.5", "match", [{ p: "Pasangkan fungsi dengan turunannya.", l: [R`$\sin 2x$`, R`$\cos 2x$`, "$e^{2x}$"], r: [R`$2\cos 2x$`, R`$-2\sin 2x$`, "$2e^{2x}$", "$e^{2x}$"] }]),
    Q("t_layers.6", "signs", [{ p: "Isi tanda $f'(x) = (x-1)(x-3)$.", x: ["1", "3"], rows: [{ l: "f'", s: "+-+", z: "00" }] }]),
    Q("t_layers.7", "numline", [{ p: "Gambar himpunan $-2 < x \\le 3$.", lo: -5, hi: 5, ok: [[-2, 3, false, true]] }]),
    Q("t_layers.8", "graph", [{ p: "Ketuk titik dengan garis singgung mendatar.", g: { x: [-3, 3], y: [-3, 3], fns: [{ e: "x^3-3x" }] }, task: { t: "x", ok: [-1, 1], tol: 0.2 } }]),
  ],
  x_opt: [Q("x_opt.1", "input", [{
    p: R`Sebuah kotak tanpa tutup beralas persegi harus memuat tepat $9\ \text{m}^3$. Bahan untuk alas dan keempat sisinya sama harganya per meter persegi. Berapa panjang sisi alas $x$ (dalam meter) supaya bahan yang dipakai paling sedikit?`,
    a: [R`\sqrt[3]{18}`], l: ["$x =$"], form: "any", bad: [["3", "p_opt", "Coba hitung luas bahannya untuk $x = 3$ dan $x = 2{,}5$. Mana yang lebih kecil?"]], w: { vals: [["A(x) =", R`x^{2} + \frac{36}{x}`], ["A'(x) =", R`2 x - \frac{36}{x^{2}}`], ["x =", R`\sqrt[3]{18}`], ["h =", R`\frac{9}{x^{2}}`]] },
    st: [{ d: "Tinggi dari volume", l: "h =", x: R`h = \frac{9}{x^2}`, a: R`\frac{9}{x^{2}}`, k: "b_lit", q: "Bagaimana volume $9$ mengikat $x$ dan $h$?", w: "Volume $x^2h = 9$ menghubungkan tinggi dengan sisi alas." },
      { d: "Luas bahan", l: "A(x) =", x: R`A(x) = x^2 + 4x \cdot \frac{9}{x^2} = x^2 + \frac{36}{x}`, a: R`x^{2} + \frac{36}{x}`, q: "Bidang apa saja yang perlu bahan?", w: "Satu alas dan empat sisi tegak, tanpa tutup." },
      { d: "Turunkan", l: "A'(x) =", x: R`A'(x) = 2x - \frac{36}{x^2}`, a: R`2 x - \frac{36}{x^{2}}`, k: "b_pow_neg", q: R`Berapa turunan $\frac{36}{x}$?`, w: R`Tulis $\frac{36}{x} = 36x^{-1}$, lalu pakai aturan pangkat.` },
      { d: "Nolkan", l: "x =", x: R`2x = \frac{36}{x^2} \;\Rightarrow\; x^3 = 18 \;\Rightarrow\; x = \sqrt[3]{18}`, a: R`\sqrt[3]{18}`, q: "Di mana turunannya nol?", w: "$A'$ berubah dari negatif ke positif di sana, jadi luasnya terkecil." }] }])],
  x_lin: [Q("x_lin.1", "input", [{ p: R`Diketahui $f(x) = \sin 2x$ dan $g(x) = kx - x^2$. Tentukan $k$ supaya $(f - g)'(0) = 0$.`, a: ["2"], l: ["$k =$"], w: { vals: [["k =", "2"]] }, st: [{ d: "Turunkan", l: "(f-g)' =", x: R`(f-g)'(x) = 2\cos 2x - k + 2x`, q: "Apa turunan masing-masing?", w: "Turunan selisih adalah selisih turunan." }, { d: "Masukkan $x = 0$", l: "k =", x: "2 - k = 0 \\;\\Rightarrow\\; k = 2", a: "2", w: "$\\cos 0 = 1$." }] as Step[] }])],
};
export const l: Record<string, Lesson> = {
  t_chain: { idea: "Turunkan luarnya, biarkan dalamnya, lalu kalikan dengan turunan dalamnya.", rule: R`\frac{d}{dx}f(g(x)) = f'(g(x))\cdot g'(x)`, ex: "t_chain.1", trap: R`Lupa mengalikan dengan turunan dalamnya: turunan $\sin(3x)$ bukan $\cos(3x)$.`,
    g: { x: [-3, 3], y: [-2, 2], fns: [{ e: R`\sin(a x)` }], sliders: [{ n: "a", min: 1, max: 4, step: 0.5, v: 2 }], tangent: { fn: 0, at: "0" } } },
  t_pow: { idea: "Pangkat turun menjadi pengali, lalu pangkatnya berkurang satu.", rule: R`\frac{d}{dx}x^n = n\,x^{n-1}`, ex: "t_pow.1", trap: "Turunan $5$ adalah $0$, bukan $5$." },
  a_fr_add: { idea: "Samakan penyebut dulu. Sesudah itu hanya pembilang yang dijumlah.", rule: R`\frac{a}{b} + \frac{c}{d} = \frac{ad + bc}{bd}`, ex: "a_fr_add.1", trap: R`Penyebut tidak ikut dijumlah: $\frac12 + \frac13$ bukan $\frac25$.` },
};
const N = (id: string, title: string, en: string, topic: string, qs: string[], req: string[] = []) => ({ id, strand: "T", title, en, topic, req, lv: 5.5, conf: [], core: false, les: l[id] ? 1 : undefined, qs: qs.map((k) => { const x = q[id][+k - 1]; return [`${id}.${k}`, x.kind, x.v.length, 4, 1]; }) });
export function graph(x: any) {
  x.strands.push({ id: "T", title: "Turunan", en: "Derivatives" });
  x.nodes.push(N("t_pow", "Aturan pangkat", "Power rule", "deriv_rules", ["1"]), N("t_sincos", "Turunan sinus dan kosinus", "Derivatives of sine and cosine", "deriv_trig", []), N("t_prod", "Aturan hasil kali", "Product rule", "deriv_rules", []), N("t_quot", "Aturan hasil bagi", "Quotient rule", "deriv_rules", []),
    N("t_layers", "Fungsi luar dan dalam", "Outer and inner function", "chain", ["1", "2", "3", "4", "5", "6", "7", "8"]), N("t_chain", "Aturan rantai", "Chain rule", "chain", ["1"], ["t_pow", "t_layers"]), N("t_implicit", "Turunan implisit", "Implicit differentiation", "implicit", ["1"], ["t_chain"]), N("p_opt", "Masalah maksimum dan minimum", "Optimisation problems", "optim", []));
  for (const n of x.nodes) if (l[n.id]) n.les = 1;
  const e = (id: string, uses: string[]) => ({ id, topics: ["optim"], uses, pts: 3, qs: [[`${id}.1`, "input", 1, 0, 1]] });
  x.exams = [e("x_opt", ["p_opt", "t_quot"]), e("x_lin", ["t_chain", "t_pow"])];
  x.quizzes = [{ id: "k1", title: "Kuis 1", en: "Quiz 1", min: 50, items: ["x_lin", "x_opt", "x_lin"], topics: ["chain"], course: "MA1101", kind: "kuis" }];
  return x;
}
