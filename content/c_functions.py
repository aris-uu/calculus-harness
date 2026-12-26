from dsl import *
from figs import *
import math

strand("C", "Fungsi dan grafik", "Functions and graphs")
i = lambda p, k: int(p[k])

# ---------- koordinat dan garis ----------
node("c_coord", "Titik koordinat dan kuadran", "Coordinates and quadrants", "a_neg_order", 1.8)
mc(r"Berapa koordinat titik $P$?", "$(#a#, #b#)$", ["$(#b#, #a#)$", "$(#-a#, #b#)$", "$(#a#, #-b#)$"], fig=lambda p: plot([], pts=[(i(p, "a"), i(p, "b"), True, "P")]), a=[-4, -3, -2, 2, 4], b=[-3, -2, 1, 3], where="abs(a)!=abs(b)")

node("c_slope", "Kemiringan dari dua titik", "Slope from two points", "c_coord a_neg_div a_fr_simp", 2.8)
q(r"Berapa kemiringan (gradien) garis melalui $(#a#, #b#)$ dan $(#c#, #d#)$?", "Rational(d-b,c-a)", {"Rational(c-a,d-b)": "", "-Rational(d-b,c-a)": "a_neg_sub"}, a=[-3, -1, 1, 2], b=[-4, 1, 5], c=[3, 4, 6], d=[-2, 2, 7], where="c!=a and d!=b and abs(d-b)!=abs(c-a)")

node("c_slope_g", "Membaca kemiringan dari grafik", "Reading slope from a graph", "c_slope", 2.9)
q(r"Berapa kemiringan garis ini?", "Rational(n,d)", {"Rational(d,n)": "c_slope", "-Rational(n,d)": ""}, fig=lambda p: plot([lambda x: int(p["n"]) / int(p["d"]) * x + 1], pts=[(0, 1, True), (i(p, "d"), 1 + i(p, "n"), True)]), n=[-3, -2, -1, 1, 2, 3], d=[1, 2, 3, 4], where="abs(n)!=d and gcd(n,d)==1")

node("c_slope_mean", "Arti kemiringan sebagai laju perubahan", "Slope as a rate of change", "c_slope a_rate", 3.0)
q(r"Suhu air (°C) setelah $t$ menit adalah $#a# + #b#t$. Berapa derajat suhu naik setiap menit?", "b", {"a": "", "a+b": ""}, a=[20, 25, 30], b="3..8")
mc(r"Garis dengan kemiringan $-#a#$: jika $x$ bertambah $1$, maka $y$", "berkurang $#a#$", ["bertambah $#a#$", "berkurang $1$", "menjadi $-#a#$"], a="2..25")

node("c_line_eq", "Persamaan garis y = mx + c", "Slope-intercept form", "c_slope b_formula", 3.4)
q(r"Berapa kemiringan garis $#a#x + #b#y = #c#$?", "Rational(-a,b)", {"Rational(a,b)": "a_neg_div", "a": "b_formula", "Rational(-b,a)": ""}, a="2..5", b="2..7", c="3..9", where="a!=b")
mc(r"Persamaan garis pada gambar adalah", "$y = #m*x+c#$", ["$y = #-m*x+c#$", "$y = #c*x+m#$", "$y = #m*x-c#$"], fig=lambda p: plot([lambda x: int(p["m"]) * x + int(p["c"])]), m=[-3, -2, 2, 3], c=[-3, -1, 1, 4], where="m!=c")

node("c_line_pt", "Garis dari satu titik dan kemiringan", "Point-slope form", "c_line_eq b_dist_neg", 3.5)
q(r"Garis dengan kemiringan $#m#$ melalui $(#a#, #b#)$. Tulis persamaannya.", "m*(x-a)+b", {"m*x+b": "", "m*(x+a)+b": "a_neg_sub"}, labels=["$y =$"], m=[-3, -2, 2, 3, 4], a=[-2, 1, 2, 3], b=[-1, 2, 5], where="b!=0")

node("c_line_2pt", "Garis melalui dua titik", "Line through two points", "c_line_pt", 3.6)
q(r"Tulis persamaan garis melalui $(#a#, #b#)$ dan $(#a+d#, #b+m*d#)$.", "m*(x-a)+b", {"m*x+b": "c_line_pt", "(x-a)/m+b": "c_slope", "-m*(x-a)+b": "c_slope"}, labels=["$y =$"], m=[-3, -2, 2, 3, 4], a=[-2, -1, 1, 2], b=[-3, 1, 4], d=[2, 3])

node("c_hv", "Garis mendatar dan tegak", "Horizontal and vertical lines", "c_slope a_zero", 3.0)
mc(r"Garis $y = #a#$ adalah garis", "mendatar, kemiringannya $0$", ["tegak, kemiringannya $0$", "mendatar, kemiringannya tidak terdefinisi", "miring, kemiringannya $#a#$"], a="-9..9", where="a!=0")
mc(r"Kemiringan garis tegak $x = #a#$", "tidak terdefinisi", ["sama dengan $0$", "sama dengan $#a#$", "sama dengan $1$"], a="-9..9", where="a!=0")

