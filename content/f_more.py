from dsl import *
from figs import *
import math

strand("F", "Barisan, logika, dan pelengkap prakalkulus", "Sequences, logic and other precalculus")

# ---------- barisan dan deret ----------
node("f_seq", "Barisan dan suku ke-n", "Sequences and the nth term", "c_fn_eval", 3.3)
q(r"Barisan $a_n = n^2 - #a#n$. Berapa $a_{#n#}$?", "n*n-a*n", {"n*n-a": "b_eval"}, a="2..5", n="4..8")
q(r"Barisan $a_1 = #a#$ dan $a_{n+1} = 2a_n + 1$. Berapa $a_3$?", "4*a+3", {"2*a+1": "", "2*a+2": ""}, a="2..25")

node("f_arith", "Barisan aritmetika", "Arithmetic sequences", "f_seq b_eq2", 3.5)
q(r"Barisan $#a#, #a+d#, #a+2*d#, \ldots$ Berapa suku ke-$#n#$?", "a+(n-1)*d", {"a+n*d": "", "n*d": ""}, a="2..9", d="3..7", n=[10, 12, 20])

node("f_arith_s", "Jumlah deret aritmetika", "Sum of an arithmetic series", "f_arith", 3.8)
q(r"Hitung $1 + 2 + 3 + \cdots + #n#$", "n*(n+1)/2", {"n*(n-1)/2": "", "n*n/2": "", "n*(n+1)": ""}, n=[10, 12, 14, 16, 18, 20, 24, 30, 40, 50, 60, 80, 99, 100, 200])

node("f_geo", "Barisan geometri", "Geometric sequences", "f_seq b_exp_pow", 3.6)
q(r"Barisan $#a#, #a*r#, #a*r*r#, \ldots$ Berapa suku ke-$#n#$?", "a*r**(n-1)", {"a*r**n": "", "a+(n-1)*(a*r-a)": "f_arith"}, a="1..7", r="2..4", n=[4, 5, 6], where="a*r**(n-1)<=330")

node("f_geo_s", "Jumlah deret geometri", "Sum of a geometric series", "f_geo a_fr_complex", 4.0)
q(r"Hitung $1 + #r# + #r**2# + \cdots + #r#^{#n#}$", "(r**(n+1)-1)/(r-1)", {"(r**n-1)/(r-1)": "", "r**(n+1)": ""}, r=[2, 3, 4, 5, 10], n="4..8", where="r**n<=260 or r==10 and n<8")

node("f_geo_inf", "Deret geometri tak hingga", "Infinite geometric series", "f_geo_s", 4.3)
q(r"Hitung $#a# + \dfrac{#a#}{#r#} + \dfrac{#a#}{#r**2#} + \cdots$", "Rational(a*r,r-1)", {"Rational(a,r-1)": "", "a+Rational(a,r)": ""}, a="1..5", r="2..10", where="gcd(a,r)==1")

node("f_sigma", "Notasi sigma", "Sigma notation", "f_seq a_add", 3.6)
q(r"Hitung $\displaystyle\sum_{k=1}^{#n#} (#a#k + 1)$", "a*n*(n+1)/2+n", {"a*n+1": "", "a*n*(n+1)/2+1": "f_sigma_p"}, a="2..6", n="3..5")
q(r"Hitung $\displaystyle\sum_{k=1}^{#n#} #c#$", "c*n", {"c": "", "c*(n-1)": ""}, c="3..7", n="4..8")

node("f_sigma_p", "Sifat-sifat notasi sigma", "Properties of sigma notation", "f_sigma b_dist b_fac_gcf", 3.9)
mc(r"$\displaystyle\sum_{k=1}^{n} (#a#a_k + b_k)$ sama dengan", r"$#a#\displaystyle\sum_{k=1}^{n} a_k + \sum_{k=1}^{n} b_k$", [r"$#a#n\displaystyle\sum_{k=1}^{n} (a_k + b_k)$", r"$#a#\displaystyle\sum_{k=1}^{n} a_k \cdot \sum_{k=1}^{n} b_k$", r"$#a#\displaystyle\sum_{k=1}^{n} (a_k + b_k)$"], a="2..25")

