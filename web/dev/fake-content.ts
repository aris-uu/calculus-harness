// Dev only: course skills, papers and questions as they will look once the content files exist. Titles are placeholders.
// topic | skill id: Indonesian: English: needs
const COURSE = String.raw`
limit|l_idea:Arti limit:Meaning of a limit:c_read c_fn|l_onesided:Limit sepihak:One-sided limits:l_idea c_pw_g|l_laws:Sifat-sifat limit:Limit laws:l_idea|l_subst:Substitusi langsung:Direct substitution:l_laws c_fn_eval|l_factor:Limit dengan pemfaktoran:Limits by factoring:l_subst b_rat_simp|l_conj:Limit dengan bentuk sekawan:Limits with conjugates:l_subst b_conj|l_frac:Limit pecahan bersusun:Limits of complex fractions:l_subst b_rat_complex|l_pw:Limit fungsi sepotong-sepotong:Limits of piecewise functions:l_onesided c_pw
limit_def|l_def:Definisi limit dengan ε dan δ:The ε–δ definition:l_idea b_abs_ineq
limit_trig|l_squeeze:Teorema apit:Squeeze theorem:l_laws|l_sinx:Limit sin x / x:Limit of sin x / x:l_squeeze d_trig_fn|l_trig2:Limit trigonometri lainnya:Other trigonometric limits:l_sinx d_double
limit_inf|l_atinf:Limit untuk x menuju tak hingga:Limits as x goes to infinity:l_laws c_ha|l_infinite:Limit yang bernilai tak hingga:Infinite limits:l_onesided c_va|l_asym:Asimtot dari limit:Asymptotes from limits:l_atinf l_infinite
cont|l_cont:Kekontinuan di satu titik:Continuity at a point:l_subst|l_cont_pw:Membuat fungsi kontinu:Making a function continuous:l_cont l_pw b_sys2|l_ivt:Teorema nilai antara:Intermediate value theorem:l_cont
deriv_def|t_idea:Turunan sebagai laju dan kemiringan:The derivative as rate and slope:c_avg l_idea|t_notation:Yang diminta f′, d/dx, dan dy/dx:What f′, d/dx and dy/dx ask for:t_idea|t_def:Turunan dari definisinya:Derivatives from the definition:t_idea c_dq l_factor|t_at:Turunan di satu titik:Derivative at a point:t_notation c_fn_eval|t_diffable:Kapan fungsi punya turunan:When a function has a derivative:t_def l_cont
deriv_rules|t_pow:Aturan pangkat:Power rule:t_notation b_exp_radx|t_lin:Turunan jumlah dan kelipatan:Sums and constant multiples:t_pow|t_prod:Aturan hasil kali:Product rule:t_lin b_polymul|t_quot:Aturan hasil bagi:Quotient rule:t_lin b_rat_add|t_tangent:Garis singgung:Tangent lines:t_at c_line_pt
deriv_trig|t_sincos:Turunan sin dan cos:Derivatives of sin and cos:t_lin d_trig_fn|t_trig4:Turunan tan, sec, csc, dan cot:Derivatives of tan, sec, csc and cot:t_sincos t_quot
chain|t_layers:Fungsi luar dan fungsi dalam:Outer and inner function:c_decomp c_comp_f|t_chain:Aturan rantai:Chain rule:t_layers t_pow t_sincos|t_chain_pow:Pangkat dari fungsi trigonometri:Powers of trig functions:t_chain d_trig_pow|t_chain3:Aturan rantai tiga lapis:Chain rule with three layers:t_chain_pow c_decomp3|t_chain_mix:Aturan rantai dengan hasil kali dan hasil bagi:Chain rule with products and quotients:t_chain t_prod t_quot
higher|t_high:Turunan kedua dan seterusnya:Second and higher derivatives:t_lin|t_motion:Kecepatan dan percepatan:Velocity and acceleration:t_high c_slope_mean
implicit|t_implicit:Turunan implisit:Implicit differentiation:t_chain b_formula2|t_implicit2:Turunan kedua secara implisit:Second derivative implicitly:t_implicit t_quot
related|t_rel_setup:Menyusun persamaan laju yang berkaitan:Setting up related rates:c_model d_sim_var|t_related:Laju yang berkaitan:Related rates:t_rel_setup t_implicit
linapprox|t_linapprox:Hampiran linear:Linear approximation:t_tangent a_sqrt_est|t_diff:Diferensial dan perkiraan galat:Differentials and error:t_linapprox a_pct_change
extrema|p_crit:Titik kritis:Critical points:t_lin b_poly_roots|p_absmax:Maksimum dan minimum di selang tertutup:Extrema on a closed interval:p_crit|p_mono:Kapan fungsi naik dan turun:Where a function rises and falls:p_crit b_ineq_poly|p_first:Uji turunan pertama:First derivative test:p_mono|p_concave:Kecekungan dan titik belok:Concavity and inflection:t_high b_ineq_poly|p_second:Uji turunan kedua:Second derivative test:p_concave p_crit
sketch|p_open:Ekstrem di selang terbuka:Extrema on open intervals:p_first|p_sketch:Sketsa grafik lengkap:Full curve sketch:p_first p_concave c_poly_g
optim|p_opt_model:Menyusun model optimasi:Modelling an optimisation problem:c_model_c d_surf|p_opt:Menyelesaikan masalah optimasi:Solving an optimisation problem:p_opt_model p_open b_exp_neg
mvt|p_rolle:Teorema Rolle:Rolle's theorem:t_at l_cont|p_mvt:Teorema nilai rata-rata:Mean value theorem:p_rolle c_avg
antideriv|p_anti:Antiturunan fungsi pangkat:Antiderivatives of powers:t_pow b_exp_fr_ops|p_anti_trig:Antiturunan trigonometri:Antiderivatives of trig functions:p_anti t_trig4|p_anti_gen:Aturan pangkat yang diperumum:Generalised power rule:p_anti t_chain
ode|p_ivp:Masalah nilai awal:Initial value problems:p_anti|p_sep:Persamaan diferensial terpisah:Separable equations:p_ivp b_formula2
riemann|i_sigma_area:Luas dengan jumlah persegi panjang:Area with rectangles:f_sigma_f d_area|i_def:Integral tentu sebagai limit:The definite integral as a limit:i_sigma_area l_atinf|i_geom:Integral sebagai luas:Integrals as areas:i_def d_circ|i_prop:Sifat-sifat integral tentu:Properties of definite integrals:i_def
ftc|i_ftc1:Turunan dari integral:Derivative of an integral:i_def t_notation|i_ftc1_chain:Turunan integral dengan batas berupa fungsi:Derivative of an integral with variable limits:i_ftc1 t_chain|i_ftc2:Menghitung integral tentu:Evaluating definite integrals:i_ftc1 p_anti
subst|i_sub:Substitusi:Substitution:p_anti_gen c_decomp|i_sub_def:Substitusi pada integral tentu:Substitution in definite integrals:i_sub i_ftc2|i_sym:Integral fungsi genap dan ganjil:Integrals of even and odd functions:i_ftc2 c_even
mvtint|i_mvt:Nilai rata-rata fungsi:Average value of a function:i_ftc2
numint|i_trap:Aturan trapesium:Trapezoidal rule:i_sigma_area|i_simpson:Aturan Simpson:Simpson's rule:i_trap
area|i_area:Luas antara dua kurva:Area between two curves:i_ftc2 c_meet|i_area_y:Luas dengan irisan mendatar:Area with horizontal slices:i_area c_inv_f
volume|i_disk:Metode cakram:Disk method:i_ftc2 b_sq|i_washer:Metode cincin:Washer method:i_disk i_area|i_shell:Metode kulit tabung:Shell method:i_area d_vol_cyl|i_slice:Volume dari irisan:Volumes by slicing:i_disk d_sim_var
arclen|i_arclen:Panjang kurva:Arc length:i_ftc2 b_rad_simp
work|i_work_spring:Kerja pada pegas:Work on a spring:i_ftc2|i_work_pump:Kerja memompa air:Work pumping water:i_slice a_proportion
mass|i_mass1:Pusat massa titik-titik pada garis:Centre of mass on a line:a_fr_complex|i_mass2:Pusat massa lamina:Centre of mass of a lamina:i_mass1 i_area
lnexp|x_ln_d:Turunan ln x:Derivative of ln x:t_chain e_log_exp|x_ln_int:Integral yang menghasilkan ln:Integrals that give ln:x_ln_d i_sub|x_logdiff:Penurunan logaritmik:Logarithmic differentiation:x_ln_d t_implicit|x_inv:Fungsi invers dan kemonotonan:Inverse functions and monotonicity:c_inv_g p_mono|x_inv_d:Turunan fungsi invers:Derivative of an inverse function:x_inv t_chain|x_exp_d:Turunan eˣ:Derivative of eˣ:t_chain e_exp_g|x_exp_int:Integral eˣ:Integral of eˣ:x_exp_d i_sub|x_gen_exp:Fungsi eksponen dengan bilangan pokok a:Exponentials with base a:x_exp_d e_base|x_gen_log:Logaritma dengan bilangan pokok a:Logarithms with base a:x_ln_d e_base|x_powtower:Turunan f(x) pangkat g(x):Derivative of f(x) to the power g(x):x_logdiff
growth|x_growth:Pertumbuhan dan peluruhan eksponensial:Exponential growth and decay:x_exp_d e_app p_sep|x_cooling:Hukum pendinginan Newton:Newton's law of cooling:x_growth
ode1|x_ode1:Persamaan linear orde satu:First-order linear equations:x_exp_int p_ivp
invtrig|x_invtrig:Invers fungsi trigonometri:Inverse trig functions:d_inv_c|x_invtrig_d:Turunan invers trigonometri:Derivatives of inverse trig functions:x_invtrig t_chain|x_invtrig_int:Integral yang menghasilkan invers trigonometri:Integrals that give inverse trig:x_invtrig_d i_sub b_q_csq
hyper|x_hyp:Fungsi sinh dan cosh:sinh and cosh:e_log_exp|x_hyp_d:Turunan sinh dan cosh:Derivatives of sinh and cosh:x_hyp x_exp_d|x_hyp_inv:Invers sinh dan cosh:Inverse sinh and cosh:x_hyp b_q_sub`;
const STRANDS = [["L", "Limit dan kekontinuan", "Limits and continuity"], ["T", "Turunan", "Derivatives"], ["P", "Penggunaan turunan", "Uses of derivatives"], ["I", "Integral", "Integrals"], ["X", "Fungsi transenden", "Transcendental functions"]];