node("c_par", "Garis sejajar dan tegak lurus", "Parallel and perpendicular lines", "c_line_eq a_fr_div", 3.5)
q(r"Berapa kemiringan garis yang tegak lurus dengan $y = \dfrac{#a#}{#b#}x + #c#$?", "Rational(-b,a)", {"Rational(b,a)": "", "Rational(-a,b)": "", "Rational(a,b)": ""}, a="1..5", b="2..7", c="1..5", where="gcd(a,b)==1 and a!=b")

node("c_intercept", "Titik potong dengan sumbu", "Intercepts", "c_line_eq b_q_fac", 3.6)
q(r"Di $x$ berapa garis $y = #a#x - #b#$ memotong sumbu-$x$?", "Rational(b,a)", {"-b": "", "Rational(-b,a)": "b_eq1"}, labels=["$x =$"], a="2..5", b="3..9", where="a!=b")
q(r"Berapa nilai $y$ di titik potong $y = #expand((x-a)*(x+b))#$ dengan sumbu-$y$?", "-a*b", {"a*b": "", "a": ""}, a="2..5", b="1..6", where="a!=b")

node("c_dist", "Jarak dua titik", "Distance formula", "c_coord d_pyth b_rad_simp a_neg_sub", 3.4)
q(r"Berapa jarak antara $(#a#, #b#)$ dan $(#a+c#, #b-d#)$?", "sqrt(c*c+d*d)", {"c+d": "b_rad_sum", "c*c+d*d": ""}, a=[-3, -1, 2], b=[-2, 1, 4], c=[3, 6, 5, 1, 2], d=[4, 8, 12, 3])

node("c_mid", "Titik tengah", "Midpoint", "c_coord a_neg_add a_fr_mean", 2.6)
q(r"Berapa titik tengah $(#a#, #b#)$ dan $(#c#, #d#)$?", ["Rational(a+c,2)", "Rational(b+d,2)"], {"Rational(c-a,2)": ""}, labels=["$x =$", "$y =$"], a=[-4, -1, 2], b=[-5, 1, 3], c=[3, 6, 8], d=[2, 7])

node("c_circle", "Persamaan lingkaran", "Equation of a circle", "c_dist b_sq", 3.8)
mc(r"Pusat dan jari-jari lingkaran $(x - #a#)^2 + (y + #b#)^2 = #r*r#$ adalah", "$(#a#, -#b#)$, $r = #r#$", ["$(-#a#, #b#)$, $r = #r#$", "$(#a#, -#b#)$, $r = #r*r#$", "$(-#a#, #b#)$, $r = #r*r#$"], a="1..5", b="1..5", r="2..6")
q(r"Separuh atas lingkaran $x^2 + y^2 = #r*r#$ adalah grafik fungsi apa?", "sqrt(r*r-x*x)", {"r-x": "b_rad_sum"}, labels=["$y =$"], r="2..10")

node("c_circle_csq", "Lingkaran dengan melengkapkan kuadrat", "Circles by completing the square", "c_circle b_q_csq", 4.3)
q(r"Berapa jari-jari lingkaran $x^2 + y^2 - #2*a#x + #2*b#y + #a*a+b*b-r*r# = 0$?", "r", {"r*r": ""}, a="2..4", b="2..5", r="2..4", where="a*a+b*b-r*r>0")

# ---------- konsep fungsi ----------
node("c_fn", "Fungsi: masukan menghasilkan satu keluaran", "A function takes an input and gives one output", "b_eval c_coord", 2.8)
mc(r"$#s:f#(#a#) = #b#$ artinya", "jika masukannya $#a#$, keluarannya $#b#$", ["$#s:f#$ dikali $#a#$ sama dengan $#b#$", "jika masukannya $#b#$, keluarannya $#a#$", "$#s:f# = #b# : #a#$"], a="2..6", b="7..12", f=["f", "g"])
mc(r"Tabel mana yang BUKAN fungsi dari $x$?", r"$x: #a#, #a#, #a+1#$; $y: 1, 2, 3$", [r"$x: #a#, #a+1#, #a+2#$; $y: 1, 1, 1$", r"$x: #a#, #a+1#, #a+2#$; $y: 3, 2, 1$", r"$x: #a#, #a+1#, #a+3#$; $y: 0, 5, 0$"], a="1..25")

node("c_vert", "Uji garis tegak", "Vertical line test", "c_fn", 3.0)
mc(r"Grafik mana yang BUKAN grafik fungsi $y = f(x)$?", lambda p: plot([(lambda x, s=s: s * math.sqrt(max(0, i(p, "r") ** 2 - (x - i(p, "k")) ** 2)), i(p, "k") - i(p, "r"), i(p, "k") + i(p, "r")) for s in (1, -1)] if p["r"] < 4 else [lambda x: math.sqrt(x - i(p, "k") + 1), lambda x: -math.sqrt(x - i(p, "k") + 1)], w=150).replace("c2", "c1"), [lambda p: plot([lambda x: x * x - 3], w=150), lambda p: plot([lambda x: -x / 2 + i(p, "k")], w=150), lambda p: plot([lambda x: abs(x) - 2], w=150)], r=[2, 3, 4], k=[-1, 0, 1])

