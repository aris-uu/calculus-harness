"""Exam problems and papers for MA1101 (docs/CONTENT.md, exam() and quiz() in dsl.py). Every step names its skill: it is where a lost mark sends the student.
In questions with several answer boxes, a listed mistake must differ from every right answer, because the checker compares it with each box."""
from dsl import *

ANY = dict(form="any")

# ==================== Latihan kuis turunan ====================
exam("k19_1", "deriv_rules deriv_trig chain", "b_dist_sub b_param t_lin t_chain t_at d_axis b_eq1", 3)
q(r"Diketahui $f(x) = \sin(#a#x)$ dan $g(x) = kx - #b*x**2#$. Tentukan $k$ supaya $(f - g)'(0) = #d#$.", "a-d",
  {"1-d": ("t_chain", r"Turunan $\sin(#a#x)$ belum lengkap. Isi $\sin$ adalah $#a#x$, bukan $x$."),
   "d-a": ("b_eq1", r"Turunannya benar. Selesaikan lagi $#a# - k = #d#$."),
   "0": ("t_at", r"Turunkan dulu, baru isi $x = 0$. Kalau $x = 0$ diisi lebih dulu, $k$ hilang dan tidak ada yang bisa dicari.")},
  labels=["$k =$"], work=work(vals={"f'(x)": "a*cos(a*x)", "g'(x)": "k-2*b*x", "(f - g)(x)": "sin(a*x)-k*x+b*x**2", "(f - g)'(x)": "a*cos(a*x)-k+2*b*x"}, solve=("k", ["a-d"])),
  steps=[S("Tulis selisihnya", r"(f - g)(x) = \sin(#a#x) - kx + #b*x**2#", "b_dist_sub", ask=r"Berapa $f(x) - g(x)$?", why=r"Tanda minus mengenai kedua suku $g$, jadi $-(-#b*x**2#) = +#b*x**2#$."),
         S("Turunkan", l="(f - g)'(x) =", a="a*cos(a*x)-k+2*b*x", skill="t_chain", ask=r"Berapa turunannya terhadap $x$?", why=r"$k$ konstanta, jadi turunan $kx$ adalah $k$. Turunan $\sin(#a#x)$ mendapat faktor $#a#$."),
         S("Isi $x = 0$", r"(f - g)'(0) = #a#\cos 0 - k + 0 = #a# - k", "t_at", ask=r"Berapa turunan itu di $x = 0$?", why=r"$\cos 0 = 1$."),
         S("Selesaikan untuk $k$", r"#a# - k = #d# \;\Rightarrow\; k = #a-d#", "b_eq1", l="k =", a="a-d", ask=r"Persamaan apa yang harus dipenuhi $k$?", why=r"Soal meminta $(f - g)'(0) = #d#$.")],
  a="2..6", b="1..4", d=[0, 2, 3], where="a>d and a!=2*d-1", first=dict(a=2, b=1, d=0))

exam("k19_2", "deriv_trig chain", "d_trig_pow c_decomp3 t_chain_pow t_sincos t_chain3 t_pow", 3)
q(r"Turunkan $y = \cos^{#n#}(#a#x^2 - #b#x)$.", "-n*(2*a*x-b)*cos(a*x**2-b*x)**(n-1)*sin(a*x**2-b*x)",
  {"n*cos(2*a*x-b)**(n-1)": ("t_chain3", r"$#2*a#x - #b#$ memang turunan isinya. Apakah ia mengganti isi $\cos$, atau mengalikan? Turunan $\cos$ sendiri juga belum muncul."),
   "n*(2*a*x-b)*cos(a*x**2-b*x)**(n-1)": ("t_sincos", r"Lapis terluar dan terdalam benar. Lapis tengah, $\cos$, juga punya turunan."),
   "-n*cos(a*x**2-b*x)**(n-1)*sin(a*x**2-b*x)": ("t_chain3", r"Dua lapis benar. Isi $\cos$, yaitu $#a#x^2 - #b#x$, juga punya turunan."),
   "n*(2*a*x-b)*cos(a*x**2-b*x)**(n-1)*sin(a*x**2-b*x)": ("t_sincos", r"Ketiga lapis ada. Periksa tanda turunan $\cos$."),
   "-n*(2*a*x-b)*sin(a*x**2-b*x)**(n-1)": ("t_chain_pow", r"Saat pangkatnya diturunkan, isinya tetap $\cos$. $\sin$ muncul sebagai faktor tersendiri.")},
  labels=["$y' =$"], work=work(vals={"y": "cos(a*x**2-b*x)**n", "y'": "-n*(2*a*x-b)*cos(a*x**2-b*x)**(n-1)*sin(a*x**2-b*x)"}),
  steps=[S("Tulis lapisannya", r"y = \left[\cos(#a#x^2 - #b#x)\right]^{#n#}", "d_trig_pow", ask=r"Apa arti $\cos^{#n#}(\ldots)$?", why=r"Dari luar: pangkat $#n#$, lalu $\cos$, lalu $#a#x^2 - #b#x$."),
         S("Turunkan pangkatnya", r"#n#\left[\cos(#a#x^2 - #b#x)\right]^{#n-1#}", "t_chain_pow", ask="Berapa turunan lapis terluar?", why="Isinya disalin tanpa diubah."),
         S("Turunkan cos", r"-\sin(#a#x^2 - #b#x)", "t_sincos", ask="Berapa turunan lapis tengah?", why=r"Turunan $\cos u$ adalah $-\sin u$. Isinya tetap."),
         S("Turunkan isinya", l="u' =", a="2*a*x-b", skill="t_pow", ask=r"Berapa turunan $#a#x^2 - #b#x$?", why="Aturan pangkat."),
         S("Kalikan ketiganya", r"y' = -#n#(#2*a#x - #b#)\cos^{#n-1#}(#a#x^2 - #b#x)\sin(#a#x^2 - #b#x)", "t_chain3", l="y' =", a="-n*(2*a*x-b)*cos(a*x**2-b*x)**(n-1)*sin(a*x**2-b*x)", ask="Bagaimana ketiga turunan digabung?", why="Aturan rantai: turunan tiap lapis dikalikan.")],
  n="3..5", a="2..5", b="2..5", first=dict(n=3, a=4, b=2), **ANY)

exam("k19_3", "implicit higher", "t_implicit t_implicit2 b_formula2 t_quot a_sqrt b_rat_complex", 3)
q(r"Kurva $y^2 + #2*b*y# = x^2$ melalui titik $\left(#sqrt(s*s+2*b*s)#, #s#\right)$. Tentukan $y'$ dan $y''$ di titik itu.", ["sqrt(s*s+2*b*s)/(s+b)", "Rational(b*b,(s+b)**3)"],
  {"s/sqrt(s*s+2*b*s)": ("t_notation", r"$\frac{dy}{dx}$ adalah satu lambang: kemiringan di titik itu, bukan $y$ dibagi $x$. Cari dulu rumusnya dari persamaan kurva."),
   "sqrt(s*s+2*b*s)/s": ("t_implicit", r"$#2*b*y#$ juga harus diturunkan terhadap $x$. Hasilnya memuat $y'$."),
   "Rational((s+b)**2-(s*s+2*b*s)**2,(s+b)**3)": ("a_sqrt", r"Periksa $\left(#sqrt(s*s+2*b*s)#\right)^2$. Kuadrat dan akarnya saling menghapus."),
   "Rational(s*s,s*s+2*b*s)": ("t_implicit2", r"$y''$ bukan kuadrat dari $y'$, melainkan turunan dari rumus $y'$. Turunkan $\frac{x}{y + #b#}$ dulu, baru isi titiknya."),
   "Rational(1,s+b)": ("t_implicit2", r"Untuk $y''$, penyebut $y + #b#$ juga berubah terhadap $x$. Pakai aturan hasil bagi.")},
  labels=["$y' =$", "$y'' =$"], work=work(curve="y**2+2*b*y-x**2"),
  steps=[S("Turunkan kedua ruas", r"2yy' + #2*b#y' = 2x", "t_implicit", ask=r"Berapa turunan tiap suku terhadap $x$?", why=r"$y$ bergantung pada $x$, jadi setiap turunan suku $y$ membawa $y'$."),
         S("Pisahkan $y'$", r"y' = \frac{2x}{2y + #2*b#} = \frac{x}{y + #b#}", "b_formula2", ask=r"Bagaimana mengeluarkan $y'$ dari kedua suku?", why=r"$y'(2y + #2*b#) = 2x$, lalu bagi."),
         S("Isi titiknya", l="y' =", a="sqrt(s*s+2*b*s)/(s+b)", skill="t_at", ask=r"Berapa $y'$ di titik itu?", why=r"$x = #sqrt(s*s+2*b*s)#$ dan $y + #b# = #s+b#$."),
         S("Turunkan sekali lagi", r"y'' = \frac{1\cdot(y + #b#) - x\cdot y'}{(y + #b#)^2}", "t_quot", ask=r"Aturan apa untuk $\frac{x}{y + #b#}$?", why=r"Pembilang dan penyebutnya sama-sama bergantung pada $x$."),
         S("Isi titik dan $y'$", r"y'' = \frac{#s+b# - #sqrt(s*s+2*b*s)#\cdot #sqrt(s*s+2*b*s)/(s+b)#}{#(s+b)**2#}", "t_implicit2", ask=r"Nilai apa saja yang dimasukkan?", why=r"$\left(#sqrt(s*s+2*b*s)#\right)^2 = #s*s+2*b*s#$, jadi hasil kalinya $#Rational(s*s+2*b*s,s+b)#$."),
         S("Sederhanakan", l="y'' =", a="Rational(b*b,(s+b)**3)", skill="b_rat_complex", ask="Berapa hasil akhirnya?", why=r"$#s+b# - #Rational(s*s+2*b*s,s+b)# = #Rational(b*b,s+b)#$, lalu dibagi $#(s+b)**2#$.")],
  s="1..3", b="1..4", first=dict(s=1, b=1), **ANY)

exam("k19_4", "sketch extrema", "t_lin p_crit b_q_fac p_mono p_first p_concave p_sketch b_eval_neg", 3)
q(r"Sketsalah $y = #x**3-3*p*x**2+3*(p*p-m*m)*x+c#$ dengan turunan. Untuk sketsa itu, tuliskan titik maksimum lokal, titik minimum lokal, dan titik beloknya.",
  ["p-m", "p**3-3*p*m*m+c+2*m**3", "p+m", "p**3-3*p*m*m+c-2*m**3", "p", "p**3-3*p*m*m+c"],
  {"-p-m": ("b_zero", r"Faktornya $(x #+-(p+m)#)$. Untuk $x$ berapa faktor itu nol?"),
   "c": ("p_crit", r"$#c#$ adalah titik potong dengan sumbu-$y$, yaitu nilai di $x = 0$. Di sana turunannya belum tentu nol."),
   "p**3-3*p*m*m+c+2*m**3+6*p*(p-m)**2": ("b_eval_neg", r"Hitung lagi $y(#p-m#)$. $(#p-m#)^2$ positif, jadi suku $x^2$ bernilai $#-3*p*(p-m)**2#$.")},
  labels=[r"$x_{\text{maks}} =$", r"$y_{\text{maks}} =$", r"$x_{\min} =$", r"$y_{\min} =$", r"$x_{\text{belok}} =$", r"$y_{\text{belok}} =$"],
  let=dict(F="x**3-3*p*x**2+3*(p*p-m*m)*x+c"), work=work(vals={"y": "F", "y'": "3*(x-p+m)*(x-p-m)", "y''": "6*x-6*p"}, solve=("x", ["p-m", "p+m"])),
  steps=[S("Turunkan", l="y' =", a="3*x**2-6*p*x+3*(p*p-m*m)", skill="t_lin", ask=r"Di mana grafik naik dan turun? Mulai dari apa?", why=r"Tanda $y'$ menentukan naik dan turunnya grafik."),
         S("Cari titik kritis", r"3(#x-(p-m)#)(#x-(p+m)#) = 0", "b_q_fac", l="y' =", a="3*(x-p+m)*(x-p-m)", ask=r"Kapan $y' = 0$?", why=r"Keluarkan $3$ dulu, lalu faktorkan. Titik kritisnya $x = #p-m#$ dan $x = #p+m#$."),
         S("Periksa tanda $y'$", r"y' > 0 \text{ untuk } x < #p-m#, \quad y' < 0 \text{ di antaranya}, \quad y' > 0 \text{ untuk } x > #p+m#", "p_first", ask="Mana yang maksimum dan mana yang minimum?", why=r"Naik lalu turun: maksimum di $#p-m#$. Turun lalu naik: minimum di $#p+m#$."),
         S("Hitung kedua nilainya", r"y(#p-m#) = #p**3-3*p*m*m+c+2*m**3#, \quad y(#p+m#) = #p**3-3*p*m*m+c-2*m**3#", "b_eval_neg", ask="Berapa tinggi kedua titik itu?", why=r"Isikan ke $y$, bukan ke $y'$."),
         S("Turunan kedua", r"y'' = #6*x-6*p# = 0 \;\Rightarrow\; x = #p#", "p_concave", l="x =", a="p", ask="Di mana kecekungannya berubah?", why=r"$y'' < 0$ di kiri dan $y'' > 0$ di kanan, jadi di sana ada titik belok."),
         S("Tinggi titik belok", l="y(#p#) =", a="p**3-3*p*m*m+c", skill="p_sketch", ask="Berapa tinggi titik beloknya?", why=r"Untuk fungsi pangkat tiga, titik belok tepat di tengah kedua titik ekstrem. Itu bisa dipakai untuk memeriksa.")],
  p=[1, 2, -1, -2], m="1..3", c="1..6",
  where="p<m and not {c, -p-m, p**3-3*p*m*m+c+2*m**3+6*p*(p-m)**2} & {p-m, p+m, p, p**3-3*p*m*m+c, p**3-3*p*m*m+c+2*m**3, p**3-3*p*m*m+c-2*m**3} and c not in (-p-m, p**3-3*p*m*m+c+2*m**3+6*p*(p-m)**2)",
  first=dict(p=1, m=2, c=5))

exam("k19_5", "optim extrema", "c_model_c d_surf p_opt_model p_opt t_pow a_cbrt b_formula", 3)
q(r"Sebuah kotak tanpa tutup dengan alas persegi harus bervolume $#V# \text{ m}^3$. Berapa ukuran kotak yang membutuhkan bahan paling sedikit? Tulis nilai eksak dalam meter.", ["(2*V)**Rational(1,3)", "Rational(V,4)**Rational(1,3)"],
  {"V**Rational(1,3)": ("d_surf", r"Itu ukuran terbaik untuk kotak yang bertutup. Kotak ini hanya punya satu alas dan empat sisi."),
   "(4*V)**Rational(1,3)": ("b_eq_frac", r"Persamaannya benar: $2x = \frac{#4*V#}{x^2}$. Berapa $x^3$?"),
   "sqrt(2*V)": ("b_exp_quot", r"Kalikan $2x = \frac{#4*V#}{x^2}$ dengan $x^2$. Pangkat berapa yang muncul di kiri?")},
  labels=["sisi alas $x =$", "tinggi $h =$"], work=work(vals={"h": "V/x**2", "A": "x**2+4*V/x", "A'": "2*x-4*V/x**2"}, solve=("x", ["(2*V)**Rational(1,3)"])),
  steps=[S("Tulis kendalanya", r"x^2h = #V# \;\Rightarrow\; h = \frac{#V#}{x^2}", "c_model_c", ask="Besaran apa yang tidak boleh berubah?", why=r"Volumenya harus tetap $#V#$. Yang boleh diubah hanya bentuk kotaknya."),
         S("Tulis tujuannya", r"A = x^2 + 4xh", "d_surf", ask="Besaran apa yang dibuat sekecil mungkin?", why="Bahan = luas satu alas ditambah empat sisi tegak. Tidak ada tutup."),
         S("Jadikan satu variabel", r"A = x^2 + \frac{#4*V#}{x}", "p_opt_model", l="A(x) =", a="x**2+4*V/x", ask=r"Bagaimana menghilangkan $h$?", why=r"$4x\cdot\frac{#V#}{x^2} = \frac{#4*V#}{x}$, dengan $x > 0$."),
         S("Turunkan", r"A' = 2x - \frac{#4*V#}{x^2}", "t_pow", l="A'(x) =", a="2*x-4*V/x**2", ask=r"Berapa $A'(x)$?", why=r"$\frac{#4*V#}{x} = #4*V#x^{-1}$."),
         S("Selesaikan $A' = 0$", r"2x^3 = #4*V# \;\Rightarrow\; x = \sqrt[3]{#2*V#}", "a_cbrt", l="x =", a="(2*V)**Rational(1,3)", ask=r"Berapa $x$?", why=r"Kalikan kedua ruas dengan $x^2$."),
         S("Pastikan minimum", r"A'' = 2 + \frac{#8*V#}{x^3} > 0", "p_opt", ask="Mengapa ini minimum, bukan maksimum?", why=r"$A$ cekung ke atas untuk semua $x > 0$, dan titik kritisnya hanya satu."),
         S("Hitung tingginya", r"h = \frac{#V#}{x^2} = \frac{x}{2} = \sqrt[3]{#Rational(V,4)#}", "b_formula", l="h =", a="Rational(V,4)**Rational(1,3)", ask=r"Berapa $h$?", why=r"$x^3 = #2*V#$, jadi $\frac{#V#}{x^2} = \frac{x^3}{2x^2} = \frac{x}{2}$.")],
  V=[9, 4, 32, 108, 3, 5, 6, 7, 10, 12, 14, 15, 18, 20], first=dict(V=9), **ANY)

quiz("kuis-19-okt", "Latihan kuis turunan", "Practice quiz on derivatives", 50, "k19_1 k19_2 k19_3 k19_4 k19_5", "deriv_rules deriv_trig chain implicit higher extrema sketch optim")

