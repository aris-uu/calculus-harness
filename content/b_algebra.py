from dsl import *
from figs import *

strand("B", "Aljabar", "Algebra")

# ---------- variabel dan ekspresi ----------
node("b_var", "Arti variabel dan perkalian tersirat", "Variables and implied multiplication", "a_order", 2.0)
mc(r"$#a##v#$ artinya", r"$#a# \times #v#$", [r"$#a# + #v#$", r"bilangan dua angka dengan angka depan $#a#$", r"$#v#^{#a#}$"], a="3..9", v=[SYM["x"], SYM["y"], SYM["n"], SYM["t"]])
q(r"Jika $x = #v#$, berapa $#a#x$?", "a*v", {"10*a+v": "", "a+v": ""}, a="3..8", v="4..9")

node("b_eval", "Menghitung nilai ekspresi", "Evaluating expressions", "b_var a_pow", 2.2)
q(r"Hitung $#a#x + #b#$ untuk $x = #v#$.", "a*v+b", {"a*(v+b)": "a_order", "a+v+b": "b_var"}, a="2..6", b="3..9", v="3..8")
q(r"Hitung $x^2 + #a#x$ untuk $x = #v#$.", "v**2+a*v", {"2*v+a*v": "a_pow"}, a="2..5", v="3..6")

node("b_eval_neg", "Substitusi bilangan negatif", "Substituting negative numbers", "b_eval a_pow_neg a_order_neg", 2.5)
q(r"Hitung $x^2 - #a#x$ untuk $x = -#v#$.", "v**2+a*v", {"-v**2+a*v": "a_pow_neg", "v**2-a*v": "a_neg_mul", "-v**2-a*v": "a_pow_neg"}, a="2..5", v="2..6")
q(r"Hitung $-x^2 + #b#$ untuk $x = -#v#$.", "b-v**2", {"b+v**2": "a_pow_neg"}, b="3..9", v="2..5")

node("b_eval_fr", "Substitusi pecahan", "Substituting fractions", "b_eval a_pow_frac a_fr_add", 2.7)
q(r"Hitung $#a#x^2 + x$ untuk $x = \dfrac{1}{#b#}$.", "a*Rational(1,b)**2+Rational(1,b)", {"Rational(a,b)**2+Rational(1,b)": "b_coef_pow"}, a="1..8", b="2..5", where="a!=b and a!=0")

node("b_coef_pow", "Beda ax² dan (ax)²", "Coefficient and power: ax² vs (ax)²", "b_eval", 2.4)
q(r"Hitung $#a#x^2$ untuk $x = #v#$.", "a*v**2", {"(a*v)**2": "", "a*2*v": "a_pow"}, a="2..6", v="2..6")
mc(r"$(#a#x)^2$ sama dengan", "$#a**2#x^2$", ["$#a#x^2$", "$#2*a#x$", "$#2*a#x^2$"], a="3..12")

node("b_terms", "Suku, koefisien, dan konstanta", "Terms, coefficients, constants", "b_var a_neg_order", 2.2)
q(r"Berapa koefisien $x$ pada $#a#x^2 - #b#x + #c#$?", "-b", {"b": "", "a": "", "c": ""}, a="2..5", b="6..9", c="10..14")
q(r"Berapa koefisien $x$ pada $#a# - x$?", "-1", {"1": "", "0": "", "a": ""}, a="2..25")

node("b_like", "Menggabungkan suku sejenis", "Combining like terms", "b_terms a_neg_sub", 2.4)
q(r"Sederhanakan $#a#x - #b#x$", "(a-b)*x", {"(b-a)*x": "a_neg_sub", "a-b": ""}, a="2..5", b="7..12")
q(r"Sederhanakan $#a#x + #b# - #c#x - #d#$", "(a-c)*x+b-d", {"(a+c)*x+b+d": "a_neg_sub"}, a="6..9", b="2..4", c="2..4", d="5..9")

node("b_unlike", "Suku yang tidak bisa digabung", "Terms that cannot be combined", "b_like a_pow", 2.5)
mc(r"Bentuk paling sederhana dari $#a#x - #b#$ adalah", r"$#a#x - #b#$ (sudah sederhana)", ["$#a-b#x$", "$#a-b#$", "$-#a*b#x$"], a="6..9", b="2..4")
mc(r"Bentuk paling sederhana dari $x^2 + #a#x$ adalah", r"$x^2 + #a#x$ (sudah sederhana)", ["$#a+1#x^3$", "$#a#x^3$", "$#a+1#x^2$"], a="2..25")

node("b_dist", "Mengalikan masuk ke dalam kurung", "Distributing", "b_like a_props", 2.5)
q(r"Jabarkan $#a#(#b#x + #c#)$", "a*b*x+a*c", {"a*b*x+c": "", "a*b*x+a+c": ""}, form="expanded", a="2..6", b="2..5", c="3..9")
q(r"Jabarkan $x(#a#x - #b#)$", "a*x**2-b*x", {"a*x**2-b": "", "2*a*x-b*x": "a_pow"}, form="expanded", a="2..6", b="2..9")

node("b_dist_neg", "Mengalikan masuk tanda negatif", "Distributing a negative", "b_dist a_neg_mul", 2.7)
q(r"Hilangkan kurung: $-(#a#x - #b#)$", "-a*x+b", {"-a*x-b": "", "a*x-b": ""}, form="expanded", a="2..9", b="2..9")
q(r"Jabarkan $-#k#(x - #b#)$", "-k*x+k*b", {"-k*x-k*b": "", "-k*x-b": "b_dist"}, form="expanded", k="2..5", b="2..7")

node("b_dist_sub", "Mengurangkan ekspresi dalam kurung", "Subtracting a bracketed expression", "b_dist_neg", 2.9)
q(r"Sederhanakan $#a#x - (#b#x - x^2)$", "(a-b)*x+x**2", {"(a-b)*x-x**2": "b_dist_neg"}, a="5..9", b="2..4")
q(r"Sederhanakan $#a*x# - (#a*x# + #k#)$", "-k", {"k": "b_dist_neg", "2*a*x+k": "a_neg_sub"}, a="1..6", k=[SYM["h"], SYM["k"], SYM["y"]])
q(r"Sederhanakan $#a#(x + #b#) - #c#(x - #d#)$", "(a-c)*x+a*b+c*d", {"(a-c)*x+a*b-c*d": "b_dist_neg"}, a="5..7", b="2..4", c="2..4", d="2..5")

node("b_words", "Menerjemahkan kalimat menjadi ekspresi", "Words to expressions", "b_terms b_dist", 2.6)
mc(r"“$#a#$ kurangnya dari #s:w[0]# kali suatu bilangan $x$” ditulis", "$#w[1]#x - #a#$", ["$#a# - #w[1]#x$", "$#w[1]#(x - #a#)$", "$#w[1]# - #a#x$"], a="2..15", w=[("dua", 2), ("tiga", 3), ("empat", 4), ("lima", 5)], where="a!=w[1]")
mc(r"Panjang persegi panjang $#a#$ cm lebih dari lebarnya. Jika lebarnya $w$, luasnya adalah", "$w(w + #a#)$", ["$#a#w$", "$w + (w + #a#)$", "$w^2 + #a#$"], a="3..25")

# ---------- persamaan linear ----------
node("b_eq_sol", "Memeriksa penyelesaian persamaan", "Checking a solution", "b_eval a_equals", 2.4)
mc(r"Mana yang merupakan penyelesaian $#a#x - #b# = #a*s-b#$?", "$x = #s#$", ["$x = #a*s-b#$", "$x = #s+1#$", "$x = #s-2#$"], a="2..5", b="3..9", s="4..8")