const st = (...s: [string, string, string?, string?, string?][]) => s.map(([d, x, k, q, w]) => ({ d, x, ...(k ? { k } : {}), ...(q ? { q } : {}), ...(w ? { w } : {}) }));
const chainSteps = st(["Fungsi dalam", "u = 3x^2", "c_decomp", "Apa yang dimasukkan ke dalam $\\sin$?", "$\\sin$ menerima satu masukan. Masukannya di sini $3x^2$."], ["Turunan dalam", "u' = 6x", "t_pow", "Berapa turunan $3x^2$?", "Aturan pangkat."],
  ["Turunan luar", "\\cos(3x^2)", "t_sincos", "Turunan $\\sin u$ terhadap $u$?", "Isinya tidak berubah saat luarnya diturunkan."], ["Kalikan", "y' = 6x\\cos(3x^2)", "t_chain", "Bagaimana kedua turunan digabung?", "Laju luar dikali laju dalam."]);
interface Q { id: string; kind: string; space: number; v: any[] }
const input = (id: string, p: string, a: string[], more: object = {}, second = p): Q => ({ id, kind: "input", space: 60, v: [{ p, a, l: ["$y' =$"], st: chainSteps, ...more }, { p: second, a, l: ["$y' =$"], st: chainSteps, ...more }] });
const CURVE = { x: [-4, 4], y: [-2, 6], fns: [{ e: "x^{2}/2" }], sliders: [{ n: "a", min: -3, max: 3, step: 0.1, v: 1 }], tangent: { fn: 0, at: "a" } };
/** Questions with real mathematics for the skills that the screens show most; others get a plain one. */
const QUESTIONS: Record<string, Q[]> = {
  t_chain: [input("t_chain.1", "Turunkan $y = \\sin(3x^2)$.", ["6 x \\cos(3x^{2})"], {}, "Turunkan $y = \\cos(5x^3)$."), { id: "t_chain.2", kind: "mc", space: 12, v: [{ p: "Turunan $\\sqrt{1+x^2}$ adalah", o: ["$\\dfrac{x}{\\sqrt{1+x^2}}$", "$\\dfrac{1}{2\\sqrt{1+x^2}}$", "$\\dfrac{1}{2\\sqrt{2x}}$"], msg: "Turunan dalamnya $2x$, dan 2 saling menghapus." }] }],
  t_pow: [input("t_pow.1", "Turunkan $y = \\dfrac{1}{x^3}$.", ["-3 x^{-4}"])],
  b_exp_neg: [input("b_exp_neg.1", "Tulis $x^{-3}$ sebagai pecahan.", ["\\frac{1}{x^{3}}"], { l: undefined })],
  t_quot: [input("t_quot.1", "Turunkan $y = \\dfrac{x^2+1}{3x-2}$.", ["\\frac{3x^{2}-4x-3}{(3x-2)^{2}}"])],
  t_chain_pow: [input("t_chain_pow.1", "Turunkan $y = \\cos^3(4x^2 - 2x)$.", ["-3(8x-2)\\cos^{2}(4x^{2}-2x)\\sin(4x^{2}-2x)"])],
};
const plain = (id: string): Q[] => [input(`${id}.1`, "Tentukan turunan $y = x^2\\cos x$ di $x = \\pi$.", ["-2\\pi"], { l: ["$y'(\\pi) =$"] }, "Tentukan turunan $y = x^3\\sin x$ di $x = \\pi$.")];
const LESSONS: Record<string, any> = {
  t_chain: { idea: "Turunkan luarnya, biarkan dalamnya, lalu kalikan dengan turunan dalamnya.", rule: "\\frac{d}{dx}f(g(x)) = f'(g(x))\\cdot g'(x)", ex: "t_chain.1", trap: "Lupa mengalikan dengan turunan dalamnya: $\\sin(3x)$ bukan menjadi $\\cos(3x)$." },
  t_idea: { idea: "Turunan di satu titik adalah kemiringan garis singgung di titik itu: seberapa cepat $y$ berubah tepat di sana.", rule: "f'(a) = \\lim_{h\\to 0}\\frac{f(a+h)-f(a)}{h}", g: CURVE, ex: "t_idea.1", trap: "Membaca nilai fungsi, bukan kemiringannya: $f(1)$ dan $f'(1)$ menjawab dua pertanyaan berbeda." },
};
const lesson = (id: string) => LESSONS[id] ?? { idea: "Ubah dulu ke bentuk pangkat, turunkan suku demi suku, lalu rapikan.", rule: "\\frac{d}{dx}x^n = n x^{n-1}", ex: `${id}.1`, trap: "Mengurangi pangkat negatif: $-3 - 1 = -4$, bukan $-2$." };

