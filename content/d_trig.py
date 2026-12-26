from dsl import *
from figs import *
import math

strand("D", "Geometri dan trigonometri", "Geometry and trigonometry")
i = lambda p, k: int(p[k])

# ---------- geometri ----------
node("d_angles", "Jumlah sudut segitiga dan garis lurus", "Angles in triangles and on lines", "a_sub", 1.6)
q(r"Dua sudut segitiga besarnya $#a#^\circ$ dan $#b#^\circ$. Berapa derajat sudut ketiga?", "180-a-b", {"360-a-b": "", "a+b": ""}, a=[30, 35, 40, 48, 55, 62, 70, 90, 100], b=[20, 25, 35, 41, 50, 57, 65])

node("d_perim", "Keliling bangun datar", "Perimeter", "a_add a_mulfact", 1.4)
q(r"Berapa keliling persegi panjang berukuran $#a#$ cm kali $#b#$ cm (dalam cm)?", "2*a+2*b", {"a*b": "d_area", "a+b": ""}, a="5..12", b="3..8", where="a!=b")

node("d_area", "Luas persegi panjang dan segitiga", "Area of rectangles and triangles", "a_mulmulti a_fr_mul", 1.9)
q(r"Berapa luas segitiga dengan alas $#a#$ dan tinggi $#b#$?", "Rational(a*b,2)", {"a*b": "", "a+b": ""}, a="4..12", b="3..9")

node("d_area_comp", "Luas gabungan", "Composite area", "d_area", 2.1)
q(r"Berapa luas bangun ini?", "a*b-c*d", {"a*b": "", "a*b-c-d": ""}, fig=lambda p: lshape(*[i(p, k) for k in "abcd"]), a=[8, 9, 10, 12], b=[6, 7, 8, 9], c=[3, 4, 5], d=[2, 3])

node("d_circ", "Keliling dan luas lingkaran", "Circumference and area of a circle", "a_pow d_area", 2.2)
q(r"Berapa luas lingkaran berjari-jari $#r#$? Tulis dalam $\pi$.", "pi*r**2", {"2*pi*r": "", "pi*2*r**2": ""}, r="3..15")
q(r"Berapa keliling lingkaran berdiameter $#d#$? Tulis dalam $\pi$.", "pi*d", {"2*pi*d": "", "pi*Rational(d*d,4)": ""}, d=[6, 8, 10, 12, 14, 16, 18, 20, 24, 30])

node("d_pyth", "Teorema Pythagoras", "Pythagorean theorem", "a_sqrt a_neg_add b_eq1", 2.6)
q(r"Berapa panjang sisi miringnya?", "sqrt(a*a+b*b)", {"a+b": "b_rad_sum", "a*a+b*b": ""}, fig=lambda p: rtri(i(p, "a"), i(p, "b"), "?"), a=[4, 8, 12, 2, 3], b=[3, 6, 5, 1, 2], where="a>b")
q(r"Berapa panjang alasnya?", "sqrt(c*c-b*b)", {"sqrt(c*c+b*b)": "", "c-b": "b_rad_sum"}, fig=lambda p: rtri("?", i(p, "b"), i(p, "c")), b="2..15", c="3..17", where="(c,b) in ((5,3),(5,4),(13,5),(13,12),(10,6),(10,8),(17,8),(17,15),(15,9),(15,12),(4,2),(3,2),(6,3),(7,3))")

node("d_sim", "Segitiga sebangun", "Similar triangles", "a_proportion d_area", 2.6)
q(r"Kedua segitiga sebangun. Berapa panjang $y$?", "Rational(b*c,a)", {"b+c-a": "a_proportion", "Rational(a*c,b)": ""}, fig=lambda p: similar(i(p, "a"), i(p, "b"), i(p, "c"), "y"), a=[2, 3, 4, 6], b=[3, 5, 7], c=[8, 9, 12, 18], where="a!=b and (b*c)%a==0")

node("d_sim_var", "Kesebangunan dengan variabel", "Similar triangles with variables", "d_sim b_formula", 3.6)
q(r"Kerucut terbalik bertinggi $#H#$ dan berjari-jari $#R#$ berisi air setinggi $h$. Nyatakan jari-jari permukaan air $r$ dalam $h$.", "Rational(R,H)*h", {"Rational(H,R)*h": "", "h-(H-R)": "a_proportion"}, labels=["$r =$"], H=[6, 8, 10, 12], R=[2, 3, 4, 5], where="R*2<=H")

node("d_vol", "Volume balok dan prisma", "Volume of boxes and prisms", "d_area a_pow", 2.0)
q(r"Sebuah kotak beralas persegi bersisi $#a#$ dan bertinggi $#h#$. Berapa volumenya?", "a*a*h", {"4*a*h": "", "a*h": ""}, a="3..6", h="4..9", where="a!=4")

node("d_vol_cyl", "Volume tabung, kerucut, dan bola", "Volume of cylinders, cones, spheres", "d_vol d_circ a_fr_mul", 2.8)
q(r"Berapa volume tabung berjari-jari $#r#$ dan bertinggi $#h#$? Tulis dalam $\pi$.", "pi*r**2*h", {"2*pi*r*h": "", "pi*r*h": ""}, r="3..6", h="4..9")
q(r"Berapa volume kerucut berjari-jari $#r#$ dan bertinggi $#h#$? Tulis dalam $\pi$.", "pi*r**2*Rational(h,3)", {"pi*r**2*h": "", "pi*r**2*Rational(h,2)": ""}, r="2..5", h=[3, 6, 9, 12])
mc(r"Rumus volume bola berjari-jari $r$ adalah", r"$\frac{4}{3}\pi r^3$", [r"$4\pi r^2$", r"$\frac{1}{3}\pi r^3$", r"$\frac{4}{3}\pi r^2$"])
q(r"Berapa volume bola berjari-jari $#r#$? Tulis dalam $\pi$. (Rumusnya $V = \frac{4}{3}\pi r^3$.)", "Rational(4*r**3,3)*pi", {"4*r**3*pi": "a_fr_mul", "Rational(4*r**2,3)*pi": "a_pow", "4*r*pi": "a_pow"}, r=[1, 2, 3, 6, 9])