node("c_fn_eval", "Menghitung nilai fungsi", "Evaluating a function", "c_fn b_eval_neg b_coef_pow", 3.0)
q(r"Jika $f(x) = #a#x^2 - #b#x$, berapa $f(-#c#)$?", "a*c**2+b*c", {"a*c**2-b*c": "b_eval_neg", "-a*c**2+b*c": "b_eval_neg", "(a*c)**2+b*c": "b_coef_pow"}, a="2..3", b="2..6", c="1..3", where="a*c!=b")

node("c_fn_expr", "Memasukkan ekspresi ke dalam fungsi", "Substituting an expression into a function", "c_fn_eval b_exp_dist b_dist", 3.4)
q(r"Jika $f(x) = x^2 + #a#$, berapa $f(#b#x)$?", "b**2*x**2+a", {"b*x**2+a": "b_coef_pow", "b*x**2+a*b": "c_fn_notmul"}, a="1..7", b="2..5")
q(r"Jika $f(x) = #a#x - #b#$, berapa $f(x^2)$?", "a*x**2-b", {"(a*x-b)**2": ""}, a="2..6", b="1..7")

node("c_fn_xh", "Menghitung f(x + h)", "Evaluating f(x + h)", "c_fn_expr b_sq", 3.6)
q(r"Jika $f(x) = x^2 - #a#x$, berapa $f(x + h)$?", "(x+h)**2-a*(x+h)", {"x**2-a*x+h": "c_fn_notmul", "x**2+h**2-a*x-a*h": "b_sq", "(x+h)**2-a*x+h": "b_dist_neg"}, form="any", a="2..25")
q(r"Jika $f(x) = \dfrac{#p#}{x}$, berapa $f(x + h)$?", "p/(x+h)", {"p/x+h": "", "p/x+p/h": "c_fn_notmul"}, p="1..12")

node("c_fn_notmul", "f(…) bukan perkalian", "f(…) is not multiplication", "c_fn_eval", 3.1)
mc(r"Untuk fungsi $f$ sembarang, mana yang selalu benar?", "$#n#f(x) + f(x) = #n+1#f(x)$", ["$f(#n#x) = #n#f(x)$", "$f(x + #n#) = f(x) + f(#n#)$", "$f(x + #n#) = f(x) + #n#$"], n="2..12")
q(r"Jika $f(x) = x^2$, berapa $f(#a# + #b#) - f(#a#)$?", "(a+b)**2-a**2", {"b**2": "", "b": ""}, a="1..6", b="1..5")

node("c_dq", "Hasil bagi selisih", "Difference quotient", "c_fn_xh b_fac_gcf b_rat_complex b_poly_add", 4.5)
q(r"Sederhanakan $\dfrac{f(x + h) - f(x)}{h}$ untuk $f(x) = x^2 + #a#x$.", "2*x+h+a", {"h+a": "c_fn_xh", "h": "c_fn_xh", "1": "c_fn_notmul"}, a="2..25")
q(r"Sederhanakan $\dfrac{f(x + h) - f(x)}{h}$ untuk $f(x) = #a#x - #b#$.", "a", {"1": "c_fn_notmul"}, a="2..7", b="2..7")

node("c_avg", "Laju perubahan rata-rata", "Average rate of change", "c_fn_eval c_slope_mean", 3.5)
q(r"Berapa laju perubahan rata-rata $f(x) = x^2 + #a#$ dari $x = #b#$ ke $x = #c#$?", "b+c", {"c**2-b**2": "", "2*c": ""}, a="1..5", b="1..3", c="4..7", where="c-b>1")
q(r"Posisi mobil $s(t) = #a#t^2$ meter. Berapa kecepatan rata-rata (m/detik) dari $t = 1$ sampai $t = #c#$?", "a*(c+1)", {"a*c**2-a": "", "a*c": "", "a*c**2": ""}, a="2..6", c="3..6")

# ---------- daerah asal ----------
node("c_dom_fr", "Daerah asal fungsi pecahan", "Domain of a rational function", "c_fn_eval b_rat_undef b_fac_ds", 3.6)
mc(r"Daerah asal $f(x) = \dfrac{x}{x^2 - #a*a#}$ adalah semua bilangan real kecuali", r"$x = #a#$ dan $x = -#a#$", ["$x = #a#$", "$x = 0$", "$x = 0$, $x = #a#$, dan $x = -#a#$"], a="2..12")

node("c_dom_rt", "Daerah asal fungsi akar", "Domain of a root function", "c_fn_eval b_ineq_flip a_sqrt", 3.6)
mc(r"Daerah asal $f(x) = \sqrt{#a# - x}$ adalah", r"$x \leq #a#$", [r"$x \geq #a#$", r"$x \geq 0$", r"$x < #a#$"], a="1..25")

