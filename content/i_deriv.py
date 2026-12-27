from dsl import *
from figs import plot, rtri   # not *: figs.numline would hide the question kind numline
import math

strand("T", "Turunan", "Derivatives")
i = lambda p, k: int(p[k])

# ====================================================================
# Arti turunan (deriv_def)
# ====================================================================
node("t_idea", "Turunan sebagai laju dan kemiringan", "The derivative as a rate and a slope", "l_idea c_avg c_slope_g", 5.1, topic="deriv_def", conf="c_avg")
lesson(r"Kemiringan garis lewat dua titik pada grafik adalah laju rata-rata. Dekatkan titik kedua ke titik pertama: garis itu mendekati garis singgung, dan kemiringannya mendekati laju tepat di titik itu. Laju sesaat itulah turunan.",
       r"f'(a) = \text{kemiringan garis singgung di } x = a = \text{laju perubahan sesaat di } x = a",
       viz=dict(x=(-1, 5), y=(-1, 9), fns=("x**2/2",), sliders=(("h", ".1", 3, ".1", 3),), secant=dict(fn=0, a="1", h="h"), tangent=dict(fn=0, at="1"), pts=(("1", "1/2", "P"),)),
       trap=r"Mencampur tinggi dengan laju: $s(2)$ adalah posisi saat $t = 2$, sedangkan $s'(2)$ adalah kecepatannya saat itu.")
q(r"Posisi sebuah benda setelah $t$ detik adalah $s(t) = #a*t**2#$ meter. Kecepatan rata-ratanya dari $t = #c#$ sampai $t = #c# + h$ adalah $#2*a*c# + #a#h$ m/detik. Berapa kecepatan sesaat (m/detik) saat $t = #c#$?", "2*a*c",
  {"a*c**2": ("", r"Itu $s(#c#)$, posisinya dalam meter. Yang ditanya seberapa cepat posisi itu berubah."),
   "a*c": ("c_avg", r"Itu $s(#c#) : #c#$, kecepatan rata-rata sejak $t = 0$. Yang ditanya laju tepat saat $t = #c#$."),
   "2*a*c+a": ("", r"Itu kecepatan rata-rata selama satu detik, dengan $h = 1$. Bagaimana kalau $h$ dibuat makin dekat ke $0$?")},
  steps=[S("Kecepatan rata-rata", r"\dfrac{s(#c# + h) - s(#c#)}{h} = #2*a*c# + #a#h", "c_avg", r"Laju rata-rata adalah perubahan posisi dibagi lamanya, $h$ detik.", ask=r"Berapa kecepatan rata-rata pada selang sepanjang $h$?"),
         S("Perpendek selangnya", r"h \to 0 \;\Rightarrow\; #a#h \to 0", "l_idea", r"Laju sesaat adalah nilai yang didekati laju rata-rata saat selangnya makin pendek.", ask=r"Apa yang terjadi pada $#a#h$ saat $h$ mendekati $0$?"),
         S("Kecepatan sesaat", l="s'(#c#) =", a="2*a*c", why=r"Yang tersisa hanya $#2*a*c#$.", ask=r"Nilai berapa yang didekati $#2*a*c# + #a#h$?")],
  a="2..7", c="2..5", first=dict(a=3, c=2))
graph(r"Putar garis itu sampai menjadi garis singgung grafik di titik $P$.",
      dict(fns=("s*(x-m)**2/2+k",), pts=(("c", "s*(c-m)**2/2+k", "P"),)), dict(t="slope", at="c", ok="s*(c-m)", tol=.25),
      msg=r"Kemiringan garis singgung di $P$ adalah $#s*(c-m)#$. Di dekat $P$, garis itu dan grafiknya hampir berimpit.",
      s=[1, -1], m=[-1, 0, 1], k=[-2, -1, 1, 2], c=[-3, -2, -1, 0, 1, 2, 3], where="abs(c-m) in (1,2) and s*k<=0")
graph(r"Ketuk semua nilai $x$ tempat garis singgung grafik ini mendatar.",
      dict(fns=("s*((x-c)**3-12*(x-c))/8+b",)), dict(t="x", ok=["c-2", "c+2"], tol=.4),
      msg=r"Garis singgungnya mendatar di $x = #c-2#$ dan $x = #c+2#$, tempat grafik berbalik arah. Kemiringannya $0$, jadi turunannya $0$ di sana, walaupun $f(x)$ sendiri tidak $0$.",
      s=[1, -1], c=[-1, 0, 1], b=[-1, 1, 2])
mc(r"$V(t)$ adalah volume air dalam tangki (liter) setelah $t$ menit. Apa arti $V'(#a#) = -#b#$?", r"Tepat saat $t = #a#$, volume air sedang berkurang dengan laju $#b#$ liter per menit",
   [(r"Saat $t = #a#$, isi tangki tinggal $#b#$ liter", "t_notation", r"Isi tangki saat $t = #a#$ adalah $V(#a#)$. Tanda ′ menanyakan laju, bukan isinya."),
    (r"Selama $#a#$ menit pertama, air berkurang $#b#$ liter", "c_avg", r"Itu perubahan selama satu selang waktu. $V'(#a#)$ berlaku tepat pada satu saat."),
    (r"Sejak $t = #a#$, air selalu berkurang $#b#$ liter setiap menit", "", r"$V'(#a#)$ hanya berlaku saat $t = #a#$. Sesudahnya lajunya bisa berubah.")],
   msg=r"Turunan adalah laju pada satu saat. Tanda negatif berarti volumenya sedang turun.", a="3..9", b="2..12", where="a!=b")

node("t_notation", "Arti f′(x), dy/dx, dan d/dx", "What f′, dy/dx and d/dx ask for", "t_idea c_fn_eval", 5.15, topic="deriv_def")
lesson(r"$f'(x)$, $y'$, $\dfrac{dy}{dx}$ dan $D_x y$ adalah lambang untuk hal yang sama: turunan $y$ terhadap $x$. $\dfrac{dy}{dx}$ dibaca sebagai satu lambang, bukan $y$ dibagi $x$. $\dfrac{d}{dx}$ sendirian adalah perintah: turunkan yang di belakangnya terhadap $x$.",
       r"y = f(x) \;\Rightarrow\; \frac{dy}{dx} = \frac{d}{dx}f(x) = D_x y = y' = f'(x)",
       trap=r"Di titik $(3, 6)$, $\dfrac{dy}{dx}$ bukan $\dfrac{6}{3}$. Koordinat titik hanya memberi tahu di mana kita berdiri, belum seberapa miring grafiknya.")
match(r"Diketahui $f(x) = x^2 + #a#x$. Pasangkan tiap lambang dengan artinya.",
      [(r"$f(#c#)$", r"bilangan: tinggi grafik di $x = #c#$"), (r"$f'(#c#)$", r"bilangan: kemiringan grafik di $x = #c#$"),
       (r"$f'(x)$", r"fungsi: kemiringan grafik di setiap $x$"), (r"$\dfrac{d}{dx}$", r"perintah: turunkan terhadap $x$")],
      steps=[S("Baca masukan", r"f(#c#),\quad f'(#c#)", ask="Lambang mana yang sudah memakai masukan tertentu?", why=r"Pada $x=#c#$, nilai fungsi dan kemiringan masing-masing berupa bilangan."),
             S("Bedakan perintah dan hasil", r"\frac{d}{dx}f(x)=f'(x)", ask="Mana perintah untuk menurunkan dan mana fungsi hasilnya?", why=r"Operator $\frac{d}{dx}$ bekerja pada $f(x)$. Hasilnya memberi kemiringan untuk tiap $x$.")],
      msg=r"Dengan tanda ′ berarti kemiringan, tanpa tanda ′ berarti tinggi. Kalau di dalam kurung ada bilangan, hasilnya satu bilangan; kalau ada $x$, hasilnya fungsi.", a="2..9", c="2..5", where="a!=c")
mc(r"Titik $(\sqrt{#a#}, #b#)$ ada pada sebuah kurva. Nilai $\dfrac{dy}{dx}$ di titik itu adalah", "kemiringan garis singgung di titik itu, yang belum bisa ditentukan dari koordinat saja",
   [(r"$\dfrac{#b#}{\sqrt{#a#}}$, yaitu $y$ dibagi $x$", "", r"$\dfrac{dy}{dx}$ adalah satu lambang: kemiringan kurva di titik itu. Yang kamu hitung adalah kemiringan garis dari titik asal ke titik itu."),
    (r"$\dfrac{\sqrt{#a#}}{#b#}$, yaitu $x$ dibagi $y$", "", r"Koordinat titik tidak dibagi satu sama lain. $\dfrac{dy}{dx}$ menanyakan seberapa miring kurvanya di sana."),
    (r"$#b#$, yaitu nilai $y$ di titik itu", "", r"$#b#$ adalah tinggi titiknya. Kemiringan adalah hal lain.")],
   msg=r"Dua kurva bisa lewat titik yang sama dengan kemiringan berbeda. Jadi kemiringan tidak bisa dihitung dari koordinat titik saja.", a=[2, 3, 5, 6, 7], b="1..4")
mc(r"$#s:t[0]#$ adalah fungsi dari $#s:t[1]#$. Mana yang bukan lambang untuk turunan $#s:t[0]#$ terhadap $#s:t[1]#$?", r"$\dfrac{#s:t[0]#}{#s:t[1]#}$",
   [(r"$\dfrac{d#s:t[0]#}{d#s:t[1]#}$", "", r"Ini memang lambang turunan. Yang mana yang cuma pembagian biasa?"),
    (r"$D_{#s:t[1]#}\, #s:t[0]#$", "", r"$D$ dengan indeks $#s:t[1]#$ berarti turunan terhadap $#s:t[1]#$. Buku teks sering memakainya."),
    (r"$#s:t[0]#'$", "", r"Tanda ′ juga berarti turunan. Yang mana yang cuma pembagian biasa?")],
   msg=r"$\dfrac{#s:t[0]#}{#s:t[1]#}$ adalah pembagian dua nilai. $\dfrac{d#s:t[0]#}{d#s:t[1]#}$ adalah satu lambang untuk laju perubahan.", t=[("y", "x"), ("s", "t"), ("V", "r"), ("A", "r"), ("P", "V"), ("L", "x"), ("V", "h"), ("z", "u")])
tap(r"$#s:t[2]#$. Ketuk variabel masukannya: yang diubah sedikit untuk melihat akibatnya.", r"\dfrac{d<<top:#s:t[0]#>>}{d<<bot:#s:t[1]#>>}", "bot",
    {"top": ("", r"$#s:t[0]#$ adalah keluarannya, yang ikut berubah. Variabel mana yang menyebabkan perubahan itu?")},
    msg=r"Yang di bawah adalah masukannya: turunan ini menanyakan seberapa cepat $#s:t[0]#$ berubah ketika $#s:t[1]#$ berubah.",
    t=[("V", "r", r"V = \frac{4}{3}\pi r^3"), ("A", "s", r"A = s^2"), ("s", "t", r"s = 5t^2"), ("P", "V", r"P = \frac{12}{V}"), ("A", "r", r"A = \pi r^2"), ("V", "x", r"V = x^3")])

# --- grafik f dan f' ---
_FF = [(lambda x: x * x / 2 - 2, lambda x: x), (lambda x: 2 - x * x / 2, lambda x: -x), (lambda x: x ** 3 / 9 - x, lambda x: x * x / 3 - 1), (lambda x: x - x ** 3 / 9, lambda x: 1 - x * x / 3),
       (lambda x: 2 * x - 1, lambda x: 2), (lambda x: 3 - x / 2, lambda x: -.5), (lambda x: 3 * math.sin(x), lambda x: 3 * math.cos(x))]
_ff = lambda k, d: lambda p: plot([_FF[p["t"][k]][d]], w=150)
_hs = []
for _h in (-1, 0, 1):
    for _k in (-3, 3):
        for _s in (1, -1):
            for _d in (-2, 2):
                _v, _m = _s * _d * _d / 3 + _k, _s * _d
                if abs(_v) < 4.6: _hs.append((_h, _k, _s, _h + _d, "><"[_v < 0], "><"[_m < 0], "<>"[_v < 0], "<>"[_m < 0]))
node("t_graph", "Dari grafik f ke grafik f′", "From the graph of f to the graph of f′", "t_idea c_read_inc c_read_sign", 5.25, topic="deriv_def")
lesson(r"Di setiap $x$, baca kemiringan grafik $f$. Bilangan itulah tinggi grafik $f'$ di $x$ yang sama. Kemiringan positif menempatkan grafik $f'$ di atas sumbu-$x$, kemiringan negatif di bawahnya. Garis singgung $f$ mendatar: $f'$ memotong atau menyentuh sumbu-$x$.",
       r"\text{tinggi grafik } f' \text{ di } x = \text{kemiringan grafik } f \text{ di } x",
       viz=dict(x=(-4, 4), y=(-4, 4), fns=("x**3/6-x", dict(e="x**2/2-1", dash=1, c=2)), sliders=(("a", -3, 3, ".1", -2),), tangent=dict(fn=0, at="a"), pts=(("a", "a**2/2-1"),)),
       trap=r"Menebak bahwa $f'$ negatif karena grafik $f$ di bawah sumbu-$x$. Yang menentukan tanda $f'$ adalah arah grafik $f$, bukan tingginya.")
mc(r"Lihat titik $P$ pada grafik $y = f(x)$, di $x = #t[3]#$. Mana yang benar?", r"$f(#t[3]#) #s:t[4]# 0$ dan $f'(#t[3]#) #s:t[5]# 0$",
   [(r"$f(#t[3]#) #s:t[4]# 0$ dan $f'(#t[3]#) #s:t[7]# 0$", "", r"Tanda $f(#t[3]#)$ sudah benar. Untuk $f'(#t[3]#)$: di $P$, grafiknya sedang naik atau turun?"),
    (r"$f(#t[3]#) #s:t[6]# 0$ dan $f'(#t[3]#) #s:t[5]# 0$", "c_read_sign", r"Arah grafiknya sudah benar. Untuk $f(#t[3]#)$: apakah $P$ di atas atau di bawah sumbu-$x$?"),
    (r"$f(#t[3]#) #s:t[6]# 0$ dan $f'(#t[3]#) #s:t[7]# 0$", "c_read", r"$f(#t[3]#)$ adalah tinggi titik $P$, $f'(#t[3]#)$ adalah kemiringan grafik di $P$. Baca keduanya terpisah.")],
   fig=lambda p: plot([lambda x: p["t"][2] * (x - p["t"][0]) ** 2 / 3 + p["t"][1]], pts=[(p["t"][3], p["t"][2] * (p["t"][3] - p["t"][0]) ** 2 / 3 + p["t"][1], True, "P")]),
   steps=[S("Baca tinggi", r"f(#t[3]#) #s:t[4]# 0", ask=r"Di mana letak $P$ terhadap sumbu-$x$?", why=r"Ordinat positif di atas sumbu dan negatif di bawahnya."),
          S("Baca kemiringan", r"f'(#t[3]#) #s:t[5]# 0", ask=r"Ke arah mana garis singgung di $P$ jika dibaca dari kiri ke kanan?", why=r"Garis yang menanjak memiliki kemiringan positif, sedangkan yang menurun memiliki kemiringan negatif.")],
   msg=r"Tinggi $P$ memberi tanda $f(#t[3]#)$. Arah grafik di $P$ memberi tanda $f'(#t[3]#)$.", t=_hs)
match(r"Di kiri ada grafik $f$, di kanan ada grafik turunannya. Pasangkan.", [(_ff(0, 0), _ff(0, 1)), (_ff(1, 0), _ff(1, 1)), (_ff(2, 0), _ff(2, 1))],
      msg=r"Cari dulu tempat garis singgung $f$ mendatar: di sana $f'$ bernilai $0$. Lalu cocokkan: $f$ naik berarti $f'$ di atas sumbu-$x$. Garis lurus kemiringannya tetap, jadi $f'$-nya garis mendatar.",
      t=[(0, 2, 4), (1, 3, 5), (0, 1, 2), (2, 3, 4), (1, 6, 4), (0, 3, 5), (6, 2, 5), (0, 1, 6)])
signs(r"Gambar ini grafik $f$. Isi tanda $f'(x)$ pada tiap selang dan di tiap titik.", ["c-2", "c+2"], [("$f'(x)$", lambda p: "+-+" if p["s"] > 0 else "-+-", "00")],
      fig=lambda p: plot([lambda x: p["s"] * ((x - i(p, "c")) ** 3 - 12 * (x - i(p, "c"))) / 8 + i(p, "b")]),
      msg=r"Grafik $f$ naik berarti $f' > 0$, turun berarti $f' < 0$. Di $x = #c-2#$ dan $x = #c+2#$ garis singgungnya mendatar, jadi $f' = 0$.", s=[1, -1], c=[-1, 0, 1], b=[-1, 0, 1])

node("t_def", "Turunan dari definisi", "The derivative from the definition", "t_notation c_dq l_factor", 5.4, topic="deriv_def")
lesson(r"Hitung $f(x + h)$, kurangi $f(x)$, bagi dengan $h$, baru ambil limitnya. Faktor $h$ di penyebut harus dicoret dulu, karena selama ia masih ada, $h = 0$ memberi $\frac{0}{0}$.",
       r"f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}",
       trap=r"$f(x + h)$ berarti setiap $x$ diganti $x + h$. Itu bukan $f(x) + h$.")
q(r"Pakai $f'(x) = \displaystyle\lim_{h \to 0} \dfrac{f(x + h) - f(x)}{h}$ untuk menurunkan $f(x) = #a*x**2+b*x#$.", "2*a*x+b",
  {"0": ("", r"Kalau $h = 0$ dimasukkan terlalu awal, hasilnya $\frac{0}{0}$, bukan $0$. Coret dulu $h$ di penyebut."),
   "2*a*x+a*h+b": ("", r"Hasil baginya sudah benar. Tinggal limitnya: apa yang terjadi pada $#a#h$ saat $h \to 0$?"),
   "2*a*x": ("c_fn_xh", r"Suku $x^2$-nya benar. Suku $#b*x#$ juga berubah menjadi $#b#(x + h)$. Berapa selisihnya?"),
   "a*x+b": ("b_sq", r"Periksa $(x + h)^2$. Suku tengahnya $2xh$, bukan $xh$.")},
  labels=["$f'(x) =$"], work=work(limit=("(a*(x+h)**2+b*(x+h)-(a*x**2+b*x))/h", "h", "0")),
  steps=[S("Hitung f(x + h)", r"f(x+h) = #a#(x+h)^2 #+b#(x+h)", "c_fn_xh", r"Setiap $x$ diganti $x + h$, termasuk pada suku $#b*x#$.", l="f(x+h) =", a="a*(x+h)**2+b*(x+h)", ask=r"Apa $f(x + h)$ jika setiap $x$ diganti $x + h$?"),
         S("Jabarkan", l="f(x+h) =", a="expand(a*(x+h)**2+b*(x+h))", skill="b_sq", why=r"$(x+h)^2 = x^2 + 2xh + h^2$, lalu kalikan $#a#$ dan $#b#$ ke dalam.", ask=r"Berapa $(x + h)^2$ kalau dijabarkan?"),
         S("Kurangi f(x)", l="f(x+h) - f(x) =", a="2*a*x*h+a*h**2+b*h", skill="b_dist_sub", why=r"Semua suku tanpa $h$ habis. Kalau ada yang tersisa, periksa lagi tanda minusnya.", ask=r"Suku mana saja yang habis setelah dikurangi $f(x)$?"),
         S("Bagi dengan h", l=r"\dfrac{f(x+h) - f(x)}{h} =", a="2*a*x+a*h+b", skill="b_rat_cancel", why=r"Setiap suku punya faktor $h$, jadi $h$ bisa dicoret selama $h \neq 0$.", ask=r"Setelah $h$ dikeluarkan dari setiap suku, apa yang tersisa?"),
         S("Ambil limitnya", l="f'(x) =", a="2*a*x+b", skill="l_idea", why=r"Sekarang $h$ boleh menuju $0$: penyebutnya sudah tidak ada.", ask=r"Apa yang tersisa saat $h \to 0$?")],
  a="2..5", b=[-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7], first=dict(a=3, b=5))
order(r"Susun langkah menurunkan $f(x) = x^2 + #a#x$ dari definisi. Satu baris tidak dipakai.",
      [r"$\displaystyle\lim_{h \to 0} \dfrac{(x+h)^2 + #a#(x+h) - (x^2 + #a#x)}{h}$", r"$\displaystyle\lim_{h \to 0} \dfrac{2xh + h^2 + #a#h}{h}$", r"$\displaystyle\lim_{h \to 0} (2x + h + #a#)$", r"$2x + #a#$"],
      [r"$\displaystyle\lim_{h \to 0} \dfrac{h^2 + #a#h}{h}$"],
      msg=r"Baris yang tidak dipakai kehilangan $2xh$: ia muncul kalau $(x+h)^2$ dianggap $x^2 + h^2$.", a="2..14")
flaw(r"Seorang teman menurunkan $f(x) = x^2 - #a#x$ dari definisi. Ketuk baris pertama yang salah.",
     [r"f(x+h) = x^2 + 2xh + h^2 - #a#x - #a#h", r"f(x+h) - f(x) = x^2 + 2xh + h^2 - #a#x - #a#h - x^2 - #a#x", r"= 2xh + h^2 - #2*a#x - #a#h", r"\dfrac{f(x+h) - f(x)}{h} = 2x + h - #a# - \dfrac{#2*a#x}{h}"],
     1, r"f(x+h) - f(x) = x^2 + 2xh + h^2 - #a#x - #a#h - x^2 + #a#x", tag="b_dist_sub",
     msg=r"Yang dikurangkan adalah seluruh $f(x)$, jadi $-(x^2 - #a#x) = -x^2 + #a#x$. Tandanya: suku tanpa $h$ tidak habis, dan $\frac{#2*a#x}{h}$ tidak punya limit.", a="2..14")

node("t_def2", "Definisi turunan untuk pecahan dan akar", "The definition with fractions and roots", "t_def l_frac l_conj", 5.5, topic="deriv_def")
lesson(r"Definisinya sama, tetapi $h$ di penyebut tersembunyi. Pada pecahan, samakan penyebutnya dulu. Pada akar, kalikan dengan bentuk sekawan. Setelah itu $h$ muncul sebagai faktor dan bisa dicoret.",
       r"f'(c) = \lim_{h \to 0} \frac{f(c + h) - f(c)}{h}",
       trap=r"$\dfrac{1}{c+h} - \dfrac{1}{c}$ bukan $\dfrac{1}{h}$. Penyebutnya harus disamakan dulu.")
q(r"Diketahui $f(x) = \dfrac{#a#}{x}$. Hitung $f'(#c#)$ dari definisi, dengan limit $h \to 0$.", "-Rational(a,c*c)",
  {"Rational(a,c*c)": ("b_dist_neg", r"Ukurannya benar. Periksa tandanya: $#a*c# - #a#(#c# + h)$ bernilai berapa?"),
   "-Rational(a,c)": ("b_rat_complex", r"Setelah $h$ dicoret, penyebutnya $#c#(#c# + h)$. Berapa nilainya saat $h \to 0$?"),
   "0": ("", r"$h = 0$ dimasukkan terlalu awal: itu memberi $\frac{0}{0}$. Coret dulu $h$."),
   "Rational(a,c)": ("t_notation", r"Itu $f(#c#)$, tinggi grafiknya. Yang ditanya kemiringannya.")},
  labels=["$f'(#c#) =$"], work=work(limit=("(a/(c+h)-Rational(a,c))/h", "h", "0")),
  steps=[S("Tulis hasil baginya", r"\dfrac{f(#c#+h) - f(#c#)}{h} = \dfrac{1}{h}\left(\dfrac{#a#}{#c#+h} - \dfrac{#a#}{#c#}\right)", "c_fn_xh", r"Membagi dengan $h$ sama dengan mengalikan dengan $\frac{1}{h}$. Bentuk ini lebih mudah ditulis daripada pecahan bertingkat.", ask=r"Apa $f(#c# + h)$?"),
         S("Samakan penyebut", l=r"\dfrac{#a#}{#c#+h} - \dfrac{#a#}{#c#} =", a="-a*h/(c*(c+h))", skill="b_rat_add", why=r"Pembilangnya $#a*c# - #a#(#c#+h) = -#a#h$.", ask=r"Dengan penyebut $#c#(#c#+h)$, apa pembilangnya?"),
         S("Coret h", l=r"\dfrac{f(#c#+h) - f(#c#)}{h} =", a="-a/(c*(c+h))", skill="b_rat_cancel", why=r"$h$ adalah faktor di pembilang dan di penyebut.", ask=r"Apa yang tersisa setelah $h$ dicoret?"),
         S("Ambil limitnya", l="f'(#c#) =", a="-Rational(a,c*c)", skill="l_idea", why=r"Saat $h \to 0$, penyebutnya menuju $#c# \cdot #c# = #c*c#$.", ask=r"Berapa nilainya saat $h \to 0$?")],
  a="1..7", c="2..5", first=dict(a=3, c=2))
q(r"Diketahui $f(x) = \sqrt{x #+r*r-c#}$. Hitung $f'(#c#)$ dari definisi, dengan limit $h \to 0$.", "Rational(1,2*r)",
  {"Rational(1,r)": ("b_conj", r"Setelah $h$ dicoret, penyebutnya $\sqrt{#r*r# + h} + #r#$. Berapa nilainya saat $h \to 0$?"),
   "0": ("", r"$h = 0$ dimasukkan terlalu awal: itu memberi $\frac{0}{0}$. Kalikan dulu dengan bentuk sekawan."),
   "r": ("t_notation", r"Itu $f(#c#)$, tinggi grafiknya. Yang ditanya kemiringannya."),
   "1": ("b_rad_sum", r"Sepertinya $\sqrt{#r*r# + h}$ dianggap $#r# + \sqrt{h}$ atau $#r# + h$. Coba $h = #(r+1)**2-r*r#$: apakah kedua ruas sama?")},
  labels=["$f'(#c#) =$"], work=work(limit=("(sqrt(r*r+h)-r)/h", "h", "0")),
  steps=[S("Tulis hasil baginya", l=r"\dfrac{f(#c#+h) - f(#c#)}{h} =", a="(sqrt(r*r+h)-r)/h", skill="c_fn_xh", why=r"$f(#c#+h) = \sqrt{#c# + h #+r*r-c#} = \sqrt{#r*r# + h}$ dan $f(#c#) = \sqrt{#r*r#} = #r#$.", ask=r"Berapa $f(#c# + h)$ dan $f(#c#)$?"),
         S("Kalikan sekawan", r"\dfrac{(\sqrt{#r*r#+h} - #r#)(\sqrt{#r*r#+h} + #r#)}{h(\sqrt{#r*r#+h} + #r#)} = \dfrac{h}{h(\sqrt{#r*r#+h} + #r#)}", "b_conj", r"$(p - q)(p + q) = p^2 - q^2$, jadi pembilangnya $#r*r# + h - #r*r# = h$.", ask=r"Dengan bentuk apa pembilangnya dikalikan supaya akarnya hilang?"),
         S("Coret h", l=r"\dfrac{f(#c#+h) - f(#c#)}{h} =", a="1/(sqrt(r*r+h)+r)", skill="b_rat_cancel", why=r"$h$ sekarang faktor di pembilang dan di penyebut.", ask=r"Apa yang tersisa setelah $h$ dicoret?"),
         S("Ambil limitnya", l="f'(#c#) =", a="Rational(1,2*r)", skill="l_idea", why=r"$\sqrt{#r*r#} + #r# = #2*r#$.", ask=r"Berapa penyebutnya saat $h \to 0$?")],
  r="2..5", c="1..8", where="r*r-c>=1", first=dict(r=3, c=4))

node("t_diffable", "Di mana fungsi tidak punya turunan", "Where a function is not differentiable", "t_graph c_abs_pw l_cont", 5.7, topic="deriv_def")
lesson(r"Turunan ada di suatu titik kalau grafiknya di sana punya satu garis singgung yang tidak tegak. Jadi turunan tidak ada di titik putus, di sudut patah, dan di titik yang garis singgungnya tegak.",
       r"f \text{ punya turunan di } a \;\Rightarrow\; f \text{ kontinu di } a \qquad (\text{tidak berlaku sebaliknya})",
       viz=dict(x=(-4, 4), y=(-1, 5), fns=("abs(x)",), sliders=(("h", -3, 3, ".1", 2),), secant=dict(fn=0, a="0", h="h")),
       ex=2, trap=r"Menganggap kontinu sudah cukup. $|x|$ kontinu di $0$, tetapi dari kiri kemiringannya $-1$ dan dari kanan $1$.")
graph(r"Ketuk semua nilai $x$ di mana $f$ tidak punya turunan.",
      dict(fns=(dict(e="x-p+k", hi="p"), dict(e="p-x+k", lo="p", hi="r"), dict(e="(x-r)/2+j", lo="r")), pts=(("r", "p-r+k"), ("r", "j", "open"))),
      dict(t="x", ok=["p", "r"], tol=.4),
      msg=r"Di $x = #p#$ grafiknya patah: kemiringan dari kiri $1$, dari kanan $-1$. Di $x = #r#$ grafiknya putus, jadi garis singgungnya tidak ada.",
      p=[-3, -2, -1], r=[1, 2, 3], k=[2, 3], j=[2, 3], where="j-(p-r+k)>=2")
q(r"Diketahui $f(x) = #k#|x - #a#|$. Berapa nilai $\dfrac{f(#a# + h) - f(#a#)}{h}$ untuk $h < 0$ dan untuk $h > 0$?", ["-k", "k"],
  {"k": ("c_abs_pw", r"Untuk $h < 0$, $|h| = -h$. Berapa $\dfrac{|h|}{h}$?"), "0": ("", r"$f(#a#) = 0$, tetapi $f(#a# + h) = #k#|h|$ tidak nol.")},
  labels=["$h < 0:$", "$h > 0:$"],
  steps=[S("Hitung selisihnya", r"f(#a# + h) - f(#a#) = #k#|h| - 0", "c_fn_xh", r"$#a# + h - #a# = h$, jadi $f(#a# + h) = #k#|h|$.", ask=r"Berapa $f(#a# + h)$?"),
         S("Dari kanan", r"h > 0: \quad \dfrac{#k#|h|}{h} = \dfrac{#k#h}{h} = #k#", "c_abs_pw", r"Untuk $h$ positif, $|h| = h$.", ask=r"Berapa $|h|$ kalau $h$ positif?"),
         S("Dari kiri", r"h < 0: \quad \dfrac{#k#|h|}{h} = \dfrac{-#k#h}{h} = -#k#", "c_abs_pw", r"Untuk $h$ negatif, $|h| = -h$. Kedua nilai berbeda, jadi limitnya tidak ada dan $f'(#a#)$ tidak ada.", ask=r"Berapa $|h|$ kalau $h$ negatif?")],
  k="2..6", a="1..6")
match(r"Pasangkan tiap grafik dengan yang terjadi di $x = #c#$.",
      [(lambda p: plot([lambda x: 2 * abs(x - i(p, "c")) - 2], w=150), "patah: kemiringan dari kiri dan dari kanan berbeda"),
       (lambda p: plot([(lambda x: (x - i(p, "c")) / 2 - 2, -5, i(p, "c") - .001), (lambda x: (x - i(p, "c")) / 2 + 2, i(p, "c"), 5)], w=150, pts=[(i(p, "c"), 2, True), (i(p, "c"), -2, False)]).replace('"c2"', '"c1"'), "putus: tidak kontinu"),
       (lambda p: plot([lambda x: 2 * math.copysign(abs(x - i(p, "c")) ** (1 / 3), x - i(p, "c"))], w=150), "garis singgungnya tegak"),
       (lambda p: plot([lambda x: (x - i(p, "c")) ** 2 / 2 - 2], w=150), "punya turunan, nilainya $0$")],
      msg=r"Hanya grafik terakhir yang mulus dengan garis singgung tidak tegak di $x = #c#$. Tiga yang lain tidak punya turunan di sana, masing-masing dengan alasan berbeda.", c=[-2, -1, 0, 1, 2])
mc(r"$f$ kontinu di $x = #a#$. Apa yang pasti benar?", r"Belum tentu $f'(#a#)$ ada",
   [(r"$f'(#a#)$ pasti ada", "f_logic", r"Coba $f(x) = |x - #a#|$: kontinu di $#a#$, tetapi grafiknya patah di sana."),
    (r"$f'(#a#) = 0$", "", r"Coba $f(x) = x$: kontinu di mana-mana, kemiringannya selalu $1$."),
    (r"$f'(#a#)$ pasti tidak ada", "", r"Coba $f(x) = x^2$: kontinu di $#a#$ dan punya turunan di sana.")],
   msg=r"Punya turunan menjamin kontinu, tetapi kontinu tidak menjamin punya turunan.", a="1..12")

# ====================================================================
# Aturan turunan (deriv_rules)
# ====================================================================
node("t_pow", "Aturan pangkat", "Power rule", "t_notation b_exp_prod", 5.2, topic="deriv_rules")
lesson(r"Turunkan pangkatnya ke depan sebagai pengali, lalu kurangi pangkatnya satu. Bilangan tetap grafiknya mendatar, jadi turunannya $0$.",
       r"\frac{d}{dx}x^n = n\,x^{n-1} \qquad \frac{d}{dx}c = 0",
       viz=dict(x=(-3, 3), y=(-4, 9), fns=("x**2", dict(e="2*x", dash=1, c=2)), sliders=(("a", -2, 2, ".1", 1),), tangent=dict(fn=0, at="a"), pts=(("a", "2*a"),)),
       trap=r"$5^3$ dan $\pi^2$ tidak memuat $x$. Itu bilangan tetap, jadi turunannya $0$, bukan $3 \cdot 5^2$ atau $2\pi$.")
q(r"Turunkan $y = x^{#n#}$.", "n*x**(n-1)",
  {"n*x**n": ("", r"Pengalinya benar. Pangkatnya juga harus berkurang satu."),
   "x**(n-1)": ("", r"Pangkatnya sudah berkurang satu. Ke mana $#n#$ yang tadi jadi pangkat?"),
   "(n-1)*x**(n-1)": ("", r"Yang turun ke depan adalah pangkat aslinya, $#n#$, sebelum dikurangi."),
   "n*x": ("t_notation", r"$x^{#n#}$ dan $#n#x$ berbeda. Turunkan pangkatnya ke depan, tetapi $x$ masih punya pangkat $#n-1#$.")},
  labels=["$y' =$"],
  steps=[S("Pangkat ke depan", r"y' = #n#x^{#n# - 1}", why=r"Pangkat $#n#$ menjadi pengali, dan pangkatnya berkurang satu.", ask=r"Bilangan apa yang turun ke depan, dan apa yang terjadi pada pangkatnya?"),
         S("Hitung pangkatnya", l="y' =", a="n*x**(n-1)", skill="a_sub", why=r"$#n# - 1 = #n-1#$.", ask=r"Berapa $#n# - 1$?")],
  n="3..20", first=dict(n=5))
q(r"Turunkan $y = #s:t[0]#$ terhadap $x$.", "0",
  {"t[1]": ("", r"Apakah ada $x$ di dalamnya? $#s:t[0]#$ adalah satu bilangan. Seberapa cepat sebuah bilangan tetap berubah?"), "1": ("", r"Kemiringan $1$ dimiliki $y = x$. Grafik $y = #s:t[0]#$ garis mendatar.")},
  labels=["$y' =$"], steps=[S("Cari x-nya", r"y = #s:t[0]# \text{ tidak memuat } x", "b_terms", r"Nilainya sama untuk semua $x$, jadi grafiknya garis mendatar.", ask=r"Berubahkah nilai $y$ ketika $x$ berubah?"), S("Kemiringannya", l="y' =", a="0", skill="c_hv", why=r"Garis mendatar kemiringannya $0$.", ask=r"Berapa kemiringan garis mendatar?")],
  t=[(r"\pi^2", 2 * sp.pi), ("5^3", sp.Integer(75)), (r"\sqrt{7}", 1 / (2 * sp.sqrt(7))), (r"\sin 2", sp.cos(2)), ("2^{10}", sp.Integer(5120)), (r"\pi^3", 3 * sp.pi ** 2), ("7^2", sp.Integer(14)), (r"\cos 1", -sp.sin(1)), (r"\sqrt{\pi}", 1 / (2 * sp.sqrt(sp.pi))), ("4^3", sp.Integer(48)), ("3^4", sp.Integer(108)), (r"\dfrac{1}{9}", sp.Rational(-1, 81))], first=dict(t=(r"\pi^2", 2 * sp.pi)))
mc(r"Turunan dari $x^{#n#}$ adalah bilangan atau fungsi?", r"Fungsi: $#n#x^{#n-1#}$, nilainya bergantung pada $x$",
   [(r"Bilangan: $#n#$", "t_notation", r"$#n#$ hanya pengalinya. Apakah kemiringan $y = x^{#n#}$ sama di $x = 1$ dan di $x = 2$?"),
    (r"Bilangan: $#n#^{#n-1#}$", "t_notation", r"$x$ tidak diganti $#n#$. Yang turun ke depan pangkatnya, sedangkan $x$ tetap $x$."),
    (r"Fungsi: $#n#x^{#n#}$, nilainya bergantung pada $x$", "", r"Benar bahwa hasilnya fungsi. Tetapi pangkatnya harus berkurang satu.")],
   msg=r"Kemiringan grafiknya berbeda di tiap $x$, jadi jawabannya fungsi. Baru menjadi satu bilangan setelah $x$ diberi nilai.", n="3..15")

node("t_powfr", "Aturan pangkat untuk akar dan pecahan", "Power rule for roots and reciprocals", "t_pow b_exp_radx b_exp_fr_ops", 5.3, topic="deriv_rules")
lesson(r"Ubah dulu akar dan $\frac{1}{x^n}$ menjadi pangkat dari $x$. Setelah itu aturannya sama: pangkat turun ke depan, lalu dikurangi satu. Hati-hati dengan pengurangan pada pangkat negatif dan pecahan.",
       r"\frac{1}{x^n} = x^{-n} \qquad \sqrt[q]{x^p} = x^{p/q} \qquad \frac{d}{dx}x^r = r\,x^{r-1}",
       trap=r"$-3 - 1 = -4$, bukan $-2$. Dan $\dfrac{1}{x^3}$ tidak diturunkan dengan menurunkan penyebutnya saja.")