# ==================== Latihan kuis 1: minggu 1-5 ====================
exam("lk1_1", "reals ineq", "b_ineq_rat b_rat_add b_sign b_dist_sub b_ineq_not", 3)
numline(r"Tandai himpunan penyelesaian $\dfrac{#x+a#}{#x-b#} \geq 2$.", [("b", "a+2*b", "(]")], lo=-6, hi=12,
  steps=[S("Pindahkan semua ke kiri", r"\frac{#x+a#}{#x-b#} - 2 \geq 0", "b_ineq_rat", ask=r"Mengapa tidak langsung dikalikan dengan $#x-b#$?", why=r"Tanda $#x-b#$ belum diketahui. Kalau negatif, arah pertidaksamaannya berbalik."),
         S("Satukan penyebutnya", r"\frac{#x+a# - 2(#x-b#)}{#x-b#} = \frac{#a+2*b# - x}{#x-b#} \geq 0", "b_rat_add", ask="Bagaimana kedua suku digabung?", why=r"Minus mengenai seluruh $2(#x-b#)$."),
         S("Cari titik batas", r"x = #a+2*b# \text{ (pembilang nol)}, \quad x = #b# \text{ (penyebut nol)}", "b_sign", ask="Di mana tandanya bisa berubah?", why="Di nol pembilang dan nol penyebut."),
         S("Periksa tandanya", r"#b# < x \leq #a+2*b#", "b_ineq_not", ask=r"Di selang mana pecahannya positif atau nol?", why=r"Di antara kedua titik itu pembilang dan penyebut sama-sama positif. $x = #b#$ tidak ikut karena penyebutnya nol, $x = #a+2*b#$ ikut karena nilainya tepat $0$.")],
  a="1..5", b=[-2, -1, 1, 2, 3], where="a+b>0 and a+2*b!=0")

exam("lk1_2", "limit", "b_conj l_conj b_fac_ds l_subst b_diffsq", 3)
q(r"Tentukan $\displaystyle\lim_{x \to #a#} \frac{\sqrt{#x+c*c-a#} - #c#}{x^2 - #a*a#}$.", "Rational(1,4*a*c)",
  {"0": ("l_subst", r"Pembilangnya memang menuju $0$, tetapi penyebutnya juga. Bentuk $\frac{0}{0}$ belum memberi jawaban."),
   "Rational(1,2*c)": ("b_fac_ds", r"Setelah $x - #a#$ tercoret, penyebutnya masih memuat $x + #a#$."),
   "Rational(1,2*a)": ("b_conj", r"Bentuk sekawan yang dikalikan ke pembilang juga masuk ke penyebut, dan nilainya di $x = #a#$ adalah $#2*c#$."),
   "Rational(c,2*a)": ("b_conj", r"Faktor $\sqrt{#x+c*c-a#} + #c#$ berada di penyebut, dan nilainya $#2*c#$.")},
  work=work(limit=("(sqrt(x+c*c-a)-c)/(x**2-a*a)", "x", "a")),
  steps=[S("Coba substitusi", r"\frac{#c# - #c#}{#a*a# - #a*a#} = \frac{0}{0}", "l_subst", ask=r"Apa yang terjadi kalau $x = #a#$ langsung diisi?", why="Bentuk tak tentu, jadi pecahannya harus diubah dulu."),
         S("Kalikan sekawannya", r"\frac{(#x+c*c-a#) - #c*c#}{(x^2 - #a*a#)\left(\sqrt{#x+c*c-a#} + #c#\right)}", "b_conj", ask="Bagaimana menghilangkan akar di pembilang?", why=r"$(\sqrt{u} - #c#)(\sqrt{u} + #c#) = u - #c*c#$."),
         S("Faktorkan", r"\frac{x - #a#}{(x - #a#)(x + #a#)\left(\sqrt{#x+c*c-a#} + #c#\right)}", "b_fac_ds", ask="Faktor apa yang sama di atas dan di bawah?", why=r"Pembilangnya menjadi $x - #a#$, dan $x^2 - #a*a#$ selisih kuadrat."),
         S("Coret", r"\frac{1}{(x + #a#)\left(\sqrt{#x+c*c-a#} + #c#\right)}", "l_conj", ask=r"Mengapa $x - #a#$ boleh dicoret?", why=r"Pada limit, $x$ mendekati $#a#$ tetapi tidak sama dengan $#a#$."),
         S("Isi $x = #a#$", r"\frac{1}{#2*a#\cdot #2*c#} = #Rational(1,4*a*c)#", "l_subst", a="Rational(1,4*a*c)", ask="Berapa limitnya sekarang?", why=r"$#a# + #a# = #2*a#$ dan $#c# + #c# = #2*c#$.")],
  a="1..5", c="2..5", where="c*c!=a and a!=c and 2*a!=c")

exam("lk1_3", "cont limit_trig", "l_cont_pw l_sinx l_onesided b_sys c_pw", 3)
q(r"Fungsi $f$ didefinisikan oleh $f(x) = \begin{cases} \dfrac{\sin(#a#x)}{x}, & x < 0 \\ mx + n, & 0 \leq x \leq #c# \\ x^2, & x > #c# \end{cases}$. Tentukan $n$ dan $m$ supaya $f$ kontinu di semua $x$.", ["a", "Rational(c*c-a,c)"],
  {"0": ("l_sinx", r"$\frac{\sin(#a#x)}{x}$ berbentuk $\frac{0}{0}$ di $x = 0$. Limitnya bukan $0$."),
   "1": ("l_sinx", r"$\frac{\sin u}{u} \to 1$ kalau penyebutnya sama dengan isinya. Di sini isinya $#a#x$, penyebutnya $x$."),
   "Rational(c*c+a,c)": ("b_eq2", r"Dari $#c#m + #a# = #c*c#$, pindahkan $#a#$. Bagaimana tandanya?")},
  labels=["$n =$", "$m =$"], work=work(solve=("m", ["Rational(c*c-a,c)"])),
  steps=[S("Limit kiri di 0", r"\lim_{x \to 0^-}\frac{\sin(#a#x)}{x} = #a#\cdot\lim_{x \to 0^-}\frac{\sin(#a#x)}{#a#x} = #a#", "l_sinx", ask=r"Berapa limit $f$ dari kiri di $x = 0$?", why=r"Kalikan atas dan bawah dengan $#a#$ supaya penyebutnya sama dengan isi $\sin$."),
         S("Samakan di 0", l="n =", a="a", skill="l_cont_pw", ask=r"Berapa $f(0)$, dan harus sama dengan apa?", why=r"$f(0) = m\cdot 0 + n = n$. Kontinu berarti limitnya sama dengan nilainya."),
         S("Samakan di $#c#$", r"#c#m + n = #c#^2 = #c*c#", "l_onesided", ask=r"Syarat apa yang berlaku di $x = #c#$?", why=r"Limit dari kiri memakai $mx + n$, limit dari kanan memakai $x^2$."),
         S("Selesaikan", l="m =", a="Rational(c*c-a,c)", skill="b_eq2", ask=r"Berapa $m$ kalau $n = #a#$?", why=r"$#c#m = #c*c# - #a#$.")],
  a="2..7", c="2..5", where="c*c!=a and c*c-a!=c and c*c+a!=a*c and c*c-a!=a*c")

exam("lk1_4", "deriv_def", "c_fn_xh b_rat_add t_def b_dist_sub b_rat_cancel", 3)
q(r"Diketahui $f(x) = \dfrac{#c#}{#x+a#}$. Dengan definisi turunan, sederhanakan $\dfrac{f(x + h) - f(x)}{h}$ sampai $h$ di penyebut tercoret, lalu tentukan $f'(x)$.", ["-c/((x+h+a)*(x+a))", "-c/(x+a)**2"],
  {"c/((x+h+a)*(x+a))": ("b_dist_sub", r"Periksa tandanya: $(#x+a#) - (x + h #+a#)$ menyisakan $-h$."),
   "c/(x+a)**2": ("b_dist_sub", r"Periksa tandanya: $(#x+a#) - (x + h #+a#)$ menyisakan $-h$."),
   "-c*h/((x+h+a)*(x+a))": ("a_fr_div", r"Pembilangnya benar, tetapi semuanya masih dibagi $h$."),
   "c/h**2": ("c_fn_xh", r"$f(x + h) - f(x)$ tidak sama dengan $f(h)$. Ganti setiap $x$ di rumus $f$ dengan $x + h$.")},
  labels=[r"$\dfrac{f(x + h) - f(x)}{h} =$", "$f'(x) =$"],
  work=work({'f(x)': 'c/(x+a)', 'f(x+h)': 'c/(x+h+a)', 'D_h': '-c/((x+h+a)*(x+a))', "f'(x)": '-c/(x+a)**2'}),
  steps=[S("Tulis $f(x + h)$", r"f(x + h) = \frac{#c#}{x + h #+a#}", "c_fn_xh", ask=r"Apa arti $f(x + h)$?", why=r"Setiap $x$ diganti dengan $x + h$."),
         S("Samakan penyebut", r"f(x + h) - f(x) = \frac{#c#(#x+a#) - #c#(x + h #+a#)}{(x + h #+a#)(#x+a#)}", "b_rat_add", ask="Bagaimana kedua pecahan dikurangkan?", why="Penyebut bersamanya hasil kali kedua penyebut."),
         S("Sederhanakan pembilang", r"\frac{-#c#h}{(x + h #+a#)(#x+a#)}", "b_dist_sub", ask="Apa yang tersisa di pembilang?", why=r"Semua suku tanpa $h$ saling menghapus."),
         S("Bagi dengan $h$", l=r"\frac{f(x + h) - f(x)}{h} =", a="-c/((x+h+a)*(x+a))", skill="b_rat_cancel", ask=r"Apa yang tercoret?", why=r"$h \neq 0$ selama limitnya belum diambil."),
         S("Ambil limitnya", l="f'(x) =", a="-c/(x+a)**2", skill="t_def", ask=r"Apa yang terjadi kalau $h \to 0$?", why=r"$x + h #+a#$ menuju $#x+a#$.")],
  c="2..7", a=[-3, -2, -1, 1, 2, 3, 4], **ANY)

exam("lk1_5", "implicit coords", "t_implicit t_prod b_formula2 t_tangent c_line_pt", 3)
q(r"Tentukan persamaan garis singgung kurva $x^2 + xy + y^2 = #r[0]**2+r[0]*r[1]+r[1]**2#$ di titik $(#r[0]*1#, #r[1]*1#)$.", "r[1]-Rational(2*r[0]+r[1],r[0]+2*r[1])*(x-r[0])",
  {"r[1]-Rational(2*r[0],2*r[1]+r[0])*(x-r[0])": ("t_prod", r"$xy$ adalah hasil kali. Turunannya $y + xy'$, dua suku."),
   "r[1]+Rational(2*r[0]+r[1],r[0]+2*r[1])*(x-r[0])": ("b_formula2", r"Garisnya melalui titik yang benar. Periksa tanda saat memindahkan suku tanpa $y'$."),
   "-Rational(2*r[0]+r[1],r[0]+2*r[1])*x+r[1]": ("c_line_pt", r"Kemiringannya benar. Apakah garis ini melalui $(#r[0]*1#, #r[1]*1#)$? Isi $x = #r[0]*1#$.")},
  labels=["$y =$"], work=work(curve="x**2+x*y+y**2-(r[0]**2+r[0]*r[1]+r[1]**2)"),
  steps=[S("Turunkan kedua ruas", r"2x + (y + xy') + 2yy' = 0", "t_implicit", ask=r"Berapa turunan tiap suku terhadap $x$?", why=r"$xy$ memakai aturan hasil kali, $y^2$ memakai aturan rantai. Ruas kanan konstanta."),
         S("Pisahkan $y'$", r"y' = -\frac{2x + y}{x + 2y}", "b_formula2", ask=r"Suku mana yang memuat $y'$?", why=r"$y'(x + 2y) = -(2x + y)$."),
         S("Isi titiknya", l="m =", a="-Rational(2*r[0]+r[1],r[0]+2*r[1])", skill="t_at", ask="Berapa kemiringannya di titik itu?", why=r"$2x + y = #2*r[0]+r[1]#$ dan $x + 2y = #r[0]+2*r[1]#$."),
         S("Tulis garisnya", r"y #+-r[1]*1# = #-Rational(2*r[0]+r[1],r[0]+2*r[1])#(x #+-r[0]*1#)", "c_line_pt", l="y =", a="r[1]-Rational(2*r[0]+r[1],r[0]+2*r[1])*(x-r[0])", ask="Garis lewat satu titik dengan kemiringan itu: apa persamaannya?", why=r"$y - y_1 = m(x - x_1)$.")],
  r=[(1, 1), (2, 1), (1, 2), (1, -1), (3, -1), (-1, 3), (2, -3), (-3, 2), (1, 3), (3, 1), (4, -1), (3, -2), (-2, 3), (-2, 4), (4, -3)], **ANY)

quiz("latihan-kuis-1", "Latihan kuis 1", "Practice quiz 1", 50, "lk1_1 lk1_2 lk1_3 lk1_4 lk1_5", "reals ineq coords limit limit_trig cont deriv_def implicit")

# ==================== Latihan kuis 2: minggu 6-11 ====================
exam("lk2_1", "related", "d_vol_cyl d_sim_var t_rel_setup t_related t_chain b_eq1", 3)
q(r"Tangki berbentuk kerucut terbalik dengan jari-jari atas $#R# \text{ m}$ dan tinggi $#k*R# \text{ m}$. Air masuk dengan laju $#c# \text{ m}^3$ per menit. Seberapa cepat permukaan air naik ketika kedalamannya $#s# \text{ m}$? Jawab dalam meter per menit.", "k*k*c/(pi*s*s)",
  {"c/(pi*R*R)": ("d_sim_var", r"Jari-jari permukaan air bukan $#R#$, kecuali kalau tangkinya penuh. Pakai kesebangunan."),
   "3*k*k*c/(pi*s**3)": ("t_related", r"Itu dari $\frac{V}{t}$, bukan dari turunannya. Turunkan $V$ terhadap $t$ dulu, baru isi $h = #s#$."),
   "3*k*k*c/(pi*s*s)": ("t_pow", r"Hampir. Turunan $h^3$ memberi faktor $3$ yang mencoret $\frac{1}{3}$ dari rumus volume."),
   "c/(pi*s*s)": ("d_sim_var", r"Kamu memakai $r = h$. Di tangki ini $\frac{r}{h} = \frac{#R#}{#k*R#}$.")},
  labels=[r"$\dfrac{dh}{dt} =$"], work=work(vals={"V": "pi*h**3/(3*k*k)", r"\frac{dh}{dt}": "k*k*c/(pi*s*s)"}),
  steps=[S("Hubungkan $V$, $r$, dan $h$", r"V = \frac{1}{3}\pi r^2h", "d_vol_cyl", ask="Rumus apa yang menghubungkan volume dan kedalaman air?", why=r"Air di dalam tangki juga berbentuk kerucut, dengan $r$ dan $h$ yang berubah."),
         S("Hilangkan $r$", r"\frac{r}{h} = \frac{#R#}{#k*R#} \;\Rightarrow\; r = \frac{h}{#k#}", "d_sim_var", ask=r"Bagaimana $r$ bergantung pada $h$?", why="Kerucut air sebangun dengan tangkinya."),
         S("Tulis $V$ dalam $h$", r"V = \frac{\pi h^3}{#3*k*k#}", "t_rel_setup", l="V =", a="pi*h**3/(3*k*k)", ask=r"Berapa $V$ kalau hanya memuat $h$?", why=r"$\frac{1}{3}\pi\left(\frac{h}{#k#}\right)^2h$."),
         S("Turunkan terhadap $t$", r"\frac{dV}{dt} = \frac{\pi h^2}{#k*k#}\cdot\frac{dh}{dt}", "t_related", ask="Bagaimana kedua laju berhubungan?", why=r"$h$ bergantung pada $t$, jadi aturan rantai memberi faktor $\frac{dh}{dt}$."),
         S("Isi dan selesaikan", r"#c# = \frac{#s*s#\pi}{#k*k#}\cdot\frac{dh}{dt}", "b_eq1", l=r"\frac{dh}{dt} =", a="k*k*c/(pi*s*s)", ask=r"Nilai apa yang dimasukkan sekarang?", why=r"$\frac{dV}{dt} = #c#$ dan $h = #s#$. Angka diisi setelah menurunkan, bukan sebelumnya.")],
  k="2..3", R="2..4", s="2..6", c="2..5", where="s<k*R and s!=R", **ANY)

exam("lk2_2", "ode antideriv", "p_sep p_anti p_ivp b_formula", 3)
q(r"Selesaikan $\dfrac{dy}{dx} = #2*m*x#y^2$ dengan $y(0) = \dfrac{1}{#b#}$.", "1/(b-m*x**2)",
  {"1/(b+m*x**2)": ("b_exp_neg", r"$\int y^{-2}\,dy = -y^{-1}$. Ke mana tanda minusnya?"),
   "Rational(1,b)-1/(m*x**2)": ("b_formula", r"$C$ berada di dalam penyebut. Kebalikan dari jumlah bukan jumlah kebalikannya."),
   "m*x**2+Rational(1,b)": ("p_sep", r"$y^2$ di ruas kanan bukan konstanta. Pindahkan ke ruas yang memuat $dy$ sebelum mengintegralkan.")},
  labels=["$y =$"], work=work(vals={"y": "1/(b-m*x**2)", r"-\frac{1}{y}": "m*x**2-b", r"\frac{1}{y}": "b-m*x**2"}),
  steps=[S("Pisahkan variabel", r"\frac{dy}{y^2} = #2*m*x#\,dx", "p_sep", ask=r"Bagaimana mengumpulkan $y$ di satu ruas dan $x$ di ruas lain?", why=r"Bagi dengan $y^2$. Ini boleh karena $y(0) \neq 0$."),
         S("Integralkan", r"-\frac{1}{y} = #m*x**2# + C", "p_anti", ask="Berapa antiturunan kedua ruas?", why=r"$\int y^{-2}\,dy = \frac{y^{-1}}{-1}$."),
         S("Pakai syarat awal", r"-#b# = 0 + C", "p_ivp", l="C =", a="-b", ask=r"Berapa $C$?", why=r"Di $x = 0$, $\frac{1}{y} = #b#$."),
         S("Selesaikan untuk $y$", r"\frac{1}{y} = #b# - #m*x**2# \;\Rightarrow\; y = \frac{1}{#b# - #m*x**2#}", "b_formula", l="y =", a="1/(b-m*x**2)", ask=r"Bagaimana mendapatkan $y$?", why=r"Balik kedua ruas setelah mengubah tanda. Selang solusi yang memuat nol adalah $|x|<\sqrt{#b/m#}$ karena penyebut nol di kedua ujung.")],
  m="1..5", b="2..7", **ANY)