node("b_eq1", "Persamaan satu langkah", "One-step equations", "b_eq_sol a_neg_sub a_fr_simp", 2.4)
q(r"Selesaikan $x + #a# = #b#$", "b-a", {"a+b": "", "a-b": "a_neg_sub"}, labels=["$x =$"], a="6..12", b="1..5")
q(r"Selesaikan $#a#x = #b#$", "Rational(b,a)", {"Rational(a,b)": "", "b-a": ""}, labels=["$x =$"], a="4..9", b="2..13", where="b%a!=0")

node("b_eq2", "Persamaan dua langkah", "Two-step equations", "b_eq1 a_neg_div", 2.6)
q(r"Selesaikan $#a#x + #b# = #a*s+b#$", "s", {"Rational(a*s+2*b,a)": ""}, labels=["$x =$"], a="3..7", b="4..9", s=[-5, -4, -3, -2, 3, 4])
q(r"Selesaikan $#b# - x = #c#$", "b-c", {"c-b": "a_neg_div", "b+c": ""}, labels=["$x =$"], b="2..6", c="8..14")

node("b_eq_both", "Variabel di kedua ruas", "Variables on both sides", "b_eq2 b_like", 2.8)
q(r"Selesaikan $#a#x + #b# = #c#x #+b+(a-c)*s#$", "s", {"s+Rational(2*b,a-c)": "b_eq2", "Rational((a-c)*s,a+c)": ""}, labels=["$x =$"], a="5..9", b="1..9", c="2..4", s=[-5, -4, -3, -2, 2, 3, 4, 5], where="b+(a-c)*s!=0")

node("b_eq_paren", "Persamaan dengan kurung", "Equations with brackets", "b_eq_both b_dist_neg", 3.0)
q(r"Selesaikan $#a#(x - #b#) = #c#x + #a*(s-b)-c*s#$", "s", {"Rational((a-c)*s-a*b+b,a-c)": "b_dist"}, labels=["$x =$"], a="4..7", b="2..5", c="2..3", s=[-3, -2, 4, 5, 6, 7, 8], where="a*(s-b)-c*s>0")

node("b_eq_frac", "Persamaan dengan pecahan", "Equations with fractions", "b_eq_paren a_fr_add a_lcm", 3.2)
q(r"Selesaikan $\dfrac{x}{#a#} + \dfrac{x}{#b#} = #k*(a+b)#$", "k*a*b", {"Rational(k*(a+b)**2,2)": "a_fr_add"}, labels=["$x =$"], a="2..4", b="3..5", k="1..3", where="gcd(a,b)==1 and a<b")

node("b_eq_types", "Persamaan tanpa solusi atau selalu benar", "No solution or always true", "b_eq_paren", 3.1)
mc(r"Penyelesaian $#a#(x + #b#) = #a#x + #c#$ adalah", "Tidak ada", ["Semua bilangan real", "$x = 0$", "$x = #c-a*b#$"], a="2..5", b="2..5", c="3..9", where="a*b!=c")
mc(r"Penyelesaian $#a#(x + #b#) = #a#x + #a*b#$ adalah", "Semua bilangan real", ["Tidak ada", "$x = 0$", "$x = #b#$"], a="2..5", b="2..5")

node("b_param", "Membedakan parameter dan variabel", "Parameters versus variables", "b_eq2 b_eval", 3.2)
q(r"Jika $#a#x + k = #b#$ dan $x = #v#$ adalah penyelesaiannya, berapa $k$?", "b-a*v", {"b+a*v": "b_eq2"}, labels=["$k =$"], a="2..5", b="6..15", v="2..5")
q(r"Berapa $k$ agar $#a# - k + #b#x = 0$ ketika $x = 0$?", "a", {"-a": "", "0": "", "a+b": "b_eval"}, labels=["$k =$"], a="2..9", b="2..5")

node("b_formula", "Mengubah subjek rumus", "Rearranging formulas", "b_eq_both b_param", 3.3)
q(r"Nyatakan $#r[1]#$ dari $#s:r[0]#$.", "r[2]", {"r[3]": "", "r[4]": ""}, labels=["$#r[1]# =$"], r=[
    ("V = x^2 h", SYM["h"], SYM["V"] / SYM["x"]**2, SYM["V"] - SYM["x"]**2, SYM["x"]**2 / SYM["V"]),
    ("V = \\pi r^2 h", SYM["h"], SYM["V"] / (sp.pi * SYM["r"]**2), SYM["V"] - sp.pi * SYM["r"]**2, sp.pi * SYM["r"]**2 / SYM["V"]),
    ("s = vt", SYM["t"], SYM["s"] / SYM["v"], SYM["s"] - SYM["v"], SYM["v"] / SYM["s"]),
    ("P = 2x + 2y", SYM["y"], (SYM["P"] - 2 * SYM["x"]) / 2, SYM["P"] - 2 * SYM["x"], (SYM["P"] + 2 * SYM["x"]) / 2),
    ("A = \\dfrac{xt}{2}", SYM["t"], 2 * SYM["A"] / SYM["x"], SYM["A"] / (2 * SYM["x"]), 2 * SYM["A"] - SYM["x"]),
    ("L = \\pi r s", SYM["s"], SYM["L"] / (sp.pi * SYM["r"]), SYM["L"] - sp.pi * SYM["r"], sp.pi * SYM["r"] / SYM["L"]),
    ("P = 2x + y", SYM["x"], (SYM["P"] - SYM["y"]) / 2, SYM["P"] - SYM["y"] / 2, (SYM["P"] + SYM["y"]) / 2),
])
q(r"Nyatakan $y$ dalam $x$ dari $#a#x + #b#y = #c#$.", "(c-a*x)/b", {"(a*x-c)/b": "a_neg_div", "c-a*x/b": "b_dist"}, labels=["$y =$"], a="2..5", b="2..7", c="3..9")

node("b_formula2", "Subjek rumus yang muncul dua kali", "Solving for a variable that appears twice", "b_formula b_fac_gcf", 3.8)
q(r"Nyatakan $m$ dari $#a#ym + #b#m = #c#x$.", "c*x/(a*y+b)", {"c*x/(a*y)-b": "", "c*x/((a+b)*y)": "b_unlike"}, labels=["$m =$"], a="2..5", b="2..5", c="2..7", where="gcd(gcd(a,b),c)==1")
q(r"Nyatakan $m$ dari $xm + y = #a#m$.", "y/(a-x)", {"y/(x-a)": "a_neg_div"}, labels=["$m =$"], a="2..25")

node("b_words_eq", "Soal cerita menjadi persamaan", "Word problems to equations", "b_words b_eq_paren", 3.2)
q(r"Jumlah tiga bilangan bulat berurutan adalah $#3*n+3#$. Berapa bilangan terkecil?", "n", {"n+1": ""}, n="8..40")
q(r"Ali $#d#$ tahun lebih tua dari Budi. Jumlah umur mereka $#2*b+d#$ tahun. Berapa umur Budi?", "b", {"b+d": ""}, b="9..25", d="2..9")

# ---------- pangkat ----------
node("b_exp_prod", "Mengalikan pangkat", "Product of powers", "a_pow b_var", 2.6)
q(r"Sederhanakan $x^{#a#} \cdot x^{#b#}$", "x**(a+b)", {"x**(a*b)": "b_exp_pow"}, a="3..6", b="2..5")
q(r"Sederhanakan $#c#x^{#a#} \cdot #d#x$", "c*d*x**(a+1)", {"c*d*x**a": "", "(c+d)*x**(a+1)": ""}, a="2..5", c="2..5", d="3..6")