node("f_sigma_f", "Rumus jumlah k dan k²", "Formulas for sums of k and k²", "f_sigma_p f_arith_s b_polymul", 4.3)
q(r"Diketahui $\displaystyle\sum_{k=1}^{n} k^2 = \dfrac{n(n+1)(2n+1)}{6}$. Hitung $\displaystyle\sum_{k=1}^{#n#} (k^2 + #a#)$.", "n*(n+1)*(2*n+1)/6+a*n", {"n*(n+1)*(2*n+1)/6+a": "f_sigma"}, n=[6, 8, 10], a="2..5")
q(r"Sederhanakan $\dfrac{1}{n^2} \displaystyle\sum_{k=1}^{n} #c*k#$.", "Rational(c,2) + Rational(c,2)/n", {"c/n": "", "c*(n+1)/2": "b_rat_simp"}, c="1..9", let={"n": "Symbol('n')", "k": "Symbol('k')"})

# ---------- kombinatorika ----------
node("f_fact", "Faktorial", "Factorials", "a_mulmulti a_fr_simp", 2.8)
q(r"Hitung $\dfrac{#n#!}{#n-2#!}$", "n*(n-1)", {"n": "", "2": "", "Rational(n,n-2)": "b_rat_cancel"}, n="4..20")
q(r"Hitung $#a# \cdot 0!$", "a", {"0": ""}, a="2..12")

node("f_comb", "Kombinasi", "Combinations", "f_fact", 3.4)
q(r"Berapa banyak cara memilih $2$ orang dari $#n#$ orang?", "n*(n-1)/2", {"n*(n-1)": "", "2*n": ""}, n="5..20")

node("f_binom", "Teorema binomial", "Binomial theorem", "f_comb b_cube", 4.0)
q(r"Berapa koefisien $x^2$ pada $(x #+a#)^4$?", "6*a*a", {"a*a": "b_sq", "4*a*a": "", "6*a": ""}, a=[-5, -4, -3, -2, 2, 3, 4, 5])

node("f_induct", "Induksi matematika", "Mathematical induction", "f_logic f_arith_s", 4.6)
mc(r"Dalam induksi, setelah membuktikan kasus $n = 1$, langkah berikutnya adalah membuktikan", "jika benar untuk $n = k$, maka benar untuk $n = k + 1$", ["benar untuk $n = 2$ dan $n = 3$", "jika benar untuk $n = k + 1$, maka benar untuk $n = k$", "benar untuk semua $n$ secara langsung"])

# ---------- logika ----------
node("f_logic", "Implikasi, konvers, dan kontraposisi", "Implication, converse, contrapositive", "a_divis", 3.2)
mc(r"“#s:r[0]#.” Pernyataan mana yang pasti setara?", "#s:r[1]#", ["#s:r[2]#", "#s:r[3]#", "#s:r[4]#"], r=[
    ("Jika hujan, maka jalan basah", "Jika jalan tidak basah, maka tidak hujan", "Jika jalan basah, maka hujan", "Jika tidak hujan, maka jalan tidak basah", "Hujan dan jalan basah"),
    ("Jika $x > 3$, maka $x^2 > 9$", r"Jika $x^2 \leq 9$, maka $x \leq 3$", "Jika $x^2 > 9$, maka $x > 3$", r"Jika $x \leq 3$, maka $x^2 \leq 9$", "$x > 3$ dan $x^2 > 9$"),
    ("Jika $n$ habis dibagi $6$, maka $n$ genap", "Jika $n$ ganjil, maka $n$ tidak habis dibagi $6$", "Jika $n$ genap, maka $n$ habis dibagi $6$", "Jika $n$ tidak habis dibagi $6$, maka $n$ ganjil", "$n$ genap dan habis dibagi $6$"),
    ("Jika Ani lulus, maka Ani senang", "Jika Ani tidak senang, maka Ani tidak lulus", "Jika Ani senang, maka Ani lulus", "Jika Ani tidak lulus, maka Ani tidak senang", "Ani lulus dan Ani senang")])
mc(r"Diketahui “jika $P$ maka $Q$” benar, dan $Q$ benar. Kesimpulan tentang $P$?", "Belum bisa disimpulkan", ["$P$ benar", "$P$ salah", "$P$ dan $Q$ setara"])
mc(r"Diketahui “jika $P$ maka $Q$” benar, dan $Q$ salah. Kesimpulan tentang $P$?", "$P$ salah", ["$P$ benar", "Belum bisa disimpulkan", "$P$ dan $Q$ setara"])