exam("lk2_3", "ftc", "i_ftc1_chain i_def t_chain t_at a_sqrt i_ftc1", 3)
q(r"Diketahui $F(x) = \displaystyle\int_1^{x^{#n#}} \sqrt{t^2 + #b#}\,dt$. Tentukan $F(1)$ dan $F'(1)$.", ["0", "n*sqrt(1+b)"],
  {"sqrt(1+b)": ("i_ftc1_chain", r"Batas atasnya $x^{#n#}$, bukan $x$. Turunannya ikut dikalikan."),
   "n*1/sqrt(1+b)": ("i_ftc1", r"Teorema dasar kalkulus: integrannya langsung diisi dengan batas atas, tidak diturunkan dulu."),
   "n": ("i_ftc1", r"Turunan batas atasnya benar. Kalikan dengan integran yang diisi batas atas.")},
  labels=["$F(1) =$", "$F'(1) =$"], work=work(vals={"F'(x)": "n*x**(n-1)*sqrt(x**(2*n)+b)", "F'(1)": "n*sqrt(1+b)"}),
  steps=[S("Hitung $F(1)$", r"F(1) = \int_1^{1} \sqrt{t^2 + #b#}\,dt = 0", "i_def", l="F(1) =", a="0", ask=r"Berapa batas atasnya saat $x = 1$?", why="Kedua batasnya sama, jadi tidak ada luas."),
         S("Fungsi dalam", l="u =", a="x**n", skill="t_layers", ask="Apa yang menjadi batas atas?", why=r"$F$ adalah komposisi: $x$ masuk ke $u$, lalu $u$ menjadi batas integral."),
         S("Teorema dasar", r"\frac{dF}{du} = \sqrt{u^2 + #b#}", "i_ftc1", ask=r"Berapa turunan $\int_1^{u} g(t)\,dt$ terhadap $u$?", why=r"Hasilnya $g(u)$. Batas bawah yang konstan tidak berpengaruh."),
         S("Aturan rantai", r"F'(x) = \sqrt{x^{#2*n#} + #b#}\cdot #n*x**(n-1)#", "i_ftc1_chain", l="F'(x) =", a="n*x**(n-1)*sqrt(x**(2*n)+b)", ask=r"Apa yang masih harus dikalikan?", why=r"$\frac{du}{dx} = #n*x**(n-1)#$."),
         S("Isi $x = 1$", r"F'(1) = #n#\sqrt{#1+b#}", "t_at", l="F'(1) =", a="n*sqrt(1+b)", ask=r"Berapa $F'(1)$?", why=r"$\sqrt{#1+b#} = #sqrt(1+b)#$.")],
  n="2..5", b=[3, 8, 15, 24], where="n*n!=1+b")

exam("lk2_4", "subst", "i_sub i_sub_def b_exp_fr_eval i_ftc2 p_anti", 3)
q(r"Hitung $\displaystyle\int_0^{#r[0]*1#} #c*x#\sqrt{x^2 + #r[1]**2#}\,dx$.", "c*Rational(r[2]**3-r[1]**3,3)",
  {"c*Rational(r[2]**3,3)": ("i_sub_def", r"Di $x = 0$, $u = #r[1]**2#$, bukan $0$. Batas bawahnya masih menyumbang."),
   "2*c*Rational(r[2]**3-r[1]**3,3)": ("i_sub", r"$du = 2x\,dx$, jadi $x\,dx = \frac{1}{2}\,du$. Ke mana faktor $\frac{1}{2}$?"),
   "c*Rational(2*r[0]**3+3*r[1]*r[0]**2,6)": ("b_rad_sum", r"$\sqrt{x^2 + #r[1]**2#}$ tidak sama dengan $x + #r[1]*1#$. Coba $x = #r[0]*1#$."),
   "Rational(c,3)*r[0]**Rational(3,2)": ("i_sub_def", r"Batas $0$ dan $#r[0]*1#$ milik $x$. Berapa $u$ di kedua batas itu?")},
  work=work(integral=("c*x*sqrt(x**2+r[1]**2)", "x", "0", "r[0]*1")),
  steps=[S("Pilih $u$", l="u =", a="x**2+r[1]**2", skill="i_sub", ask="Turunan bagian mana yang muncul di luar akar?", why=r"Turunan isi akar adalah $2x$."),
         S("Cari $du$", r"du = 2x\,dx \;\Rightarrow\; #c*x#\,dx = #c/2#\,du", "i_sub", ask=r"$#c*x#\,dx$ sama dengan berapa $du$?", why=r"Setengah dari $#c#$."),
         S("Ganti batasnya", r"x = 0 \to u = #r[1]**2#, \quad x = #r[0]*1# \to u = #r[2]**2#", "i_sub_def", ask=r"Berapa $u$ di kedua batas?", why=r"$#r[0]**2# + #r[1]**2# = #r[2]**2#$."),
         S("Integralkan", r"#c/2#\int_{#r[1]**2#}^{#r[2]**2#} u^{1/2}\,du = #c/2#\cdot\frac{2}{3}\Big[u^{3/2}\Big]_{#r[1]**2#}^{#r[2]**2#}", "p_anti", ask=r"Apa antiturunan $u^{1/2}$?", why=r"Pangkatnya naik menjadi $\frac{3}{2}$, lalu dibagi $\frac{3}{2}$."),
         S("Hitung", r"#Rational(c,3)#\left(#r[2]*1#^3 - #r[1]*1#^3\right)", "b_exp_fr_eval", a="c*Rational(r[2]**3-r[1]**3,3)", ask=r"Berapa $#r[2]**2#^{3/2}$ dan $#r[1]**2#^{3/2}$?", why=r"Akar dulu, baru pangkat tiga: $#r[2]**3#$ dan $#r[1]**3#$.")],
  r=[(3, 4, 5), (4, 3, 5), (6, 8, 10), (8, 6, 10)], c=[6, 12, 18])

exam("lk2_5", "area", "c_meet b_q_fac i_area i_ftc2 c_g_basic", 3)
q(r"Tentukan absis kedua titik potong kurva $y = x^2$ dan garis $y = #(p+r)*x-p*r#$, urut dari kiri, lalu luas daerah di antaranya.", ["p", "r", "Rational((r-p)**3,6)"],
  {"-Rational((r-p)**3,6)": ("i_area", r"Luas tidak mungkin negatif. Kurva mana yang di atas? Isi satu nilai $x$ di antara kedua titik potong."),
   "Rational(r**3-p**3,3)": ("i_area", r"Itu luas di bawah parabola saja. Daerahnya terletak di antara dua kurva."),
   "Rational((r-p)**3,3)": ("i_ftc2", r"Titik potongnya benar. Hitung lagi antiturunannya: $\int x^2\,dx = \frac{x^3}{3}$ dan $\int x\,dx = \frac{x^2}{2}$.")},
  labels=["$x_1 =$", "$x_2 =$", "$L =$"], work=work(solve=("x", ["p", "r"])),
  steps=[S("Samakan kedua kurva", r"x^2 = #(p+r)*x-p*r# \;\Rightarrow\; #x**2-(p+r)*x+p*r# = 0", "c_meet", ask="Di mana kedua grafik bertemu?", why=r"Di titik potong, nilai $y$ keduanya sama."),
         S("Faktorkan", r"(#x-p#)(#x-r#) = 0 \;\Rightarrow\; x = #p# \text{ atau } x = #r#", "b_q_fac", ask="Berapa kedua akarnya?", why=r"Jumlahnya $#p+r#$, hasil kalinya $#p*r#$."),
         S("Tentukan yang di atas", r"#(p+r)*x-p*r# \geq x^2 \text{ untuk } #p# \leq x \leq #r#", "i_area", ask="Kurva mana yang lebih tinggi di antara kedua titik itu?", why="Parabola yang terbuka ke atas berada di bawah tali busurnya."),
         S("Tulis integralnya", r"L = \int_{#p#}^{#r#} \left(#(p+r)*x-p*r-x**2#\right)dx", "i_area", ask="Integral apa yang memberi luasnya?", why="Atas dikurangi bawah, dari kiri ke kanan."),
         S("Hitung", l="L =", a="Rational((r-p)**3,6)", skill="i_ftc2", ask="Berapa nilainya?", why=r"Antiturunannya $#(p+r)*x**2/2-p*r*x-x**3/3#$. Cek: luas antara parabola $x^2$ dan garis selalu $\frac{(x_2 - x_1)^3}{6}$.")],
  p="-4..2", r="1..5", where="1<r-p<8 and r+p!=0 and p!=0 and 6*p!=(r-p)**3 and r**3-p**3 not in (3*p,3*r) and 2*(r**3-p**3)!=(r-p)**3 and (r-p)**3 not in (3*p,3*r) and -(r-p)**3 not in (6*p,6*r)")

quiz("latihan-kuis-2", "Latihan kuis 2", "Practice quiz 2", 50, "lk2_1 lk2_2 lk2_3 lk2_4 lk2_5", "related antideriv ode ftc subst area")

# ==================== Latihan kuis 3: minggu 12-15 ====================
exam("lk3_1", "volume", "c_meet i_washer i_shell i_ftc2 b_sq", 3)
q(r"Daerah yang dibatasi $y = #a*x#$ dan $y = #b*x**2#$ diputar mengelilingi sumbu-$x$, lalu daerah yang sama diputar mengelilingi sumbu-$y$. Tentukan kedua volumenya.", ["2*pi*a**5/(15*b**3)", "pi*a**4/(6*b**3)"],
  {"pi*a**5/(30*b**3)": ("i_washer", r"Kuadratkan tiap jari-jari dulu, baru kurangkan. $\pi(R - r)^2$ adalah luas cakram kecil, bukan luas cincin."),
   "2*a**5/(15*b**3)": ("i_washer", r"Luas cincin adalah $\pi(R^2 - r^2)$. Ke mana $\pi$?"),
   "a**4/(12*b**3)": ("i_shell", r"Itu $\int x\cdot\text{tinggi}\,dx$. Keliling kulit tabung $2\pi x$, bukan $x$.")},
  labels=["$V_x =$", "$V_y =$"], work=work(vals={"V_x": "2*pi*a**5/(15*b**3)", "V_y": "pi*a**4/(6*b**3)"}),
  steps=[S("Cari titik potong", r"#a*x# = #b*x**2# \;\Rightarrow\; x = 0 \text{ atau } x = #a/b#", "c_meet", ask="Dari mana sampai mana daerahnya?", why=r"Pindahkan ke satu ruas dan faktorkan $x$. Jangan dibagi $x$, karena $x = 0$ akan hilang."),
         S("Cincin untuk sumbu-$x$", r"V_x = \pi\int_0^{#a/b#} \left(#a**2*x**2# - #b**2*x**4#\right)dx", "i_washer", ask="Berapa jari-jari luar dan jari-jari dalamnya?", why=r"Garis berada di atas parabola pada selang itu, jadi jari-jari luarnya $#a*x#$ dan jari-jari dalamnya $#b*x**2#$. Masing-masing dikuadratkan."),
         S("Hitung $V_x$", r"V_x = \pi\left[#a**2*x**3/3# - #b**2*x**5/5#\right]_0^{#a/b#}", "i_ftc2", l="V_x =", a="2*pi*a**5/(15*b**3)", ask="Berapa nilainya?", why=r"Hasilnya $#2*a**5/(15*b**3)#\pi$."),
         S("Kulit tabung untuk sumbu-$y$", r"V_y = 2\pi\int_0^{#a/b#} x\left(#a*x# - #b*x**2#\right)dx", "i_shell", ask=r"Mengapa kulit tabung lebih mudah di sini?", why=r"Jari-jari kulitnya $x$ dan tingginya garis dikurangi parabola. Tidak perlu menulis $x$ dalam $y$."),
         S("Hitung $V_y$", r"V_y = 2\pi\left[#a*x**3/3# - #b*x**4/4#\right]_0^{#a/b#}", "i_ftc2", l="V_y =", a="pi*a**4/(6*b**3)", ask="Berapa nilainya?", why=r"Hasilnya $#a**4/(6*b**3)#\pi$.")],
  a="1..6", b="1..3", where="a%b==0 or a==1 and b==2 or a==3 and b==2 or a==2 and b==3", **ANY)

exam("lk3_2", "lnexp invtrig", "x_exp_int x_invtrig_int i_sub_def e_inv d_inv x_invtrig", 3)
q(r"Hitung $\displaystyle\int_{\ln #a#}^{\ln(#a*sqrt(3)#)} \frac{#c#e^x}{e^{2x} + #a*a#}\,dx$.", "c*pi/(12*a)",
  {"c*pi/12": ("x_invtrig_int", r"Sudutnya benar. Rumus $\tan^{-1}$ dengan $a = #a#$ masih punya faktor di depan."),
   "c*log(2)": ("x_ln_int", r"Turunan $e^{2x} + #a*a#$ adalah $2e^{2x}$, sedangkan pembilangnya $e^x$. Jadi hasilnya bukan $\ln$ dari penyebut."),
   "c*pi/(3*a)": ("i_ftc2", r"Batas bawahnya juga menyumbang: $\tan^{-1}1$ bukan $0$."),
   "Rational(15*c,a)": ("d_rad", r"Sudutnya harus dalam radian, bukan derajat.")},
  work=work(integral=("c*exp(x)/(exp(2*x)+a*a)", "x", "log(a)", "log(a*sqrt(3))")),
  steps=[S("Pilih $u$", l="u =", a="exp(x)", skill="i_sub", ask=r"Bagian mana yang turunannya ada di pembilang?", why=r"$du = e^x\,dx$ dan $e^{2x} = u^2$."),
         S("Ganti batasnya", r"x = \ln #a# \to u = #a#, \quad x = \ln(#a*sqrt(3)#) \to u = #a*sqrt(3)#", "i_sub_def", ask=r"Berapa $u$ di kedua batas?", why=r"$e^{\ln p} = p$."),
         S("Pakai rumus", r"#c#\int_{#a#}^{#a*sqrt(3)#} \frac{du}{u^2 + #a#^2} = #c/a#\left[\tan^{-1}\frac{u}{#a#}\right]_{#a#}^{#a*sqrt(3)#}", "x_invtrig_int", ask="Kuadrat ditambah konstanta: rumus mana?", why=r"$\int \frac{du}{u^2 + a^2} = \frac{1}{a}\tan^{-1}\frac{u}{a} + C$."),
         S("Hitung", r"#c/a#\left(\tan^{-1}\sqrt{3} - \tan^{-1}1\right) = #c/a#\left(\frac{\pi}{3} - \frac{\pi}{4}\right)", "x_invtrig", a="c*pi/(12*a)", ask=r"Sudut mana yang tangennya $\sqrt{3}$ dan $1$?", why=r"$\frac{\pi}{3} - \frac{\pi}{4} = \frac{\pi}{12}$.")],
  a=[2, 3, 5, 6], c="2..7", where="a!=c", **ANY)

exam("lk3_3", "growth", "x_cooling b_formula b_sq b_eq_both a_ratio b_eq_frac", 3)
q(r"Suhu sebuah benda $#R+d[0]#^\circ$C. Setelah $#h#$ menit di suatu ruangan suhunya $#R+d[0]*q#^\circ$C, dan $#h#$ menit kemudian $#R+d[0]*q**2#^\circ$C. Menurut hukum pendinginan Newton, berapa derajat Celsius suhu ruangannya?", "R",
  {"R+2*d[0]*q**2-d[0]*q": ("e_lin_exp", r"Itu menganggap suhunya turun sama banyak setiap $#h#$ menit. Yang tetap adalah perbandingan selisihnya dengan suhu ruangan."),
   "Rational((R+d[0]*q)**2,R+d[0])": ("x_cooling", r"Itu membuat perbandingan suhunya sendiri tetap. Yang perbandingannya tetap adalah $T - T_r$."),
   "0": ("x_cooling", r"$T = T_0e^{kt}$ hanya benar kalau suhu ruangannya $0$. Pakai $T - T_r$.")},
  labels=["$T_r =$"], let=dict(q="Rational(d[1],d[2])"), work=work(solve=("r", ["R"])),
  steps=[S("Tulis modelnya", r"T - T_r = (#R+d[0]# - T_r)e^{kt}", "x_cooling", ask="Besaran apa yang meluruh secara eksponensial?", why="Selisih suhu benda dengan suhu ruangan."),
         S("Bandingkan selang yang sama", r"\frac{#R+d[0]*q# - T_r}{#R+d[0]# - T_r} = \frac{#R+d[0]*q**2# - T_r}{#R+d[0]*q# - T_r}", "a_ratio", ask=r"Faktor $e^{#h#k}$ muncul dua kali. Di mana saja?", why=r"Dalam setiap $#h#$ menit, selisihnya dikali faktor yang sama."),
         S("Kali silang", r"(#R+d[0]*q# - T_r)^2 = (#R+d[0]# - T_r)(#R+d[0]*q**2# - T_r)", "b_eq_frac", ask="Bagaimana menghilangkan pecahannya?", why=r"Suku $T_r^2$ muncul di kedua ruas dan akan saling menghapus."),
         S("Jabarkan", r"#(R+d[0]*q)**2# - #2*(R+d[0]*q)#T_r = #(R+d[0])*(R+d[0]*q**2)# - #2*R+d[0]+d[0]*q**2#T_r", "b_sq", ask="Apa yang tersisa setelah dijabarkan?", why=r"$(p - T_r)^2 = p^2 - 2pT_r + T_r^2$."),
         S("Selesaikan", l="T_r =", a="R", skill="b_eq_both", ask=r"Berapa $T_r$?", why=r"$#d[0]*(1-q)**2#T_r = #R*d[0]*(1-q)**2#$. Cek: selisihnya $#d[0]*1#, #d[0]*q#, #d[0]*q**2#$ memang selalu dikali $#q#$.")],
  R=[10, 20, 25, 30], h=[5, 10], d=[(40, 1, 2), (60, 1, 2), (20, 1, 2), (45, 2, 3), (36, 2, 3), (50, 3, 5)])

exam("lk3_4", "ode1", "x_ode1_mu x_ode1 p_anti p_ivp b_rat_simp", 3)
q(r"Untuk $x > 0$, selesaikan $xy' + #n#y = #(n+m)*j*x**m#$ dengan $y(1) = #s#$.", "j*x**m+(s-j)*x**(-n)",
  {"j*x**m+s-j": ("x_ode1", r"Syarat awalnya terpenuhi, tetapi $C$ harus ikut dibagi $x^{#n#}$. Masukkan jawabanmu ke persamaannya."),
   "j*x**m+s*x**(-n)": ("p_ivp", r"Isi $x = 1$ ke jawabanmu. Apakah hasilnya $#s#$?"),
   "j*x**m+(s-j)*x**n": ("b_formula", r"Kedua ruas dibagi $x^{#n#}$. Pangkatnya menjadi bertanda apa?")},
  labels=["$y =$"], pos=True, work=work(vals={r"\mu": "x**n", "y": "j*x**m+(s-j)*x**(-n)", "C": "s-j"}),
  steps=[S("Bentuk baku", r"y' + \frac{#n#}{x}y = #(n+m)*j*x**(m-1)#", "b_rat_simp", ask=r"Bagaimana membuat koefisien $y'$ menjadi $1$?", why=r"Bagi semua suku dengan $x$."),
         S("Faktor integrasi", l=r"\mu =", a="x**n", skill="x_ode1_mu", ask=r"Berapa $e^{\int P\,dx}$?", why=r"$\int \frac{#n#}{x}\,dx = #n#\ln x$, dan $e^{#n#\ln x} = x^{#n#}$."),
         S("Kalikan", r"(x^{#n#}y)' = #(n+m)*j*x**(m+n-1)#", "x_ode1_mu", ask="Ruas kiri menjadi turunan dari apa?", why=r"Aturan hasil kali dibaca terbalik."),
         S("Integralkan", r"x^{#n#}y = #j*x**(m+n)# + C", "p_anti", ask="Berapa antiturunan ruas kanan?", why=r"$\frac{#(n+m)*j#}{#n+m#} = #j#$."),
         S("Pakai $y(1) = #s#$", r"#s# = #j# + C", "p_ivp", l="C =", a="s-j", ask=r"Berapa $C$?", why=r"Di $x = 1$ semua pangkat $x$ bernilai $1$."),
         S("Tulis solusinya", r"y = #j*x**m# + #(s-j)*x**(-n)#", "x_ode1", l="y =", a="j*x**m+(s-j)*x**(-n)", ask=r"Berapa $y$ setelah dibagi $x^{#n#}$?", why=r"$C$ ikut dibagi.")],
  n="2..4", m="1..3", j="2..4", s="4..9", where="s-j>1", **ANY)