node("b_exp_quot", "Membagi pangkat", "Quotient of powers", "b_exp_prod a_fr_simp", 2.7)
q(r"Sederhanakan $\dfrac{x^{#a#}}{x^{#b#}}$", "x**(a-b)", {"x**Rational(a,b)": ""}, a=[6, 8, 9, 10, 12], b="2..4")

node("b_exp_pow", "Pangkat dari pangkat", "Power of a power", "b_exp_prod", 2.7, "b_exp_prod")
q(r"Sederhanakan $(x^{#a#})^{#b#}$", "x**(a*b)", {"x**(a+b)": "b_exp_prod", "x**(a**b)": ""}, a="2..7", b="2..5", where="a+b!=a*b")

node("b_exp_dist", "Pangkat dari hasil kali dan hasil bagi", "Power of a product or quotient", "b_exp_pow b_coef_pow a_pow_frac", 2.9)
q(r"Sederhanakan $(#c#x^{#a#})^{#b#}$", "c**b*x**(a*b)", {"c*x**(a*b)": "b_coef_pow", "c*b*x**(a*b)": "a_pow", "c**b*x**(a+b)": "b_exp_pow"}, c="2..4", a="3..5", b="2..3")

node("b_exp_zero", "Pangkat nol", "Zero exponent", "b_exp_quot", 2.8)
q(r"Hitung $#a#^0$", "1", {"0": "", "a": ""}, a="3..25")
q(r"Hitung $#a#x^0$ untuk $x \neq 0$.", "a", {"1": "b_coef_pow", "0": ""}, a="2..25")

node("b_exp_neg", "Pangkat negatif", "Negative exponents", "b_exp_zero a_neg_sub", 3.0)
q(r"Hitung $#a#^{-#n#}$", "Rational(1,a**n)", {"-a**n": "", "-Rational(1,a**n)": ""}, a="2..10", n="1..3", where="a**n<=125")
q(r"Hitung $\left(\dfrac{#a#}{#b#}\right)^{-2}$", "Rational(b**2,a**2)", {"Rational(a**2,b**2)": "", "-Rational(a**2,b**2)": ""}, a="1..5", b="2..9", where="gcd(a,b)==1 and a<b")

node("b_exp_negx", "Menulis pecahan aljabar dengan pangkat negatif", "Rewriting with negative exponents", "b_exp_neg b_exp_dist", 3.2)
mc(r"$\dfrac{#a#}{x^{#n#}}$ sama dengan", "$#a#x^{-#n#}$", ["$#a#x^{1/#n#}$", r"$\dfrac{1}{#a#}x^{-#n#}$", "$-#a#x^{#n#}$"], a="2..7", n="2..5")
mc(r"$#a#x^{-#n#}$ sama dengan", r"$\dfrac{#a#}{x^{#n#}}$", [(r"$\dfrac{1}{#a#x^{#n#}}$", "b_coef_pow"), "$-#a#x^{#n#}$", r"$\dfrac{x^{#n#}}{#a#}$"], a="2..7", n="2..5")
mc(r"$\dfrac{1}{#a#x^{#n#}}$ sama dengan", r"$\dfrac{1}{#a#}x^{-#n#}$", [("$#a#x^{-#n#}$", "b_coef_pow"), "$-#a#x^{#n#}$", "$(#a#x)^{-#n#}$"], a="2..7", n="2..5")

node("b_exp_fr", "Pangkat pecahan dan bentuk akar", "Fractional exponents and radicals", "b_exp_pow a_cbrt a_fr_mean", 3.3)
mc(r"$\sqrt[#n#]{x^{#m#}}$ sama dengan", "$x^{#m#/#n#}$", ["$x^{#n#/#m#}$", "$x^{#m+n#}$", "$x^{#m*n#}$"], m="2..8", n=[3, 4, 5], where="gcd(m,n)==1")
mc(r"$#s:r[0]#$ sama dengan", "$#v#^{1/#r[1]#}$", ["$#v#^{#r[1]#}$", "$#v#^{-#r[1]#}$", r"$\dfrac{#v#}{#r[1]#}$"], r=[("\\sqrt{x}", 2, "x"), ("\\sqrt[3]{x}", 3, "x"), ("\\sqrt[4]{x}", 4, "x"), ("\\sqrt{t}", 2, "t"), ("\\sqrt[3]{t}", 3, "t"), ("\\sqrt{u}", 2, "u"), ("\\sqrt[3]{u}", 3, "u"), ("\\sqrt[5]{u}", 5, "u")], v=[SYM["x"], SYM["t"], SYM["u"]], where="str(v)==r[2]")

node("b_exp_fr_eval", "Menghitung pangkat pecahan", "Evaluating fractional powers", "b_exp_fr b_exp_neg", 3.5)
q(r"Hitung $#b**n#^{#m#/#n#}$", "b**m", {"Rational(b**n*m,n)": "", "b**n*m": ""}, b="2..5", m="2..5", n=[2, 3, 4], where="gcd(m,n)==1 and b**m<=125 and b**n<=125")
q(r"Hitung $#b**k#^{-1/#k#}$", "Rational(1,b)", {"-b": "b_exp_neg", "-Rational(b**k,k)": "b_exp_fr"}, b="2..12", k=[2, 3], where="b**k<=144")

node("b_exp_fr_ops", "Sifat pangkat dengan pangkat pecahan", "Exponent laws with fractions", "b_exp_fr b_exp_quot a_fr_addint a_fr_neg", 3.6)
q(r"Tulis sebagai satu pangkat: $x^{#r[0]#/#r[1]#} \cdot #x**n#$. Isi pangkatnya: $x^{\ldots}$", "Rational(r[0],r[1])+n", {"Rational(r[0],r[1])*n": "b_exp_prod", "Rational(r[0]+n,r[1])": "a_fr_addint"}, r=[(1, 2), (3, 2), (1, 3), (2, 3), (4, 3), (1, 4), (3, 4), (2, 5)], n="1..3")
q(r"Tulis sebagai satu pangkat: $\dfrac{x^{#n#}}{\sqrt{x}}$. Isi pangkatnya: $x^{\ldots}$", "n-Rational(1,2)", {"2*n": "b_exp_quot", "n+Rational(1,2)": "b_exp_quot"}, n="2..9")
q(r"Berapa $\dfrac{#a#}{#b#} - 1$? (Dipakai saat menurunkan $x^{#a#/#b#}$.)", "Rational(a,b)-1", {"Rational(a-1,b)": "a_fr_addint"}, a="1..5", b="2..7", where="gcd(a,b)==1 and a!=b")

node("b_exp_radx", "Akar di penyebut sebagai pangkat", "Radicals in denominators as powers", "b_exp_negx b_exp_fr", 3.6)
mc(r"$\dfrac{1}{#s:r[0]#}$ sama dengan", "$#v#^{-1/#r[1]#}$", ["$#v#^{1/#r[1]#}$", "$#v#^{-#r[1]#}$", "$-#v#^{1/#r[1]#}$"], r=[("\\sqrt{x}", 2, "x"), ("\\sqrt[3]{x}", 3, "x"), ("\\sqrt[4]{x}", 4, "x"), ("\\sqrt{t}", 2, "t"), ("\\sqrt[3]{t}", 3, "t"), ("\\sqrt{u}", 2, "u"), ("\\sqrt[3]{u}", 3, "u"), ("\\sqrt[5]{u}", 5, "u")], v=[SYM["x"], SYM["t"], SYM["u"]], where="str(v)==r[2]")
mc(r"$\dfrac{#a#}{\sqrt[#n#]{x^#m#}}$ sama dengan", "$#a#x^{-#m#/#n#}$", ["$#a#x^{-#n#/#m#}$", "$#a#x^{#m#/#n#}$", r"$\dfrac{1}{#a#}x^{-#m#/#n#}$"], a="2..12", m="2..4", n="3..5", where="m<n and gcd(m,n)==1")