node("d_surf", "Luas permukaan kotak dan tabung", "Surface area", "d_vol d_circ d_perim", 2.7)
q(r"Kotak TANPA TUTUP beralas persegi bersisi $#a#$ dan bertinggi $#h#$. Berapa luas permukaannya?", "a*a+4*a*h", {"2*a*a+4*a*h": "", "a*a*h": "d_vol"}, a="2..5", h="3..8", where="a!=4 and a!=h")
q(r"Berapa luas selimut tabung berjari-jari $#r#$ dan bertinggi $#h#$? Tulis dalam $\pi$.", "2*pi*r*h", {"pi*r**2*h": "d_vol_cyl" if False else "", "pi*r*h": ""}, r="3..6", h="4..9")

# ---------- radian ----------
node("d_rad", "Mengubah derajat dan radian", "Degrees and radians", "d_circ a_fr_simp a_proportion", 3.0)
q(r"Ubah $#d#^\circ$ ke radian. Tulis dalam $\pi$.", "pi*Rational(d,180)", {"pi*Rational(d,90)": "", "Rational(d,180)": ""}, d=[30, 45, 60, 90, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330])
q(r"Ubah $\dfrac{#a#\pi}{#b#}$ radian ke derajat.", "Rational(a*180,b)", {"Rational(a*360,b)": ""}, a=[2, 3, 5, 7, 11], b=[2, 3, 4, 5, 6, 12], where="gcd(a,b)==1")

node("d_arc", "Panjang busur dan luas juring", "Arc length and sector area", "d_rad", 3.3)
q(r"Berapa panjang busur lingkaran berjari-jari $#r#$ dengan sudut pusat $\dfrac{\pi}{#b#}$? Tulis dalam $\pi$.", "pi*Rational(r,b)", {"pi*Rational(r*r,2*b)": "", "2*pi*Rational(r,b)": ""}, r=[3, 5, 6, 8, 9, 10, 12, 15, 18], b=[2, 3, 4, 6])
q(r"Berapa luas juring berjari-jari $#r#$ dengan sudut pusat $#t#$ radian?", "Rational(r*r*t,2)", {"r*t": "", "r*r*t": ""}, r=[2, 4, 6, 8, 10, 12], t=[1, 2, 3, 4], where="r*t!=8 or r!=2")

# ---------- segitiga siku-siku ----------
node("d_ratio", "Sinus, cosinus, tangen pada segitiga siku-siku", "Right-triangle ratios", "d_pyth d_sim a_ratio", 3.0)
q(r"Berapa $\sin\theta$?", "Rational(b,c)", {"Rational(a,c)": "", "Rational(b,a)": ""}, fig=lambda p: rtri(i(p, "a"), i(p, "b"), i(p, "c"), "θ"), a=[3, 4, 5, 6, 7, 8, 12, 15, 24], b=[3, 4, 5, 6, 7, 8, 12, 15, 24], c=[5, 10, 13, 17, 25], where="a*a+b*b==c*c")
q(r"Berapa $\tan\theta$?", "Rational(b,a)", {"Rational(a,b)": "", "Rational(b,c)": ""}, fig=lambda p: rtri(i(p, "a"), i(p, "b"), i(p, "c"), "θ"), a=[3, 4, 5, 6, 7, 8, 12, 15, 24], b=[3, 4, 5, 6, 7, 8, 12, 15, 24], c=[5, 10, 13, 17, 25], where="a*a+b*b==c*c")

node("d_solve", "Mencari sisi dengan perbandingan trigonometri", "Solving right triangles", "d_ratio b_formula d_special", 3.5)
q(r"Berapa tinggi segitiga ini?", "Rational(c,2)", {"c*sqrt(3)/2": "d_special", "2*c": ""}, fig=lambda p: rtri("", "?", i(p, "c"), "30°"), c=[4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 30])
mc(r"Mana yang menyatakan $h$ dalam $\theta$?", r"$h = #a#\tan\theta$", [r"$h = #a#\sin\theta$", r"$h = \dfrac{#a#}{\tan\theta}$", r"$h = #a#\cos\theta$"], fig=lambda p: rtri(i(p, "a"), "h", "", "θ"), a=[5, 6, 8, 9, 10, 12, 15, 20])

node("d_special_tri", "Segitiga istimewa 45-45-90 dan 30-60-90", "Special right triangles", "d_pyth b_rat_den", 3.2)
q(r"Segitiga siku-siku sama kaki punya sisi siku-siku $#a#$. Berapa sisi miringnya?", "a*sqrt(2)", {"2*a": "", "a": ""}, a="2..25")
q(r"Pada segitiga $30^\circ$-$60^\circ$-$90^\circ$ dengan sisi miring $#2*a#$, berapa sisi di depan sudut $60^\circ$?", "a*sqrt(3)", {"a": "", "a*sqrt(2)": ""}, a="2..25")