q(r"Turunkan $y = \dfrac{#a#}{x^{#n#}}$.", "-a*n/x**(n+1)",
  {"a/(n*x**(n-1))": ("b_exp_negx", r"Yang diturunkan baru penyebutnya. Tulis dulu $y = #a#x^{-#n#}$."),
   "-a*n/x**(n-1)": ("a_neg_sub", r"Pengalinya benar. Berapa $-#n# - 1$?"),
   "a*n/x**(n+1)": ("", r"Hampir. Pangkat yang turun ke depan adalah $-#n#$, lengkap dengan tandanya."),
   "-a*n/x**n": ("", r"Pengalinya benar. Pangkatnya masih harus dikurangi satu.")},
  labels=["$y' =$"], work=work(vals={"y": "a/x**n", "y'": "-a*n/x**(n+1)"}),
  steps=[S("Tulis sebagai pangkat", r"y = #a#x^{-#n#}", "b_exp_negx", r"$\frac{1}{x^{#n#}} = x^{-#n#}$.", ask=r"Bagaimana $\frac{1}{x^{#n#}}$ ditulis sebagai pangkat $x$?"),
         S("Aturan pangkat", r"y' = #a# \cdot (-#n#)\,x^{-#n# - 1} = #-a*n#x^{#-n-1#}", "t_pow", r"$-#n#$ turun ke depan. Pangkatnya $-#n# - 1 = #-n-1#$.", ask=r"Berapa pangkat yang baru?"),
         S("Tulis kembali", l="y' =", a="-a*n/x**(n+1)", skill="b_exp_neg", why=r"$x^{#-n-1#} = \frac{1}{x^{#n+1#}}$.", ask=r"Bagaimana bentuk pecahannya?")],
  form="any", a="2..6", n="2..5", first=dict(a=4, n=3))
_rt = [(r"\sqrt{x}", 1, 2), (r"\sqrt[3]{x}", 1, 3), (r"\sqrt[3]{x^2}", 2, 3), (r"\sqrt[4]{x^3}", 3, 4), (r"\sqrt[5]{x^2}", 2, 5), (r"x\sqrt{x}", 3, 2), (r"\sqrt[4]{x}", 1, 4), (r"\sqrt[3]{x^4}", 4, 3)]
q(r"Turunkan $y = #a##s:r[0]#$.", "a*Rational(r[1],r[2])*x**(Rational(r[1],r[2])-1)",
  {"a*Rational(r[1],r[2])*x**(Rational(r[1],r[2])+1)": ("", r"Pengalinya benar. Pangkatnya dikurangi satu, bukan ditambah."),
   "a*x**(Rational(r[1],r[2])-1)": ("", r"Pangkat barunya benar. Pangkat lamanya, $#Rational(r[1],r[2])#$, seharusnya turun ke depan."),
   "a*Rational(r[1],r[2])*x**Rational(r[1]-1,r[2])": ("a_fr_addint", r"Yang dikurangi satu adalah seluruh pangkatnya: $#Rational(r[1],r[2])# - 1$. Berapa itu?")},
  labels=["$y' =$"], pos=True, form="any", work=work(vals={"y": "a*x**Rational(r[1],r[2])", "y'": "a*Rational(r[1],r[2])*x**(Rational(r[1],r[2])-1)"}),
  steps=[S("Tulis sebagai pangkat", l="y =", a="a*x**Rational(r[1],r[2])", line=r"y = #a#x^{#Rational(r[1],r[2])#}", skill="b_exp_radx", why=r"$#s:r[0]# = x^{#Rational(r[1],r[2])#}$.", ask=r"Pangkat berapa $#s:r[0]#$ itu?"),
         S("Kurangi pangkatnya", l=r"\text{pangkat baru} =", a="Rational(r[1],r[2])-1", skill="a_fr_addint", why=r"Tulis $1$ sebagai $\frac{#r[2]#}{#r[2]#}$, lalu kurangkan pembilangnya.", ask=r"Berapa $#Rational(r[1],r[2])# - 1$?"),
         S("Turunkan", r"y' = #a*Rational(r[1],r[2])#x^{#Rational(r[1],r[2])-1#}", "t_pow", r"Pengalinya $#a# \cdot #Rational(r[1],r[2])# = #a*Rational(r[1],r[2])#$.", ask=r"Berapa pengalinya setelah pangkat turun ke depan?", l="y' =", a="a*Rational(r[1],r[2])*x**(Rational(r[1],r[2])-1)")],
  a="2..6", r=_rt, first=dict(a=6, r=_rt[0]))
flaw(r"Ketuk baris pertama yang salah dalam menurunkan $y = \dfrac{#2*a#}{\sqrt{x}}$.",
     [r"y = #2*a#x^{-1/2}", r"y' = #2*a# \cdot \left(-\dfrac{1}{2}\right) x^{1/2}", r"= #-a#x^{1/2}", r"= #-a#\sqrt{x}"], 1, r"y' = #2*a# \cdot \left(-\dfrac{1}{2}\right) x^{-3/2}", tag="a_fr_addint",
     msg=r"$-\frac{1}{2} - 1 = -\frac{3}{2}$. Hasil akhirnya $-\dfrac{#a#}{x\sqrt{x}}$.", a="2..14")

node("t_lin", "Turunan jumlah dan kelipatan", "Sums and constant multiples", "t_pow b_poly_add", 5.25, topic="deriv_rules")
lesson(r"Turunkan suku demi suku. Pengali konstanta dibiarkan di depan, dan konstanta yang berdiri sendiri hilang.",
       r"\frac{d}{dx}\big(k\,f(x) + g(x)\big) = k\,f'(x) + g'(x)",
       trap=r"Turunan $5x$ adalah $5$, bukan $5x$ dan bukan $0$. Turunan $5$ adalah $0$.")
q(r"Turunkan $y = #a*x**3+b*x**2+c*x+d#$.", "3*a*x**2+2*b*x+c",
  {"3*a*x**2+2*b*x+c+d": ("t_pow", r"Hampir. $#d#$ tidak memuat $x$. Berapa turunannya?"),
   "3*a*x**2+2*b*x": ("t_pow", r"Dua suku pertama benar. $#c*x#$ adalah garis dengan kemiringan berapa?"),
   "3*a*x**2+2*b*x+c*x": ("t_pow", r"Dua suku pertama benar. Turunan $#c*x#$ adalah kemiringannya saja, tanpa $x$."),
   "a*x**2+b*x+c": ("t_pow", r"Pangkatnya sudah turun satu. Pangkat lamanya juga harus menjadi pengali.")},
  labels=["$y' =$"], work=work(vals={"y": "a*x**3+b*x**2+c*x+d", "y'": "3*a*x**2+2*b*x+c"}),
  steps=[S("Suku pangkat tiga", l=r"\dfrac{d}{dx}(#a*x**3#) =", a="3*a*x**2", skill="t_pow", why=r"$3$ turun ke depan: $3 \cdot #a# = #3*a#$.", ask=r"Berapa turunan $#a*x**3#$?"),
         S("Suku kuadrat", l=r"\dfrac{d}{dx}(#b*x**2#) =", a="2*b*x", skill="t_pow", why=r"$2 \cdot (#b#) = #2*b#$ dan pangkatnya menjadi $1$.", ask=r"Berapa turunan $#b*x**2#$?"),
         S("Suku linear", l=r"\dfrac{d}{dx}(#c*x#) =", a="c", skill="t_pow", why=r"$x^1$ menjadi $1 \cdot x^0 = 1$.", ask=r"Berapa turunan $#c*x#$?"),
         S("Konstanta", l=r"\dfrac{d}{dx}(#d#) =", a="0", skill="t_pow", why="Bilangan tetap tidak berubah, jadi lajunya $0$.", ask=r"Berapa turunan bilangan $#d#$?"),
         S("Gabungkan", l="y' =", a="3*a*x**2+2*b*x+c", why="Turunan jumlah adalah jumlah turunannya.", ask="Apa hasilnya kalau semua suku dijumlahkan?")],
  a=[2, 3, 4], b=[-5, -4, -3, 2, 3, 6], c=[-7, -4, 3, 5, 8], d=[-9, -6, 4, 7], where="b!=c and abs(b)!=abs(d)", first=dict(a=2, b=-4, c=5, d=-9))
q(r"Turunkan $y = (#a*x+b#)^2$ dengan menjabarkannya dulu.", "2*a**2*x+2*a*b",
  {"2*a**2*x": ("b_sq", r"Suku tengah pada $(#a*x+b#)^2$ hilang. Berapa $2 \cdot #a#x \cdot (#b#)$?"),
   "2*(a*x+b)": ("b_sq", r"Jabarkan dulu, lalu bandingkan koefisien $x^2$-nya: $(#a#x)^2 = #a*a#x^2$."),
   "2*a*x+2*a*b": ("b_coef_pow", r"$(#a#x)^2 = #a*a#x^2$, bukan $#a#x^2$.")},
  labels=["$y' =$"], work=work(vals={"y": "(a*x+b)**2", "y'": "2*a**2*x+2*a*b"}),
  steps=[S("Jabarkan", r"y = #expand((a*x+b)**2)#", "b_sq", r"$(p + q)^2 = p^2 + 2pq + q^2$ dengan $p = #a#x$ dan $q = #b#$.", ask=r"Berapa $(#a*x+b#)^2$ setelah dijabarkan?", l="y =", a="expand((a*x+b)**2)"),
         S("Turunkan tiap suku", l="y' =", a="2*a**2*x+2*a*b", why=r"Aturan pangkat berlaku untuk suku $x^2$. Aturan itu belum berlaku untuk kurungnya langsung, karena isinya bukan $x$ saja.", ask="Berapa turunan tiap sukunya?")],
  form="any", a="2..6", b=[-5, -4, -3, -2, 1, 2, 3, 4, 5], first=dict(a=3, b=1))
q(r"Diketahui $f(x) = #a#x^2$ dan $g(x) = #b#x - x^3$. Tentukan turunan $f(x) - g(x)$.", "2*a*x-b+3*x**2",
  {"2*a*x-b-3*x**2": ("b_dist_sub", r"Minusnya baru sampai ke suku pertama. Coba buka kurungnya: $-(#b#x - x^3)$ sama dengan apa?"),
   "2*a*x+b-3*x**2": ("c_ops", r"Itu turunan $f(x) + g(x)$."),
   "2*a*x-b*x+3*x**2": ("t_pow", r"Turunan $#b#x$ adalah $#b#$, tanpa $x$.")},
  work=work(vals={"f(x) - g(x)": "a*x**2-b*x+x**3", "(f - g)'(x)": "2*a*x-b+3*x**2"}),
  steps=[S("Tulis selisihnya", l="f(x) - g(x) =", a="a*x**2-b*x+x**3", line=r"f(x) - g(x) = #a#x^2 - (#b#x - x^3) = #a#x^2 - #b#x + x^3", skill="b_dist_sub", why=r"$g(x)$ dikurangkan seluruhnya, jadi tanda kedua sukunya berubah.", ask=r"Bagaimana $-(#b#x - x^3)$ setelah kurungnya dibuka?"),
         S("Turunkan tiap suku", l="(f - g)'(x) =", a="2*a*x-b+3*x**2", why=r"Turunan $#a#x^2$, $-#b#x$, dan $x^3$ dijumlahkan.", ask="Berapa turunan tiap sukunya?")],
  a="2..6", b="2..9", where="2*a!=b", first=dict(a=4, b=5))
q(r"Diketahui $f'(#c#) = #p#$ dan $g'(#c#) = #r#$. Berapa turunan $#a#f(x) - #b#g(x)$ di $x = #c#$?", "a*p-b*r",
  {"p-r": ("", r"Pengali $#a#$ dan $#b#$ ikut terbawa ke turunannya."), "a*p+b*r": ("a_neg_mul", r"Pengalinya sudah ikut. Periksa tanda minus di depan $#b#g(x)$: $-#b# \cdot (#r#)$."), "0": ("t_notation", r"$#a#$, $#b#$, $f'(#c#)$ dan $g'(#c#)$ memang bilangan, tetapi yang diturunkan fungsinya, bukan bilangan itu.")},
  steps=[S("Turunkan suku demi suku", r"\big(#a#f - #b#g\big)'(x) = #a#f'(x) - #b#g'(x)", why="Pengali konstanta dibiarkan di depan.", ask="Apa yang terjadi pada pengali saat diturunkan?"),
         S("Masukkan nilainya", l=r"\big(#a#f - #b#g\big)'(#c#) =", line=r"\big(#a#f - #b#g\big)'(#c#) = #a# \cdot (#p#) - #b# \cdot (#r#) = #a*p-b*r#", a="a*p-b*r", skill="a_order_neg", why="Perkalian dulu, baru pengurangan.", ask=r"Berapa $#a# \cdot (#p#)$ dan $#b# \cdot (#r#)$?")],
  a="2..5", b="2..4", c="1..4", p=[-3, -1, 2, 4], r=[-4, -2, 3, 5], where="a!=b", first=dict(a=3, b=2, c=1, p=4, r=-2))

node("t_at", "f′(a): turunkan dulu, baru substitusi", "f′(a): differentiate first, then substitute", "t_lin t_graph b_eval_neg", 5.3, topic="deriv_rules")
lesson(r"$f'(3)$ berarti kemiringan grafik $f$ di $x = 3$. Cari dulu rumus $f'(x)$, baru ganti $x$ dengan $3$. Kalau bilangannya dimasukkan lebih dulu, yang tersisa cuma sebuah bilangan, dan informasi tentang kemiringan sudah hilang.",
       r"f(x) \;\xrightarrow{\ \text{turunkan}\ }\; f'(x) \;\xrightarrow{\ x = a\ }\; f'(a)",
       viz=dict(x=(-2, 5), y=(-5, 6), fns=("x**2-3*x",), sliders=(("a", -1, 4, ".5", 3),), tangent=dict(fn=0, at="a"), pts=(("a", "a**2-3*a"),)),
       trap=r"$f(3) = 0$ tidak berarti $f'(3) = 0$. Tinggi dan kemiringan adalah dua hal berbeda.")
q(r"Diketahui $f(x) = #a*x**2+b*x#$. Berapa $f'(#c#)$?", "2*a*c+b",
  {"a*c**2+b*c": ("t_notation", r"Itu $f(#c#)$, tinggi grafiknya. Tanda ′ meminta kemiringan: turunkan dulu."),
   "0": ("", r"Sepertinya $x = #c#$ dimasukkan dulu, lalu bilangannya diturunkan. Urutannya dibalik: turunkan $f(x)$ dulu."),
   "2*a*x+b": ("t_notation", r"Itu $f'(x)$, masih berupa fungsi. Yang ditanya $f'(#c#)$, satu bilangan."),
   "2*a*c": ("t_lin", r"Turunan $#b*x#$ juga ikut dijumlahkan.")},
  labels=["$f'(#c#) =$"], work=work(vals={"f(x)": "a*x**2+b*x", "f'(x)": "2*a*x+b", "f'(#c#)": "2*a*c+b"}),
  steps=[S("Turunkan dulu", l="f'(x) =", a="2*a*x+b", skill="t_lin", why=r"Selama masih ada $x$, kita bisa melihat bagaimana $f$ berubah.", ask=r"Apa rumus $f'(x)$?"),
         S("Baru substitusi", l="f'(#c#) =", line=r"f'(#c#) = #2*a# \cdot (#c#) #+b# = #2*a*c+b#", a="2*a*c+b", skill="b_eval_neg", why=r"Ganti $x$ dengan $#c#$ di rumus turunannya, bukan di $f(x)$.", ask=r"Berapa $f'(x)$ kalau $x = #c#$?")],
  a="1..4", b=[-7, -5, -4, -3, 2, 3, 5, 6], c=[-3, -2, -1, 1, 2, 3, 4], first=dict(a=2, b=-5, c=3))
q(r"Diketahui $f(x) = #x**3+a*x+b#$. Berapa $f(0)$ dan $f'(0)$?", ["b", "a"],
  {"a": ("t_notation", r"Tertukar. $f(0)$ dihitung dari $f(x)$ langsung, $f'(0)$ dari turunannya."), "0": ("b_eval", r"Suku $x^3$ dan $#a*x#$ memang menjadi $0$, tetapi $#b#$ tetap ada.")},
  labels=["$f(0) =$", "$f'(0) =$"], work=work(vals={"f(0)": "b", "f'(x)": "3*x**2+a", "f'(0)": "a"}),
  steps=[S("Hitung tingginya", r"f(0) = 0 + 0 #+b# = #b#", "c_fn_eval", r"Masukkan $x = 0$ ke $f(x)$ langsung.", ask=r"Berapa $f(x)$ kalau $x = 0$?"),
         S("Turunkan", l="f'(x) =", a="3*x**2+a", skill="t_lin", why=r"Konstanta $#b#$ hilang, $#a*x#$ menjadi $#a#$.", ask=r"Apa rumus $f'(x)$?"),
         S("Hitung kemiringannya", l="f'(0) =", a="a", why=r"$3 \cdot 0^2 = 0$, tersisa $#a#$. Grafiknya memotong sumbu-$y$ di $#b#$ dengan kemiringan $#a#$.", ask=r"Berapa $f'(x)$ kalau $x = 0$?")],
  a=[-7, -5, -4, -3, -2, 2, 3, 4, 5, 6], b=[-8, -6, -5, 1, 4, 7, 9], where="a!=b", first=dict(a=3, b=7))
flaw(r"Diketahui $f(x) = x^2 - #a#x$. Seorang teman mencari $f'(#c#)$. Ketuk baris pertama yang salah.",
     [r"f(#c#) = #c#^2 - #a# \cdot #c# = #c*c-a*c#", r"f'(#c#) = \dfrac{d}{dx}(#c*c-a*c#)", r"f'(#c#) = 0"], 1, r"f'(x) = 2x - #a#, \text{ jadi } f'(#c#) = #2*c-a#", tag="t_at",
     msg=r"$f(#c#) = #c*c-a*c#$ memang benar, tetapi itu tinggi di satu titik. Dari satu bilangan, kemiringan tidak bisa dibaca. Turunkan $f(x)$ dulu.", a="3..9", c="2..5", where="2*c!=a and c!=a", first=dict(a=5, c=3))
order(r"Urutkan langkah mencari $f'(#c#)$ untuk $f(x) = #x**3-a*x**2#$. Satu langkah tidak dipakai.",
      [r"Turunkan: $f'(x) = #3*x**2-2*a*x#$", r"Ganti $x$ dengan $#c#$: $f'(#c#) = 3 \cdot #c#^2 - #2*a# \cdot #c#$", r"Hitung: $f'(#c#) = #3*c*c-2*a*c#$"], [r"Hitung $f(#c#) = #c**3-a*c*c#$, lalu turunkan hasilnya"],
      msg=r"Turunan $#c**3-a*c*c#$ selalu $0$, karena itu bilangan. Bilangannya dimasukkan paling akhir.", a="2..7", c="2..5", where="a!=c")
mc(r"Diketahui $f(x) = #x**3+a*x#$. Sebelum menghitung: jawaban untuk $f'(#c#)$ akan berupa apa?", r"satu bilangan, yaitu kemiringan grafik di $x = #c#$",
   [(r"fungsi dari $x$, yaitu $#3*x**2+a#$", "t_notation", r"Itu $f'(x)$. Pada $f'(#c#)$, masukannya sudah ditentukan."),
    (r"satu bilangan, yaitu tinggi grafik di $x = #c#$", "t_notation", r"Benar satu bilangan. Tetapi tinggi grafik adalah $f(#c#)$, tanpa tanda ′."),
    (r"selalu $0$, karena $#c#$ bilangan tetap", "", r"$x = #c#$ dimasukkan setelah menurunkan. Coba: $f'(x) = #3*x**2+a#$, lalu ganti $x$ dengan $#c#$.")],
   msg=r"$f'(x)$ adalah fungsi, $f'(#c#)$ adalah nilainya di satu tempat: $#3*c*c+a#$.", a=[-5, -4, -3, -2, 2, 3, 4, 5], c="2..4", where="3*c*c+a!=0")

node("t_param", "Mencari konstanta dari syarat pada turunan", "Finding a constant from a condition on the derivative", "t_at b_param b_dist_sub", 5.35, topic="deriv_rules")
lesson(r"Konstanta seperti $k$ diperlakukan sebagai bilangan saat menurunkan terhadap $x$. Turunkan, masukkan nilai $x$ yang diberikan, lalu selesaikan persamaannya untuk $k$.",
       r"\frac{d}{dx}(k\,x^n) = k \cdot n\,x^{n-1}",
       trap=r"Turunan $kx$ terhadap $x$ adalah $k$, bukan $x$ dan bukan $0$.")
q(r"Diketahui $f(x) = x^3 + kx$. Tentukan $k$ supaya $f'(#c#) = #m#$.", "m-3*c*c",
  {"Rational(m-c**3,c)": ("t_notation", r"Itu membuat $f(#c#) = #m#$. Syaratnya tentang $f'(#c#)$, jadi turunkan dulu."),
   "m+3*c*c": ("b_eq1", r"Persamaannya $#3*c*c# + k = #m#$. Kurangi kedua ruas dengan $#3*c*c#$."),
   "m": ("", r"$k$ memang turunan suku $kx$, tetapi suku $x^3$ juga menyumbang $3 \cdot #c#^2$.")},
  labels=["$k =$"], work=work(solve=("k", ["m-3*c*c"])),
  steps=[S("Turunkan terhadap x", r"f'(x) = 3x^2 + k", "b_param", r"$k$ bilangan tetap, jadi turunan $kx$ adalah $k$.", ask=r"Berapa turunan $kx$ terhadap $x$?"),
         S("Masukkan syaratnya", r"3 \cdot #c#^2 + k = #m#", "t_at", r"$f'(#c#)$ harus sama dengan $#m#$.", ask=r"Persamaan apa yang didapat dari $f'(#c#) = #m#$?"),
         S("Selesaikan", l="k =", line=r"k = #m# - #3*c*c# = #m-3*c*c#", a="m-3*c*c", skill="b_eq1", why=r"$3 \cdot #c*c# = #3*c*c#$.", ask=r"Berapa $k$ kalau $#3*c*c# + k = #m#$?")],
  c="1..4", m=[-6, -2, 1, 4, 5, 7, 10, 20], where="m!=3*c*c", first=dict(c=2, m=7))
q(r"Diketahui $f(x) = #a#x^2$ dan $g(x) = kx - x^3$. Tentukan $k$ supaya $(f - g)'(#c#) = 0$.", "2*a*c+3*c*c",
  {"2*a*c-3*c*c": ("b_dist_sub", r"Periksa pembukaan kurungnya: $-(kx - x^3) = -kx + x^3$. Kedua tanda berubah."),
   "a*c+c*c": ("t_notation", r"Itu membuat $f(#c#) - g(#c#) = 0$. Syaratnya tentang turunannya, jadi turunkan dulu."),
   "-2*a*c-3*c*c": ("b_eq1", r"Persamaannya sudah benar sampai $#2*a*c+3*c*c# - k = 0$. Berapa $k$?"),
   "3*c*c-2*a*c": ("c_ops", r"Itu untuk $(f + g)'(#c#) = 0$.")},
  labels=["$k =$"], work=work(solve=("k", ["2*a*c+3*c*c"])),
  steps=[S("Tulis f − g", r"f(x) - g(x) = #a#x^2 - kx + x^3", "b_dist_sub", r"Minus mengenai seluruh $g(x)$: $-(kx - x^3) = -kx + x^3$.", ask=r"Bagaimana $-(kx - x^3)$ setelah kurungnya dibuka?"),
         S("Turunkan terhadap x", r"(f - g)'(x) = #2*a#x - k + 3x^2", "b_param", r"$k$ bilangan tetap, jadi turunan $-kx$ adalah $-k$.", ask=r"Berapa turunan tiap suku terhadap $x$?"),
         S("Masukkan x", r"(f - g)'(#c#) = #2*a*c# - k + #3*c*c# = 0", "t_at", r"$x = #c#$ dimasukkan setelah menurunkan.", ask=r"Berapa $(f - g)'(#c#)$, dinyatakan dalam $k$?"),
         S("Selesaikan", l="k =", a="2*a*c+3*c*c", skill="b_eq1", why=r"Pindahkan $k$ ke ruas kanan: $#2*a*c# + #3*c*c# = k$.", ask=r"Berapa $k$?")],
  a="1..5", c="1..4", first=dict(a=2, c=1))

node("t_prod", "Aturan hasil kali", "Product rule", "t_lin b_polymul", 5.3, topic="deriv_rules")
lesson(r"Turunkan faktor pertama sambil membiarkan faktor kedua, lalu sebaliknya, dan jumlahkan. Kalau dua sisi persegi panjang bertambah panjang, luasnya bertambah di kedua arah.",
       r"(f g)' = f'\,g + f\,g'",
       trap=r"$(fg)'$ bukan $f'g'$. Coba $x \cdot x$: turunannya $2x$, padahal $1 \cdot 1 = 1$.")