# ---------- bentuk akar ----------
node("b_rad_simp", "Menyederhanakan akar bilangan", "Simplifying radicals", "a_sqrt a_factors", 2.8)
q(r"Sederhanakan $\sqrt{#a*a*b#}$ ke bentuk $m\sqrt{n}$.", "a*sqrt(b)", {"a**2*sqrt(b)": "", "b*sqrt(a)": ""}, form="surd", a="2..10", b=[2, 3, 5, 6, 7], where="a*a*b<=300")

node("b_rad_mul", "Mengalikan dan membagi akar", "Multiplying and dividing radicals", "b_rad_simp a_fr_mul", 3.0)
q(r"Hitung $#a#\sqrt{#b#} \cdot \sqrt{#b#}$", "a*b", {"a*b**2": "a_sqrt", "a*sqrt(b)": ""}, a="2..6", b=[2, 3, 5, 7])
q(r"Hitung $\dfrac{\sqrt{#a*a*b#}}{\sqrt{#b#}}$", "a", {"a**2": "a_sqrt"}, a="2..7", b=[2, 3, 5])

node("b_rad_add", "Menjumlah akar sejenis", "Adding radicals", "b_rad_simp b_like", 3.0)
q(r"Sederhanakan $\sqrt{#a*a*c#} + #b#\sqrt{#c#}$", "(a+b)*sqrt(c)", {"b*sqrt(a*a*c+c)": "", "(a*a+b)*sqrt(c)": "b_rad_simp"}, form="surd", a="2..5", b="2..5", c=[2, 3, 5])

node("b_rad_sum", "Akar tidak bisa dibagi ke penjumlahan", "Roots do not split over sums", "a_sqrt a_order", 2.7)
q(r"Hitung $\sqrt{#a**2# + #b**2#}$", "sqrt(a**2+b**2)", {"a+b": "", "a**2+b**2": "a_sqrt"}, a=[3, 4, 5, 6, 7, 8, 9, 12, 15, 16, 24], b=[3, 4, 5, 6, 7, 8, 9, 12, 15, 16, 24], where="(a*a+b*b)**0.5%1==0")
mc(r"Bentuk paling sederhana dari $\sqrt{x^2 + #a*a#}$ adalah", r"$\sqrt{x^2 + #a*a#}$ (sudah sederhana)", ["$x + #a#$", "$x + #a*a#$", "$|x| + #a#$"], a="2..12")

node("b_rad_var", "Akar dari kuadrat variabel: √(x²) = |x|", "The root of a square is |x|", "a_abs b_exp_fr", 3.4)
mc(r"Untuk semua bilangan real $x$, $\sqrt{#s:r[0]#^2}$ sama dengan", "$|#s:r[1]#|$", ["$#s:r[1]#$", r"$\pm #s:r[0]#$", "$#s:r[2]#$"], r=[("x", "x", "-x")] + [(f"(x - {a})", f"x - {a}", f"{a} - x") for a in range(1, 11)] + [(f"(x + {a})", f"x + {a}", f"-x - {a}") for a in range(1, 5)])
q(r"Hitung $\sqrt{(#a# - #b#)^2}$", "b-a", {"a-b": ""}, a="2..5", b="8..13")

node("b_rat_den", "Merasionalkan penyebut", "Rationalising the denominator", "b_rad_mul a_fr_equiv", 3.2)
q(r"Rasionalkan penyebut $\dfrac{#a#}{\sqrt{#b#}}$", "a*sqrt(b)/b", {"a*sqrt(b)": "", "Rational(a,b)": ""}, form="ratden", a="1..9", b=[2, 3, 5, 6, 7], where="gcd(a,b)==1")

node("b_conj", "Mengalikan dengan bentuk sekawan", "Using conjugates", "b_rat_den b_diffsq b_dist_sub", 3.8)
q(r"Jabarkan $(\sqrt{x + #a#} - #b#)(\sqrt{x + #a#} + #b#)$", "x+a-b**2", {"x+a+b**2": "", "x+a-b": ""}, a="3..9", b="2..5", where="a!=b*b")
q(r"Rasionalkan penyebut $\dfrac{1}{\sqrt{#a#} - #b#}$", "(sqrt(a)+b)/(a-b**2)", {"(sqrt(a)-b)/(a-b**2)": "", "(sqrt(a)+b)/(a+b**2)": "b_diffsq"}, form="ratden", a=[2, 3, 5, 6, 7, 10, 11, 13, 14, 15], b=[1, 2, 3], where="a>b*b")

# ---------- polinom ----------
node("b_poly", "Derajat dan suku utama polinom", "Degree and leading term", "b_terms", 2.7)
q(r"Berapa derajat polinom $#a#x^2 - #b#x^{#n#} + x$?", "n", {"2": "", "n+3": ""}, a="6..9", b="2..5", n="4..7")
q(r"Berapa koefisien suku utama dari $#a#x^2 - #b#x^{#n#} + x$?", "-b", {"a": "", "b": ""}, a="6..9", b="2..5", n="4..7")

node("b_poly_add", "Menjumlah dan mengurangkan polinom", "Adding and subtracting polynomials", "b_dist_sub b_unlike", 3.0)
q(r"Sederhanakan $(#a#x^2 - #b#x + #c#) - (#d#x^2 - #e#x - #f#)$", "(a-d)*x**2+(e-b)*x+c+f", {"(a-d)*x**2-(e+b)*x+c-f": "b_dist_neg"}, a="4..7", b="2..5", c="2..5", d="1..3", e="2..5", f="2..6", where="d>1 and b!=e")

node("b_foil", "Mengalikan dua binomial", "Multiplying binomials", "b_dist_neg b_exp_prod", 3.0)
q(r"Jabarkan $(x + #a#)(x - #b#)$", "expand((x+a)*(x-b))", {"x**2-a*b": "", "x**2+(a+b)*x-a*b": "a_neg_add"}, form="expanded", a="2..7", b="2..7", where="a!=b")
q(r"Jabarkan $(#p#x - #a#)(x - #b#)$", "expand((p*x-a)*(x-b))", {"p*x**2+a*b": "", "p*x**2-(a+b)*x+a*b": ""}, form="expanded", p="2..4", a="2..5", b="2..5")

node("b_sq", "Kuadrat jumlah dan selisih", "Squares of binomials", "b_foil", 3.1)
q(r"Jabarkan $(x + #a#)^2$", "expand((x+a)**2)", {"x**2+a**2": "", "x**2+a*x+a**2": ""}, form="expanded", a="2..12")
q(r"Jabarkan $(#p#x - #a#)^2$", "expand((p*x-a)**2)", {"p**2*x**2-a**2": "", "p**2*x**2+a**2": "", "p*x**2-2*a*p*x+a**2": "b_coef_pow"}, form="expanded", p="2..6", a="2..7")

node("b_diffsq", "Hasil kali jumlah dan selisih", "Product of sum and difference", "b_foil", 3.1)
q(r"Jabarkan $(#p#x - #a#)(#p#x + #a#)$", "p**2*x**2-a**2", {"p**2*x**2+a**2": "a_neg_mul", "p*x**2-a**2": "b_coef_pow"}, form="expanded", p="2..5", a="3..7")