# ---------- lingkaran satuan ----------
node("d_uc", "Lingkaran satuan: cos adalah x, sin adalah y", "Unit circle definition", "d_ratio d_rad c_coord c_fn", 3.4)
mc(r"Titik pada lingkaran satuan dengan sudut $#t#$ memiliki koordinat", r"$(\cos #t#, \sin #t#)$", [r"$(\sin #t#, \cos #t#)$", r"$(#t#, \sin #t#)$", r"$(\tan #t#, 1)$"], t=[SYM["th"], sp.Symbol("alpha"), SYM["t"]])
mc(r"Mana yang TIDAK mungkin untuk sudut real $\theta$?", r"$#s:f[0]#\theta = #a#$", [r"$#s:f[0]#\theta = -1$", r"$#s:f[1]#\theta = 0{,}#b#$", r"$\tan\theta = #a#$"], a=[-5, -4, -3, -2, 2, 3, 4, 5], b=[3, 6, 9], f=[("\\sin", "\\cos"), ("\\cos", "\\sin")])

node("d_quad", "Tanda sin, cos, tan di tiap kuadran", "Signs by quadrant", "d_uc a_neg_div", 3.5)
mc(r"$#s:r[0]#$ dan $#s:r[1]#$. Sudut $\theta$ ada di kuadran", "#s:r[2]#", ["#s:r[3]#", "#s:r[4]#", "#s:r[5]#"], r=[
    (r"\sin\theta < 0", r"\cos\theta > 0", "IV", "I", "II", "III"), (r"\sin\theta > 0", r"\cos\theta < 0", "II", "I", "III", "IV"),
    (r"\sin\theta < 0", r"\cos\theta < 0", "III", "I", "II", "IV"), (r"\tan\theta < 0", r"\sin\theta > 0", "II", "I", "III", "IV"),
    (r"\tan\theta < 0", r"\cos\theta > 0", "IV", "I", "II", "III"), (r"\tan\theta > 0", r"\sin\theta < 0", "III", "I", "II", "IV")])
mc(r"Di kuadran #s:r[0]#, mana yang positif?", r"$#s:r[1]#\theta$", [r"$#s:r[2]#\theta$", r"$#s:r[3]#\theta$", r"semuanya"], r=[("II", "\\sin", "\\cos", "\\tan"), ("III", "\\tan", "\\sin", "\\cos"), ("IV", "\\cos", "\\sin", "\\tan")])

node("d_axis", "Nilai trigonometri di 0, π/2, π, 3π/2", "Values at quadrantal angles", "d_uc", 3.5)
q(r"Hitung $\cos\left(#t#\right)$", "cos(t)", {"sin(t)": "", "w": ""}, k="-4..6", let={"t": "k*pi/2", "w": "Piecewise((-cos(t),k%2<1),(-sin(t),True))"})
q(r"Hitung $\sin\left(#t#\right)$", "sin(t)", {"cos(t)": "", "w": ""}, k="-4..6", let={"t": "k*pi/2", "w": "Piecewise((-cos(t),k%2<1),(-sin(t),True))"})
q(r"Titik pada lingkaran satuan dengan sudut $#k*pi/2#$ punya koordinat berapa?", ["cos(k*pi/2)", "sin(k*pi/2)"], labels=["$x =$", "$y =$"], k="0..5")

node("d_special", "Nilai istimewa di kuadran I", "Special values in quadrant I", "d_special_tri d_uc", 3.4)
q(r"Hitung $\sin #r[0]#^\circ$", "r[1]", {"r[2]": ""}, r=[(sp.Integer(30), sp.Rational(1, 2), sp.sqrt(3) / 2), (sp.Integer(45), sp.sqrt(2) / 2, sp.Rational(1, 2)), (sp.Integer(60), sp.sqrt(3) / 2, sp.Rational(1, 2))])
q(r"Hitung $\cos #r[0]#^\circ$", "r[1]", {"r[2]": ""}, r=[(sp.Integer(30), sp.sqrt(3) / 2, sp.Rational(1, 2)), (sp.Integer(45), sp.sqrt(2) / 2, sp.Rational(1, 2)), (sp.Integer(60), sp.Rational(1, 2), sp.sqrt(3) / 2)])
q(r"Hitung $\tan #r[0]#^\circ$", "r[1]", {"r[2]": "", "r[3]": ""}, r=[(sp.Integer(30), sp.sqrt(3) / 3, sp.sqrt(3), sp.Rational(1, 2)), (sp.Integer(45), sp.Integer(1), sp.sqrt(2) / 2, sp.sqrt(3)), (sp.Integer(60), sp.sqrt(3), sp.sqrt(3) / 3, sp.sqrt(3) / 2)])

node("d_special_r", "Nilai istimewa dalam radian", "Special values in radians", "d_special d_axis", 3.6)
q(r"Hitung $\sin \dfrac{\pi}{#b#}$", "sin(pi/b)", {"r": "", "Rational(1,b)": "d_trig_fn"}, b=[3, 4, 6], let={"r": "Piecewise((cos(pi/b),Ne(b,4)),(1,True))"})
q(r"Hitung $\cos \dfrac{\pi}{#b#}$", "cos(pi/b)", {"r": "", "Rational(1,b)": "d_trig_fn"}, b=[3, 4, 6], let={"r": "Piecewise((sin(pi/b),Ne(b,4)),(1,True))"})
q(r"Hitung $\tan \dfrac{\pi}{#b#}$", "tan(pi/b)", {"r": ""}, b=[3, 4, 6], let={"r": "Piecewise((1/tan(pi/b),Ne(b,4)),(sqrt(2)/2,True))"})