q(r"Turunkan $y = (x^2 #+a#)(#b*x+c#)$ dengan aturan hasil kali.", "2*x*(b*x+c)+b*(x**2+a)",
  {"2*b*x": ("", r"Itu $f' \cdot g'$. Uji aturanmu pada $x \cdot x = x^2$: apakah hasilnya $2x$?"),
   "2*x*(b*x+c)": ("", r"Bagian pertama benar. Sekarang giliran faktor kedua yang diturunkan: $f \cdot g'$."),
   "b*(x**2+a)": ("", r"Bagian ini benar, tetapi masih ada bagian lain: $f' \cdot g$."),
   "2*x*(b*x+c)-b*(x**2+a)": ("t_quot", r"Kedua bagian benar, tetapi dijumlahkan. Minus dipakai pada aturan hasil bagi.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "(x**2+a)*(b*x+c)", "y'": "2*x*(b*x+c)+b*(x**2+a)"}),
  steps=[S("Turunkan faktor pertama", l="f' =", a="2*x", skill="t_lin", why=r"$f = x^2 #+a#$.", ask=r"Berapa turunan $x^2 #+a#$?"),
         S("Turunkan faktor kedua", l="g' =", a="b", skill="t_lin", why=r"$g = #b*x+c#$.", ask=r"Berapa turunan $#b*x+c#$?"),
         S("Susun f′g + fg′", r"y' = 2x(#b*x+c#) + (x^2 #+a#) \cdot #b#", why="Setiap bagian punya satu faktor yang diturunkan dan satu yang dibiarkan.", ask=r"Faktor mana yang dibiarkan ketika $f$ diturunkan?"),
         S("Jabarkan", l="y' =", a="expand(2*x*(b*x+c)+b*(x**2+a))", skill="b_poly_add", why=r"$#2*b#x^2$ dan $#b#x^2$ sejenis. Menjabarkan $y$ dulu lalu menurunkannya memberi hasil yang sama.", ask="Berapa hasilnya setelah suku sejenis digabung?")],
  a=[-5, -3, -2, 1, 2, 3, 4], b="2..5", c=[-7, -4, -1, 1, 5, 6], first=dict(a=3, b=2, c=-1))
q(r"Diketahui $f(#c#) = #p#$, $f'(#c#) = #r#$, $g(#c#) = #u#$, dan $g'(#c#) = #v#$. Berapa $(fg)'(#c#)$?", "r*u+p*v",
  {"r*v": ("", r"Itu $f'(#c#) \cdot g'(#c#)$. Uji aturan itu pada $x \cdot x$: apakah hasilnya $2x$?"),
   "p*r+u*v": ("", r"Setiap bagian memasangkan satu fungsi dengan turunan fungsi yang lain, bukan turunannya sendiri."),
   "p*u": ("t_notation", r"Itu $(fg)(#c#)$, hasil kalinya. Yang ditanya turunannya."),
   "r*u-p*v": ("t_quot", r"Kedua bagiannya benar, tetapi pada hasil kali keduanya dijumlahkan.")},
  steps=[S("Tulis aturannya", r"(fg)'(#c#) = f'(#c#)\,g(#c#) + f(#c#)\,g'(#c#)", why="Satu faktor diturunkan, yang lain dibiarkan, bergantian.", ask="Apa bunyi aturan hasil kali?"),
         S("Masukkan nilainya", l="(fg)'(#c#) =", line=r"(fg)'(#c#) = (#r#)(#u#) + (#p#)(#v#) = #r*u+p*v#", a="r*u+p*v", skill="a_order_neg", why=r"$(#r#)(#u#) = #r*u#$ dan $(#p#)(#v#) = #p*v#$.", ask=r"Berapa $f'(#c#)\,g(#c#)$ dan $f(#c#)\,g'(#c#)$?")],
  c="1..4", p=[2, 3, 5], r=[-3, -1, 4], u=[-2, 3, 6], v=[-4, 1, 5], where="p*r+u*v!=r*u+p*v", first=dict(c=2, p=3, r=4, u=-2, v=5))
q(r"Seorang teman menduga $(fg)' = f' \cdot g'$. Uji dugaan itu dengan $f(x) = x^{#m#}$ dan $g(x) = x^{#n#}$.", ["(m+n)*x**(m+n-1)", "m*n*x**(m+n-2)"],
  {"m*n*x**(m+n-2)": ("", r"Untuk $(fg)'$, kalikan dulu $x^{#m#} \cdot x^{#n#}$, baru turunkan."), "m*n*x**(m*n-1)": ("b_exp_prod", r"$x^{#m#} \cdot x^{#n#}$ pangkatnya dijumlahkan, bukan dikalikan."), "m*x**(m-1)+n*x**(n-1)": ("", r"Itu turunan $x^{#m#} + x^{#n#}$, jumlahnya.")},
  labels=["$(fg)' =$", "$f' \\cdot g' =$"],
  work=work(vals={"fg": "x**(m+n)", "(fg)'": "(m+n)*x**(m+n-1)", "f'g'": "m*n*x**(m+n-2)"}),
  steps=[S("Kalikan dulu", r"fg = x^{#m#} \cdot x^{#n#} = x^{#m+n#}", "b_exp_prod", "Pangkat dijumlahkan saat dikalikan.", ask=r"Berapa $x^{#m#} \cdot x^{#n#}$?"),
         S("Turunkan", l="(fg)' =", a="(m+n)*x**(m+n-1)", skill="t_pow", why="Ini turunan yang sebenarnya.", ask=r"Berapa turunan $x^{#m+n#}$?"),
         S("Hitung dugaannya", l=r"f' \cdot g' =", line=r"f' \cdot g' = #m*x**(m-1)# \cdot #n*x**(n-1)# = #m*n*x**(m+n-2)#", a="m*n*x**(m+n-2)", skill="t_pow", why="Pangkatnya pun berbeda, jadi dugaan itu salah. Satu contoh sudah cukup untuk menjatuhkannya.", ask=r"Berapa $f'$ dan $g'$ masing-masing?")],
  m="2..5", n="2..6", where="m!=n", first=dict(m=2, n=3))

node("t_quot", "Aturan hasil bagi", "Quotient rule", "t_prod b_rat_simp b_dist_sub", 5.4, topic="deriv_rules", conf="t_prod")
lesson(r"Turunan pembilang kali penyebut, dikurangi pembilang kali turunan penyebut, lalu semuanya dibagi kuadrat penyebut. Urutannya penting karena ada tanda minus.",
       r"\left(\frac{f}{g}\right)' = \frac{f'\,g - f\,g'}{g^2}",
       trap=r"Menulis $\dfrac{f'}{g'}$. Coba $\dfrac{x^3}{x} = x^2$: turunannya $2x$, bukan $\dfrac{3x^2}{1}$.")
q(r"Turunkan $y = \dfrac{#a*x+b#}{#c*x+d#}$.", "(a*d-b*c)/(c*x+d)**2",
  {"Rational(a,c)": ("", r"Itu $\dfrac{f'}{g'}$. Uji aturanmu pada $\dfrac{x^3}{x}$: apakah hasilnya $2x$?"),
   "(b*c-a*d)/(c*x+d)**2": ("", r"Urutannya terbalik: yang pertama adalah turunan pembilang kali penyebut."),
   "(a*d-b*c)/(c*x+d)": ("", r"Pembilangnya benar. Penyebutnya harus dikuadratkan."),
   "(2*a*c*x+a*d+b*c)/(c*x+d)**2": ("", r"Pada hasil bagi, kedua bagian dikurangkan, bukan dijumlahkan."),
   "(a*d+b*c)/(c*x+d)**2": ("b_dist_sub", r"Periksa tanda di pembilang: $-(#a*x+b#) \cdot #c#$. Minusnya mengenai kedua suku.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "(a*x+b)/(c*x+d)", "y'": "(a*d-b*c)/(c*x+d)**2"}),
  steps=[S("Turunkan atas dan bawah", r"f' = #a#, \quad g' = #c#", "t_lin", r"$f = #a*x+b#$ dan $g = #c*x+d#$.", ask="Berapa turunan pembilang, dan berapa turunan penyebut?"),
         S("Masukkan ke aturan", r"y' = \dfrac{#a#(#c*x+d#) - (#a*x+b#) \cdot #c#}{(#c*x+d#)^2}", why=r"Beri kurung pada $f$, karena minusnya mengenai semua sukunya.", ask=r"Bagaimana $\dfrac{f'g - fg'}{g^2}$ dengan fungsi-fungsi ini?"),
         S("Jabarkan pembilang", l=r"\text{pembilang} =", line=r"\text{pembilang} = (#expand(a*(c*x+d))#) - (#expand(c*(a*x+b))#) = #a*d-b*c#", a="a*d-b*c", skill="b_dist_sub", why=r"Suku $#a*c#x$ habis.", ask=r"Apa yang tersisa setelah kedua kurung dikurangkan?"),
         S("Tulis hasilnya", l="y' =", a="(a*d-b*c)/(c*x+d)**2", why="Penyebutnya dibiarkan dalam bentuk kuadrat.", ask="Bagaimana hasil akhirnya?")],
  a="1..5", b=[-4, -3, -1, 1, 2, 5], c="1..4", d=[-5, -3, 2, 4, 7], where="a*d!=b*c and gcd(gcd(a,abs(b)),gcd(c,abs(d)))==1 and a*c>1", first=dict(a=3, b=1, c=2, d=5))
q(r"Turunkan $y = \dfrac{x^2}{x #+a#}$.", "(x**2+2*a*x)/(x+a)**2",
  {"2*x": ("", r"Itu $\dfrac{f'}{g'}$. Uji aturanmu pada $\dfrac{x^3}{x}$: apakah hasilnya $2x$?"),
   "-(x**2+2*a*x)/(x+a)**2": ("", r"Urutannya terbalik: yang pertama adalah turunan pembilang kali penyebut."),
   "(x**2+2*a*x)/(x+a)": ("", r"Pembilangnya benar. Penyebutnya harus dikuadratkan."),
   "(3*x**2+2*a*x)/(x+a)**2": ("", r"Pada hasil bagi, kedua bagian dikurangkan, bukan dijumlahkan.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "x**2/(x+a)", "y'": "(x**2+2*a*x)/(x+a)**2"}),
  steps=[S("Turunkan atas dan bawah", r"f' = 2x, \quad g' = 1", "t_lin", r"$f = x^2$ dan $g = x #+a#$.", ask="Berapa turunan pembilang, dan berapa turunan penyebut?"),
         S("Masukkan ke aturan", r"y' = \dfrac{2x(x #+a#) - x^2 \cdot 1}{(x #+a#)^2}", why=r"$\dfrac{f'g - fg'}{g^2}$.", ask=r"Bagaimana aturannya dengan fungsi-fungsi ini?"),
         S("Sederhanakan pembilang", l="y' =", a="(x**2+2*a*x)/(x+a)**2", skill="b_like", why=r"$2x^2 #+2*a*x# - x^2 = x^2 #+2*a*x#$. $x #+a#$ bukan faktor pembilang, jadi tidak ada yang dicoret.", ask=r"Berapa $2x(x #+a#) - x^2$?")],
  a=[-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7], first=dict(a=3))
q(r"Diketahui $f(#c#) = #p#$, $f'(#c#) = #r#$, $g(#c#) = #u#$, dan $g'(#c#) = #v#$. Berapa $\left(\dfrac{f}{g}\right)'(#c#)$?", "Rational(r*u-p*v,u*u)",
  {"Rational(r,v)": ("", r"Itu $\dfrac{f'}{g'}$. Uji aturan itu pada $\dfrac{x^3}{x}$: apakah hasilnya $2x$?"),
   "Rational(p*v-r*u,u*u)": ("", r"Urutannya terbalik: mulai dari $f'g$."), "r*u-p*v": ("", r"Pembilangnya benar. Masih harus dibagi $g(#c#)^2$."),
   "Rational(r*u-p*v,u)": ("", r"Pembilangnya benar. Penyebutnya $g(#c#)^2$, bukan $g(#c#)$.")},
  work=work(vals={"f'g-fg'": "r*u-p*v", "g^2": "u**2", "(f/g)'(#c#)": "(r*u-p*v)/u**2"}),
  steps=[S("Tulis aturannya", r"\left(\dfrac{f}{g}\right)' = \dfrac{f'g - fg'}{g^2}", why=r"Turunan pembilang disebut lebih dulu.", ask="Apa bunyi aturan hasil bagi?"),
         S("Pembilang", l="f'g - fg' =", line=r"f'g - fg' = (#r#)(#u#) - (#p#)(#v#) = #r*u-p*v#", a="r*u-p*v", skill="a_order_neg", why=r"$(#r#)(#u#) = #r*u#$ dan $(#p#)(#v#) = #p*v#$.", ask=r"Berapa $f'g$ dan $fg'$ di $x = #c#$?"),
         S("Bagi kuadrat penyebut", l=r"\left(\dfrac{f}{g}\right)'(#c#) =", a="Rational(r*u-p*v,u*u)", skill="a_fr_simp", why=r"$g(#c#)^2 = #u*u#$.", ask=r"Berapa $g(#c#)^2$?")],
  c="1..4", p=[2, 3, 5], r=[-2, 1, 4], u=[2, 3], v=[-3, 1, 5], where="r*u!=p*v", first=dict(c=1, p=5, r=4, u=2, v=1))
flaw(r"Ketuk baris pertama yang salah dalam menurunkan $y = \dfrac{x}{x^2 + #a#}$.",
     [r"y' = \dfrac{1 \cdot (x^2 + #a#) - x \cdot 2x}{(x^2 + #a#)^2}", r"= \dfrac{(x^2 + #a#) - 2x^2}{(x^2 + #a#)^2}", r"= \dfrac{1 - 2x^2}{x^2 + #a#}"], 2, r"= \dfrac{#a# - x^2}{(x^2 + #a#)^2}", tag="b_rat_cancel",
     msg=r"$x^2 + #a#$ hanya muncul di satu suku pembilang, jadi bukan faktor dan tidak bisa dicoret. Gabungkan dulu: $x^2 + #a# - 2x^2 = #a# - x^2$.", a="2..14")

node("t_tangent", "Persamaan garis singgung", "Equation of the tangent line", "t_at c_line_pt", 5.4, topic="deriv_rules")
lesson(r"Garis singgung di $x = a$ melalui titik $(a, f(a))$ dan kemiringannya $f'(a)$. Jadi perlu dua bilangan: tinggi dari $f$, kemiringan dari $f'$.",
       r"y = f(a) + f'(a)\,(x - a)",
       viz=dict(x=(-3, 4), y=(-3, 6), fns=("x**2/2",), sliders=(("a", -2, 3, ".5", 1),), tangent=dict(fn=0, at="a"), pts=(("a", "a**2/2"),)),
       trap=r"Membiarkan $x$ di dalam kemiringannya. Kemiringan garis lurus adalah satu bilangan: masukkan dulu $x = a$ ke $f'$.")
q(r"Tentukan persamaan garis singgung $y = #x**2+b*x+d#$ di $x = #c#$.", "(2*c+b)*(x-c)+c*c+b*c+d",
  {"(2*x+b)*(x-c)+c*c+b*c+d": ("t_at", r"Kemiringannya masih memuat $x$, jadi itu bukan garis lurus. Hitung dulu $f'(#c#)$."),
   "(2*c+b)*x+c*c+b*c+d": ("c_line_pt", r"Kemiringannya benar. Coba masukkan $x = #c#$: apakah garismu melewati titik singgungnya?"),
   "(c*c+b*c+d)*(x-c)+2*c+b": ("t_notation", r"Tertukar: kemiringan adalah $f'(#c#)$, tinggi titiknya $f(#c#)$."),
   "(2*c+b)*(x-c)": ("c_line_pt", r"Kemiringannya benar, tetapi garis ini memotong sumbu-$x$ di $#c#$. Tinggi titik singgungnya $f(#c#)$ belum ditambahkan.")},
  labels=["$y =$"], form="any", work=work(vals={"f(#c#)": "c*c+b*c+d", "f'(x)": "2*x+b", "f'(#c#)": "2*c+b", "y": "(2*c+b)*(x-c)+c*c+b*c+d"}),
  steps=[S("Titik singgung", l="f(#c#) =", a="c*c+b*c+d", skill="c_fn_eval", why=r"Garisnya menyentuh grafik di $(#c#, #c*c+b*c+d#)$.", ask=r"Berapa tinggi grafik di $x = #c#$?"),
         S("Turunan", l="f'(x) =", a="2*x+b", skill="t_lin", why="Rumus kemiringan di setiap titik.", ask=r"Apa rumus $f'(x)$?"),
         S("Kemiringan di titik itu", l="f'(#c#) =", a="2*c+b", skill="t_at", why=r"Kemiringan garis singgung harus satu bilangan.", ask=r"Berapa $f'(x)$ kalau $x = #c#$?"),
         S("Tulis garisnya", r"y = #c*c+b*c+d# #+2*c+b#(x #+-c#)", "c_line_pt", r"Garis lewat $(#c#, #c*c+b*c+d#)$ dengan kemiringan $#2*c+b#$.", ask=r"Garis lewat satu titik dengan kemiringan yang diketahui: bagaimana rumusnya?"),
         S("Rapikan", l="y =", a="(2*c+b)*x-c*c+d", skill="b_like", why="Jabarkan kurungnya dan gabungkan bilangannya.", ask=r"Bagaimana bentuk $y = mx + c$-nya?")],
  b=[-5, -4, -3, -1, 2, 3], c=[-2, -1, 1, 2, 3], d=[-3, 1, 2, 4], where="abs(2*c+b)>1 and c*c+b*c+d not in (0,2*c+b)", first=dict(b=3, c=1, d=2))
q(r"Tentukan persamaan garis singgung $y = \dfrac{#k*c*c#}{x}$ di $x = #c#$.", "2*k*c-k*x",
  {"k*x": ("t_powfr", r"Periksa tanda turunannya. Grafik $\dfrac{#k*c*c#}{x}$ di $x = #c#$ sedang naik atau turun?"),
   "k*c-k*x": ("c_line_pt", r"Kemiringannya benar. Coba masukkan $x = #c#$: apakah garismu melewati titik singgungnya?"),
   "k*c-k*c*c/x**2*(x-c)": ("t_at", r"Kemiringannya masih memuat $x$. Masukkan dulu $x = #c#$ ke turunannya.")},
  labels=["$y =$"], form="any", work=work(vals={"f(#c#)": "k*c", "f'(x)": "-k*c*c/x**2", "f'(#c#)": "-k", "y": "2*k*c-k*x"}),
  steps=[S("Titik singgung", l="f(#c#) =", a="k*c", skill="c_fn_eval", why=r"$\frac{#k*c*c#}{#c#} = #k*c#$.", ask=r"Berapa tinggi grafik di $x = #c#$?"),
         S("Turunan", l="f'(x) =", a="-k*c*c/x**2", skill="t_powfr", why=r"$#k*c*c#x^{-1}$ menjadi $-#k*c*c#x^{-2}$.", ask=r"Apa turunan $#k*c*c#x^{-1}$?"),
         S("Kemiringan", l="f'(#c#) =", a="-k", skill="t_at", why=r"$-\frac{#k*c*c#}{#c*c#} = #-k#$.", ask=r"Berapa $f'(#c#)$?"),
         S("Tulis garisnya", l="y =", a="2*k*c-k*x", line=r"y = #k*c# #-k*x# + #k*c# = #2*k*c-k*x#", skill="c_line_pt", why=r"Garis lewat $(#c#, #k*c#)$ dengan kemiringan $#-k#$: $y = #k*c# + (#-k#)(x - #c#)$.", ask=r"Garis lewat $(#c#, #k*c#)$ dengan kemiringan $#-k#$: apa persamaannya?")],
  k="2..5", c="1..4", first=dict(k=3, c=2))
graph(r"Hitung kemiringan garis singgung $y = #s:e[1]#$ di titik $P$, lalu putar garisnya sampai kemiringannya tepat.",
      dict(x=(-5, 5), y=(-5, 5), fns=("e[0]*(x**3/3-x)+b",), pts=(("c", "e[0]*(c**3/3-c)+b", "P"),)), dict(t="slope", at="c", ok="e[0]*(c*c-1)", tol=.2),
      msg=r"Turunannya $#e[0]*(x**2-1)#$. Di $x = #c#$ nilainya $#e[0]*(c*c-1)#$.", e=[(1, r"\frac{1}{3}x^3 - x"), (-1, r"x - \frac{1}{3}x^3")], b=[0], c=[-2, -1, 0, 1, 2])

node("t_slopeat", "Mencari titik dengan kemiringan tertentu", "Points with a given slope", "t_at b_q_fac", 5.45, topic="deriv_rules")
lesson(r"Sekarang kemiringannya diketahui dan titiknya dicari. Samakan $f'(x)$ dengan kemiringan itu, lalu selesaikan untuk $x$. Garis singgung mendatar berarti $f'(x) = 0$.",
       r"f'(x) = m \;\Rightarrow\; x = \ldots",
       trap=r"Menyelesaikan $f(x) = 0$. Itu mencari tempat grafik memotong sumbu-$x$, bukan tempat garis singgungnya mendatar.")
q(r"Di mana garis singgung $y = #x**3-Rational(3*(p+r),2)*x**2+3*p*r*x#$ mendatar?", ["p", "r"],
  {"0": ("t_notation", r"Di $x = 0$ memang $y = 0$, tetapi yang dicari tempat turunannya $0$."), "-p": ("b_q_fac", r"Periksa tandanya. Kalau faktornya $(x #+-p#)$, berapa $x$ supaya faktor itu $0$?")},
  labels=["$x =$", "$x =$"], un=True, work=work(solve=("x", ["p", "r"])),
  steps=[S("Turunkan", l="y' =", a="3*x**2-3*(p+r)*x+3*p*r", skill="t_lin", why="Kemiringan di setiap titik.", ask=r"Berapa $y'$?"),
         S("Samakan dengan 0", r"#3*x**2-3*(p+r)*x+3*p*r# = 0", "c_hv", "Garis mendatar kemiringannya $0$.", ask="Berapa kemiringan garis mendatar?"),
         S("Bagi 3 lalu faktorkan", r"(x #+-p#)(x #+-r#) = 0", "b_q_fac", r"Dua bilangan yang hasil kalinya $#p*r#$ dan jumlahnya $#-p-r#$.", ask=r"Dua bilangan mana yang hasil kalinya $#p*r#$ dan jumlahnya $#-p-r#$?"),
         S("Baca x-nya", r"x = #p# \;\text{atau}\; x = #r#", "b_zero", "Salah satu faktornya harus $0$.", ask=r"Nilai $x$ mana yang membuat salah satu faktor $0$?")],
  p=[-4, -3, -2, -1, 1, 2], r="1..6", where="p<r and (p+r)%2==0 and p+r!=0", first=dict(p=1, r=3))
q(r"Titik mana pada $y = #x**2+b*x#$ yang garis singgungnya sejajar dengan garis $y = #m#x + #d#$?", ["Rational(m-b,2)", "Rational(m-b,2)**2+b*Rational(m-b,2)"],
  {"Rational(-b,2)": ("c_par", r"Di sana garis singgungnya mendatar. Garis sejajar punya kemiringan sama, yaitu $#m#$."),
   "Rational(m,2)": ("t_lin", r"Turunannya $#2*x+b#$, bukan $2x$ saja."), "m-b": ("b_eq2", r"Persamaannya $#2*x+b# = #m#$. Masih harus dibagi $2$.")},
  labels=["$x =$", "$y =$"], work=work(solve=("x", ["Rational(m-b,2)"])),
  steps=[S("Kemiringan yang diminta", r"m = #m#", "c_par", r"Garis sejajar punya kemiringan sama. $+ #d#$ tidak berpengaruh.", ask=r"Berapa kemiringan garis $y = #m#x + #d#$?"),
         S("Turunkan", l="y' =", a="2*x+b", skill="t_lin", why="Kemiringan kurva di setiap titik.", ask=r"Berapa $y'$?"),
         S("Samakan", r"#2*x+b# = #m# \;\Rightarrow\; x = #Rational(m-b,2)#", "b_eq2", r"Kurangi $#b#$ dari kedua ruas, lalu bagi $2$.", ask=r"Nilai $x$ mana yang membuat $#2*x+b# = #m#$?"),
         S("Cari tingginya", l="y =", a="Rational(m-b,2)**2+b*Rational(m-b,2)", skill="c_fn_eval", why=r"Masukkan $x$ itu ke rumus $y$, bukan ke $y'$.", ask=r"Ke rumus mana $x$ dimasukkan untuk mendapat tinggi titiknya?")],
  b=[-6, -4, -2, 2, 4], m=[-2, 2, 4, 6, 8], d="1..3", where="m!=b and m+b!=0", first=dict(b=-4, m=2, d=1))

node("t_smooth", "Menyambung dua rumus supaya punya turunan", "Making a piecewise function differentiable", "t_at t_diffable b_sys", 5.75, topic="deriv_rules")
lesson(r"Supaya sambungan dua rumus di $x = c$ mulus, dua syarat harus dipenuhi: tingginya sama, supaya tidak putus, dan kemiringannya sama, supaya tidak patah.",
       r"\text{tinggi kiri} = \text{tinggi kanan}, \qquad \text{kemiringan kiri} = \text{kemiringan kanan}",
       viz=dict(x=(-2, 4), y=(-3, 8), fns=(dict(e="x**2", hi="1"), dict(e="m*(x-1)+1", lo="1")), sliders=(("m", -1, 4, ".5", 0),), pts=(("1", "1"),)),
       trap=r"Hanya menyamakan kemiringannya. Kalau tingginya berbeda, grafiknya putus dan turunannya tidak ada.")
q(r"Diketahui $f(x) = \begin{cases} #a*x**2# & x \leq #c# \\ mx + b & x > #c# \end{cases}$. Tentukan $m$ dan $b$ supaya $f$ punya turunan di $x = #c#$.", ["2*a*c", "-a*c*c"],
  {"a*c": ("t_pow", r"Itu membuat tingginya cocok kalau $b = 0$. Kemiringan dari kiri adalah turunan $#a*x**2#$ di $x = #c#$."), "a*c*c": ("t_notation", r"Itu tinggi grafik di $x = #c#$. $m$ adalah kemiringan.")},
  labels=["$m =$", "$b =$"],
  work=work(vals={"m": "2*a*c", "b": "-a*c*c"}),
  steps=[S("Samakan kemiringan", l="m =", a="2*a*c", skill="t_at", why=r"Kemiringan dari kiri: turunan $#a*x**2#$ adalah $#2*a*x#$, lalu $x = #c#$. Kemiringan garis di kanan adalah $m$.", ask=r"Berapa kemiringan $#a*x**2#$ di $x = #c#$?"),
         S("Samakan tinggi", r"#a# \cdot #c#^2 = #2*a*c# \cdot #c# + b", "l_cont", r"Kalau tingginya berbeda, grafiknya putus di $x = #c#$.", ask=r"Berapa tinggi kedua rumus di $x = #c#$?"),
         S("Selesaikan b", l="b =", line=r"b = #a*c*c# - #2*a*c*c# = #-a*c*c#", a="-a*c*c", skill="b_eq1", why=r"Garis $y = #2*a*c#x #+-a*c*c#$ adalah garis singgung $y = #a*x**2#$ di $x = #c#$.", ask=r"Berapa $b$ kalau $#a*c*c# = #2*a*c*c# + b$?")],
  a="1..4", c="1..4", first=dict(a=1, c=3))
mc(r"$f(x) = \begin{cases} x^2 & x \leq #c# \\ #2*c#x + #d# & x > #c# \end{cases}$. Kemiringan kedua rumus di $x = #c#$ sama, yaitu $#2*c#$. Apakah $f$ punya turunan di sana?", r"Tidak, karena $f$ tidak kontinu di $x = #c#$",
   [(r"Ya, karena kemiringan kiri dan kanan sama", "", r"Hitung tinggi kedua rumus di $x = #c#$: $#c*c#$ dan $#2*c*c+d#$. Apakah grafiknya tersambung?"),
    (r"Ya, turunannya $#2*c#$", "", r"Hitung tinggi kedua rumus di $x = #c#$: $#c*c#$ dan $#2*c*c+d#$. Apakah grafiknya tersambung?"),
    (r"Tidak, karena grafiknya patah di $x = #c#$", "t_diffable", r"Benar bahwa turunannya tidak ada, tetapi kemiringannya sama. Coba bandingkan tingginya.")],
   msg=r"Dari kiri tingginya $#c*c#$, dari kanan $#2*c*c+d#$. Grafiknya putus, jadi turunannya tidak ada walaupun kemiringannya sama.", c="1..4", d="1..5")

node("t_deflim", "Mengenali limit sebagai turunan", "Recognising a limit as a derivative", "t_def t_at", 5.45, topic="deriv_rules")
lesson(r"Limit berbentuk $\frac{f(a+h) - f(a)}{h}$ adalah $f'(a)$. Cocokkan bentuknya: apa $f$-nya dan berapa $a$-nya? Setelah itu cukup pakai aturan turunan.",
       r"\lim_{h \to 0} \frac{f(a+h) - f(a)}{h} = f'(a) = \lim_{x \to a} \frac{f(x) - f(a)}{x - a}",
       ex=2, trap=r"Mengira hasilnya $0$ karena pembilangnya menuju $0$. Penyebutnya juga menuju $0$.")
mc(r"$\displaystyle\lim_{h \to 0} \dfrac{(#c# + h)^{#n#} - #c**n#}{h}$ adalah turunan dari fungsi apa, di titik mana?", r"$f(x) = x^{#n#}$ di $x = #c#$",
   [(r"$f(x) = x^{#n#}$ di $x = 0$", "", r"Yang menuju $0$ adalah $h$. Bilangan yang ditambah $h$ adalah titiknya."),
    (r"$f(x) = #n#x^{#n-1#}$ di $x = #c#$", "", r"Itu sudah turunannya. Yang ditanya fungsi sebelum diturunkan: apa yang dipangkatkan $#n#$?"),
    (r"$f(x) = (x + #c#)^{#n#}$ di $x = #c#$", "c_fn_xh", r"Kalau begitu, $f(#c# + h) = (#2*c# + h)^{#n#}$. Cocokkah dengan limitnya?")],
   msg=r"$f(#c# + h) = (#c# + h)^{#n#}$ dan $f(#c#) = #c#^{#n#} = #c**n#$ cocok dengan $f(x) = x^{#n#}$ di $x = #c#$.", c=[2, 3, 4], n=[3, 4, 5], where="c**n<700")
q(r"Berapa $\displaystyle\lim_{h \to 0} \dfrac{(#c# + h)^{#n#} - #c**n#}{h}$? Baca sebagai turunan, tanpa menjabarkan.", "n*c**(n-1)",
  {"0": ("", r"Pembilangnya memang menuju $0$, tetapi penyebutnya juga. Bentuk apa ini?"), "c**n": ("t_notation", r"Itu $f(#c#)$. Limit ini adalah $f'(#c#)$."), "c**(n-1)": ("t_pow", r"Fungsi dan titiknya sudah benar. Pangkat $#n#$ seharusnya turun ke depan.")},
  work=work(vals={"f(x)": "x**n", "f'(x)": "n*x**(n-1)", "f'(#c#)": "n*c**(n-1)"}),
  steps=[S("Cocokkan bentuknya", r"f(x) = x^{#n#}, \quad a = #c#", why=r"$f(#c# + h) = (#c# + h)^{#n#}$ dan $f(#c#) = #c**n#$.", ask=r"Fungsi apa yang nilainya $(#c# + h)^{#n#}$ di $x = #c# + h$?"),
         S("Turunkan", l="f'(x) =", a="n*x**(n-1)", skill="t_pow", why="Limitnya adalah $f'(#c#)$, jadi aturan pangkat bisa dipakai.", ask=r"Berapa turunan $x^{#n#}$?"),
         S("Masukkan titiknya", l="f'(#c#) =", a="n*c**(n-1)", skill="t_at", why=r"$#n# \cdot #c#^{#n-1#} = #n*c**(n-1)#$.", ask=r"Berapa $f'(#c#)$?")],
  c=[2, 3, 4, 5], n=[3, 4, 5, 6], where="c**(n-1)<130", first=dict(c=2, n=5))
q(r"Berapa $\displaystyle\lim_{x \to #c*c#} \dfrac{\sqrt{x} - #c#}{x - #c*c#}$? Baca sebagai turunan $\sqrt{x}$.", "Rational(1,2*c)",
  {"0": ("", r"Pembilangnya memang menuju $0$, tetapi penyebutnya juga. Bentuk apa ini?"), "c": ("t_notation", r"Itu $f(#c*c#) = \sqrt{#c*c#}$. Limit ini adalah $f'(#c*c#)$."), "Rational(1,2*c*c)": ("a_sqrt", r"Turunannya $\frac{1}{2\sqrt{x}}$. Berapa $\sqrt{#c*c#}$?")},
  work=work(vals={"f(x)": "sqrt(x)", "f'(x)": "1/(2*sqrt(x))", "f'(#c*c#)": "1/(2*c)"}),
  steps=[S("Cocokkan bentuknya", r"f(x) = \sqrt{x}, \quad a = #c*c#, \quad f(a) = #c#", why=r"Bentuknya $\frac{f(x) - f(a)}{x - a}$ dengan $x \to a$.", ask=r"Apa $f$ dan apa $a$ di limit ini?"),
         S("Turunkan", l="f'(x) =", a="1/(2*sqrt(x))", skill="t_powfr", why=r"$\sqrt{x} = x^{1/2}$.", ask=r"Berapa turunan $\sqrt{x}$?"),
         S("Masukkan titiknya", l="f'(#c*c#) =", a="Rational(1,2*c)", skill="t_at", why=r"$\sqrt{#c*c#} = #c#$.", ask=r"Berapa $f'(#c*c#)$?")],
  c="2..12", first=dict(c=3))

# ====================================================================
# Turunan fungsi trigonometri (deriv_trig)
# ====================================================================
node("t_sincos", "Turunan sin dan cos", "Derivatives of sine and cosine", "t_at d_trig_fn d_special_r d_g_sin", 5.4, topic="deriv_trig")
lesson(r"Baca kemiringan grafik $\sin x$: di $0$ kemiringannya $1$, di puncak $0$, di $\pi$ kemiringannya $-1$. Itu persis nilai $\cos x$. Untuk $\cos x$ polanya sama, dengan tanda minus. Rumus ini berlaku untuk $x$ dalam radian.",
       r"\frac{d}{dx}\sin x = \cos x \qquad \frac{d}{dx}\cos x = -\sin x",
       viz=dict(x=("-pi", "2*pi"), y=(-2, 2), pi=True, fns=("sin(x)", dict(e="cos(x)", dash=1, c=2)), sliders=(("a", -3, 6, ".1", 0),), tangent=dict(fn=0, at="a"), pts=(("a", "cos(a)"),)),
       trap=r"$\sin$ sendirian bukan bilangan, jadi $\sin x$ bukan $\sin$ dikali $x$, dan turunannya bukan $\sin$. Masukannya selalu ikut.")
q(r"Turunkan $y = #a*sin(x)+b*cos(x)#$.", "a*cos(x)-b*sin(x)",
  {"a*cos(x)+b*sin(x)": ("", r"Turunan $\sin x$ sudah benar. Grafik $\cos x$ turun tepat setelah $x = 0$: jadi apa tanda turunannya?"),
   "-a*cos(x)-b*sin(x)": ("", r"Turunan $\cos x$ sudah benar. Grafik $\sin x$ naik di $x = 0$: jadi apa tanda turunannya di sana?"),
   "-a*cos(x)+b*sin(x)": ("", r"Tanda minusnya tertukar. Yang turunannya memakai minus adalah $\cos x$: grafiknya turun tepat setelah $x = 0$.")},
  labels=["$y' =$"], work=work(vals={"y": "a*sin(x)+b*cos(x)", "y'": "a*cos(x)-b*sin(x)"}),
  steps=[S("Suku sin", l=r"\dfrac{d}{dx}(#a*sin(x)#) =", a="a*cos(x)", why=r"Turunan $\sin x$ adalah $\cos x$, pengalinya dibiarkan.", ask=r"Berapa turunan $\sin x$?"),
         S("Suku cos", l=r"\dfrac{d}{dx}(#b*cos(x)#) =", a="-b*sin(x)", why=r"Turunan $\cos x$ adalah $-\sin x$, lalu kalikan dengan $#b#$.", ask=r"Berapa turunan $\cos x$, termasuk tandanya?"),
         S("Gabungkan", l="y' =", a="a*cos(x)-b*sin(x)", skill="t_lin", why="Turunan jumlah adalah jumlah turunannya.", ask="Apa hasilnya kalau kedua suku dijumlahkan?")],
  a="2..7", b=[-6, -4, -3, 2, 3, 5], where="a!=abs(b)", first=dict(a=4, b=3))
mc(r"Turunan dari $y = #a#\sin x$ adalah", r"$y' = #a#\cos x$",
   [(r"$y' = #a#\sin$", "d_trig_fn", r"$\sin$ tanpa masukan tidak punya nilai, seperti $\sqrt{\phantom{x}}$ tanpa isi. $\sin x$ bukan $\sin$ dikali $x$, jadi $x$ tidak bisa dicoret."),
    (r"$y' = -#a#\cos x$", "", r"Grafik $#a#\sin x$ naik di $x = 0$. Tanda turunannya di sana?"),
    (r"$y' = 0$, karena $\sin$ bukan variabel", "d_trig_fn", r"$\sin x$ berubah ketika $x$ berubah: di $0$ nilainya $0$, di $\frac{\pi}{2}$ nilainya $1$. Jadi lajunya tidak selalu $0$.")],
   msg=r"$\sin$ adalah fungsi yang menerima masukan $x$. Yang diturunkan adalah seluruh $\sin x$, dan hasilnya $\cos x$.", a="2..15")
_ang = [("pi/6", r"\dfrac{\pi}{6}"), ("pi/4", r"\dfrac{\pi}{4}"), ("pi/3", r"\dfrac{\pi}{3}"), ("2*pi/3", r"\dfrac{2\pi}{3}"), ("5*pi/6", r"\dfrac{5\pi}{6}"), ("pi/2", r"\dfrac{\pi}{2}"), ("pi", r"\pi")]
_ang = [(sp.sympify(a), t) for a, t in _ang]
q(r"Diketahui $f(x) = #a#\sin x$. Berapa $f'\left(#s:u[1]#\right)$?", "a*cos(u[0])",
  {"a*sin(u[0])": ("t_at", r"Itu $f\left(#s:u[1]#\right)$, tingginya. Turunkan dulu, baru masukkan sudutnya."),
   "-a*sin(u[0])": ("", r"Itu nilai turunan $#a#\cos x$. Fungsi di soal memuat $\sin x$."),
   "-a*cos(u[0])": ("", r"Ukurannya benar. Apakah turunan $\sin x$ memakai tanda minus?")},
  form="any", work=work(vals={"f(x)": "a*sin(x)", "f'(x)": "a*cos(x)"}),
  steps=[S("Turunkan dulu", l="f'(x) =", a="a*cos(x)", why=r"Selama $x$ belum diganti, kita masih punya fungsi untuk diturunkan.", ask=r"Berapa turunan $#a#\sin x$?"),
         S("Baru masukkan sudutnya", l=r"f'\left(#s:u[1]#\right) =", line=r"f'\left(#s:u[1]#\right) = #a#\cos #s:u[1]# = #a*cos(u[0])#", a="a*cos(u[0])", skill="d_special_r", why=r"$\cos #s:u[1]# = #cos(u[0])#$.", ask=r"Berapa $\cos #s:u[1]#$?")],
  a=[2, 4, 6, 8, 10], u=_ang, first=dict(a=6, u=_ang[2]))
_sc = [(r"\sin x", math.sin), (r"\cos x", math.cos), (r"-\sin x", lambda x: -math.sin(x)), (r"-\cos x", lambda x: -math.cos(x))]
_scp = lambda k: lambda p: plot([_sc[(p["j"] + k) % 4][1]], xr=(-math.pi, 2 * math.pi), yr=(-2, 2), pi=True, w=200)
mc(r"Ini grafik $f$. Mana grafik $f'$?", _scp(1), [(_scp(3), "", r"Di $x = 0$: $f$ sedang naik, turun, atau mendatar? Cocokkan dengan tinggi grafik pilihanmu di $x = 0$ dan di $x = \frac{\pi}{2}$."), (_scp(2), "t_graph", r"Itu $-f$. Di tempat $f$ mencapai puncak, garis singgungnya mendatar, jadi $f'$ harus $0$ di sana."), (_scp(0), "t_graph", r"Itu $f$ sendiri. Di tempat $f$ mencapai puncak, garis singgungnya mendatar, jadi $f'$ harus $0$ di sana.")],
   fig=lambda p: plot([_sc[p["j"]][1]], xr=(-math.pi, 2 * math.pi), yr=(-2, 2), pi=True), msg=r"$f'$ bernilai $0$ di puncak dan lembah $f$, dan positif di tempat $f$ naik.", j=[1, 0, 2, 3])
q(r"Berapa $\displaystyle\lim_{h \to 0} \dfrac{\sin\left(#s:u[1]# + h\right) - \sin #s:u[1]#}{h}$?", "cos(u[0])",
  {"0": ("t_deflim", r"Pembilangnya menuju $0$, tetapi penyebutnya juga. Limit ini berbentuk turunan: dari fungsi apa, di titik mana?"),
   "1": ("t_deflim", r"$\dfrac{\sin h}{h} \to 1$, tetapi pembilang ini bukan $\sin h$. Limit ini berbentuk turunan: dari fungsi apa, di titik mana?"),
   "sin(u[0])": ("t_deflim", r"Itu $f(a)$. Limit ini adalah $f'(a)$.")},
  form="any",
  work=work(vals={"f(x)": "sin(x)", "f'(x)": "cos(x)", "f'(#u[0]#)": "cos(u[0])"}),
  steps=[S("Cocokkan bentuknya", r"\lim_{h \to 0} \dfrac{f(a+h) - f(a)}{h} \text{ dengan } f(x) = \sin x,\ a = #s:u[1]#", "t_deflim", "Ini definisi turunan, jadi tidak perlu dihitung dari awal.", ask=r"Limit ini adalah turunan fungsi apa?"),
         S("Turunkan", l="f'(x) =", a="cos(x)", why=r"Turunan $\sin x$.", ask=r"Berapa turunan $\sin x$?"),
         S("Masukkan sudutnya", l=r"f'(a) =", a="cos(u[0])", skill="d_special_r", why=r"$a = #s:u[1]#$.", ask=r"Berapa $\cos #s:u[1]#$?")],
  u=[u for u in _ang if u[0] != sp.pi / 2], first=dict(u=_ang[2]))

node("t_trig4", "Turunan tan, sec, cot, dan csc", "Derivatives of tan, sec, cot and csc", "t_sincos t_quot d_pyid2 d_tan_val", 5.55, topic="deriv_trig")
lesson(r"Keempatnya pecahan dari $\sin$ dan $\cos$, jadi turunannya keluar dari aturan hasil bagi. Yang namanya berawalan “co” (cot, csc) turunannya memakai tanda minus, sama seperti $\cos$.",
       r"\begin{aligned} (\tan x)' &= \sec^2 x & (\sec x)' &= \sec x \tan x \\ (\cot x)' &= -\csc^2 x & (\csc x)' &= -\csc x \cot x \end{aligned}",
       trap=r"Tertukar antara $\sec^2 x$ dan $\sec x \tan x$. $\sec^2 x$ adalah turunan $\tan x$, bukan turunan $\sec x$.")
q(r"Turunkan $y = #a#\tan x #+b#\cot x$.", "a*sec(x)**2-b*csc(x)**2",
  {"a*sec(x)**2+b*csc(x)**2": ("", r"Suku pertama benar. $\cot x$ turun di setiap selangnya, jadi apa tanda turunannya?"),
   "a*sec(x)*tan(x)-b*csc(x)*cot(x)": ("", r"$\sec x \tan x$ adalah turunan $\sec x$. Kalau lupa, turunkan $\dfrac{\sin x}{\cos x}$ dengan aturan hasil bagi."),
   "a*sec(x)-b*csc(x)": ("", r"Fungsinya benar, kuadratnya hilang. Coba turunkan $\dfrac{\sin x}{\cos x}$: penyebutnya $\cos^2 x$.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "a*tan(x)+b*cot(x)", "y'": "a*sec(x)**2-b*csc(x)**2"}),
  steps=[S("Turunan tan", l=r"(\tan x)' =", a="sec(x)**2", why=r"$\left(\dfrac{\sin x}{\cos x}\right)' = \dfrac{\cos^2 x + \sin^2 x}{\cos^2 x} = \dfrac{1}{\cos^2 x}$.", ask=r"Berapa turunan $\tan x$?"),
         S("Turunan cot", l=r"(\cot x)' =", a="-csc(x)**2", why=r"$\left(\dfrac{\cos x}{\sin x}\right)' = \dfrac{-\sin^2 x - \cos^2 x}{\sin^2 x} = -\dfrac{1}{\sin^2 x}$.", ask=r"Berapa turunan $\cot x$?"),
         S("Gabungkan", l="y' =", a="a*sec(x)**2-b*csc(x)**2", skill="t_lin", why="Pengali konstanta dibiarkan di depan.", ask="Apa hasilnya setelah dikalikan konstantanya?")],
  a="2..6", b=[-5, -3, -2, 2, 3, 4, 5], where="a!=abs(b)", first=dict(a=3, b=2))
match(r"Pasangkan tiap fungsi dengan turunannya.", [(r"$#a#\tan x$", r"$#a#\sec^2 x$"), (r"$#a#\sec x$", r"$#a#\sec x \tan x$"), (r"$#a#\cot x$", r"$-#a#\csc^2 x$"), (r"$#a#\csc x$", r"$-#a#\csc x \cot x$")], [r"$#a#\csc^2 x$"],
      msg=r"Yang berawalan “co” memakai tanda minus. Yang kuadrat adalah turunan $\tan$ dan $\cot$.", a="2..13")
order(r"Susun penurunan $(\tan x)'$ dengan aturan hasil bagi. Satu baris tidak dipakai.",
      [r"$\left(\dfrac{\sin x}{\cos x}\right)'$", r"$\dfrac{\cos x \cdot \cos x - \sin x \cdot (-\sin x)}{\cos^2 x}$", r"$\dfrac{\cos^2 x + \sin^2 x}{\cos^2 x}$", r"$\dfrac{1}{\cos^2 x} = \sec^2 x$"], [r"$\dfrac{\cos^2 x - \sin^2 x}{\cos^2 x}$"],
      msg=r"Turunan $\cos x$ adalah $-\sin x$, jadi minusnya menjadi plus dan $\cos^2 x + \sin^2 x = 1$ bisa dipakai.")
_tv = [(r"\tan x", r"\sec^2 x", r"\dfrac{\pi}{4}", 2, 1, ""), (r"\tan x", r"\sec^2 x", r"\dfrac{\pi}{3}", 4, sp.sqrt(3), ""), (r"\sec x", r"\sec x \tan x", r"\dfrac{\pi}{3}", 2 * sp.sqrt(3), 2, ""), (r"\sec x", r"\sec x \tan x", r"\dfrac{\pi}{4}", sp.sqrt(2), sp.sqrt(2), ""), (r"\cot x", r"-\csc^2 x", r"\dfrac{\pi}{4}", -2, 1, ""), (r"\cot x", r"-\csc^2 x", r"\dfrac{\pi}{6}", -4, sp.sqrt(3), ""), (r"\csc x", r"-\csc x \cot x", r"\dfrac{\pi}{6}", -2 * sp.sqrt(3), 2, "")]
_tv = [(a, b, c, sp.sympify(d), sp.sympify(e)) for a, b, c, d, e, _ in _tv]
q(r"Berapa kemiringan grafik $y = #a##s:u[0]#$ di $x = #s:u[2]#$?", "a*u[3]",
  {"a*u[4]": ("t_at", r"Itu tinggi grafiknya, $y$ di $x = #s:u[2]#$. Kemiringan datang dari turunannya."), "-a*u[3]": ("", r"Ukurannya benar. Periksa tanda turunan $#s:u[0]#$.")},
  form="any",
  steps=[S("Turunkan dulu", r"y' = #a# \cdot \left(#s:u[1]#\right)", why=r"Kemiringan adalah nilai turunannya, jadi turunkan sebelum memasukkan sudutnya.", ask=r"Berapa turunan $#s:u[0]#$?"),
         S("Masukkan sudutnya", r"#s:u[1]# = #u[3]# \;\text{ di }\; x = #s:u[2]#", "d_tan_val", r"$\sec$, $\csc$, $\cot$ dihitung dari nilai $\sin$ dan $\cos$ sudut itu.", ask=r"Berapa nilai $#s:u[1]#$ di sudut itu?"),
         S("Kalikan", l="y' =", a="a*u[3]", skill="a_mulfact", why=r"Pengali $#a#$ dibiarkan sejak awal.", ask=r"Berapa hasilnya setelah dikali $#a#$?")],
  a="2..5", u=_tv, where="u[3]!=u[4]", first=dict(a=3, u=_tv[0]))

node("t_trigmix", "Hasil kali dan hasil bagi dengan trigonometri", "Products and quotients with trig functions", "t_sincos t_quot t_prod d_pyid", 5.6, topic="deriv_trig")
lesson(r"Tandai dulu kedua faktornya. $\sin x$ dan $\cos x$ masing-masing satu fungsi utuh, seperti $x^2$. Setelah itu aturan hasil kali atau hasil bagi dipakai seperti biasa.",
       r"(x^n \sin x)' = n x^{n-1}\sin x + x^n \cos x",
       trap=r"$\sin x$ bukan hasil kali, jadi $x^2 \sin x$ hanya punya dua faktor: $x^2$ dan $\sin x$.")
q(r"Turunkan $y = x^{#n#}#s:g[0]#$.", "n*x**(n-1)*g[1]+x**n*g[2]",
  {"n*x**(n-1)*g[2]": ("t_prod", r"Kedua faktor diturunkan sekaligus. Uji cara itu pada $x \cdot x$: apakah hasilnya $2x$?"),
   "n*x**(n-1)*g[1]-x**n*g[2]": ("t_sincos", r"Kedua bagiannya sudah ada. Periksa tanda turunan $#s:g[0]#$."),
   "n*x**(n-1)*g[1]": ("t_prod", r"Bagian pertama benar. Sekarang giliran $#s:g[0]#$ yang diturunkan, sementara $x^{#n#}$ dibiarkan.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "x**n*g[1]", "y'": "n*x**(n-1)*g[1]+x**n*g[2]"}),
  steps=[S("Turunkan faktor pertama", l="f' =", a="n*x**(n-1)", skill="t_pow", why=r"$f = x^{#n#}$.", ask=r"Berapa turunan $x^{#n#}$?"),
         S("Turunkan faktor kedua", l="g' =", a="g[2]", skill="t_sincos", why=r"$g = #s:g[0]#$.", ask=r"Berapa turunan $#s:g[0]#$?"),
         S("Susun f′g + fg′", l="y' =", a="n*x**(n-1)*g[1]+x**n*g[2]", skill="t_prod", why="Setiap bagian punya satu faktor yang diturunkan dan satu yang dibiarkan.", ask="Bagaimana kedua turunan itu digabung?")],
  n="2..8", g=[(r"\sin x", sp.sin(SYM["x"]), sp.cos(SYM["x"])), (r"\cos x", sp.cos(SYM["x"]), -sp.sin(SYM["x"]))], first=dict(n=2, g=(r"\sin x", sp.sin(SYM["x"]), sp.cos(SYM["x"]))))
q(r"Turunkan $y = \dfrac{#s:g[0]#}{x^{#n#}}$, lalu sederhanakan.", "(x*g[2]-n*g[1])/x**(n+1)",
  {"g[2]/(n*x**(n-1))": ("t_quot", r"Itu $\dfrac{f'}{g'}$. Uji cara itu pada $\dfrac{x^3}{x}$: apakah hasilnya $2x$?"),
   "(n*g[1]-x*g[2])/x**(n+1)": ("t_quot", r"Urutannya terbalik: turunan pembilang disebut lebih dulu."),
   "(x*g[2]+n*g[1])/x**(n+1)": ("t_quot", r"Pada hasil bagi, kedua bagian di pembilang dikurangkan.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "g[1]/x**n", "y'": "(x*g[2]-n*g[1])/x**(n+1)"}),
  steps=[S("Turunkan atas dan bawah", r"f' = #g[2]#, \quad g' = #n*x**(n-1)#", "t_sincos", r"$f = #s:g[0]#$ dan $g = x^{#n#}$.", ask="Berapa turunan pembilang, dan berapa turunan penyebut?"),
         S("Masukkan ke aturan", l="y' =", line=r"y' = \dfrac{(#g[2]#) \cdot x^{#n#} - #s:g[0]# \cdot #n*x**(n-1)#}{x^{#2*n#}}", a="(g[2]*x**n-g[1]*n*x**(n-1))/x**(2*n)", skill="t_quot", why=r"$(x^{#n#})^2 = x^{#2*n#}$.", ask=r"Bagaimana $\dfrac{f'g - fg'}{g^2}$ dengan fungsi-fungsi ini?"),
         S("Coret faktor bersama", l="y' =", a="(x*g[2]-n*g[1])/x**(n+1)", skill="b_rat_simp", why=r"Kedua suku pembilang punya faktor $x^{#n-1#}$, dan $x^{#2*n#} : x^{#n-1#} = x^{#n+1#}$.", ask=r"Pangkat $x$ mana yang ada di kedua suku pembilang?")],
  n="2..7", g=[(r"\sin x", sp.sin(SYM["x"]), sp.cos(SYM["x"])), (r"\cos x", sp.cos(SYM["x"]), -sp.sin(SYM["x"]))], first=dict(n=2, g=(r"\sin x", sp.sin(SYM["x"]), sp.cos(SYM["x"]))))
q(r"Turunkan $y = \dfrac{#k#\sin x}{1 + \cos x}$ dan sederhanakan sampai $\sin x$ tidak muncul lagi.", "k/(1+cos(x))",
  {"-k*cot(x)": ("t_quot", r"Itu $\dfrac{f'}{g'}$. Pakai $\dfrac{f'g - fg'}{g^2}$."),
   "k*(cos(x)+cos(x)**2-sin(x)**2)/(1+cos(x))**2": ("t_sincos", r"Turunan $1 + \cos x$ adalah $-\sin x$, jadi $-fg'$ menjadi positif."),
   "k/(1+cos(x))**2": ("b_rat_simp", r"Pembilangnya $#k#(\cos x + 1)$, jadi satu faktor di penyebut bisa dicoret.")},
  labels=["$y' =$"], work=work(vals={"y": "k*sin(x)/(1+cos(x))", "y'": "k/(1+cos(x))"}),
  steps=[S("Masukkan ke aturan", r"y' = \dfrac{#k#\cos x\,(1 + \cos x) - #k#\sin x \cdot (-\sin x)}{(1 + \cos x)^2}", "t_quot", r"$f' = #k#\cos x$ dan $g' = -\sin x$.", ask=r"Berapa $f'$ dan $g'$?"),
         S("Jabarkan pembilang", r"y' = \dfrac{#k#(\cos x + \cos^2 x + \sin^2 x)}{(1 + \cos x)^2}", "a_neg_mul", r"Minus kali minus menjadi plus.", ask=r"Apa tanda $\sin^2 x$ setelah kedua minus dikalikan?"),
         S("Pakai identitas", r"y' = \dfrac{#k#(\cos x + 1)}{(1 + \cos x)^2}", "d_pyid", r"$\cos^2 x + \sin^2 x = 1$.", ask=r"Berapa $\cos^2 x + \sin^2 x$?"),
         S("Coret faktor", l="y' =", a="k/(1+cos(x))", skill="b_rat_simp", why=r"$1 + \cos x$ adalah faktor di pembilang dan penyebut.", ask="Faktor apa yang ada di pembilang dan penyebut?")],
  k="2..15", first=dict(k=3))
flaw(r"Ketuk baris pertama yang salah dalam menurunkan $y = #a#x\cos x$.",
     [r"f = #a#x, \quad g = \cos x", r"f' = #a#, \quad g' = -\sin x", r"y' = f' \cdot g' = -#a#\sin x"], 2, r"y' = f'g + fg' = #a#\cos x - #a#x\sin x", tag="t_prod",
     msg=r"Kedua faktor dan turunannya sudah benar. Yang salah cara menggabungkannya: $(fg)' = f'g + fg'$.", a="2..13")

# ====================================================================
# Aturan rantai (chain)
# ====================================================================
node("t_input", "Fungsi menerima masukan", "A function takes an input", "d_trig_fn d_trig_pow c_fn_notmul d_special_r", 5.4, topic="chain")
lesson(r"$\cos$, $\sin$ dan $\sqrt{\phantom{x}}$ adalah mesin: mereka menunggu masukan, lalu mengeluarkan satu bilangan. Semua yang ada di dalam kurung adalah masukannya, bukan faktor. Aturan rantai hanya masuk akal kalau ini sudah jelas.",
       r"x \;\to\; 2x \;\to\; \sin(2x) \qquad\qquad \sin(2x) \neq 2\sin x",
       viz=dict(x=("-pi", "2*pi"), y=(-4, 4), pi=True, fns=("sin(a*x)", dict(e="a*sin(x)", dash=1, c=2)), sliders=(("a", 1, 3, ".5", 2),)),
       trap=r"Mengeluarkan bilangan dari dalam $\sin$, atau membuang $\cos$ lalu mengalikan: $3\cos(14)$ bukan $3 \cdot 14$.")
q(r"Hitung $\sin(#a#x)$ dan $#a#\sin x$ di $x = #s:u[1]#$. Perhatikan apakah hasilnya sama.", ["sin(a*u[0])", "a*sin(u[0])"],
  {"a*sin(u[0])": ("d_trig_fn", r"Hitung dulu masukannya: $#a# \cdot #s:u[1]# = #a*u[0]#$. Baru cari $\sin$ dari bilangan itu."),
   "sin(u[0])": ("d_trig_fn", r"Masukannya $#a#x$, bukan $x$. Berapa $#a# \cdot #s:u[1]#$?")},
  labels=["$\\sin(#a#x) =$", "$#a#\\sin x =$"], form="any",
  steps=[S("Hitung masukannya", l="#a#x =", a="a*u[0]", skill="a_fr_mul", why=r"Yang masuk ke $\sin$ adalah $#a#x$, seluruhnya.", ask=r"Bilangan apa yang masuk ke $\sin$?"),
         S("Baru ambil sinusnya", r"\sin(#a#x) = \sin #a*u[0]# = #sin(a*u[0])#", "d_special_r", "Kali dulu, sinus kemudian.", ask=r"Berapa $\sin #a*u[0]#$?"),
         S("Urutan yang lain", r"#a#\sin x = #a# \cdot #sin(u[0])# = #a*sin(u[0])#", "d_special_r", r"Di sini sinus dulu, kali kemudian. Hasilnya berbeda, jadi $\sin(#a#x)$ bukan $#a#\sin x$.", ask=r"Berapa $\sin #s:u[1]#$?")],
  a=[2, 3, 4, 5, 6], u=[_ang[k] for k in (0, 1, 2, 5)], first=dict(a=2, u=_ang[5]))
tap(r"Ketuk masukan fungsi $#s:g[0]#$.", r"y = <<k:#a#>> \, <<f:#s:g[0]#>> \left( <<u:#b*x**2-c*x#>> \right) <<p:+ #d#>>", "u",
    {"f": ("d_trig_fn", r"Itu nama fungsinya. Apa yang dimasukkan ke dalamnya?"), "k": ("", r"$#a#$ mengalikan hasilnya, setelah $#s:g[0]#$ selesai dihitung."), "p": ("", r"$#d#$ ditambahkan di akhir, setelah $#s:g[0]#$ selesai dihitung.")},
    msg=r"Masukannya seluruh isi kurung, $#b*x**2-c*x#$. Hasil $#s:g[0]#$ adalah satu bilangan antara $-1$ dan $1$, baru dikali $#a#$.",
    a="2..5", b="2..5", c="2..7", d="1..6", g=[(r"\cos",), (r"\sin",)], first=dict(a=3, b=4, c=2, d=5, g=(r"\cos",)))
mc(r"Tanpa kalkulator: apa yang pasti benar tentang $#a#\cos(#b#)$?", r"Nilainya di antara $-#a#$ dan $#a#$",
   [(r"Nilainya $#a*b#$", "d_trig_fn", r"$\cos(#b#)$ adalah bilangan antara $-1$ dan $1$. Mungkinkah $#a#\cos(#b#)$ bernilai $#a*b#$?"),
    (r"Nilainya sama dengan $\cos(#a*b#)$", "d_trig_fn", r"$#a#$ mengalikan hasil $\cos$, tidak masuk ke dalamnya. Coba bandingkan $2\cos 0$ dan $\cos(2 \cdot 0)$."),
    (r"Belum berupa bilangan, karena $\cos$ tidak bisa dihitung", "d_trig_fn", r"$#b#$ adalah masukan yang sah, dalam radian. $\cos(#b#)$ satu bilangan, walaupun kita tidak tahu desimalnya.")],
   msg=r"$\cos$ dari bilangan apa pun ada di antara $-1$ dan $1$. Setelah dikali $#a#$, hasilnya di antara $-#a#$ dan $#a#$.", a="2..7", b=[8, 10, 14, 15, 20, 25], first=dict(a=3, b=14))
_rep = {2: (r"\cos x \cdot \cos x", r"\cos(x \cdot x)", r"\cos x + \cos x", r"\cos(x + x)"), 3: (r"\cos x \cdot \cos x \cdot \cos x", r"\cos(x \cdot x \cdot x)", r"\cos x + \cos x + \cos x", r"\cos(x + x + x)")}
match(r"Pasangkan bentuk yang artinya sama.", [(r"$#s:g[0]#^{#n#} x$", r"$#s:g[1][0]#$"), (r"$#s:g[0]#(x^{#n#})$", r"$#s:g[1][1]#$"), (r"$#n##s:g[0]# x$", r"$#s:g[1][2]#$"), (r"$#s:g[0]#(#n#x)$", r"$#s:g[1][3]#$")],
      msg=r"Yang di dalam kurung terjadi sebelum fungsinya, yang di luar terjadi sesudahnya. Pangkat pada $#s:g[0]#^{#n#} x$ mengenai hasil fungsinya.",
      let={"n": "g[2]"}, g=[(f, tuple(t.replace(r"\cos", f) for t in _rep[n]), n) for f in (r"\cos", r"\sin", r"\tan") for n in (3, 2)])

node("t_layers", "Fungsi luar dan fungsi dalam", "Outer and inner function", "t_input c_decomp", 5.45, topic="chain")
lesson(r"Bayangkan menghitung $y$ untuk satu nilai $x$. Yang dihitung pertama adalah fungsi dalam, yang dihitung terakhir adalah fungsi luar. Beri nama fungsi dalamnya $u$.",
       r"y = \cos^3(5x): \qquad x \;\to\; 5x \;\to\; \cos(5x) \;\to\; \big(\cos(5x)\big)^3",
       ex=2, trap=r"$\cos^3 u$ berarti $(\cos u)^3$. Pangkatnya dikerjakan terakhir, jadi pangkat itulah fungsi terluar.")
tap(r"$y = \cos^{#n#}(#a*x**2-b*x#)$. Ketuk fungsi paling dalam: yang dihitung pertama.", r"y = <<all:<<c:\cos>><<n:^{#n#}>>\left( <<u:#a*x**2-b*x#>> \right)>>", "u",
    {"c": ("t_input", r"Sebelum $\cos$ bisa bekerja, ia butuh masukan. Apa yang harus dihitung dulu?"), "n": ("d_trig_pow", r"Pangkat $#n#$ dikerjakan terakhir, pada hasil $\cos$."), "all": ("", r"Itu seluruh $y$. Bagian mana yang dihitung paling awal?")},
    msg=r"Urutannya: hitung $#a*x**2-b*x#$, ambil $\cos$-nya, lalu pangkatkan $#n#$.", a="2..6", b="2..7", n=[2, 3, 4, 5], first=dict(a=4, b=2, n=3))
_out = [(r"\sqrt{%s}", "sqrt(u)"), (r"\sin(%s)", "sin(u)"), (r"\cos(%s)", "cos(u)"), (r"\left(%s\right)^5", "u**5"), (r"\dfrac{1}{%s}", "1/u"), (r"\tan(%s)", "tan(u)")]
_lay = []
for _t, _e in _out:
    for _u in ("3*x**2+1", "x**3-2*x", "5*x+4", "x**2+7"):
        _ue = sp.sympify(_u)
        _lay.append((_t % tex(_ue), _ue, sp.sympify(_e, locals=SYM), sp.sympify(_e, locals=SYM).subs(SYM["u"], SYM["x"])))
q(r"Tulis $y = #s:t[0]#$ sebagai fungsi luar dan fungsi dalam.", ["t[1]", "t[2]"],
  {"x": ("", r"$u = x$ memang bisa, tetapi tidak memecah apa pun. Apa yang dihitung dulu sebelum fungsi luarnya bekerja?"),
   "t[3]": ("", r"Tertukar: itu fungsi luarnya. $u$ adalah yang dihitung pertama.")},
  labels=["$u =$", "$y =$ (dalam $u$)"], form="any", where="t[3]!=t[1]",
  steps=[S("Cari yang dihitung pertama", l="u =", a="t[1]", skill="t_input", why=r"Untuk satu nilai $x$, inilah yang harus dihitung sebelum fungsi luarnya bisa bekerja.", ask=r"Kalau $x$ diberi nilai, apa yang kamu hitung pertama?"),
         S("Ganti dengan u", l="y =", a="t[2]", skill="c_decomp", why=r"Sisanya, dengan $u$ di tempat isinya, adalah fungsi luar.", ask=r"Bagaimana bentuk $y$ kalau seluruh isinya ditulis $u$?")],
  t=_lay, first=dict(t=_lay[4]))
order(r"Urutkan cara menghitung $y = #s:g#^{#n#}(#a*x**2-b*x#)$ di $x = 1$. Satu langkah tidak dipakai.",
      [r"Hitung $#a# \cdot 1^2 - #b# \cdot 1 = #a-b#$", r"Hitung $#s:g#(#a-b#)$", r"Pangkatkan hasilnya dengan $#n#$"], [r"Kalikan $#s:g#$ dengan $#a-b#$"],
      msg=r"$#s:g#$ tidak dikalikan dengan apa pun: ia menerima $#a-b#$ sebagai masukan. Aturan rantai menurunkan lapisan ini dari yang terakhir ke yang pertama.", a="4..7", b="1..3", n=[2, 3, 4], g=[r"\cos", r"\sin"], first=dict(a=4, b=2, n=3, g=r"\cos"))
mc(r"Apa fungsi terluar dari $y = #s:t[0]#$?", r"$#s:t[1]#$", [(r"$#s:t[2]#$", "", r"Itu dihitung lebih awal. Operasi apa yang dikerjakan paling akhir?"), (r"$#s:t[3]#$", "", r"Itu dihitung paling awal. Operasi apa yang dikerjakan paling akhir?"), (r"tidak ada, ini hasil kali", "t_input", r"Tidak ada dua hal yang dikalikan di sini: yang satu masuk ke dalam yang lain.")],
   msg=r"Operasi yang dikerjakan paling akhir adalah fungsi terluar.",
   t=[(r"\sin^4(3x)", "u^4", r"\sin u", "3x"), (r"\sin(x^4 + 3)", r"\sin u", "u + 3", "x^4"), (r"\sqrt{1 + \cos x}", r"\sqrt{u}", "1 + u", r"\cos x"), (r"\cos(\sqrt{x})", r"\cos u", r"\sqrt{u}", "x"), (r"\cos^3(5x)", "u^3", r"\cos u", "5x"), (r"(1 + \sin x)^6", "u^6", "1 + u", r"\sin x"), (r"\tan(x^2 - 1)", r"\tan u", "u - 1", "x^2"), (r"\dfrac{1}{(2x + 1)^3}", r"\dfrac{1}{u}", "u^3", "2x + 1"), (r"\sqrt{\sin(2x)}", r"\sqrt{u}", r"\sin u", "2x"), (r"\sin(\cos x^2)", r"\sin u", r"\cos u", "x^2"), (r"\tan^2(7x)", "u^2", r"\tan u", "7x"), (r"\cos(1 + x^5)", r"\cos u", "1 + u", "x^5")])

node("t_chain", "Aturan rantai", "Chain rule", "t_layers t_pow t_sincos b_fac_gcf", 5.6, topic="chain", conf="t_prod")
lesson(r"Kalau $u$ berubah $3$ kali secepat $x$, dan $y$ berubah $2$ kali secepat $u$, maka $y$ berubah $6$ kali secepat $x$. Jadi: turunkan luarnya, biarkan isinya, lalu kalikan dengan turunan isinya.",
       r"\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}, \qquad \big(f(g(x))\big)' = f'(g(x)) \cdot g'(x)",
       viz=dict(x=("-pi", "pi"), y=(-2, 2), pi=True, fns=("sin(a*x)", dict(e="sin(x)", dash=1, c=2)), sliders=(("a", 1, 4, ".5", 1),), tangent=dict(fn=0, at="0")),
       trap=r"Menaruh turunan dalam di tempat isinya. $\sin(3x^2)$ menjadi $\cos(3x^2) \cdot 6x$, bukan $\cos(6x)$.")
q(r"Turunkan $y = \sin(#a*x**n#)$.", "a*n*x**(n-1)*cos(a*x**n)",
  {"cos(a*x**n)": ("", r"Luarnya sudah benar. Bagaimana dengan $#a*x**n#$ di dalamnya? Ia juga berubah."),
   "cos(a*n*x**(n-1))": ("", r"$#a*n*x**(n-1)#$ memang turunan dalamnya. Apakah ia mengganti isi, atau mengalikan?"),
   "a*n*x**(n-1)*sin(a*x**n)": ("t_sincos", r"Turunan dalamnya sudah mengalikan. Fungsi luarnya sendiri juga harus diturunkan: turunan $\sin u$?"),
   "a*n*x**(n-1)*cos(x)": ("t_input", r"Isi $\cos$ hilang. Saat luarnya diturunkan, isinya tetap $#a*x**n#$."),
   "-a*n*x**(n-1)*cos(a*x**n)": ("t_sincos", r"Hampir. Apakah turunan $\sin u$ memakai tanda minus?")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "sin(a*x**n)", "y'": "a*n*x**(n-1)*cos(a*x**n)"}),
  steps=[S("Fungsi dalam", l="u =", a="a*x**n", skill="t_layers", ask=r"Apa yang dimasukkan ke dalam $\sin$?", why=r"$\sin$ menerima satu masukan. Di sini masukannya $#a*x**n#$."),
         S("Turunan dalam", l=r"\dfrac{du}{dx} =", a="a*n*x**(n-1)", skill="t_pow", ask=r"Berapa turunan $#a*x**n#$?", why=r"Pangkat $#n#$ turun ke depan: $#a# \cdot #n# = #a*n#$."),
         S("Turunan luar", l=r"\dfrac{dy}{du} =", line=r"\dfrac{dy}{du} = \cos u = \cos(#a*x**n#)", a="cos(a*x**n)", skill="t_sincos", ask=r"Berapa turunan $\sin u$ terhadap $u$?", why="Isinya tidak berubah saat luarnya diturunkan."),
         S("Kalikan", l="y' =", a="a*n*x**(n-1)*cos(a*x**n)", ask="Bagaimana kedua turunan itu digabung?", why="Laju luar dikali laju dalam.")],
  a="2..9", n="2..4", first=dict(a=3, n=2))
q(r"Turunkan $y = (#a*x**2+b#)^{#n#}$.", "2*a*n*x*(a*x**2+b)**(n-1)",
  {"n*(a*x**2+b)**(n-1)": ("", r"Aturan pangkat untuk luarnya sudah benar. Isinya bukan $x$ saja: berapa turunan $#a*x**2+b#$?"),
   "n*(2*a*x)**(n-1)": ("", r"$#2*a*x#$ memang turunan dalamnya. Apakah ia mengganti isi, atau mengalikan?"),
   "2*a*x*(a*x**2+b)**(n-1)": ("t_pow", r"Turunan dalamnya sudah ada. Pangkat $#n#$ seharusnya turun ke depan."),
   "2*a*n*x*(a*x**2+b)**n": ("t_pow", r"Tinggal pangkatnya: setelah $#n#$ turun ke depan, pangkatnya berkurang satu.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "(a*x**2+b)**n", "y'": "2*a*n*x*(a*x**2+b)**(n-1)"}),
  steps=[S("Fungsi dalam", l="u =", a="a*x**2+b", skill="t_layers", ask=r"Apa yang dipangkatkan $#n#$?", why=r"$y = u^{#n#}$."),
         S("Turunan dalam", l=r"\dfrac{du}{dx} =", a="2*a*x", skill="t_lin", ask=r"Berapa turunan $#a*x**2+b#$?", why=r"Konstanta $#b#$ hilang."),
         S("Turunan luar", l=r"\dfrac{dy}{du} =", line=r"\dfrac{dy}{du} = #n#u^{#n-1#} = #n#(#a*x**2+b#)^{#n-1#}", a="n*(a*x**2+b)**(n-1)", skill="t_pow", ask=r"Berapa turunan $u^{#n#}$ terhadap $u$?", why="Isinya dibiarkan utuh."),
         S("Kalikan", l="y' =", line=r"y' = #n#(#a*x**2+b#)^{#n-1#} \cdot #2*a*x# = #2*a*n*x#(#a*x**2+b#)^{#n-1#}", a="2*a*n*x*(a*x**2+b)**(n-1)", ask="Bagaimana kedua turunan itu digabung?", why="Laju luar dikali laju dalam. Bilangannya dikumpulkan di depan.")],
  a="2..5", b=[-7, -5, -3, -1, 1, 3, 5, 7], n="3..8", where="gcd(a,abs(b))==1", first=dict(a=2, b=5, n=4))
q(r"Turunkan $y = \cos(#a*x**2+b*x#)$.", "-(2*a*x+b)*sin(a*x**2+b*x)",
  {"-sin(a*x**2+b*x)": ("", r"Luarnya sudah benar, termasuk tandanya. Bagaimana dengan isinya, $#a*x**2+b*x#$?"),
   "-sin(2*a*x+b)": ("", r"$#2*a*x+b#$ memang turunan dalamnya. Apakah ia mengganti isi, atau mengalikan?"),
   "(2*a*x+b)*sin(a*x**2+b*x)": ("t_sincos", r"Hampir. Berapa turunan $\cos u$, termasuk tandanya?"),
   "-2*a*x+b*sin(a*x**2+b*x)": ("b_dist", r"Turunan dalamnya punya dua suku, jadi harus diberi kurung supaya seluruhnya mengalikan."),
   "-(2*a*x+b)*sin(2*a*x+b)": ("", r"Turunan dalamnya memang mengalikan. Tetapi isi $\sin$ tetap $#a*x**2+b*x#$, tidak ikut diturunkan.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "cos(a*x**2+b*x)", "y'": "-(2*a*x+b)*sin(a*x**2+b*x)"}),
  steps=[S("Fungsi dalam", l="u =", a="a*x**2+b*x", skill="t_layers", ask=r"Apa masukan $\cos$?", why=r"Seluruh isi kurung adalah satu masukan."),
         S("Turunan dalam", l=r"\dfrac{du}{dx} =", a="2*a*x+b", skill="t_lin", ask=r"Berapa turunan $#a*x**2+b*x#$?", why="Turunkan suku demi suku."),
         S("Turunan luar", l=r"\dfrac{dy}{du} =", line=r"\dfrac{dy}{du} = -\sin u = -\sin(#a*x**2+b*x#)", a="-sin(a*x**2+b*x)", skill="t_sincos", ask=r"Berapa turunan $\cos u$ terhadap $u$?", why="Isinya dibiarkan utuh."),
         S("Kalikan", l="y' =", line=r"y' = -(#2*a*x+b#)\sin(#a*x**2+b*x#)", a="-(2*a*x+b)*sin(a*x**2+b*x)", ask="Bagaimana kedua turunan itu digabung?", why="Beri kurung pada turunan dalam karena ia punya dua suku.")],
  a="2..5", b=[-7, -5, -3, -2, 2, 3, 5, 7], first=dict(a=4, b=-2))
flaw(r"Ketuk baris pertama yang salah dalam menurunkan $y = #s:g[0]#(#a*x**2+b*x#)$.",
     [r"y = #s:g[0]# u, \quad u = #a*x**2+b*x#", r"\dfrac{du}{dx} = #2*a*x+b#", r"\dfrac{dy}{du} = #s:g[1]# u", r"\dfrac{dy}{dx} = #s:g[1]#(#2*a*x+b#)"], 3, r"\dfrac{dy}{dx} = #s:g[1]#(#a*x**2+b*x#) \cdot (#2*a*x+b#)", tag="t_chain",
     msg=r"Kedua turunan sudah benar, tetapi digabung dengan cara yang salah. $\dfrac{du}{dx}$ mengalikan dari luar; isinya tetap $u = #a*x**2+b*x#$.", a="2..6", b=[-5, -3, -2, 2, 3, 5], g=[(r"\sin", r"\cos"), (r"\tan", r"\sec^2")], first=dict(a=4, b=-2, g=(r"\sin", r"\cos")))
q(r"Di suatu titik, $u$ berubah $#a#$ kali secepat $x$, dan $y$ berubah $#s:t[0]#$ kali secepat $u$. Berapa $\dfrac{dy}{dx}$ di titik itu?", "a*t[1]",
  {"a+t[1]": ("", r"Coba dengan bilangan: $x$ naik $1$, jadi $u$ naik $#a#$. Kalau $u$ naik $#a#$, berapa $y$ naik?"), "t[1]": ("", r"Itu $\dfrac{dy}{du}$. $u$ sendiri juga berubah lebih cepat daripada $x$."), "a": ("", r"Itu $\dfrac{du}{dx}$. Bagaimana $y$ menanggapi perubahan $u$?")},
  work=work(vals={"du/dx": "a", "dy/du": "t[1]", "dy/dx": "a*t[1]"}),
  steps=[S("Tulis yang diketahui", r"\dfrac{du}{dx} = #a#, \quad \dfrac{dy}{du} = #s:t[0]#", "t_notation", "“Berubah sekian kali secepat” adalah turunan.", ask=r"Turunan mana yang bernilai $#a#$, dan mana yang bernilai $#s:t[0]#$?"),
         S("Ikuti satu langkah kecil", r"\Delta x = 1 \;\Rightarrow\; \Delta u = #a# \;\Rightarrow\; \Delta y = #s:t[0]# \cdot #a#", why=r"Perubahan $x$ diperbesar dua kali berturut-turut.", ask=r"Kalau $x$ naik $1$, berapa $u$ naik, lalu berapa $y$ naik?"),
         S("Kalikan", l=r"\dfrac{dy}{dx} =", a="a*t[1]", why=r"$\dfrac{dy}{dx} = \dfrac{dy}{du} \cdot \dfrac{du}{dx}$.", ask="Bagaimana kedua laju itu digabung?")],
  a="3..9", t=[("2", sp.Integer(2)), ("4", sp.Integer(4)), ("5", sp.Integer(5)), ("10", sp.Integer(10))], where="t[1]!=a", first=dict(a=3, t=("2", sp.Integer(2))))
q(r"Garis penuh adalah grafik $y = \sin(#a#x)$, garis satunya $y = \sin x$. Berapa kemiringan $y = \sin(#a#x)$ di $x = 0$?", "a",
  {"1": ("", r"Itu kemiringan $\sin x$ di $0$. Grafik $\sin(#a#x)$ di sana lebih curam: isinya, $#a#x$, juga berubah."), "0": ("t_at", r"Itu tingginya, $\sin 0$. Yang ditanya kemiringannya.")},
  fig=lambda p: plot([lambda x: math.sin(i(p, "a") * x), lambda x: math.sin(x)], xr=(-math.pi / 2, math.pi / 2), yr=(-1.5, 1.5), pi=True),
  work=work(vals={"y": "sin(a*x)", "y'": "a*cos(a*x)", "y'(0)": "a"}),
  steps=[S("Turunkan", l="y' =", a="a*cos(a*x)", why=r"Luar: $\cos(#a#x)$. Dalam: $#a#$.", ask=r"Berapa turunan $\sin(#a#x)$?"),
         S("Masukkan x = 0", l="y'(0) =", line=r"y'(0) = #a#\cos 0 = #a#", a="a", skill="d_axis", why=r"$\cos 0 = 1$. $\sin(#a#x)$ bergerak $#a#$ kali secepat $\sin x$, jadi $#a#$ kali lebih curam.", ask=r"Berapa $\cos 0$?")],
  a="2..6", first=dict(a=2))

node("t_chain_root", "Aturan rantai pada akar dan pecahan", "Chain rule with roots and reciprocals", "t_chain t_powfr b_exp_fr", 5.65, topic="chain")
lesson(r"Tulis akar sebagai pangkat $\frac{1}{2}$ dan $\frac{1}{u^n}$ sebagai $u^{-n}$. Setelah itu yang diturunkan adalah pangkat dari $u$, dikali turunan $u$.",
       r"\frac{d}{dx}\sqrt{u} = \frac{1}{2\sqrt{u}} \cdot u' \qquad \frac{d}{dx}\,\frac{1}{u^n} = -\frac{n}{u^{n+1}} \cdot u'",
       trap=r"$\sqrt{x^2 + 9}$ bukan $x + 3$. Coba $x = 4$: $\sqrt{25} = 5$, padahal $4 + 3 = 7$.")
q(r"Turunkan $y = \sqrt{#a*x**2+b#}$.", "a*x/sqrt(a*x**2+b)",
  {"1/(2*sqrt(a*x**2+b))": ("t_chain", r"Turunan akarnya sudah benar. Masih harus dikali turunan isinya."),
   "1/(2*sqrt(2*a*x))": ("t_chain", r"$#2*a*x#$ memang turunan dalamnya. Apakah ia mengganti isi akar, atau mengalikan?"),
   "sqrt(2*a*x)": ("t_powfr", r"Yang diturunkan hanya isinya. Akarnya sendiri juga fungsi: $u^{1/2}$."),
   "a*x*sqrt(a*x**2+b)": ("a_fr_addint", r"Turunan dalamnya benar. Berapa $\frac{1}{2} - 1$? Akarnya pindah ke penyebut."),
   "2*a*x/sqrt(a*x**2+b)": ("t_powfr", r"Hampir. Pangkat $\frac{1}{2}$ yang turun ke depan belum ikut dikalikan.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "sqrt(a*x**2+b)", "y'": "a*x/sqrt(a*x**2+b)"}),
  steps=[S("Fungsi dalam", l="u =", a="a*x**2+b", skill="t_layers", ask="Apa isi akarnya?", why=r"$y = \sqrt{u} = u^{1/2}$."),
         S("Turunan dalam", l=r"\dfrac{du}{dx} =", a="2*a*x", skill="t_lin", ask=r"Berapa turunan $#a*x**2+b#$?", why=r"Konstanta $#b#$ hilang."),
         S("Turunan luar", r"\dfrac{dy}{du} = \dfrac{1}{2}u^{-1/2} = \dfrac{1}{2\sqrt{u}}", "t_powfr", r"$\frac{1}{2} - 1 = -\frac{1}{2}$, dan pangkat negatif berarti pindah ke penyebut.", ask=r"Berapa turunan $u^{1/2}$ terhadap $u$?"),
         S("Kalikan", l="y' =", line=r"y' = \dfrac{#2*a*x#}{2\sqrt{#a*x**2+b#}} = #a*x/sqrt(a*x**2+b)#", a="a*x/sqrt(a*x**2+b)", skill="t_chain", ask="Bagaimana kedua turunan itu digabung?", why=r"$\frac{#2*a#}{2} = #a#$.")],
  a="1..5", b=[1, 2, 3, 5, 7, 9], first=dict(a=1, b=9))
q(r"Turunkan $y = \dfrac{#k#}{(#a*x+b#)^{#n#}}$.", "-k*n*a/(a*x+b)**(n+1)",
  {"-k*n/(a*x+b)**(n+1)": ("t_chain", r"Luarnya sudah benar. Masih harus dikali turunan $#a*x+b#$."),
   "k*n*a/(a*x+b)**(n+1)": ("t_powfr", r"Hampir. Pangkat yang turun ke depan adalah $-#n#$."),
   "-k*n*a/(a*x+b)**(n-1)": ("a_neg_sub", r"Pengalinya benar. Berapa $-#n# - 1$?"),
   "k/(n*a*(a*x+b)**(n-1))": ("b_exp_negx", r"Yang diturunkan baru penyebutnya. Tulis dulu $y = #k#(#a*x+b#)^{-#n#}$.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "k/(a*x+b)**n", "y'": "-k*n*a/(a*x+b)**(n+1)"}),
  steps=[S("Tulis sebagai pangkat", r"y = #k#(#a*x+b#)^{-#n#}", "b_exp_negx", r"$\frac{1}{u^{#n#}} = u^{-#n#}$. Ini lebih singkat daripada aturan hasil bagi.", ask=r"Bagaimana pecahan ini ditulis dengan pangkat negatif?"),
         S("Turunan luar", r"\dfrac{dy}{du} = #-k*n#u^{#-n-1#}", "t_powfr", r"$#k# \cdot (-#n#) = #-k*n#$ dan $-#n# - 1 = #-n-1#$.", ask=r"Berapa turunan $#k#u^{-#n#}$ terhadap $u$?"),
         S("Turunan dalam", l=r"\dfrac{du}{dx} =", a="a", skill="t_lin", ask=r"Berapa turunan $#a*x+b#$?", why=r"$u = #a*x+b#$ adalah garis dengan kemiringan $#a#$."),
         S("Kalikan", l="y' =", a="-k*n*a/(a*x+b)**(n+1)", skill="t_chain", ask="Bagaimana kedua turunan itu digabung?", why=r"$#-k*n# \cdot #a# = #-k*n*a#$, dan $u^{#-n-1#}$ kembali ke penyebut.")],
  k="1..4", a="2..5", b=[-5, -3, -1, 1, 3, 4], n="2..4", where="gcd(a,abs(b))==1", first=dict(k=2, a=3, b=1, n=2))
flaw(r"Ketuk baris pertama yang salah.", [r"y = \sqrt{x^2 + #a*a#}", r"y = x + #a#", r"y' = 1"], 1, r"y = (x^2 + #a*a#)^{1/2}", tag="b_rad_sum",
     msg=r"Akar tidak bisa dibagi ke penjumlahan. Coba $x = #a#$: $\sqrt{#a*a# + #a*a#} = #a*sqrt(2)#$, bukan $#2*a#$. Turunan yang benar $\dfrac{x}{\sqrt{x^2 + #a*a#}}$.", a="2..13")

node("t_chain_pow", "Pangkat dari fungsi trigonometri", "Powers of trig functions", "t_chain d_trig_pow", 5.65, topic="chain")
lesson(r"$\sin^3 x$ adalah $(\sin x)^3$: luarnya pangkat tiga, dalamnya $\sin x$. Turunkan pangkatnya dulu, biarkan $\sin x$ di dalam, lalu kalikan dengan turunan $\sin x$.",
       r"\frac{d}{dx}\sin^n x = n\sin^{n-1}x \cdot \cos x",
       trap=r"Menurunkan pangkat dan $\sin$ sekaligus: $\sin^3 x$ tidak menjadi $3\cos^2 x$.")
_tp = [(r"\sin", sp.sin(SYM["x"]), sp.cos(SYM["x"])), (r"\cos", sp.cos(SYM["x"]), -sp.sin(SYM["x"])), (r"\tan", sp.tan(SYM["x"]), sp.sec(SYM["x"]) ** 2)]
q(r"Turunkan $y = #s:g[0]#^{#n#} x$.", "n*g[1]**(n-1)*g[2]",
  {"n*g[1]**(n-1)": ("t_chain", r"Pangkatnya sudah diturunkan dengan benar. Isinya $#s:g[0]# x$, bukan $x$: masih harus dikali turunannya."),
   "n*g[2]**(n-1)": ("t_layers", r"Pangkat dan $#s:g[0]#$ diturunkan sekaligus. Kerjakan satu lapis setiap kali: pangkatnya dulu, dengan $#s:g[0]# x$ dibiarkan di dalam."),
   "g[2]**n": ("t_layers", r"Yang diturunkan baru isinya. Tulis $(#s:g[0]# x)^{#n#}$: fungsi terluarnya pangkat $#n#$."),
   "-n*g[1]**(n-1)*g[2]": ("t_trig4", r"Semua faktornya benar. Periksa tanda turunan $#s:g[0]# x$.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "g[1]**n", "y'": "n*g[1]**(n-1)*g[2]"}),
  steps=[S("Tulis lapisannya", r"y = u^{#n#}, \quad u = #s:g[0]# x", "t_layers", r"$#s:g[0]#^{#n#} x$ berarti $(#s:g[0]# x)^{#n#}$.", ask=r"Apa yang dipangkatkan $#n#$?"),
         S("Turunan luar", l=r"\dfrac{dy}{du} =", line=r"\dfrac{dy}{du} = #n#u^{#n-1#} = #n*g[1]**(n-1)#", a="n*g[1]**(n-1)", skill="t_pow", ask=r"Berapa turunan $u^{#n#}$ terhadap $u$?", why=r"$u$ dibiarkan, jadi yang muncul masih $#s:g[0]# x$."),
         S("Turunan dalam", l=r"\dfrac{du}{dx} =", a="g[2]", skill="t_trig4", ask=r"Berapa turunan $#s:g[0]# x$?", why=r"Salah satu dari enam turunan trigonometri."),
         S("Kalikan", l="y' =", a="n*g[1]**(n-1)*g[2]", skill="t_chain", ask="Bagaimana kedua turunan itu digabung?", why="Laju luar dikali laju dalam.")],
  n="2..7", g=_tp, first=dict(n=3, g=_tp[0]))
match(r"Pasangkan tiap fungsi dengan turunannya.", [(r"$\sin^{#n#} x$", r"$#n#\sin^{#n-1#}x \cos x$"), (r"$\sin(x^{#n#})$", r"$#n#x^{#n-1#}\cos(x^{#n#})$"), (r"$\sin(#n#x)$", r"$#n#\cos(#n#x)$"), (r"$#n#\sin x$", r"$#n#\cos x$")], [r"$#n#\cos^{#n-1#}x$"],
      msg=r"Tanyakan pada tiap fungsi: apa yang dikerjakan terakhir? Pangkat, $\sin$, $\sin$, dan perkalian dengan $#n#$.", n="3..12")
q(r"Turunkan $y = #a#\sin^2 x + #b#\cos^2 x$ dan gabungkan sukunya.", "2*(a-b)*sin(x)*cos(x)",
  {"2*(a+b)*sin(x)*cos(x)": ("t_sincos", r"Suku pertama benar. Turunan $\cos x$ memakai tanda minus."),
   "2*a*sin(x)+2*b*cos(x)": ("t_chain", r"Pangkatnya sudah diturunkan. Isinya $\sin x$ dan $\cos x$, jadi masing-masing masih dikali turunannya."),
   "2*a*cos(x)-2*b*sin(x)": ("t_layers", r"Pangkat dan isinya diturunkan sekaligus. Turunkan pangkatnya dulu, dengan isinya dibiarkan."),
   "0": ("d_pyid", r"$\sin^2 x + \cos^2 x = 1$ hanya berlaku kalau kedua pengalinya sama. Di sini $#a#$ dan $#b#$.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "a*sin(x)**2+b*cos(x)**2", "y'": "2*(a-b)*sin(x)*cos(x)"}),
  steps=[S("Suku pertama", l=r"(#a*sin(x)**2#)' =", a="2*a*sin(x)*cos(x)", why=r"$2 \cdot #a#\sin x$ dikali turunan $\sin x$.", ask=r"Berapa turunan $(\sin x)^2$?"),
         S("Suku kedua", l=r"(#b*cos(x)**2#)' =", a="-2*b*sin(x)*cos(x)", why=r"$2 \cdot #b#\cos x$ dikali turunan $\cos x$, yaitu $-\sin x$.", ask=r"Berapa turunan $(\cos x)^2$?"),
         S("Gabungkan", l="y' =", a="2*(a-b)*sin(x)*cos(x)", skill="b_like", why=r"Kedua suku sejenis: $#2*a# - #2*b# = #2*(a-b)#$. Kalau kedua pengalinya sama, hasilnya $0$, sesuai dengan $\sin^2 x + \cos^2 x = 1$.", ask=r"Suku mana yang sejenis?")],
  a="2..7", b="2..7", where="a!=b", first=dict(a=5, b=2))

node("t_chain3", "Aturan rantai tiga lapis", "Chain rule with three layers", "t_chain_pow t_chain_root c_decomp3", 5.8, topic="chain")
lesson(r"Kupas dari luar ke dalam, satu lapis setiap kali. Setiap lapis menyumbang satu faktor, dan isi lapisan itu dibiarkan utuh. Tiga lapis berarti tiga faktor.",
       r"\big(\cos^3 u\big)' = \underbrace{3\cos^2 u}_{\text{pangkat}} \cdot \underbrace{(-\sin u)}_{\cos} \cdot \underbrace{u'}_{\text{isi}}",
       trap=r"Berhenti setelah dua faktor, atau menaruh $u'$ di dalam $\cos$. Hitung lapisannya: jumlah faktor harus sama.")
q(r"Turunkan $y = \cos^{#n#}(#a*x**2-b*x#)$.", "-n*(2*a*x-b)*cos(a*x**2-b*x)**(n-1)*sin(a*x**2-b*x)",
  {"n*cos(2*a*x-b)**(n-1)": ("t_chain", r"Pangkatnya sudah turun dengan benar, dan $#2*a*x-b#$ memang turunan dalamnya. Apakah ia mengganti isi, atau mengalikan? Dan $\cos$ sendiri belum diturunkan."),
   "n*(n-1)*cos(2*a)": ("t_layers", r"Itu menurunkan dua kali: hasil langkah pertama diturunkan lagi. Yang diminta satu turunan, dengan satu faktor untuk tiap lapis."),
   "n*(2*a*x-b)*cos(a*x**2-b*x)**(n-1)": ("t_layers", r"Pangkat dan isinya sudah menyumbang faktor. Lapisan tengahnya, $\cos$, belum."),
   "n*(2*a*x-b)*cos(a*x**2-b*x)**(n-1)*sin(a*x**2-b*x)": ("t_sincos", r"Ketiga faktornya ada. Tinggal tandanya: berapa turunan $\cos u$?"),
   "-n*cos(a*x**2-b*x)**(n-1)*sin(a*x**2-b*x)": ("t_chain", r"Dua lapis luar sudah benar. Isinya, $#a*x**2-b*x#$, juga berubah."),
   "-n*(2*a*x-b)*sin(a*x**2-b*x)**(n-1)": ("t_chain_pow", r"Pangkat dan $\cos$ diturunkan sekaligus. Turunan $u^{#n#}$ dulu, dengan $\cos$ dibiarkan di dalamnya.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "cos(a*x**2-b*x)**n", "y'": "-n*(2*a*x-b)*cos(a*x**2-b*x)**(n-1)*sin(a*x**2-b*x)"}),
  steps=[S("Tulis lapisannya", r"y = v^{#n#}, \quad v = \cos u, \quad u = #a*x**2-b*x#", "t_layers", r"$\cos^{#n#} u$ berarti $(\cos u)^{#n#}$, jadi pangkatnya paling luar.", ask="Apa saja ketiga lapisannya, dari luar ke dalam?"),
         S("Lapis pangkat", l=r"\dfrac{dy}{dv} =", line=r"\dfrac{dy}{dv} = #n#v^{#n-1#} = #n*cos(a*x**2-b*x)**(n-1)#", a="n*cos(a*x**2-b*x)**(n-1)", skill="t_pow", ask=r"Berapa turunan $v^{#n#}$ terhadap $v$?", why=r"$v = \cos u$ dibiarkan utuh di dalamnya."),
         S("Lapis cos", l=r"\dfrac{dv}{du} =", line=r"\dfrac{dv}{du} = -\sin u = -\sin(#a*x**2-b*x#)", a="-sin(a*x**2-b*x)", skill="t_sincos", ask=r"Berapa turunan $\cos u$ terhadap $u$?", why=r"$u$ dibiarkan utuh. Jangan lupa tanda minusnya."),
         S("Lapis paling dalam", l=r"\dfrac{du}{dx} =", a="2*a*x-b", skill="t_lin", ask=r"Berapa turunan $#a*x**2-b*x#$?", why="Turunkan suku demi suku."),
         S("Kalikan ketiganya", l="y' =", line=r"y' = -#n#(#2*a*x-b#)\cos^{#n-1#}(#a*x**2-b*x#)\sin(#a*x**2-b*x#)", a="-n*(2*a*x-b)*cos(a*x**2-b*x)**(n-1)*sin(a*x**2-b*x)", skill="t_chain", ask="Berapa hasil kali ketiga faktornya?", why="Tiga lapis, tiga faktor.")],
  a="2..5", b="2..7", n=[3, 4, 5], where="gcd(2*a,b)<=2", first=dict(a=5, b=4, n=3))
q(r"Turunkan $y = \sin^{#n#}(#a#x)$.", "n*a*sin(a*x)**(n-1)*cos(a*x)",
  {"n*sin(a*x)**(n-1)*cos(a*x)": ("t_chain", r"Dua lapis luar sudah benar. Lapis ketiga: berapa turunan $#a#x$?"),
   "n*a*sin(a*x)**(n-1)": ("t_layers", r"Lapisan tengahnya, $\sin$, belum menyumbang faktor."),
   "n*cos(a*x)**(n-1)": ("t_chain_pow", r"Pangkat dan $\sin$ diturunkan sekaligus. Kerjakan satu lapis setiap kali."),
   "n*a*cos(a*x)**(n-1)": ("t_chain_pow", r"Faktor $#a#$ sudah ada. Tetapi pangkat dan $\sin$ diturunkan sekaligus: tulis $#n#\sin^{#n-1#}(#a#x)$ dulu."),
   "n*a*sin(a*x)**(n-1)*cos(x)": ("t_input", r"Isi $\cos$ hilang. Saat $\sin(#a#x)$ diturunkan, isinya tetap $#a#x$.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "sin(a*x)**n", "y'": "n*a*sin(a*x)**(n-1)*cos(a*x)"}),
  steps=[S("Lapis pangkat", l="F_1 =", a="n*sin(a*x)**(n-1)", skill="t_pow", ask=r"Berapa turunan $v^{#n#}$, dengan $v = \sin(#a#x)$ dibiarkan?", why=r"$\sin^{#n#}(#a#x) = \big(\sin(#a#x)\big)^{#n#}$, jadi pangkatnya paling luar."),
         S("Lapis sin", l="F_2 =", a="cos(a*x)", skill="t_sincos", ask=r"Berapa turunan $\sin u$, dengan $u = #a#x$ dibiarkan?", why="Isinya tidak berubah."),
         S("Lapis paling dalam", l="F_3 =", a="a", skill="t_lin", ask=r"Berapa turunan $#a#x$?", why=r"$#a#x$ adalah garis dengan kemiringan $#a#$."),
         S("Kalikan ketiganya", l="y' =", a="n*a*sin(a*x)**(n-1)*cos(a*x)", skill="t_chain", ask="Berapa hasil kali ketiga faktornya?", why=r"$#n# \cdot #a# = #n*a#$ di depan.")],
  n="2..5", a="2..7", where="n!=a", first=dict(n=3, a=5))
_g3 = [(n, f, d, sp.Integer(b)) for b in (3, 5, 7, 4) for n, f, d in ((r"\sin", sp.sin(b * SYM["x"]), sp.cos(b * SYM["x"])), (r"\cos", sp.cos(b * SYM["x"]), -sp.sin(b * SYM["x"])))]
q(r"Turunkan $y = \sqrt{#a# + #s:g[0]#(#g[3]#x)}$.", "g[3]*g[2]/(2*sqrt(a+g[1]))",
  {"1/(2*sqrt(a+g[1]))": ("t_chain", r"Akarnya sudah benar. Masih harus dikali turunan isinya, $#a# + #s:g[0]#(#g[3]#x)$."),
   "g[2]/(2*sqrt(a+g[1]))": ("t_chain", r"Dua lapis sudah benar. $#s:g[0]#(#g[3]#x)$ sendiri juga komposisi: berapa turunan $#g[3]#x$?"),
   "-g[3]*g[2]/(2*sqrt(a+g[1]))": ("t_sincos", r"Ketiga faktornya ada. Periksa tanda turunan $#s:g[0]#$."),
   "1/(2*sqrt(g[3]*g[2]))": ("t_chain", r"Turunan isinya benar. Ia mengalikan dari luar, tidak masuk ke dalam akar.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "sqrt(a+g[1])", "y'": "g[3]*g[2]/(2*sqrt(a+g[1]))"}),
  steps=[S("Lapis akar", l="F_1 =", a="1/(2*sqrt(a+g[1]))", skill="t_powfr", ask=r"Berapa turunan $\sqrt{v}$, dengan isinya dibiarkan?", why=r"$\sqrt{v} = v^{1/2}$, turunannya $\dfrac{1}{2\sqrt{v}}$."),
         S("Lapis tengah", r"F_2 = \text{turunan luar } #s:g[0]#(#g[3]#x) = #g[2]#", "t_sincos", r"Konstanta $#a#$ hilang. Isi $#s:g[0]#$ dibiarkan.", l="F_2 =", a="g[2]", ask=r"Berapa turunan $#s:g[0]# u$, dengan $u = #g[3]#x$ dibiarkan?"),
         S("Lapis paling dalam", l="F_3 =", a="g[3]", skill="t_lin", ask=r"Berapa turunan $#g[3]#x$?", why=r"$#g[3]#x$ adalah garis dengan kemiringan $#g[3]#$."),
         S("Kalikan ketiganya", l="y' =", a="g[3]*g[2]/(2*sqrt(a+g[1]))", skill="t_chain", ask="Berapa hasil kali ketiga faktornya?", why="Tiga lapis, tiga faktor.")],
  a="2..5", g=_g3, first=dict(a=2, g=_g3[0]))
match(r"$y = \cos^{#n#}(#a*x**2-b*x#)$. Pasangkan tiap lapisan dengan faktor yang disumbangkannya ke $y'$.",
      [(r"pangkat $#n#$", r"$#n#\cos^{#n-1#}(#a*x**2-b*x#)$"), (r"$\cos$", r"$-\sin(#a*x**2-b*x#)$"), (r"$#a*x**2-b*x#$", r"$#2*a*x-b#$")], [r"$#n#\cos^{#n-1#}(#2*a*x-b#)$"],
      msg=r"Pada setiap faktor, lapisan di dalamnya tetap utuh. $#2*a*x-b#$ berdiri sendiri sebagai pengali, tidak pernah masuk ke dalam $\cos$.", a="2..5", b="2..7", n=[3, 4, 5], first=dict(a=4, b=2, n=3))
flaw(r"Seorang teman menurunkan $y = \cos^{#n#}(#a*x**2-b*x#)$ lalu menghitungnya di $x = 1$. Ketuk baris pertama yang salah.",
     [r"y = (\cos u)^{#n#}, \quad u = #a*x**2-b*x#, \quad u' = #2*a*x-b#", r"y' = #n#\cos^{#n-1#}(u) \cdot (-\sin u) \cdot (#2*a*x-b#)", r"x = 1: \quad u = #a-b#, \quad u' = #2*a-b#", r"y' = #n# \cdot #a-b# \cdot (-1) \cdot #2*a-b# = #-n*(a-b)*(2*a-b)#"], 3,
     r"y' = #-n*(2*a-b)#\cos^{#n-1#}(#a-b#)\sin(#a-b#)", tag="t_input",
     msg=r"$\cos$ dan $\sin$ tidak bisa dibuang: keduanya fungsi yang menerima $#a-b#$, dan hasilnya antara $-1$ dan $1$. Biarkan jawabannya memuat $\cos(#a-b#)$ dan $\sin(#a-b#)$.", a="4..7", b="1..3", n=[3, 4], first=dict(a=5, b=3, n=3))

node("t_chain_at", "Nilai turunan fungsi komposisi di satu titik", "Derivative of a composite function at a point", "t_chain_pow t_param d_axis", 5.75, topic="chain")
lesson(r"Urutannya tetap: turunkan dulu dengan aturan rantai, baru masukkan bilangannya. Kalau $x$ diganti lebih dulu, yang tersisa bilangan tetap, dan turunannya selalu $0$.",
       r"y = f(g(x)) \;\Rightarrow\; y'(a) = f'(g(a)) \cdot g'(a)",
       trap=r"Masuk ke $\cos$ dulu, baru mengalikan. $\cos\frac{\pi}{3}$ adalah $\frac{1}{2}$: $\cos$ tidak hilang, ia menghasilkan bilangan.")
q(r"Diketahui $f(x) = (#a*x+b#)^{#n#}$. Berapa $f'(#c#)$?", "n*a*(a*c+b)**(n-1)",
  {"(a*c+b)**n": ("t_at", r"Itu $f(#c#)$. Turunkan dulu, baru masukkan $x = #c#$."),
   "0": ("t_at", r"Sepertinya $x = #c#$ dimasukkan dulu, lalu bilangannya diturunkan. Urutannya dibalik."),
   "n*(a*c+b)**(n-1)": ("t_chain", r"Luarnya sudah benar. Masih harus dikali turunan $#a*x+b#$."),
   "n*a**(n-1)": ("t_chain", r"$#a#$ memang turunan dalamnya, tetapi ia mengalikan dari luar. Isi kurungnya tetap $#a*x+b#$.")},
  labels=["$f'(#c#) =$"], work=work(vals={"f(x)": "(a*x+b)**n", "f'(x)": "n*a*(a*x+b)**(n-1)", "f'(#c#)": "n*a*(a*c+b)**(n-1)"}),
  steps=[S("Turunkan dulu", l="f'(x) =", line=r"f'(x) = #n#(#a*x+b#)^{#n-1#} \cdot #a#", a="n*a*(a*x+b)**(n-1)", skill="t_chain", ask=r"Apa rumus $f'(x)$?", why=r"Luar: pangkat $#n#$. Dalam: $#a*x+b#$ dengan turunan $#a#$."),
         S("Hitung isinya", r"#a# \cdot (#c#) #+b# = #a*c+b#", "b_eval_neg", r"Masukkan $x = #c#$ ke dalam kurung lebih dulu.", ask=r"Berapa $#a*x+b#$ di $x = #c#$?"),
         S("Selesaikan", l="f'(#c#) =", line=r"f'(#c#) = #n*a# \cdot (#a*c+b#)^{#n-1#} = #n*a*(a*c+b)**(n-1)#", a="n*a*(a*c+b)**(n-1)", skill="a_order_neg", ask=r"Berapa $(#a*c+b#)^{#n-1#}$, lalu hasil akhirnya?", why="Pangkat dikerjakan sebelum perkalian.")],
  a="2..5", b=[-9, -7, -5, -4, -3, 1, 3, 5], c=[-1, 1, 2, 3], n="3..5", where="a*c+b in (-2,-1,2) and gcd(a,abs(b))==1", first=dict(a=3, b=-4, c=2, n=3))
q(r"Diketahui $f(x) = #p#\sin(#a#x)$ dan $g(x) = kx - x^2$. Tentukan $k$ supaya $(f - g)'(0) = 0$.", "a*p",
  {"p": ("t_chain", r"Turunan $\sin(#a#x)$ bukan $\cos(#a#x)$ saja. Bagaimana dengan $#a#x$ di dalamnya?"),
   "-a*p": ("b_eq1", r"Persamaannya sudah benar sampai $#a*p# - k = 0$. Berapa $k$?"),
   "0": ("t_at", r"Sepertinya $x = 0$ dimasukkan sebelum menurunkan. Semua suku memang jadi $0$, tetapi itu $(f - g)(0)$, bukan turunannya.")},
  labels=["$k =$"], work=work(solve=("k", ["a*p"])),
  steps=[S("Tulis f − g", r"f(x) - g(x) = #p#\sin(#a#x) - kx + x^2", "b_dist_sub", r"Minus mengenai seluruh $g(x)$: $-(kx - x^2) = -kx + x^2$.", ask=r"Bagaimana $-(kx - x^2)$ setelah kurungnya dibuka?"),
         S("Turunkan", r"(f - g)'(x) = #a*p#\cos(#a#x) - k + 2x", "t_chain", r"$\sin(#a#x)$ menjadi $#a#\cos(#a#x)$. $k$ bilangan tetap, jadi $-kx$ menjadi $-k$.", ask=r"Berapa turunan tiap suku terhadap $x$?"),
         S("Baru masukkan x = 0", r"#a*p#\cos 0 - k + 0 = #a*p# - k = 0", "d_axis", r"$\cos 0 = 1$.", ask=r"Berapa $\cos 0$, dan apa yang tersisa?"),
         S("Selesaikan", l="k =", a="a*p", skill="b_eq1", why=r"$#a*p# - k = 0$ hanya kalau $k = #a*p#$.", ask=r"Berapa $k$?")],
  a="2..7", p="2..5", where="a!=p", first=dict(a=3, p=4))
_at = [(sp.pi / 3, r"\dfrac{\pi}{3}"), (sp.pi / 6, r"\dfrac{\pi}{6}"), (sp.pi / 4, r"\dfrac{\pi}{4}")]
q(r"Diketahui $f(x) = \cos^{#n#}(#a#x)$. Berapa $f'\left(#u[0]/a#\right)$?", "-n*a*cos(u[0])**(n-1)*sin(u[0])",
  {"-n*cos(u[0])**(n-1)*sin(u[0])": ("t_chain3", r"Dua lapis luar sudah benar. Lapis paling dalam, $#a#x$, belum menyumbang faktor."),
   "n*a*cos(u[0])**(n-1)*sin(u[0])": ("t_sincos", r"Ukurannya benar. Berapa turunan $\cos u$, termasuk tandanya?"),
   "n*a*cos(u[0])**(n-1)": ("t_chain3", r"Lapisan tengahnya, $\cos$, belum diturunkan."),
   "cos(u[0])**n": ("t_at", r"Itu nilai $f$ di titik itu. Turunkan dulu, baru masukkan sudutnya."),
   "0": ("t_at", r"Sepertinya sudutnya dimasukkan sebelum menurunkan. Urutannya dibalik.")},
  form="any", work=work(vals={"f(x)": "cos(a*x)**n", "f'(x)": "-n*a*cos(a*x)**(n-1)*sin(a*x)"}),
  steps=[S("Turunkan dulu", l="f'(x) =", a="-n*a*cos(a*x)**(n-1)*sin(a*x)", skill="t_chain3", ask=r"Apa rumus $f'(x)$?", why=r"Tiga lapis: pangkat $#n#$, $\cos$, dan $#a#x$."),
         S("Hitung masukannya", r"#a#x = #a# \cdot #u[0]/a# = #u[0]#", "a_fr_mul", r"Masukan $\cos$ dan $\sin$ adalah $#a#x$, bukan $x$.", ask=r"Berapa $#a#x$ di titik itu?"),
         S("Nilai cos dan sin", r"\cos #u[0]# = #cos(u[0])#, \quad \sin #u[0]# = #sin(u[0])#", "d_special_r", r"$\cos$ dan $\sin$ menghasilkan bilangan, jadi keduanya tidak hilang.", ask=r"Berapa $\cos$ dan $\sin$ dari $#u[0]#$?"),
         S("Kalikan", l="f'(x_0) =", line=r"-#n*a# \cdot \left(#cos(u[0])#\right)^{#n-1#} \cdot #sin(u[0])# = #-n*a*cos(u[0])**(n-1)*sin(u[0])#", a="-n*a*cos(u[0])**(n-1)*sin(u[0])", skill="b_rad_mul", ask="Berapa hasil kalinya?", why="Pangkat dulu, baru kalikan semuanya.")],
  n=[2, 3, 4], a=[2, 3, 4, 5], u=_at, where="n!=a", first=dict(n=3, a=2, u=_at[0]))
flaw(r"Diketahui $f(x) = \sin(#a#x)$ dan $g(x) = kx - x^2$. Yang dicari $k$ supaya $(f - g)'(0) = 0$. Ketuk baris pertama yang salah.",
     [r"f(x) - g(x) = \sin(#a#x) - kx + x^2", r"x = 0: \quad f(0) - g(0) = \sin 0 - 0 + 0 = 0", r"(f - g)'(0) = (0)' = 0", r"\text{jadi } k \text{ boleh berapa saja}"], 2, r"(f - g)'(x) = #a#\cos(#a#x) - k + 2x", tag="t_at",
     msg=r"Baris kedua benar, tetapi hanya memberi tinggi di $x = 0$. Turunkan dulu selagi $x$ masih ada, baru masukkan $x = 0$: hasilnya $#a# - k = 0$, jadi $k = #a#$.", a="2..13", first=dict(a=5))

node("t_chain_tab", "Aturan rantai untuk f yang tidak diketahui rumusnya", "Chain rule with an unknown function f", "t_chain", 5.7, topic="chain")
lesson(r"Tanpa rumus $f$ pun aturan rantai tetap berlaku. Yang perlu diperhatikan hanya masukannya: $f'$ dihitung di $g(x)$, karena itulah yang diterima $f$, sedangkan $g'$ dihitung di $x$.",
       r"F(x) = f(g(x)) \;\Rightarrow\; F'(a) = f'(g(a)) \cdot g'(a)",
       trap=r"Memakai $f'(a)$. Masukan $f$ bukan $a$, melainkan $g(a)$.")
q(r"Diketahui $g(#c#) = #d#$, $g'(#c#) = #p#$, $f'(#c#) = #r#$, $f(#d#) = #w#$, dan $f'(#d#) = #v#$. Jika $F(x) = f(g(x))$, berapa $F'(#c#)$?", "v*p",
  {"r*p": ("", r"Itu $f'(#c#) \cdot g'(#c#)$. Masukan $f$ di sini bukan $#c#$: berapa $g(#c#)$?"),
   "v": ("t_chain", r"$f'(g(#c#))$ sudah benar. Masih harus dikali $g'(#c#)$."),
   "w": ("t_at", r"Itu $F(#c#)$, nilainya. Yang ditanya turunannya."),
   "w*p": ("t_chain", r"Fungsi luarnya juga harus diturunkan: pakai $f'(#d#)$, bukan $f(#d#)$.")},
  work=work(vals={"g(#c#)": "d", "f'(#d#)": "v", "g'(#c#)": "p", "F'(#c#)": "v*p"}),
  steps=[S("Tulis aturannya", r"F'(#c#) = f'(g(#c#)) \cdot g'(#c#)", "t_chain", r"Turunkan luarnya dengan isi dibiarkan, lalu kalikan turunan dalamnya.", ask=r"Bagaimana aturan rantai untuk $f(g(x))$ di $x = #c#$?"),
         S("Cari masukan f", r"g(#c#) = #d#", "c_comp", r"$f$ menerima $g(#c#)$, bukan $#c#$.", ask=r"Bilangan apa yang masuk ke $f$?"),
         S("Masukkan nilainya", l="F'(#c#) =", line=r"F'(#c#) = f'(#d#) \cdot g'(#c#) = (#v#)(#p#) = #v*p#", a="v*p", skill="a_neg_mul", ask=r"Berapa $f'(#d#) \cdot g'(#c#)$?", why=r"$f'(#c#) = #r#$ tidak dipakai sama sekali.")],
  c="1..4", d="1..6", p=[-3, 2, 4, 5], r=[-2, 3, 6], v=[-4, 3, 7], w=[8, 9], where="c!=d and r!=v", first=dict(c=2, d=5, p=4, r=6, v=3, w=8))
q(r"Diketahui $F(x) = f(x^2)$ dan $f'(#c*c#) = #m#$. Berapa $F'(#c#)$?", "2*c*m",
  {"m": ("t_chain", r"$f'(#c*c#)$ sudah tepat. Isinya $x^2$, jadi masih harus dikali turunannya di $x = #c#$."),
   "c*c*m": ("t_chain", r"Yang mengalikan adalah turunan $x^2$, bukan $x^2$ itu sendiri."),
   "2*c*c*m": ("t_at", r"Turunan $x^2$ dihitung di $x = #c#$, bukan di $#c*c#$."),
   "2*m": ("t_pow", r"Turunan $x^2$ adalah $2x$. Berapa nilainya di $x = #c#$?")},
  work=work(vals={"u": "x**2", "du/dx": "2*x", "F'(#c#)": "2*c*m"}),
  steps=[S("Turunkan", r"F'(x) = f'(x^2) \cdot 2x", "t_chain", r"Luar: $f$. Dalam: $x^2$.", ask=r"Apa rumus $F'(x)$?"),
         S("Masukkan x", l="F'(#c#) =", line=r"F'(#c#) = f'(#c*c#) \cdot #2*c# = #m# \cdot #2*c# = #2*c*m#", a="2*c*m", skill="a_neg_mul", ask=r"Berapa $x^2$ dan $2x$ di $x = #c#$?", why=r"Masukan $f'$ adalah $#c#^2 = #c*c#$, sedangkan $2x$ dihitung di $x = #c#$.")],
  c="2..6", m=[-5, -3, -2, 2, 3, 4, 7], where="m!=c and m!=2*c", first=dict(c=3, m=4))
match(r"$f$ sembarang fungsi yang punya turunan. Pasangkan dengan turunannya.", [(r"$f(#n#x)$", r"$#n#f'(#n#x)$"), (r"$#n#f(x)$", r"$#n#f'(x)$"), (r"$\big(f(x)\big)^{#n#}$", r"$#n#\big(f(x)\big)^{#n-1#}f'(x)$"), (r"$f(x^{#n#})$", r"$#n#x^{#n-1#}f'(x^{#n#})$")], [r"$f'(#n#x)$"],
      msg=r"Tentukan mana yang di luar dan mana yang di dalam. Apa yang ada di dalam $f$ tetap ada di dalam $f'$.", n="3..14")

node("t_pick", "Memilih aturan", "Choosing a rule", "t_chain t_quot", 5.7, topic="chain")
lesson(r"Bayangkan menghitung $y$ untuk satu nilai $x$, lalu lihat operasi yang dikerjakan terakhir. Operasi itu menentukan aturan yang dipakai pertama.",
       r"\begin{array}{ll} f \cdot g & \text{hasil kali} \\ f / g & \text{hasil bagi} \\ f(g(x)) & \text{rantai} \\ x^n & \text{pangkat} \end{array}",
       ex=1, trap=r"$x \sin x$ hasil kali, tetapi $\sin(x^2)$ rantai: di situ $x^2$ masuk ke dalam $\sin$.")
_RULES = ("Hasil kali", "Hasil bagi", "Rantai", "Pangkat")
_HINT = {"Hasil kali": "Aturan hasil kali untuk dua faktor yang sama-sama memuat $x$.", "Hasil bagi": "Aturan hasil bagi kalau penyebutnya memuat $x$.",
         "Rantai": "Aturan rantai kalau ada fungsi di dalam fungsi.", "Pangkat": "Aturan pangkat saja cukup kalau yang dipangkatkan hanya $x$."}
_pk = lambda rows: [(e, r, *[x for o in _RULES if o != r for x in (o, _HINT[o])], w) for e, r, w in rows]
_pick = [mc(r"Aturan mana yang dipakai pertama untuk menurunkan $y = #s:t[0]#$?", r"#s:t[1]#", [("#s:t[2]#", "", "#s:t[3]#"), ("#s:t[4]#", "", "#s:t[5]#"), ("#s:t[6]#", "", "#s:t[7]#")],
   msg="#s:t[8]#", steps=[S("Cari operasi terakhir", r"y = #s:t[0]#", "t_layers", "#s:t[8]#", ask=r"Kalau $x$ diberi nilai, apa yang dihitung terakhir?"),
                          S("Pilih aturannya", r"\text{#s:t[1]#}", ask="Aturan mana yang cocok dengan operasi itu?", why="Operasi terakhir menentukan aturan yang dipakai pertama.")], t=_pk(rows), first=dict(t=_pk(rows)[0])) for rows in (
  [(r"x^2\sin 3x", "Hasil kali", r"$x^2$ dikalikan dengan $\sin 3x$."), (r"(x^2+1)^5", "Rantai", r"$x^2+1$ ada di dalam pangkat $5$."),
   (r"\dfrac{\cos x}{x^2+1}", "Hasil bagi", r"$\cos x$ dibagi $x^2+1$."), (r"4x^7", "Pangkat", r"Hanya $x$ yang dipangkatkan. Bilangan $4$ tinggal ikut."),
   (r"x\cos x", "Hasil kali", r"$x$ dikalikan dengan $\cos x$."), (r"\sin(x^3)", "Rantai", r"$x^3$ ada di dalam $\sin$."),
   (r"\dfrac{x^2}{\sin x}", "Hasil bagi", r"$x^2$ dibagi $\sin x$."), (r"\dfrac{x^5}{3}", "Pangkat", r"Penyebutnya bilangan, jadi ini $\frac13x^5$."),
   (r"(2x+1)^3\,x", "Hasil kali", r"$(2x+1)^3$ dikalikan dengan $x$."), (r"\cos(5x+2)", "Rantai", r"$5x+2$ ada di dalam $\cos$."),
   (r"\dfrac{3x+1}{x-4}", "Hasil bagi", r"$3x+1$ dibagi $x-4$."), (r"x^{-4}", "Pangkat", r"Hanya $x$ yang dipangkatkan. Pangkat negatif memakai aturan yang sama.")],
  [(r"\sqrt{x^2+9}", "Rantai", r"$x^2+9$ ada di dalam akar."), (r"\sin x\cos x", "Hasil kali", r"$\sin x$ dikalikan dengan $\cos x$."),
   (r"\dfrac{(x+1)^4}{x^3}", "Hasil bagi", r"$(x+1)^4$ dibagi $x^3$."), (r"\sqrt[3]{x}", "Pangkat", r"$\sqrt[3]{x}$ sama dengan $x^{1/3}$."),
   (r"\sin^2x", "Rantai", r"$\sin x$ ada di dalam pangkat $2$."), (r"x^3(x^2+1)^4", "Hasil kali", r"$x^3$ dikalikan dengan $(x^2+1)^4$."),
   (r"\dfrac{\sin 2x}{x}", "Hasil bagi", r"$\sin 2x$ dibagi $x$."), (r"6\sqrt{x}", "Pangkat", r"$6\sqrt x$ sama dengan $6x^{1/2}$."),
   (r"(3x-2)^8", "Rantai", r"$3x-2$ ada di dalam pangkat $8$."), (r"x^4\tan x", "Hasil kali", r"$x^4$ dikalikan dengan $\tan x$."),
   (r"\dfrac{x}{\sqrt{x+1}}", "Hasil bagi", r"$x$ dibagi $\sqrt{x+1}$."), (r"\tan(x^2)", "Rantai", r"$x^2$ ada di dalam $\tan$.")])]

node("t_chain_mix", "Memilih dan menggabungkan aturan", "Choosing and combining the rules", "t_chain_root t_trigmix t_pick b_fac_common", 5.85, topic="chain")
lesson(r"Tanyakan: apa yang dikerjakan terakhir kalau $y$ dihitung? Perkalian berarti aturan hasil kali, pembagian berarti hasil bagi, fungsi seperti $\sin$ atau pangkat berarti aturan rantai. Setelah itu tangani tiap bagiannya.",
       r"\big(x^2\sin(3x)\big)' = \underbrace{2x\sin(3x)}_{f'g} + \underbrace{x^2 \cdot 3\cos(3x)}_{f\,g'}",
       ex=2, trap=r"$\sin(x^2)$ komposisi, $x^2 \sin x$ hasil kali. Yang satu memakai aturan rantai, yang lain aturan hasil kali.")
match(r"Aturan mana yang dipakai pertama untuk tiap fungsi?", [(r"$x^{#n#}\sin x$", "hasil kali"), (r"$\sin(x^{#n#})$", "rantai"), (r"$\dfrac{\sin x}{x^{#n#}}$", "hasil bagi"), (r"$x^{#n#} + \sin x$", "jumlah: suku demi suku")],
      msg=r"Lihat operasi yang dikerjakan terakhir: kali, $\sin$, bagi, atau tambah.", n="2..13")
q(r"Turunkan $y = x^{#m#}#s:g[0]#(#g[3]#x)$.", "m*x**(m-1)*g[1]+x**m*g[2]*g[3]",
  {"m*x**(m-1)*g[2]*g[3]": ("t_prod", r"Kedua faktor diturunkan sekaligus. Turunkan satu, biarkan yang lain, lalu bergantian."),
   "m*x**(m-1)*g[1]+x**m*g[2]": ("t_chain", r"Aturan hasil kalinya sudah benar. Turunan $#s:g[0]#(#g[3]#x)$ masih kurang satu faktor."),
   "m*x**(m-1)*g[1]-x**m*g[2]*g[3]": ("t_sincos", r"Semua bagian sudah ada. Periksa tanda turunan $#s:g[0]#$."),
   "m*x**(m-1)*g[1]": ("t_prod", r"Itu baru $f'g$. Masih ada $fg'$.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "x**m*g[1]", "y'": "m*x**(m-1)*g[1]+x**m*g[2]*g[3]"}),
  steps=[S("Pilih aturan", r"f = x^{#m#}, \quad g = #s:g[0]#(#g[3]#x)", "t_prod", r"Operasi terakhirnya perkalian, jadi mulai dengan aturan hasil kali.", ask=r"Operasi apa yang dikerjakan terakhir?"),
         S("Turunkan faktor pertama", l="f' =", a="m*x**(m-1)", skill="t_pow", ask=r"Berapa turunan $x^{#m#}$?", why="Aturan pangkat."),
         S("Turunkan faktor kedua", l="g' =", a="g[2]*g[3]", skill="t_chain", ask=r"Berapa turunan $#s:g[0]#(#g[3]#x)$?", why=r"Di sini aturan rantai: turunan isinya $#g[3]#$."),
         S("Susun f′g + fg′", l="y' =", a="m*x**(m-1)*g[1]+x**m*g[2]*g[3]", skill="t_prod", ask="Bagaimana keempat bagian itu digabung?", why=r"$f'g + fg'$.")],
  m="2..5", g=_g3, first=dict(m=2, g=_g3[0]))
q(r"Turunkan $y = x(#a*x+b#)^{#n#}$ dan faktorkan hasilnya.", "(a*x+b)**(n-1)*(a*(n+1)*x+b)",
  {"n*a*(a*x+b)**(n-1)": ("t_prod", r"Itu $f' \cdot g'$. Uji cara itu pada $x \cdot x$: apakah hasilnya $2x$?"),
   "(a*x+b)**n+n*x*(a*x+b)**(n-1)": ("t_chain", r"Aturan hasil kalinya sudah benar. Turunan $(#a*x+b#)^{#n#}$ masih kurang faktor dari isinya."),
   "(a*x+b)**n+n*a*(a*x+b)**(n-1)": ("t_prod", r"Pada bagian kedua, faktor $x$ dibiarkan, tidak hilang.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "x*(a*x+b)**n", "y'": "(a*x+b)**(n-1)*(a*(n+1)*x+b)"}),
  steps=[S("Turunkan kedua faktor", r"f' = 1, \quad g' = #n*a#(#a*x+b#)^{#n-1#}", "t_chain", r"$f = x$ dan $g = (#a*x+b#)^{#n#}$. Untuk $g'$ dipakai aturan rantai.", ask=r"Berapa turunan $x$, dan berapa turunan $(#a*x+b#)^{#n#}$?"),
         S("Susun f′g + fg′", l="y' =", line=r"y' = (#a*x+b#)^{#n#} + #n*a#x(#a*x+b#)^{#n-1#}", a="(a*x+b)**n+n*a*x*(a*x+b)**(n-1)", skill="t_prod", ask="Bagaimana keduanya digabung?", why=r"$f'g + fg'$."),
         S("Keluarkan faktor bersama", l="y' =", line=r"y' = (#a*x+b#)^{#n-1#}\big((#a*x+b#) + #n*a#x\big)", a="(a*x+b)**(n-1)*(a*x+b+n*a*x)", skill="b_fac_common", ask=r"Faktor apa yang ada di kedua suku?", why=r"$(#a*x+b#)^{#n-1#}$ ada di keduanya."),
         S("Sederhanakan", l="y' =", a="(a*x+b)**(n-1)*(a*(n+1)*x+b)", skill="b_like", ask=r"Berapa $#a*x# + #n*a*x#$?", why=r"Bentuk faktor ini berguna nanti untuk mencari di mana $y' = 0$.")],
  a="2..5", b=[-5, -3, -1, 1, 3, 4], n="3..6", where="gcd(a,abs(b))==1", first=dict(a=2, b=-1, n=4))
q(r"Turunkan $y = \dfrac{x}{\sqrt{x^2 + #a#}}$ dan sederhanakan.", "a/(x**2+a)**Rational(3,2)",
  {"sqrt(x**2+a)/x": ("t_quot", r"Itu $\dfrac{f'}{g'}$. Pakai $\dfrac{f'g - fg'}{g^2}$."),
   "(sqrt(x**2+a)-x/(2*sqrt(x**2+a)))/(x**2+a)": ("t_chain", r"Turunan $\sqrt{x^2 + #a#}$ masih kurang faktor $2x$ dari isinya."),
   "(2*x**2+a)/(x**2+a)**Rational(3,2)": ("t_quot", r"Pada hasil bagi, kedua bagian dikurangkan, bukan dijumlahkan."),
   "a/sqrt(x**2+a)": ("b_exp_fr_ops", r"Pembilangnya sudah benar. Penyebutnya $\sqrt{x^2 + #a#} \cdot (x^2 + #a#)$.")},
  labels=["$y' =$"], form="any", work=work(vals={"y": "x/sqrt(x**2+a)", "y'": "a/(x**2+a)**Rational(3,2)"}),
  steps=[S("Turunkan atas dan bawah", r"f' = 1, \quad g' = \dfrac{x}{\sqrt{x^2 + #a#}}", "t_chain_root", r"$g = \sqrt{x^2 + #a#}$ memakai aturan rantai: $\dfrac{2x}{2\sqrt{x^2 + #a#}}$.", ask=r"Berapa turunan $\sqrt{x^2 + #a#}$?"),
         S("Masukkan ke aturan", l="y' =", line=r"y' = \dfrac{\sqrt{x^2 + #a#} - \dfrac{x^2}{\sqrt{x^2 + #a#}}}{x^2 + #a#}", a="(sqrt(x**2+a)-x**2/sqrt(x**2+a))/(x**2+a)", skill="t_quot", ask=r"Bagaimana $\dfrac{f'g - fg'}{g^2}$ di sini?", why=r"$g^2 = x^2 + #a#$."),
         S("Samakan penyebut", r"\text{pembilang} = \dfrac{(x^2 + #a#) - x^2}{\sqrt{x^2 + #a#}} = \dfrac{#a#}{\sqrt{x^2 + #a#}}", "b_rat_complex", r"$\sqrt{x^2 + #a#} \cdot \sqrt{x^2 + #a#} = x^2 + #a#$.", ask="Bagaimana kedua suku pembilang digabung menjadi satu pecahan?"),
         S("Tulis hasilnya", l="y' =", a="a/(x**2+a)**Rational(3,2)", skill="b_exp_fr_ops", ask=r"Berapa $\sqrt{u} \cdot u$ sebagai satu pangkat?", why=r"$u^{1/2} \cdot u = u^{3/2}$.")],
  a="1..14", first=dict(a=4))

# ====================================================================
# Turunan tingkat tinggi (higher)
# ====================================================================
node("t_high", "Turunan kedua dan seterusnya", "Second and higher derivatives", "t_chain", 5.75, topic="higher")
lesson(r"Turunan $f'$ juga sebuah fungsi, jadi bisa diturunkan lagi. $f''$ adalah turunan dari $f'$: seberapa cepat kemiringannya berubah. Rapikan $f'$ dulu supaya langkah berikutnya ringan.",
       r"f \;\to\; f' \;\to\; f'' \;\to\; f''' \qquad \frac{d^2y}{dx^2} = \frac{d}{dx}\left(\frac{dy}{dx}\right)",
       viz=dict(x=(-3, 3), y=(-5, 5), fns=("x**3/3-x", dict(e="x**2-1", dash=1, c=2), dict(e="2*x", dash=1, c=3)), sliders=(("a", -2, 2, ".1", -1),), tangent=dict(fn=0, at="a"), pts=(("a", "a**2-1"), ("a", "2*a"))),
       trap=r"$\dfrac{d^2y}{dx^2}$ bukan $\left(\dfrac{dy}{dx}\right)^2$. Angka $2$ di sana berarti “diturunkan dua kali”, bukan dikuadratkan.")
q(r"Diketahui $y = #a*x**4+b*x**3+c*x#$. Tentukan $\dfrac{d^2y}{dx^2}$.", "12*a*x**2+6*b*x",
  {"4*a*x**3+3*b*x**2+c": ("t_notation", r"Itu $\dfrac{dy}{dx}$, turunan pertama. Turunkan sekali lagi."),
   "(4*a*x**3+3*b*x**2+c)**2": ("t_notation", r"Itu kuadrat turunan pertama. $\dfrac{d^2y}{dx^2}$ berarti diturunkan dua kali."),
   "12*a*x**2+6*b*x+c": ("t_pow", r"Hampir. $#c#$ di turunan pertama adalah bilangan tetap. Berapa turunannya?"),
   "24*a*x+6*b": ("", r"Itu turunan ketiga. Kamu menurunkan sekali terlalu banyak.")},
  labels=[r"$\dfrac{d^2y}{dx^2} =$"], work=work(vals={"y": "a*x**4+b*x**3+c*x", "y'": "4*a*x**3+3*b*x**2+c", "y''": "12*a*x**2+6*b*x"}),
  steps=[S("Turunan pertama", l="y' =", a="4*a*x**3+3*b*x**2+c", skill="t_lin", ask=r"Berapa $y'$?", why="Turunkan suku demi suku."),
         S("Turunkan lagi", l="y'' =", a="12*a*x**2+6*b*x", skill="t_lin", ask=r"Berapa turunan dari $y'$?", why=r"Aturannya sama, sekarang untuk $y'$. Konstanta $#c#$ hilang.")],
  a="1..4", b=[-5, -3, -2, 2, 3, 4], c=[-7, -4, 3, 5, 8], first=dict(a=2, b=-3, c=5))
q(r"Diketahui $y = #s:g[0]#(#g[3]#x)$. Tentukan $y''$.", "-g[3]**2*g[1]",
  {"-g[1]": ("t_chain", r"Setiap kali diturunkan, isinya ikut menyumbang faktor $#g[3]#$. Sudah berapa kali diturunkan?"),
   "-g[3]*g[1]": ("t_chain", r"Faktor $#g[3]#$ muncul pada setiap penurunan, jadi dua kali."),
   "g[3]**2*g[1]": ("t_sincos", r"Pengalinya benar. Periksa tandanya: di salah satu langkah, $\cos$ diturunkan."),
   "g[3]*g[2]": ("t_notation", r"Itu $y'$. Turunkan sekali lagi.")},
  labels=["$y'' =$"], form="any", work=work(vals={"y": "g[1]", "y'": "g[3]*g[2]", "y''": "-g[3]**2*g[1]"}),
  steps=[S("Turunan pertama", l="y' =", a="g[3]*g[2]", skill="t_chain", ask=r"Berapa $y'$?", why=r"Turunan isinya, $#g[3]#$, menjadi pengali."),
         S("Turunkan lagi", l="y'' =", a="-g[3]**2*g[1]", skill="t_chain", ask=r"Berapa turunan dari $y'$?", why=r"Faktor $#g[3]#$ muncul lagi: $#g[3]# \cdot #g[3]# = #g[3]**2#$. Tanda minus datang dari turunan $\cos$.")],
  g=_g3 + [(n, f, d, sp.Integer(b)) for b in (2, 6, 8) for n, f, d in ((r"\sin", sp.sin(b * SYM["x"]), sp.cos(b * SYM["x"])), (r"\cos", sp.cos(b * SYM["x"]), -sp.sin(b * SYM["x"])))], first=dict(g=_g3[0]))
q(r"Diketahui $f(x) = \dfrac{#a#}{x}$. Berapa $f''(#c#)$?", "Rational(2*a,c**3)",
  {"-Rational(a,c*c)": ("t_notation", r"Itu $f'(#c#)$. Turunkan sekali lagi sebelum memasukkan $x = #c#$."),
   "0": ("t_at", r"Sepertinya $x = #c#$ dimasukkan sebelum turunan kedua dihitung. Turunkan dua kali dulu."),
   "-Rational(2*a,c**3)": ("a_neg_mul", r"Ukurannya benar. $-#a#$ dikali $-2$: apa tandanya?"),
   "Rational(a**2,c**4)": ("t_notation", r"Itu $\big(f'(#c#)\big)^2$. $f''$ berarti diturunkan dua kali, bukan dikuadratkan.")},
  labels=["$f''(#c#) =$"], work=work(vals={"f(x)": "a/x", "f'(x)": "-a/x**2", "f''(x)": "2*a/x**3", "f''(#c#)": "Rational(2*a,c**3)"}),
  steps=[S("Tulis sebagai pangkat", r"f(x) = #a#x^{-1}", "b_exp_negx", r"Bentuk pangkat lebih mudah diturunkan dua kali.", ask=r"Bagaimana $\frac{#a#}{x}$ ditulis sebagai pangkat $x$?"),
         S("Turunan pertama", l="f'(x) =", line=r"f'(x) = -#a#x^{-2}", a="-a/x**2", skill="t_powfr", ask=r"Berapa $f'(x)$?", why=r"$-1 - 1 = -2$."),
         S("Turunan kedua", l="f''(x) =", line=r"f''(x) = #2*a#x^{-3}", a="2*a/x**3", skill="t_powfr", ask=r"Berapa turunan $-#a#x^{-2}$?", why=r"$-#a# \cdot (-2) = #2*a#$ dan $-2 - 1 = -3$."),
         S("Masukkan x", l="f''(#c#) =", a="Rational(2*a,c**3)", skill="t_at", ask=r"Berapa $f''(x)$ di $x = #c#$?", why=r"$#c#^3 = #c**3#$, lalu sederhanakan pecahannya.")],
  a="1..9", c="2..4", first=dict(a=3, c=2))
mc(r"Apa arti $\dfrac{d^2y}{dx^2}$?", r"Turunan dari $\dfrac{dy}{dx}$ terhadap $x$",
   [(r"$\left(\dfrac{dy}{dx}\right)^2$", "t_notation", r"Coba $y = #a#x$: $\left(\dfrac{dy}{dx}\right)^2 = #a*a#$, padahal turunan keduanya $0$."),
    (r"$\dfrac{y^2}{x^2}$, dihitung dari koordinat titiknya", "t_notation", r"Lambang turunan tidak dihitung dari koordinat. Coba $y = #a#x$: turunan keduanya $0$ di semua titik."),
    (r"Turunan $y^2$ terhadap $x^2$", "t_notation", r"Angka $2$ menghitung berapa kali diturunkan. $y$ dan $x$ sendiri tidak dikuadratkan.")],
   msg=r"Untuk $y = #a#x$: $\dfrac{dy}{dx} = #a#$ dan $\dfrac{d^2y}{dx^2} = 0$. Kemiringan garis lurus tidak berubah.", a="2..13")
q(r"$f(x) = \sin x$ diturunkan $#n#$ kali. Apa hasilnya?", "sin(x+n*pi/2)",
  {"-sin(x+n*pi/2)": ("", r"Turunannya berulang setiap $4$ kali. Berapa sisa $#n# : 4$?"), "sin(x+(n+1)*pi/2)": ("", r"Terlewat satu langkah. Setelah $4$ kali kembali ke $\sin x$: hitung lagi sisanya."), "sin(x+(n-1)*pi/2)": ("", r"Kurang satu langkah. Setelah $4$ kali kembali ke $\sin x$: hitung lagi sisanya.")},
  steps=[S("Cari polanya", r"\sin x \to \cos x \to -\sin x \to -\cos x \to \sin x", "t_sincos", r"Setelah $4$ kali diturunkan, kembali ke awal.", ask=r"Setelah berapa kali diturunkan hasilnya kembali $\sin x$?"),
         S("Bagi dengan 4", r"#n# = 4 \cdot #floor(n/4)# + #n%4#", "a_divlong", r"$#4*floor(n/4)#$ kali pertama tidak mengubah apa pun.", ask=r"Berapa sisa $#n# : 4$?"),
         S("Lanjutkan dari awal", r"\text{maju } #n%4# \text{ langkah dari } \sin x: \; #sin(x+n*pi/2)#", l="f^{(#n#)}(x) =", a="sin(x+n*pi/2)", why="Hanya sisanya yang menentukan.", ask=r"Setelah $#n%4#$ langkah dari $\sin x$, sampai di mana?")],
  n="9..60", where="n%4!=0", first=dict(n=39))

node("t_motion", "Posisi, kecepatan, dan percepatan", "Position, velocity and acceleration", "t_high t_slopeat b_ineq_poly", 5.8, topic="higher")
lesson(r"Turunan posisi adalah kecepatan, turunan kecepatan adalah percepatan. Tanda $v$ memberi arah gerak; laju adalah $|v|$. Benda melambat kalau $v$ dan $a$ berlawanan tanda.",
       r"v(t) = s'(t) \qquad a(t) = v'(t) = s''(t)",
       viz=dict(x=(0, 5), y=(-4, 6), fns=("x**3/2-3*x**2+4*x+1", dict(e="3*x**2/2-6*x+4", dash=1, c=2)), sliders=(("p", 0, 5, ".1", 0),), tangent=dict(fn=0, at="p"), pts=(("p", "3*p**2/2-6*p+4"),)),
       trap=r"Mengira percepatan negatif selalu berarti melambat. Kalau $v$ juga negatif, benda justru makin cepat ke arah negatif.")
q(r"Posisi benda pada garis adalah $s(t) = #t**3-b*t**2+c*t#$ meter, $t$ dalam detik. Berapa kecepatan dan percepatannya saat $t = #d#$?", ["3*d*d-2*b*d+c", "6*d-2*b"],
  {"d**3-b*d*d+c*d": ("t_at", r"Itu posisinya, $s(#d#)$. Kecepatan adalah turunannya."), "6*d-2*b": ("", r"Itu percepatannya. Kecepatan cukup sekali diturunkan."), "Rational(d**3-b*d*d+c*d,d)": ("c_avg", r"Itu $s(#d#) : #d#$, kecepatan rata-rata sejak $t = 0$.")},
  labels=["$v =$", "$a =$"], work=work(vals={"s(t)": "t**3-b*t**2+c*t", "v(t)": "3*t**2-2*b*t+c", "a(t)": "6*t-2*b", "v(#d#)": "3*d*d-2*b*d+c", "a(#d#)": "6*d-2*b"}),
  steps=[S("Kecepatan", l="v(t) =", a="3*t**2-2*b*t+c", skill="t_lin", ask=r"Berapa turunan $s(t)$?", why="Kecepatan adalah laju perubahan posisi."),
         S("Percepatan", l="a(t) =", a="6*t-2*b", skill="t_lin", ask=r"Berapa turunan $v(t)$?", why="Percepatan adalah laju perubahan kecepatan."),
         S("Kecepatan saat itu", r"v(#d#) = #3*d*d# - #2*b*d# + #c# = #3*d*d-2*b*d+c#", "t_at", r"Masukkan $t = #d#$ setelah menurunkan.", ask=r"Berapa $v(t)$ di $t = #d#$?"),
         S("Percepatan saat itu", l="a(#d#) =", a="6*d-2*b", skill="t_at", ask=r"Berapa $a(t)$ di $t = #d#$?", why=r"$6 \cdot #d# - #2*b#$.")],
  b="2..7", c="2..12", d="1..4", where="3*d*d-2*b*d+c!=0 and 6*d!=2*b", first=dict(b=4, c=5, d=3))
q(r"Posisi benda pada garis adalah $s(t) = #t**3-Rational(3*(p+r),2)*t**2+3*p*r*t#$ untuk $t \geq 0$. Kapan benda itu berhenti sesaat?", ["p", "r"],
  {"Rational(p+r,2)": ("", r"Di sana percepatannya yang $0$. Berhenti berarti kecepatannya $0$."), "0": ("t_notation", r"Saat $t = 0$ posisinya memang $0$. Berhenti berarti kecepatannya $0$.")},
  labels=["$t =$", "$t =$"], un=True, work=work(solve=("t", ["p", "r"])),
  steps=[S("Kecepatan", l="v(t) =", a="3*t**2-3*(p+r)*t+3*p*r", skill="t_lin", ask=r"Berapa turunan $s(t)$?", why=r"Berhenti berarti $v = 0$, bukan $s = 0$."),
         S("Samakan dengan 0", r"#3*t**2-3*(p+r)*t+3*p*r# = 3(t - #p#)(t - #r#) = 0", "b_q_fac", r"Keluarkan $3$ dulu, lalu cari dua bilangan yang hasil kalinya $#p*r#$ dan jumlahnya $#p+r#$.", ask="Bagaimana faktornya?"),
         S("Baca waktunya", r"t = #p# \;\text{atau}\; t = #r#", "b_zero", r"Keduanya tidak negatif, jadi keduanya dipakai.", ask=r"Nilai $t$ mana yang membuat salah satu faktor $0$?")],
  p="1..5", r="2..9", where="p<r and (p+r)%2==0", first=dict(p=1, r=5))
numline(r"Kecepatan sebuah benda pada garis adalah $v(t) = #3*t**2-3*(p+r)*t+3*p*r#$. Tandai semua $t$ saat benda bergerak ke arah negatif.", [("p", "r", "()")], lo=-1, hi=9,
        msg=r"$v(t) = 3(t - #p#)(t - #r#)$ negatif di antara kedua akarnya. Di $t = #p#$ dan $t = #r#$ benda berhenti sesaat, jadi ujungnya tidak ikut.", p="0..5", r="2..8", where="r-p>=2", first=dict(p=1, r=4))
mc(r"Pada suatu saat $v = #v#$ m/detik dan $a = #w#$ m/detik². Apa yang terjadi?", r"Benda bergerak ke arah #s:'positif' if v>0 else 'negatif'# dan #s:'makin cepat' if v*w>0 else 'melambat'#",
   [(r"Benda bergerak ke arah #s:'positif' if v>0 else 'negatif'# dan #s:'melambat' if v*w>0 else 'makin cepat'#", "", r"Arahnya benar. Bandingkan tanda $v$ dan $a$: kalau $a = #w#$, sedetik lagi $|v|$ kira-kira $#abs(v+w)#$. Lebih besar atau lebih kecil dari $#abs(v)#$?"),
    (r"Benda bergerak ke arah #s:'negatif' if v>0 else 'positif'# dan #s:'makin cepat' if v*w>0 else 'melambat'#", "", r"Arah gerak ditentukan oleh tanda $v$, bukan tanda $a$."),
    (r"Benda bergerak ke arah #s:'negatif' if v>0 else 'positif'# dan #s:'melambat' if v*w>0 else 'makin cepat'#", "", r"Tanda $v$ memberi arahnya. Tanda $a$ dibandingkan dengan tanda $v$ untuk tahu makin cepat atau melambat.")],
   msg=r"Tanda $v$ memberi arah. Kalau $v$ dan $a$ setanda, benda makin cepat; kalau berlawanan, melambat.", v=[-9, -8, -6, 6, 7, 9], w=[-3, -2, 2, 3], first=dict(v=-8, w=-2))

node("t_throw", "Gerak benda yang dilempar tegak", "Vertical motion", "t_motion b_q_fac", 5.85, topic="higher")
lesson(r"Dengan percepatan gravitasi dibulatkan $10$ m/detik², tinggi benda adalah $s(t) = s_0 + v_0t - 5t^2$. Di titik tertinggi kecepatannya $0$. Saat menyentuh tanah tingginya $0$.",
       r"v(t) = v_0 - 10t \qquad a(t) = -10",
       trap=r"Memakai $s = 0$ untuk mencari titik tertinggi. $s = 0$ berarti di tanah; di puncak yang nol adalah $v$.")
q(r"Bola dilempar ke atas dari ketinggian $#d#$ m. Tingginya setelah $t$ detik adalah $s(t) = #d# + #10*m#t - 5t^2$ meter. Berapa tinggi maksimumnya (m)?", "d+5*m*m",
  {"m": ("", r"Itu waktunya, $t = #m#$ detik. Tingginya didapat dengan memasukkan $t$ itu ke $s(t)$."),
   "d": ("", r"Itu tinggi awal, saat $t = 0$."),
   "5*m*m": ("c_fn_eval", r"Itu kenaikannya dari titik lempar. Bola sudah mulai dari ketinggian $#d#$ m."),
   "d+10*m*m": ("c_fn_eval", r"Suku $-5t^2$ belum ikut dihitung di $t = #m#$.")},
  work=work(vals={"v(t)": "10*m-10*t", "s(t)": "d+10*m*t-5*t**2", "s(#m#)": "d+5*m*m"}),
  steps=[S("Kecepatan", l="v(t) =", a="10*m-10*t", skill="t_motion", ask=r"Berapa turunan $s(t)$?", why=r"Selama $v > 0$ bola masih naik."),
         S("Kapan di puncak", r"#10*m# - 10t = 0 \;\Rightarrow\; t = #m#", "b_eq2", r"Di puncak bola berhenti sesaat: berhenti naik, belum turun.", ask=r"Berapa kecepatannya di titik tertinggi, dan kapan itu?"),
         S("Hitung tingginya", l="s(#m#) =", line=r"s(#m#) = #d# + #10*m*m# - #5*m*m# = #d+5*m*m#", a="d+5*m*m", skill="c_fn_eval", ask=r"Berapa $s(#m#)$?", why=r"Waktu dimasukkan ke rumus tinggi, bukan ke rumus kecepatan.")],
  m="1..5", d=[2, 10, 15, 20, 25, 40], where="5*m*m!=d and m!=d", first=dict(m=2, d=15))
q(r"Batu dilempar ke atas dari tepi tebing. Tingginya di atas permukaan laut $s(t) = #5*w*w-10*m*w# + #10*m#t - 5t^2$ meter setelah $t$ detik. Dengan laju berapa (m/detik) batu itu mengenai laut?", "10*w-10*m",
  {"10*m-10*w": ("a_abs", r"Itu kecepatannya, dengan tanda yang menunjukkan arah ke bawah. Laju adalah nilai mutlaknya."),
   "10*m": ("", r"Itu laju saat dilempar, $t = 0$. Kapan batu itu mencapai laut?"),
   "w": ("", r"Itu waktunya. Masukkan ke $v(t)$."), "0": ("", r"Laju $0$ hanya terjadi di titik tertinggi. Tepat sebelum mengenai laut batu masih bergerak.")},
  work=work(vals={"v(t)": "10*m-10*t", "v(#w#)": "10*m-10*w"}),
  steps=[S("Kapan sampai di laut", r"#5*w*w-10*m*w# + #10*m#t - 5t^2 = 0 \;\Rightarrow\; -5(t - #w#)(t #+w-2*m#) = 0", "b_q_fac", r"Tinggi $0$ berarti di permukaan laut. Yang dipakai $t = #w#$, karena waktu harus positif.", ask=r"Berapa $s$ di permukaan laut, dan $t$ mana yang memenuhinya?"),
         S("Kecepatan", l="v(t) =", a="10*m-10*t", skill="t_motion", ask=r"Berapa turunan $s(t)$?", why="Turunan posisi."),
         S("Kecepatan saat itu", l="v(#w#) =", a="10*m-10*w", skill="t_at", ask=r"Berapa $v(#w#)$?", why="Negatif, karena batunya bergerak turun."),
         S("Laju", l=r"|v(#w#)| =", a="10*w-10*m", skill="a_abs", ask="Apa bedanya laju dengan kecepatan?", why="Laju tidak punya tanda.")],
  m="1..4", w="3..7", where="w>2*m and w!=10*m", first=dict(m=1, w=4))
mc(r"Bola dilempar tegak ke atas tanpa hambatan udara. Gunakan $g=10$ m/detik². Di titik tertinggi, bagaimana $v$ dan $a$ (arah atas positif)?", r"$v = 0$ dan $a = -10$ m/detik²",
   [(r"$v = 0$ dan $a = 0$", "t_motion", r"Kalau $a = 0$, kecepatannya tidak berubah dan bola akan diam di sana selamanya."),
    (r"$v = -10$ m/detik dan $a = 0$", "t_motion", r"$v = -10$ m/detik berarti bola sudah turun. Di puncak bola berhenti sesaat."),
    (r"$v > 0$ dan $a = -10$ m/detik²", "t_motion", r"Percepatannya benar. Tetapi kalau $v > 0$, bola masih naik, jadi belum di puncak.")],
   msg=r"Kecepatannya sedang berganti tanda dari positif ke negatif, jadi tepat di puncak $v = 0$. Percepatannya tetap $-10$ sepanjang gerak.")

# ====================================================================
# Turunan implisit (implicit)
# ====================================================================
node("t_yofx", "y bergantung pada x", "y depends on x", "t_chain t_prod", 5.75, topic="implicit")
lesson(r"Pada bagian kurva yang dapat ditulis sebagai $y=f(x)$, kita bisa menurunkan $y^3$ sebagai komposisi meski rumus $f$ belum diketahui. Setiap kali $y$ diturunkan terhadap $x$, aturan rantai memunculkan $\dfrac{dy}{dx}$.",
       r"\frac{d}{dx}\,x^3 = 3x^2 \qquad \frac{d}{dx}\,y^3 = 3y^2\,\frac{dy}{dx} \qquad \frac{d}{dx}(xy) = y + x\,\frac{dy}{dx}",
       ex=3, trap=r"Menulis $\dfrac{d}{dx}y^3 = 3y^2$. Itu turunan terhadap $y$, padahal yang diminta terhadap $x$.")
match(r"Turunkan terhadap $x$, dengan $y$ fungsi dari $x$. Pasangkan.", [(r"$x^{#n#}$", r"$#n#x^{#n-1#}$"), (r"$y^{#n#}$", r"$#n#y^{#n-1#}\,y'$"), (r"$#n#xy$", r"$#n#y + #n#x\,y'$"), (r"$#n#y$", r"$#n#\,y'$")], [r"$#n#y^{#n-1#}$"],
      msg=r"Hanya suku yang memuat $y$ yang menghasilkan $y'$. $#n#xy$ adalah hasil kali $x$ dan $y$, jadi ada dua bagian.", n="3..14")
mc(r"$y$ adalah fungsi dari $x$. Apa hasil $\dfrac{d}{dx}\big(#s:t[0]#\big)$?", r"$#s:t[1]#\,y'$",
   [(r"$#s:t[1]#$", "t_chain", r"Itu turunan terhadap $y$. Karena $y$ sendiri berubah menurut $x$, masih ada satu faktor lagi."),
    (r"$#s:t[2]#$", "t_notation", r"$y$ tidak boleh diganti $x$. $y$ adalah fungsi lain, walaupun bergantung pada $x$."),
    (r"$0$, karena tidak ada $x$", "b_param", r"$y$ bukan konstanta. Pada kurva, $y$ ikut berubah kalau $x$ berubah.")],
   msg=r"Luarnya diturunkan terhadap $y$, lalu dikali turunan $y$ terhadap $x$, yaitu $y'$.",
   t=[("y^2", "2y", "2x"), ("y^3", "3y^2", "3x^2"), ("y^4", "4y^3", "4x^3"), ("y^5", "5y^4", "5x^4"), (r"\sin y", r"\cos y", r"\cos x"), (r"\cos y", r"-\sin y", r"-\sin x"), (r"\tan y", r"\sec^2 y", r"\sec^2 x"), ("6y^2", "12y", "12x"), ("2y^3", "6y^2", "6x^2"), (r"\sin(3y)", r"3\cos(3y)", r"3\cos(3x)"), ("7y", "7", "7x"), (r"3\cos y", r"-3\sin y", r"-3\sin x")])
q(r"$y$ adalah fungsi dari $x$, dan $\dfrac{d}{dx}\big(#s:t[0]#\big) = A + B\,y'$. Tentukan $A$ dan $B$.", ["m*x**(m-1)*y**n", "n*x**m*y**(n-1)"],
  {"0": ("t_prod", r"Ini hasil kali dua faktor. Bagian yang menurunkan faktor $x$ tidak memuat $y'$: itulah $A$."),
   "n*x**m*y**(n-1)": ("", r"Tertukar. $y'$ muncul dari faktor $y$, jadi bagian ini adalah $B$."),
   "m*x**(m-1)": ("t_prod", r"Saat faktor $x$ diturunkan, faktor $y$ dibiarkan, tidak hilang.")},
  labels=["$A =$", "$B =$"], form="any", let={"m": "t[1]", "n": "t[2]"},
  work=work(vals={"A": "m*x**(m-1)*y**n", "B": "n*x**m*y**(n-1)"}),
  steps=[S("Turunkan faktor x", l="A =", a="m*x**(m-1)*y**n", skill="t_prod", ask=r"Berapa turunan faktor $x$, dengan faktor $y$ dibiarkan?", why=r"Bagian pertama aturan hasil kali. Belum ada $y'$ di sini."),
         S("Turunkan faktor y", r"#x**m# \cdot \dfrac{d}{dx}(#y**n#) = #x**m# \cdot #n*y**(n-1)#\,y'", "t_chain", r"$y$ bergantung pada $x$, jadi aturan rantai memunculkan $y'$.", ask=r"Berapa turunan faktor $y$ terhadap $x$?"),
         S("Baca B", l="B =", a="n*x**m*y**(n-1)", ask=r"Apa yang mengalikan $y'$?", why=r"Semua yang berdiri di depan $y'$.")],
  t=[(tex(SYM["x"] ** m * SYM["y"] ** n), sp.Integer(m), sp.Integer(n)) for m in (1, 2, 3, 4) for n in (1, 2, 3, 4)], first=dict(t=("x^{2} y^{3}", sp.Integer(2), sp.Integer(3))))

node("t_implicit", "Turunan implisit", "Implicit differentiation", "t_yofx b_formula2 b_fac_common", 5.9, topic="implicit")
lesson(r"Turunkan kedua ruas terhadap $x$, dengan ingat bahwa $y$ bergantung pada $x$. Kumpulkan semua suku yang memuat $y'$ di satu ruas, keluarkan $y'$, lalu bagi. $y$ tidak perlu dinyatakan dalam $x$ dulu.",
       r"y^2 + 2y = x^2 \;\Rightarrow\; 2y\,y' + 2y' = 2x \;\Rightarrow\; y' = \frac{x}{y + 1}",
       trap=r"$\dfrac{dy}{dx}$ bukan $\dfrac{y}{x}$. Ia adalah satu lambang yang dicari dengan menurunkan persamaannya.")
q(r"Tentukan $\dfrac{dy}{dx}$ untuk kurva $#y**2+a*y# = #b*x**2#$.", "2*b*x/(2*y+a)",
  {"y/x": ("t_notation", r"$\dfrac{dy}{dx}$ adalah satu lambang: kemiringan kurvanya. Cari dulu rumusnya dengan menurunkan kedua ruas."),
   "2*b*x-2*y-a": ("t_yofx", r"$y'$ seharusnya muncul di setiap suku yang memuat $y$: turunan $y^2$ adalah $2y\,y'$, turunan $#a#y$ adalah $#a#y'$."),
   "(2*b*x-a)/(2*y)": ("t_yofx", r"Turunan $y^2$ sudah benar. Turunan $#a#y$ terhadap $x$ juga memuat $y'$."),
   "2*b*x/(2*y)+2*b*x/a": ("b_rat_split", r"$\dfrac{p}{q + r}$ tidak sama dengan $\dfrac{p}{q} + \dfrac{p}{r}$. Biarkan penyebutnya utuh."),
   "(2*y+a)/(2*b*x)": ("b_formula2", r"Terbalik. Dari $y'(2y + #a#) = #2*b*x#$, bagi kedua ruas dengan $2y + #a#$.")},
  labels=[r"$\dfrac{dy}{dx} =$"], form="any", work=work(curve="y**2+a*y-b*x**2"),
  steps=[S("Turunkan kedua ruas", r"2y\,y' + #a#y' = #2*b*x#", "t_yofx", r"Suku yang memuat $y$ menghasilkan faktor $y'$, karena $y$ bergantung pada $x$.", ask=r"Berapa turunan $y^2$, $#a#y$, dan $#b*x**2#$ terhadap $x$?"),
         S("Keluarkan y′", r"y'(2y + #a#) = #2*b*x#", "b_formula2", r"$y'$ adalah faktor di kedua suku ruas kiri.", ask=r"Faktor apa yang sama di kedua suku ruas kiri?"),
         S("Bagi", l="y' =", a="2*b*x/(2*y+a)", skill="b_formula2", ask=r"Bagaimana $y'$ dibuat sendirian?", why=r"Hasilnya memuat $x$ dan $y$. Itu wajar: satu nilai $x$ bisa punya lebih dari satu titik pada kurva.")],
  a=[2, 3, 4, 5, 6, 7, 8], b="1..4", first=dict(a=4, b=1))
q(r"Tentukan $\dfrac{dy}{dx}$ untuk kurva $#a*x**2+b*y**2# = #c#$.", "-a*x/(b*y)",
  {"y/x": ("t_notation", r"$\dfrac{dy}{dx}$ adalah satu lambang: kemiringan kurvanya. Cari dulu rumusnya dengan menurunkan kedua ruas."),
   "a*x/(b*y)": ("b_eq2", r"Hampir. Saat $#2*a#x$ dipindah ke ruas kanan, tandanya berubah."),
   "-b*y/(a*x)": ("b_formula2", r"Terbalik. Dari $#2*b#y\,y' = -#2*a#x$, bagi dengan yang mengalikan $y'$."),
   "(c-2*a*x)/(2*b*y)": ("t_pow", r"Ruas kanan juga diturunkan: $#c#$ adalah bilangan tetap."),
   "-2*a*x-2*b*y": ("t_yofx", r"Turunan $#b*y**2#$ terhadap $x$ memuat $y'$, karena $y$ bergantung pada $x$.")},
  labels=[r"$\dfrac{dy}{dx} =$"], form="any", work=work(curve="a*x**2+b*y**2-c"),
  steps=[S("Turunkan kedua ruas", r"#2*a*x# + #2*b*y#\,y' = 0", "t_yofx", r"Ruas kanan bilangan tetap, jadi turunannya $0$.", ask=r"Berapa turunan tiap suku, termasuk ruas kanan?"),
         S("Pindahkan suku tanpa y′", r"#2*b*y#\,y' = #-2*a*x#", "b_eq2", r"Yang tinggal di kiri hanya suku yang memuat $y'$.", ask=r"Suku mana yang tidak memuat $y'$?"),
         S("Bagi", l="y' =", a="-a*x/(b*y)", skill="b_rat_simp", ask=r"Dibagi apa supaya $y'$ sendirian?", why=r"Faktor $2$ habis dicoret.")],
  a=[1, 2, 3, 4, 9], b=[1, 2, 3, 4, 5], c=[12, 16, 20, 36], where="gcd(a,b)==1", first=dict(a=4, b=1, c=20))
q(r"Tentukan $\dfrac{dy}{dx}$ untuk kurva $x^2 + #k*x*y# + y^2 = #c#$.", "-(2*x+k*y)/(k*x+2*y)",
  {"y/x": ("t_notation", r"$\dfrac{dy}{dx}$ adalah satu lambang: kemiringan kurvanya. Cari dulu rumusnya dengan menurunkan kedua ruas."),
   "-2*x/(k*x+2*y)": ("t_prod", r"$#k*x*y#$ adalah hasil kali. Bagian $#k#y$ dari menurunkan $x$ belum ada."),
   "-(2*x+k*y)/(2*y)": ("t_prod", r"$#k*x*y#$ adalah hasil kali. Bagian $#k#x\,y'$ dari menurunkan $y$ belum ada."),
   "-2*x/(k+2*y)": ("t_prod", r"Turunan $#k*x*y#$ bukan $#k#\,y'$. $x$ dan $y$ adalah dua faktor: pakai aturan hasil kali."),
   "(2*x+k*y)/(k*x+2*y)": ("b_eq2", r"Hampir. Suku tanpa $y'$ dipindah ke ruas kanan, jadi tandanya berubah.")},
  labels=[r"$\dfrac{dy}{dx} =$"], form="any", work=work(curve="x**2+k*x*y+y**2-c"),
  steps=[S("Turunkan suku hasil kali", r"\dfrac{d}{dx}(#k*x*y#) = #k#y + #k#x\,y'", "t_yofx", r"Dua faktor yang sama-sama berubah: aturan hasil kali.", ask=r"Berapa turunan $#k*x*y#$ terhadap $x$?"),
         S("Turunkan kedua ruas", r"2x + #k#y + #k#x\,y' + 2y\,y' = 0", "t_yofx", r"Turunan $y^2$ adalah $2y\,y'$ dan turunan $#c#$ adalah $0$.", ask="Bagaimana persamaannya setelah semua suku diturunkan?"),
         S("Kumpulkan y′", r"y'(#k#x + 2y) = -(2x + #k#y)", "b_formula2", r"Suku dengan $y'$ di kiri, sisanya di kanan dengan tanda berubah.", ask=r"Suku mana yang memuat $y'$?"),
         S("Bagi", l="y' =", a="-(2*x+k*y)/(k*x+2*y)", skill="b_formula2", ask=r"Dibagi apa supaya $y'$ sendirian?", why=r"Tidak ada faktor bersama, jadi tidak ada yang dicoret.")],
  k=[3, 4, 5, 6, 7], c=[5, 9, 11, 19, 31], first=dict(k=3, c=11))
q(r"Tentukan $\dfrac{dy}{dx}$ untuk kurva $#a#y + \sin y = x^{#n#}$.", "n*x**(n-1)/(a+cos(y))",
  {"n*x**(n-1)-a-cos(y)": ("t_yofx", r"Turunan $#a#y$ dan $\sin y$ terhadap $x$ masing-masing memuat $y'$."),
   "(n*x**(n-1)-cos(y))/a": ("t_yofx", r"Turunan $\sin y$ terhadap $x$ adalah $\cos y$ dikali $y'$."),
   "n*x**(n-1)/(a+cos(x))": ("t_input", r"Masukan $\cos$ tetap $y$, sama seperti pada $\sin y$."),
   "n*x**(n-1)/(a-cos(y))": ("t_sincos", r"Hampir. Berapa turunan $\sin$, termasuk tandanya?")},
  labels=[r"$\dfrac{dy}{dx} =$"], form="any", work=work(curve="a*y+sin(y)-x**n"),
  steps=[S("Turunkan kedua ruas", r"#a#y' + \cos y \cdot y' = #n*x**(n-1)#", "t_yofx", r"$\sin y$ adalah komposisi: luar $\sin$, dalam $y$, dan turunan $y$ adalah $y'$.", ask=r"Berapa turunan $\sin y$ terhadap $x$?"),
         S("Keluarkan y′", r"y'(#a# + \cos y) = #n*x**(n-1)#", "b_formula2", r"$y'$ adalah faktor di kedua suku ruas kiri.", ask="Faktor apa yang sama di ruas kiri?"),
         S("Bagi", l="y' =", a="n*x**(n-1)/(a+cos(y))", skill="b_formula2", ask=r"Dibagi apa supaya $y'$ sendirian?", why=r"Persamaan ini tidak bisa diselesaikan untuk $y$, tetapi $y'$ tetap bisa dicari.")],
  a="2..6", n="2..5", first=dict(a=2, n=2))
order(r"Urutkan langkah mencari $y'$ untuk kurva $x^2 + #k#xy = y^3$. Satu baris tidak dipakai.",
      [r"$2x + #k#y + #k#x\,y' = 3y^2\,y'$", r"$2x + #k#y = 3y^2\,y' - #k#x\,y'$", r"$2x + #k#y = y'(3y^2 - #k#x)$", r"$y' = \dfrac{2x + #k#y}{3y^2 - #k#x}$"], [r"$2x + #k#\,y' = 3y^2\,y'$"],
      msg=r"Turunkan, kumpulkan $y'$ di satu ruas, keluarkan, bagi. Baris yang tidak dipakai menurunkan $#k#xy$ seolah-olah $x$ bilangan tetap $1$.", k="2..13")

node("t_imp_at", "Kemiringan kurva implisit di satu titik", "Slope of an implicit curve at a point", "t_implicit t_tangent b_rad_mul", 5.95, topic="implicit")
lesson(r"Cari dulu rumus $y'$, yang biasanya memuat $x$ dan $y$. Setelah itu baru masukkan kedua koordinat titiknya. Koordinat titik memberi tahu di mana, persamaan kurva memberi tahu seberapa miring.",
       r"\text{kurva} \;\to\; y' = \ldots \;\to\; \text{masukkan } (x_0, y_0)",
       trap=r"Membagi koordinatnya. Di $(3, 4)$ pada $x^2 + y^2 = 25$, $\dfrac{4}{3}$ adalah kemiringan jari-jari, bukan kemiringan garis singgungnya.")
q(r"Titik $\left(#sqrt(c*c+2*k*c)#, #c#\right)$ ada pada kurva $#y**2+2*k*y# = x^2$. Berapa $\dfrac{dy}{dx}$ di titik itu?", "sqrt(c*c+2*k*c)/(c+k)",
  {"c/sqrt(c*c+2*k*c)": ("t_notation", r"Itu $y$ dibagi $x$. $\dfrac{dy}{dx}$ adalah satu lambang: kemiringan kurva di titik itu. Cari dulu rumusnya dengan menurunkan kedua ruas."),
   "Rational(c*c+2*k*c,c+k)": ("b_rad_mul", r"Yang dimasukkan $x^2$, padahal rumusnya memuat $x$."),
   "sqrt(c*c+2*k*c)/c": ("t_yofx", r"Turunan $#2*k#y$ terhadap $x$ juga memuat $y'$, jadi penyebutnya bukan $y$ saja."),
   "2*sqrt(c*c+2*k*c)": ("t_yofx", r"Itu turunan ruas kanan saja. Ruas kiri juga harus diturunkan.")},
  form="any", work=work(curve="y**2+2*k*y-x**2"),
  steps=[S("Turunkan kedua ruas", r"2y\,y' + #2*k#y' = 2x", "t_yofx", r"$y$ bergantung pada $x$, jadi setiap suku $y$ menghasilkan $y'$.", ask="Berapa turunan tiap suku terhadap $x$?"),
         S("Selesaikan untuk y′", l="y' =", a="x/(y+k)", skill="t_implicit", ask=r"Bagaimana $y'$ dibuat sendirian?", why=r"$y'(2y + #2*k#) = 2x$, lalu bagi dan coret $2$."),
         S("Baru masukkan titiknya", l=r"y'(P) =", line=r"y' = \dfrac{#sqrt(c*c+2*k*c)#}{#c# + #k#} = #sqrt(c*c+2*k*c)/(c+k)#", a="sqrt(c*c+2*k*c)/(c+k)", skill="t_at", ask=r"Berapa nilainya di $x = #sqrt(c*c+2*k*c)#$, $y = #c#$?", why=r"Kedua koordinat dimasukkan paling akhir.")],
  c="1..4", k="1..5", where="int((c*c+2*k*c)**.5+.5)**2!=c*c+2*k*c", first=dict(c=1, k=1))
_xy = [(3, -1), (5, -1), (4, 1), (1, 4), (1, 1), (3, 0), (0, 2), (5, -2), (-1, 3), (-1, -1), (2, 5), (5, 2), (-1, 5), (-3, 1)]
_xy = [tuple(map(sp.Integer, t)) for t in _xy]
q(r"Tentukan persamaan garis singgung kurva $x^2 + xy + y^2 = #u[0]**2+u[0]*u[1]+u[1]**2#$ di titik $(#u[0]#, #u[1]#)$.", "-Rational(2*u[0]+u[1],u[0]+2*u[1])*(x-u[0])+u[1]",
  {"Rational(2*u[0]+u[1],u[0]+2*u[1])*(x-u[0])+u[1]": ("b_eq2", r"Titiknya benar. Periksa tanda kemiringannya: suku tanpa $y'$ dipindah ke ruas kanan."),
   "-Rational(2*u[0]+u[1],u[0]+2*u[1])*x+u[1]": ("c_line_pt", r"Kemiringannya benar. Coba masukkan $x = #u[0]#$: apakah garismu melewati titiknya?")},
  labels=["$y =$"], form="any", work=work(curve="x**2+x*y+y**2-(u[0]**2+u[0]*u[1]+u[1]**2)"),
  steps=[S("Turunkan kedua ruas", r"2x + y + x\,y' + 2y\,y' = 0", "t_yofx", r"$xy$ hasil kali: turunannya $y + x\,y'$.", ask=r"Berapa turunan tiap suku, termasuk $xy$?"),
         S("Selesaikan untuk y′", l="y' =", a="-(2*x+y)/(x+2*y)", skill="t_implicit", ask=r"Bagaimana $y'$ dibuat sendirian?", why=r"$y'(x + 2y) = -(2x + y)$."),
         S("Kemiringan di titik itu", l="m =", a="-Rational(2*u[0]+u[1],u[0]+2*u[1])", skill="b_eval_neg", ask=r"Berapa $y'$ di $(#u[0]#, #u[1]#)$?", why=r"$2x + y = #2*u[0]+u[1]#$ dan $x + 2y = #u[0]+2*u[1]#$."),
         S("Tulis garisnya", l="y =", a="-Rational(2*u[0]+u[1],u[0]+2*u[1])*(x-u[0])+u[1]", skill="c_line_pt", ask="Garis lewat titik itu dengan kemiringan itu: apa persamaannya?", why=r"$y = #u[1]# + m\,(x #+-u[0]#)$.")],
  u=_xy, first=dict(u=_xy[0]))
graph(r"Titik $P(#u[0]#, #u[1]#)$ ada pada lingkaran $x^2 + y^2 = 25$. Hitung $\dfrac{dy}{dx}$ di $P$, lalu putar garisnya sampai kemiringannya tepat.",
      dict(x=(-7, 7), y=(-7, 7), fns=("u[2]*sqrt(25-x**2)", "-u[2]*sqrt(25-x**2)"), pts=(("u[0]", "u[1]", "P"),)), dict(t="slope", at="u[0]", ok="-Rational(u[0],u[1])", tol=.12),
      msg=r"$2x + 2y\,y' = 0$, jadi $y' = -\dfrac{x}{y} = #-Rational(u[0],u[1])#$. Garis singgung tegak lurus dengan jari-jari ke $P$, yang kemiringannya $#Rational(u[1],u[0]) if u[0] else 0#$.",
      u=[(a, b, 1 if b > 0 else -1) for a in (3, -3, 4, -4) for b in ((4, -4) if abs(a) == 3 else (3, -3))], first=dict(u=(3, 4, 1)))
flaw(r"Seorang teman memeriksa apakah $(\sqrt{#a#}, #c#)$ ada pada kurva $y^2 + #Rational(a-c*c,c)#y = x^2$. Ketuk baris pertama yang salah.",
     [r"\text{ruas kiri} = #c#^2 + #Rational(a-c*c,c)# \cdot #c# = #a#", r"\text{ruas kanan} = (\sqrt{#a#})^2 = #a*a#", r"#a# = #a*a#", r"\text{jadi titiknya ada pada kurva}"], 1, r"\text{ruas kanan} = (\sqrt{#a#})^2 = #a#", tag="b_rad_mul",
     msg=r"$(\sqrt{#a#})^2 = #a#$. Baris $#a# = #a*a#$ jelas salah: tanda $=$ berarti kedua ruas bernilai sama, jadi baris seperti itu adalah tanda untuk memeriksa langkah sebelumnya.",
     a=[3, 5, 6, 7, 8, 10, 11, 12, 13, 15], c=[1, 2, 3], where="(a-c*c)%c==0 and a-c*c>c", first=dict(a=3, c=1))

node("t_implicit2", "Turunan kedua secara implisit", "Second derivative by implicit differentiation", "t_implicit t_high t_quot b_rat_complex", 6.0, topic="implicit")
lesson(r"Turunkan rumus $y'$ sekali lagi terhadap $x$. $y$ masih bergantung pada $x$, jadi $y'$ muncul lagi; ganti dengan rumus yang sudah didapat. Kalau yang diminta nilai di satu titik, masukkan bilangannya setelah turunan kedua selesai.",
       r"y'' = \frac{d}{dx}(y') \quad \text{lalu ganti } y' \text{ dengan rumusnya}",
       trap=r"$y''$ bukan $(y')^2$, dan penyebut yang memuat $y$ bukan bilangan tetap.")
q(r"Pada kurva $#y**2+2*k*y# = x^2$ berlaku $y' = \dfrac{x}{y + #k#}$. Berapa $y''$ di titik $\left(#sqrt(c*c+2*k*c)#, #c#\right)$?", "Rational(k*k,(c+k)**3)",
  {"Rational(c*c+2*k*c,(c+k)**2)": ("t_high", r"Itu $(y')^2$. $y''$ adalah turunan dari $y'$."),
   "Rational(c*c,c*c+2*k*c)": ("t_notation", r"Itu $\dfrac{y^2}{x^2}$. $\dfrac{d^2y}{dx^2}$ adalah satu lambang: turunan dari $y'$."),
   "Rational(1,c+k)": ("t_yofx", r"Penyebut $y + #k#$ dianggap tetap. $y$ juga berubah, jadi pakai aturan hasil bagi."),
   "(c+k-sqrt(c*c+2*k*c))/(c+k)**2": ("t_yofx", r"Turunan $y + #k#$ adalah $y'$, bukan $1$."),
   "Rational((c+k)**2+c*c+2*k*c,(c+k)**3)": ("t_quot", r"Pada hasil bagi, kedua bagian dikurangkan.")},
  work=work(curve="y**2+2*k*y-x**2"),
  steps=[S("Turunkan y′", r"y'' = \dfrac{1 \cdot (y + #k#) - x \cdot y'}{(y + #k#)^2}", "t_quot", r"Turunan $x$ adalah $1$, turunan $y + #k#$ adalah $y'$.", ask=r"Bagaimana aturan hasil bagi untuk $\dfrac{x}{y + #k#}$?"),
         S("Nilai di titik itu", r"y + #k# = #c+k#, \quad x \cdot y' = x \cdot \dfrac{x}{y + #k#} = \dfrac{#c*c+2*k*c#}{#c+k#}", "b_rad_mul", r"$x^2 = #c*c+2*k*c#$.", ask=r"Berapa $y + #k#$ dan $x \cdot y'$ di titik itu?"),
         S("Pembilang", l=r"\text{pembilang} =", line=r"\text{pembilang} = #c+k# - \dfrac{#c*c+2*k*c#}{#c+k#} = #Rational(k*k,c+k)#", a="Rational(k*k,c+k)", skill="a_fr_addint", ask="Berapa pembilangnya?", why=r"$\dfrac{#(c+k)**2# - #c*c+2*k*c#}{#c+k#}$."),
         S("Bagi", l="y'' =", line=r"y'' = \dfrac{#Rational(k*k,c+k)#}{#(c+k)**2#} = #Rational(k*k,(c+k)**3)#", a="Rational(k*k,(c+k)**3)", skill="a_fr_complex", ask=r"Dibagi $(y + #k#)^2$, berapa hasilnya?", why=r"$(y + #k#)^2 = #(c+k)**2#$.")],
  c="1..4", k="1..4", where="int((c*c+2*k*c)**.5+.5)**2!=c*c+2*k*c", first=dict(c=1, k=1))
q(r"Pada lingkaran $x^2 + y^2 = #r*r#$ berlaku $y' = -\dfrac{x}{y}$. Nyatakan $y''$ dalam $y$ saja.", "-r*r/y**3",
  {"-1/y": ("t_yofx", r"Penyebut $y$ dianggap tetap. $y$ juga berubah menurut $x$, jadi pakai aturan hasil bagi."),
   "r*r/y**3": ("a_neg_mul", r"Bentuknya benar. Periksa tanda minus di depan $\dfrac{x}{y}$."),
   "-r*r/y**2": ("b_rat_complex", r"Pembilangnya masih memuat penyebut $y$: $y + \dfrac{x^2}{y}$. Berapa pangkat $y$ setelah dirapikan?"),
   "(r*r-y*y)/y**2": ("t_high", r"Itu $(y')^2$. $y''$ adalah turunan dari $y'$.")},
  labels=["$y'' =$"], form="any", work=work(curve="x**2+y**2-r*r"),
  steps=[S("Turunkan y′", r"y'' = -\dfrac{1 \cdot y - x \cdot y'}{y^2}", "t_quot", r"Turunan $x$ adalah $1$, turunan $y$ adalah $y'$.", ask=r"Bagaimana aturan hasil bagi untuk $-\dfrac{x}{y}$?"),
         S("Ganti y′", r"y'' = -\dfrac{y + \dfrac{x^2}{y}}{y^2}", "t_implicit", r"$-x \cdot y' = -x \cdot \left(-\dfrac{x}{y}\right) = \dfrac{x^2}{y}$.", ask=r"Apa yang didapat kalau $y'$ diganti $-\dfrac{x}{y}$?"),
         S("Rapikan", r"y'' = -\dfrac{y^2 + x^2}{y^3}", "b_rat_complex", r"Kalikan pembilang dan penyebut dengan $y$.", ask="Dikalikan apa supaya pecahan bertingkatnya hilang?"),
         S("Pakai persamaan kurva", l="y'' =", a="-r*r/y**3", skill="b_formula", ask=r"Berapa $x^2 + y^2$ pada kurva ini?", why=r"Di setiap titik kurva, $x^2 + y^2 = #r*r#$.")],
  r="2..13", first=dict(r=5))
flaw(r"Pada kurva $#a#x^2 - y^2 = #b#$ berlaku $y' = \dfrac{#a#x}{y}$. Ketuk baris pertama yang salah dalam mencari $y''$.",
     [r"y'' = \dfrac{d}{dx}\left(\dfrac{#a#x}{y}\right)", r"= \dfrac{#a# \cdot y - #a#x \cdot 1}{y^2}", r"= \dfrac{#a#(y - x)}{y^2}"], 1, r"= \dfrac{#a# \cdot y - #a#x \cdot y'}{y^2}", tag="t_yofx",
     msg=r"Turunan $y$ terhadap $x$ adalah $y'$, bukan $1$. Setelah itu ganti $y'$ dengan $\dfrac{#a#x}{y}$.", a="2..5", b=[2, 3, 4, 6, 8], first=dict(a=2, b=4))

# ====================================================================
# Laju yang berkaitan (related)
# ====================================================================
node("t_rel_setup", "Menerjemahkan soal laju", "Translating a rates problem", "t_idea t_notation c_model", 5.5, topic="related")
lesson(r"Setiap “bertambah sekian per detik” adalah turunan terhadap $t$. Tulis dua daftar: yang diketahui dan yang ditanya, masing-masing sebagai turunan. Besaran yang mengecil punya turunan negatif.",
       r"\text{“jari-jari bertambah 2 cm/detik”} \;\to\; \frac{dr}{dt} = 2",
       trap=r"Mencampur nilai dengan laju. “Saat jari-jarinya $5$ cm” adalah $r = 5$, bukan $\dfrac{dr}{dt} = 5$.")
match(r"Sebuah balon berbentuk bola. Pasangkan kalimat dengan lambangnya ($V$ volume, $r$ jari-jari, $t$ detik).",
      [(r"jari-jarinya bertambah $#a#$ cm per detik", r"$\dfrac{dr}{dt} = #a#$"), (r"udara keluar $#a#$ cm³ per detik", r"$\dfrac{dV}{dt} = -#a#$"), (r"saat jari-jarinya $#a#$ cm", r"$r = #a#$"), (r"seberapa cepat volumenya berubah?", r"$\dfrac{dV}{dt} = \,?$")], [r"$\dfrac{dr}{dt} = -#a#$"],
      steps=[S("Bedakan nilai dan laju", r"r=#a#,\qquad \frac{dr}{dt}=#a#", ask="Apa beda satuan cm dan cm per detik?", why=r"Yang pertama menyatakan ukuran pada satu saat, yang kedua menyatakan pertambahannya per satuan waktu."),
             S("Baca arah perubahan", r"\frac{dV}{dt}=-#a#", ask="Apa yang terjadi pada volume ketika udara keluar?", why=r"Volume berkurang, sehingga laju perubahannya negatif.")],
      msg=r"Kata “per detik” menandakan turunan terhadap $t$. Udara keluar berarti volumenya mengecil, jadi turunannya negatif.", a="2..14")
_rs = [("Kedalaman air di bak turun $%s$ cm per menit.", r"\dfrac{dh}{dt}", "-", "h", "kedalaman", (2, 3, 5)), ("Sisi persegi bertambah $%s$ cm per detik.", r"\dfrac{ds}{dt}", "", "s", "panjang sisi", (2, 3, 4)),
       ("Mobil mendekati rumahmu dengan laju $%s$ km/jam. $x$ adalah jaraknya dari rumahmu.", r"\dfrac{dx}{dt}", "-", "x", "jarak", (40, 60, 80)), ("Bola salju mencair sehingga volumenya berkurang $%s$ cm³ per menit.", r"\dfrac{dV}{dt}", "-", "V", "volume", (6, 8, 10)),
       ("Balon udara naik $%s$ m per detik. $y$ adalah ketinggiannya.", r"\dfrac{dy}{dt}", "", "y", "ketinggian", (3, 4, 6))]
_rs = [(t % n, d, s, v, w, n, "" if s else "-") for t, d, s, v, w, ns in _rs for n in ns]
mc(r"#s:t[0]# Bagaimana ini ditulis sebagai turunan?", r"$#s:t[1]# = #s:t[2]##t[5]#$",
   [(r"$#s:t[1]# = #s:t[6]##t[5]#$", "", r"Besaran dan lajunya sudah benar. Apakah #s:t[4]#nya membesar atau mengecil?"),
    (r"$#s:t[3]# = #t[5]#$", "t_notation", r"Itu nilai #s:t[4]#nya pada satu saat. Kalimatnya bercerita tentang seberapa cepat ia berubah."),
    (r"$#s:t[1]# = #s:t[2]##t[5]#t$", "t_idea", r"Lajunya tetap $#t[5]#$ per satuan waktu, tidak bertambah menurut $t$.")],
   msg=r"Laju berarti turunan terhadap $t$. Tandanya positif kalau besarannya membesar, negatif kalau mengecil.", t=_rs)
mc(r"Tangga sepanjang $#L#$ m bersandar pada dinding, dan kakinya bergeser menjauh. Bilangan mana yang boleh dimasukkan sebelum menurunkan?", r"Panjang tangga, $#L#$ m, karena tidak berubah",
   [(r"Jarak kaki tangga ke dinding pada saat yang ditanya", "t_at", r"Jarak itu terus berubah. Kalau diganti bilangan sekarang, turunannya menjadi $0$."),
    (r"Tinggi ujung atas tangga pada saat yang ditanya", "t_at", r"Tinggi itu terus berubah. Kalau diganti bilangan sekarang, turunannya menjadi $0$."),
    (r"Semua bilangan di soal, supaya hitungannya lebih ringan", "t_at", r"Yang berubah tidak boleh diganti bilangan dulu, karena turunan bilangan adalah $0$. Yang mana yang tetap?")],
   msg=r"Yang tetap sepanjang waktu boleh diganti bilangan sejak awal. Yang berubah harus tetap berupa huruf sampai selesai diturunkan.", L="3..14")
order(r"Urutkan langkah menyelesaikan soal laju yang berkaitan. Satu langkah tidak dipakai.",
      ["Gambar, lalu beri nama besaran yang berubah", "Tulis laju yang diketahui dan yang ditanya sebagai turunan terhadap $t$", "Tulis persamaan yang menghubungkan besaran-besaran itu setiap saat", "Turunkan kedua ruas terhadap $t$", "Masukkan nilai pada saat yang ditanya, lalu selesaikan"], ["Masukkan nilai pada saat itu ke persamaan, lalu turunkan hasilnya"],
      msg=r"Nilai pada satu saat dimasukkan paling akhir. Persamaannya harus berlaku setiap saat supaya bisa diturunkan terhadap $t$.")

node("t_rel_diff", "Menurunkan hubungan terhadap waktu", "Differentiating a relation with respect to time", "t_yofx t_rel_setup", 5.9, topic="related")
lesson(r"Semua besaran di persamaannya bergantung pada $t$, walaupun $t$ tidak tertulis. Jadi setiap huruf diturunkan dengan aturan rantai dan menghasilkan turunannya sendiri terhadap $t$.",
       r"A = \pi r^2 \;\Rightarrow\; \frac{dA}{dt} = 2\pi r \cdot \frac{dr}{dt}",
       trap=r"Berhenti di $2\pi r$. Itu $\dfrac{dA}{dr}$: laju luas terhadap jari-jari, bukan terhadap waktu.")
_rel = [(r"V = \dfrac{4}{3}\pi r^3", "V", "r", "4*pi*r**2", "Rational(4,3)*pi*r**3", "luas permukaan bola"), (r"A = \pi r^2", "A", "r", "2*pi*r", "pi*r**2", ""), (r"A = 4\pi r^2", "A", "r", "8*pi*r", "4*pi*r**2", ""), (r"V = s^3", "V", "s", "3*s**2", "s**3", ""), (r"A = 6s^2", "A", "s", "12*s", "6*s**2", ""), (r"A = s^2", "A", "s", "2*s", "s**2", ""),
        (r"V = \dfrac{\pi}{12}h^3", "V", "h", "pi*h**2/4", "pi*h**3/12", ""), (r"V = 5\pi r^2", "V", "r", "10*pi*r", "5*pi*r**2", ""), (r"A = \dfrac{\sqrt{3}}{4}s^2", "A", "s", "sqrt(3)*s/2", "sqrt(3)*s**2/4", ""), (r"V = \dfrac{2}{3}\pi r^3", "V", "r", "2*pi*r**2", "Rational(2,3)*pi*r**3", ""), (r"P = \dfrac{60}{V}", "P", "V", "-60/V**2", "60/V", ""), (r"y = \sqrt{x}", "y", "x", "1/(2*sqrt(x))", "sqrt(x)", ""), (r"V = \dfrac{\pi}{27}h^3", "V", "h", "pi*h**2/9", "pi*h**3/27", "")]
_rel = [(a, b, c, sp.sympify(d, locals=SYM), sp.sympify(e, locals=SYM), SYM[c]) for a, b, c, d, e, _ in _rel]
q(r"Diketahui $#s:u[0]#$, dan keduanya berubah menurut waktu. Kalau ditulis $\dfrac{d#s:u[1]#}{dt} = K \cdot \dfrac{d#s:u[2]#}{dt}$, apa $K$?", "u[3]",
  {"u[4]": ("t_pow", r"Itu $#s:u[1]#$ sendiri. Ruas kanan juga harus diturunkan."), "u[3]/u[5]": ("t_pow", r"Periksa pangkat $#s:u[2]#$ setelah diturunkan: pangkatnya berkurang satu saja.")},
  labels=["$K =$"], form="any",
  work=work(vals={"#s:u[1]#": "u[4]", "K": "u[3]"}),
  steps=[S("Turunkan terhadap hurufnya", l=r"\dfrac{d#s:u[1]#}{d#s:u[2]#} =", a="u[3]", skill="t_powfr", ask=r"Berapa turunan ruas kanan terhadap $#s:u[2]#$?", why=r"Bilangan di depannya dibiarkan."),
         S("Aturan rantai", r"\dfrac{d#s:u[1]#}{dt} = \dfrac{d#s:u[1]#}{d#s:u[2]#} \cdot \dfrac{d#s:u[2]#}{dt}", "t_chain", r"$#s:u[2]#$ sendiri berubah menurut $t$.", ask=r"Faktor apa yang muncul karena $#s:u[2]#$ bergantung pada $t$?"),
         S("Baca K", l="K =", a="u[3]", ask=r"Apa yang mengalikan $\dfrac{d#s:u[2]#}{dt}$?", why="Nilainya masih berubah menurut ukurannya, jadi belum berupa bilangan.")],
  u=_rel, first=dict(u=_rel[1]))
mc(r"$x$, $y$, dan $s$ berubah menurut waktu dan selalu memenuhi $x^2 + y^2 = s^2$. Mana hasil menurunkannya terhadap $t$?", r"$x\dfrac{dx}{dt} + y\dfrac{dy}{dt} = s\dfrac{ds}{dt}$",
   [(r"$2x + 2y = 2s$", "t_yofx", r"Setiap huruf bergantung pada $t$, jadi masing-masing memunculkan turunannya sendiri."),
    (r"$\dfrac{dx}{dt} + \dfrac{dy}{dt} = \dfrac{ds}{dt}$", "t_yofx", r"Itu turunan $x + y = s$. Turunan $x^2$ terhadap $t$ adalah $2x\dfrac{dx}{dt}$."),
    (r"$\left(\dfrac{dx}{dt}\right)^2 + \left(\dfrac{dy}{dt}\right)^2 = \left(\dfrac{ds}{dt}\right)^2$", "t_chain", r"Turunan $x^2$ bukan kuadrat dari turunan $x$. Turunkan pangkatnya, lalu kalikan turunan isinya.")],
   msg=r"$2x\dfrac{dx}{dt} + 2y\dfrac{dy}{dt} = 2s\dfrac{ds}{dt}$, lalu semua suku dibagi $2$.")
match(r"$x$ dan $y$ bergantung pada $t$. Pasangkan dengan turunannya terhadap $t$. Tanda ′ di sini berarti turunan terhadap $t$.", [(r"$#n#x^2$", r"$#2*n#x\,x'$"), (r"$#n#xy$", r"$#n#x'y + #n#x\,y'$"), (r"$#n#x$", r"$#n#x'$"), (r"$#n#$", "$0$")], [r"$#n#x'y'$", r"$#2*n#x$"],
      msg=r"Setiap huruf memunculkan turunannya sendiri. Bilangan tetap turunannya $0$.", n="2..13")

node("t_related", "Laju yang berkaitan", "Related rates", "t_rel_diff t_at d_pyth d_vol_cyl", 6.1, topic="related")
lesson(r"Dua besaran dihubungkan oleh satu persamaan yang berlaku setiap saat, jadi lajunya juga terhubung. Turunkan persamaannya terhadap $t$ dulu; nilai pada saat yang ditanya dimasukkan terakhir.",
       r"\text{persamaan} \;\xrightarrow{\ d/dt\ }\; \text{hubungan antarlaju} \;\to\; \text{masukkan nilai saat itu}",
       trap=r"Memasukkan $r = 5$ sebelum menurunkan. Luasnya lalu tampak tetap, dan turunannya $0$.")
q(r"Tetesan minyak membentuk lingkaran di permukaan air. Jari-jarinya bertambah $#v#$ cm/detik. Seberapa cepat luasnya bertambah (cm²/detik) saat jari-jarinya $#r#$ cm?", "2*pi*r*v",
  {"pi*r**2": ("t_notation", r"Itu luasnya saat itu. Yang ditanya seberapa cepat luas itu bertambah."),
   "2*pi*r": ("t_rel_diff", r"Itu $\dfrac{dA}{dr}$. Jari-jarinya sendiri berubah $#v#$ cm/detik, jadi masih ada satu faktor."),
   "0": ("t_at", r"Sepertinya $r = #r#$ dimasukkan sebelum menurunkan. Luasnya terus berubah, jadi turunkan dulu."),
   "pi*r**2*v": ("t_pow", r"Yang mengalikan $\dfrac{dr}{dt}$ adalah turunan luas, bukan luasnya sendiri."),
   "pi*v**2": ("t_rel_diff", r"Lajunya tidak dimasukkan ke rumus luas. Turunkan $A = \pi r^2$ terhadap $t$.")},
  work=work(vals={"dr/dt": "v", "dA/dr": "2*pi*r", "dA/dt": "2*pi*r*v"}),
  steps=[S("Terjemahkan", r"\dfrac{dr}{dt} = #v#, \quad \dfrac{dA}{dt} = \,? \;\text{ saat }\; r = #r#", "t_rel_setup", "Kata “per detik” menandakan turunan terhadap waktu.", ask="Apa yang diketahui, dan apa yang ditanya, sebagai turunan?"),
         S("Persamaannya", r"A = \pi r^2", "d_circ", r"Berlaku setiap saat, jadi boleh diturunkan terhadap $t$.", ask=r"Apa hubungan $A$ dan $r$?"),
         S("Turunkan terhadap t", r"\dfrac{dA}{dt} = 2\pi r \cdot \dfrac{dr}{dt}", "t_rel_diff", r"$r$ bergantung pada $t$: aturan rantai.", ask=r"Berapa turunan $\pi r^2$ terhadap $t$?"),
         S("Baru masukkan nilainya", l=r"\dfrac{dA}{dt} =", line=r"\dfrac{dA}{dt} = 2\pi \cdot #r# \cdot #v# = #2*pi*r*v#", a="2*pi*r*v", skill="t_at", ask=r"Berapa hasilnya di $r = #r#$?", why=r"Semakin besar lingkarannya, semakin cepat luasnya bertambah.")],
  r=[3, 4, 5, 6, 8, 10], v=[2, 3, 4, 5], where="r!=v", first=dict(r=5, v=2))
q(r"Volume balon berbentuk bola bertambah $#K#\pi$ cm³/detik. Seberapa cepat jari-jarinya bertambah (cm/detik) saat jari-jarinya $#r#$ cm? Volume bola $V = \dfrac{4}{3}\pi r^3$.", "Rational(K,4*r*r)",
  {"4*pi*r**2*K*pi": ("b_formula", r"Yang diketahui $\dfrac{dV}{dt}$, yang ditanya $\dfrac{dr}{dt}$. Jadi bagi, bukan kalikan, dengan $4\pi r^2$."),
   "4*r**2*K": ("b_formula", r"Yang diketahui $\dfrac{dV}{dt}$, yang ditanya $\dfrac{dr}{dt}$. Jadi bagi, bukan kalikan, dengan $4\pi r^2$."),
   "Rational(3*K,4*r**3)": ("t_rel_diff", r"Yang membagi adalah turunan volumenya terhadap $r$, bukan volumenya sendiri."),
   "4*pi*r**2": ("t_rel_diff", r"Itu $\dfrac{dV}{dr}$. Hubungkan dengan $\dfrac{dV}{dt} = #K#\pi$ dan $\dfrac{dr}{dt}$.")},
  work=work(vals={"dV/dt": "K*pi", "dV/dr": "4*pi*r*r", "dr/dt": "K/(4*r*r)"}),
  steps=[S("Terjemahkan", r"\dfrac{dV}{dt} = #K#\pi, \quad \dfrac{dr}{dt} = \,? \;\text{ saat }\; r = #r#", "t_rel_setup", r"cm³ per detik adalah laju volume.", ask="Laju apa yang diketahui, dan laju apa yang ditanya?"),
         S("Turunkan terhadap t", r"\dfrac{dV}{dt} = 4\pi r^2 \cdot \dfrac{dr}{dt}", "t_rel_diff", r"$\frac{4}{3} \cdot 3 = 4$, dan $r$ bergantung pada $t$.", ask=r"Berapa turunan $\frac{4}{3}\pi r^3$ terhadap $t$?"),
         S("Masukkan nilainya", r"#K#\pi = 4\pi \cdot #r*r# \cdot \dfrac{dr}{dt}", "t_at", r"$r^2 = #r*r#$.", ask=r"Bagaimana persamaannya di $r = #r#$?"),
         S("Selesaikan", l=r"\dfrac{dr}{dt} =", a="Rational(K,4*r*r)", skill="b_eq1", ask=r"Dibagi apa supaya $\dfrac{dr}{dt}$ sendirian?", why=r"$\pi$ habis dicoret: $\dfrac{#K#}{#4*r*r#}$.")],
  K=[12, 18, 24, 36, 48, 60, 72, 100], r="2..6", first=dict(K=36, r=3))
_tri = [(3, 4, 5), (4, 3, 5), (6, 8, 10), (8, 6, 10), (5, 12, 13), (12, 5, 13)]
q(r"Tangga $#u[2]#$ m bersandar pada dinding tegak. Kakinya bergeser menjauhi dinding dengan laju $#v#$ m/detik. $y$ adalah tinggi ujung atasnya. Berapa $\dfrac{dy}{dt}$ (m/detik) saat kakinya $#u[0]#$ m dari dinding?", "-Rational(u[0]*v,u[1])",
  {"Rational(u[0]*v,u[1])": ("t_rel_setup", r"Ukurannya benar. Apakah $y$ sedang membesar atau mengecil?"),
   "-v": ("t_rel_diff", r"Kedua ujung tidak bergerak sama cepat. Hubungkan $x$ dan $y$ dengan Pythagoras, lalu turunkan."),
   "-Rational(u[1]*v,u[0])": ("b_formula", r"Terbalik. Dari $x\dfrac{dx}{dt} + y\dfrac{dy}{dt} = 0$, bagi dengan yang mengalikan $\dfrac{dy}{dt}$."),
   "u[1]": ("t_notation", r"Itu tinggi ujung atasnya. Yang ditanya lajunya."),
   "0": ("t_at", r"Sepertinya nilainya dimasukkan sebelum menurunkan. Hanya panjang tangga yang tetap.")},
  fig=lambda p: rtri("x", "y", str(p["u"][2])),
  work=work(vals={"y": "u[1]", "dx/dt": "v", "dy/dt": "-u[0]*v/u[1]"}),
  steps=[S("Terjemahkan", r"\dfrac{dx}{dt} = #v#, \quad \dfrac{dy}{dt} = \,? \;\text{ saat }\; x = #u[0]#", "t_rel_setup", r"$x$ adalah jarak kaki tangga ke dinding.", ask="Laju apa yang diketahui, dan laju apa yang ditanya?"),
         S("Persamaannya", r"x^2 + y^2 = #u[2]#^2", "d_pyth", r"Panjang tangga tidak berubah, jadi boleh langsung ditulis $#u[2]#$.", ask=r"Apa hubungan $x$, $y$, dan panjang tangga?"),
         S("Turunkan terhadap t", r"2x\dfrac{dx}{dt} + 2y\dfrac{dy}{dt} = 0", "t_rel_diff", r"Ruas kanan tetap, jadi turunannya $0$.", ask="Berapa turunan tiap suku terhadap waktu?"),
         S("Cari y saat itu", r"y = \sqrt{#u[2]**2# - #u[0]**2#} = #u[1]#", "d_pyth", r"$y$ dihitung dari persamaan yang sama.", ask=r"Berapa $y$ saat $x = #u[0]#$?"),
         S("Masukkan dan selesaikan", l=r"\dfrac{dy}{dt} =", line=r"\dfrac{dy}{dt} = -\dfrac{x}{y} \cdot \dfrac{dx}{dt} = -\dfrac{#u[0]#}{#u[1]#} \cdot #v# = #-Rational(u[0]*v,u[1])#", a="-Rational(u[0]*v,u[1])", skill="b_formula", ask=r"Berapa $\dfrac{dy}{dt}$?", why="Negatif: ujung atasnya turun.")],
  u=[tuple(map(sp.Integer, t)) for t in _tri], v=[1, 2, 3], first=dict(u=(sp.Integer(3), sp.Integer(4), sp.Integer(5)), v=2))
q(r"Mobil A mendekati perempatan dari barat dengan laju $#a#$ km/jam. Mobil B menjauhi perempatan ke utara dengan laju $#b#$ km/jam. Saat A berjarak $#u[0]#$ km dan B berjarak $#u[1]#$ km dari perempatan, berapa laju perubahan jarak kedua mobil (km/jam)?", "Rational(u[1]*b-u[0]*a,u[2])",
  {"Rational(u[1]*b+u[0]*a,u[2])": ("t_rel_setup", r"Mobil A mendekat, jadi jaraknya ke perempatan mengecil. Apa tanda $\dfrac{dx}{dt}$?"),
   "b-a": ("t_rel_diff", r"Laju tidak bisa langsung dikurangkan karena arahnya tegak lurus. Pakai $s^2 = x^2 + y^2$, lalu turunkan."),
   "u[1]*b-u[0]*a": ("b_formula", r"Masih harus dibagi $s$, jarak kedua mobil saat itu."),
   "u[2]": ("t_notation", r"Itu jaraknya saat itu. Yang ditanya laju perubahannya.")},
  work=work(vals={"dx/dt": "-a", "dy/dt": "b", "s": "u[2]", "ds/dt": "(u[1]*b-u[0]*a)/u[2]"}),
  steps=[S("Terjemahkan", r"\dfrac{dx}{dt} = -#a#, \quad \dfrac{dy}{dt} = #b#, \quad \dfrac{ds}{dt} = \,?", "t_rel_setup", r"$x$ jarak A dan $y$ jarak B ke perempatan. $x$ mengecil, $y$ membesar.", ask=r"Apa tanda $\dfrac{dx}{dt}$ dan $\dfrac{dy}{dt}$?"),
         S("Persamaannya", r"s^2 = x^2 + y^2", "d_pyth", "Kedua jalan tegak lurus.", ask=r"Apa hubungan $s$ dengan $x$ dan $y$?"),
         S("Turunkan terhadap t", r"s\dfrac{ds}{dt} = x\dfrac{dx}{dt} + y\dfrac{dy}{dt}", "t_rel_diff", r"Semua suku punya faktor $2$, jadi langsung dibagi $2$.", ask="Berapa turunan kedua ruas terhadap waktu?"),
         S("Jarak saat itu", r"s = \sqrt{#u[0]**2# + #u[1]**2#} = #u[2]#", "d_pyth", "Dihitung setelah menurunkan.", ask=r"Berapa $s$ saat itu?"),
         S("Masukkan dan selesaikan", l=r"\dfrac{ds}{dt} =", line=r"\dfrac{ds}{dt} = \dfrac{#u[0]# \cdot (-#a#) + #u[1]# \cdot #b#}{#u[2]#} = #Rational(u[1]*b-u[0]*a,u[2])#", a="Rational(u[1]*b-u[0]*a,u[2])", skill="a_order_neg", ask=r"Berapa $\dfrac{ds}{dt}$?", why="Positif berarti kedua mobil saling menjauh, negatif berarti saling mendekat.")],
  u=[tuple(map(sp.Integer, t)) for t in _tri[:4]], a=[30, 40, 50, 60], b=[30, 40, 50, 60], where="(u[1]*b-u[0]*a)%u[2]==0 and u[1]*b!=u[0]*a and a!=b")
flaw(r"Sisi sebuah kubus bertambah $#v#$ cm/detik. Seberapa cepat volumenya bertambah saat sisinya $#s#$ cm? Ketuk baris pertama yang salah.",
     [r"V = s^3, \quad \dfrac{ds}{dt} = #v#", r"s = #s#: \quad V = #s**3#", r"\dfrac{dV}{dt} = \dfrac{d}{dt}(#s**3#) = 0"], 2, r"\dfrac{dV}{dt} = 3s^2 \cdot \dfrac{ds}{dt} = 3 \cdot #s*s# \cdot #v# = #3*s*s*v#", tag="t_at",
     msg=r"$V = #s**3#$ hanya benar pada satu saat. Volumenya terus berubah, jadi yang diturunkan adalah $V = s^3$, baru kemudian $s = #s#$ dimasukkan.", v=[2, 3, 4], s="2..6")

node("t_rel_cone", "Laju yang berkaitan dengan kesebangunan", "Related rates with similar triangles", "t_related d_sim_var", 6.2, topic="related")
lesson(r"Kadang persamaannya memuat satu besaran terlalu banyak, misalnya $r$ dan $h$ pada kerucut. Pakai kesebangunan untuk menyatakan yang satu dalam yang lain sebelum menurunkan.",
       r"\frac{r}{h} = \frac{R}{H} \;\Rightarrow\; V = \frac{1}{3}\pi r^2 h = \frac{\pi R^2}{3H^2}\,h^3",
       trap=r"Memakai jari-jari tangki untuk $r$. $r$ adalah jari-jari permukaan air, yang ikut berubah bersama $h$.")
q(r"Tangki berbentuk kerucut terbalik, tingginya $#n*R#$ m dan jari-jari atasnya $#R#$ m. Air masuk $#Q#$ m³/menit. Seberapa cepat permukaan air naik (m/menit) saat kedalamannya $#d#$ m?", "Q*n*n/(pi*d*d)",
  {"3*Q/(pi*R*R)": ("d_sim_var", r"Itu memakai $r = #R#$ tetap. Jari-jari permukaan air ikut mengecil kalau airnya dangkal: berapa $r$ dalam $h$?"),
   "Q/(pi*d*d)": ("d_sim_var", r"Jari-jari permukaan airnya bukan $h$. Dari kesebangunan, $\dfrac{r}{h} = \dfrac{#R#}{#n*R#}$."),
   "Q*pi*d*d/n**2": ("b_formula", r"Yang diketahui $\dfrac{dV}{dt}$, yang ditanya $\dfrac{dh}{dt}$. Jadi bagi, bukan kalikan."),
   "3*Q*n*n/(pi*d**3)": ("t_rel_diff", r"Yang membagi adalah turunan volume terhadap $h$, bukan volumenya sendiri.")},
  form="any",
  work=work(vals={"r": "h/n", "V": "pi*h**3/(3*n**2)", "dV/dh": "pi*h**2/n**2", "dh/dt": "Q*n*n/(pi*d*d)"}),
  steps=[S("Terjemahkan", r"\dfrac{dV}{dt} = #Q#, \quad \dfrac{dh}{dt} = \,? \;\text{ saat }\; h = #d#", "t_rel_setup", r"m³ per menit adalah laju volume.", ask="Laju apa yang diketahui, dan laju apa yang ditanya?"),
         S("Hubungkan r dan h", r"\dfrac{r}{h} = \dfrac{#R#}{#n*R#} \;\Rightarrow\; r = \dfrac{h}{#n#}", "d_sim_var", r"Penampang air sebangun dengan penampang tangkinya.", ask=r"Berapa $r$ dinyatakan dalam $h$?"),
         S("Volume dalam h saja", r"V = \dfrac{1}{3}\pi\left(\dfrac{h}{#n#}\right)^2 h = \dfrac{\pi h^3}{#3*n*n#}", "d_vol_cyl", r"Dengan mengganti $r$, volume dapat dinyatakan sebagai fungsi $h$ saja.", ask=r"Bagaimana $V = \frac{1}{3}\pi r^2 h$ setelah $r$ diganti?"),
         S("Turunkan terhadap t", r"\dfrac{dV}{dt} = \dfrac{\pi h^2}{#n*n#} \cdot \dfrac{dh}{dt}", "t_rel_diff", r"$\frac{3}{#3*n*n#} = \frac{1}{#n*n#}$.", ask=r"Berapa turunan $V$ terhadap $t$?"),
         S("Masukkan dan selesaikan", l=r"\dfrac{dh}{dt} =", line=r"\dfrac{dh}{dt} = \dfrac{#Q# \cdot #n*n#}{\pi \cdot #d*d#} = #Q*n*n/(pi*d*d)#", a="Q*n*n/(pi*d*d)", skill="b_formula", ask=r"Berapa $\dfrac{dh}{dt}$?", why=r"Makin dalam airnya, makin luas permukaannya, jadi makin lambat naiknya.")],
  n=[2, 3], R="2..4", Q=[2, 3, 4, 5, 8], d="2..6", where="d<n*R and d!=n and d*d!=3*n*n", first=dict(n=2, R=3, Q=5, d=4))
q(r"Di jalan datar, seseorang setinggi $#d:Rational(p,10)#$ m berjalan menjauhi lampu jalan setinggi $#H#$ m dengan laju $#v#$ m/detik. Seberapa cepat bayangannya bertambah panjang (m/detik)?", "Rational(p*v,10*H-p)",
  {"Rational(10*H*v,10*H-p)": ("", r"Itu laju ujung bayangan terhadap tiang lampu. Panjang bayangan dihitung dari kaki orangnya."),
   "Rational(p*v,10*H)": ("d_sim_var", r"Alas segitiga besarnya $x + s$, bukan $x$: jarak orang ke tiang ditambah panjang bayangan."),
   "v": ("t_rel_diff", r"Bayangannya tidak bertambah secepat langkah orangnya. Hubungkan $s$ dan $x$ dengan kesebangunan.")},
  form="any",
  work=work(vals={"s": "p*x/(10*H-p)", "dx/dt": "v", "ds/dt": "p*v/(10*H-p)"}),
  steps=[S("Terjemahkan", r"\dfrac{dx}{dt} = #v#, \quad \dfrac{ds}{dt} = \,?", "t_rel_setup", r"$x$ jarak orang ke tiang, $s$ panjang bayangannya.", ask="Laju apa yang diketahui, dan laju apa yang ditanya?"),
         S("Kesebangunan", r"\dfrac{s}{#d:Rational(p,10)#} = \dfrac{x + s}{#H#}", "d_sim_var", r"Segitiga kecil: orang dan bayangannya. Segitiga besar: tiang dan jarak sampai ujung bayangan.", ask="Dua segitiga mana yang sebangun, dan berapa alas masing-masing?"),
         S("Nyatakan s dalam x", l="s =", line=r"#d:H-Rational(p,10)#\,s = #d:Rational(p,10)#\,x \;\Rightarrow\; s = #Rational(p,10*H-p)*x#", a="Rational(p,10*H-p)*x", skill="b_formula2", ask=r"Bagaimana $s$ dibuat sendirian?", why=r"Kali silang: $#H#s = #d:Rational(p,10)#x + #d:Rational(p,10)#s$."),
         S("Turunkan terhadap t", l=r"\dfrac{ds}{dt} =", a="Rational(p*v,10*H-p)", skill="t_rel_diff", ask=r"Berapa turunan $s$ terhadap waktu?", why=r"$\dfrac{ds}{dt} = #Rational(p,10*H-p)# \cdot #v#$. Hasilnya sama di mana pun orang itu berada.")],
  p=[15, 16, 18], H=[4, 5, 6], v=[1, 2, 3], where="(10*H-p)%p==0 or H*10-p in (32,42,45,35,24)", first=dict(p=15, H=6, v=2))
mc(r"Air dituang ke gelas berbentuk kerucut yang melebar ke atas dengan debit tetap. Bagaimana kecepatan naiknya permukaan air?", r"Makin lama makin lambat, karena permukaannya makin luas",
   [(r"Tetap, karena debitnya tetap", "t_rel_diff", r"Debit yang tetap adalah $\dfrac{dV}{dt}$. Di dekat dasar kerucut, sedikit air saja sudah menaikkan permukaan banyak."),
    (r"Makin lama makin cepat, karena airnya makin banyak", "", r"Bayangkan satu sendok air di dasar kerucut dan satu sendok di dekat bibirnya. Mana yang menaikkan permukaan lebih banyak?"),
    (r"Tidak bisa diketahui tanpa ukuran gelasnya", "", r"Ukurannya menentukan berapa lajunya, tetapi pelebaran ke atas berlaku untuk semua kerucut terbalik.")],
   msg=r"$\dfrac{dh}{dt} = \dfrac{\text{debit}}{\text{luas permukaan air}}$. Debitnya tetap, luasnya bertambah.")

node("t_rel_trig", "Laju perubahan sudut", "Rates of change of angles", "t_rel_diff t_trig4 d_solve", 6.2, topic="related")
lesson(r"Kalau yang berubah sebuah sudut, hubungkan sudut itu dengan sisi yang berubah dan sisi yang tetap, biasanya lewat $\tan$. Lajunya keluar dalam radian per satuan waktu.",
       r"\tan\theta = \frac{y}{d} \;\Rightarrow\; \sec^2\theta \cdot \frac{d\theta}{dt} = \frac{1}{d} \cdot \frac{dy}{dt}",
       trap=r"Lupa faktor $\sec^2\theta$. $\tan\theta$ berubah tidak secepat $\theta$.")
_th = [(sp.pi / 4, r"\dfrac{\pi}{4}", sp.Integer(2)), (sp.pi / 3, r"\dfrac{\pi}{3}", sp.Integer(4)), (sp.pi / 6, r"\dfrac{\pi}{6}", sp.Rational(4, 3))]
q(r"Balon udara naik tegak dengan laju $#v#$ m/detik. Kamu berdiri $#d#$ m dari titik lepasnya. Seberapa cepat sudut elevasinya $\theta$ bertambah (rad/detik) saat $\theta = #s:u[1]#$?", "v/(d*u[2])",
  {"Rational(v,d)": ("t_trig4", r"Turunan $\tan\theta$ terhadap waktu adalah $\sec^2\theta \cdot \dfrac{d\theta}{dt}$. Faktor $\sec^2\theta$ belum ada."),
   "v*u[2]/d": ("b_formula", r"$\sec^2\theta$ mengalikan $\dfrac{d\theta}{dt}$, jadi saat $\dfrac{d\theta}{dt}$ dibuat sendirian ia membagi."),
   "v/(d*sqrt(u[2]))": ("t_trig4", r"Turunan $\tan\theta$ adalah $\sec^2\theta$. Kuadratnya hilang."),
   "v": ("t_rel_setup", r"Itu laju ketinggiannya, dalam m/detik. Yang ditanya laju sudutnya.")},
  form="any", fig=lambda p: rtri(str(p["d"]), "y", "", "θ"),
  work=work(vals={"dy/dt": "v", r"dy/d\theta": "d*u[2]", r"d\theta/dt": "v/(d*u[2])"}),
  steps=[S("Terjemahkan", r"\dfrac{dy}{dt} = #v#, \quad \dfrac{d\theta}{dt} = \,? \;\text{ saat }\; \theta = #s:u[1]#", "t_rel_setup", r"$y$ adalah ketinggian balon.", ask="Laju apa yang diketahui, dan laju apa yang ditanya?"),
         S("Persamaannya", r"\tan\theta = \dfrac{y}{#d#}", "d_ratio", r"Jarak mendatar $#d#$ m tetap, jadi boleh langsung ditulis.", ask=r"Perbandingan mana yang memuat $y$ dan $#d#$?"),
         S("Turunkan terhadap t", r"\sec^2\theta \cdot \dfrac{d\theta}{dt} = \dfrac{1}{#d#} \cdot \dfrac{dy}{dt}", "t_rel_diff", r"$\theta$ bergantung pada $t$, jadi aturan rantai memunculkan $\dfrac{d\theta}{dt}$.", ask=r"Berapa turunan $\tan\theta$ terhadap waktu?"),
         S("Nilai sec² saat itu", r"\sec^2 #s:u[1]# = #u[2]#", "d_tan_val", r"$\sec^2\theta = 1 + \tan^2\theta$.", ask=r"Berapa $\sec^2\theta$ di sudut itu?"),
         S("Selesaikan", l=r"\dfrac{d\theta}{dt} =", line=r"\dfrac{d\theta}{dt} = \dfrac{#v#}{#d#} : #u[2]# = #v/(d*u[2])#", a="v/(d*u[2])", skill="a_fr_div", ask=r"Berapa $\dfrac{d\theta}{dt}$?", why=r"Bagi kedua ruas dengan $\sec^2\theta$.")],
  v=[2, 3, 4, 5], d=[20, 30, 40, 50, 60], u=_th, first=dict(v=3, d=30, u=_th[0]))
mc(r"Balon naik tegak dengan laju tetap dari permukaan tanah. Pengamat diam di tanah, beberapa meter dari titik lepasnya. Bagaimana laju perubahan sudut elevasinya $\theta$?", r"Makin lama makin kecil, karena $\sec^2\theta$ makin besar",
   [(r"Tetap, karena laju naiknya tetap", "t_trig4", r"$\dfrac{dy}{dt}$ yang tetap. Dari $\sec^2\theta \cdot \dfrac{d\theta}{dt} = \dfrac{1}{d} \cdot \dfrac{dy}{dt}$, apa yang terjadi kalau $\sec^2\theta$ membesar?"),
    (r"Makin lama makin besar, karena sudutnya makin besar", "t_notation", r"Sudutnya memang membesar, tetapi itu nilainya. $\theta$ tidak pernah melewati $\frac{\pi}{2}$: mungkinkah ia bertambah makin cepat terus?"),
    (r"$0$, karena jarak mendatarnya tetap", "t_rel_setup", r"Yang tetap jaraknya, bukan sudutnya. Pandanganmu harus terus naik mengikuti balon.")],
   msg=r"$\dfrac{d\theta}{dt} = \dfrac{1}{d}\cos^2\theta \cdot \dfrac{dy}{dt}$. Saat balon tinggi, sudutnya mendekati $\frac{\pi}{2}$ dan hampir tidak berubah lagi.")

# ====================================================================
# Hampiran linear dan diferensial (linapprox)
# ====================================================================
node("t_linapprox", "Hampiran linear", "Linear approximation", "t_tangent t_powfr a_sqrt_est", 5.7, topic="linapprox")
lesson(r"Di dekat $x = a$, grafik $f$ hampir berimpit dengan garis singgungnya. Jadi nilai $f(x)$ yang sulit dihitung bisa dihampiri dengan tinggi garis itu. Pilih $a$ yang dekat dengan $x$ dan mudah dihitung.",
       r"f(x) \approx L(x) = f(a) + f'(a)(x - a)",
       viz=dict(x=(0, 9), y=(-1, 4), fns=("sqrt(x)",), sliders=(("a", 1, 8, ".5", 4),), tangent=dict(fn=0, at="a"), pts=(("a", "sqrt(a)"),)),
       trap=r"Lupa mengalikan dengan $x - a$, atau memakai $x$ langsung. Yang dikalikan kemiringan adalah seberapa jauh kita bergeser dari $a$.")
q(r"Tentukan hampiran linear $L(x)$ untuk $f(x) = \sqrt{x}$ di $a = #r*r#$.", "r+(x-r*r)/(2*r)",
  {"(x-r*r)/(2*r)": ("c_line_pt", r"Kemiringannya benar. Coba $x = #r*r#$: $L$ harus memberi $\sqrt{#r*r#} = #r#$."),
   "r+x/(2*r)": ("c_line_pt", r"Yang dikalikan kemiringan adalah pergeseran $x - #r*r#$, bukan $x$."),
   "r+(x-r*r)/r": ("t_powfr", r"Bentuknya benar. Turunan $\sqrt{x}$ adalah $\dfrac{1}{2\sqrt{x}}$: angka $2$-nya hilang."),
   "r+(x-r*r)/(2*sqrt(x))": ("t_at", r"Kemiringannya masih memuat $x$, jadi ini bukan garis lurus. Masukkan $x = #r*r#$ ke $f'$.")},
  labels=["$L(x) =$"], form="any", work=work(vals={"f(#r*r#)": "r", "f'(x)": "1/(2*sqrt(x))", "f'(#r*r#)": "Rational(1,2*r)", "L(x)": "r+(x-r*r)/(2*r)"}),
  steps=[S("Tinggi di a", l="f(#r*r#) =", a="r", skill="a_sqrt", ask=r"Berapa $\sqrt{#r*r#}$?", why=r"$a = #r*r#$ dipilih karena akarnya bulat."),
         S("Turunan", l="f'(x) =", a="1/(2*sqrt(x))", skill="t_powfr", ask=r"Berapa turunan $\sqrt{x}$?", why=r"$\sqrt{x} = x^{1/2}$."),
         S("Kemiringan di a", l="f'(#r*r#) =", a="Rational(1,2*r)", skill="t_at", ask=r"Berapa $f'(#r*r#)$?", why=r"$2\sqrt{#r*r#} = #2*r#$."),
         S("Tulis garisnya", l="L(x) =", line=r"L(x) = #r# + #Rational(1,2*r)#(x - #r*r#)", a="r+(x-r*r)/(2*r)", skill="t_tangent", ask=r"Garis lewat $(#r*r#, #r#)$ dengan kemiringan $#Rational(1,2*r)#$: apa rumusnya?", why="Ini persamaan garis singgung, dengan nama baru.")],
  r="2..13", first=dict(r=3))
q(r"Hampiri $\sqrt{#d:r*r+Rational(e,10)#}$ dengan hampiran linear $f(x) = \sqrt{x}$ di $a = #r*r#$. Tulis sebagai desimal.", "r+Rational(e,20*r)",
  {"r+Rational(e,10)": ("t_linapprox", r"Pergeserannya $#d:Rational(e,10)#$ ditambahkan utuh. Berapa kemiringan $\sqrt{x}$ di $#r*r#$? Kalikan dulu."),
   "r+Rational(e,10*r)": ("t_powfr", r"Hampir. Turunan $\sqrt{x}$ adalah $\dfrac{1}{2\sqrt{x}}$: angka $2$-nya hilang."),
   "r": ("t_linapprox", r"Itu $\sqrt{#r*r#}$. Perbaiki dengan menambahkan kemiringan kali pergeserannya."),
   "r-Rational(e,20*r)": ("a_neg_sub", r"Ukurannya benar. $#d:r*r+Rational(e,10)#$ lebih besar atau lebih kecil dari $#r*r#$? Akarnya mengikuti.")},
  form="decimal",
  work=work(vals={"dx": "e/10", "dy": "e/(20*r)", "L": "r+e/(20*r)"}),
  steps=[S("Pilih a", r"a = #r*r#, \quad f(#r*r#) = #r#", "a_sqrt_est", r"Kuadrat terdekat yang akarnya bulat.", ask=r"Bilangan kuadrat apa yang dekat dengan $#d:r*r+Rational(e,10)#$?"),
         S("Kemiringan di a", r"f'(#r*r#) = \dfrac{1}{2\sqrt{#r*r#}} = #Rational(1,2*r)#", "t_powfr", r"$f'(x) = \dfrac{1}{2\sqrt{x}}$.", ask=r"Berapa kemiringan $\sqrt{x}$ di $#r*r#$?"),
         S("Pergeserannya", r"x - a = #d:Rational(e,10)#", "a_dec_add", r"$#d:r*r+Rational(e,10)# - #r*r#$.", ask=r"Berapa jauh $x$ dari $#r*r#$, dengan tandanya?"),
         S("Hitung", l="L =", line=r"L = #r# + #Rational(1,2*r)# \cdot (#d:Rational(e,10)#) = #d:r+Rational(e,20*r)#", a="r+Rational(e,20*r)", skill="a_dec_mul", ask=r"Berapa $f(a) + f'(a)(x - a)$?", why="Tinggi awal ditambah kemiringan kali pergeseran.")],
  r=[2, 4, 5, 10], e=[-8, -6, -4, -2, 2, 4, 6, 8], first=dict(r=5, e=4))
_cv = [(r"\sqrt{x}", "di bawah", "lebih besar", "lebih kecil"), (r"x^2", "di atas", "lebih kecil", "lebih besar"), (r"\dfrac{1}{x}", "di atas", "lebih kecil", "lebih besar"), (r"\sqrt[3]{x}", "di bawah", "lebih besar", "lebih kecil"), (r"x^3", "di atas", "lebih kecil", "lebih besar")]
_cf = {_cv[0][0]: lambda x: math.sqrt(x), _cv[1][0]: lambda x: x * x / 4, _cv[2][0]: lambda x: 4 / x, _cv[3][0]: lambda x: 2 * x ** (1 / 3), _cv[4][0]: lambda x: x ** 3 / 12}
def _over(p):
    f, x0 = _cf[p["u"][0]], 4 if p["u"][0] == r"\sqrt{x}" else 2
    m = (f(x0 + 1e-5) - f(x0 - 1e-5)) / 2e-5
    return plot([(f, .02, 6), (lambda x: f(x0) + m * (x - x0), -1, 6)], xr=(-1, 6), yr=(-1, 6), pts=[(x0, f(x0), True)])
mc(r"Gambar ini bentuk grafik $y = #s:u[0]#$ untuk $x > 0$ dan garis singgungnya di $x = a$. Nilai hampiran linear di dekat $a$ (selain di $a$) selalu", r"#s:u[2]# dari nilai sebenarnya",
   [(r"#s:u[3]# dari nilai sebenarnya", "", r"Bandingkan tingginya: di sekitar titik singgung, apakah garisnya di atas atau di bawah kurva?"),
    (r"sama dengan nilai sebenarnya", "", r"Itu hanya terjadi tepat di titik singgungnya. Di sebelahnya, apakah garis dan kurva masih berimpit?"),
    (r"kadang lebih besar, kadang lebih kecil", "", r"Lihat kedua sisi titik singgung: apakah garisnya berpindah dari atas ke bawah kurva?")],
   fig=_over, msg=r"Grafiknya ada #s:u[1]# garis singgungnya, di kiri maupun di kanan titik itu.", u=_cv)

node("t_diff", "Diferensial dy", "The differential dy", "t_linapprox t_notation", 5.8, topic="linapprox")
lesson(r"$\Delta y$ adalah perubahan sebenarnya pada kurva. $dy$ adalah perubahan pada garis singgung, dengan $dx = \Delta x$. Kalau $dx$ kecil, $dy \approx \Delta y$, dan $dy$ jauh lebih mudah dihitung.",
       r"dy = f'(x)\,dx \qquad \Delta y = f(x + \Delta x) - f(x)",
       viz=dict(x=(-1, 4), y=(-1, 9), fns=("x**2/2",), sliders=(("h", 0, 2, ".1", 1.5),), tangent=dict(fn=0, at="1"), pts=(("1+h", "(1+h)**2/2", "kurva"), ("1+h", "1/2+h", "garis"))),
       trap=r"Menulis $dy = f'(x)$ saja. $dy$ selalu memuat faktor $dx$.")
q(r"Diketahui $y = #s:u[0]#$. Kalau ditulis $dy = K\,dx$, apa $K$?", "u[2]",
  {"u[1]": ("t_notation", r"Itu $y$ sendiri. $K$ adalah turunannya."), "u[3]": ("t_chain", r"Turunan luarnya sudah benar. Masih harus dikali turunan isinya.")},
  labels=["$K =$"], form="any",
  work=work(vals={"y": "u[1]", "K": "u[2]"}),
  steps=[S("Tulis artinya", r"dy = f'(x)\,dx", why=r"$dy$ adalah kemiringan garis singgung dikali pergeseran $dx$.", ask=r"Apa hubungan $dy$ dengan $f'(x)$?"),
         S("Turunkan", l="K =", a="u[2]", skill="t_chain", ask=r"Berapa turunan $#s:u[0]#$?", why=r"Yang mengalikan $dx$ adalah $f'(x)$.")],
  u=[(tex(f), f, sp.diff(f, SYM["x"]), w) for f, w in ((e, sp.sympify(z, locals=SYM)) for e, z in (
      (sp.sin(3 * SYM["x"]), "cos(3*x)"), (sp.cos(2 * SYM["x"]), "-sin(2*x)"), ((2 * SYM["x"] + 1) ** 4, "4*(2*x+1)**3"), ((SYM["x"] ** 2 + 3) ** 3, "3*(x**2+3)**2"), (sp.sin(SYM["x"] ** 2), "cos(x**2)"), (sp.sqrt(SYM["x"] ** 2 + 5), "1/(2*sqrt(x**2+5))"),
      ((5 * SYM["x"] - 2) ** 3, "3*(5*x-2)**2"), (sp.cos(SYM["x"] ** 3), "-sin(x**3)"), (sp.sin(SYM["x"]) ** 3, "3*sin(x)**2"), (sp.tan(4 * SYM["x"]), "sec(4*x)**2"), ((1 - 3 * SYM["x"]) ** 5, "5*(1-3*x)**4"), (sp.sqrt(4 * SYM["x"] + 1), "1/(2*sqrt(4*x+1))")))])
q(r"Untuk $y = x^2$, $x$ berubah dari $#c#$ menjadi $#d:c+Rational(e,10)#$. Berapa $dy$ dan $\Delta y$?", ["Rational(2*c*e,10)", "Rational(2*c*e,10)+Rational(e*e,100)"],
  {"Rational(2*c*e,10)+Rational(e*e,100)": ("", r"Tertukar. $dy$ dihitung dari garis singgungnya, $\Delta y$ dari kurvanya."), "2*c": ("", r"Itu $f'(#c#)$. $dy$ masih harus dikali $dx = #d:Rational(e,10)#$."), "Rational(e*e,100)": ("c_fn_eval", r"$\Delta y$ bukan $(\Delta x)^2$. Hitung $(#d:c+Rational(e,10)#)^2 - #c#^2$.")},
  labels=["$dy =$", r"$\Delta y =$"],
  work=work(vals={"dx": "e/10", "dy": "2*c*e/10", r"\Delta y": "2*c*e/10+e**2/100"}),
  steps=[S("Pergeserannya", r"dx = \Delta x = #d:Rational(e,10)#", "a_dec_add", r"$#d:c+Rational(e,10)# - #c#$.", ask=r"Berapa $\Delta x$?"),
         S("Lewat garis singgung", l="dy =", line=r"dy = 2x\,dx = 2 \cdot #c# \cdot #d:Rational(e,10)# = #d:Rational(2*c*e,10)#", a="Rational(2*c*e,10)", skill="a_dec_mul", ask=r"Berapa $f'(#c#)\,dx$?", why=r"$f'(x) = 2x$, dihitung di titik awal $x = #c#$."),
         S("Lewat kurva", l=r"\Delta y =", line=r"\Delta y = (#d:c+Rational(e,10)#)^2 - #c#^2 = #d:Rational(2*c*e,10)+Rational(e*e,100)#", a="Rational(2*c*e,10)+Rational(e*e,100)", skill="b_sq", ask=r"Berapa $f(#d:c+Rational(e,10)#) - f(#c#)$?", why=r"Bedanya dengan $dy$ hanya $(\Delta x)^2 = #d:Rational(e*e,100)#$.")],
  c="2..7", e=[1, 2, 3], first=dict(c=3, e=1))
graph(r"Kurva ini $y = \frac{1}{4}x^2$ dengan garis singgungnya di $x = #c#$. $x$ berubah menjadi $#c+2#$. Geser titik ke tempat yang tingginya $f(#c#) + dy$.",
      dict(x=(-1, 7), y=(-1, 10), fns=("x**2/4", dict(e="c*(x-c)/2+c**2/4", dash=1, c=2)), pts=(("c", "c**2/4", "P"),), vlines=("c+2",)), dict(t="point", x="c+2", y="c**2/4+c", tol=.35),
      msg=r"$dy = f'(#c#) \cdot 2 = #Rational(c,2)# \cdot 2 = #c#$, jadi tingginya $#Rational(c*c,4)# + #c# = #Rational(c*c,4)+c#$: titik pada garis singgung. Titik pada kurva tingginya $f(#c#) + \Delta y$.", c=[1, 2, 3])

node("t_err", "Memperkirakan galat", "Estimating errors", "t_diff a_pct_change d_vol_cyl", 5.9, topic="linapprox")
lesson(r"Kalau ukuran $x$ meleset sebesar $dx$, besaran $y$ yang dihitung darinya meleset kira-kira sebesar $dy = f'(x)\,dx$. Galat relatif membandingkan kesalahan itu dengan besarannya: $\dfrac{dy}{y}$.",
       r"y = k\,x^n \;\Rightarrow\; \frac{dy}{y} = n\,\frac{dx}{x}",
       trap=r"Mengira galat $1\%$ pada sisi memberi galat $1\%$ pada volume. Volume memuat sisi tiga kali, jadi galatnya kira-kira tiga kali lipat.")
q(r"Sisi kubus diukur $#s#$ cm dengan galat paling besar $#d:Rational(e,100)#$ cm. Perkirakan galat paling besar volumenya (cm³) dengan diferensial.", "Rational(3*s*s*e,100)",
  {"Rational(e**3,1000000)": ("", r"Itu volume kubus kecil bersisi galatnya. Yang ditanya perubahan $V$: $dV = V'(s)\,ds$."),
   "3*s*s": ("t_diff", r"Itu $\dfrac{dV}{ds}$. Masih harus dikali $ds = #d:Rational(e,100)#$."),
   "Rational(s*s*e,100)": ("t_pow", r"Turunan $s^3$ adalah $3s^2$: pengali $3$-nya hilang."),
   "Rational(s**3*e,100)": ("t_diff", r"Yang mengalikan $ds$ adalah turunan volumenya, bukan volumenya sendiri.")},
  work=work(vals={"ds": "e/100", "dV/ds": "3*s**2", "dV": "3*s**2*e/100"}),
  steps=[S("Tulis rumusnya", r"V = s^3, \quad ds = #d:Rational(e,100)#", "d_vol", r"Galat pengukuran berperan sebagai $ds$.", ask=r"Apa rumus volume, dan bilangan mana yang menjadi $ds$?"),
         S("Diferensialnya", r"dV = 3s^2\,ds", "t_diff", r"$dV = V'(s)\,ds$.", ask=r"Berapa $dV$, dinyatakan dalam $s$ dan $ds$?"),
         S("Masukkan nilainya", l="dV =", line=r"dV = 3 \cdot #s*s# \cdot #d:Rational(e,100)# = #d:Rational(3*s*s*e,100)#", a="Rational(3*s*s*e,100)", skill="a_dec_mul", ask=r"Berapa $3 \cdot #s#^2 \cdot #d:Rational(e,100)#$?", why=r"Jadi volumenya $#s**3#$ cm³, meleset paling banyak sekitar $#d:Rational(3*s*s*e,100)#$ cm³.")],
  s=[2, 4, 5, 6, 10, 20], e=[1, 2, 5, 10], first=dict(s=10, e=5))
q(r"Pengukuran #s:u[0]# meleset $#p#\%$. Gunakan diferensial untuk memperkirakan persentase galat pada #s:u[1]#.", "p*u[2]",
  {"p": ("", r"$#s:u[3]#$ memuat ukuran itu dengan pangkat $#u[2]#$. Coba dengan ukuran $1$ menjadi $1{,}01$: berapa pangkat $#u[2]#$-nya?"), "p**u[2]": ("a_pct_of", r"Persennya tidak dipangkatkan. Dari $\dfrac{dy}{y} = n\dfrac{dx}{x}$, pangkatnya menjadi pengali.")},
  steps=[S("Tulis rumusnya", r"#s:u[3]#", "d_circ", r"Yang penting pangkat ukurannya, yaitu $#u[2]#$. Pengali seperti $\pi$ akan habis.", ask=r"Ukuran itu muncul dengan pangkat berapa?"),
         S("Bagi dy dengan y", r"\dfrac{dy}{y} = \dfrac{k \cdot #u[2]#x^{#u[2]-1#}\,dx}{k\,x^{#u[2]#}} = #u[2]# \cdot \dfrac{dx}{x}", "t_diff", r"Untuk $y = k\,x^{#u[2]#}$. Hampir semua faktornya habis dicoret.", ask=r"Apa yang tersisa dari $\dfrac{dy}{y}$?"),
         S("Hitung persennya", l=r"\dfrac{dy}{y} \text{ (dalam \%)} =", line=r"#u[2]# \cdot #p#\% = #p*u[2]#\%", a="p*u[2]", skill="a_pct_of", ask=r"Berapa $#u[2]# \cdot #p#$?", why="Untuk galat kecil, pangkat menjadi pengali galat relatif.")],
  p=[2, 3, 4, 5], u=[("sisi persegi", "luasnya", sp.Integer(2), "A = s^2"), ("sisi kubus", "volumenya", sp.Integer(3), "V = s^3"), ("jari-jari lingkaran", "luasnya", sp.Integer(2), r"A = \pi r^2"), ("jari-jari bola", "volumenya", sp.Integer(3), r"V = \frac{4}{3}\pi r^3"), ("jari-jari bola", "luas permukaannya", sp.Integer(2), r"A = 4\pi r^2")], where="p!=u[2] or p>9", first=dict(p=2, u=("sisi kubus", "volumenya", sp.Integer(3), "V = s^3")))