node("b_polymul", "Mengalikan polinom", "Multiplying polynomials", "b_foil b_poly_add", 3.3)
q(r"Jabarkan $(x - #a#)(x^2 + #b#x + #c#)$", "expand((x-a)*(x**2+b*x+c))", {"x**3-a*c": ""}, form="expanded", a="2..4", b="2..5", c="1..5")

node("b_cube", "Pangkat tiga binomial", "Cubes of binomials", "b_polymul b_sq", 3.5)
q(r"Jabarkan $(x #+a#)^3$", "expand((x+a)**3)", {"x**3+a**3": "b_sq", "x**3+3*a*x**2+3*a*x+a**3": ""}, form="expanded", a=[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])
q(r"Jabarkan $(#v# + h)^3 - #v**3#$", "expand((v+h)**3-v**3)", {"h**3": "b_sq", "3*v**2*h+3*v*h**2": ""}, form="expanded", v=[SYM[c] for c in "xtuyzr"])

# ---------- pemfaktoran ----------
node("b_fac_gcf", "Mengeluarkan faktor persekutuan", "Factoring out the GCF", "b_dist a_gcf b_exp_quot", 3.0)
q(r"Faktorkan $#g*a#x^2 + #g*b#x$ sampai tuntas.", "g*x*(a*x+b)", form="factored", g="2..5", a="2..5", b="3..7", where="gcd(a,b)==1")
q(r"Faktorkan $#a#xh #+b*h**2#$", "h*(a*x+b*h)", {"x*h*(a+b)": "b_unlike"}, form="factored", a="2..9", b=[-7, -5, -3, -1, 1, 3, 5, 7], where="gcd(a,b)==1")

node("b_fac_tri", "Memfaktorkan x² + bx + c", "Factoring x² + bx + c", "b_foil b_fac_gcf", 3.2)
q(r"Faktorkan $#expand((x-a)*(x+b))#$", "(x-a)*(x+b)", {"(x+a)*(x-b)": "a_neg_add"}, form="factored", a="2..7", b="2..7", where="a!=b")
q(r"Faktorkan $#expand((x-a)*(x-b))#$", "(x-a)*(x-b)", {"(x+a)*(x+b)": "a_neg_mul"}, form="factored", a="2..6", b="3..7", where="a<b")

node("b_fac_tri2", "Memfaktorkan ax² + bx + c", "Factoring ax² + bx + c", "b_fac_tri", 3.5)
q(r"Faktorkan $#expand((p*x-a)*(x+b))#$", "(p*x-a)*(x+b)", {"(p*x+a)*(x-b)": "a_neg_add"}, form="factored", p="2..3", a="1..5", b="1..5", where="gcd(a,p)==1 and p*b!=a")

node("b_fac_ds", "Memfaktorkan selisih kuadrat", "Factoring a difference of squares", "b_diffsq b_fac_gcf a_sqrt", 3.2)
q(r"Faktorkan $x^2 - #a*a#$", "(x-a)*(x+a)", {"(x-a)**2": "b_sq"}, form="factored", a="2..12")
q(r"Faktorkan $#p*p#x^2 - #a*a#$", "(p*x-a)*(p*x+a)", {"(p*x-a)**2": "b_sq", "(p**2*x-a)*(x+a)": "b_coef_pow"}, form="factored", p="2..5", a="3..7", where="gcd(a,p)==1")

node("b_fac_ps", "Memfaktorkan kuadrat sempurna", "Factoring perfect squares", "b_sq b_fac_tri", 3.3)
q(r"Faktorkan $#expand((x-a)**2)#$", "(x-a)**2", {"(x-a)*(x+a)": "b_fac_ds", "(x+a)**2": ""}, form="factored", a=[-12, -10, -9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12])

node("b_fac_group", "Memfaktorkan dengan mengelompokkan", "Factoring by grouping", "b_fac_gcf b_polymul", 3.6)
q(r"Faktorkan sampai tuntas: $#expand((x+a)*(x**2+b))#$", "(x+a)*(x**2+b)", form="factored", a="2..6", b=[2, 3, 5, 7])

node("b_fac_cubes", "Jumlah dan selisih pangkat tiga", "Sum and difference of cubes", "b_polymul a_cbrt b_fac_gcf", 3.8)
mc(r"$x^3 #+-a**3#$ sama dengan", "$(x #+-a#)(x^2 #+a*x# + #a*a#)$", ["$(x #+-a#)(x^2 #+-a*x# + #a*a#)$", "$(x #+-a#)^3$", "$(x #+-a#)(x^2 + #a*a#)$"], a=[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 10])

node("b_fac_full", "Memfaktorkan sampai tuntas", "Factoring completely", "b_fac_ds b_fac_tri", 3.7)
q(r"Faktorkan sampai tuntas: $#c#x^3 - #c*a*a#x$", "c*x*(x-a)*(x+a)", form="factored", c="2..5", a="2..5")
q(r"Faktorkan sampai tuntas: $#c#x^2 - #c*(a+b)#x + #c*a*b#$", "(x-a)*(x-b)*c", form="factored", c="2..4", a="1..3", b="2..5", where="a<b")

node("b_fac_common", "Mengeluarkan faktor berbentuk kurung", "Factoring out a common bracket", "b_fac_gcf b_dist_sub b_exp_dist", 4.2)
q(r"Faktorkan: $#a#(x + #b#)^2 \cdot x + (x + #b#)^3$", "(x+b)**2*((a+1)*x+b)", {"(x+b)**2*(a*x+1)": ""}, form="factored", a="2..5", b="1..5", where="gcd(a+1,b)==1")
q(r"Faktorkan: $x(x - #a#)^2 - #b#(x - #a#)$", "(x-a)*(x**2-a*x-b)", {"(x-a)*(x-b)": ""}, form="factored", a="2..5", b="2..7", where="(a*a+4*b)**0.5%1!=0")

node("b_fac_exp", "Memfaktorkan dengan pangkat pecahan atau negatif", "Factoring with fractional or negative powers", "b_fac_common b_exp_fr_ops b_exp_negx", 4.8)
mc(r"$x^{1/2} #+c#x^{-1/2}$ sama dengan", "$x^{-1/2}(x #+c#)$", ["$x^{-1/2}(x^{1/2} #+c#)$", "$x^{1/2}(1 #+c#x)$", "$x^{1/2}(x #+c#)$"], c=[-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9])
mc(r"$x^{#a#/3} - #b#x^{#a-3#/3}$ sama dengan", "$x^{#a-3#/3}(x - #b#)$", ["$x^{#a-3#/3}(x^{1/3} - #b#)$", "$x^{#a#/3}(1 - #b#x)$", "$x^{#a-3#/3}(1 - #b#)$"], a=[4, 5, 7], b="2..6")

# ---------- persamaan kuadrat ----------
node("b_zero", "Sifat hasil kali nol", "Zero product property", "b_eq2 a_zero", 3.1)
q(r"Selesaikan $(x - #a#)(#p#x + #b#) = 0$", ["a", "-Rational(b,p)"], {"-a": "b_eq1"}, labels=["$x_1 =$", "$x_2 =$"], un=True, a="2..7", p="2..3", b="1..7", where="gcd(b,p)==1")