node("f_counter", "Contoh penyangkal", "Counterexamples", "f_logic b_eval_neg", 3.4)
q(r"Berapa nilai $x^2 - x$ saat $x = \dfrac{1}{#b#}$? (Ini menyangkal “$x^2 \geq x$ untuk semua $x$”.)", "Rational(1-b,b*b)", {"Rational(b-1,b*b)": "a_fr_neg", "0": ""}, b="2..6")
mc(r"Mana yang menyangkal “$|a + b| = |a| + |b|$ untuk semua $a, b$”?", "$a = #a#$, $b = -#b#$", ["$a = #a#$, $b = #b#$", "$a = -#a#$, $b = -#b#$", "$a = 0$, $b = #b#$"], a="1..5", b="6..9")

node("f_quant", "Untuk semua dan ada", "For all and there exists", "f_logic", 3.5)
mc(r"Ingkaran dari “#s:r[0]#” adalah", "#s:r[1]#", ["#s:r[2]#", "#s:r[3]#", "#s:r[4]#"], r=[
    ("semua fungsi kontinu", "ada fungsi yang tidak kontinu", "semua fungsi tidak kontinu", "tidak ada fungsi yang tidak kontinu", "ada fungsi yang kontinu"),
    ("semua bilangan prima ganjil", "ada bilangan prima yang genap", "semua bilangan prima genap", "tidak ada bilangan prima yang genap", "ada bilangan prima yang ganjil"),
    ("ada siswa yang terlambat", "tidak ada siswa yang terlambat", "ada siswa yang tidak terlambat", "semua siswa terlambat", "tidak semua siswa terlambat"),
    ("untuk semua $x$, $f(x) > 0$", r"ada $x$ dengan $f(x) \leq 0$", r"untuk semua $x$, $f(x) \leq 0$", "untuk semua $x$, $f(x) < 0$", "ada $x$ dengan $f(x) > 0$")])

# ---------- pecahan parsial ----------
node("f_pf", "Pecahan parsial", "Partial fractions", "b_rat_add b_sys b_fac_tri", 4.6)
q(r"$\dfrac{#(a+b)*x + a-b#}{(x + 1)(x - 1)} = \dfrac{A}{x - 1} + \dfrac{B}{x + 1}$. Tentukan $A$ dan $B$.", ["a", "b"], labels=["$A =$", "$B =$"], a="1..7", b=[-4, -3, -2, -1, 1, 2, 3, 4], where="a!=b and a!=-b")

# ---------- bilangan kompleks ----------
node("f_cx", "Bilangan kompleks: i dan operasinya", "Complex numbers", "b_foil a_sqrt", 3.6)
q(r"Hitung $i^{#n#}$", "I**n", {"-I**n": "", "n": ""}, n="2..24", where="n%2==0")
q(r"$(#a# + i)(#a# - i)$ sama dengan berapa?", "a*a+1", {"a*a-1": "b_diffsq"}, a="2..12")

node("f_cx_root", "Akar kompleks persamaan kuadrat", "Complex roots", "f_cx b_q_disc", 4.2)
mc(r"Akar-akar $x^2 - #2*a#x + #a*a+b*b# = 0$ adalah", r"$#a# \pm #b#i$", [r"$-#a# \pm #b#i$", r"$#a# \pm #b#$", r"$#a# \pm #b*b#i$"], a="1..5", b="2..5")

# ---------- irisan kerucut ----------
node("f_ellipse", "Elips", "Ellipses", "c_circle a_fr_mul", 4.2)
q(r"Di $x$ positif berapa elips $\dfrac{x^2}{#a*a#} + \dfrac{y^2}{#b*b#} = 1$ memotong sumbu-$x$?", "a", {"a*a": "a_sqrt", "b": ""}, labels=["$x =$"], a="2..7", b="2..7", where="a!=b")

node("f_parabola", "Parabola: fokus dan direktriks", "Parabola focus and directrix", "c_parab c_dist", 4.6)
q(r"Parabola $x^2 = #4*p#y$ punya fokus di $(0, p)$. Berapa $p$?", "p", {"4*p": "", "2*p": ""}, labels=["$p =$"], p="2..25")

node("f_hyper", "Hiperbola", "Hyperbolas", "f_ellipse c_line_eq", 4.5)
mc(r"Asimtot hiperbola $\dfrac{x^2}{#a*a#} - \dfrac{y^2}{#b*b#} = 1$ adalah", r"$y = \pm\dfrac{#b#}{#a#}x$", [r"$y = \pm\dfrac{#a#}{#b#}x$", r"$y = \pm\dfrac{#b*b#}{#a*a#}x$", r"$x = \pm #a#$"], a="2..7", b="3..9", where="a!=b and gcd(a,b)==1")