node("d_ref", "Sudut acuan di kuadran lain", "Reference angles", "d_quad d_special_r a_fr_neg", 3.9)
q(r"Hitung $\cos \dfrac{#a#\pi}{#b#}$", "cos(a*pi/b)", {"-cos(a*pi/b)": "d_quad"}, a=[2, 3, 4, 5, 7, 11], b=[3, 4, 6], where="gcd(a,b)==1 and a>b/2")
q(r"Hitung $\sin \dfrac{#a#\pi}{#b#}$", "sin(a*pi/b)", {"-sin(a*pi/b)": "d_quad"}, a=[2, 3, 4, 5, 7, 11], b=[3, 4, 6], where="gcd(a,b)==1 and a>b/2")

node("d_trig_fn", "sin dan cos adalah fungsi, bukan faktor", "sin and cos are functions, not factors", "d_uc c_fn_notmul", 3.5)
mc(r"$#s:f#(#n#x)$ dan $#n##s:f# x$", "umumnya berbeda", ["selalu sama", "sama karena $#n#$ boleh dikeluarkan", "sama untuk sudut lancip"], n="2..9", f=["\\sin", "\\cos"])
mc(r"Bentuk $#a#\cos(#b#)$ sama dengan", r"$#a#$ dikali nilai $\cos$ dari $#b#$", ["$#a*b#$", r"$\cos(#a*b#)$", r"$#a# + \cos + #b#$"], a="3..6", b="7..9")
mc(r"Mana yang tidak punya arti?", r"$#a##s:f# - #b#$", [r"$#a##s:f#(#b#)$", r"$#s:f#(#a#) - #b#$", r"$#s:f#(#a# - #b#)$"], a="2..5", b="6..9", f=["\\sin", "\\cos"])

node("d_trig_pow", "Arti sin²x dan sin x²", "Notation: sin²x versus sin(x²)", "d_trig_fn b_coef_pow", 3.6)
mc(r"$#s:f#^{#n#} x$ artinya", r"$(#s:f# x)^{#n#}$", [r"$#s:f#(x^{#n#})$", r"$#n##s:f# x$", r"$#s:f#(#n#x)$"], n="2..7", f=["\\sin", "\\cos", "\\tan"])
q(r"Hitung $#s:f[0]#^2 \dfrac{\pi}{#b#}$", "f[1](pi/b)**2", {"f[1](pi/b)": "", "2*f[1](pi/b)": "a_pow"}, b=[3, 4, 6], f=[("\\sin", sp.sin), ("\\cos", sp.cos), ("\\tan", sp.tan)], where="not (b==4 and f[0]=='\\\\tan')")

node("d_tan", "tan, sec, csc, cot dari sin dan cos", "The other four trig functions", "d_uc a_fr_div", 3.6)
mc(r"$#s:r[0]# x$ sama dengan", r"$#s:r[1]#$", [r"$#s:r[2]#$", r"$#s:r[3]#$", r"$#s:r[4]#$"], r=[
    (r"\sec", r"\dfrac{1}{\cos x}", r"\dfrac{1}{\sin x}", r"\cos^{-1} x", r"\dfrac{\cos x}{\sin x}"), (r"\csc", r"\dfrac{1}{\sin x}", r"\dfrac{1}{\cos x}", r"\sin^{-1} x", r"\dfrac{\cos x}{\sin x}"),
    (r"\cot", r"\dfrac{\cos x}{\sin x}", r"\dfrac{\sin x}{\cos x}", r"\tan^{-1} x", r"\dfrac{1}{\cos x}"), (r"\tan", r"\dfrac{\sin x}{\cos x}", r"\dfrac{\cos x}{\sin x}", r"\dfrac{1}{\cos x}", r"\sin x \cos x")])
q(r"Jika $\sin\theta = \dfrac{#a#}{#c#}$ dan $\cos\theta = \dfrac{#b#}{#c#}$, berapa $\cot\theta$?", "Rational(b,a)", {"Rational(a,b)": "", "Rational(c,a)": ""}, a=[3, 5, 8, 4, 12, 15, 7, 24], b=[3, 5, 8, 4, 12, 15, 7, 24], c=[5, 13, 17, 25], where="a*a+b*b==c*c")

node("d_tan_val", "Nilai tan dan sec di sudut istimewa", "Special values of tan and sec", "d_tan d_ref a_zero b_rat_den", 4.0)
q(r"Hitung $#s:r[0]#$", "r[1]", {"1/r[1]": "d_tan", "r[2]": "d_special_r"}, r=[
    (r"\sec \dfrac{\pi}{3}", sp.Integer(2), 2 * sp.sqrt(3) / 3), (r"\sec \dfrac{\pi}{4}", sp.sqrt(2), sp.Integer(2)), (r"\sec \dfrac{\pi}{6}", 2 * sp.sqrt(3) / 3, sp.Integer(2)),
    (r"\csc \dfrac{\pi}{3}", 2 * sp.sqrt(3) / 3, sp.Integer(2)), (r"\csc \dfrac{\pi}{4}", sp.sqrt(2), sp.Integer(2)), (r"\csc \dfrac{\pi}{6}", sp.Integer(2), 2 * sp.sqrt(3) / 3)])
mc(r"$#s:r#$ adalah", "tidak terdefinisi", ["$0$", "$1$", r"$\sqrt{3}$"], r=[r"\tan \dfrac{\pi}{2}", r"\tan \dfrac{3\pi}{2}", r"\sec \dfrac{\pi}{2}", r"\sec \dfrac{3\pi}{2}", r"\csc \pi", r"\cot \pi", r"\csc 0", r"\cot 0"])
q(r"Hitung $\tan \dfrac{#a#\pi}{#b#}$", "tan(a*pi/b)", {"-tan(a*pi/b)": "d_quad", "1/tan(a*pi/b)": "d_special_r"}, a=[2, 3, 4, 5, 7, 11], b=[3, 4, 6], where="gcd(a,b)==1 and b<a*2 and a<2*b and b!=4")
q(r"Hitung $\tan \dfrac{#a#\pi}{4}$", "tan(a*pi/4)", {"-tan(a*pi/4)": "d_quad"}, a=[3, 5, 7, 9, 11, 13])