node("c_dom_mix", "Daerah asal gabungan", "Domains with several conditions", "c_dom_fr c_dom_rt b_ineq_q", 4.2)
mc(r"Daerah asal $f(x) = \dfrac{1}{\sqrt{x - #a#}}$ adalah", "$x > #a#$", [r"$x \geq #a#$", r"$x \neq #a#$", "$x > 0$"], a="1..15")
mc(r"Daerah asal $f(x) = \dfrac{\sqrt{x}}{x - #a#}$ adalah", r"$x \geq 0$ dan $x \neq #a#$", [r"$x \neq #a#$", r"$x \geq #a#$", r"$x > 0$ dan $x \neq #a#$"], a="1..15")

# ---------- membaca grafik ----------
def _cub(p):
    a = int(p["a"])
    return lambda x: a * (x ** 3 - 12 * x) / 8


node("c_read", "Membaca nilai fungsi dari grafik", "Reading values from a graph", "c_fn c_coord", 3.0)
q(r"Dari grafik $y = f(x)$, berapa $f(#v#)$?", "a*(v-h)**2+k", {"v": "", "-a*(v-h)**2-k": ""}, fig=lambda p: plot([lambda x: i(p, "a") * (x - i(p, "h")) ** 2 + i(p, "k")]), a=[-1, 1], h=[-1, 0, 1], k=[-3, -2, 2, 3], v=[-2, -1, 0, 1, 2, 3], where="abs(a*(v-h)**2+k)<=4 and v!=h")
q(r"Berapa banyak penyelesaian $f(x) = #c#$ berdasarkan grafik ini?", "n", {"c": ""}, fig=lambda p: plot([lambda x: i(p, "a") * (x ** 3 - 12 * x) / 8 + i(p, "b")]), a=[-1, 1], b=[-1, 0, 1], c=[-4, -3, -2, -1, 0, 1, 2, 3, 4], where="abs(c-b)!=2 and abs(c-b)<=3", let={"n": "Piecewise((3,abs(c-b)<2),(1,True))"})

node("c_read_sign", "Kapan grafik positif atau negatif", "Where a graph is positive or negative", "c_read b_set", 3.2)
mc(r"Pada selang mana $f(x) #s:s[1]# 0$?", "$#a# < x < #b#$", ["$x < #a#$ atau $x > #b#$", "$x < 0$", "$x > #b#$"], fig=lambda p: plot([lambda x: .5 * p["s"][0] * (x - i(p, "a")) * (x - i(p, "b"))]), a=[-4, -3, -2, -1], b=[1, 2, 3, 4], s=[(1, "<"), (-1, ">")], where="2<b-a<=6")

node("c_read_inc", "Kapan grafik naik atau turun", "Where a graph rises or falls", "c_read b_ineq_not", 3.2)
mc(r"Pada selang mana $f$ turun?", "$#c-2# < x < #c+2#$", ["$x < #c-2#$ atau $x > #c+2#$", "$x < #c#$", "$f$ tidak pernah turun"], fig=lambda p: plot([lambda x: ((x - i(p, "c")) ** 3 - 12 * (x - i(p, "c"))) / 8 + i(p, "b")]), c=[-1, 0, 1], b=[-1, 0, 1, 2])

node("c_read_ext", "Titik maksimum dan minimum pada grafik", "Maxima and minima on a graph", "c_read_inc", 3.3)
q(r"Di $x$ berapa grafik ini mencapai maksimum lokal?", "c-2", {"c+2": "", "2+b": "c_read"}, labels=["$x =$"], fig=lambda p: plot([lambda x: ((x - i(p, "c")) ** 3 - 12 * (x - i(p, "c"))) / 8 + i(p, "b")]), c=[-1, 0, 1], b=[-1, 0, 1, 2])

node("c_meet", "Perpotongan dua grafik", "Intersections of graphs", "c_read b_sys", 3.5)
mc(r"Garis lurus adalah grafik $f$, parabola adalah grafik $g$. Pada selang mana $f(x) > g(x)$?", "$#p# < x < #q#$", ["$x < #p#$ atau $x > #q#$", "$x > #q#$", "$x < #p#$"], fig=lambda p: plot([lambda x: i(p, "m") * x + i(p, "b"), lambda x: (x - i(p, "p")) * (x - i(p, "q")) + i(p, "m") * x + i(p, "b")]), p=[-3, -2, -1, 0], q=[1, 2, 3], m=[-1, 1], b=[-1, 0, 1], where="2<q-p<=4 and abs(m*p+b)<=4 and abs(m*q+b)<=4")

# ---------- grafik dasar ----------
_basic = {"$y = x^2$": lambda x: x * x, "$y = x^3$": lambda x: x ** 3, r"$y = \sqrt{x}$": lambda x: math.sqrt(x), r"$y = \dfrac{1}{x}$": lambda x: 1 / x, "$y = |x|$": abs}
node("c_g_basic", "Grafik dasar: x², x³, √x, 1/x, |x|", "Basic graphs", "c_read c_line_eq a_abs a_sqrt a_fr_mean", 3.4)
for _name, _f in _basic.items():
    _w = [n for n in _basic if n != _name][:3]
    mc(r"Grafik ini adalah grafik fungsi", _name, _w, fig=lambda p, f=_f: plot([f]))