exam("lk3_5", "hyper arclen", "x_hyp_d x_hyp i_arclen x_hyp_int e_inv", 3)
q(r"Tentukan panjang kurva $y = #a#\cosh\left(\frac{x}{#a#}\right)$ dari $x = 0$ sampai $x = #a#\ln #m#$.", "Rational(a*(m*m-1),2*m)",
  {"Rational(a*(m*m+1),2*m)": ("x_hyp", r"Itu $#a#\cosh(\ln #m#)$, tinggi kurva di ujungnya. Antiturunan $\cosh$ adalah $\sinh$."),
   "Rational(m*m-1,2*m)": ("i_sub", r"Antiturunan $\cosh\frac{x}{#a#}$ bukan $\sinh\frac{x}{#a#}$ saja. Turunkan untuk memeriksa."),
   "a*log(m)": ("i_arclen", r"Itu jarak mendatarnya. Kurvanya melengkung, jadi lebih panjang.")},
  labels=["$L =$"], work=work(vals={"y'": "sinh(x/a)", "L": "Rational(a*(m*m-1),2*m)"}, integral=("cosh(x/a)", "x", "0", "a*log(m)")),
  steps=[S("Turunkan", l="y' =", a="sinh(x/a)", skill="x_hyp_d", ask=r"Berapa $y'$?", why=r"Faktor $#a#$ di depan tercoret oleh $\frac{1}{#a#}$ dari aturan rantai."),
         S("Rumus panjang kurva", r"L = \int_0^{#a#\ln #m#} \sqrt{1 + \sinh^2\frac{x}{#a#}}\,dx", "i_arclen", ask="Integral apa yang memberi panjang kurva?", why=r"$L = \int \sqrt{1 + (y')^2}\,dx$."),
         S("Sederhanakan akarnya", r"\sqrt{1 + \sinh^2\frac{x}{#a#}} = \cosh\frac{x}{#a#}", "x_hyp", ask=r"Identitas apa yang menghilangkan akarnya?", why=r"$\cosh^2 - \sinh^2 = 1$, dan $\cosh$ selalu positif."),
         S("Integralkan", r"L = \left[#a#\sinh\frac{x}{#a#}\right]_0^{#a#\ln #m#} = #a#\sinh(\ln #m#)", "x_hyp_int", ask=r"Apa antiturunan $\cosh\frac{x}{#a#}$?", why=r"$\sinh 0 = 0$."),
         S("Hitung", r"L = \frac{#a#}{2}\left(#m# - \frac{1}{#m#}\right)", "e_inv", l="L =", a="Rational(a*(m*m-1),2*m)", ask=r"Berapa $\sinh(\ln #m#)$?", why=r"$e^{\ln #m#} = #m#$ dan $e^{-\ln #m#} = \frac{1}{#m#}$.")],
  a="2..6", m="2..5")

quiz("latihan-kuis-3", "Latihan kuis 3", "Practice quiz 3", 50, "lk3_1 lk3_2 lk3_3 lk3_4 lk3_5", "volume arclen lnexp growth ode1 invtrig hyper")

# ==================== UTS 1: minggu 1-8 ====================
exam("uts1_1", "reals ineq functions", "c_dom_mix b_abs_ineq b_rat_undef b_set b_ineq_not b_ineq c_dom_rt", 5)
numline(r"Tandai daerah asal $f(x) = \dfrac{\sqrt{|#x-a#| - #b#}}{#x-c#}$.", [(None, "a-b", "(]"), ("a+b", "c", "[)"), ("c", None, "()")], lo=-8, hi=10,
  steps=[S("Syarat akar", r"|#x-a#| - #b# \geq 0", "c_dom_rt", ask="Kapan akarnya terdefinisi?", why="Isi akar tidak boleh negatif, tetapi boleh nol."),
         S("Uraikan nilai mutlak", r"#x-a# \leq -#b# \text{ atau } #x-a# \geq #b#", "b_abs_ineq", ask=r"$|u| \geq #b#$ berarti $u$ berada di mana?", why=r"Jarak $u$ dari $0$ paling sedikit $#b#$, jadi ada dua bagian."),
         S("Selesaikan", r"x \leq #a-b# \text{ atau } x \geq #a+b#", "b_ineq", ask=r"Berapa batas untuk $x$?", why=r"Pindahkan $#-a#$ ke ruas kanan di kedua bagian."),
         S("Syarat penyebut", r"x \neq #c#", "b_rat_undef", ask="Syarat apa lagi yang dibawa pecahannya?", why="Penyebut tidak boleh nol."),
         S("Gabungkan", r"(-\infty, #a-b#] \cup [#a+b#, #c#) \cup (#c#, \infty)", "b_set", ask="Bagian mana yang memenuhi kedua syarat?", why=r"$#c#$ berada di bagian kanan, jadi di sana ada satu titik kosong.")],
  a=[-3, -2, -1, 1, 2, 3], b="1..4", c="1..8", where="c>a+b+1 and a+b!=0 and a-b!=0")

exam("uts1_2", "limit_inf limit_trig", "l_atinf b_conj b_rad_var l_trig2 l_sinx d_half", 5)
q(r"Tentukan $A = \displaystyle\lim_{x \to \infty}\left(\sqrt{x^2 + #2*a*x#} - x\right)$ dan $B = \displaystyle\lim_{x \to 0}\frac{1 - \cos(#b#x)}{x^2}$.", ["a", "Rational(b*b,2)"],
  {"0": ("l_atinf", r"$\infty - \infty$ dan $\frac{0}{0}$ adalah bentuk tak tentu. Hasilnya belum tentu $0$."),
   "2*a": ("l_atinf", r"Setelah dibagi $x$, penyebutnya $\sqrt{1 + \frac{#2*a#}{x}} + 1$. Berapa limitnya?"),
   "b*b": ("l_trig2", r"$1 + \cos(#b#x)$ di penyebut menuju $2$, bukan $1$."),
   "Rational(b,2)": ("l_sinx", r"$\frac{\sin(#b#x)}{x} \to #b#$, dan di sini ia dikuadratkan.")},
  labels=["$A =$", "$B =$"],
  work=work({'A': 'a', 'B': 'Rational(b*b,2)'}),
  steps=[S("Kalikan sekawannya", r"A = \lim_{x \to \infty}\frac{(x^2 + #2*a*x#) - x^2}{\sqrt{x^2 + #2*a*x#} + x} = \lim_{x \to \infty}\frac{#2*a*x#}{\sqrt{x^2 + #2*a*x#} + x}", "b_conj", ask=r"Bentuknya $\infty - \infty$. Bagaimana mengubahnya menjadi pecahan?", why=r"$(p - q)(p + q) = p^2 - q^2$ menghilangkan akarnya."),
         S("Bagi dengan $x$", r"A = \lim_{x \to \infty}\frac{#2*a#}{\sqrt{1 + \frac{#2*a#}{x}} + 1}", "b_rad_var", ask=r"Apa yang terjadi pada akar kalau semuanya dibagi $x$?", why=r"Untuk $x > 0$, $x = \sqrt{x^2}$, jadi pembagiannya masuk ke dalam akar sebagai $x^2$."),
         S("Ambil limitnya", l="A =", a="a", skill="l_atinf", ask=r"Berapa $\frac{#2*a#}{x}$ saat $x \to \infty$?", why=r"Penyebutnya menuju $1 + 1 = 2$."),
         S("Kalikan $1 + \\cos$", r"B = \lim_{x \to 0}\frac{\sin^2(#b#x)}{x^2\left(1 + \cos(#b#x)\right)}", "l_trig2", ask=r"Bagaimana membuat $\sin$ muncul?", why=r"$1 - \cos^2 u = \sin^2 u$."),
         S("Pisahkan faktornya", r"B = \lim_{x \to 0}\left(\frac{\sin(#b#x)}{x}\right)^2\cdot\frac{1}{1 + \cos(#b#x)}", "l_sinx", l="B =", a="Rational(b*b,2)", ask=r"Berapa limit tiap faktornya?", why=r"$\frac{\sin(#b#x)}{x} \to #b#$ dan $1 + \cos 0 = 2$.")],
  a="1..7", b="2..7", where="len({2*a, 2*b*b, b*b, b, 4*a})==5")

exam("uts1_3", "limit_def", "l_def b_abs_def f_quant b_fac_gcf", 5)
order(r"Urutkan bukti bahwa $\displaystyle\lim_{x \to #c#} (#a*x+b#) = #a*c+b#$. Ada langkah yang tidak dipakai.",
  [r"Ambil $\varepsilon > 0$ sebarang.", r"Pilih $\delta = \dfrac{\varepsilon}{#a#}$.", r"Misalkan $0 < |#x-c#| < \delta$.", r"Maka $|(#a*x+b#) - (#a*c+b#)| = |#a*x-a*c#| = #a#|#x-c#|$.", r"Karena $|#x-c#| < \delta$, hasil itu kurang dari $#a#\delta = \varepsilon$."],
  [r"Pilih $\varepsilon = \dfrac{\delta}{#a#}$.", r"Pilih $\delta = #a#\varepsilon$."],
  msg=r"$\varepsilon$ datang lebih dulu, karena $\delta$ dipilih untuk menjawabnya. Dengan $\delta = #a#\varepsilon$, selisihnya hanya dijamin kurang dari $#a*a#\varepsilon$.",
  steps=[S("Tentukan yang diberikan", r"\text{untuk setiap } \varepsilon > 0", "f_quant", ask=r"Mana yang diberikan lebih dulu, $\varepsilon$ atau $\delta$?", why=r"Definisinya: untuk setiap $\varepsilon$ ada $\delta$."),
         S("Cari $\\delta$ di kertas buram", r"|(#a*x+b#) - (#a*c+b#)| = #a#|#x-c#| < \varepsilon \iff |#x-c#| < \frac{\varepsilon}{#a#}", "b_fac_gcf", ask=r"Seberapa dekat $x$ harus ke $#c#$?", why=r"Keluarkan faktor $#a#$ dari selisihnya."),
         S("Pilih $\\delta$", r"\delta = \frac{\varepsilon}{#a#}", "l_def", ask=r"$\delta$ mana yang cukup kecil?", why=r"Di bukti, $\delta$ langsung disebut setelah $\varepsilon$."),
         S("Tulis implikasinya", r"0 < |#x-c#| < \delta \;\Rightarrow\; #a#|#x-c#| < #a#\delta = \varepsilon", "l_def", ask="Apa yang harus dibuktikan dari pilihan itu?", why=r"Bukti berjalan dari jarak $x$ ke jarak $f(x)$, bukan sebaliknya.")],
  a="2..6", b=[-5, -3, -1, 1, 2, 4], c="1..4", where="a*c+b>0")

exam("uts1_4", "cont deriv_def deriv_rules", "t_diffable l_cont_pw t_lin b_eq2", 5)
q(r"Fungsi $f(x) = \begin{cases} #x**2+p*x#, & x \leq #c# \\ ax + b, & x > #c# \end{cases}$ harus terdiferensialkan di $x = #c#$. Tentukan $a$ dan $b$.", ["2*c+p", "-c*c"],
  {"2*c": ("t_lin", r"Suku $#p*x#$ juga punya turunan."),
   "c*c+p*c": ("l_cont_pw", r"Itu nilai $f(#c#)$. Yang harus sama dengan nilai itu adalah $#c#a + b$, bukan $b$."),
   "c*c": ("b_eq2", r"Dari $#c#a + b = #c*c+p*c#$, pindahkan $#c#a$. Periksa tandanya."),
   "0": ("l_cont_pw", r"Kemiringan yang sama belum cukup. Kedua potongan juga harus bertemu di $x = #c#$.")},
  labels=["$a =$", "$b =$"],
  work=work({"f'_{-}(c)": '2*c+p', 'a': '2*c+p', 'b': '-c*c'}),
  steps=[S("Samakan nilainya", r"#c#a + b = #c**2+p*c#", "l_cont_pw", ask=r"Syarat apa yang harus dipenuhi sebelum ada turunan?", why=r"Fungsi yang terdiferensialkan pasti kontinu, jadi kedua potongan bertemu di $x = #c#$."),
         S("Turunkan tiap potongan", r"f'(x) = #2*x+p# \text{ di kiri}, \quad f'(x) = a \text{ di kanan}", "t_lin", ask="Berapa kemiringan masing-masing potongan?", why=r"Garis $ax + b$ punya kemiringan $a$ di mana-mana."),
         S("Samakan kemiringannya", l="a =", a="2*c+p", skill="t_diffable", ask=r"Apa syarat supaya grafiknya tidak patah di $x = #c#$?", why=r"Turunan dari kiri di $#c#$ adalah $2(#c#) #+p#$."),
         S("Cari $b$", r"b = #c**2+p*c# - #c#(#2*c+p#)", "b_eq2", l="b =", a="-c*c", ask=r"Berapa $b$ kalau $a$ sudah diketahui?", why=r"Masukkan $a$ ke persamaan pertama.")],
  c="1..5", p=[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], where="not {2*c, c*c+p*c, c*c, 0} & {2*c+p, -c*c} and len({2*c, c*c+p*c, c*c, 0})==4")

exam("uts1_5", "related", "d_pyth t_rel_setup t_related t_chain b_eq2", 5)
q(r"Tangga sepanjang $#r[2]*1# \text{ m}$ bersandar pada dinding tegak. Ujung bawahnya ditarik menjauhi dinding dengan laju $#Rational(v,10)# \text{ m/s}$. Misalkan $y$ tinggi ujung atasnya. Tentukan $y$ dan $\dfrac{dy}{dt}$ ketika ujung bawah berjarak $#r[0]*1# \text{ m}$ dari dinding.", ["Integer(r[1])", "-Rational(r[0]*v,10*r[1])"],
  {"Rational(r[0]*v,10*r[1])": ("t_related", r"Besarnya benar. Ujung atas bergerak turun, jadi apa tanda $\frac{dy}{dt}$?"),
   "-Rational(r[1]*v,10*r[0])": ("b_formula", r"Dari $2xx' + 2yy' = 0$, siapa yang menjadi penyebut $y'$?"),
   "-Rational(v,10)": ("t_related", r"Kedua ujung tidak bergerak sama cepat. Turunkan $x^2 + y^2 = #r[2]**2#$ terhadap $t$."),
   "Integer(r[2]-r[0])": ("d_pyth", r"Tangga, dinding, dan lantai membentuk segitiga siku-siku. Sisinya tidak bisa langsung dikurangkan.")},
  labels=["$y =$", r"$\dfrac{dy}{dt} =$"], work=work(vals={"y'": "-Rational(r[0]*v,10*r[1])"}),
  steps=[S("Hubungkan $x$ dan $y$", r"x^2 + y^2 = #r[2]**2#", "t_rel_setup", ask=r"Persamaan apa yang berlaku setiap saat?", why=r"Panjang tangga tetap $#r[2]*1#$ m, sedangkan $x$ dan $y$ berubah."),
         S("Turunkan terhadap $t$", r"2x\frac{dx}{dt} + 2y\frac{dy}{dt} = 0", "t_related", ask="Bagaimana laju kedua ujung berhubungan?", why=r"$x$ dan $y$ bergantung pada $t$, jadi keduanya memakai aturan rantai."),
         S("Cari $y$ saat itu", r"y = \sqrt{#r[2]**2# - #r[0]**2#} = #r[1]*1#", "d_pyth", l="y =", a="Integer(r[1])", ask=r"Seberapa tinggi ujung atas saat $x = #r[0]*1#$?", why="Teorema Pythagoras."),
         S("Isi dan selesaikan", r"#2*r[0]#\cdot #Rational(v,10)# + #2*r[1]#\cdot\frac{dy}{dt} = 0 \Rightarrow \frac{dy}{dt}=#-Rational(r[0]*v,10*r[1])#", "b_eq2", l=r"\frac{dy}{dt} =", a="-Rational(r[0]*v,10*r[1])", ask=r"Berapa $\frac{dy}{dt}$?", why="Hasilnya negatif karena ujung atas bergerak turun.")],
  r=[(3, 4, 5), (4, 3, 5), (6, 8, 10), (8, 6, 10), (5, 12, 13), (12, 5, 13)], v=[2, 3, 4, 5, 6], where="(r[2]-r[0])!=r[1]")