node("d_period", "Sifat periodik", "Periodicity", "d_uc", 3.6)
q(r"Hitung $\cos #2*k#\pi$", "1", {"-1": "", "0": ""}, k="2..12")
mc(r"$#s:f#(\theta #s:k#)$ sama dengan", r"$#s:f#\theta$", [r"$#s:f#\theta #s:k#$", r"$-#s:f#\theta$", r"$2\pi #s:f#\theta$"], f=["\\sin", "\\cos"], k=["+ 2\\pi", "- 2\\pi", "+ 4\\pi", "+ 6\\pi"])

node("d_parity", "sin(−x) dan cos(−x)", "Even and odd trig functions", "d_uc c_even", 3.9)
mc(r"$\cos(-#a*x#)$ sama dengan", r"$\cos #a*x#$", [r"$-\cos #a*x#$", r"$\sin #a*x#$", r"$-\sin #a*x#$"], a="1..5")
mc(r"$\sin(-#a*x#)$ sama dengan", r"$-\sin #a*x#$", [r"$\sin #a*x#$", r"$\cos #a*x#$", r"$-\cos #a*x#$"], a="1..5")

# ---------- grafik ----------
node("d_g_sin", "Grafik sin dan cos", "Graphs of sin and cos", "d_axis d_period c_read", 3.8)
mc(r"Grafik ini adalah grafik", r"$y = \sin x$", [r"$y = \cos x$", r"$y = -\sin x$", r"$y = \tan x$"], fig=lambda p: plot([math.sin], xr=(-math.pi, 2 * math.pi), yr=(-2, 2), pi=True))
mc(r"Grafik ini adalah grafik", r"$y = \cos x$", [r"$y = \sin x$", r"$y = -\cos x$", r"$y = \tan x$"], fig=lambda p: plot([math.cos], xr=(-math.pi, 2 * math.pi), yr=(-2, 2), pi=True))
mc(r"Grafik ini adalah grafik", r"$y = -\sin x$", [r"$y = \sin x$", r"$y = -\cos x$", r"$y = \cos x$"], fig=lambda p: plot([lambda x: -math.sin(x)], xr=(-math.pi, 2 * math.pi), yr=(-2, 2), pi=True))

node("d_amp", "Amplitudo dan periode", "Amplitude and period", "d_g_sin c_str", 4.1)
q(r"Berapa amplitudo $y = -#a#\sin(#b#x)$?", "a", {"-a": "", "b": ""}, a="2..6", b="2..5", where="a!=b")
q(r"Berapa periode $y = \cos(#b#x)$? Tulis dalam $\pi$.", "2*pi/b", {"2*pi*b": "", "2*pi": "", "b": ""}, b="3..25")

node("d_phase", "Pergeseran fase", "Phase shift", "d_amp c_transf b_fac_gcf", 4.4)
mc(r"Grafik $y = \sin(#b#x - #a*pi#)$ adalah grafik $y = \sin #b#x$ yang digeser ke kanan sejauh", r"$#a*pi/b#$", [r"$#a*pi#$", r"$#a*b*pi#$", r"$#a*pi/(2*b)#$"], a=[1, 2, 3, 5, 7], b="2..5", where="gcd(a,b)==1")

node("d_g_tan", "Grafik tan dan sec", "Graphs of tan and sec", "d_tan_val c_va d_g_sin", 4.4)
mc(r"Asimtot tegak $y = #s:f# #b*x#$ yang terdekat dari $x = 0$ adalah", r"$x = \pm #pi/(2*b)#$", [r"$x = \pm #pi/b#$", r"$x = 0$", r"$x = \pm #pi/(4*b)#$"], f=["\\tan", "\\sec"], b="1..3")

# ---------- identitas ----------
node("d_pyid", "Identitas sin²x + cos²x = 1", "Pythagorean identity", "d_trig_pow d_pyth b_formula", 3.9)
q(r"Sederhanakan $#a# - #a##s:f[0]#^2 x$", "a*f[1](x)**2", {"a*f[1](x)": "", "0": "b_unlike"}, a="2..12", f=[("\\sin", sp.cos), ("\\cos", sp.sin)])
q(r"$\sin\theta = \dfrac{#a#}{#c#}$ dan $\theta$ di kuadran II. Berapa $\cos\theta$?", "-Rational(b,c)", {"Rational(b,c)": "d_quad", "1-Rational(a,c)": "b_rad_sum"}, a=[3, 5, 8, 4, 12, 15, 7, 24], b=[3, 5, 8, 4, 12, 15, 7, 24], c=[5, 13, 17, 25], where="a*a+b*b==c*c")

node("d_pyid2", "Identitas dengan tan dan sec", "Identities with tan and sec", "d_pyid d_tan", 4.2)
mc(r"$1 + \tan^2 #a*v#$ sama dengan", r"$\sec^2 #a*v#$", [r"$\csc^2 #a*v#$", r"$\cos^2 #a*v#$", r"$1$"], a="1..3", v=[SYM["x"], SYM["t"], SYM["th"]])
mc(r"$\sec^2 #a*v# - 1$ sama dengan", r"$\tan^2 #a*v#$", [r"$\cot^2 #a*v#$", r"$\sin^2 #a*v#$", r"$\cos^2 #a*v#$"], a="1..3", v=[SYM["x"], SYM["t"], SYM["th"]])