mc(r"Mana grafik $y = \sqrt{x}$?", lambda p: plot([lambda x: math.sqrt(x)], w=150), [lambda p: plot([lambda x: x * x], w=150), lambda p: plot([lambda x: 1 / x], w=150), lambda p: plot([lambda x: abs(x)], w=150)])

node("c_sh_v", "Geser grafik ke atas dan ke bawah", "Vertical shifts", "c_g_basic", 3.5)
mc(r"Grafik $y = x^2 - #a#$ diperoleh dari $y = x^2$ dengan menggeser", "$#a#$ satuan ke bawah", ["$#a#$ satuan ke atas", "$#a#$ satuan ke kanan", "$#a#$ satuan ke kiri"], a="2..25")

node("c_sh_h", "Geser grafik ke kiri dan ke kanan", "Horizontal shifts", "c_sh_v c_fn_expr", 3.7)
mc(r"Grafik $y = (x + #a#)^2$ diperoleh dari $y = x^2$ dengan menggeser", "$#a#$ satuan ke kiri", ["$#a#$ satuan ke kanan", "$#a#$ satuan ke atas", "$#a#$ satuan ke bawah"], a="2..25")
mc(r"Persamaan grafik ini adalah", "$y = |x #+-a#|$", ["$y = |x #+a#|$", "$y = |x| #+-a#$", "$y = |x| #+a#$"], fig=lambda p: plot([lambda x: abs(x - i(p, "a"))]), a=[-4, -3, -2, -1, 1, 2, 3, 4])

node("c_refl", "Pencerminan grafik", "Reflections", "c_sh_v c_fn_expr a_pow_neg", 3.7)
mc(r"Grafik $#s:r[0]#$ adalah grafik $y = f(x)$ yang dicerminkan terhadap", "sumbu-$#s:r[1]#$", ["sumbu-$#s:r[2]#$", "titik asal", "garis $y = x$"], r=[("y = -f(x)", "x", "y"), ("y = f(-x)", "y", "x")])
mc(r"Mana grafik $y = \sqrt{-x}$?", lambda p: plot([lambda x: math.sqrt(-x)], w=150), [lambda p: plot([lambda x: -math.sqrt(x)], w=150), lambda p: plot([lambda x: math.sqrt(x)], w=150), lambda p: plot([lambda x: -math.sqrt(-x)], w=150)])

node("c_str", "Meregangkan dan memampatkan grafik", "Stretches and compressions", "c_sh_h", 3.9)
mc(r"Titik $(#a#, #b#)$ ada pada grafik $y = f(x)$. Titik mana yang pasti ada pada $y = #c#f(x)$?", "$(#a#, #b*c#)$", ["$(#a*c#, #b#)$", "$(#a*c#, #b*c#)$", "$(#a#, #b+c#)$"], a="2..5", b="3..7", c="2..4")
mc(r"Titik $(#a*c#, #b#)$ ada pada grafik $y = f(x)$. Titik mana yang pasti ada pada $y = f(#c#x)$?", "$(#a#, #b#)$", ["$(#a*c*c#, #b#)$", "$(#a*c#, #b*c#)$", "$(#a#, #b*c#)$"], a="1..4", b="2..7", c="2..4")

node("c_transf", "Gabungan beberapa transformasi", "Combined transformations", "c_str c_refl", 4.1)
mc(r"Persamaan grafik ini adalah", "$y = -(x #+-a#)^2 #+b#$", ["$y = -(x #+a#)^2 #+b#$", "$y = (x #+-a#)^2 #+b#$", "$y = -(x #+-a#)^2 #+-b#$"], fig=lambda p: plot([lambda x: -(x - i(p, "a")) ** 2 + i(p, "b")]), a=[-3, -2, -1, 1, 2, 3], b=[-1, 1, 2, 3, 4])

node("c_parab", "Puncak dan grafik parabola", "Vertex and graph of a parabola", "c_transf b_q_csq c_intercept", 4.2)
q(r"Tentukan titik puncak parabola $y = x^2 - #2*a#x + #c#$.", ["a", "c-a*a"], {"-a": "", "2*a": ""}, labels=["$x =$", "$y =$"], a="1..5", c="1..9", where="c!=a*a")
q(r"Berapa nilai maksimum $f(x) = -x^2 + #2*a#x + #c#$?", "a*a+c", {"a": "", "c": ""}, a="1..5", c="1..9")

# ---------- fungsi sepotong-sepotong ----------
node("c_pw", "Menghitung fungsi sepotong-sepotong", "Evaluating piecewise functions", "c_fn_eval b_ineq_not", 3.4)
q(r"Diketahui $f(x) = \begin{cases} x^2 & x < #a# \\ #b#x + 1 & x \geq #a# \end{cases}$. Berapa $f(#a#)$?", "a*b+1", {"a*a": "b_ineq_not", "a*a+a*b+1": ""}, a="1..4", b="2..5", where="a*a!=a*b+1")
q(r"Diketahui $f(x) = \begin{cases} #c# - x & x \leq 0 \\ x^2 & x > 0 \end{cases}$. Berapa $f(-#a#)$?", "c+a", {"c-a": "a_neg_sub", "a*a": "", "-a*a": ""}, a="2..5", c="3..9", where="a*a!=a+c")