node("f_conic", "Mengenali jenis irisan kerucut", "Identifying conics", "f_hyper b_q_csq", 4.7)
mc(r"$#a#x^2 - #b#y^2 = #a*b#$ adalah persamaan", "hiperbola", ["elips", "parabola", "lingkaran"], a="2..5", b="2..5", where="a!=b")
mc(r"$#a#x^2 + #b#y^2 = #a*b#$ adalah persamaan", "elips", ["hiperbola", "parabola", "lingkaran"], a="2..5", b="2..5", where="a!=b")

# ---------- polar dan parametrik ----------
node("f_polar", "Koordinat polar", "Polar coordinates", "d_ref c_dist", 4.5)
q(r"Ubah titik polar $\left(#r#, #t#\right)$ ke koordinat Cartesius.", ["r*cos(t)", "r*sin(t)"], labels=["$x =$", "$y =$"], r="2..12", m=[1, 2, 3], let={"t": "m*pi/2"})
q(r"Berapa $r$ positif untuk titik Cartesius $(#a#, -#a#)$?", "a*sqrt(2)", {"2*a": "b_rad_sum", "0": ""}, labels=["$r =$"], a="2..25")

node("f_param", "Persamaan parametrik", "Parametric equations", "c_comp_f b_formula d_pyid", 4.6)
q(r"Kurva $x = t - #a#$, $y = t^2$. Nyatakan $y$ dalam $x$.", "(x+a)**2", {"(x-a)**2": "b_eq1", "x**2+a": "c_fn_expr"}, labels=["$y =$"], form="any", a="1..25")
mc(r"Kurva $x = #r#\cos t$, $y = #r#\sin t$ adalah", "lingkaran berjari-jari $#r#$", ["garis lurus", "grafik sinus", "lingkaran berjari-jari $#r*r#$"], r="2..12")

# ---------- vektor dan matriks ----------
node("f_vec", "Vektor: penjumlahan dan panjang", "Vectors", "c_dist b_like", 3.8)
q(r"Berapa panjang vektor $\langle #a#, -#b# \rangle$?", "sqrt(a*a+b*b)", {"a-b": "", "a+b": "b_rad_sum"}, a=[3, 4, 5, 6, 7, 8, 9, 12, 15, 24], b=[3, 4, 5, 6, 7, 8, 9, 12, 15, 24], where="(a*a+b*b)**0.5%1==0")
q(r"Hitung $2\langle #a#, #b# \rangle - \langle #c#, -#d# \rangle$.", ["2*a-c", "2*b+d"], {"2*a+c": ""}, labels=["$x =$", "$y =$"], a="1..5", b="1..5", c="1..5", d="1..5")

node("f_dot", "Hasil kali titik", "Dot product", "f_vec d_special", 4.1)
q(r"Hitung $\langle #a#, #b# \rangle \cdot \langle #c#, -#d# \rangle$", "a*c-b*d", {"a*c+b*d": "a_neg_mul"}, a="1..5", b="2..5", c="2..5", d="1..5")
q(r"Berapa $k$ agar $\langle #a#, k \rangle$ tegak lurus dengan $\langle #b#, 1 \rangle$?", "-a*b", {"a*b": "", "Rational(a,b)": ""}, labels=["$k =$"], a="2..5", b="2..5")

node("f_mat", "Operasi matriks", "Matrix operations", "b_like", 3.6)
q(r"Berapa elemen baris $1$ kolom $1$ dari $\begin{pmatrix} #a# & #b# \\ 1 & 2 \end{pmatrix}\begin{pmatrix} #c# & 0 \\ #d# & 1 \end{pmatrix}$?", "a*c+b*d", {"a*c": "", "a+c": ""}, a="1..4", b="1..4", c="2..5", d="2..5")

node("f_det", "Determinan 2×2", "2×2 determinants", "f_mat a_order_neg", 3.8)
q(r"Hitung $\begin{vmatrix} #a# & #b# \\ #c# & #d# \end{vmatrix}$", "a*d-b*c", {"a*d+b*c": "", "b*c-a*d": ""}, a="2..6", b="1..5", c="2..5", d="3..7", where="a*d!=b*c")