exam("uts1_6", "linapprox", "t_linapprox t_tangent t_pow b_exp_fr b_eval_fr", 5)
q(r"Tentukan hampiran linear $L(x)$ dari $f(x) = \sqrt{x}$ di $x = #n*n#$, lalu pakai untuk memperkirakan $\sqrt{#n*n+k#}$.", ["n+(x-n*n)/(2*n)", "n+Rational(k,2*n)"],
  {"n+(x-n*n)/n": ("t_pow", r"Turunan $x^{1/2}$ mendapat faktor $\frac{1}{2}$."),
   "n+Rational(k,n)": ("t_pow", r"Turunan $x^{1/2}$ mendapat faktor $\frac{1}{2}$."),
   "n+x/(2*n)": ("t_linapprox", r"Garis singgungnya harus lewat $(#n*n#, #n#)$. Pakai $x - #n*n#$, bukan $x$."),
   "sqrt(n*n+k)": ("t_linapprox", r"Itu nilai yang mau diperkirakan. Isi $x = #n*n+k#$ ke $L(x)$, bukan ke $f(x)$.")},
  labels=["$L(x) =$", r"$\sqrt{#n*n+k#} \approx$"], work=work(vals={"f'(x)": "1/(2*sqrt(x))", "L(x)": "n+(x-n*n)/(2*n)"}),
  steps=[S("Hitung nilainya", l="f(#n*n#) =", a="n", skill="a_sqrt", ask=r"Mengapa $x = #n*n#$ dipilih?", why=r"Akarnya diketahui persis, dan $#n*n+k#$ dekat dengannya."),
         S("Turunkan", r"f'(x) = \frac{1}{2\sqrt{x}}", "t_pow", l="f'(#n*n#) =", a="Rational(1,2*n)", ask=r"Berapa kemiringan grafik di $x = #n*n#$?", why=r"$\sqrt{x} = x^{1/2}$ dan $\sqrt{#n*n#} = #n#$."),
         S("Tulis garis singgungnya", r"L(x) = #n# + \frac{1}{#2*n#}(x - #n*n#)", "t_linapprox", l="L(x) =", a="n+(x-n*n)/(2*n)", ask=r"Bagaimana menulis $L(x)$ dari nilai dan kemiringan itu?", why=r"$L(x) = f(a) + f'(a)(x - a)$."),
         S("Isi $x = #n*n+k#$", r"L(#n*n+k#) = #n# #+Rational(k,2*n)#", "b_eval_fr", l=r"L(#n*n+k#) =", a="n+Rational(k,2*n)", ask="Berapa perkiraannya?", why=r"Selisih $x$-nya $#k#$. Grafik akar melengkung ke bawah garis singgung, jadi perkiraan ini sedikit terlalu besar.")],
  n="3..10", k=[-2, -1, 1, 2], **ANY)

exam("uts1_7", "sketch extrema limit_inf", "l_asym t_quot p_crit p_first p_concave p_sketch b_eval", 5)
q(r"Untuk membuat sketsa $f(x) = \dfrac{#2*m*k*x#}{x^2 + #m*m#}$, tentukan asimtot datarnya, titik maksimumnya, dan absis titik belok yang paling kanan.", ["0", "m", "k", "m*sqrt(3)"],
  {"2*m*k": ("l_atinf", r"Derajat penyebut lebih tinggi daripada pembilang. Bagi atas dan bawah dengan $x^2$."),
   "m*m": ("b_q_sqrt", r"Pembilang $f'$ nol saat $x^2 = #m*m#$. Berapa $x$?"),
   "2*k": ("b_eval", r"Di $x = #m#$ penyebutnya $#m*m# + #m*m#$, bukan $#m*m#$."),
   "3*m*m": ("b_q_sqrt", r"$f''$ nol saat $x^2 = #3*m*m#$. Berapa $x$?"),
   "-m": ("p_first", r"Di sana $f'$ berganti dari negatif ke positif. Itu minimum.")},
  labels=["asimtot $y =$", r"$x_{\text{maks}} =$", r"$y_{\text{maks}} =$", r"$x_{\text{belok}} =$"],
  work=work(vals={"f'(x)": "2*m*k*(m*m-x**2)/(x**2+m*m)**2", "f''(x)": "4*m*k*x*(x**2-3*m*m)/(x**2+m*m)**3"}, solve=("x", ["m", "-m"])),
  steps=[S("Limit di tak hingga", r"\lim_{x \to \pm\infty} f(x) = 0", "l_asym", ask=r"Ke mana $f(x)$ menuju kalau $x$ sangat besar?", why=r"Penyebutnya berderajat $2$, pembilangnya berderajat $1$."),
         S("Turunkan", r"f'(x) = \frac{#2*m*k#(x^2 + #m*m#) - #2*m*k*x#\cdot 2x}{(x^2 + #m*m#)^2} = \frac{#2*m*k#(#m*m# - x^2)}{(x^2 + #m*m#)^2}", "t_quot", ask="Aturan apa yang dipakai?", why="Aturan hasil bagi, lalu pembilangnya disederhanakan."),
         S("Cari titik kritis", r"#m*m# - x^2 = 0 \;\Rightarrow\; x = \pm #m#", "p_crit", ask=r"Kapan $f'(x) = 0$?", why=r"Penyebutnya selalu positif, jadi hanya pembilang yang menentukan."),
         S("Pilih yang maksimum", r"f' > 0 \text{ di } (-#m#, #m#), \quad f' < 0 \text{ di luarnya}", "p_first", ask="Yang mana maksimum?", why=r"Di $x = #m#$ fungsi naik lalu turun."),
         S("Hitung nilainya", r"f(#m#) = \frac{#2*m*m*k#}{#2*m*m#} = #k#", "b_eval", l="f(#m#) =", a="k", ask="Berapa tinggi titik maksimumnya?", why=r"Penyebutnya $#m*m# + #m*m#$."),
         S("Turunan kedua", r"f''(x) = \frac{#4*m*k#x(x^2 - #3*m*m#)}{(x^2 + #m*m#)^3}", "p_concave", ask=r"Di mana $f''$ berganti tanda?", why=r"Di $x = 0$ dan $x^2 = #3*m*m#$. Ketiganya titik belok."),
         S("Ambil yang paling kanan", l="x =", a="m*sqrt(3)", skill="b_rad_simp", ask=r"Berapa akar positif dari $#3*m*m#$?", why=r"$\sqrt{#3*m*m#} = #m#\sqrt{3}$.")],
  m="2..5", k="1..6", where="not {2*m*k, m*m, 2*k, 3*m*m} & {m, k} and len({2*m*k, m*m, 2*k, 3*m*m})==4")

exam("uts1_8", "mvt", "p_mvt c_avg t_lin b_q_sqrt", 5)
q(r"Diketahui $f(x) = #x**3+q*x#$ pada $[0, #b#]$. Tentukan kemiringan tali busur dari $x = 0$ ke $x = #b#$, lalu bilangan $c$ yang dijamin Teorema Nilai Rata-rata.", ["b*b+q", "b/sqrt(3)"],
  {"b**3+q*b": ("c_avg", r"Itu $f(#b#) - f(0)$. Bagi dengan panjang selangnya."),
   "Rational(b*b,3)": ("b_q_sqrt", r"Itu $c^2$. Berapa $c$?"),
   "-b/sqrt(3)": ("p_mvt", r"$c$ harus terletak di dalam $(0, #b#)$."),
   "Rational(b,2)": ("p_mvt", r"$c$ di tengah selang hanya pasti untuk fungsi kuadrat. Selesaikan $f'(c) = #b*b+q#$.")},
  labels=["kemiringan $=$", "$c =$"], work=work(vals={"f'(x)": "3*x**2+q", "f'(c)": "3*c**2+q"}, solve=("c", ["b/sqrt(3)", "-b/sqrt(3)"])),
  steps=[S("Kemiringan tali busur", r"\frac{f(#b#) - f(0)}{#b# - 0} = \frac{#b**3+q*b#}{#b#} = #b*b+q#", "c_avg", ask=r"Berapa perubahan rata-rata $f$ pada selang itu?", why=r"$f(0) = 0$."),
         S("Turunkan", l="f'(x) =", a="3*x**2+q", skill="t_lin", ask=r"Berapa $f'(x)$?", why=r"$f$ polinom, jadi kontinu dan terdiferensialkan. Syarat teoremanya terpenuhi."),
         S("Samakan", r"3c^2 #+q# = #b*b+q# \;\Rightarrow\; c^2 = \frac{#b*b#}{3}", "p_mvt", ask=r"Persamaan apa yang dipenuhi $c$?", why=r"Teorema itu menjamin ada $c$ dengan $f'(c)$ sama dengan kemiringan tali busur."),
         S("Pilih yang di dalam selang", r"c = \frac{#b#}{\sqrt{3}}", "b_q_sqrt", l="c =", a="b/sqrt(3)", ask=r"Akar mana yang terletak di $(0, #b#)$?", why=r"$-\frac{#b#}{\sqrt{3}}$ berada di luar selang.")],
  b="2..5", q=[-3, -2, -1, 1, 2, 3, 4], where="b*b+q>0 and 6*(b*b+q) not in (6*(b**3+q*b),2*b*b,3*b)", **ANY)

quiz("uts-1", "Latihan UTS 1", "Practice midterm 1", 100, "uts1_1 uts1_2 uts1_3 uts1_4 uts1_5 uts1_6 uts1_7 uts1_8", "reals ineq functions limit_def limit_inf limit_trig cont deriv_def deriv_rules related linapprox extrema sketch mvt", kind="uts")

# ==================== UTS 2: minggu 1-8 ====================
exam("uts2_1", "trigfn functions", "d_amp d_g_sin d_eq d_special_r b_eq2 b_eq1", 5)
q(r"Tinggi air di sebuah pelabuhan $H(t) = #A# + #2*B#\cos\left(#2*pi*t/P#\right)$ meter, dengan $t$ dalam jam. Tentukan tinggi maksimumnya, periodenya, dan waktu pertama ($t > 0$) saat tingginya $#A+s*B#$ meter.", ["A+2*B", "P", "Rational(P,3) if s<0 else Rational(P,6)"],
  {"2*B": ("d_amp", r"$#2*B#$ adalah amplitudo, diukur dari garis tengah $#A#$, bukan dari dasar."),
   "A+4*B": ("d_amp", r"Amplitudonya $#2*B#$. Tinggi maksimum adalah garis tengah ditambah satu amplitudo."),
   "P-(Rational(P,3) if s<0 else Rational(P,6))": ("d_eq", r"Tingginya memang $#A+s*B#$ m saat itu, tetapi sudah pernah terjadi lebih awal."),
   "Rational(P,2)": ("d_amp", r"Setelah $#Rational(P,2)#$ jam sudutnya baru $\pi$. Satu putaran penuh $2\pi$.")},
  labels=[r"$H_{\text{maks}} =$", "periode $=$", "$t =$"],
  work=work({'H_{\\max}': 'A+2*B', 'P': 'P', 't': 'Rational(P,3) if s<0 else Rational(P,6)'}),
  steps=[S("Baca garis tengah dan amplitudo", r"H_{\text{maks}} = #A# + #2*B#", "d_amp", ask=r"Berapa nilai terbesar $\cos$?", why=r"$\cos$ paling besar $1$."),
         S("Hitung periodenya", r"#2*pi*t/P# = 2\pi \;\Rightarrow\; t = #P#", "d_amp", ask="Kapan satu putaran selesai?", why=r"$\cos$ berulang setiap sudutnya bertambah $2\pi$."),
         S("Tulis persamaannya", r"#A# + #2*B#\cos\theta = #A+s*B# \;\Rightarrow\; \cos\theta = #Rational(s,2)#", "b_eq2", ask=r"Berapa $\cos\theta$ yang dibutuhkan?", why=r"$\theta = #2*pi*t/P#$."),
         S("Cari sudut pertamanya", r"\theta = #(2*pi/3) if s<0 else pi/3#", "d_eq", ask=r"Sudut positif pertama dengan cosinus $#Rational(s,2)#$?", why=r"$\cos\frac{\pi}{3} = \frac{1}{2}$ dan $\cos\frac{2\pi}{3} = -\frac{1}{2}$."),
         S("Ubah ke waktu", r"#2*pi*t/P# = #(2*pi/3) if s<0 else pi/3#", "b_eq1", l="t =", a="Rational(P,3) if s<0 else Rational(P,6)", ask=r"Berapa $t$?", why=r"Bagi sudutnya dengan $#2*pi/P#$.")],
  P=[6, 12, 18, 24], A="4..9", B="1..2", s=[-1, 1], where="A>2*B and not {2*B, A+4*B, P//2, P-(P//3 if s<0 else P//6)} & {A+2*B, P, P//3 if s<0 else P//6} and len({2*B, A+4*B, P//2, P-(P//3 if s<0 else P//6)})==4")

exam("uts2_2", "coords", "c_circle_csq c_circle c_slope c_par b_q_csq", 5)
q(r"Titik $T(#p+u[0]#, #q+u[1]#)$ terletak pada lingkaran $x^2 + y^2 #+-2*p#x #+-2*q#y #+p*p+q*q-u[0]**2-u[1]**2# = 0$. Tentukan pusat $(a, b)$, jari-jari $r$, dan kemiringan $m$ garis singgungnya di $T$.", ["p", "q", "sqrt(u[0]**2+u[1]**2)", "-Rational(u[0],u[1])"],
  {"-p": ("c_circle", r"$(x - a)^2$ dengan $a$ positif menghasilkan suku $x$ yang negatif. Periksa tanda pusatnya."),
   "u[0]**2+u[1]**2": ("c_circle", r"Itu $r^2$. Jari-jarinya akar dari bilangan itu."),
   "Rational(u[1],u[0])": ("c_par", r"Itu kemiringan jari-jari ke $T$. Garis singgung tegak lurus padanya."),
   "Rational(u[0],u[1])": ("c_par", r"Garis yang tegak lurus: kebalikan dan berlawanan tanda.")},
  labels=["$a =$", "$b =$", "$r =$", "$m =$"], work=work(curve="x**2+y**2-2*p*x-2*q*y+p*p+q*q-u[0]**2-u[1]**2"),
  steps=[S("Kelompokkan", r"(x^2 #+-2*p#x) + (y^2 #+-2*q#y) = #u[0]**2+u[1]**2-p*p-q*q#", "c_circle_csq", ask="Bagaimana melihat pusatnya dari bentuk ini?", why="Kuadratnya dilengkapkan untuk $x$ dan $y$ secara terpisah."),
         S("Lengkapkan kuadrat", r"(#x-p#)^2 + (#y-q#)^2 = #u[0]**2+u[1]**2#", "b_q_csq", ask="Berapa yang harus ditambahkan di kedua ruas?", why=r"$#p*p#$ untuk $x$ dan $#q*q#$ untuk $y$."),
         S("Baca pusat dan jari-jari", r"(a, b) = (#p#, #q#), \quad r = #sqrt(u[0]**2+u[1]**2)#", "c_circle", ask="Berapa pusat dan jari-jarinya?", why=r"Bentuk bakunya $(x - a)^2 + (y - b)^2 = r^2$."),
         S("Kemiringan jari-jari", r"\frac{#q+u[1]# - (#q#)}{#p+u[0]# - (#p#)} = #Rational(u[1],u[0])#", "c_slope", ask=r"Berapa kemiringan garis dari pusat ke $T$?", why="Selisih $y$ dibagi selisih $x$."),
         S("Ambil yang tegak lurus", l="m =", a="-Rational(u[0],u[1])", skill="c_par", ask="Apa hubungan garis singgung dengan jari-jari?", why=r"Keduanya tegak lurus, jadi hasil kali kemiringannya $-1$.")],
  p=[-4, -3, -2, 1, 2, 3, 4], q=[-3, -2, -1, 1, 2, 5], u=[(3, 4), (4, 3), (-3, 4), (4, -3), (6, 8), (8, -6), (5, 12)], where="p!=q and p!=-q and p*p+q*q!=u[0]**2+u[1]**2")

exam("uts2_3", "limit", "l_onesided c_abs_pw b_fac_tri b_rat_cancel", 5)
q(r"Diketahui $f(x) = \dfrac{#x**2+(b-a)*x-a*b#}{|#x-a#|}$. Tentukan $\displaystyle\lim_{x \to #a#^-} f(x)$ dan $\displaystyle\lim_{x \to #a#^+} f(x)$.", ["-a-b", "a+b"],
  {"0": ("l_factor", r"Pembilang dan penyebut sama-sama menuju $0$. Faktorkan dulu."),
   "a-b": ("b_fac_tri", r"Faktornya $(#x-a#)(#x+b#)$. Isi $x = #a#$ ke $#x+b#$."),
   "b-a": ("b_fac_tri", r"Faktornya $(#x-a#)(#x+b#)$. Isi $x = #a#$ ke $#x+b#$.")},
  labels=["dari kiri", "dari kanan"],
  work=work({'L_-': '-a-b', 'L_+': 'a+b'}),
  steps=[S("Faktorkan pembilang", r"#x**2+(b-a)*x-a*b# = (#x-a#)(#x+b#)", "b_fac_tri", ask=r"Faktor mana yang menjadi nol di $x = #a#$?", why=r"Hasil kali $#-a*b#$, jumlah $#b-a#$."),
         S("Uraikan nilai mutlak", r"|#x-a#| = \begin{cases} #x-a#, & x > #a# \\ -(#x-a#), & x < #a# \end{cases}", "c_abs_pw", ask=r"Apa arti $|#x-a#|$ di kiri dan di kanan $#a#$?", why=r"Di kiri $#a#$, $#x-a#$ negatif, jadi tandanya dibalik."),
         S("Limit dari kiri", r"\lim_{x \to #a#^-}\frac{(#x-a#)(#x+b#)}{-(#x-a#)} = \lim_{x \to #a#^-} -(#x+b#) = #-a-b#", "l_onesided", ask="Apa yang tersisa setelah dicoret di sisi kiri?", why=r"$\frac{#x-a#}{-(#x-a#)} = -1$."),
         S("Limit dari kanan", r"\lim_{x \to #a#^+}\frac{(#x-a#)(#x+b#)}{#x-a#} = #a+b#", "l_onesided", ask="Bagaimana di sisi kanan?", why=r"Kedua limit berbeda, jadi $\lim_{x \to #a#} f(x)$ tidak ada.")],
  a="1..5", b="1..7", where="a!=b")

exam("uts2_4", "higher deriv_rules", "t_quot t_high b_rat_cancel b_fac_common", 5)
flaw(r"Diketahui $f(x) = \dfrac{x^2}{#x+a#}$. Seseorang menghitung $f''(0)$. Baris mana yang pertama kali salah?",
  [r"f'(x) = \frac{2x(#x+a#) - x^2}{(#x+a#)^2} = \frac{#x**2+2*a*x#}{(#x+a#)^2}",
   r"f''(x) = \frac{(#2*x+2*a#)(#x+a#)^2 - (#x**2+2*a*x#)\cdot 2(#x+a#)}{(#x+a#)^4}",
   r"f''(x) = \frac{(#2*x+2*a#)(#x+a#)^2 - 2(#x**2+2*a*x#)}{(#x+a#)^3}",
   r"f''(0) = \frac{#2*a#\cdot #a*a# - 0}{#a**3#} = 2"], 2,
  r"f''(x) = \frac{(#2*x+2*a#)(#x+a#) - 2(#x**2+2*a*x#)}{(#x+a#)^3}",
  tag="b_rat_cancel", msg=r"Faktor $#x+a#$ hanya dicoret dari suku kedua. Kalau dicoret, ia harus keluar dari kedua suku. Hasil yang benar $f''(0) = \frac{#2*a*a#}{#a**3#} = #Rational(2,a)#$.",
  steps=[S("Periksa baris 1", r"f'(x) = \frac{#x**2+2*a*x#}{(#x+a#)^2}", "t_quot", ask="Apakah aturan hasil baginya benar?", why=r"$2x(#x+a#) - x^2 = #x**2+2*a*x#$. Baris ini benar."),
         S("Periksa baris 2", r"\left[(#x+a#)^2\right]' = 2(#x+a#)", "t_high", ask=r"Apakah turunan pembilang dan penyebutnya benar?", why=r"Turunan $#x**2+2*a*x#$ adalah $#2*x+2*a#$. Baris ini benar."),
         S("Periksa pencoretan", r"\frac{(#x+a#)\left[(#2*x+2*a#)(#x+a#) - 2(#x**2+2*a*x#)\right]}{(#x+a#)^4}", "b_fac_common", ask=r"Faktor $#x+a#$ keluar dari berapa suku?", why=r"Suku pertama turun dari $(#x+a#)^2$ menjadi $(#x+a#)$. Di baris 3 pangkatnya masih $2$."),
         S("Hitung yang benar", r"f''(x) = \frac{#2*a*a#}{(#x+a#)^3}\Rightarrow f''(0)=#Rational(2,a)#", "b_rat_cancel", ask=r"Berapa $f''(0)$ setelah diperbaiki?", why=r"Pembilangnya $#2#(#x+a#)^2 - 2(#x**2+2*a*x#) = #2*a*a#$.")],
  a="2..13")