node("c_pw_g", "Grafik fungsi sepotong-sepotong", "Graphing piecewise functions", "c_pw c_g_basic c_line_eq", 3.8)
q(r"Berdasarkan grafik, berapa $f(1)$? Titik penuh berarti termasuk, titik kosong berarti tidak.", "a", {"b": "", "a+b": ""}, fig=lambda p: plot([(lambda x: x + int(p["b"]) - 1, -5, 1), (lambda x: -x + int(p["a"]) + 1, 1, 5)], pts=[(1, i(p, "b"), False), (1, i(p, "a"), True)]).replace("c2", "c1"), a=[1, 2, 3, 4], b=[-3, -2, -1, 0, 1], where="a!=b")

node("c_abs_pw", "Menulis |x| sebagai fungsi sepotong-sepotong", "Writing |x| piecewise", "c_pw b_abs_def b_rat_cancel", 4.0)
q(r"Untuk $x < 0$, berapa nilai $\dfrac{#a*z#}{#b*x#}$?", "-Rational(a,b)", {"Rational(a,b)": "", "0": ""}, a="1..6", b="1..6", where="gcd(a,b)==1", let={"z": "Abs(Symbol('x'))"})
q(r"Untuk $x < #a#$, berapa nilai $\dfrac{|x - #a#|}{x - #a#}$?", "-1", {"1": "", "0": ""}, a="1..15")

node("c_floor", "Fungsi bilangan bulat terbesar", "Greatest integer function", "c_pw a_neg_order a_dec_place", 3.6)
q(r"$\lfloor x \rfloor$ adalah bilangan bulat terbesar yang tidak melebihi $x$. Berapa $\lfloor -#d:a/10# \rfloor$?", "floor(-Rational(a,10))", {"-floor(Rational(a,10))": "a_neg_order"}, a="11..98", where="a%10!=0")

# ---------- operasi dan komposisi ----------
node("c_ops", "Menjumlah, mengalikan, dan membagi fungsi", "Combining functions", "c_fn_eval b_dist_sub", 3.4)
q(r"Jika $f(x) = #a#x$ dan $g(x) = #b#x - x^2$, berapa $(f - g)(x)$?", "a*x-b*x+x**2", {"a*x-b*x-x**2": "b_dist_neg"}, a="5..9", b="2..4")
q(r"Jika $f(2) = #a#$ dan $g(2) = #b#$, berapa $(fg)(2)$?", "a*b", {"a+b": "", "2*a*b": ""}, a="3..6", b="4..8")

node("c_comp", "Menghitung komposisi di satu titik", "Evaluating a composition", "c_fn_eval", 3.4)
q(r"Jika $f(x) = x^2$ dan $g(x) = x + #a#$, berapa $f(g(#b#))$?", "(a+b)**2", {"b**2+a": "", "b**2*(a+b)": "c_fn_notmul"}, a="1..4", b="1..4")

node("c_comp_f", "Rumus komposisi fungsi", "Formula of a composition", "c_comp c_fn_expr", 3.7)
q(r"Jika $f(x) = \sqrt{x}$ dan $g(x) = #a#x^2 + #b#$, berapa $f(g(x))$?", "sqrt(a*x**2+b)", {"a*x+b": "", "sqrt(x)*(a*x**2+b)": "c_fn_notmul"}, a="2..5", b="1..7")
q(r"Jika $f(x) = #a#x + #b#$ dan $g(x) = x^2$, berapa $g(f(x))$?", "(a*x+b)**2", {"a*x**2+b": "", "a**2*x**2+b**2": "b_sq"}, form="any", a="2..5", b="1..7")

node("c_decomp", "Mengenali fungsi luar dan fungsi dalam", "Identifying outer and inner functions", "c_comp_f b_exp_fr", 3.9)
q(r"$y = (#a#x^2 - #b#)^{#n#}$ dapat ditulis $y = u^{#n#}$. Berapa $u$?", "a*x**2-b", {"a*x**2": "", "x": ""}, labels=["$u =$"], a="2..5", b="1..7", n="3..7")
mc(r"Untuk $y = \sqrt{x^2 + #a#}$, fungsi luar dan fungsi dalamnya adalah", r"luar $\sqrt{u}$, dalam $u = x^2 + #a#$", [r"luar $u^2 + #a#$, dalam $u = \sqrt{x}$", r"luar $\sqrt{u} + #a#$, dalam $u = x^2$", r"luar $u + #a#$, dalam $u = x^2$"], a="1..15")