node("b_q_fac", "Persamaan kuadrat dengan pemfaktoran", "Quadratics by factoring", "b_zero b_fac_tri", 3.4)
q(r"Selesaikan $#expand((x-a)*(x+b))# = 0$", ["a", "-b"], {"-a": "b_zero"}, labels=["$x_1 =$", "$x_2 =$"], un=True, a="2..7", b="1..6", where="a!=b")
q(r"Selesaikan $x^2 = #a#x$", ["0", "a"], {"-a": "b_zero"}, labels=["$x_1 =$", "$x_2 =$"], un=True, a="2..20")

node("b_q_sqrt", "Persamaan kuadrat dengan akar", "Quadratics by square roots", "b_eq2 b_rad_simp", 3.2)
q(r"Selesaikan $#a#x^2 = #a*b*b#$", ["b", "-b"], labels=["$x_1 =$", "$x_2 =$"], un=True, a="2..5", b="2..6")
q(r"Selesaikan $(x - #a#)^2 = #b*b#$", ["a+b", "a-b"], labels=["$x_1 =$", "$x_2 =$"], un=True, a="1..6", b="2..7", where="a!=b")

node("b_q_csq", "Melengkapkan kuadrat", "Completing the square", "b_fac_ps b_q_sqrt a_fr_add", 3.9)
q(r"Isi titik-titik: $x^2 - #2*a#x + #c# = (x - #a#)^2 + \ldots$", "c-a*a", {"c+a*a": "", "c": ""}, a="2..6", c="1..15", where="c!=a*a")
q(r"Berapa bilangan yang harus ditambahkan ke $x^2 + #b#x$ agar menjadi kuadrat sempurna?", "Rational(b*b,4)", {"Rational(b,2)": "", "b*b": ""}, b="3..16")

node("b_q_form", "Rumus kuadrat", "Quadratic formula", "b_q_sqrt b_eval_neg b_rad_simp a_fr_simp", 3.8)
q(r"Selesaikan $x^2 - #2*a#x #+a*a-b# = 0$", ["a+sqrt(b)", "a-sqrt(b)"], labels=["$x_1 =$", "$x_2 =$"], un=True, a="1..5", b=[2, 3, 5, 6, 7, 10])
q(r"Selesaikan $#p#x^2 + #b*x# - #c# = 0$", ["(-b+sqrt(b*b+4*p*c))/(2*p)", "(-b-sqrt(b*b+4*p*c))/(2*p)"], labels=["$x_1 =$", "$x_2 =$"], un=True, p="2..3", b=[1, 3, 5], c=[1, 2, 3], where="(b*b+4*p*c)**0.5%1!=0")

node("b_q_disc", "Diskriminan dan banyaknya akar", "Discriminant", "b_q_form", 3.9)
mc(r"Berapa banyak akar real dari $x^2 + #b#x + #c# = 0$?", "#s:r[1]#", ["#s:r[2]#", "#s:r[3]#", "Tak hingga"], b="2..8", c="1..16", r=[(1, "Dua", "Satu", "Tidak ada"), (0, "Satu", "Dua", "Tidak ada"), (-1, "Tidak ada", "Satu", "Dua")], where="(b*b>4*c)-(b*b<4*c)==r[0]")
q(r"Berapa nilai positif $k$ agar $x^2 + kx + #a*a# = 0$ punya tepat satu akar real?", "2*a", {"a": "", "4*a": ""}, labels=["$k =$"], a="2..12")

node("b_q_sub", "Persamaan berbentuk kuadrat", "Equations quadratic in form", "b_q_fac b_exp_pow b_q_sqrt", 4.2)
q(r"Berapa banyak penyelesaian real dari $#expand((x**2-a)*(x**2-b))# = 0$?", "n", {"w": ""}, a=[-9, -4, -2, -1, 1, 2, 3, 4, 9], b=[-5, -3, 1, 2, 4, 5, 7, 9, 16, 25], where="a<b", let={"n": "2+sign(a)+sign(b)", "w": "Piecewise((2,n>3),(4,True))"})
q(r"Selesaikan $u^2 - #a+b#u + #a*b# = 0$ dengan $u = x^2$. Berapa $x$ positif yang terbesar?", "sqrt(b)", {"b": ""}, a=[1, 2, 3, 4, 5], b=[9, 16, 25, 36, 49])

node("b_q_words", "Soal cerita persamaan kuadrat", "Quadratic word problems", "b_q_fac b_words_eq", 4.0)
q(r"Panjang sebuah persegi panjang $#d#$ m lebih dari lebarnya, dan luasnya $#w*(w+d)#\ \text{m}^2$. Berapa meter lebarnya?", "w", {"w+d": ""}, w="3..9", d="1..6")

# ---------- pecahan aljabar ----------
node("b_rat_undef", "Kapan pecahan aljabar tidak terdefinisi", "When a rational expression is undefined", "a_zero b_zero", 3.2)
q(r"Untuk $x$ berapa $\dfrac{x + #a#}{x - #b#}$ tidak terdefinisi?", "b", {"-a": "", "-b": "b_eq1", "0": ""}, labels=["$x =$"], a="2..7", b="1..8", where="a!=b")

node("b_rat_simp", "Menyederhanakan pecahan aljabar", "Simplifying rational expressions", "b_fac_tri b_fac_ds a_fr_simp b_rat_undef", 3.6)
q(r"Sederhanakan $\dfrac{x^2 - #a*a#}{x - #a#}$", "x+a", {"x-a": "b_fac_ds"}, a="2..12")
q(r"Sederhanakan $\dfrac{#expand((x-a)*(x+b))#}{#expand((x-a)*(x+c))#}$", "(x+b)/(x+c)", form="single", a="1..5", b="2..5", c="1..6", where="b!=c")

node("b_rat_cancel", "Mencoret faktor, bukan suku", "Cancel factors, not terms", "a_fr_simp b_unlike", 3.3)
mc(r"$\dfrac{x + #a#}{#a#}$ sama dengan", r"$\dfrac{x}{#a#} + 1$", ["$x$", "$x + 1$", "$x + #a#$"], a="2..25")
mc(r"Mana yang boleh disederhanakan dengan mencoret $x$?", r"$\dfrac{x(x + #a#)}{x}$", [r"$\dfrac{x + #a#}{x}$", r"$\dfrac{x}{x + #a#}$", r"$\dfrac{x + #a#}{x + #b#}$"], a="2..8", b="6..13")

node("b_rat_opp", "Faktor yang berlawanan tanda", "Opposite factors", "b_dist_neg a_neg_div b_fac_gcf", 3.6)
q(r"Sederhanakan $\dfrac{#a# - x}{x - #a#}$", "-1", {"1": "", "0": ""}, a="2..25")
q(r"Sederhanakan $\dfrac{x^2 - #a*a#}{#a# - x}$", "-x-a", {"x+a": ""}, a="2..12")

node("b_rat_mul", "Mengalikan dan membagi pecahan aljabar", "Multiplying and dividing rational expressions", "b_rat_simp a_fr_div", 3.8)
q(r"Sederhanakan $\dfrac{x^2 - #a*a#}{x} \div \dfrac{x + #a#}{x^2}$", "x*(x-a)", {"(x-a)*(x+a)**2/x**3": "a_fr_div"}, a="2..12")

node("b_rat_add1", "Menjumlah pecahan aljabar berpenyebut sama", "Adding rational expressions, same denominator", "b_dist_sub a_fr_add1", 3.3)
q(r"Sederhanakan $\dfrac{#a#x}{x + #c#} - \dfrac{x - #b#}{x + #c#}$", "((a-1)*x+b)/(x+c)", {"((a-1)*x-b)/(x+c)": "b_dist_neg"}, form="single", a="3..6", b="2..7", c="1..5", where="b!=(a-1)*c")