exam("uts2_5", "optim extrema", "c_model p_opt_model p_opt t_lin b_q_sqrt c_fn_eval", 5)
q(r"Persegi panjang dibuat dengan alas pada sumbu-$x$ dan dua titik sudut atasnya pada parabola $y = #3*k*m*m-k*x**2#$, di atas sumbu-$x$. Tentukan lebar, tinggi, dan luas persegi panjang yang terbesar.", ["2*m", "2*k*m*m", "4*k*m**3"],
  {"m": ("c_model", r"$x = #m#$ hanya jarak dari sumbu-$y$ ke sisi kanan. Lebarnya dari $-#m#$ sampai $#m#$."),
   "2*k*m**3": ("c_model", r"Itu luas separuh kanannya saja."),
   "3*k*m*m": ("c_fn_eval", r"Itu tinggi puncak parabola. Tinggi persegi panjangnya adalah $y$ di $x = #m#$.")},
  labels=["lebar $=$", "tinggi $=$", "luas $=$"], work=work(vals={"A": "2*x*(3*k*m*m-k*x**2)", "A'": "6*k*m*m-6*k*x**2"}, solve=("x", ["m", "-m"])),
  steps=[S("Tulis luasnya", r"A(x) = 2x(#3*k*m*m-k*x**2#)", "p_opt_model", l="A(x) =", a="2*x*(3*k*m*m-k*x**2)", ask=r"Kalau sudut kanan atasnya $(x, y)$, berapa lebar dan tingginya?", why=r"Parabolanya simetris, jadi lebarnya $2x$. Tingginya $y$."),
         S("Turunkan", l="A'(x) =", a="6*k*m*m-6*k*x**2", skill="t_lin", ask=r"Berapa $A'(x)$?", why=r"Jabarkan dulu: $A(x) = #6*k*m*m*x-2*k*x**3#$."),
         S("Selesaikan $A' = 0$", r"x^2 = #m*m# \;\Rightarrow\; x = #m#", "b_q_sqrt", ask=r"Nilai $x$ mana yang masuk akal?", why=r"$x$ adalah jarak, jadi positif."),
         S("Pastikan maksimum", r"A''(x) = #-12*k*x# < 0", "p_opt", ask="Mengapa ini luas terbesar?", why=r"Di kedua ujung, $x = 0$ dan $y = 0$, luasnya $0$."),
         S("Hitung ukurannya", r"2x = #2*m#, \quad y = #3*k*m*m# - #k*m*m# = #2*k*m*m#, \quad A = #4*k*m**3#", "c_fn_eval", l="A(#m#) =", a="4*k*m**3", ask="Berapa lebar, tinggi, dan luasnya?", why=r"Luas = lebar kali tinggi.")],
  m="2..6", k="1..4")

exam("uts2_6", "extrema sketch", "p_mono p_concave b_sign b_fac_gcf p_first t_high", 5)
signs(r"Lengkapi tabel tanda $f'$ dan $f''$ untuk $f(x) = #3*x**4-12*k*x**3#$.", ["0", "2*k", "3*k"], [("$f'$", "---+", "0-0"), ("$f''$", "+-++", "00+")],
  msg=r"Minimum hanya di $x = #3*k#$. Di $x = 0$ turunannya nol, tetapi $f'$ negatif di kedua sisinya. Titik belok di $x = 0$ dan $x = #2*k#$.",
  steps=[S("Turunkan dan faktorkan", r"f'(x) = #12*x**3-36*k*x**2# = 12x^2(#x-3*k#)", "b_fac_gcf", l="f'(x) =", a="12*x**2*(x-3*k)", ask=r"Di mana $f'$ nol?", why=r"Bentuk faktor langsung memperlihatkan tanda tiap bagian."),
         S("Tanda $f'$", r"x^2 \geq 0, \text{ jadi tandanya mengikuti } #x-3*k#", "p_mono", ask=r"Apakah $f'$ berganti tanda di $x = 0$?", why=r"Faktor kuadrat tidak pernah negatif, jadi tidak membalik tanda."),
         S("Turunkan sekali lagi", r"f''(x) = #36*x**2-72*k*x# = 36x(#x-2*k#)", "t_high", l="f''(x) =", a="36*x*(x-2*k)", ask=r"Di mana $f''$ nol?", why=r"Turunkan bentuk $#12*x**3-36*k*x**2#$, bukan bentuk faktornya."),
         S("Tanda $f''$", r"f'' > 0 \text{ untuk } x < 0 \text{ dan } x > #2*k#", "p_concave", ask=r"Di antara $0$ dan $#2*k#$, apa tandanya?", why=r"Di sana $x$ positif dan $#x-2*k#$ negatif.")],
  k="1..12")

exam("uts2_7", "antideriv ode", "p_ivp p_anti t_motion b_eq1 b_eval_fr", 5)
q(r"Sebuah mobil melaju $#v# \text{ m/s}$ lalu direm dengan perlambatan tetap $#a# \text{ m/s}^2$. Berapa detik sampai mobil berhenti, dan berapa meter jarak yang ditempuh selama itu?", ["Rational(v,a)", "Rational(v*v,2*a)"],
  {"Rational(v*v,a)": ("p_anti", r"Itu jaraknya kalau kecepatannya tetap $#v#$ m/s. Kecepatannya terus berkurang, jadi integralkan $v(t)$."),
   "Rational(3*v*v,2*a)": ("t_motion", r"Mobilnya melambat. Apa tanda percepatannya?"),
   "Rational(a,v)": ("b_eq1", r"Dari $#v# - #a#t = 0$, bagi dengan bilangan yang mana?")},
  labels=["$t =$", "$s =$"], work=work(vals={"v(t)": "v-a*t", "s(t)": "v*t-Rational(a,2)*t**2"}, solve=("t", ["Rational(v,a)"])),
  steps=[S("Tulis persamaannya", r"\frac{dv}{dt} = -#a#, \quad v(0) = #v#", "t_motion", ask="Apa yang diketahui tentang percepatannya?", why="Perlambatan berarti percepatan yang negatif."),
         S("Integralkan percepatan", l="v(t) =", a="v-a*t", skill="p_ivp", ask=r"Berapa $v(t)$?", why=r"$C = v(0) = #v#$."),
         S("Cari saat berhenti", r"#v# - #a#t = 0", "b_eq1", l="t =", a="Rational(v,a)", ask="Apa artinya berhenti?", why=r"$v(t) = 0$."),
         S("Integralkan kecepatan", l="s(t) =", a="v*t-Rational(a,2)*t**2", skill="p_anti", ask=r"Berapa jarak yang ditempuh setelah $t$ detik?", why=r"$s(0) = 0$, jadi konstantanya $0$."),
         S("Isi waktunya", r"s(#Rational(v,a)#) = #Rational(v*v,a)# - #Rational(v*v,2*a)#", "b_eval_fr", l="s =", a="Rational(v*v,2*a)", ask="Berapa jarak sampai berhenti?", why=r"Tepat setengah dari jarak kalau kecepatannya tetap.")],
  v=[10, 12, 15, 16, 18, 20, 24, 25, 30], a="2..6", where="v%a==0")

quiz("uts-2", "Latihan UTS 2", "Practice midterm 2", 100, "uts2_1 uts2_2 uts2_3 uts2_4 uts2_5 uts2_6 uts2_7", "coords functions trigfn limit deriv_rules higher extrema sketch optim antideriv ode", kind="uts")

# ==================== UAS 1: minggu 10-15 ====================
exam("uas1_1", "riemann", "i_sigma_area f_sigma_p f_sigma_f i_def l_atinf", 5)
q(r"Selang $[0, #b#]$ dibagi menjadi $n$ bagian sama panjang. Tentukan jumlah Riemann $S_n$ untuk $f(x) = #k*x**2#$ dengan titik ujung kanan, tanpa notasi sigma, lalu $\displaystyle\lim_{n \to \infty} S_n$.", ["Rational(k*b**3,6)*(n+1)*(2*n+1)/n**2", "Rational(k*b**3,3)"],
  {"Rational(k*b**2,6)*(n+1)*(2*n+1)/n": ("i_sigma_area", r"Itu jumlah tinggi persegi panjangnya. Kalikan dengan lebarnya, $\frac{#b#}{n}$."),
   "Rational(k*b**3,6)": ("l_atinf", r"$(n + 1)(2n + 1)$ dimulai dengan $2n^2$, bukan $n^2$."),
   "Rational(k*b**3,6)*(n-1)*(2*n-1)/n**2": ("i_sigma_area", r"Itu dengan titik ujung kiri. Untuk ujung kanan, $i$ berjalan dari $1$ sampai $n$.")},
  labels=["$S_n =$", "limit $=$"], work=work(vals={"S_n": "Rational(k*b**3,6)*(n+1)*(2*n+1)/n**2"}),
  steps=[S("Tulis lebar dan titiknya", r"\Delta x = \frac{#b#}{n}, \quad x_i = #b*i/n#", "i_sigma_area", ask=r"Di mana titik ujung kanan ke-$i$?", why=r"$i$ langkah sepanjang $\Delta x$ dari $0$."),
         S("Tulis jumlahnya", r"S_n = \sum_{i=1}^{n} #k#\left(#b*i/n#\right)^2\cdot\frac{#b#}{n}", "i_sigma_area", ask="Berapa luas semua persegi panjangnya?", why="Tinggi kali lebar, lalu dijumlahkan."),
         S("Keluarkan yang tetap", r"S_n = \frac{#k*b**3#}{n^3}\sum_{i=1}^{n} i^2", "f_sigma_p", ask=r"Bagian mana yang tidak bergantung pada $i$?", why=r"$n$ tetap selama $i$ berjalan."),
         S("Pakai rumus jumlah kuadrat", r"S_n = \frac{#k*b**3#}{n^3}\cdot\frac{n(n + 1)(2n + 1)}{6}", "f_sigma_f", l="S_n =", a="Rational(k*b**3,6)*(n+1)*(2*n+1)/n**2", ask=r"Berapa $1^2 + 2^2 + \cdots + n^2$?", why=r"Satu $n$ tercoret, tersisa $n^2$ di penyebut."),
         S("Ambil limitnya", r"\lim_{n \to \infty} S_n = \frac{#k*b**3#}{6}\cdot 2", "l_atinf", a="Rational(k*b**3,3)", l=r"\lim_{n \to \infty} S_n =", ask=r"Ke mana $\frac{(n + 1)(2n + 1)}{n^2}$ menuju?", why=r"Suku terbesarnya $\frac{2n^2}{n^2}$. Hasilnya sama dengan $\int_0^{#b#} #k*x**2#\,dx$.")],
  b="1..4", k="2..6", **ANY)

exam("uas1_2", "mvtint ftc", "i_mvt i_ftc2 b_q_sqrt", 5)
q(r"Tentukan nilai rata-rata $f(x) = #x**2+q#$ pada $[0, #b#]$, lalu semua $c$ di selang itu dengan $f(c)$ sama dengan nilai rata-ratanya.", ["Rational(b*b,3)+q", "b/sqrt(3)"],
  {"Rational(b**3,3)+q*b": ("i_mvt", r"Itu integralnya. Bagi dengan panjang selang."),
   "Rational(b*b,2)+q": ("i_mvt", r"Itu rata-rata kedua nilai ujung. Rata-rata sebuah fungsi memakai integralnya."),
   "Rational(b*b,3)": ("i_mvt", r"Suku $#q#$ juga ikut dirata-ratakan."),
   "Rational(b,2)": ("i_mvt", r"$c$ belum tentu di tengah. Selesaikan $f(c) = f_{\text{rata}}$.")},
  labels=[r"$f_{\text{rata}} =$", "$c =$"], work=work(solve=("c", ["b/sqrt(3)", "-b/sqrt(3)"])),
  steps=[S("Tulis rumusnya", r"f_{\text{rata}} = \frac{1}{#b#}\int_0^{#b#} (#x**2+q#)\,dx", "i_mvt", ask="Apa arti rata-rata untuk fungsi kontinu?", why="Integral dibagi panjang selang."),
         S("Hitung integralnya", r"\left[\frac{x^3}{3} #+q*x#\right]_0^{#b#} = #Rational(b**3,3)+q*b#", "i_ftc2", ask="Berapa integralnya?", why=r"Nilai di $x = 0$ adalah $0$."),
         S("Bagi panjang selang", l=r"f_{\text{rata}} =", a="Rational(b*b,3)+q", skill="i_mvt", ask="Berapa nilai rata-ratanya?", why=r"Panjang selangnya $#b#$."),
         S("Selesaikan $f(c)$", r"c^2 #+q# = #Rational(b*b,3)+q# \;\Rightarrow\; c^2 = #Rational(b*b,3)#", "b_q_sqrt", l="c =", a="b/sqrt(3)", ask=r"Nilai $c$ mana yang ada di dalam selang?", why=r"Hanya akar positif yang berada di $[0, #b#]$.")],
  b=[3, 6, 9], q="1..8", where="len({b*b//3+q, b**3//3+q*b, b*b//3})==3", **ANY)

exam("uas1_3", "numint", "i_trap i_simpson", 5)
q(r"Kecepatan seorang pelari dicatat setiap $#h#$ detik: $#y[0]*1#$, $#y[1]*1#$, $#y[2]*1#$, $#y[3]*1#$, $#y[4]*1# \text{ m/s}$. Perkirakan jarak yang ditempuh dengan aturan trapesium ($T$) dan dengan aturan Simpson ($S$), dalam meter.",
  ["Rational(h*(y[0]+2*y[1]+2*y[2]+2*y[3]+y[4]),2)", "Rational(h*(y[0]+4*y[1]+2*y[2]+4*y[3]+y[4]),3)"],
  {"h*(y[0]+y[1]+y[2]+y[3]+y[4])": ("i_trap", r"Ada lima data tetapi hanya empat selang. Kedua ujung masing-masing dihitung setengah."),
   "Rational(h*(y[0]+2*y[1]+4*y[2]+2*y[3]+y[4]),3)": ("i_simpson", r"Urutan pengali Simpson adalah $1, 4, 2, 4, 1$."),
   "h*(y[0]+y[1]+y[2]+y[3])": ("i_trap", r"Itu jumlah Riemann dengan titik ujung kiri, bukan trapesium."),
   "Rational(h*(y[0]+4*y[1]+2*y[2]+4*y[3]+y[4]),2)": ("i_simpson", r"Pengalinya benar, tetapi pembagi pada aturan Simpson adalah $3$.")},
  labels=["$T =$", "$S =$"],
  work=work({'T': 'Rational(h*(y[0]+2*y[1]+2*y[2]+2*y[3]+y[4]),2)', 'S': 'Rational(h*(y[0]+4*y[1]+2*y[2]+4*y[3]+y[4]),3)'}),
  steps=[S("Kenali selangnya", r"h = #h#, \quad n = 4", "i_trap", ask="Ada berapa selang di antara lima data?", why="Satu lebih sedikit daripada banyaknya data."),
         S("Tulis aturan trapesium", r"T = \frac{#h#}{2}\left(#y[0]*1# + 2\cdot #y[1]*1# + 2\cdot #y[2]*1# + 2\cdot #y[3]*1# + #y[4]*1#\right)", "i_trap", l="T =", a="Rational(h*(y[0]+2*y[1]+2*y[2]+2*y[3]+y[4]),2)", ask="Data mana yang dihitung dua kali?", why="Data di tengah menjadi sisi dua trapesium."),
         S("Tulis aturan Simpson", r"S = \frac{#h#}{3}\left(#y[0]*1# + 4\cdot #y[1]*1# + 2\cdot #y[2]*1# + 4\cdot #y[3]*1# + #y[4]*1#\right)", "i_simpson", l="S =", a="Rational(h*(y[0]+4*y[1]+2*y[2]+4*y[3]+y[4]),3)", ask="Bagaimana urutan pengalinya?", why=r"$1, 4, 2, 4, 1$. Banyak selangnya harus genap.")],
  y=[(0, 5, 8, 9, 8), (0, 4, 7, 8, 9), (2, 5, 7, 8, 8), (0, 3, 6, 8, 10), (1, 4, 6, 9, 10), (0, 6, 9, 10, 7)], h=[2, 3, 6])