const EXAMS: [id: string, topics: string, uses: string, p: string, a: string][] = [
  ["x_q1_1", "limit", "l_factor b_rat_simp", "Hitung $\\displaystyle\\lim_{x\\to 3}\\frac{x^2-9}{x^2-5x+6}$.", "6"],
  ["x_q1_2", "limit", "l_conj b_conj", "Hitung $\\displaystyle\\lim_{x\\to 0}\\frac{\\sqrt{x+4}-2}{x}$.", "\\frac14"],
  ["x_q1_3", "limit_inf", "l_atinf l_asym", "Tentukan semua asimtot grafik $\\displaystyle f(x)=\\frac{2x^2-1}{x^2-4}$.", "y = 2"],
  ["x_q1_4", "cont", "l_cont_pw l_pw", "Tentukan $a$ agar $f(x)=\\begin{cases}ax+1,&x<2\\\\x^2-a,&x\\ge 2\\end{cases}$ kontinu di $x=2$.", "1"],
  ["x_q2_1", "chain", "t_chain t_at c_fn_eval", "Diberikan $f(x)=\\sin 2x$ dan $g(x)=kx-x^2$. Tentukan $k$ agar $(f-g)'(0)=0$.", "2"],
  ["x_q2_2", "chain", "t_chain_pow t_chain3 c_decomp3", "Tentukan turunan $y=\\cos^3(4x^2-2x)$.", "-3(8x-2)\\cos^2(4x^2-2x)\\sin(4x^2-2x)"],
  ["x_q2_3", "implicit", "t_implicit t_implicit2 t_quot", "Kurva $y^2+2y=x^2$ melalui titik $(\\sqrt3,\\,1)$. Tentukan $y'$ dan $y''$ di titik itu.", "\\frac{\\sqrt3}{2}"],
  ["x_q2_4", "sketch", "p_mono p_concave p_sketch", "Buat sketsa grafik $y=x^3-3x^2-9x+5$ lengkap dengan titik ekstrem dan titik belok.", "(-1,\\,10)"],
  ["x_q2_5", "optim", "p_opt_model p_opt b_exp_neg", "Sebuah kotak tanpa tutup beralas persegi harus memuat 9 m³. Tentukan ukurannya agar bahan yang dipakai sesedikit mungkin.", "\\sqrt[3]{18}"],
];
const PAPERS = [
  { id: "k1", title: "Kuis 1", en: "Quiz 1", min: 50, items: ["x_q1_1", "x_q1_2", "x_q1_3", "x_q1_4"], topics: ["limit", "limit_inf", "cont"], course: "MA1101", kind: "kuis" },
  { id: "k2", title: "Kuis 2", en: "Quiz 2", min: 50, items: ["x_q2_1", "x_q2_2", "x_q2_3", "x_q2_4", "x_q2_5"], topics: ["chain", "implicit", "sketch", "optim"], course: "MA1101", kind: "kuis" },
  { id: "uts25", title: "UTS 2025/2026", en: "Midterm 2025/2026", min: 120, items: ["x_q1_1", "x_q1_3", "x_q1_4", "x_q2_1", "x_q2_2", "x_q2_3", "x_q2_4", "x_q2_5"], topics: ["limit", "limit_inf", "limit_trig", "cont", "deriv_def", "deriv_rules", "deriv_trig", "chain", "implicit", "related", "extrema", "sketch", "optim"], course: "MA1101", kind: "uts" },
];