node("b_rat_add", "Menjumlah pecahan aljabar berbeda penyebut", "Adding rational expressions", "b_rat_add1 a_fr_add b_foil", 3.9)
q(r"Jadikan satu pecahan: $\dfrac{1}{x} + \dfrac{#a#}{x + #b#}$", "((a+1)*x+b)/(x*(x+b))", {"(a+1)/(2*x+b)": "a_fr_add", "(1+a)/(x*(x+b))": "a_fr_add"}, form="single", a="1..5", b="2..7")
q(r"Jadikan satu pecahan: $\dfrac{#p#}{x + h} - \dfrac{#p#}{x}$", "-p*h/(x*(x+h))", {"p*h/(x*(x+h))": "b_dist_sub", "0": "a_fr_add"}, form="single", p="1..9")

node("b_rat_complex", "Pecahan aljabar bertingkat", "Complex rational expressions", "b_rat_add b_rat_mul a_fr_complex", 4.3)
q(r"Sederhanakan $\dfrac{\frac{1}{x} - \frac{1}{#a#}}{x - #a#}$", "-1/(a*x)", {"1/(a*x)": "b_rat_opp", "-1": ""}, form="single", a="2..25")
q(r"Sederhanakan $\dfrac{\frac{#p#}{x+h} - \frac{#p#}{x}}{h}$", "-p/(x*(x+h))", {"p/(x*(x+h))": "b_dist_sub", "-p*h**2/(x*(x+h))": "a_fr_complex"}, form="single", p="1..9")

node("b_rat_split", "Memecah pembilang", "Splitting the numerator", "b_rat_cancel b_exp_quot", 3.5)
mc(r"$\dfrac{x^2 + #a#}{x}$ sama dengan", r"$x + \dfrac{#a#}{x}$", ["$x + #a#$", "$x^2 + #a#$", r"$1 + \dfrac{#a#}{x}$"], a="2..25")
mc(r"Mana yang BENAR?", r"$\dfrac{x + #a#}{x} = 1 + \dfrac{#a#}{x}$", [r"$\dfrac{x}{x + #a#} = 1 + \dfrac{x}{#a#}$", r"$\dfrac{#a#}{x + #a#} = \dfrac{#a#}{x} + 1$", r"$\dfrac{x + #a#}{x} = #a#$"], a="2..25")

node("b_rat_eq", "Persamaan pecahan aljabar", "Rational equations", "b_rat_add b_eq_frac b_q_fac", 4.1)
q(r"Selesaikan $\dfrac{#a#}{x} = \dfrac{#b#}{x + #c#}$", "Rational(a*c,b-a)", {"-Rational(a*c,b-a)": "b_eq_both", "Rational(c,b-a)": "b_dist"}, labels=["$x =$"], a="2..6", b="1..9", c="1..8", where="a!=b and a*c%(b-a)==0")
mc(r"Penyelesaian $\dfrac{x}{x - #a#} = \dfrac{#a#}{x - #a#}$ adalah", "Tidak ada", ["$x = #a#$", "$x = 0$", "Semua bilangan real"], a="2..25")

node("b_rad_eq", "Persamaan bentuk akar", "Radical equations", "b_sq b_q_fac b_eq_sol", 4.1)
q(r"Selesaikan $\sqrt{x + #a#} = #b#$", "b*b-a", {"b-a": "", "b*b+a": "b_eq1"}, labels=["$x =$"], a="2..9", b="4..7")
q(r"Selesaikan $\sqrt{x + #a#} = x$. Berapa $x$ yang benar-benar memenuhi?", "s", {"1-s": ""}, labels=["$x =$"], s="2..9", let={"a": "s*s-s"})

# ---------- pembagian polinom ----------
node("b_pdiv", "Pembagian polinom bersusun", "Polynomial long division", "b_polymul a_divlong b_exp_quot", 4.0)
q(r"Berapa hasil bagi $#expand((x-a)*(x**2+b*x+c))#$ oleh $x - #a#$?", "x**2+b*x+c", a="1..3", b="2..4", c="1..5")

node("b_remainder", "Teorema sisa dan teorema faktor", "Remainder and factor theorems", "b_pdiv b_eval_neg b_zero", 4.2)
q(r"Berapa sisa pembagian $x^3 - #a#x + #b#$ oleh $x + #c#$?", "-c**3+a*c+b", {"c**3-a*c+b": ""}, a="2..5", b="1..9", c="1..3")
mc(r"Jika $p(#a#) = 0$ untuk polinom $p$, maka faktor dari $p(x)$ adalah", "$x - #a#$", ["$x + #a#$", "$#a#x$", "$x^{#a#}$"], a="2..25")

node("b_poly_roots", "Mencari akar polinom derajat tiga", "Solving cubics with rational roots", "b_remainder b_q_fac", 4.5)
q(r"Selesaikan $#expand((x-a)*(x-b)*(x+c))# = 0$", ["a", "b", "-c"], labels=["$x_1 =$", "$x_2 =$", "$x_3 =$"], un=True, a="1..2", b="2..5", c="1..4")

# ---------- pertidaksamaan ----------
node("b_ineq_not", "Notasi selang dan garis bilangan", "Interval notation", "a_neg_order", 2.8)
mc(r"Selang mana yang digambarkan?", "$(#a#, #b#]$", ["$[#a#, #b#)$", "$[#a#, #b#]$", "$(#a#, #b#)$"], fig=lambda p: numline([(p["a"], p["b"], False, True)]), a=[-4, -3, -2, -1], b="1..4")
mc(r"$x \geq #a#$ dalam notasi selang adalah", r"$[#a#, \infty)$", [r"$(#a#, \infty)$", r"$(-\infty, #a#]$", r"$[#a#, \infty]$"], a="-9..9")

node("b_ineq", "Pertidaksamaan linear", "Linear inequalities", "b_ineq_not b_eq_both", 3.0)
mc(r"Penyelesaian $#a#x - #b# < #a*s-b#$ adalah", "$x < #s#$", ["$x > #s#$", r"$x \leq #s#$", "$x < #a*s-b#$"], a="2..5", b="1..7", s="2..7", where="a*s!=b")

node("b_ineq_flip", "Mengalikan pertidaksamaan dengan bilangan negatif", "Flipping an inequality", "b_ineq a_neg_div", 3.2)
mc(r"Penyelesaian $-#a#x < #a*s#$ adalah", "$x > -#s#$", ["$x < -#s#$", "$x > #s#$", "$x < #s#$"], a="2..5", s="2..7")
mc(r"Penyelesaian $#b# - #a#x \geq #b+a*s#$ adalah", r"$x \leq -#s#$", [r"$x \geq -#s#$", r"$x \leq #s#$", r"$x \geq #s#$"], a="2..5", b="1..6", s="2..6")

node("b_ineq_comp", "Pertidaksamaan ganda", "Compound inequalities", "b_ineq_flip b_set", 3.4)
mc(r"Penyelesaian $#b-a*s# < #b# - #a#x < #b+a*t#$ adalah", "$-#t# < x < #s#$", ["$-#s# < x < #t#$", "$#s# < x < -#t#$", "$x < #s#$"], a="2..4", b="1..5", s="1..5", t="2..6", where="s!=t")