node("d_simp", "Menyederhanakan bentuk trigonometri", "Simplifying trig expressions", "d_pyid2 b_rat_mul b_rat_add b_fac_ds", 4.4)
q(r"Sederhanakan $\tan #v# \cos #v#$", "sin(v)", {"1": ""}, v=[SYM["x"], SYM["t"], SYM["th"]])
q(r"Sederhanakan $\dfrac{1 - \cos^2 #v#}{\sin #v#}$", "sin(v)", {"1/sin(v)": "", "1": ""}, v=[SYM["x"], SYM["t"], SYM["th"]])
q(r"Sederhanakan $\dfrac{1 - #s:f[0]#^2 x}{1 #s:s[0]# #s:f[0]# x}$", "1+s[1]*f[1](x)", {"f[1](x)": "b_rat_cancel", "1-s[1]*f[1](x)": "b_fac_ds"}, f=[("\\sin", sp.sin), ("\\cos", sp.cos)], s=[("-", 1), ("+", -1)])

node("d_cof", "Identitas sudut komplemen", "Cofunction identities", "d_uc d_ratio", 3.9)
mc(r"$#s:f[0]#\left(\dfrac{\pi}{2} - #v#\right)$ sama dengan", r"$#s:f[1]# #v#$", [r"$-#s:f[0]# #v#$", r"$-#s:f[1]# #v#$", r"$\dfrac{\pi}{2} - #s:f[0]# #v#$"], f=[("\\cos", "\\sin"), ("\\sin", "\\cos")], v=[SYM["x"], SYM["t"], SYM["th"]])

node("d_sum", "Rumus jumlah dan selisih sudut", "Sum and difference formulas", "d_trig_fn d_ref b_rad_mul", 4.3)
mc(r"$\sin(#s:v[0]# + #s:v[1]#)$ sama dengan", r"$\sin #s:v[0]# \cos #s:v[1]# + \cos #s:v[0]# \sin #s:v[1]#$", [r"$\sin #s:v[0]# + \sin #s:v[1]#$", r"$\sin #s:v[0]# \sin #s:v[1]# + \cos #s:v[0]# \cos #s:v[1]#$", r"$\sin #s:v[0]# \cos #s:v[1]# - \cos #s:v[0]# \sin #s:v[1]#$"], v=[("x", "h"), ("x", "y"), ("A", "B"), ("\\alpha", "\\beta")])
mc(r"$\cos(#s:v[0]# + #s:v[1]#)$ sama dengan", r"$\cos #s:v[0]# \cos #s:v[1]# - \sin #s:v[0]# \sin #s:v[1]#$", [r"$\cos #s:v[0]# + \cos #s:v[1]#$", r"$\cos #s:v[0]# \cos #s:v[1]# + \sin #s:v[0]# \sin #s:v[1]#$", r"$\sin #s:v[0]# \cos #s:v[1]# + \cos #s:v[0]# \sin #s:v[1]#$"], v=[("x", "h"), ("x", "y"), ("A", "B"), ("\\alpha", "\\beta")])

node("d_double", "Rumus sudut ganda", "Double-angle formulas", "d_sum d_pyid", 4.4)
mc(r"$\sin 2#v#$ sama dengan", r"$2\sin #v#\cos #v#$", [r"$2\sin #v#$", r"$\sin^2 #v#$", r"$\sin^2 #v# - \cos^2 #v#$"], v=[SYM["x"], SYM["t"], SYM["th"]])
q(r"Jika $\cos x = \dfrac{#a#}{#b#}$, berapa $\cos 2x$?", "2*Rational(a,b)**2-1", {"2*Rational(a,b)": "d_trig_fn", "Rational(a,b)**2": ""}, a="1..6", b="2..7", where="gcd(a,b)==1 and a<b")

node("d_half", "Rumus penurun pangkat", "Power-reducing formulas", "d_double b_formula", 4.7)
mc(r"$#s:f[0]#^2 #v#$ sama dengan", r"$\dfrac{1 #s:f[1]# \cos 2#v#}{2}$", [r"$\dfrac{1 #s:f[2]# \cos 2#v#}{2}$", r"$\dfrac{1 #s:f[1]# \sin 2#v#}{2}$", r"$1 #s:f[1]# \cos 2#v#$"], f=[("\\sin", "-", "+"), ("\\cos", "+", "-")], v=[SYM["x"], SYM["t"], SYM["th"]])

node("d_prod", "Mengubah perkalian menjadi penjumlahan", "Product-to-sum formulas", "d_sum b_sys", 4.9)
mc(r"$2\sin A\cos B$ sama dengan", r"$\sin(A + B) + \sin(A - B)$", [r"$\cos(A - B) - \cos(A + B)$", r"$\sin(A + B) - \sin(A - B)$", r"$\sin 2A + \cos 2B$"])

node("d_verify", "Memeriksa kebenaran identitas", "Verifying identities", "d_simp b_eq_types", 4.6)
mc(r"Mana yang merupakan identitas (benar untuk semua $x$ yang terdefinisi)?", r"$#s:r#$", [r"$\sin x + \cos x = 1$", r"$\sin 2x = 2\sin x$", r"$\sqrt{1 - \sin^2 x} = \cos x$"], r=[r"\dfrac{\sin x}{\tan x} = \cos x", r"\cos x \tan x = \sin x", r"\sec x \cos x = 1", r"(\sin x + \cos x)^2 = 1 + \sin 2x", r"\cos^2 x - \sin^2 x = 1 - 2\sin^2 x"])