node("c_decomp3", "Memecah komposisi tiga lapis", "Three-layer compositions", "c_decomp d_trig_pow", 4.4)
mc(r"$y = \cos^{#n#}(#a#x)$ dihitung dengan urutan", r"kali $#a#$, lalu $\cos$, lalu pangkat $#n#$", [r"kali $#a#$, lalu pangkat $#n#$, lalu $\cos$", r"$\cos$, lalu pangkat $#n#$, lalu kali $#a#$", r"pangkat $#n#$, lalu kali $#a#$, lalu $\cos$"], a="3..7", n=[2, 3, 4])
mc(r"$y = \sin(x^{#n#} + #a#)$. Fungsi paling luar adalah", r"$\sin$", ["pangkat $#n#$", "tambah $#a#$", "tidak ada, ini perkalian"], n="2..4", a="1..6")

# ---------- invers ----------
node("c_one", "Fungsi satu-satu", "One-to-one functions", "c_vert c_g_basic", 3.8)
mc(r"Mana yang merupakan fungsi satu-satu pada semua bilangan real?", "$y = x^3 #+a#$", ["$y = x^2 #+a#$", "$y = |x| #+a#$", "$y = x^4 #+a#$"], a=[-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9])

node("c_inv", "Arti fungsi invers", "Meaning of an inverse function", "c_one c_comp", 3.9)
q(r"Jika $f(#a#) = #b#$ dan $f$ punya invers, berapa $f^{-1}(#b#)$?", "a", {"Rational(1,b)": "", "b": "", "Rational(1,a)": "b_exp_neg"}, a="2..6", b="7..12")
mc(r"$#s:f#^{-1}(x)$ berarti", "invers dari $#s:f#$", [r"$\dfrac{1}{#s:f#(x)}$", "$-#s:f#(x)$", r"$#s:f#\left(\dfrac{1}{x}\right)$"], f=["f", "g", "h"])

node("c_inv_f", "Mencari rumus fungsi invers", "Finding an inverse", "c_inv b_formula b_exp_fr", 4.1)
q(r"Tentukan invers $f(x) = #a#x - #b#$.", "(x+b)/a", {"(x-b)/a": "b_eq1", "x/a+b": "b_eq2", "1/(a*x-b)": "c_inv"}, labels=["$f^{-1}(x) =$"], a="2..6", b="1..9")

node("c_inv_g", "Grafik fungsi invers", "Graph of an inverse", "c_inv", 4.1)
mc(r"Titik $(#a#, #b#)$ ada pada grafik $f$. Titik mana yang ada pada grafik $f^{-1}$?", "$(#b#, #a#)$", ["$(-#a#, #b#)$", "$(#a#, -#b#)$", r"$\left(#a#, \frac{1}{#b#}\right)$"], a="2..5", b="6..9")

node("c_even", "Fungsi genap dan ganjil", "Even and odd functions", "c_refl b_eval_neg b_exp_dist", 3.9)
mc(r"Fungsi mana yang ganjil?", "$f(x) = x^3 - #a#x$", ["$f(x) = x^2 + #a#$", "$f(x) = x^3 + #a#$", "$f(x) = |x| - #a#$"], a="2..25")
q(r"$f$ fungsi genap dan $f(#a#) = #b#$. Berapa $f(-#a#)$?", "b", {"-b": ""}, a="2..6", b="3..9")

# ---------- polinom dan rasional ----------
node("c_end", "Perilaku ujung grafik polinom", "End behaviour of polynomials", "b_poly c_g_basic a_pow_neg", 4.0)
mc(r"Jika $x$ makin besar tanpa batas, nilai $#a#x^2 - x^3$", "makin negatif tanpa batas", ["makin positif tanpa batas", "mendekati $0$", "mendekati $#a#$"], a=[3, 5, 8, 10, 50, 100, 1000])
mc(r"Jika $x$ makin besar tanpa batas, nilai $x^3 - #a#x^2$", "makin positif tanpa batas", ["makin negatif tanpa batas", "mendekati $0$", "mendekati $-#a#$"], a=[3, 5, 8, 10, 50, 100, 1000])

node("c_mult", "Akar dan kelipatannya pada grafik", "Zeros and multiplicity", "c_intercept b_sign", 4.1)
mc(r"Di $x = #a#$, grafik $y = (x - #a#)^2(x + #b#)$", "menyinggung sumbu-$x$ lalu berbalik", ["memotong sumbu-$x$", "tidak menyentuh sumbu-$x$", "punya asimtot tegak"], a="1..5", b="1..5")

node("c_poly_g", "Sketsa grafik polinom", "Sketching polynomials", "c_mult c_end", 4.3)
mc(r"Mana grafik $y = #s:t[0]#(x - #r#)(x + #r#)$?", lambda p: plot([lambda x: p["t"][1] * x * (x * x - i(p, "r") ** 2)], w=150), [lambda p: plot([lambda x: -p["t"][1] * x * (x * x - i(p, "r") ** 2)], w=150), lambda p: plot([lambda x: abs(p["t"][1]) * x * x * (x - i(p, "r"))], w=150), lambda p: plot([lambda x: (x * x - i(p, "r") ** 2) / 3], w=150)], r=[2, 3], t=[("x", 1, 2), ("-x", -1, 2), (r"\dfrac{1}{4}x", .25, 3), (r"-\dfrac{1}{4}x", -.25, 3)], where="t[2]==r")