node("b_set", "Gabungan dan irisan selang", "Unions and intersections", "b_ineq_not", 3.0)
mc(r"$(-\infty, #b#] \cap (#a#, \infty)$ sama dengan", "$(#a#, #b#]$", [r"$(-\infty, \infty)$", "$[#a#, #b#)$", r"$\varnothing$"], a=[-3, -1, 0, 2], b="3..7")
mc(r"$x < #a#$ atau $x > #b#$ dalam notasi selang adalah", r"$(-\infty, #a#) \cup (#b#, \infty)$", [r"$(-\infty, #a#) \cap (#b#, \infty)$", "$(#a#, #b#)$", r"$(-\infty, #a#] \cup [#b#, \infty)$"], a=[-3, -1, 0], b="2..6")

node("b_sign", "Tabel tanda", "Sign charts", "b_zero a_neg_mul b_ineq_not", 3.5)
mc(r"Pada selang $(-#a#, #b#)$, tanda dari $(x + #a#)(x - #b#)$ adalah", "Negatif", ["Positif", "Nol", "Berubah-ubah"], a="1..5", b="2..6")
mc(r"Saat $x$ melewati $#a#$ dari kiri ke kanan, tanda dari $(x - #a#)^2(x + #b#)$", "Tetap positif", ["Berubah dari $-$ ke $+$", "Berubah dari $+$ ke $-$", "Tetap negatif"], a="1..5", b="1..5")
mc(r"Pada selang $(-\infty, -#a#)$, tanda dari $(x + #a#)(x - #b#)$ adalah", "Positif", ["Negatif", "Nol", "Berubah-ubah"], a="1..5", b="1..6")

node("b_ineq_q", "Pertidaksamaan kuadrat", "Quadratic inequalities", "b_sign b_fac_tri b_set", 3.8)
mc(r"Penyelesaian $#expand((x-a)*(x+b))# > 0$ adalah", "$x < -#b#$ atau $x > #a#$", ["$-#b# < x < #a#$", "$x > #a#$", "$x < -#a#$ atau $x > #b#$"], a="2..6", b="1..5", where="a!=b")
mc(r"Penyelesaian $x^2 < #a*a#$ adalah", "$-#a# < x < #a#$", ["$x < #a#$", r"$x < \pm #a#$", "$x < -#a#$ atau $x > #a#$"], a="2..12")

node("b_ineq_poly", "Pertidaksamaan polinom", "Polynomial inequalities", "b_ineq_q b_fac_full", 4.2)
mc(r"Penyelesaian $x(x - #a#)(x + #b#) \geq 0$ adalah", r"$[-#b#, 0] \cup [#a#, \infty)$", [r"$(-\infty, -#b#] \cup [0, #a#]$", r"$[#a#, \infty)$", r"$[-#b#, #a#]$"], a="1..6", b="1..6")
mc(r"Penyelesaian $x^2(x - #a#) > 0$ adalah", "$x > #a#$", ["$x < 0$ atau $x > #a#$", "$0 < x < #a#$", "$x > 0$"], a="1..25")

node("b_ineq_rat", "Pertidaksamaan pecahan", "Rational inequalities", "b_ineq_q b_rat_add", 4.4)
mc(r"Penyelesaian $\dfrac{x - #a#}{x + #b#} \leq 0$ adalah", "$(-#b#, #a#]$", ["$[-#b#, #a#]$", r"$(-\infty, -#b#) \cup [#a#, \infty)$", r"$(-\infty, #a#]$"], a="1..6", b="1..6")
mc(r"Penyelesaian $\dfrac{1}{x} < \dfrac{1}{#a#}$ adalah", "$x < 0$ atau $x > #a#$", ["$x > #a#$", "$x < #a#$", "$0 < x < #a#$"], a="2..25")

# ---------- nilai mutlak ----------
node("b_abs_def", "Definisi nilai mutlak sebagai dua kasus", "Absolute value as two cases", "a_abs b_dist_neg b_ineq_not", 3.2)
mc(r"Jika $x < #a#$, maka $|x - #a#|$ sama dengan", "$#a# - x$", ["$x - #a#$", "$x + #a#$", "$-x - #a#$"], a="1..15")

node("b_abs_eq", "Persamaan nilai mutlak", "Absolute value equations", "b_abs_def b_eq2", 3.4)
q(r"Selesaikan $|#p#x - #a#| = #b#$", ["Rational(a+b,p)", "Rational(a-b,p)"], labels=["$x_1 =$", "$x_2 =$"], un=True, p="2..3", a="1..7", b="2..9", where="a!=b")
mc(r"Penyelesaian $|x + #a#| = -#b#$ adalah", "Tidak ada", ["$x = -#a+b#$", "$x = #b-a#$", "Semua bilangan real"], a="1..5", b="6..9")

node("b_abs_ineq", "Pertidaksamaan nilai mutlak", "Absolute value inequalities", "b_abs_eq b_ineq_comp", 3.7)
mc(r"Penyelesaian $|x - #a#| < #b#$ adalah", "$#a-b# < x < #a+b#$", ["$x < #a+b#$", "$x < #a-b#$ atau $x > #a+b#$", "$-#b# < x < #b#$"], a="1..5", b="2..6")
mc(r"Penyelesaian $|x - #a#| > #b#$ adalah", "$x < #a-b#$ atau $x > #a+b#$", ["$x > #a+b#$", "$#a-b# < x < #a+b#$", r"$x > \pm #a+b#$"], a="1..5", b="2..6")
mc(r"“Jarak $x$ ke $#a#$ kurang dari $#d:b/10#$” ditulis", "$|x - #a#| < #d:b/10#$", ["$|x + #a#| < #d:b/10#$", "$|x| - #a# < #d:b/10#$", "$|x - #d:b/10#| < #a#$"], a="2..6", b=[1, 2, 5])

# ---------- sistem persamaan ----------
node("b_sys", "Sistem persamaan linear dua variabel", "Linear systems in two variables", "b_formula b_eq_paren", 3.4)
q(r"Selesaikan $y = #a#x - #b#$ dan $#c#x + y = #(a+c)*s-b#$.", ["s", "a*s-b"], labels=["$x =$", "$y =$"], a="2..4", b="1..5", c="2..5", s="2..4")
q(r"Selesaikan $#a#x + #b#y = #a*s+b*t#$ dan $#c#x - #b#y = #c*s-b*t#$.", ["s", "t"], labels=["$x =$", "$y =$"], a="2..4", b="2..5", c="1..3", s="2..5", t=[-2, -1, 1, 2, 3], where="c>1")

node("b_sys_words", "Soal cerita sistem persamaan", "Word problems with systems", "b_sys b_words_eq", 3.7)
q(r"Tiket dewasa $#p#$ ribu dan tiket anak $#r#$ ribu rupiah. Terjual $#m+n#$ tiket seharga $#p*m+r*n#$ ribu rupiah. Berapa tiket dewasa yang terjual?", "m", {"n": ""}, p=[20, 30, 40, 50], r=[10, 15], m=[5, 8, 12, 15, 20], n=[6, 10, 16, 25, 30])

node("b_sys_non", "Sistem dengan persamaan kuadrat", "Nonlinear systems", "b_sys b_q_fac", 4.0)
q(r"Kurva $y = x^2$ dan garis $y = #a-b#x + #a*b#$ berpotongan di $x$ berapa saja?", ["a", "-b"], labels=["$x_1 =$", "$x_2 =$"], un=True, a="2..7", b="1..5", where="a-b>1")

node("b_sys3", "Sistem tiga variabel", "Systems in three variables", "b_sys", 4.2)
q(r"Selesaikan $x + y + z = #a+b+c#$, $x - y = #a-b#$, dan $y + z = #b+c#$.", ["a", "b", "c"], labels=["$x =$", "$y =$", "$z =$"], a="3..6", b="1..2", c="2..5")