# ---------- persamaan dan invers ----------
node("d_eq", "Persamaan trigonometri dasar", "Basic trig equations", "d_ref d_g_sin b_eq2", 4.2)
q(r"Selesaikan $#s:r[0]#$ untuk $0 \leq x < 2\pi$.", ["pi*r[1]", "2*pi-pi*r[1]"], {"pi-pi*r[1]": "d_quad"}, labels=["$x_1 =$", "$x_2 =$"], un=True, r=[(r"2\cos x = 1", sp.Rational(1, 3)), (r"2\cos x = -1", sp.Rational(2, 3)), (r"2\cos x = \sqrt{2}", sp.Rational(1, 4)), (r"2\cos x = -\sqrt{2}", sp.Rational(3, 4)), (r"2\cos x = \sqrt{3}", sp.Rational(1, 6)), (r"2\cos x = -\sqrt{3}", sp.Rational(5, 6))])
q(r"Selesaikan $#s:r[0]#$ untuk $0 \leq x < 2\pi$.", ["pi*r[1]", "pi*r[2]"], {"pi*r[3]": "d_quad"}, labels=["$x_1 =$", "$x_2 =$"], un=True, r=[(r"2\sin x = 1", sp.Rational(1, 6), sp.Rational(5, 6), sp.Rational(7, 6)), (r"2\sin x = -1", sp.Rational(7, 6), sp.Rational(11, 6), sp.Rational(5, 6)), (r"2\sin x = \sqrt{2}", sp.Rational(1, 4), sp.Rational(3, 4), sp.Rational(5, 4)), (r"2\sin x = -\sqrt{2}", sp.Rational(5, 4), sp.Rational(7, 4), sp.Rational(3, 4)), (r"2\sin x = \sqrt{3}", sp.Rational(1, 3), sp.Rational(2, 3), sp.Rational(4, 3)), (r"2\sin x = -\sqrt{3}", sp.Rational(4, 3), sp.Rational(5, 3), sp.Rational(2, 3))])
q(r"Selesaikan $#s:r[0]#$ untuk $0 \leq x < 2\pi$.", "r[1]*pi/2", {"r[2]*pi/2": "", "r[3]*pi/2": ""}, labels=["$x =$"], r=[(r"\sin x = -1", 3, 1, 2), (r"\sin x = 1", 1, 0, 3), (r"\cos x = -1", 2, 3, 1), (r"\cos x = 1", 0, 1, 2)])

node("d_eq_q", "Persamaan trigonometri dengan pemfaktoran", "Trig equations by factoring", "d_eq b_q_fac d_pyid", 4.6)
q(r"Berapa banyak penyelesaian $#s:r[0]# = 0$ untuk $0 \leq x < 2\pi$?", "r[1]*1", {"r[2]*1": "b_zero", "r[3]*1": ""}, r=[(r"\sin x \cos x", 4, 2, 1), (r"(2\cos x - 1)\sin x", 4, 2, 3), (r"(2\sin x - 1)\cos x", 4, 2, 3), (r"(\cos x + 1)\sin x", 2, 1, 3), (r"(\sin x - 1)\cos x", 2, 1, 3), (r"(\sin x - 2)\cos x", 2, 1, 4), (r"(\cos x - 1)(2\sin x + 1)", 3, 1, 4)])
q(r"Berapa banyak penyelesaian $#s:r[0]#$ untuk $0 \leq x < 2\pi$?", "r[1]*1", {"r[2]*1": "b_zero"}, r=[(r"2\sin^2 x = \sin x", 4, 2), (r"2\cos^2 x = \cos x", 4, 2), (r"\sin^2 x = \sin x", 3, 1), (r"\cos^2 x = \cos x", 3, 1), (r"\sin^2 x = 1", 2, 1), (r"4\cos^2 x = 1", 4, 2)])

node("d_eq_m", "Persamaan dengan sudut kelipatan", "Equations with multiple angles", "d_eq d_amp", 4.7)
q(r"Berapa banyak penyelesaian $#s:f# #n#x = #a#$ untuk $0 \leq x < 2\pi$?", "n", {"1": "", "2*n": ""}, n="2..9", a=[-1, 1], f=["\\sin", "\\cos"])

node("d_inv", "Fungsi invers trigonometri", "Inverse trig functions", "d_special_r c_inv", 4.3)
q(r"Hitung $#s:r[0]#$ (dalam radian).", "pi*r[1]", {"pi*r[2]": "d_special_r"}, r=[(r"\arcsin \dfrac{1}{2}", sp.Rational(1, 6), sp.Rational(1, 3)), (r"\arcsin \dfrac{\sqrt{3}}{2}", sp.Rational(1, 3), sp.Rational(1, 6)), (r"\arcsin \dfrac{\sqrt{2}}{2}", sp.Rational(1, 4), sp.Rational(1, 2)), (r"\arccos \dfrac{1}{2}", sp.Rational(1, 3), sp.Rational(1, 6)), (r"\arccos \dfrac{\sqrt{3}}{2}", sp.Rational(1, 6), sp.Rational(1, 3)), (r"\arccos \dfrac{\sqrt{2}}{2}", sp.Rational(1, 4), sp.Rational(1, 2)), (r"\arcsin 1", sp.Rational(1, 2), sp.Integer(0)), (r"\arccos 0", sp.Rational(1, 2), sp.Integer(0))])
q(r"Hitung $#s:r[0]#$ (dalam radian).", "pi*r[1]", {"pi*r[2]": "", "r[3]": "c_inv"}, r=[(r"\arctan 1", sp.Rational(1, 4), sp.Rational(1, 2), sp.Integer(1)), (r"\arctan \sqrt{3}", sp.Rational(1, 3), sp.Rational(1, 6), sp.sqrt(3) / 3), (r"\arctan \dfrac{\sqrt{3}}{3}", sp.Rational(1, 6), sp.Rational(1, 3), sp.sqrt(3)), (r"\arctan 0", sp.Integer(0), sp.Rational(1, 2), sp.Integer(1))])
mc(r"$#s:r[0]#^{-1} x$ berarti", r"sudut yang #s:r[1]# $x$", [r"$\dfrac{1}{#s:r[0]# x}$", r"$#s:r[2]# x$", r"$-#s:r[0]# x$"], r=[("\\sin", "sinusnya", "\\csc"), ("\\cos", "cosinusnya", "\\sec"), ("\\tan", "tangennya", "\\cot")])