node("c_va", "Asimtot tegak dan lubang", "Vertical asymptotes and holes", "c_dom_fr b_rat_simp c_g_basic", 4.3)
mc(r"Pada grafik $y = \dfrac{x^2 - #a*a#}{x - #a#}$, di $x = #a#$ terdapat", "lubang", ["asimtot tegak", "titik potong sumbu-$x$", "titik biasa"], a="2..12")
mc(r"Asimtot tegak $y = \dfrac{x}{(x - #a#)(x + #b#)}$ adalah", "$x = #a#$ dan $x = -#b#$", ["$x = 0$", "$x = -#a#$ dan $x = #b#$", "$y = 1$"], a="1..5", b="1..5", where="a!=b")

node("c_ha", "Asimtot datar", "Horizontal asymptotes", "c_end b_rat_split c_va", 4.4)
q(r"Jika $x$ makin besar tanpa batas, $\dfrac{#a#x^2 + x}{#b#x^2 - 5}$ mendekati berapa?", "Rational(a,b)", {"0": "", "-Rational(a,5)": "", "-Rational(1,5)": ""}, a="2..9", b="2..9", where="a!=b")
q(r"Jika $x$ makin besar tanpa batas, $\dfrac{#a#x}{x^2 + #b#}$ mendekati berapa?", "0", {"a": "", "Rational(a,b)": ""}, a="2..7", b="1..7")

node("c_oblique", "Asimtot miring", "Slant asymptotes", "c_ha b_pdiv", 4.7)
q(r"Berapa persamaan asimtot miring $y = \dfrac{x^2 #+a*x# + #b#}{x}$?", "x+a", {"x": "", "x+a+b": "b_rat_split"}, labels=["$y =$"], a=[-6, -5, -4, -3, -2, 2, 3, 4, 5, 6], b="1..7")

node("c_rat_g", "Sketsa grafik fungsi rasional", "Sketching rational functions", "c_ha c_intercept b_sign", 4.7)
mc(r"Mana grafik $y = \dfrac{x}{x #+-a#}$?", lambda p: plot([lambda x: x / (x - i(p, "a"))], w=150, vlines=[i(p, "a")], hlines=[1]), [lambda p: plot([lambda x: x / (x + i(p, "a"))], w=150, vlines=[-i(p, "a")], hlines=[1]), lambda p: plot([lambda x: 1 / (x - i(p, "a"))], w=150, vlines=[i(p, "a")]), lambda p: plot([lambda x: -x / (x - i(p, "a"))], w=150, vlines=[i(p, "a")], hlines=[-1])], a=[-2, -1, 1, 2])

# ---------- pemodelan ----------
node("c_var", "Perbandingan lurus, terbalik, dan kuadrat", "Direct, inverse and square variation", "a_proportion b_formula c_fn_eval", 3.6)
q(r"$y$ berbanding terbalik dengan $x$. Jika $x = #a#$ maka $y = #b*c#$. Berapa $y$ ketika $x = #a*c#$?", "b", {"b*c*c": "a_proportion", "b*c": ""}, a="2..5", b="3..7", c="2..4")
q(r"Luas lingkaran sebanding dengan kuadrat jari-jari. Jika jari-jari menjadi $#k#$ kali, luas menjadi berapa kali?", "k*k", {"k": "", "2*k": "a_pow"}, k="2..10")

node("c_model", "Menulis besaran sebagai fungsi satu variabel", "Writing a quantity as a function of one variable", "b_words_eq b_formula c_fn_expr d_area", 4.0)
q(r"Persegi panjang berkeliling $#2*k#$ cm dan lebarnya $x$. Nyatakan luasnya dalam $x$.", "x*(k-x)", {"x*(2*k-x)": "d_perim", "2*k*x": ""}, labels=["$L =$"], k="5..30")

node("c_model_c", "Kendala dan tujuan dalam soal optimasi", "Constraint and objective", "c_model d_surf b_exp_negx", 4.6)
q(r"Kotak tanpa tutup dengan alas persegi bersisi $x$ harus bervolume $#v#$. Nyatakan luas bahannya hanya dalam $x$.", "x**2+4*v/x", {"2*x**2+4*v/x": "d_surf", "x**2+4*v*x": "b_formula", "x**2+v/x": "d_surf"}, labels=["$L =$"], form="any", v=[8, 9, 16, 18, 25, 32, 36, 50, 54, 108])
mc(r"“Kotak bervolume $#v#$ dibuat dengan bahan sesedikit mungkin.” Apa yang tetap, dan apa yang dibuat minimum?", "Volume tetap, luas permukaan minimum", ["Luas permukaan tetap, volume minimum", "Keduanya dibuat minimum", "Volume dan tinggi tetap"], v=[8, 9, 16, 18, 25, 32, 36, 50, 54, 108])