exam("uas1_4", "work", "i_work_pump d_vol_cyl i_ftc2", 5)
q(r"Tangki tabung tegak berjari-jari $#r# \text{ m}$ dan tingginya $#H# \text{ m}$ berisi air sedalam $#d# \text{ m}$. Berat per satuan volume air $10 \text{ kN/m}^3$. Berapa kerja (kJ) untuk memompa semua air ke bibir atas tangki?", "10*pi*r*r*(H*d-Rational(d*d,2))",
  {"5*pi*r*r*d*d": ("i_work_pump", r"Lapisan di ketinggian $y$ diangkat sejauh $#H# - y$, bukan $y$."),
   "10*pi*r*r*d*H": ("i_work_pump", r"Tidak semua air diangkat sejauh $#H#$ m. Yang dekat permukaan menempuh jarak lebih pendek."),
   "5*pi*r*r*H*H": ("i_work_pump", r"Tangkinya tidak penuh. Lapisan air hanya ada dari $y = 0$ sampai $y = #d#$."),
   "10*r*r*(H*d-Rational(d*d,2))": ("d_vol_cyl", r"Luas lapisannya $\pi r^2$. Ke mana $\pi$?")},
  labels=["$W =$"], work=work(vals={"W": "10*pi*r*r*(H*d-Rational(d*d,2))"}),
  steps=[S("Ambil satu lapisan", r"\Delta V = \pi(#r#)^2\,\Delta y = #r*r#\pi\,\Delta y", "d_vol_cyl", ask=r"Berapa volume lapisan tipis setinggi $\Delta y$?", why=r"Ukur $y$ dari dasar tangki."),
         S("Berat dan jaraknya", r"\Delta F = #10*r*r#\pi\,\Delta y, \quad \text{jarak} = #H# - y", "i_work_pump", ask=r"Seberapa jauh lapisan di ketinggian $y$ harus diangkat?", why=r"Dari $y$ sampai bibir di $#H#$."),
         S("Tulis integralnya", r"W = #10*r*r#\pi\int_0^{#d#} (#H# - y)\,dy", "i_work_pump", ask="Dari mana sampai mana ada air?", why=r"Dari dasar sampai kedalaman $#d#$ m."),
         S("Hitung", r"W = #10*r*r#\pi\left[#H#y - \frac{y^2}{2}\right]_0^{#d#}", "i_ftc2", l="W =", a="10*pi*r*r*(H*d-Rational(d*d,2))", ask="Berapa kerjanya?", why=r"$#H*d# - #Rational(d*d,2)# = #H*d-Rational(d*d,2)#$. Satuannya $\text{kN}\cdot\text{m} = \text{kJ}$.")],
  r="1..3", H="3..6", d="2..5", where="d<H and d*d!=2*H*d-H*H and H*H!=2*H*d-d*d", **ANY)

exam("uas1_5", "lnexp", "x_powtower x_logdiff x_ln_d t_prod e_eq_log p_first", 5)
q(r"Diketahui $f(x) = #m*x**(k*x)#$ untuk $x > 0$. Tentukan $f'(x)$ dan nilai $x$ yang membuat $f$ minimum.", ["m*k*x**(k*x)*(log(x)+1)", "exp(-1)"],
  {"m*k*x**(k*x)": ("x_powtower", r"Aturan pangkat hanya berlaku kalau pangkatnya konstan. Di sini pangkatnya memuat $x$."),
   "m*k*x**(k*x)*log(x)": ("x_powtower", r"Itu menganggap bilangan pokoknya konstan. Di sini keduanya memuat $x$. Pakai $\ln$ dulu."),
   "k*(log(x)+1)": ("x_logdiff", r"Itu $\frac{f'(x)}{f(x)}$. Kalikan dengan $f(x)$."),
   "-1": ("e_eq_log", r"Yang bernilai $-1$ adalah $\ln x$. Bagaimana memperoleh $x$ positif?")},
  labels=["$f'(x) =$", "$x =$"], pos=True, work=work(vals={"f'(x)": "m*k*x**(k*x)*(log(x)+1)", r"\ln f(x)": "log(m)+k*x*log(x)"}, solve=("x", ["exp(-1)"])),
  steps=[S("Ambil ln", r"\ln f(x) = \ln\left(#m*x**(k*x)#\right) = #log(m)+k*x*log(x)#", "x_logdiff", ask=r"Bagaimana menurunkan pangkat yang memuat $x$?", why=r"$\ln$ membawa pangkatnya turun menjadi faktor."),
         S("Turunkan kedua ruas", r"\frac{f'(x)}{f(x)} = #k#\ln x + #k*x#\cdot\frac{1}{x} = #k#\ln x + #k#", "t_prod", ask=r"Berapa turunan $#k*x*log(x)#$?", why="Aturan hasil kali di kanan, aturan rantai di kiri."),
         S("Kalikan dengan $f(x)$", r"f'(x) = #m*k#x^{#k*x#}(\ln x + 1)", "x_powtower", l="f'(x) =", a="m*k*x**(k*x)*(log(x)+1)", ask=r"Bagaimana mendapatkan $f'(x)$?", why=r"Jawaban harus ditulis dalam $x$ saja."),
         S("Selesaikan $f' = 0$", r"\ln x + 1 = 0 \;\Rightarrow\; x = e^{-1}", "e_eq_log", l="x =", a="exp(-1)", ask=r"Faktor mana yang bisa nol?", why=r"$x^{#k*x#}$ selalu positif."),
         S("Pastikan minimum", r"f' < 0 \text{ untuk } x < \frac{1}{e}, \quad f' > 0 \text{ untuk } x > \frac{1}{e}", "p_first", ask="Mengapa minimum?", why=r"$\ln x$ naik, jadi $\ln x + 1$ berganti dari negatif ke positif.")],
  m="1..4", k="2..5", **ANY)

exam("uas1_6", "ode1", "x_ode1_mix x_ode1_mu x_ode1 p_ivp e_exp l_atinf", 5)
q(r"Tangki berisi $#V# \text{ L}$ air dengan $#Q# \text{ g}$ garam terlarut. Larutan berkadar $#c# \text{ g/L}$ masuk $#Rational(V,n)# \text{ L}$ per menit dan campuran yang teraduk rata keluar dengan laju yang sama. Tentukan massa garam $y(t)$ dalam gram, lalu massa yang didekati untuk $t \to \infty$.", ["c*V+(Q-c*V)*exp(-t/n)", "c*V"],
  {"c*V*(1-exp(-t/n))": ("p_ivp", r"Itu untuk tangki yang awalnya berisi air murni. Di sini $y(0) = #Q#$."),
   "c*V+(Q-c*V)*exp(t/n)": ("x_ode1", r"Massa garam tidak bisa tumbuh tanpa batas. Periksa tanda pangkatnya."),
   "Q+Rational(c*V,n)*t": ("x_ode1_mix", r"Garam juga keluar bersama campuran. Laju bersihnya adalah masuk dikurangi keluar."),
   "c": ("x_ode1_mix", r"Itu kadarnya, dalam g/L. Yang ditanyakan massa di seluruh tangki.")},
  labels=["$y(t) =$", "$y$ menuju"], work=work(vals={"y": "c*V+(Q-c*V)*exp(-t/n)", "C": "Q-c*V"}),
  steps=[S("Laju masuk", r"#c#\cdot #Rational(V,n)# = #Rational(c*V,n)# \text{ g/menit}", "x_ode1_mix", ask="Berapa gram garam yang masuk tiap menit?", why="Kadar kali debit."),
         S("Laju keluar", r"\frac{y}{#V#}\cdot #Rational(V,n)# = \frac{y}{#n#}", "x_ode1_mix", ask="Berapa kadar campuran yang keluar?", why=r"Volumenya tetap $#V#$ L, jadi kadarnya $\frac{y}{#V#}$."),
         S("Tulis persamaannya", r"y' + \frac{y}{#n#} = #Rational(c*V,n)#", "x_ode1_mix", ask=r"Berapa $\frac{dy}{dt}$?", why="Laju masuk dikurangi laju keluar."),
         S("Kalikan faktor integrasi", r"\left(e^{t/#n#}y\right)' = #Rational(c*V,n)#e^{t/#n#}", "x_ode1_mu", ask="Dengan apa kedua ruas dikalikan?", why=r"$\mu = e^{\int \frac{1}{#n#}\,dt} = e^{t/#n#}$."),
         S("Integralkan dan bagi", r"y = #c*V# + Ce^{-t/#n#}", "x_ode1", ask=r"Berapa $y$?", why=r"$\int #Rational(c*V,n)#e^{t/#n#}\,dt = #c*V#e^{t/#n#} + C$."),
         S("Pakai $y(0) = #Q#$", r"C = #Q# - #c*V# = #Q-c*V#", "p_ivp", l="y(t) =", a="c*V+(Q-c*V)*exp(-t/n)", ask=r"Berapa $C$?", why=r"$e^0 = 1$."),
         S("Ambil limitnya", r"\lim_{t \to \infty} y(t) = #c*V#", "l_atinf", a="c*V", ask=r"Ke mana $e^{-t/#n#}$ menuju?", why=r"Lama-lama kadar di tangki sama dengan kadar yang masuk: $#c# \cdot #V#$ gram.")],
  V=[100, 200], n=[10, 20, 25, 50], c="2..4", Q=[40, 50, 80], **ANY)

exam("uas1_7", "invtrig", "x_invtrig_d t_prod x_ln_int i_ftc2 x_invtrig", 5)
q(r"Turunkan $y = #k*x#\tan^{-1}\left(\frac{x}{#a#}\right)$, lalu pakai hasilnya untuk menghitung $J = \displaystyle\int_0^{#a#} #k#\tan^{-1}\left(\frac{x}{#a#}\right)dx$.", ["k*atan(x/a)+k*a*x/(x**2+a*a)", "k*a*pi/4-Rational(k*a,2)*log(2)"],
  {"k*a*x/(x**2+a*a)": ("t_prod", r"$#k*x#$ dan $\tan^{-1}$ dikalikan, jadi turunannya dua suku."),
   "k*atan(x/a)+k*a*a*x/(x**2+a*a)": ("t_chain", r"Turunan isinya, $\frac{1}{#a#}$, belum dikalikan."),
   "k*a*pi/4": ("i_ftc2", r"Integral $y'$ juga memuat suku $\frac{#k*a*x#}{x^2 + #a*a#}$. Suku itu harus dikurangkan."),
   "k*a*pi/4+Rational(k*a,2)*log(2)": ("b_eq2", r"Suku $\ln$ berada di ruas yang sama dengan $J$. Saat dipindahkan, tandanya berubah.")},
  labels=["$y' =$", "$J =$"], work=work(vals={"y'": "k*atan(x/a)+k*a*x/(x**2+a*a)"}, integral=("k*atan(x/a)", "x", "0", "a")),
  steps=[S(r"Turunkan $\\tan^{-1}$", r"\left[\tan^{-1}\frac{x}{#a#}\right]' = \frac{1}{1 + \frac{x^2}{#a*a#}}\cdot\frac{1}{#a#} = \frac{#a#}{x^2 + #a*a#}", "x_invtrig_d", ask=r"Berapa turunan $\tan^{-1}\frac{x}{#a#}$?", why=r"Turunan $\tan^{-1}u$ adalah $\frac{u'}{1 + u^2}$. Kalikan atas dan bawah dengan $#a*a#$."),
         S("Aturan hasil kali", r"y' = #k#\tan^{-1}\frac{x}{#a#} + \frac{#k*a*x#}{x^2 + #a*a#}", "t_prod", l="y' =", a="k*atan(x/a)+k*a*x/(x**2+a*a)", ask=r"Berapa $y'$?", why="Turunan yang pertama kali yang kedua, ditambah yang pertama kali turunan yang kedua."),
         S("Integralkan kedua ruas", r"\Big[y\Big]_0^{#a#} = J + \int_0^{#a#} \frac{#k*a*x#}{x^2 + #a*a#}\,dx", "i_ftc2", ask=r"Di mana $J$ muncul?", why=r"Suku pertama $y'$ adalah integran $J$."),
         S("Hitung ruas kiri", r"y(#a#) - y(0) = #k*a#\tan^{-1}1 = #k*a*pi/4#", "x_invtrig", ask=r"Berapa $\tan^{-1}1$?", why=r"$\tan\frac{\pi}{4} = 1$."),
         S("Hitung integral sisanya", r"\left[#Rational(k*a,2)#\ln(x^2 + #a*a#)\right]_0^{#a#} = #Rational(k*a,2)#\ln 2", "x_ln_int", ask="Pembilangnya turunan dari apa?", why=r"$2x$ adalah turunan $x^2 + #a*a#$, dan $\ln #2*a*a# - \ln #a*a# = \ln 2$."),
         S("Selesaikan untuk $J$", l="J =", a="k*a*pi/4-Rational(k*a,2)*log(2)", skill="b_eq2", ask=r"Berapa $J$?", why="Pindahkan suku $\\ln$ ke ruas kiri.")],
  a="2..6", k="2..5", **ANY)

exam("uas1_8", "mass", "i_mass2 i_area i_ftc2 a_fr_complex", 5)
q(r"Lempeng homogen menempati daerah di bawah $y = #k*x**2#$, di atas sumbu-$x$, dari $x = 0$ sampai $x = #b#$. Tentukan luasnya $L$ dan titik beratnya $(\bar{x}, \bar{y})$.", ["Rational(k*b**3,3)", "Rational(3*b,4)", "Rational(3*k*b*b,10)"],
  {"Rational(b,2)": ("i_mass2", r"Lempengnya lebih tebal di kanan, jadi titik beratnya tidak di tengah. Hitung momennya."),
   "Rational(3*k*b*b,5)": ("i_mass2", r"Titik berat setiap pita tegak ada di tengah tingginya, jadi ada faktor $\frac{1}{2}$ di momennya."),
   "Rational(k*b**4,4)": ("i_mass2", r"Itu momennya. Bagi dengan luasnya.")},
  labels=["$L =$", r"$\bar{x} =$", r"$\bar{y} =$"], work=work(vals={"L": "Rational(k*b**3,3)", r"\bar{x}": "Rational(3*b,4)", r"\bar{y}": "Rational(3*k*b*b,10)"}),
  steps=[S("Hitung luasnya", r"L = \int_0^{#b#} #k*x**2#\,dx", "i_area", l="L =", a="Rational(k*b**3,3)", ask="Berapa luas daerahnya?", why="Karena serba sama, rapat massanya tercoret dan luas menggantikan massa."),
         S("Momen terhadap sumbu-$y$", r"M_y = \int_0^{#b#} x\cdot #k*x**2#\,dx = #Rational(k*b**4,4)#", "i_mass2", l="M_y =", a="Rational(k*b**4,4)", ask=r"Pita di $x$ berjarak berapa dari sumbu-$y$?", why="Jarak kali luas pita, lalu dijumlahkan."),
         S("Momen terhadap sumbu-$x$", r"M_x = \int_0^{#b#} \frac{1}{2}\left(#k*x**2#\right)^2dx = #Rational(k*k*b**5,10)#", "i_mass2", l="M_x =", a="Rational(k*k*b**5,10)", ask=r"Seberapa tinggi titik berat satu pita?", why=r"Setengah tingginya, jadi momennya $\frac{y}{2}\cdot y$."),
         S("Bagi dengan luas", r"\bar{x} = \frac{M_y}{L} = #Rational(3*b,4)#, \quad \bar{y} = \frac{M_x}{L} = #Rational(3*k*b*b,10)#", "a_fr_complex", l=r"\bar{y} =", a="Rational(3*k*b*b,10)", ask="Bagaimana momen menjadi koordinat?", why=r"$\bar{x}$ memakai $M_y$ dan $\bar{y}$ memakai $M_x$.")],
  b="1..5", k="1..5", where="not {30*b,36*k*b*b,15*k*b**4} & {20*k*b**3,45*b,18*k*b*b} and len({30*b,36*k*b*b,15*k*b**4})==3")

quiz("uas-1", "Latihan UAS 1", "Practice final 1", 120, "uas1_1 uas1_2 uas1_3 uas1_4 uas1_5 uas1_6 uas1_7 uas1_8", "riemann ftc mvtint numint work mass lnexp ode1 invtrig", kind="uas")

# ==================== UAS 2: minggu 10-15 ====================
exam("uas2_1", "ftc subst", "i_sym i_sub i_sub_def i_ftc2 c_even", 5)
q(r"Hitung $A = \displaystyle\int_{-#a#}^{#a#} \left(#3*p*x**2# + x^3\cos x\right)dx$ dan $B = \displaystyle\int_0^1 x^2(x^3 + #s#)^{#n#}\,dx$.", ["2*p*a**3", "Rational((s+1)**(n+1)-s**(n+1),3*(n+1))"],
  {"0": ("i_sym", r"Hanya suku yang ganjil yang hilang. $#3*p*x**2#$ genap."),
   "p*a**3": ("i_sym", r"Itu baru dari $0$ sampai $#a#$. Bagian kirinya sama besar."),
   "Rational((s+1)**(n+1)-s**(n+1),n+1)": ("i_sub", r"$du = 3x^2\,dx$, sedangkan yang tersedia hanya $x^2\,dx$. Ke mana faktor $\frac{1}{3}$?"),
   "Rational(1,3*(n+1))": ("i_sub_def", r"Batas $0$ dan $1$ milik $x$. Untuk $u$, batasnya $#s#$ dan $#s+1#$.")},
  labels=["$A =$", "$B =$"],
  work=work({'A': '2*p*a**3', 'B': 'Rational((s+1)**(n+1)-s**(n+1),3*(n+1))'}),
  steps=[S("Pisahkan genap dan ganjil", r"\int_{-#a#}^{#a#} x^3\cos x\,dx = 0", "c_even", ask=r"Apa yang terjadi pada tiap suku kalau $x$ diganti $-x$?", why=r"$x^3\cos x$ berganti tanda, jadi fungsinya ganjil. Kedua sisinya saling menghapus."),
         S("Hitung yang genap", r"A = 2\int_0^{#a#} #3*p*x**2#\,dx = 2\Big[#p*x**3#\Big]_0^{#a#}", "i_sym", l="A =", a="2*p*a**3", ask="Bagaimana memakai simetrinya?", why=r"Untuk fungsi genap, kedua sisi sama besar."),
         S("Pilih $u$", r"u = x^3 + #s#, \quad du = 3x^2\,dx", "i_sub", ask=r"Turunan bagian mana yang muncul di $B$?", why=r"$x^2\,dx = \frac{1}{3}\,du$."),
         S("Ganti batasnya", r"B = \frac{1}{3}\int_{#s#}^{#s+1#} u^{#n#}\,du", "i_sub_def", ask=r"Berapa $u$ di $x = 0$ dan $x = 1$?", why=r"$0 + #s# = #s#$ dan $1 + #s# = #s+1#$."),
         S("Hitung", r"B = \frac{1}{#3*(n+1)#}\left(#s+1#^{#n+1#} - #s#^{#n+1#}\right)", "i_ftc2", l="B =", a="Rational((s+1)**(n+1)-s**(n+1),3*(n+1))", ask=r"Berapa nilainya?", why=r"Antiturunan $u^{#n#}$ adalah $\frac{u^{#n+1#}}{#n+1#}$.")],
  a="1..3", p="1..4", s="1..3", n="2..3", where="len({p*a**3*6*(n+1), 2*p*a**3*6*(n+1), 2*((s+1)**(n+1)-s**(n+1)), 6*((s+1)**(n+1)-s**(n+1)), 2})==5")