node("d_inv_r", "Daerah hasil invers trigonometri", "Ranges of inverse trig functions", "d_inv d_ref c_one", 4.5)
q(r"Hitung $#s:r[0]#$ (dalam radian).", "pi*r[1]", {"pi*r[2]": "", "pi*r[3]": "d_quad"}, r=[(r"\arccos\left(-\dfrac{1}{2}\right)", sp.Rational(2, 3), sp.Rational(-1, 3), sp.Rational(1, 3)), (r"\arccos\left(-\dfrac{\sqrt{2}}{2}\right)", sp.Rational(3, 4), sp.Rational(-1, 4), sp.Rational(1, 4)), (r"\arccos\left(-\dfrac{\sqrt{3}}{2}\right)", sp.Rational(5, 6), sp.Rational(-1, 6), sp.Rational(1, 6)), (r"\arcsin\left(-\dfrac{1}{2}\right)", sp.Rational(-1, 6), sp.Rational(7, 6), sp.Rational(1, 6)), (r"\arcsin\left(-\dfrac{\sqrt{3}}{2}\right)", sp.Rational(-1, 3), sp.Rational(4, 3), sp.Rational(1, 3)), (r"\arctan(-1)", sp.Rational(-1, 4), sp.Rational(3, 4), sp.Rational(1, 4))])
q(r"Hitung $#s:r[0]#$ (dalam radian).", "pi*r[1]", {"pi*r[2]": ""}, r=[(r"\arcsin\left(\sin \dfrac{5\pi}{6}\right)", sp.Rational(1, 6), sp.Rational(5, 6)), (r"\arcsin\left(\sin \dfrac{2\pi}{3}\right)", sp.Rational(1, 3), sp.Rational(2, 3)), (r"\arcsin\left(\sin \dfrac{3\pi}{4}\right)", sp.Rational(1, 4), sp.Rational(3, 4)), (r"\arccos\left(\cos \dfrac{5\pi}{3}\right)", sp.Rational(1, 3), sp.Rational(5, 3)), (r"\arccos\left(\cos \dfrac{7\pi}{4}\right)", sp.Rational(1, 4), sp.Rational(7, 4)), (r"\arctan\left(\tan \dfrac{3\pi}{4}\right)", sp.Rational(-1, 4), sp.Rational(3, 4))])

node("d_inv_c", "Komposisi trigonometri dan inversnya", "Trig of an inverse trig function", "d_inv d_pyid d_ratio", 4.7)
q(r"Sederhanakan $#s:f[0]#(#s:f[1]# #a*x#)$ (untuk $x$ yang terdefinisi).", "sqrt(1-(a*x)**2)", {"1-a*x": "b_rad_sum", "a*x": ""}, f=[("\\cos", "\\arcsin"), ("\\sin", "\\arccos")], a=[1, 2])
q(r"Hitung $\tan\left(\arcsin \dfrac{#a#}{#c#}\right)$", "Rational(a,b)", {"Rational(b,a)": "", "Rational(b,c)": "d_ratio"}, a=[3, 5, 8, 4, 12, 15, 7, 24], b=[3, 5, 8, 4, 12, 15, 7, 24], c=[5, 13, 17, 25], where="a*a+b*b==c*c")

# ---------- segitiga sembarang ----------
node("d_sinl", "Aturan sinus dan luas segitiga", "Law of sines and triangle area", "d_ref d_solve", 4.1)
q(r"Berapa luas segitiga dengan dua sisi $#a#$ dan $#b#$ yang mengapit sudut $30^\circ$?", "Rational(a*b,4)", {"Rational(a*b,2)": "", "a*b*sqrt(3)/4": "d_special"}, a=[4, 6, 8, 10, 12], b=[3, 5, 7, 9, 10])

q(r"Pada segitiga $ABC$, $\angle A = #r[0]#^\circ$ dan $\angle B = #r[1]#^\circ$. Sisi di depan $A$ panjangnya $#a#$. Berapa panjang sisi di depan $B$?", "a*r[2]", {"a/r[2]": "", "a*Rational(r[1],r[0])": "a_proportion"}, a="3..15", r=[(30, 90, sp.Integer(2)), (30, 45, sp.sqrt(2)), (30, 60, sp.sqrt(3)), (30, 120, sp.sqrt(3)), (45, 90, sp.sqrt(2))])

node("d_cosl", "Aturan cosinus", "Law of cosines", "d_ref d_pyth b_eval_neg", 4.2)
q(r"Dua sisi segitiga $#a#$ dan $#b#$ mengapit sudut $#t#^\circ$. Berapa kuadrat panjang sisi ketiga?", "a*a+b*b+s*a*b", {"a*a+b*b": "", "a*a+b*b-s*a*b": "", "a*a+b*b-2*a*b": ""}, a="3..6", b="5..9", t=[60, 120], where="a<b", let={"s": "(t-90)/30"})