export const FILES: Record<string, any> = {};
export function augment(g: any) {
  if (g.nodes.some((n: any) => n.topic)) return g; // real course content is there
  const own: any[] = [];
  g.strands.push(...STRANDS.map(([id, title, en]) => ({ id, title, en })));
  const strand: Record<string, string> = { l: "L", t: "T", p: "P", i: "I", x: "X" };
  let i = 0;
  for (const line of COURSE.trim().split("\n")) {
    const [topic, ...sk] = line.split("|");
    for (const s of sk) { const [id, title, en, req] = s.split(":"); own.push({ id, strand: strand[id[0]], title, en, req: req.split(" ").filter((r) => own.some((o) => o.id === r) || g.nodes.some((n: any) => n.id === r)), lv: 5 + i++ / 40, conf: [], core: false, topic, les: 1, qs: [[`${id}.1`, "input", 60, 0, 1]] }); }
  }
  g.nodes.push(...own);
  g.exams = EXAMS.map(([id, topics, uses]) => ({ id, topics: topics.split(" "), uses: uses.split(" "), pts: 3, qs: [[`${id}.1`, "input", 40, 0, 1]] }));
  g.quizzes = PAPERS;
  for (const n of own) { FILES[`q/${n.id}.json`] = QUESTIONS[n.id] ?? plain(n.id); FILES[`l/${n.id}.json`] = lesson(n.id); }
  for (const [id, , , p, a] of EXAMS) FILES[`q/${id}.json`] = [{ id: `${id}.1`, kind: "input", space: 40, v: [{ p, a: [a], st: chainSteps }] }];
  return g;
}
export const sample = (skill: string) => (QUESTIONS[skill] ?? FILES[`q/${skill}.json`] ?? plain(skill))[0].v[0];