exam("uas2_2", "area ftc", "i_area c_read_sign b_fac_full i_ftc2 i_sym", 5)
q(r"Diketahui $f(x) = #k*x**3-k*m*m*x#$. Hitung $\displaystyle\int_{-#m#}^{#m#} f(x)\,dx$, lalu luas seluruh daerah yang dibatasi grafik $f$ dan sumbu-$x$.", ["0", "Rational(k*m**4,2)"],
  {"Rational(k*m**4,4)": ("i_area", r"Itu luas satu bagian. Ada bagian lain di sisi sebelahnya."),
   "-Rational(k*m**4,4)": ("i_area", r"Di antara $0$ dan $#m#$ grafiknya di bawah sumbu-$x$. Integralnya negatif, tetapi luas selalu positif."),
   "-Rational(k*m**4,2)": ("i_area", r"Luas selalu positif. Periksa bagian mana yang di atas dan di bawah sumbu-$x$.")},
  labels=["integral $=$", "luas $=$"],
  work=work({'f(x)': 'k*x**3-k*m**2*x', 'I': '0', 'L': 'Rational(k*m**4,2)'}),
  steps=[S("Cari titik potong", r"#k*x#(#x-m#)(#x+m#) = 0 \;\Rightarrow\; x = -#m#, 0, #m#", "b_fac_full", ask=r"Di mana grafik memotong sumbu-$x$?", why=r"Keluarkan $#k*x#$, lalu selisih kuadrat."),
         S("Tentukan tandanya", r"f > 0 \text{ di } (-#m#, 0), \quad f < 0 \text{ di } (0, #m#)", "c_read_sign", ask="Bagian mana yang di atas sumbu?", why="Isi satu nilai di tiap selang."),
         S("Hitung satu bagian", r"\int_{-#m#}^{0} f(x)\,dx = \left[#Rational(k,4)*x**4-Rational(k*m*m,2)*x**2#\right]_{-#m#}^{0} = #Rational(k*m**4,4)#", "i_ftc2", ask="Berapa integral bagian kiri?", why=r"Nilai antiturunannya di $x = -#m#$ adalah $#-Rational(k*m**4,4)#$."),
         S("Pakai simetrinya", r"\int_{-#m#}^{#m#} f(x)\,dx = #Rational(k*m**4,4)# - #Rational(k*m**4,4)# = 0", "i_sym", ask="Berapa integral bagian kanan?", why=r"$f$ ganjil, jadi bagian kanan berlawanan tanda."),
         S("Jumlahkan luasnya", r"#Rational(k*m**4,4)# + #Rational(k*m**4,4)#", "i_area", a="Rational(k*m**4,2)", l=r"\int_{-#m#}^{#m#} |f(x)|\,dx =", ask="Bagaimana bagian yang di bawah sumbu dihitung?", why="Setiap bagian dihitung positif.")],
  k="1..5", m="1..4")

exam("uas2_3", "volume", "i_slice d_circ i_ftc2 b_exp_dist", 5)
q(r"Alas sebuah benda adalah daerah di atas sumbu-$x$ dan di bawah $y = #k*sqrt(x)#$ dari $x = 0$ sampai $x = #b#$. Tentukan volumenya kalau irisan tegak lurus sumbu-$x$ berbentuk persegi ($V_1$), dan kalau berbentuk setengah lingkaran dengan diameter pada alas ($V_2$).", ["Rational(k*k*b*b,2)", "pi*k*k*b*b/16"],
  {"pi*k*k*b*b/4": ("i_slice", r"$#k*sqrt(x)#$ adalah diameter setengah lingkarannya. Berapa jari-jarinya?"),
   "pi*k*k*b*b/8": ("d_circ", r"Itu untuk lingkaran penuh. Irisannya setengah lingkaran."),
   "pi*k*k*b*b/2": ("i_slice", r"Bendanya tidak diputar. Pakai luas irisan yang disebut di soal.")},
  labels=["$V_1 =$", "$V_2 =$"], work=work(vals={"V_1": "Rational(k*k*b*b,2)", "V_2": "pi*k*k*b*b/16"}),
  steps=[S("Sisi irisannya", r"s(x) = #k*sqrt(x)#", "i_slice", ask=r"Seberapa lebar alasnya di $x$?", why=r"Dari sumbu-$x$ sampai kurva."),
         S("Luas persegi", r"A_1(x) = s^2 = #k*k*x#", "b_exp_dist", ask="Berapa luas irisan persegi?", why=r"$\left(#k*sqrt(x)#\right)^2 = #k*k*x#$."),
         S("Integralkan", r"V_1 = \int_0^{#b#} #k*k*x#\,dx", "i_slice", l="V_1 =", a="Rational(k*k*b*b,2)", ask="Bagaimana luas irisan menjadi volume?", why="Volume = integral luas irisan."),
         S("Luas setengah lingkaran", r"A_2(x) = \frac{1}{2}\pi\left(\frac{s}{2}\right)^2 = \frac{\pi}{8}s^2", "d_circ", ask="Berapa luas irisan setengah lingkaran?", why=r"Jari-jarinya $\frac{s}{2}$."),
         S("Integralkan lagi", r"V_2 = \frac{\pi}{8}\int_0^{#b#} #k*k*x#\,dx = \frac{\pi}{8}\cdot #Rational(k*k*b*b,2)#", "i_ftc2", l="V_2 =", a="pi*k*k*b*b/16", ask=r"Bagaimana memakai $V_1$?", why=r"Setiap irisannya $\frac{\pi}{8}$ kali irisan persegi.")],
  k="1..4", b="2..6", **ANY)

exam("uas2_4", "work", "i_work_spring a_units i_ftc2", 5)
q(r"Gaya $#F# \text{ N}$ menahan pegas teregang $#p# \text{ cm}$ dari panjang alaminya. Tentukan konstanta pegas $k$ dalam N/m, lalu kerja (dalam joule) untuk meregangkannya dari $#p# \text{ cm}$ menjadi $#r# \text{ cm}$.", ["Rational(100*F,p)", "Rational(F*(r*r-p*p),200*p)"],
  {"Rational(F,p)": ("a_units", r"Itu dalam N/cm. Ubah $#p#$ cm menjadi meter dulu."),
   "Rational(F*(r-p)**2,200*p)": ("i_work_spring", r"Regangannya dimulai dari $#p#$ cm, bukan dari panjang alami. Pakai batas $#d:Rational(p,100)#$ dan $#d:Rational(r,100)#$."),
   "Rational(F*r*r,200*p)": ("i_work_spring", r"Itu kerja dari panjang alami. Pegasnya sudah teregang $#p#$ cm."),
   "Rational(F*(r-p),100)": ("i_work_spring", r"Gayanya tidak tetap. Makin teregang, makin besar.")},
  labels=["$k =$", "$W =$"], work=work(vals={"k": "Rational(100*F,p)", "W": "Rational(F*(r*r-p*p),200*p)"}),
  steps=[S("Pakai hukum Hooke", r"#F# = k\cdot #d:Rational(p,100)#", "i_work_spring", l="k =", a="Rational(100*F,p)", ask="Bagaimana gaya bergantung pada regangan?", why=r"$F = kx$, dengan $x$ dalam meter dihitung dari panjang alami."),
         S("Tulis integralnya", r"W = \int_{#d:Rational(p,100)#}^{#d:Rational(r,100)#} #Rational(100*F,p)#x\,dx", "i_work_spring", ask="Dari regangan berapa sampai berapa?", why=r"Kerja = integral gaya terhadap jarak."),
         S("Hitung", r"W = #Rational(50*F,p)#\left(#d:Rational(r,100)#^2 - #d:Rational(p,100)#^2\right)", "i_ftc2", l="W =", a="Rational(F*(r*r-p*p),200*p)", ask="Berapa kerjanya?", why=r"Antiturunan $x$ adalah $\frac{x^2}{2}$.")],
  F=[10, 20, 30, 40, 60], p=[5, 10, 20], r=[10, 20, 30, 40], where="r>p and r!=2*p and F!=p")

exam("uas2_5", "growth lnexp", "x_growth e_eq_exp e_growth e_log_pow b_formula", 5)
q(r"Banyaknya bakteri tumbuh dengan laju sebanding dengan banyaknya saat itu. Dalam $#h#$ jam jumlahnya menjadi $#m#$ kali lipat. Tentukan $k$ pada $y = y_0e^{kt}$, lalu waktu sampai jumlahnya $#n#$ kali lipat (jam).", ["log(m)/h", "h*log(n)/log(m)"],
  {"Rational(h*(n-1),m-1)": ("e_lin_exp", r"Itu menganggap tambahannya sama banyak setiap jam. Pertumbuhannya sebanding dengan jumlahnya."),
   "Rational(h*n,m)": ("e_lin_exp", r"Perbandingan senilai tidak berlaku di sini. Dalam $#h#$ jam berikutnya jumlahnya dikali $#m#$ lagi."),
   "h*log(m)": ("e_eq_exp", r"Dari $e^{#h#k} = #m#$ diperoleh $#h#k = \ln #m#$. Berapa $k$?"),
   "h*(log(n)-log(m))": ("e_log_exp", r"$\frac{\ln #n#}{\ln #m#}$ tidak sama dengan $\ln\frac{#n#}{#m#}$.")},
  labels=["$k =$", "$t =$"], work=work(vals={"k": "log(m)/h"}, solve=("t", ["h*log(n)/log(m)"])),
  steps=[S("Pakai data $t = #h#$", r"y_0e^{#h#k} = #m#y_0 \;\Rightarrow\; e^{#h#k} = #m#", "x_growth", ask=r"Apa yang diketahui saat $t = #h#$?", why=r"$y_0$ tercoret, jadi jumlah awalnya tidak perlu diketahui."),
         S("Cari $k$", l="k =", a="log(m)/h", skill="e_eq_exp", ask=r"Bagaimana mengeluarkan $k$ dari pangkat?", why=r"Ambil $\ln$ di kedua ruas: $#h#k = \ln #m#$."),
         S("Tulis target", r"e^{kt} = #n# \;\Rightarrow\; kt = \ln #n#", "e_eq_exp", ask=r"Persamaan apa untuk $#n#$ kali lipat?", why=r"Ambil $\ln$ sekali lagi."),
         S("Selesaikan untuk $t$", r"t = \frac{\ln #n#}{k} = \frac{#h#\ln #n#}{\ln #m#}", "b_formula", l="t =", a="h*log(n)/log(m)", ask=r"Berapa $t$?", why=r"Membagi dengan $\frac{\ln #m#}{#h#}$ sama dengan mengalikan dengan kebalikannya.")],
  h="2..6", m="2..3", n=[5, 6, 7, 10, 20], **ANY)

exam("uas2_6", "mass", "i_rod i_mass1 i_ftc2 a_fr_div", 5)
q(r"Batang sepanjang $#L# \text{ m}$ punya rapat massa $\rho(x) = #a+b*x# \text{ kg/m}$, dengan $x$ jarak dari ujung kiri. Tentukan massanya $m$ dan letak pusat massanya $\bar{x}$.", ["a*L+Rational(b*L*L,2)", "Rational(3*a*L+2*b*L*L,6*a+3*b*L)"],
  {"Rational(L,2)": ("i_mass1", r"Batangnya lebih berat di kanan, jadi pusat massanya bukan di tengah."),
   "Rational(3*a*L*L+2*b*L**3,6)": ("i_mass1", r"Itu momennya. Bagi dengan massanya."),
   "(a+b*L)*L": ("i_mass1", r"Rapat massanya tidak tetap, jadi tidak bisa memakai rapat di ujung kanan untuk seluruh batang.")},
  labels=["$m =$", r"$\bar{x} =$"], work=work(vals={"m": "a*L+Rational(b*L*L,2)", r"\bar{x}": "Rational(3*a*L+2*b*L*L,6*a+3*b*L)"}),
  steps=[S("Hitung massanya", r"m = \int_0^{#L#} (#a+b*x#)\,dx", "i_mass1", l="m =", a="a*L+Rational(b*L*L,2)", ask="Bagaimana rapat yang berubah menjadi massa?", why=r"Potongan sepanjang $dx$ bermassa $\rho(x)\,dx$."),
         S("Tulis momennya", r"M = \int_0^{#L#} x(#a+b*x#)\,dx = \int_0^{#L#} (#a*x+b*x**2#)\,dx", "i_mass1", ask="Seberapa besar sumbangan tiap potongan?", why="Jarak dari ujung kiri kali massanya."),
         S("Hitung momennya", l="M =", a="Rational(3*a*L*L+2*b*L**3,6)", skill="i_ftc2", ask="Berapa momennya?", why=r"Antiturunannya $#a*x**2/2+b*x**3/3#$."),
         S("Bagi", r"\bar{x} = \frac{M}{m} = \frac{#Rational(3*a*L*L+2*b*L**3,6)#}{#a*L+Rational(b*L*L,2)#}", "a_fr_div", l=r"\bar{x} =", a="Rational(3*a*L+2*b*L*L,6*a+3*b*L)", ask="Bagaimana momen menjadi letak?", why=r"Hasilnya lebih besar dari $#Rational(L,2)#$, sesuai dengan ujung kanan yang lebih berat.")],
  L="2..6", a="1..4", b="1..4", where="not {3*L,3*a*L*L+2*b*L**3,6*(a+b*L)*L} & {6*a*L+3*b*L*L} and (3*a*L+2*b*L*L)*6 not in {3*L*(6*a+3*b*L),(3*a*L*L+2*b*L**3)*(6*a+3*b*L),6*(a+b*L)*L*(6*a+3*b*L)}")

exam("uas2_7", "hyper", "x_hyp x_hyp_inv e_inv a_sqrt", 5)
q(r"Diketahui $\sinh x = #Rational(r[0],r[1])#$. Tentukan nilai eksak $\cosh x$ dan $x$.", ["Rational(r[2],r[1])", "log(Rational(r[0]+r[2],r[1]))"],
  {"1+Rational(r[0],r[1])": ("b_rad_sum", r"$\sqrt{1 + \sinh^2 x}$ tidak sama dengan $1 + \sinh x$."),
   "log(Rational(r[0],r[1]))": ("x_hyp_inv", r"$\ln$ membatalkan $e^x$, bukan $\sinh x$. Cari dulu nilai $e^x$."),
   "log(Rational(r[2]-r[0],r[1]))": ("x_hyp", r"$\cosh x - \sinh x = e^{-x}$, jadi itu memberi $-x$.")},
  labels=[r"$\cosh x =$", "$x =$"], work=work(vals={r"\cosh x": "Rational(r[2],r[1])", "e^x": "Rational(r[0]+r[2],r[1])"}, solve=("x", ["log(Rational(r[0]+r[2],r[1]))"])),
  steps=[S("Pakai identitasnya", r"\cosh^2 x = 1 + \sinh^2 x = 1 + #Rational(r[0]**2,r[1]**2)# = #Rational(r[2]**2,r[1]**2)#", "x_hyp", ask=r"Apa hubungan $\cosh$ dan $\sinh$?", why=r"$\cosh^2 x - \sinh^2 x = 1$. Tandanya berbeda dari identitas $\sin$ dan $\cos$."),
         S("Ambil akar positif", l=r"\cosh x =", a="Rational(r[2],r[1])", skill="a_sqrt", ask="Mengapa bukan akar negatif?", why=r"$\cosh x = \frac{e^x + e^{-x}}{2}$ selalu positif."),
         S("Jumlahkan", r"e^x = \cosh x + \sinh x = #Rational(r[2],r[1])# + #Rational(r[0],r[1])# = #Rational(r[0]+r[2],r[1])#", "x_hyp_inv", ask=r"Bagaimana mendapatkan $e^x$ dari keduanya?", why=r"Suku $e^{-x}$ saling menghapus."),
         S("Ambil ln", l="x =", a="log(Rational(r[0]+r[2],r[1]))", skill="e_inv", ask=r"Berapa $x$?", why=r"$\ln e^x = x$.")],
  r=[(3, 4, 5), (4, 3, 5), (5, 12, 13), (12, 5, 13), (8, 15, 17), (15, 8, 17), (7, 24, 25), (24, 7, 25), (20, 21, 29), (21, 20, 29), (9, 40, 41), (40, 9, 41)], **ANY)

exam("uas2_8", "lnexp invtrig", "b_rat_split x_ln_int x_invtrig_int e_log_prod b_unlike", 5)
q(r"Hitung $\displaystyle\int_0^{#a#} \frac{2x + #c#}{x^2 + #a*a#}\,dx$.", "log(2)+c*pi/(4*a)",
  {"log(2)+c*pi/4": ("x_invtrig_int", r"Rumus $\tan^{-1}$ dengan $a = #a#$ masih punya faktor $\frac{1}{#a#}$ di depan."),
   "log(2*a*a)+c*pi/(4*a)": ("i_ftc2", r"$\ln(x^2 + #a*a#)$ di $x = 0$ bukan $0$."),
   "log(2)": ("b_rat_split", r"Itu baru dari suku $2x$. Suku $#c#$ di pembilang juga menyumbang."),
   "(1+Rational(c,2*a))*log(2)": ("x_ln_int", r"$\ln$ hanya muncul kalau pembilangnya turunan dari penyebut. Untuk suku $#c#$ tidak begitu.")},
  work=work(integral=("(2*x+c)/(x**2+a*a)", "x", "0", "a")),
  steps=[S("Pecah pembilangnya", r"\int_0^{#a#} \frac{2x}{x^2 + #a*a#}\,dx + \int_0^{#a#} \frac{#c#}{x^2 + #a*a#}\,dx", "b_rat_split", ask="Mengapa dipecah menjadi dua?", why=r"Suku $2x$ adalah turunan penyebutnya, suku $#c#$ bukan."),
         S("Bagian pertama", r"\Big[\ln(x^2 + #a*a#)\Big]_0^{#a#} = \ln #2*a*a# - \ln #a*a# = \ln 2", "x_ln_int", ask=r"Berapa integral $\frac{u'}{u}$?", why=r"$\ln p - \ln q = \ln\frac{p}{q}$."),
         S("Bagian kedua", r"\left[#Rational(c,a)#\tan^{-1}\frac{x}{#a#}\right]_0^{#a#} = #Rational(c,a)#\cdot\frac{\pi}{4}", "x_invtrig_int", ask="Rumus apa untuk konstanta dibagi kuadrat ditambah konstanta?", why=r"$\int \frac{dx}{x^2 + a^2} = \frac{1}{a}\tan^{-1}\frac{x}{a} + C$, dan $\tan^{-1}1 = \frac{\pi}{4}$."),
         S("Jumlahkan", r"\ln 2 + #c*pi/(4*a)#", "b_unlike", a="log(2)+c*pi/(4*a)", ask="Bisakah keduanya digabung?", why=r"$\ln 2$ dan $\pi$ tidak sejenis, jadi dibiarkan.")],
  a="2..5", c="1..6", **ANY)

quiz("uas-2", "Latihan UAS 2", "Practice final 2", 120, "uas2_1 uas2_2 uas2_3 uas2_4 uas2_5 uas2_6 uas2_7 uas2_8", "ftc subst area volume work mass lnexp growth invtrig hyper", kind="uas")
