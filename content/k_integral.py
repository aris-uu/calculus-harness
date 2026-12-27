"""MA1101, minggu 10–12. Integral tentu dan penggunaannya."""
from dsl import *
from figs import cone, revolve, shell, slices, tank

strand("I", "Integral", "Integrals")


# 4.1–4.2
node("i_sigma_area", "Dari persegi panjang ke jumlah Riemann", "Rectangle sums",
     "f_sigma_f d_area c_fn_eval", 6.3, topic="riemann")
lesson(r"Potong selangnya menjadi $n$ bagian yang sama lebar, lalu buat satu persegi panjang di tiap bagian. Untuk jumlah kanan, tingginya adalah nilai $f$ di ujung kanan bagian itu. Geser $n$: makin banyak persegi panjangnya, makin dekat jumlahnya ke luas di bawah kurva.",
       r"\begin{gathered}\Delta x=\frac{b-a}{n}\\ R_n=\Delta x\sum_{i=1}^n f(a+i\Delta x)\end{gathered}",
       viz=dict(x=(-.5, 3.5), y=(-1, 6), fns=["1+x**2/2"], sliders=[("n", 2, 40, 1, 5)],
                rects=dict(fn=0, lo=0, hi=3, n="n", at="r")),
       trap=r"Hanya menjumlahkan tingginya. Jumlah itu masih harus dikali lebarnya, $\Delta x$.")
q(r"Hitung jumlah kanan untuk $f(x)=x^2+#b#$ pada $[0,#3*h#]$ dengan tiga persegi panjang yang sama lebar.", "h*T",
  {"T": ("d_area", r"Itu jumlah ketiga tingginya. Berapa lebar tiap persegi panjang?"),
   "h*(T-9*h**2)": ("", r"Kamu memakai tinggi di $x=0$, jadi itu jumlah kiri. Di mana ujung kanan bagian pertama?")},
  work=work({r"\Delta x": "h", "R_3": "h*T"}),
  steps=[S("Cari lebarnya", r"\Delta x=\frac{#3*h#}{3}=#h#", l=r"\Delta x=", a="h", ask=r"Selang sepanjang $#3*h#$ dibagi tiga. Berapa lebar tiap bagian?", why="Ketiga bagiannya sama lebar."),
         S("Cari ujung kanannya", r"x=#h#,\quad x=#2*h#,\quad x=#3*h#", ask="Di mana tiap bagian berakhir?", why=r"Mulai dari $0$, lalu maju $#h#$ setiap kali."),
         S("Cari tingginya", r"f(#h#)=#h**2+b#,\ \ f(#2*h#)=#4*h**2+b#,\ \ f(#3*h#)=#9*h**2+b#", "c_fn_eval", ask="Berapa nilai $f$ di ketiga ujung kanan itu?", why=r"Masukkan tiap nilai $x$ ke $x^2+#b#$."),
         S("Jumlahkan tingginya", r"#h**2+b#+#4*h**2+b#+#9*h**2+b#=#T#", a="T", ask="Berapa jumlah ketiga tinggi itu?", why="Lebarnya sama semua, jadi tingginya boleh dijumlahkan dulu."),
         S("Kalikan dengan lebarnya", r"R_3=#h#\cdot #T#=#h*T#", l="R_3=", a="h*T", skill="d_area", ask="Berapa jumlah luasnya?", why="Luas persegi panjang adalah lebar dikali tinggi.")],
  h=[2, 3, 4], b="2..7", let={"T": "14*h**2+3*b"})
mc(r"Selang $[#a#,#a+b#]$ dibagi menjadi $n$ bagian yang sama lebar. Di mana titik tengah bagian ke-$i$?",
   r"$#a#+(i-\tfrac12)\dfrac{#b#}{n}$",
   [(r"$#a#+i\dfrac{#b#}{n}$", "", r"Itu ujung kanan bagian ke-$i$. Titik tengahnya setengah lebar lebih kiri."),
    (r"$(i-\tfrac12)\dfrac{#b#}{n}$", "", r"Itu benar kalau selangnya mulai dari $0$. Di sini mulainya dari $#a#$."),
    (r"$#a#+(i-1)\dfrac{#b#}{n}$", "", "Itu ujung kiri bagian ke-$i$. Titik tengahnya setengah lebar lebih kanan.")],
   steps=[S("Cari ujung kirinya", r"#a#+(i-1)\frac{#b#}{n}", ask="Berapa bagian yang ada sebelum bagian ke-$i$?", why=r"Sebelum bagian ke-$i$ ada $i-1$ bagian, masing-masing selebar $\frac{#b#}{n}$."),
          S("Tambah setengah lebar", r"#a#+(i-1)\frac{#b#}{n}+\frac12\cdot\frac{#b#}{n}=#a#+(i-\tfrac12)\frac{#b#}{n}", ask="Seberapa jauh titik tengah dari ujung kiri?", why=r"Lebar satu bagian $\frac{#b#}{n}$, jadi titik tengahnya berjarak setengah dari itu.")],
   a="1..4", b="3..8")
mc(r"Sebuah fungsi positif selalu naik. Bagaimana jumlah kiri $L_n$ dan jumlah kanan $R_n$ dibandingkan dengan luas sebenarnya, $A$?",
   r"$L_n<A<R_n$", [(r"$R_n<A<L_n$", "c_read_inc", "Fungsinya naik. Di tiap bagian, mana yang lebih tinggi: ujung kiri atau ujung kanan?"),
                    (r"$L_n=A=R_n$", "", "Itu hanya terjadi pada fungsi konstan. Kalau fungsinya naik, selalu ada celah antara persegi panjang dan kurva.")],
   msg="Karena fungsinya naik, ujung kiri adalah titik terendah di tiap bagian, dan ujung kanan titik tertingginya.")


node("i_def", "Integral sebagai limit jumlah Riemann", "Integral as a limit of Riemann sums",
     "i_sigma_area l_atinf", 6.5, topic="riemann")
lesson(r"Makin tipis persegi panjangnya, makin dekat jumlah Riemann ke luas sebenarnya. Integral tentu adalah limit jumlah itu saat lebar terbesarnya, $\|P\|$, menuju nol. Lebarnya boleh berbeda-beda, dan titik contoh $\bar x_i$ boleh di mana saja dalam bagiannya.",
       r"\int_a^b f(x)\,dx=\lim_{\|P\|\to0}\sum_i f(\bar x_i)\,\Delta x_i",
       trap=r"Hanya memperbanyak bagiannya. Kalau ada satu bagian yang tetap lebar, jumlahnya belum tentu menuju integral.")
q(r"Hitung $\int_0^{#b#}#a#x\,dx$ sebagai limit jumlah kanan. Pakai $\sum_{i=1}^n i=\dfrac{n(n+1)}2$.", "a*b**2/2",
  {"a*b": ("c_fn_eval", r"Itu tinggi garisnya di $x=#b#$. Berapa luas di bawah garis?"),
   "a*b**2": ("d_area", "Itu luas persegi panjang penuh. Daerah di bawah garis hanya segitiga.")},
  work=work({r"\Delta x": "b/n", "R_n": "a*b**2*(n+1)/(2*n)"}),
  steps=[S("Cari lebar dan ujung kanannya", r"\Delta x=\frac{#b#}{n},\qquad x_i=\frac{#b#i}{n}", "i_sigma_area", ask=r"Selang $[0,#b#]$ dibagi $n$. Berapa lebar tiap bagian, dan di mana ujung kanan bagian ke-$i$?", why=r"Mulai dari $0$, ujung kanan bagian ke-$i$ sudah maju $i$ kali $\Delta x$."),
         S("Cari luas satu persegi panjang", r"f(x_i)\,\Delta x=\frac{#a*b#i}{n}\cdot\frac{#b#}{n}=\frac{#a*b*b#i}{n^2}", "i_sigma_area", ask=r"Berapa $f(x_i)$ dikali $\Delta x$?", why=r"Tingginya $f(x_i)=#a#\cdot\frac{#b#i}{n}=\frac{#a*b#i}{n}$."),
         S("Jumlahkan semuanya", r"R_n=\frac{#a*b*b#}{n^2}\sum_{i=1}^n i", "f_sigma_f", ask=r"Faktor mana yang bisa dikeluarkan dari $\sum$?", why=r"$\frac{#a*b*b#}{n^2}$ tidak memuat $i$, jadi boleh ditaruh di depan $\sum$."),
         S("Pakai rumus jumlah", r"R_n=\frac{#a*b*b#}{n^2}\cdot\frac{n(n+1)}{2}=#a*b**2/2#\cdot\frac{n+1}{n}", l="R_n=", a="a*b**2*(n+1)/(2*n)", skill="f_sigma_f", ask=r"Ganti $\sum i$ dengan rumusnya. Apa hasilnya setelah disederhanakan?", why=r"Satu $n$ di atas dan satu $n$ di bawah dicoret."),
         S("Ambil limitnya", r"\lim_{n\to\infty}#a*b**2/2#\cdot\frac{n+1}{n}=#a*b**2/2#", a="a*b**2/2", skill="l_atinf", ask=r"Berapa limit $\frac{n+1}{n}$?", why=r"$\frac{n+1}{n}=1+\frac1n$, dan $\frac1n$ menuju nol.")], a="2..6", b="3..7")
mc(r"Integral mana yang sama dengan $\lim_{n\to\infty}\sum_{i=1}^n (#a#+\tfrac{#b#i}{n})^2\tfrac{#b#}{n}$?",
   r"$\int_{#a#}^{#a+b#}x^2\,dx$",
   [(r"$\int_{#a#}^{#b#}x^2\,dx$", "", r"$#b#$ itu panjang selangnya. Kalau mulai dari $#a#$, selangnya berakhir di mana?"),
    (r"$\int_0^{#b#}x^2\,dx$", "", r"Untuk integral itu, yang dikuadratkan $\frac{#b#i}{n}$ saja. Di soal masih ada tambahan $#a#$.")],
   steps=[S("Baca lebarnya", r"\Delta x=\frac{#b#}{n}", ask="Tiap suku adalah tinggi dikali lebar. Mana lebarnya?", why=r"Kuadratnya adalah tinggi, dan faktor $\frac{#b#}{n}$ di belakangnya adalah lebar."),
          S("Baca batasnya", r"x_0=#a#,\qquad x_n=#a+b#", ask=r"Berapa $#a#+\frac{#b#i}{n}$ untuk $i=0$, dan berapa untuk $i=n$?", why=r"$x_i=#a#+\frac{#b#i}{n}$. Untuk $i=0$ didapat ujung kiri, untuk $i=n$ ujung kanan."),
          S("Tulis integralnya", r"\int_{#a#}^{#a+b#}x^2\,dx", ask="Tingginya $x_i^2$. Fungsi apa yang diintegralkan?", why=r"Tinggi persegi panjangnya $x_i^2$, jadi fungsinya $x^2$.")],
   a="1..3", b="4..8")
mc(r"Selang $[0,3]$ dibagi begini: $[0,1]$ dibiarkan utuh, dan $[1,3]$ dibagi rata menjadi $n$ bagian. Kenapa jumlah Riemann-nya belum tentu menuju $\int_0^3 f(x)\,dx$, walaupun $n\to\infty$?",
   r"Lebar terbesarnya tetap $1$.",
   [("Semua bagian harus sama lebar.", "", "Lebarnya boleh berbeda-beda, asal yang terbesar menuju nol."),
    ("Titik contohnya harus di tengah.", "", "Titik contohnya boleh di mana saja: di kiri, di kanan, atau di tengah.")],
   msg=r"Berapa pun besarnya $n$, bagian $[0,1]$ tetap diwakili satu persegi panjang. Hasilnya bergantung pada titik contoh yang dipilih di sana.")


node("i_geom", "Integral dan luas bertanda", "Signed area", "i_def c_read_sign d_circ", 6.5, topic="riemann")
lesson(r"Integral menghitung luas dengan tanda: daerah di atas sumbu-$x$ positif, daerah di bawahnya negatif. Kalau bentuknya segitiga atau lingkaran, cari luasnya dengan rumus biasa, lalu beri tanda.",
       r"\int_a^b f(x)\,dx=A_{\text{atas}}-A_{\text{bawah}}\quad(a<b)",
       viz=dict(x=(-3, 3), y=(-3, 3), fns=["x"], fill_=dict(fn=0, lo=-2, hi=1)),
       trap=r"Mengira integral selalu positif. Di gambar, $\int_{-2}^{1}x\,dx=-\frac32$, karena segitiga di bawah sumbu lebih besar.")
q(r"Pakai luas dua segitiga untuk menghitung $\int_{-#a#}^{#b#}x\,dx$.", "(b**2-a**2)/2",
  {"(b**2+a**2)/2": ("", r"Kedua luasnya benar. Segitiga yang di bawah sumbu-$x$ dihitung positif atau negatif?"),
   "(a**2-b**2)/2": ("c_read_sign", r"Tandanya terbalik. Di kiri $0$, garis $y=x$ berada di atas atau di bawah sumbu-$x$?")},
  viz=dict(x=("-a-1", "b+1"), y=("-a-1", "b+1"), fns=["x"], fill_=dict(fn=0, lo="-a", hi="b")),
  work=work({"A_1": "a**2/2", "A_2": "b**2/2"}),
  steps=[S("Cari luas segitiga kiri", r"A_1=\frac12\cdot #a#\cdot #a#=#a**2/2#", l="A_1=", a="a**2/2", skill="d_area", ask="Berapa luas segitiga di kiri $0$?", why=r"Alasnya $#a#$, dari $-#a#$ sampai $0$. Tingginya juga $#a#$."),
         S("Cari luas segitiga kanan", r"A_2=\frac12\cdot #b#\cdot #b#=#b**2/2#", l="A_2=", a="b**2/2", skill="d_area", ask="Berapa luas segitiga di kanan $0$?", why=r"Alasnya $#b#$, dari $0$ sampai $#b#$. Tingginya juga $#b#$."),
         S("Yang di bawah sumbu dikurangkan", r"\int_{-#a#}^{#b#}x\,dx=A_2-A_1=#(b**2-a**2)/2#", a="(b**2-a**2)/2", l=r"\int_{-#a#}^{#b#}x\,dx=", ask="Segitiga mana yang dihitung negatif?", why=r"Di kiri $0$, garis $y=x$ berada di bawah sumbu-$x$.")],
  a="1..5", b="1..5", where="a!=b")
graph(r"Ketuk semua bagian yang dihitung negatif dalam $\int_{-4}^4 f(x)\,dx$.",
      dict(x=(-4, 4), y=(-4, 4), fns=["(4-x**2)/3"]),
      dict(t="region", cuts=[-4, -2, 2, 4], ok=[0, 2]),
      msg=r"Di kiri $-2$ dan di kanan $2$, grafiknya berada di bawah sumbu-$x$.")
flaw(r"Grafik $f$ pada $[0,#a#]$ adalah seperempat lingkaran di bawah sumbu-$x$. Pusatnya $(0,0)$ dan jari-jarinya $#a#$. Ketuk baris pertama yang salah.",
     [r"A_{\text{lingkaran}}=#a*a#\pi", r"A_{\text{seperempat}}=#pi*a*a/4#", r"\int_0^{#a#}f(x)\,dx=#pi*a*a/4#"],
     2, r"\int_0^{#a#}f(x)\,dx=#-pi*a*a/4#", msg="Luasnya benar. Grafiknya di bawah sumbu-$x$, jadi integralnya negatif.", a="2..9")


node("i_prop", "Memecah dan membalik integral", "Properties of definite integrals", "i_geom a_fr_neg", 6.5, topic="riemann")
lesson(r"Integral boleh dipecah di titik mana pun, lalu dijumlahkan. Kalau kedua batasnya ditukar, tandanya berubah. Pengali konstan boleh dikeluarkan, dan integral konstanta $m$ adalah $m$ dikali panjang selangnya.",
       r"\begin{aligned}\int_a^b f&=\int_a^c f+\int_c^b f\\ \int_b^a f&=-\int_a^b f\\ \int_a^b (kf+m)&=k\int_a^b f+m(b-a)\end{aligned}",
       trap=r"Menulis $\int_1^5 3\,dx=3$. Konstantanya dikali panjang selang: $3\cdot(5-1)=12$.")
q(r"Diketahui $\int_0^2 f(x)\,dx=#a#$ dan $\int_5^2 f(x)\,dx=#b#$. Berapa $\int_0^5 f(x)\,dx$?", "a-b",
  {"a+b": ("", r"Integral kedua berjalan mundur, dari $5$ ke $2$. Tukar dulu batasnya."),
   "b-a": ("", r"$\int_0^2$ sudah berjalan maju. Yang perlu ditukar batasnya hanya integral kedua.")},
  steps=[S("Tukar batas integral kedua", l=r"\int_2^5 f(x)\,dx=", a="-b", ask=r"Berapa integral dari $2$ ke $5$?", why="Kalau batasnya ditukar, tandanya berubah."),
         S("Sambung kedua selang", r"\int_0^5 f(x)\,dx=#a#+(-#b#)=#a-b#", a="a-b", l=r"\int_0^5 f(x)\,dx=", ask=r"Berapa integral dari $0$ ke $2$ ditambah integral dari $2$ ke $5$?", why=r"Selang pertama berakhir di $2$, dan selang kedua mulai dari $2$.")],
  a="2..8", b="2..8", where="a!=b")
q(r"Jika $\int_1^{#h+1#} f(x)\,dx=#a#$, berapa $\int_1^{#h+1#}(#b#f(x)-3)\,dx$?", "b*a-3*h",
  {"b*a-3": ("", r"$\int_1^{#h+1#}3\,dx$ lebih besar dari $3$. Berapa panjang selangnya?")},
  steps=[S("Pisahkan kedua suku", r"#b#\int_1^{#h+1#} f(x)\,dx-\int_1^{#h+1#}3\,dx", ask=r"Bagaimana integralnya dipecah menjadi dua?", why=r"Tiap suku boleh diintegralkan sendiri, dan pengali $#b#$ boleh dikeluarkan."),
         S("Hitung bagian pertama", r"#b#\int_1^{#h+1#}f(x)\,dx=#b#\cdot #a#=#a*b#", l=r"#b#\int_1^{#h+1#}f(x)\,dx=", a="a*b", ask=r"Integral $f$ sudah diketahui. Berapa $#b#$ kalinya?", why=r"Dari soal, $\int_1^{#h+1#} f(x)\,dx=#a#$."),
         S("Hitung bagian kedua", r"\int_1^{#h+1#}3\,dx=3\cdot #h#=#3*h#", l=r"\int_1^{#h+1#}3\,dx=", a="3*h", skill="d_area", ask=r"Berapa $3$ dikali panjang selangnya?", why=r"Panjang selangnya $#h+1#-1=#h#$."),
         S("Kurangkan", r"#a*b#-#3*h#=#a*b-3*h#", a="a*b-3*h", ask="Berapa bagian pertama dikurangi bagian kedua?", why=r"Di soal, $3$ dikurangkan dari $#b#f(x)$.")],
  a="3..8", b="2..5", h="2..5", where="a*b!=3*h")
mc(r"Fungsi $f$ kontinu dan $2\le f(x)\le5$ pada $[1,#b+1#]$. Di antara nilai berapa $\int_1^{#b+1#}f(x)\,dx$ pasti berada?",
   r"Antara $#2*b#$ dan $#5*b#$",
   [(r"Antara $2$ dan $5$", "", "Itu batas untuk tingginya. Kalikan dengan panjang selangnya."),
    (r"Antara $#2*(b+1)#$ dan $#5*(b+1)#$", "", r"Selangnya mulai dari $1$, jadi panjangnya $#b+1#-1$.")],
   steps=[S("Cari panjang selangnya", r"#b+1#-1=#b#", ask=r"Berapa panjang selang $[1,#b+1#]$?", why="Ujung kanan dikurangi ujung kiri."),
          S("Kalikan dengan tinggi terkecil dan terbesar", r"2\cdot #b#\le\int_1^{#b+1#}f(x)\,dx\le5\cdot #b#", ask="Berapa luasnya kalau tingginya selalu $2$, dan berapa kalau selalu $5$?", why=r"Grafik $f$ berada di antara garis $y=2$ dan $y=5$, jadi luasnya juga di antara luas kedua persegi panjang.")], b="2..7")


# 4.3–4.4
node("i_ftc1", "Turunan fungsi akumulasi", "First fundamental theorem of calculus",
     "i_prop t_idea l_cont", 6.7, topic="ftc")
lesson(r"$F(x)=\int_a^x f(t)\,dt$ adalah luas dari $a$ sampai $x$. Kalau $x$ digeser sedikit ke kanan, luasnya bertambah kira-kira $f(x)$ dikali lebar geserannya, jadi turunan $F$ adalah $f(x)$. Geser $b$, batas kanan daerahnya, untuk melihat luasnya berubah.",
       r"F(x)=\int_a^x f(t)\,dt\quad\Rightarrow\quad F'(x)=f(x)",
       viz=dict(x=(-3, 4), y=(-3, 4), fns=["x-1"], sliders=[("b", -2, 3, .1, 2)],
                fill_=dict(fn=0, lo=-2, hi="b"), vlines=["b"]),
       trap=r"Menurunkan $f$. Untuk $F(x)=\int_0^x t^2\,dt$, jawabannya $F'(x)=x^2$, bukan $2x$.")
q(r"Jika $F(x)=\int_{#b#}^x \sqrt{t^2+#a#}\,dt$, tentukan $F'(x)$.", "sqrt(x**2+a)",
  {"x/sqrt(x**2+a)": ("", "Kamu menurunkan akarnya. Turunan $F$ adalah fungsi di dalam integral itu sendiri."),
   "sqrt(x**2+a)-sqrt(b**2+a)": ("", r"Batas bawahnya konstanta, jadi tidak ada yang perlu dikurangkan.")},
  labels=["$F'(x)=$"], work=work({"f(t)": "sqrt(t**2+a)", "F'(x)": "sqrt(x**2+a)"}),
  steps=[S("Lihat fungsi di dalam integral", l="f(t)=", a="sqrt(t**2+a)", ask="Fungsi apa yang diintegralkan?", why=r"Batas bawahnya konstanta dan batas atasnya $x$, jadi teorema dasar kalkulus bisa langsung dipakai."),
         S("Ganti $t$ dengan $x$", l="F'(x)=", a="sqrt(x**2+a)", ask=r"Menurut teorema dasar kalkulus, $F'(x)=f(x)$. Berapa $f(x)$?", why=r"Teorema dasar kalkulus: $F'(x)=f(x)$.")], a="2..8", b="1..5")
q(r"Untuk $G(x)=\int_x^{#b#}(t^2+#a#)\,dt$, berapa $G'(#c#)$?", "-c**2-a",
  {"c**2+a": ("i_prop", r"Angkanya benar, tandanya belum. Di sini $x$ ada di batas bawah.")},
  work=work({"G'(x)": "-x**2-a", "G'(#c#)": "-c**2-a"}),
  steps=[S("Tukar batasnya", r"G(x)=-\int_{#b#}^x(t^2+#a#)\,dt", "i_prop", ask=r"Bagaimana supaya $x$ menjadi batas atas?", why="Kalau batasnya ditukar, tandanya berubah."),
         S("Turunkan", r"G'(x)=-(x^2+#a#)", l="G'(x)=", a="-x**2-a", ask=r"Pakai teorema dasar kalkulus. Apa $G'(x)$?", why=r"Ganti $t$ dengan $x$. Tanda minus di depan tetap ada."),
         S("Masukkan $x=#c#$", r"G'(#c#)=-(#c#^2+#a#)=#-c**2-a#", l="G'(#c#)=", a="-c**2-a", skill="t_at", ask=r"Berapa hasilnya di $x=#c#$?", why=r"$#c#^2+#a#=#c**2+a#$.")], a="2..7", b="5..8", c="1..4")
graph(r"Ini grafik $f$. Ketuk semua bagian tempat $A(x)=\int_{-3}^x f(t)\,dt$ naik.",
      dict(x=(-3, 3), y=(-3, 3), fns=["x*(4-x**2)/5"]),
      dict(t="region", cuts=[-3, -2, 0, 2, 3], ok=[0, 2]),
      msg=r"$A'=f$, jadi $A$ naik di bagian tempat grafik $f$ berada di atas sumbu-$x$. Tidak masalah kalau $f$ sendiri sedang turun.")


node("i_ftc1_chain", "Batas integral berupa fungsi", "Differentiating moving bounds",
     "i_ftc1 t_chain", 6.8, topic="ftc")
lesson(r"Kalau batas atasnya $v(x)$, masukkan $v(x)$ ke $f$, lalu kalikan dengan $v'(x)$. Ini aturan rantai. Kalau batas bawahnya juga memuat $x$, hitung dengan cara yang sama, lalu kurangkan.",
       r"\begin{aligned}\frac{d}{dx}\int_a^{v(x)}f(t)\,dt&=f(v(x))\,v'(x)\\ \frac{d}{dx}\int_{u(x)}^{v(x)}f(t)\,dt&=f(v(x))\,v'(x)\\ &\quad-f(u(x))\,u'(x)\end{aligned}",
       trap=r"Turunan $\int_0^{x^2}\cos t\,dt$ ditulis $\cos(x^2)$ saja. Masih harus dikali turunan $x^2$, yaitu $2x$.")
q(r"Tentukan turunan $H(x)=\int_0^{#a#x^2}\cos(t+#b#)\,dt$.", "2*a*x*cos(a*x**2+b)",
  {"cos(a*x**2+b)": ("t_chain", r"Bagian $\cos$ sudah benar. Batas atasnya, $#a#x^2$, juga berubah kalau $x$ berubah. Berapa turunannya?"),
   "cos(2*a*x+b)": ("c_comp_f", r"$#2*a#x$ memang turunan batas atasnya. Apakah ia mengganti isi $\cos$, atau mengalikan?")},
  labels=["$H'(x)=$"], work=work({"u": "a*x**2", "u'": "2*a*x", "H'": "2*a*x*cos(a*x**2+b)"}),
  steps=[S("Beri nama batas atasnya", l="u=", a="a*x**2", skill="t_layers", ask="Bagian mana dari integral itu yang memuat $x$?", why=r"$x$ hanya ada di batas atas. Jadi $H$ bergantung pada $u$, dan $u$ bergantung pada $x$."),
         S("Turunkan $H$ terhadap $u$", l=r"\frac{dH}{du}=", a="cos(u+b)", skill="i_ftc1", ask=r"Berapa turunan $\int_0^u\cos(t+#b#)\,dt$ terhadap $u$?", why="Teorema dasar kalkulus: ganti $t$ dengan batas atasnya, $u$."),
         S("Turunkan $u$ terhadap $x$", l=r"\frac{du}{dx}=", a="2*a*x", skill="t_pow", ask=r"Berapa turunan $#a#x^2$?", why="Aturan pangkat."),
         S("Kalikan", r"H'(x)=\cos(#a#x^2+#b#)\cdot #2*a#x", l="H'(x)=", a="2*a*x*cos(a*x**2+b)", ask="Bagaimana kedua turunan itu digabung?", why=r"Aturan rantai: $\frac{dH}{dx}=\frac{dH}{du}\cdot\frac{du}{dx}$. Lalu tulis $u$ kembali sebagai $#a#x^2$.")], a="2..6", b="1..5")
q(r"Jika $F(x)=\int_{#a#x}^{x^2}(t+#b#)\,dt$, cari $F'(x)$.", "2*x*(x**2+b)-a*(a*x+b)",
  {"2*x*(x**2+b)+a*(a*x+b)": ("i_prop", "Kedua bagiannya benar. Yang dari batas bawah ditambah atau dikurangi?"),
   "2*x*(x**2+b)": ("", r"Itu bagian dari batas atas. Batas bawahnya, $#a#x$, juga memuat $x$.")},
  labels=["$F'(x)=$"], form="any", work=work({"F'": "2*x*(x**2+b)-a*(a*x+b)"}),
  steps=[S("Bagian batas atas", r"(x^2+#b#)\cdot 2x", a="2*x*(x**2+b)", ask="Masukkan $t=x^2$ ke dalam kurung. Lalu dikali apa?", why="$t$ diganti $x^2$, lalu dikali turunan $x^2$, yaitu $2x$."),
         S("Bagian batas bawah", r"(#a#x+#b#)\cdot #a#", a="a*(a*x+b)", ask=r"Lakukan hal yang sama untuk batas $#a#x$. Apa hasilnya?", why=r"$t$ diganti $#a#x$, lalu dikali turunan $#a#x$, yaitu $#a#$."),
         S("Atas dikurangi bawah", r"F'(x)=2x(x^2+#b#)-#a#(#a#x+#b#)", l="F'(x)=", a="2*x*(x**2+b)-a*(a*x+b)", skill="i_prop", ask="Bagian mana yang dikurangkan?", why=r"$\int_{#a#x}^{x^2}=\int_0^{x^2}-\int_0^{#a#x}$, jadi bagian batas bawah dikurangkan.")], a="2..6", b="2..6")
mc(r"Jika $f$ kontinu dan $H(x)=\int_1^{(x-#a#)^2}f(t)\,dt$, mengapa $H'(#a#)=0$?",
   r"Turunan batas atasnya nol di $x=#a#$.",
   [(r"Kedua batasnya sama saat $x=#a#$.", "c_fn_eval", r"Di $x=#a#$ batas atasnya $0$, sedangkan batas bawahnya $1$."),
    (r"$f(0)$ pasti nol.", "", r"Coba $f(t)=1$. Berapa $f(0)$?")],
   steps=[S("Turunkan $H$", r"H'(x)=f\big((x-#a#)^2\big)\cdot 2(x-#a#)", "t_chain", ask="Masukkan batas atasnya ke $f$. Lalu dikali apa?", why=r"Turunan batas atasnya, $(x-#a#)^2$, adalah $2(x-#a#)$."),
          S(r"Masukkan $x=#a#$", r"H'(#a#)=f(0)\cdot 0=0", ask=r"Berapa $2(x-#a#)$ saat $x=#a#$?", why="Berapa pun $f(0)$, dikali $0$ hasilnya $0$.")], a="2..9")


q(r"Misalkan $f$ kontinu pada $\mathbb R$, $f(0)=#a#$ dan $f(#b#)=#c#$. Jika $A(x)=\int_{x^2}^{#b#+x}f(t)\,dt$, tentukan $A'(0)$.", "c",
  {"c-a": ("t_chain", r"Nilai $f$ di kedua batas sudah benar. Masing-masing masih dikali turunan batasnya. Berapa turunan $x^2$ di $x=0$?"),
   "-c": ("", r"Yang dikurangkan bagian dari batas bawah. $f(#b#)$ berasal dari batas atas atau batas bawah?")},
  work=work({"A'(0)": "c"}),
  steps=[S("Turunkan $A$", r"A'(x)=f(#b#+x)\cdot 1-f(x^2)\cdot 2x", ask="Apa turunan $A$ kalau kedua batasnya memuat $x$?", why=r"Turunan $#b#+x$ adalah $1$ dan turunan $x^2$ adalah $2x$. Bagian batas bawah dikurangkan."),
         S("Masukkan $x=0$", r"A'(0)=f(#b#)\cdot 1-f(0)\cdot 0", "t_at", ask="Menjadi apa tiap bagian kalau $x=0$?", why=r"$#b#+0=#b#$, $0^2=0$, dan $2\cdot 0=0$."),
         S("Pakai nilai $f$", r"A'(0)=#c#\cdot 1-#a#\cdot 0=#c#", l="A'(0)=", a="c", ask=r"Berapa $f(#b#)$ dan $f(0)$ menurut soal?", why=r"$f(#b#)=#c#$ dan $f(0)=#a#$ diketahui dari soal.")],
  a="2..8", b="1..4", c="2..8", where="a!=c")


node("i_ftc2", "Menghitung integral dengan antiturunan", "Second fundamental theorem of calculus",
     "i_prop p_anti p_anti_trig", 6.9, topic="ftc")
lesson(r"Cari satu fungsi $F$ yang turunannya $f$. Masukkan batas atas, masukkan batas bawah, lalu kurangkan. Limit jumlah Riemann tidak perlu dihitung lagi.",
       r"\int_a^b f(x)\,dx=[F(x)]_a^b=F(b)-F(a)",
       trap=r"Lupa tanda kurung saat nilai di batas bawah negatif: $10-(-4)=14$, bukan $6$.")
q(r"Hitung $\int_1^{#b#}(#3*a#x^2-#d#)\,dx$.", "B-A",
  {"B": ("", "Itu baru nilai di batas atas. Kurangi dengan nilai di batas bawah."),
   "B-a-d": ("b_dist_neg", r"Di batas bawah nilainya $#a#-#d#$. Tulis dalam kurung sebelum dikurangkan.")},
  work=work({"F(x)": "a*x**3-d*x", "F(#b#)": "B", "F(1)": "A"}, integral=("3*a*x**2-d", "x", 1, "b")),
  steps=[S("Cari antiturunannya", r"F(x)=#a#x^3-#d#x", l="F(x)=", a="a*x**3-d*x", skill="p_anti", ask=r"Fungsi apa yang turunannya $#3*a#x^2-#d#$?", why=r"Cek dengan menurunkan: turunan $#a#x^3$ adalah $#3*a#x^2$, dan turunan $#d#x$ adalah $#d#$."),
         S("Masukkan batas atas", r"F(#b#)=#a#\cdot #b#^3-#d#\cdot #b#=#B#", l="F(#b#)=", a="B", skill="c_fn_eval", ask=r"Berapa $F(#b#)$?", why=r"Ganti kedua $x$ dengan $#b#$."),
         S("Masukkan batas bawah", r"F(1)=#a#\cdot1^3-#d#\cdot1=#A#", l="F(1)=", a="A", skill="c_fn_eval", ask=r"Berapa $F(1)$?", why=r"Ganti kedua $x$ dengan $1$."),
         S("Kurangkan", r"F(#b#)-F(1)=#B#-(#A#)=#B-A#", a="B-A", ask=r"Berapa $F(#b#)-F(1)$?", why="Mengurangi bilangan negatif sama dengan menambah.")],
  a="2..4", b="2..4", d="5..8", where="a*b**2>d", let={"B": "a*b**3-d*b", "A": "a-d"})
q(r"Hitung $\int_{\pi/3}^{\pi/2}(#a#\sin x+#b#\cos x)\,dx$.", "b-D",
  {"b": ("", r"Itu baru nilai di batas atas. Nilai di $\pi/3$ tidak nol, jadi masih harus dikurangkan."),
   "b-a/2-b*sqrt(3)/2": ("p_anti_trig", r"Tanda di depan $\cos x$ terbalik. Turunan $\cos x$ adalah $-\sin x$, jadi apa antiturunan $\sin x$?")},
  form="any", work=work({"F(x)": "-a*cos(x)+b*sin(x)"}, integral=("a*sin(x)+b*cos(x)", "x", "pi/3", "pi/2")),
  steps=[S("Cari antiturunannya", r"F(x)=-#a#\cos x+#b#\sin x", l="F(x)=", a="-a*cos(x)+b*sin(x)", skill="p_anti_trig", ask=r"Apa antiturunan $\sin x$, dan apa antiturunan $\cos x$?", why=r"Turunan $-\cos x$ adalah $\sin x$, dan turunan $\sin x$ adalah $\cos x$."),
         S("Masukkan batas atas", r"F(\tfrac{\pi}{2})=-#a#\cdot0+#b#\cdot1=#b#", l=r"F(\tfrac{\pi}{2})=", a="b", skill="d_special_r", ask=r"Berapa $\cos\frac{\pi}{2}$ dan $\sin\frac{\pi}{2}$?", why=r"$\cos\frac{\pi}{2}=0$ dan $\sin\frac{\pi}{2}=1$."),
         S("Masukkan batas bawah", r"F(\tfrac{\pi}{3})=-#a#\cdot\tfrac12+#b#\cdot\tfrac{\sqrt3}{2}=#D#", l=r"F(\tfrac{\pi}{3})=", a="D", skill="d_special_r", ask=r"Berapa $\cos\frac{\pi}{3}$ dan $\sin\frac{\pi}{3}$?", why=r"$\cos\frac{\pi}{3}=\frac12$ dan $\sin\frac{\pi}{3}=\frac{\sqrt3}{2}$."),
         S("Kurangkan", r"#b#-\left(#D#\right)=#b-D#", a="b-D", ask="Berapa nilai atas dikurangi nilai bawah?", why="Tanda minus mengenai kedua suku di dalam kurung.")],
  a=[2, 4, 6, 8], b=[2, 4, 6, 8], let={"D": "-a/2+b*sqrt(3)/2"})
mc(r"Sebuah benda bergerak di garis lurus dengan kecepatan $v(t)$, yang negatif saat benda mundur. Apa arti $\int_1^5 v(t)\,dt$?",
   "Posisi akhir dikurangi posisi awal",
   [("Jarak total yang ditempuh", "i_geom", r"Saat benda mundur, $v$ negatif dan integralnya berkurang, padahal jarak tetap bertambah. Jarak total adalah $\int_1^5|v(t)|\,dt$."),
    ("Kecepatan pada detik terakhir", "t_motion", r"Kecepatan pada detik ke-$5$ langsung didapat dari $v(5)$, tanpa integral.")],
   msg=r"Turunan posisi $s$ adalah $v$, jadi integralnya $s(5)-s(1)$.")


node("i_sub", "Substitusi pada integral tak tentu", "Indefinite integration by substitution",
     "p_anti_gen p_anti_trig t_diff c_decomp", 6.9, topic="subst")
lesson(r"Cari bagian yang turunannya juga ada di dalam integral, lalu sebut bagian itu $u$. Ganti semuanya sampai hanya ada $u$ dan $du$. Setelah diintegralkan, tulis kembali dalam $x$.",
       r"\begin{gathered}\int f(g(x))\,g'(x)\,dx=\int f(u)\,du\\ u=g(x)\end{gathered}",
       trap=r"Lupa mengganti $dx$. Untuk $u=x^2$, $du=2x\,dx$, jadi $x\,dx=\frac12\,du$ dan ada faktor $\frac12$ di depan.")
q(r"Tentukan $\int x(x^2+#a#)^{#j#}\,dx$. Sertakan $+C$.", "U**(j+1)/(2*(j+1))+C",
  {"U**(j+1)/(j+1)+C": ("", r"Coba turunkan jawabanmu: hasilnya dua kali fungsi di soal. Faktor apa yang kurang?"),
   "U**(j+1)/(2*j)+C": ("p_anti", r"Pangkatnya sekarang $#j+1#$. Baginya juga dengan pangkat yang baru.")},
  form="any", work=work({"u": "U", "u'": "2*x"}, integral=("x*U**j", "x")),
  steps=[S("Pilih $u$", l="u=", a="U", skill="c_decomp", ask="Bagian mana yang turunannya mirip dengan faktor $x$ di depan?", why=r"Turunan $x^2+#a#$ adalah $2x$, dan di soal ada faktor $x$."),
         S("Cari pengganti $x\\,dx$", r"du=2x\,dx\ \Rightarrow\ x\,dx=\tfrac12\,du", "t_diff", ask=r"Berapa $du$? Lalu berapa $x\,dx$?", why=r"Bagi kedua ruas $du=2x\,dx$ dengan $2$."),
         S("Tulis semuanya dalam $u$", r"\int x(x^2+#a#)^{#j#}\,dx=\frac12\int u^{#j#}\,du", ask=r"Menjadi apa $(x^2+#a#)^{#j#}$, dan menjadi apa $x\,dx$?", why=r"$(x^2+#a#)^{#j#}$ menjadi $u^{#j#}$, dan $x\,dx$ menjadi $\frac12\,du$."),
         S("Cari antiturunannya", r"\frac12\cdot\frac{u^{#j+1#}}{#j+1#}+C=\frac{u^{#j+1#}}{#2*(j+1)#}+C", "p_anti", ask=r"Apa antiturunan $u^{#j#}$?", why=r"Pangkatnya naik menjadi $#j+1#$, lalu dibagi $#j+1#$."),
         S("Tulis kembali dalam $x$", r"\frac{(x^2+#a#)^{#j+1#}}{#2*(j+1)#}+C", a="U**(j+1)/(2*(j+1))+C", ask=r"Ganti $u$ dengan bentuk semulanya. Apa hasilnya?", why=r"$u=x^2+#a#$.")],
  a="2..6", j="2..5", let={"U": "x**2+a"})
q(r"Tentukan $\int #b#x\sin(#a#x^2)\,dx$. Sertakan $+C$.", "-b*cos(a*x**2)/(2*a)+C",
  {"b*cos(a*x**2)/(2*a)+C": ("p_anti_trig", r"Tandanya terbalik. Turunan $\cos u$ adalah $-\sin u$."),
   "-b*cos(a*x**2)+C": ("", r"Faktor dari $du$ belum masuk. Kalau $du=#2*a#x\,dx$, berapa $#b#x\,dx$?")},
  form="any", work=work({"u": "a*x**2", "u'": "2*a*x"}, integral=("b*x*sin(a*x**2)", "x")),
  steps=[S("Pilih $u$", l="u=", a="a*x**2", skill="c_decomp", ask=r"Apa isi $\sin$?", why=r"Turunan $#a#x^2$ adalah $#2*a#x$, dan di soal ada faktor $x$."),
         S("Cari pengganti $#b#x\\,dx$", r"du=#2*a#x\,dx\ \Rightarrow\ #b#x\,dx=#b/(2*a)#\,du", "t_diff", ask=r"Berapa $du$? Lalu berapa $#b#x\,dx$?", why=r"Bagi $du=#2*a#x\,dx$ dengan $#2*a#$, lalu kalikan $#b#$."),
         S("Tulis semuanya dalam $u$", r"\int #b#x\sin(#a#x^2)\,dx=#b/(2*a)#\int\sin u\,du", ask=r"Menjadi apa $\sin(#a#x^2)$, dan menjadi apa $#b#x\,dx$?", why=r"$\sin(#a#x^2)$ menjadi $\sin u$, dan $#b#x\,dx$ menjadi $#b/(2*a)#\,du$."),
         S("Cari antiturunannya", r"-#b/(2*a)#\cos u+C", "p_anti_trig", ask=r"Apa antiturunan $\sin u$?", why=r"Turunan $-\cos u$ adalah $\sin u$."),
         S("Tulis kembali dalam $x$", r"-#b/(2*a)#\cos(#a#x^2)+C", a="-b*cos(a*x**2)/(2*a)+C", ask=r"Ganti $u$ dengan bentuk semulanya. Apa hasilnya?", why=r"$u=#a#x^2$.")],
  a="2..6", b="2..7", where="b!=2*a")
tap(r"Supaya integralnya menjadi $\int u^{#j#}\,du$, bagian mana yang dipilih sebagai $u$? Ketuk bagian itu.",
    r"\int <<factor:#3*a#x^2>>\left(<<inside:#a#x^3+#b#>>\right)^{<<power:#j#>>}\,dx", "inside",
    {"factor": ("t_diff", r"Bagian ini bersama $dx$ menjadi $du$."),
     "power": ("c_decomp", "Ini tetap menjadi pangkat $u$. Yang dipilih adalah yang dipangkatkan.")},
    msg=r"Turunan $#a#x^3+#b#$ adalah $#3*a#x^2$, dan faktor itu ada di depan. Jadi $du=#3*a#x^2\,dx$.", a="2..5", b="1..5", j="2..4")
flaw(r"Dicari $\int #a#\cos(#a#x)\,dx$. Ketuk baris pertama yang salah atau belum lengkap.",
     [r"u=#a#x", r"du=#a#\,dx", r"\int #a#\cos(#a#x)\,dx=\sin(#a#x)"], 2,
     r"\int #a#\cos(#a#x)\,dx=\sin(#a#x)+C", tag="p_anti", msg=r"Masih kurang $+C$. Semua fungsi $\sin(#a#x)+C$ punya turunan yang sama.", a="2..9")


node("i_sub_def", "Mengubah batas saat substitusi", "Substitution in definite integrals",
     "i_sub i_ftc2", 7.0, topic="subst")
lesson(r"Kalau integralnya ditulis dalam $u$, batasnya juga harus dalam $u$. Masukkan batas $x$ yang lama ke rumus $u$. Setelah itu kamu tidak perlu kembali ke $x$.",
       r"\int_a^b f(g(x))g'(x)\,dx=\int_{g(a)}^{g(b)} f(u)\,du",
       trap=r"Tetap memakai batas yang lama. Untuk $u=x^2+1$ dan $x$ dari $0$ sampai $2$, batas $u$ adalah $1$ dan $5$.")
q(r"Gunakan $u=x^2+#a#$ untuk menghitung $\int_0^{#b#}2x(x^2+#a#)^2\,dx$.", "(B**3-a**3)/3",
  {"b**3/3": ("", r"Kamu masih memakai batas $x$, yaitu $0$ dan $#b#$. Berapa $u$ di kedua batas itu?"),
   "B**3/3": ("i_ftc2", r"Nilai di batas atas benar. Di batas bawah $x=0$. Berapa $u$ di sana?")},
  work=work({"u": "x**2+a"}, integral=("2*x*(x**2+a)**2", "x", 0, "b")),
  steps=[S("Cari $du$", r"du=2x\,dx", "t_diff", ask=r"Berapa $du$ kalau $u=x^2+#a#$?", why=r"Turunan $x^2+#a#$ adalah $2x$. Di soal memang ada $2x\,dx$."),
         S("Ganti batasnya", r"u(0)=#a#,\qquad u(#b#)=#B#", ask=r"Berapa $u$ saat $x=0$, dan berapa saat $x=#b#$?", why=r"Masukkan ke $u=x^2+#a#$: $0^2+#a#=#a#$ dan $#b#^2+#a#=#B#$."),
         S("Tulis semuanya dalam $u$", r"\int_0^{#b#}2x(x^2+#a#)^2\,dx=\int_{#a#}^{#B#}u^2\,du", "i_sub", ask=r"Menjadi apa $(x^2+#a#)^2$, dan menjadi apa $2x\,dx$?", why=r"$(x^2+#a#)^2$ menjadi $u^2$, dan $2x\,dx$ menjadi $du$."),
         S("Cari antiturunannya", r"\left[\frac{u^3}{3}\right]_{#a#}^{#B#}", "p_anti", ask="Apa antiturunan $u^2$?", why="Pangkatnya naik menjadi $3$, lalu dibagi $3$."),
         S("Masukkan batas", r"\frac{#B#^3-#a#^3}{3}=\frac{#B**3#-#a**3#}{3}=#(B**3-a**3)/3#", a="(B**3-a**3)/3", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#B#$ dan $#a#$ dimasukkan?", why="Batasnya sudah dalam $u$, jadi langsung dimasukkan ke $u$.")],
  a="1..5", b="1..3", let={"B": "a+b**2"})
flaw(r"Ketuk baris pertama yang salah saat menghitung $I=\int_0^1 #a#(#b#-#a#x)^3\,dx$.",
     [r"u=#b#-#a#x", r"du=-#a#\,dx", r"I=-\int_0^1 u^3\,du"], 2, r"I=-\int_{#b#}^{#b-a#}u^3\,du",
     msg=r"$0$ dan $1$ adalah batas $x$. Batas untuk $u=#b#-#a#x$ adalah $u(0)=#b#$ dan $u(1)=#b-a#$.", a="2..4", b="5..9")
order(r"Urutkan langkah untuk menghitung $\int_0^{\pi/2}\sin^{#j#}x\cos x\,dx$ dengan mengganti batasnya.",
      [r"Ambil $u=\sin x$, jadi $du=\cos x\,dx$.",
       r"Ganti batasnya: $u(0)=0$ dan $u(\pi/2)=1$.",
       r"Tulis integralnya dalam $u$: $\int_0^1 u^{#j#}\,du$.",
       r"Hitung $\left[\dfrac{u^{#j+1#}}{#j+1#}\right]_0^1=#1/(j+1)#$."],
      msg=r"Batas yang baru dihitung dari rumus $u$, jadi $u$ dipilih lebih dulu. Hasil akhirnya langsung didapat tanpa kembali ke $x$.", j="2..7")


# 4.5–4.6
node("i_sym", "Simetri dalam integral", "Symmetry of definite integrals", "i_ftc2 c_even", 7.0, topic="mvtint")
lesson(r"Kalau $f$ ganjil, luas di kiri dan di kanan $0$ saling menghapus, jadi integralnya nol. Kalau $f$ genap, kedua sisinya sama, jadi hitung satu sisi lalu kalikan dua. Ini hanya berlaku pada selang simetris, dari $-a$ sampai $a$.",
       r"\begin{aligned}f\text{ ganjil:}\quad&\int_{-a}^a f(x)\,dx=0\\ f\text{ genap:}\quad&\int_{-a}^a f(x)\,dx=2\int_0^a f(x)\,dx\end{aligned}",
       viz=dict(x=(-3, 3), y=(-3, 3), fns=["x**3/4-x/2"], fill_=dict(fn=0, lo=-2, hi=2)),
       trap=r"Menjawab nol tanpa melihat batasnya. $\int_{-1}^2 x^3\,dx$ tidak nol, karena selangnya tidak simetris.")
q(r"Manfaatkan simetri untuk menghitung $\int_{-#b#}^{#b#}(x^5+#a#x^2)\,dx$.", "2*a*b**3/3",
  {"0": ("c_even", r"Suku $x^5$ memang memberi $0$. Apakah $#a#x^2$ juga fungsi ganjil?"),
   "a*b**3/3": ("", r"Itu baru dari $0$ sampai $#b#$. Berapa bagian dari $-#b#$ sampai $0$?")},
  work=work(integral=("x**5+a*x**2", "x", "-b", "b")),
  steps=[S("Pisahkan kedua suku", r"\int_{-#b#}^{#b#}x^5\,dx+\int_{-#b#}^{#b#}#a#x^2\,dx", "c_even", ask="Suku mana yang ganjil, dan suku mana yang genap?", why=r"$x^5$ fungsi ganjil dan $#a#x^2$ fungsi genap, jadi dihitung dengan cara berbeda."),
         S("Suku ganjil jadi nol", r"\int_{-#b#}^{#b#}x^5\,dx=0", l=r"\int_{-#b#}^{#b#}x^5\,dx=", a="0", ask="Berapa integral fungsi ganjil pada selang simetris?", why=r"$(-x)^5=-x^5$. Luas di bawah sumbu-$x$ sama besar dengan luas di atasnya, jadi saling menghapus."),
         S("Suku genap: dua kali separuhnya", r"\int_{-#b#}^{#b#}#a#x^2\,dx=2\int_0^{#b#}#a#x^2\,dx", ask=r"Luas di kiri dan di kanan $0$ sama. Bagaimana menghitungnya dari satu sisi saja?", why=r"$(-x)^2=x^2$, jadi luas di kiri dan di kanan $0$ sama besar."),
         S("Cari antiturunannya", r"2\left[\frac{#a#x^3}{3}\right]_0^{#b#}", "p_anti", ask=r"Apa antiturunan $#a#x^2$?", why="Pangkatnya naik menjadi $3$, lalu dibagi $3$."),
         S("Masukkan batas", r"2\left(\frac{#a#\cdot #b#^3}{3}-0\right)=#2*a*b**3/3#", a="2*a*b**3/3", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#b#$ dan $0$ dimasukkan?", why=r"Nilai di batas atas dikurangi nilai di batas bawah. Suku $x^5$ tidak menambah apa-apa.")], a="2..7", b="1..4")
mc(r"Integral mana yang pasti nol karena simetri?",
   r"$\int_{-#a#}^{#a#}x\cos x\,dx$",
   [(r"$\int_{-#a#}^{#a#}x\sin x\,dx$", "c_even", r"$x$ dan $\sin x$ sama-sama ganjil. Hasil kali dua fungsi ganjil adalah fungsi genap."),
    (r"$\int_0^{#a#}x\cos x\,dx$", "", "Fungsinya memang ganjil, tetapi selangnya mulai dari $0$. Tidak ada sisi kiri yang bisa menghapusnya.")],
   msg=r"$x$ ganjil dan $\cos x$ genap, jadi hasil kalinya ganjil. Selangnya juga simetris.", a="1..6")
mc(r"Fungsi kontinu $f$ berperiode $#p#$, artinya grafiknya berulang setiap $#p#$ satuan. Jika $\int_0^{#p#} f(x)\,dx=#a#$, berapa $\int_1^{#p+1#} f(x)\,dx$?",
   "$#a#$", [("$#a*p#$", "", r"$#a#$ sudah nilai untuk satu periode penuh. Selang dari $1$ sampai $#p+1#$ panjangnya berapa periode?"),
             ("$0$", "", r"Berulang tidak berarti integralnya nol. Selang dari $1$ sampai $#p+1#$ juga satu periode penuh.")],
   steps=[S(r"Pecah di $x=#p#$", r"\int_1^{#p+1#} f(x)\,dx=\int_1^{#p#} f(x)\,dx+\int_{#p#}^{#p+1#} f(x)\,dx", "i_prop", ask="Di mana grafiknya mulai berulang?", why=r"Mulai $x=#p#$, grafiknya mengulang bagian yang dimulai dari $x=0$."),
          S("Geser potongan kedua", r"\int_{#p#}^{#p+1#} f(x)\,dx=\int_0^1 f(x)\,dx", ask=r"Grafik dari $#p#$ sampai $#p+1#$ sama dengan grafik di selang mana?", why=r"Karena $f(x+#p#)=f(x)$, kedua potongan itu sama bentuknya."),
          S("Gabungkan", r"\int_0^1 f(x)\,dx+\int_1^{#p#} f(x)\,dx=\int_0^{#p#} f(x)\,dx=#a#", "i_prop", ask=r"Selang dari $0$ sampai $1$ dan dari $1$ sampai $#p#$ bersambung menjadi apa?", why="Kedua selang bertemu di $x=1$, jadi integralnya bisa digabung.")], p="2..6", a="2..7")


node("i_mvt", "Nilai rata-rata fungsi dan titik pencapaiannya", "Mean value theorem for integrals",
     "i_ftc2 l_ivt c_avg", 7.0, topic="mvtint")
lesson(r"Nilai rata-rata $f$ adalah integralnya dibagi panjang selangnya. Itu tinggi persegi panjang yang luasnya sama dengan daerah di bawah grafik. Kalau $f$ kontinu, ada titik $c$ di selang itu dengan $f(c)$ sama dengan rata-ratanya.",
       r"\begin{gathered}f_{\text{rata}}=\frac1{b-a}\int_a^b f(x)\,dx\\ f(c)=f_{\text{rata}}\end{gathered}",
       viz=dict(x=(-.5, 3.5), y=(-1, 10), fns=["x**2"], hlines=[3], pts=[("sqrt(3)", 3)], fill_=dict(fn=0, lo=0, hi=3)),
       trap=r"Mengira $c$ selalu di tengah selang. Di gambar, $f(x)=x^2$ pada $[0,3]$ punya rata-rata $3$, dan $c=\sqrt3\approx1{,}73$.")
q(r"Berapa nilai rata-rata $f(x)=#3*a#x^2+#d#$ pada $[0,#b#]$?", "a*b**2+d",
  {"a*b**3+d*b": ("", r"Itu baru integralnya. Bagi dengan panjang selangnya, $#b#$."),
   "3*a*b": ("c_avg", r"Itu rata-rata laju perubahan, $\frac{f(#b#)-f(0)}{#b#}$. Di sini yang dirata-ratakan nilai $f$.")},
  work=work({"I": "a*b**3+d*b", r"f_{\text{rata}}": "a*b**2+d"}),
  steps=[S("Tulis rumusnya", r"f_{\text{rata}}=\frac{1}{#b#}\int_0^{#b#}(#3*a#x^2+#d#)\,dx", ask="Integralnya dibagi berapa?", why=r"Panjang selangnya $#b#-0=#b#$."),
         S("Cari antiturunannya", r"f_{\text{rata}}=\frac{1}{#b#}\left[#a#x^3+#d*x#\right]_0^{#b#}", "p_anti", ask=r"Apa antiturunan $#3*a#x^2+#d#$?", why="Naikkan pangkat tiap suku satu, lalu bagi dengan pangkat yang baru."),
         S("Masukkan batas", r"f_{\text{rata}}=\frac{#a#\cdot #b#^3+#d#\cdot #b#}{#b#}=\frac{#a*b**3+d*b#}{#b#}=#a*b**2+d#", l=r"f_{\text{rata}}=", a="a*b**2+d", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#b#$ dan $0$ dimasukkan, lalu dibagi $#b#$?", why="Di $x=0$ kedua sukunya nol.")], a="2..5", b="2..4", d="1..5")
q(r"Di titik $c$ mana pada $[0,#b#]$ nilai $f(x)=#a#x^2$ sama dengan nilai rata-ratanya?", "b/sqrt(3)",
  {"a*b**2/3": ("", r"Itu nilai rata-ratanya. Di $x$ berapa $f(x)$ sebesar itu?"),
   "b/2": ("", r"Itu titik tengah selangnya. Di sana $f$ bernilai $#a*b**2/4#$, sedangkan rata-ratanya $#a*b**2/3#$.")}, labels=["$c=$"], form="any",
  work=work({r"f_{\text{rata}}": "a*b**2/3", "c^2": "b**2/3", "c": "b/sqrt(3)"}),
  steps=[S("Cari nilai rata-ratanya", r"f_{\text{rata}}=\frac{1}{#b#}\left[\frac{#a#x^3}{3}\right]_0^{#b#}=#a*b**2/3#", l=r"f_{\text{rata}}=", a="a*b**2/3", ask="Berapa integralnya dibagi panjang selangnya?", why=r"Di $x=#b#$ nilainya $\frac{#a#\cdot #b#^3}{3}$, lalu dibagi $#b#$. Di $x=0$ nol."),
         S("Samakan dengan $f(c)$", r"#a#c^2=#a*b**2/3#", ask=r"Berapa $f(c)$? Samakan dengan rata-ratanya.", why=r"$c$ adalah titik tempat $f$ sama dengan rata-ratanya, dan $f(c)=#a#c^2$."),
         S("Bagi kedua ruas", l="c^2=", a="b**2/3", ask=r"Berapa $c^2$?", why=r"Kedua ruas dibagi $#a#$."),
         S("Ambil akarnya", r"c=\sqrt{#b**2/3#}=#b/sqrt(3)#", l="c=", a="b/sqrt(3)", skill="a_sqrt", ask=r"Akar mana yang ada di $[0,#b#]$?", why="Akar yang negatif berada di luar selang.")], a="2..5", b="2..6")
mc(r"Pada $[0,2]$, nilai $f$ adalah $0$ untuk $x<1$ dan $2$ untuk $x\ge1$. Rata-ratanya $1$. Kenapa tidak ada $c$ dengan $f(c)=1$?",
   r"Karena $f$ tidak kontinu: grafiknya meloncat dari $0$ ke $2$.",
   [("Karena integralnya tidak ada.", "i_geom", r"Integralnya ada. Dari $0$ sampai $1$ luasnya $0$, dan dari $1$ sampai $2$ luasnya $2$."),
    ("Karena teoremanya hanya untuk fungsi yang punya turunan.", "l_cont", r"Syaratnya hanya kontinu. $|x|$ tidak punya turunan di $0$, tetapi teoremanya tetap berlaku.")],
   msg=r"$f$ hanya bernilai $0$ atau $2$. Fungsi yang kontinu harus melewati $1$ dulu.")


node("i_trap", "Aturan trapesium", "Trapezoidal rule", "i_def", 6.7, topic="numint")
lesson(r"Hubungkan titik-titik pada grafik dengan garis lurus, lalu jumlahkan luas trapesium di bawahnya. Tinggi yang di tengah dipakai dua trapesium, jadi dihitung dua kali. Tinggi di kedua ujung dihitung sekali.",
       r"\begin{gathered}h=\frac{b-a}{n}\\ T_n=\frac h2(y_0+2y_1+\cdots+2y_{n-1}+y_n)\end{gathered}",
       trap=r"Salah menghitung $n$. Empat titik hanya membentuk tiga trapesium.")
q(r"Nilai $f$ di $x=0,#h#,#2*h#,#3*h#$ berturut-turut $#a#,4,#b#,3$. Taksir $\int_0^{#3*h#}f(x)\,dx$ dengan aturan trapesium.", "h*T/2",
  {"T/2": ("", r"Jumlah tingginya benar, dan sudah dibagi $2$. Yang belum masuk $h$, jarak antartitiknya."),
   "h*(a+4+b+3)/2": ("", r"Tinggi yang di tengah, $4$ dan $#b#$, dihitung dua kali.")},
  work=work({"h": "h", "T_3": "h*T/2"}),
  steps=[S("Cari jarak antartitik", l="h=", a="h", ask=r"Berapa jarak dari $x=0$ ke titik berikutnya?", why=r"Titik-titiknya $0,#h#,#2*h#,#3*h#$."),
         S("Jumlahkan tingginya", r"#a#+2\cdot4+2\cdot #b#+3=#T#", a="T", ask="Tinggi mana yang dihitung dua kali?", why="Tinggi yang di tengah dipakai trapesium di kiri dan di kanannya."),
         S(r"Kalikan dengan $\frac h2$", r"T_3=\frac{#h#}{2}\cdot #T#=#h*T/2#", a="h*T/2", l="T_3=", ask=r"Berapa jumlah tadi dikali $\frac{h}{2}$?", why=r"Luas satu trapesium adalah $\frac h2$ dikali jumlah kedua tingginya.")],
  h=[2, 3, 4], a="1..3", b="5..9", let={"T": "a+2*(4+b)+3"})
mc(r"$\int_0^2 x^2\,dx$ ditaksir dengan aturan trapesium. Hasilnya lebih besar atau lebih kecil dari nilai sebenarnya?",
   "Lebih besar, karena garis penghubungnya di atas kurva.",
   [("Lebih kecil, karena grafiknya naik.", "i_sigma_area", "Itu berlaku untuk jumlah kiri. Trapesium memakai tinggi di kedua ujung tiap bagian."),
    ("Tepat sama, karena jarak antartitiknya sama.", "", "Sisi atas trapesium lurus, sedangkan kurvanya melengkung. Selalu ada celah di antaranya.")],
   viz=dict(x=(-.25, 2.25), y=(-.5, 5), fns=["x**2", dict(e="x", lo=0, hi=1, c=2), dict(e="3*x-2", lo=1, hi=2, c=2)]),
   msg=r"$x^2$ cekung ke atas, jadi garis lurus di antara dua titiknya selalu berada di atas kurva.")
mc(r"Bagaimana mendapatkan taksiran trapesium $T_n$ dari jumlah kiri $L_n$ dan jumlah kanan $R_n$?",
   r"$\dfrac{L_n+R_n}{2}$", [(r"$L_n+R_n$", "", r"$L_n$ dan $R_n$ masing-masing sudah menaksir seluruh luas, jadi jumlahnya kira-kira dua kali luas."),
                           (r"$\dfrac{R_n-L_n}{2}$", "", "Coba fungsi konstan. $L_n$ dan $R_n$ sama besar, jadi hasilnya nol.")],
   msg="Luas satu trapesium adalah lebarnya dikali rata-rata tinggi kiri dan tinggi kanan.")


node("i_simpson", "Aturan Simpson", "Simpson’s rule", "i_trap", 6.9, topic="numint", conf="i_trap")
lesson(r"Aturan Simpson mengganti garis lurus pada trapesium dengan parabola. Satu parabola melewati tiga titik, jadi memakai dua bagian sekaligus dan $n$ harus genap. Bobot tingginya berselang-seling: $1,4,2,4,\dots,2,4,1$.",
       r"\begin{gathered}h=\frac{b-a}{n}\\ S_n=\frac h3(y_0+4y_1+2y_2+\cdots\\ \qquad{}+4y_{n-1}+y_n)\end{gathered}",
       trap=r"Bobot $4$ dan $2$ tertukar. Bobot $4$ untuk $y_1,y_3,y_5,\dots$, dan bobot $2$ untuk $y_2,y_4,\dots$ yang di tengah.")
q(r"Nilai $f$ di $x=0,#h#,#2*h#,#3*h#,#4*h#$ berturut-turut $2,#a#,5,#b#,4$. Taksir $\int_0^{#4*h#} f(x)\,dx$ dengan aturan Simpson.", "h*B/3",
  {"h*(6+2*(a+b+5))/2": ("i_trap", r"Itu aturan trapesium. Untuk Simpson, bobotnya $1,4,2,4,1$."),
   "h*(6+2*(a+b)+20)/3": ("", r"Bobot $4$ dan $2$ tertukar. Titik kedua berbobot $4$.")},
  work=work({"h": "h", "S_4": "h*B/3"}),
  steps=[S("Cari jarak antartitik", l="h=", a="h", ask=r"Berapa jarak dari $x=0$ ke titik berikutnya?", why=r"Lima titik membentuk empat bagian, masing-masing selebar $\frac{#4*h#}{4}=#h#$."),
         S("Jumlahkan dengan bobotnya", r"2+4\cdot #a#+2\cdot5+4\cdot #b#+4=#B#", a="B", ask=r"Pasang bobot $1,4,2,4,1$. Berapa jumlahnya?", why="Kedua ujung berbobot $1$. Yang di tengah berselang-seling, mulai dari $4$."),
         S(r"Kalikan dengan $\frac h3$", r"S_4=\frac{#h#}{3}\cdot #B#=#h*B/3#", a="h*B/3", l="S_4=", ask=r"Berapa jumlah tadi dikali $\frac h3$?", why=r"Faktor di depan aturan Simpson adalah $\frac h3$.")],
  a="2..5", b="6..9", h="1..3", where="a+b!=8", let={"B": "16+4*(a+b)"})
mc(r"Ada $#2*a#$ titik data dengan jarak yang sama. Bisakah aturan Simpson dipakai untuk semuanya sekaligus?",
   r"Tidak, karena ada $#2*a-1#$ bagian, jumlahnya ganjil.",
   [(r"Bisa, karena jumlah titiknya genap.", "", r"Yang harus genap jumlah bagiannya. Dari $#2*a#$ titik, ada berapa bagian?"),
    ("Bisa, asal kedua ujungnya berbobot satu.", "", "Bobot kedua ujungnya memang satu, tetapi bagiannya juga harus bisa dipasangkan dua-dua.")],
   msg="Satu parabola memakai dua bagian. Di sini akan tersisa satu bagian tanpa pasangan.", a="3..8")
mc(r"Pada aturan Simpson dengan $n=#2*a#$, berapa bobot $y_{#2*b#}$?",
   "$2$", [("$4$", "", r"Bobot $4$ untuk indeks ganjil, sedangkan $#2*b#$ genap."),
           ("$1$", "", r"Bobot $1$ hanya untuk kedua ujung, $y_0$ dan $y_{#2*a#}$.")],
   msg=r"Titik ini ujung parabola di kirinya dan ujung parabola di kanannya, jadi bobotnya $1+1=2$.", a="3..7", b="1..6", where="b<a")


node("i_error", "Batas galat integrasi numerik", "Quadrature error bounds", "i_simpson t_high", 7.1, topic="numint")
lesson(r"Rumus ini memberi batas seberapa jauh taksiran bisa meleset dari integral $I$. $M_2$ adalah batas untuk $|f''|$ dan $M_4$ batas untuk $|f^{(4)}|$ di selang itu. $h=\frac{b-a}{n}$ adalah lebar satu bagian.",
       r"\begin{gathered}|I-T_n|\le\frac{M_2(b-a)h^2}{12}\\ |I-S_n|\le\frac{M_4(b-a)h^4}{180}\end{gathered}",
       trap="Mengira batas ini galat sebenarnya. Galatnya bisa jauh lebih kecil, tetapi tidak mungkin lebih besar.")
q(r"Pada $[0,#b#]$, $f''$ kontinu dan $|f''(x)|\le #12*a#$. Integral $f$ ditaksir dengan $#b*k#$ trapesium. Menurut rumus, paling besar berapa galatnya?", "a*b/k**2",
  {"a*b/k": ("", r"Di rumusnya $h$ dikuadratkan."),
   "a/k**2": ("", r"Masih kurang satu faktor: panjang seluruh selang, $b-a=#b#$.")},
  work=work({"h": "1/k"}),
  steps=[S("Cari lebar satu bagian", r"h=\frac{#b#}{#b*k#}=#1/k#", "i_trap", a="1/k", l="h=", ask=r"Selang sepanjang $#b#$ dibagi $#b*k#$. Berapa lebarnya?", why=r"$h=\frac{b-a}{n}$, dengan $b-a=#b#$ dan $n=#b*k#$."),
         S("Masukkan ke rumus", r"\frac{M_2(b-a)h^2}{12}=\frac{#12*a#\cdot #b#}{12}\cdot\left(#1/k#\right)^2", ask=r"Berapa $M_2$, $b-a$, dan $h$ di soal ini?", why=r"$M_2=#12*a#$ adalah batas untuk $|f''|$."),
         S("Hitung", r"#a*b#\cdot #1/k**2#=#a*b/k**2#", a="a*b/k**2", ask="Berapa hasilnya setelah disederhanakan?", why=r"$\frac{#12*a#\cdot #b#}{12}=#a*b#$ dan $\left(#1/k#\right)^2=#1/k**2#$.")],
  a="1..4", b="2..5", k="2..4")
mc(r"Jumlah bagian pada aturan Simpson dijadikan dua kali lipat. Batas galatnya menjadi berapa kali semula?",
   r"$\dfrac1{16}$", [(r"$\dfrac14$", "", r"Itu untuk aturan trapesium, yang memakai $h^2$. Aturan Simpson memakai $h^4$."),
                     (r"$\dfrac12$", "", r"Itu perubahan $h$. Di rumusnya, $h$ dipangkatkan empat.")],
   steps=[S("Lihat perubahan $h$", r"h\ \to\ \frac h2", ask="Jumlah bagiannya dua kali lipat. Menjadi berapa lebarnya?", why="Selangnya tetap, jadi tiap bagian menjadi setengah lebar semula."),
          S("Pangkatkan empat", r"\left(\frac h2\right)^4=\frac{h^4}{16}", ask=r"Menjadi berapa $h^4$?", why=r"$M_4$ dan $b-a$ tidak berubah, jadi hanya $h^4$ yang berpengaruh.")])


# 5.1
node("i_area", "Luas antara kurva dengan irisan tegak", "Area with vertical slices", "i_ftc2 c_meet b_dist_sub", 7.0, topic="area")
lesson(r"Luas di antara dua kurva adalah integral dari kurva atas dikurangi kurva bawah. Kalau daerahnya tertutup, batas integralnya adalah titik potong kedua kurva. Geser $b$ untuk melihat luasnya bertambah.",
       r"A=\int_a^b [f(x)-g(x)]\,dx\quad(f\ge g)",
       viz=dict(x=(-.5, 3.5), y=(-1, 8), fns=["2*x", "x**2-x"], sliders=[("b", 0, 3, .1, 2.5)],
                fill_=dict(fn=0, g=1, lo=0, hi="b"), vlines=["b"]),
       trap="Tertukar antara kurva atas dan kurva bawah. Kalau luasnya keluar negatif, periksa lagi urutannya.")
q(r"Berapa luas daerah yang dibatasi $y=#a#x$ dan $y=x^2-#b#x$?", "d**3/6",
  {"-d**3/6": ("c_meet", r"Besarnya benar, tetapi luas tidak mungkin negatif. Di $x=1$, kurva mana yang lebih tinggi?"),
   "a*d**2/2": ("", r"Itu luas antara garis dan sumbu-$x$. Di soal, daerahnya dibatasi kurva apa di bagian bawah?")},
  work=work({"A": "d**3/6"}, solve=("x", [0, "d"]), integral=("d*x-x**2", "x", 0, "d")),
  steps=[S("Samakan kedua kurva", r"#a#x=x^2-#b#x\ \Rightarrow\ x^2-#d#x=0", "c_meet", ask="Di titik potong, nilai $y$ kedua kurva sama. Persamaan apa yang didapat?", why=r"Kurangi kedua ruas dengan $#a#x$, supaya salah satu ruasnya nol dan bisa difaktorkan."),
         S("Cari titik potongnya", r"x(x-#d#)=0\ \Rightarrow\ x=0\ \text{atau}\ x=#d#", "b_poly_roots", ask=r"Faktorkan $x^2-#d#x$. Kapan hasilnya nol?", why="Perkalian bernilai nol kalau salah satu faktornya nol. Kedua nilai $x$ ini menjadi batas integral."),
         S("Cari kurva yang di atas", r"x=1:\quad \underbrace{#a#}_{\text{garis}}>\underbrace{#1-b#}_{\text{parabola}}", ask=r"Coba $x=1$. Kurva mana yang lebih tinggi?", why=r"Di antara $0$ dan $#d#$ kedua kurva tidak berpotongan lagi, jadi cukup coba satu titik."),
         S("Atas dikurangi bawah", r"#a#x-(x^2-#b#x)=#d#x-x^2", a="d*x-x**2", skill="b_dist_sub", ask="Berapa garis dikurangi parabola?", why=r"Beri kurung pada $x^2-#b#x$, karena tanda minus mengenai kedua sukunya."),
         S("Tulis integralnya", r"A=\int_0^{#d#}(#d#x-x^2)\,dx", ask="Dari $x$ berapa sampai $x$ berapa daerahnya?", why=r"Daerahnya di antara kedua titik potong, dari $x=0$ sampai $x=#d#$."),
         S("Cari antiturunannya", r"A=\left[\frac{#d#x^2}{2}-\frac{x^3}{3}\right]_0^{#d#}", "p_anti", ask=r"Apa antiturunan $#d#x-x^2$?", why="Naikkan pangkat tiap suku satu, lalu bagi dengan pangkat yang baru."),
         S("Masukkan batas", r"A=\frac{#d**3#}{2}-\frac{#d**3#}{3}=#d**3/6#", l="A=", a="d**3/6", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#d#$ dan $0$ dimasukkan?", why=r"Di $x=0$ kedua suku nol. Di $x=#d#$, $\frac{#d#\cdot #d#^2}{2}=\frac{#d**3#}{2}$.")],
  a="2..5", b="2..5", where="b!=2*a", let={"d": "a+b"})
graph(r"Ketuk semua bagian tempat parabola berada di atas garis.",
      dict(x=(-3, 3), y=(-3, 5), fns=["x**2/2-1", "1"]),
      dict(t="region", cuts=[-3, -2, 2, 3], ok=[0, 2]),
      msg=r"Untuk $x<-2$ dan $x>2$, parabola lebih tinggi. Di bagian itu, luasnya dihitung dari parabola dikurangi garis.")
mc(r"Pada $[0,#a#]$, daerah dibatasi $y=-x$ dan $y=-x-#b#$. Integral mana yang memberi luasnya?",
   r"$\int_0^{#a#}[-x-(-x-#b#)]\,dx$",
   [(r"$\int_0^{#a#}[(-x-#b#)-(-x)]\,dx$", "c_meet", r"Urutannya terbalik. Di $x=0$, mana yang lebih tinggi, $0$ atau $-#b#$?"),
    (r"$\int_0^{#a#}(2x+#b#)\,dx$", "", "Itu menjumlahkan jarak kedua garis ke sumbu-$x$. Yang dicari jarak dari garis yang satu ke garis yang lain.")],
   msg=r"Garis $y=-x$ selalu $#b#$ satuan lebih tinggi. Atas dikurangi bawah tetap berlaku walaupun daerahnya di bawah sumbu-$x$.", a="2..5", b="2..6")


node("i_area_split", "Luas saat grafik bersilangan", "Splitting areas at crossings", "i_area c_abs_pw", 7.1, topic="area")
lesson(r"Kalau kedua kurva berpotongan di tengah selang, kurva yang di atas berganti. Pecah integralnya di titik potong itu, hitung atas dikurangi bawah di tiap bagian, lalu jumlahkan.",
       r"A=\int_a^b |f(x)-g(x)|\,dx",
       trap=r"Menghitung satu integral, lalu diberi nilai mutlak. Bagian positif dan negatifnya sudah telanjur saling mengurangi.")
q(r"Berapa luas daerah di antara $y=x^2$ dan $y=#a*a#$, dari $x=0$ sampai $x=#a+b#$?", "2*a**3/3+R",
  {"R-2*a**3/3": ("i_geom", r"Bagian kirinya terhitung negatif. Dari $x=0$ sampai $x=#a#$, mana yang di atas: garis atau parabola?"),
   "abs(2*a**3/3-R)": ("", "Kedua bagiannya sudah saling mengurangi sebelum diberi nilai mutlak. Hitung satu per satu.")},
  work=work({"A_1": "2*a**3/3", "A_2": "R", "A": "2*a**3/3+R"}),
  steps=[S("Cari titik potongnya", r"x^2=#a*a#\ \Rightarrow\ x=#a#", "c_meet", ask="Di mana kedua kurva berpotongan?", why=r"$x=-#a#$ juga memenuhi, tetapi di luar selang."),
         S("Bagian kiri: garis di atas", r"A_1=\int_0^{#a#}(#a*a#-x^2)\,dx", "i_area", ask=r"Dari $0$ sampai $#a#$, kurva mana yang di atas?", why=r"Coba $x=0$: garisnya di $#a*a#$, parabolanya di $0$."),
         S("Hitung luas kiri", r"A_1=\left[#a*a#x-\frac{x^3}3\right]_0^{#a#}=#2*a**3/3#", l="A_1=", a="2*a**3/3", skill="i_ftc2", ask="Berapa luas bagian kiri?", why=r"Di $x=#a#$ nilainya $#a**3#-\frac{#a**3#}{3}$. Di $x=0$ nol."),
         S("Bagian kanan: parabola di atas", r"A_2=\int_{#a#}^{#a+b#}(x^2-#a*a#)\,dx", "i_area", ask=r"Dari $#a#$ sampai $#a+b#$, kurva mana yang di atas?", why=r"Coba $x=#a+b#$: parabolanya di $#(a+b)**2#$, garisnya di $#a*a#$."),
         S("Hitung luas kanan", r"A_2=\left[\frac{x^3}3-#a*a#x\right]_{#a#}^{#a+b#}=#R#", l="A_2=", a="R", skill="i_ftc2", ask="Berapa luas bagian kanan?", why=r"Di $x=#a+b#$ nilainya $#(a+b)**3/3-a*a*(a+b)#$. Di $x=#a#$ nilainya $#-2*a**3/3#$."),
         S("Jumlahkan", r"A=#2*a**3/3#+#R#=#2*a**3/3+R#", l="A=", a="2*a**3/3+R", ask="Berapa jumlah kedua luas itu?", why="Kedua bagian sudah positif, jadi tinggal dijumlahkan.")],
  a="2..6", b="1..4", where="b*b*(3*a+b)<2*a**3", let={"R": "a*b**2+b**3/3"})
mc(r"Sebuah benda bergerak di garis lurus dengan kecepatan $v(t)=t-#a#$ m/s, dari $t=0$ sampai $t=#a+b#$ detik. Mana yang memberi jarak totalnya?",
   r"$-\int_0^{#a#}v(t)\,dt+\int_{#a#}^{#a+b#}v(t)\,dt$",
   [(r"$\int_0^{#a+b#}v(t)\,dt$", "i_ftc2", "Itu posisi akhir dikurangi posisi awal. Saat benda mundur, jaraknya tetap bertambah."),
    (r"$\left|\int_0^{#a+b#}v(t)\,dt\right|$", "", "Gerak mundur dan majunya sudah saling mengurangi sebelum diberi nilai mutlak.")],
   steps=[S("Cari kapan benda berbalik arah", r"t-#a#=0\ \Rightarrow\ t=#a#", "t_motion", ask="Kapan kecepatannya nol?", why=r"Sebelum $t=#a#$ kecepatannya negatif, sesudahnya positif."),
          S("Balik tanda bagian yang mundur", r"-\int_0^{#a#}v(t)\,dt+\int_{#a#}^{#a+b#}v(t)\,dt", ask="Bagian mana yang integralnya negatif?", why=r"Jarak total adalah $\int|v(t)|\,dt$, dan $|v|=-v$ saat $v$ negatif.")], a="2..6", b="1..5", where="a>b")


node("i_area_y", "Luas dengan irisan mendatar", "Area with horizontal slices", "i_area i_sym c_inv_f", 7.1, topic="area")
lesson(r"Kalau kurvanya berbentuk $x=\dots$, iris daerahnya mendatar. Panjang tiap pita adalah kurva kanan dikurangi kurva kiri. Integralnya terhadap $y$, dari titik potong bawah sampai titik potong atas; geser $t$ untuk melihat pitanya.",
       r"A=\int_c^d [x_{\text{kanan}}-x_{\text{kiri}}]\,dy",
       viz=dict(x=(-1, 5), y=(-2, 3), fns=["sqrt(x)", dict(e="-sqrt(x)", c=1), dict(e="x-2", c=2)], sliders=[("t", -1, 2, .1, 1)],
                hlines=["t"], pts=[("t**2", "t"), ("t+2", "t")]),
       trap=r"Memakai nilai $x$ dari titik potong sebagai batas. Integralnya terhadap $y$, jadi batasnya nilai $y$.")
q(r"Berapa luas daerah yang dibatasi parabola $x=y^2+#a#$ dan garis $x=#a+b*b#$?", "4*b**3/3",
  {"2*b**3/3": ("", r"Itu baru bagian di atas sumbu-$x$. Di bawahnya ada bagian yang sama besar."),
   "-4*b**3/3": ("", r"Luas tidak mungkin negatif. Di $y=0$, mana yang lebih kanan: garis atau parabola?")},
  work=work({"A": "4*b**3/3"}, solve=("y", ["-b", "b"]), integral=("b**2-y**2", "y", "-b", "b")),
  steps=[S("Cari titik potongnya", r"y^2+#a#=#a+b*b#\ \Rightarrow\ y=\pm #b#", "c_meet", ask=r"Di titik potong, nilai $x$ keduanya sama. Berapa $y$-nya?", why=r"Kurangi kedua ruas dengan $#a#$, jadi $y^2=#b*b#$."),
         S("Kanan dikurangi kiri", r"#a+b*b#-(y^2+#a#)=#b*b#-y^2", a="b**2-y**2", ask="Kurva mana yang di kanan? Berapa selisihnya?", why=r"Coba $y=0$: garisnya di $x=#a+b*b#$, parabolanya di $x=#a#$. Jadi garisnya di kanan."),
         S("Tulis integralnya", r"A=\int_{-#b#}^{#b#}(#b*b#-y^2)\,dy", ask="Dari $y$ berapa sampai $y$ berapa daerahnya?", why=r"Batasnya nilai $y$ di kedua titik potong."),
         S("Pakai simetri", r"A=2\int_0^{#b#}(#b*b#-y^2)\,dy", "i_sym", ask=r"$#b*b#-y^2$ fungsi genap. Bagaimana menghitungnya dari satu sisi saja?", why=r"Bagian di atas dan di bawah sumbu-$x$ sama besar."),
         S("Cari antiturunannya", r"A=2\left[#b*b#y-\frac{y^3}{3}\right]_0^{#b#}", "p_anti", ask=r"Apa antiturunan $#b*b#-y^2$ terhadap $y$?", why="Naikkan pangkat tiap suku satu, lalu bagi dengan pangkat yang baru."),
         S("Masukkan batas", r"A=2\left(#b**3#-\frac{#b**3#}{3}\right)=#4*b**3/3#", l="A=", a="4*b**3/3", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#b#$ dan $0$ dimasukkan?", why=r"$#b*b#\cdot #b#=#b**3#$. Di $y=0$ kedua sukunya nol.")], a="1..5", b="2..5")
mc(r"Daerah di antara parabola $x=y^2$ dan garis $x=y+#a*(a+1)#$ diiris mendatar. Integral mana yang memberi luasnya?",
   r"$\int_{-#a#}^{#a+1#}(y+#a*(a+1)#-y^2)\,dy$",
   [(r"$\int_{-#a#}^{#a+1#}(y^2-y-#a*(a+1)#)\,dy$", "", r"Urutannya terbalik. Di $y=0$, garisnya di $x=#a*(a+1)#$ dan parabolanya di $x=0$."),
    (r"$\int_0^{#(a+1)**2#}2\sqrt{x}\,dx$", "i_area", "Itu irisan tegak yang hanya memakai parabola. Sisi kanan daerahnya dibatasi garis.")],
   steps=[S("Samakan kedua kurva", r"y^2=y+#a*(a+1)#\ \Rightarrow\ y^2-y-#a*(a+1)#=0", "c_meet", ask=r"Di titik potong, nilai $x$ keduanya sama. Persamaan apa yang didapat?", why="Pindahkan semuanya ke satu ruas."),
          S("Cari titik potongnya", r"(y+#a#)(y-#a+1#)=0\ \Rightarrow\ y=-#a#\ \text{atau}\ y=#a+1#", "b_poly_roots", ask="Faktorkan. Kapan hasilnya nol?", why="Kedua nilai $y$ ini menjadi batas integral."),
          S("Tulis integralnya", r"A=\int_{-#a#}^{#a+1#}(y+#a*(a+1)#-y^2)\,dy", ask="Kurva mana yang di kanan?", why=r"Coba $y=0$: garisnya di $x=#a*(a+1)#$, parabolanya di $x=0$. Kanan dikurangi kiri.")], a="1..4")


q(r"Berapa luas daerah di antara parabola $x=y^2$ dan garis $x=#a#y$?", "a**3/6",
  {"-a**3/6": ("", r"Luas tidak mungkin negatif. Di $y=1$, mana yang lebih kanan: garis atau parabola?"),
   "a**3/2": ("", r"Itu luas antara sumbu-$y$ dan garisnya. Di sebelah kiri, daerahnya dibatasi parabola.")},
  work=work({"w(y)": "a*y-y**2", "A": "a**3/6"}, solve=("y", [0, "a"]), integral=("a*y-y**2", "y", 0, "a")),
  steps=[S("Samakan kedua kurva", r"y^2=#a#y\ \Rightarrow\ y^2-#a#y=0", "c_meet", ask=r"Di titik potong, nilai $x$ keduanya sama. Persamaan apa yang didapat?", why=r"Pindahkan $#a#y$ ke kiri. Jangan dibagi $y$, karena $y=0$ akan hilang."),
         S("Cari titik potongnya", r"y(y-#a#)=0\ \Rightarrow\ y=0\ \text{atau}\ y=#a#", "b_poly_roots", ask=r"Faktorkan $y^2-#a#y$. Kapan hasilnya nol?", why="Perkalian bernilai nol kalau salah satu faktornya nol."),
         S("Kanan dikurangi kiri", r"#a#y-y^2", a="a*y-y**2", ask="Kurva mana yang di kanan? Berapa selisihnya?", why=r"Coba $y=1$: garisnya di $x=#a#$, parabolanya di $x=1$. Jadi garisnya di kanan."),
         S("Tulis integralnya", r"A=\int_0^{#a#}(#a#y-y^2)\,dy", ask="Dari $y$ berapa sampai $y$ berapa daerahnya?", why=r"Batasnya nilai $y$ di kedua titik potong."),
         S("Cari antiturunannya", r"A=\left[\frac{#a#y^2}{2}-\frac{y^3}{3}\right]_0^{#a#}", "p_anti", ask=r"Apa antiturunan $#a#y-y^2$ terhadap $y$?", why="Naikkan pangkat tiap suku satu, lalu bagi dengan pangkat yang baru."),
         S("Masukkan batas", r"A=\frac{#a**3#}{2}-\frac{#a**3#}{3}=#a**3/6#", l="A=", a="a**3/6", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#a#$ dan $0$ dimasukkan?", why=r"$\frac{#a#\cdot #a#^2}{2}=\frac{#a**3#}{2}$. Di $y=0$ kedua sukunya nol.")],
  a="2..8")


# 5.2–5.3
node("i_slice", "Volume dari luas penampang", "Volume by cross sections", "i_ftc2 d_area c_model", 7.0, topic="volume")
lesson(r"Bayangkan benda diiris tipis-tipis seperti roti tawar. Volume satu irisan adalah luas permukaannya, $A(x)$, dikali tebalnya, $dx$. Integral menjumlahkan semua irisan.",
       r"V=\int_a^b A(x)\,dx",
       fig=slices("y = 2x", "3"),
       trap=r"Mengintegralkan panjang sisinya. Kalau irisannya persegi bersisi $2x$, yang diintegralkan adalah luasnya, $4x^2$.")
q(r"Alas sebuah benda adalah daerah di bawah garis $y=#a#x$, dari $x=0$ sampai $x=#b#$. Setiap irisan yang tegak lurus sumbu-$x$ berbentuk persegi yang berdiri di atas alas. Berapa volumenya?", "a**2*b**3/3",
  {"a*b**2/2": ("d_area", r"Kamu mengintegralkan $#a#x$, yaitu panjang sisi perseginya. Berapa luas perseginya?"),
   "a*b**3/3": ("b_coef_pow", r"Hampir. Dalam $(#a#x)^2$, angka $#a#$ juga dikuadratkan.")},
  fig=lambda e: slices(f"y = {e['a']}x", str(e["b"])),
  work=work({"A(x)": "a**2*x**2", "V": "a**2*b**3/3"}, integral=("a**2*x**2", "x", 0, "b")),
  steps=[S("Cari sisi perseginya", l="s=", a="a*x", ask=r"Di posisi $x$, berapa jarak dari sumbu-$x$ ke garis $y=#a#x$?", why=r"Sisi bawah persegi terletak di alas, dari sumbu-$x$ sampai garis $y=#a#x$."),
         S("Cari luas satu persegi", r"A(x)=(#a#x)^2=#a*a#x^2", l="A(x)=", a="a**2*x**2", skill="d_area", ask=r"Berapa luas persegi yang sisinya $#a#x$?", why="Luas persegi adalah sisi dikali sisi."),
         S("Tulis integralnya", r"V=\int_0^{#b#}#a*a#x^2\,dx", ask="Bendanya ada dari $x$ berapa sampai $x$ berapa?", why=r"Volume satu irisan adalah $A(x)\,dx$. Irisannya ada dari $x=0$ sampai $x=#b#$."),
         S("Cari antiturunannya", r"V=\left[\frac{#a*a#x^3}{3}\right]_0^{#b#}", "p_anti", ask=r"Apa antiturunan $#a*a#x^2$?", why="Pangkatnya naik menjadi $3$, lalu dibagi $3$."),
         S("Masukkan batas", r"V=\frac{#a*a#\cdot #b#^3}{3}-0=#a**2*b**3/3#", l="V=", a="a**2*b**3/3", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#b#$ dan $0$ dimasukkan?", why="Nilai di batas atas dikurangi nilai di batas bawah.")],
  a="2..5", b="2..5")
mc(r"Alas sebuah benda adalah daerah di bawah garis $y=#a#-x$, dari $x=0$ sampai $x=#a#$. Setiap irisan yang tegak lurus sumbu-$x$ berbentuk setengah lingkaran yang diameternya terletak di alas. Integral mana yang memberi volumenya?",
   r"$\dfrac{\pi}{8}\int_0^{#a#}(#a#-x)^2\,dx$",
   [(r"$\dfrac{\pi}{2}\int_0^{#a#}(#a#-x)^2\,dx$", "d_circ", r"Di sini $#a#-x$ dipakai sebagai jari-jari, padahal itu diameternya."),
    (r"$\dfrac{\pi}{4}\int_0^{#a#}(#a#-x)^2\,dx$", "d_circ", "Itu untuk lingkaran penuh. Irisannya setengah lingkaran.")],
   fig=lambda e: slices(f"y = {e['a']} − x", str(e["a"]), half=True, shrink=True),
   steps=[S("Cari jari-jarinya", r"r=\frac{#a#-x}{2}", "d_circ", ask=r"Diameternya $#a#-x$. Berapa jari-jarinya?", why=r"Diameternya membentang dari sumbu-$x$ sampai garis $y=#a#-x$. Jari-jari adalah setengahnya."),
          S("Cari luas setengah lingkaran", r"A(x)=\frac12\pi r^2=\frac12\pi\cdot\frac{(#a#-x)^2}{4}=\frac{\pi}{8}(#a#-x)^2", "d_circ", ask="Berapa luas setengah lingkaran dengan jari-jari itu?", why=r"Kuadrat dari $\frac{#a#-x}{2}$ adalah $\frac{(#a#-x)^2}{4}$."),
          S("Tulis integralnya", r"V=\frac{\pi}{8}\int_0^{#a#}(#a#-x)^2\,dx", ask="Bendanya ada dari $x$ berapa sampai $x$ berapa?", why=r"Volume satu irisan adalah $A(x)\,dx$. Irisannya ada dari $x=0$ sampai $x=#a#$.")], a="2..8")


node("i_disk", "Benda putar dengan metode cakram", "Disk method", "i_slice d_circ", 7.1, topic="volume")
lesson(r"Kalau daerah di bawah kurva diputar mengelilingi sumbu-$x$, setiap irisan tegaknya menjadi cakram. Jari-jarinya adalah tinggi kurva di situ, jadi volumenya integral dari $\pi R^2$. Geser $t$ untuk melihat jari-jarinya berubah.",
       r"V=\pi\int_a^b R(x)^2\,dx",
       viz=dict(x=(-1.5, 4), y=(-.5, 5), fns=["sqrt(2*x)"], sliders=[("t", 0, 3, .1, 1.5)],
                fill_=dict(fn=0, lo=0, hi=3), vlines=["t"], pts=[("t", "sqrt(2*t)"), ("t", 0)]),
       trap=r"Lupa mengkuadratkan jari-jarinya. Luas lingkaran $\pi R^2$, jadi yang diintegralkan juga $\pi R^2$.")
q(r"Daerah di bawah kurva $y=\sqrt{#a#x}$ dari $x=0$ sampai $x=#b#$ diputar mengelilingi sumbu-$x$. Berapa volumenya?", "pi*a*b**2/2",
  {"a*b**2/2": ("d_circ", r"Hampir. Luas lingkaran $\pi R^2$. Ke mana $\pi$-nya?"),
   "pi*2*sqrt(a)*b**Rational(3,2)/3": ("", "Yang kamu integralkan $R$. Rumus luas lingkaran memakai $R$ atau $R^2$?")},
  form="any", fig=lambda e: revolve(lambda x: x ** .5, labels=[(.3, .85, f"y = √({e['a']}x)", "end"), (1.12, .1, str(e["b"]), "start")], axis="x"),
  work=work({"R": "sqrt(a*x)", "V": "pi*a*b**2/2"}, integral=("pi*a*x", "x", 0, "b")),
  steps=[S("Cari jari-jarinya", r"R=\sqrt{#a#x}", l="R=", a="sqrt(a*x)", ask="Seberapa jauh kurva dari sumbu-$x$?", why="Pusat cakramnya di sumbu-$x$ dan tepinya di kurva."),
         S("Cari luas satu cakram", r"\pi R^2=\pi\left(\sqrt{#a#x}\right)^2=#a#\pi x", l=r"\pi R^2=", a="pi*a*x", skill="d_circ", ask="Berapa luas lingkaran dengan jari-jari itu?", why=r"Kuadrat dari $\sqrt{#a#x}$ adalah $#a#x$."),
         S("Tulis integralnya", r"V=\int_0^{#b#}#a#\pi x\,dx", "i_slice", ask="Cakramnya ada dari $x$ berapa sampai $x$ berapa?", why=r"Volume adalah integral dari luas irisannya. Daerahnya dari $x=0$ sampai $x=#b#$."),
         S("Cari antiturunannya", r"V=#a#\pi\left[\frac{x^2}{2}\right]_0^{#b#}", "p_anti", ask="Apa antiturunan $x$?", why=r"$#a#\pi$ konstanta, jadi bisa ditaruh di depan."),
         S("Masukkan batas", r"V=#a#\pi\left(\frac{#b#^2}{2}-0\right)=#pi*a*b**2/2#", l="V=", a="pi*a*b**2/2", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#b#$ dan $0$ dimasukkan?", why="Nilai di batas atas dikurangi nilai di batas bawah.")], a="2..7", b="2..5")
mc(r"Daerah di antara sumbu-$y$ dan kurva $x=y^2$, dari $y=0$ sampai $y=#b#$, diputar mengelilingi sumbu-$y$. Integral mana yang memberi volumenya?",
   r"$\pi\int_0^{#b#}y^4\,dy$",
   [(r"$\pi\int_0^{#b#}y^2\,dy$", "d_circ", r"$y^2$ baru jari-jarinya. Luas lingkaran memakai kuadrat jari-jari."),
    (r"$\pi\int_0^{#b*b#}x\,dx$", "", "Sumbu putarnya sumbu-$y$, jadi cakramnya bertumpuk ke atas. Diintegralkan terhadap $x$ atau $y$?")],
   steps=[S("Cari jari-jarinya", r"R=y^2", ask="Seberapa jauh kurva dari sumbu-$y$?", why="Sumbu putarnya sumbu-$y$, jadi jari-jarinya diukur mendatar dari sumbu itu ke kurva."),
          S("Cari luas satu cakram", r"\pi R^2=\pi\left(y^2\right)^2=\pi y^4", "d_circ", ask="Berapa luas lingkaran dengan jari-jari itu?", why=r"$(y^2)^2=y^4$, karena pangkatnya dikalikan."),
          S("Tulis integralnya", r"V=\pi\int_0^{#b#}y^4\,dy", "i_slice", ask="Cakramnya ada dari $y$ berapa sampai $y$ berapa?", why=r"Cakramnya bertumpuk dari $y=0$ sampai $y=#b#$, jadi integralnya terhadap $y$.")], b="2..6")


node("i_washer", "Benda putar dengan metode cincin", "Washer method", "i_disk i_area", 7.2, topic="volume")
lesson(r"Kalau ada celah antara daerah dan sumbu putar, benda putarnya berlubang. Setiap irisannya berbentuk cincin: lingkaran berjari-jari $R$ dikurangi lubang berjari-jari $r$. Geser $t$ untuk melihat $R$ berubah sementara $r$ tetap.",
       r"V=\pi\int_a^b (R^2-r^2)\,dx",
       viz=dict(x=(-1.5, 4), y=(-.5, 5), fns=["x+1", "1"], sliders=[("t", 0, 3, .1, 1.5)],
                fill_=dict(fn=0, g=1, lo=0, hi=3), vlines=["t"], pts=[("t", "t+1"), ("t", 1)]),
       trap=r"Menghitung $(R-r)^2$. Kuadratkan $R$ dan $r$ dulu, baru kurangkan. Untuk $R=3$ dan $r=1$, $R^2-r^2=8$, sedangkan $(R-r)^2=4$.")
q(r"Daerah di antara garis $y=#a#$ dan $y=x+#a#$, dari $x=0$ sampai $x=#b#$, diputar mengelilingi sumbu-$x$. Berapa volumenya?", "pi*(b**3/3+a*b**2)",
  {"pi*b**3/3": ("", r"Kamu memakai $(R-r)^2$. Kuadratkan $R$ dan $r$ dulu, baru kurangkan."),
   "pi*(b**3/3+a*b**2+a**2*b)": ("", r"Itu volume tanpa lubang. Lubangnya berbentuk tabung dengan jari-jari $#a#$.")},
  form="any", fig=lambda e: revolve(lambda x: .35 + .65 * x, lambda x: .35, [(.3, .85, f"y = x + {e['a']}", "end"), (1.07, .27, f"y = {e['a']}", "start")], axis="x"),
  work=work({"R": "x+a", "r": "a", "A(x)": "pi*(x**2+2*a*x)", "V": "pi*(b**3/3+a*b**2)"}, integral=("pi*(x**2+2*a*x)", "x", 0, "b")),
  steps=[S("Cari kedua jari-jarinya", r"R=x+#a#,\qquad r=#a#", ask=r"Berapa jarak tiap garis ke sumbu-$x$?", why=r"$R$ adalah jarak dari sumbu-$x$ ke garis yang jauh, dan $r$ jarak ke garis yang dekat."),
         S("Cari luas satu cincin", r"A(x)=\pi\left[(x+#a#)^2-#a#^2\right]", l="A(x)=", a="pi*(x**2+2*a*x)", skill="d_circ", ask="Berapa luas lingkaran besar dikurangi luas lubangnya?", why=r"Luas lingkaran besar $\pi R^2$ dikurangi luas lubang $\pi r^2$."),
         S("Jabarkan kuadratnya", r"A(x)=\pi(x^2+#2*a#x)", l="A(x)=", a="pi*(x**2+2*a*x)", skill="b_sq", ask=r"Jabarkan $(x+#a#)^2$. Apa yang tersisa setelah dikurangi $#a#^2$?", why=r"$(x+#a#)^2=x^2+#2*a#x+#a*a#$, lalu $#a*a#$ habis dikurangi $#a#^2$."),
         S("Tulis integralnya", r"V=\pi\int_0^{#b#}(x^2+#2*a#x)\,dx", "i_slice", ask="Cincinnya ada dari $x$ berapa sampai $x$ berapa?", why=r"Volume adalah integral dari luas irisannya. Daerahnya dari $x=0$ sampai $x=#b#$."),
         S("Cari antiturunannya", r"V=\pi\left[\frac{x^3}{3}+#a#x^2\right]_0^{#b#}", "p_anti", ask=r"Apa antiturunan $x^2+#2*a#x$?", why=r"Antiturunan $#2*a#x$ adalah $\frac{#2*a#x^2}{2}=#a#x^2$."),
         S("Masukkan batas", r"V=\pi\left(\frac{#b#^3}{3}+#a#\cdot #b#^2\right)=#pi*(b**3/3+a*b**2)#", l="V=", a="pi*(b**3/3+a*b**2)", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#b#$ dan $0$ dimasukkan?", why="Di $x=0$ kedua sukunya nol.")], a="2..5", b="2..5")
mc(r"Daerah di bawah garis $y=x$, dari $x=0$ sampai $x=#b#$, diputar mengelilingi garis $y=#a#$. Integral mana yang memberi volumenya?",
   r"$\pi\int_0^{#b#}[#a*a#-(#a#-x)^2]\,dx$",
   [(r"$\pi\int_0^{#b#}[(#a#-x)^2-#a*a#]\,dx$", "", r"Jari-jari luar dan dalamnya tertukar. Mana yang lebih jauh dari garis $y=#a#$: sumbu-$x$ atau garis $y=x$?"),
    (r"$\pi\int_0^{#b#}x^2\,dx$", "i_disk", r"Itu kalau diputar mengelilingi sumbu-$x$. Di soal, sumbu putarnya $y=#a#$.")],
   fig=lambda e: revolve(lambda x: 1, lambda x: 1 - .6 * x, [(.36, .6, "y = x", "end"), (1.07, 1.05, "x", "start")], below=True, axis=f"y = {e['a']}"),
   steps=[S("Cari jari-jari luarnya", r"R=#a#", ask=r"Berapa jarak dari garis $y=#a#$ ke sumbu-$x$?", why=r"Sisi daerah yang paling jauh dari sumbu putar adalah sumbu-$x$, yaitu $y=0$."),
          S("Cari jari-jari lubangnya", r"r=#a#-x", ask=r"Berapa jarak dari garis $y=#a#$ ke garis $y=x$?", why=r"Garis $y=x$ berada di bawah $y=#a#$, jadi jaraknya $#a#-x$."),
          S("Tulis integralnya", r"V=\pi\int_0^{#b#}[#a*a#-(#a#-x)^2]\,dx", ask="Berapa luas satu cincin?", why=r"Luas satu cincin adalah $\pi(R^2-r^2)$. Daerahnya dari $x=0$ sampai $x=#b#$.")], a="4..7", b="2..3")


node("i_shell", "Benda putar dengan kulit tabung", "Cylindrical shells", "i_area i_slice d_vol_cyl", 7.2, topic="volume")
lesson(r"Ambil pita tipis yang sejajar dengan sumbu putar. Kalau diputar, pita itu menjadi kulit tabung, dan kalau dibuka menjadi lembaran sepanjang $2\pi r$, setinggi $h$, setebal $dx$. Di gambar, sumbu putarnya garis $x=-1$; geser $t$ untuk melihat $r$ dan $h$ berubah.",
       r"V=2\pi\int_a^b r\cdot h\,dx",
       viz=dict(x=(-1.5, 4), y=(-.5, 5), fns=["3-x"], sliders=[("t", 0, 3, .1, 1.5)],
                fill_=dict(fn=0, lo=0, hi=3), vlines=[-1, "t"], pts=[("t", "3-t"), ("t", 0)]),
       trap=r"Selalu memakai $r=x$. Itu hanya benar kalau sumbu putarnya sumbu-$y$. Untuk sumbu putar $x=-1$, jaraknya $r=x+1$.")
q(r"Daerah di bawah garis $y=#a#-x$, dari $x=0$ sampai $x=#a#$, diputar mengelilingi garis $x=-#b#$. Tentukan volumenya dengan metode kulit tabung.", "pi*(a**3/3+b*a**2)",
  {"pi*a**3/3": ("", r"Kamu memakai $r=x$, yaitu jarak ke sumbu-$y$. Berapa jarak ke garis $x=-#b#$?"),
   "pi*(a**3/6+b*a**2/2)": ("d_circ", r"Hasilmu setengah dari yang benar. Keliling lingkaran itu $\pi r$ atau $2\pi r$?")},
  form="any", fig=lambda e: shell(f"x = −{e['b']}", f"y = {e['a']} − x", str(e["a"])),
  work=work({"r": "x+b", "h": "a-x", "V": "pi*(a**3/3+b*a**2)"}, integral=("2*pi*(x+b)*(a-x)", "x", 0, "a")),
  steps=[S("Cari jari-jarinya", l="r=", a="x+b", ask=r"Berapa jarak dari pita di posisi $x$ ke garis $x=-#b#$?", why=r"Jaraknya $x-(-#b#)=x+#b#$."),
         S("Cari tinggi pitanya", r"h=#a#-x", l="h=", a="a-x", skill="i_area", ask=r"Pita itu tegak dari sumbu-$x$ sampai garis. Berapa tingginya?", why=r"Ujung bawahnya di sumbu-$x$ dan ujung atasnya di garis $y=#a#-x$."),
         S("Tulis integralnya", r"V=2\pi\int_0^{#a#}(x+#b#)(#a#-x)\,dx", ask=r"Masukkan $r$ dan $h$ ke rumus kulit tabung. Dari $x$ berapa sampai $x$ berapa?", why=r"Volume satu kulit adalah $2\pi r\cdot h\cdot dx$. Daerahnya dari $x=0$ sampai $x=#a#$."),
         S("Kalikan kedua kurung", r"V=2\pi\int_0^{#a#}\left(#expand((x+b)*(a-x))#\right)dx", "b_foil", ask=r"Berapa $(x+#b#)(#a#-x)$ setelah dikalikan?", why="Setelah dikalikan, tiap suku bisa diintegralkan sendiri-sendiri."),
         S("Cari antiturunannya", r"V=2\pi\left[#-x**3/3+(a-b)*x**2/2+a*b*x#\right]_0^{#a#}", "p_anti", ask="Apa antiturunan tiap sukunya?", why="Naikkan pangkat tiap suku satu, lalu bagi dengan pangkat yang baru."),
         S("Masukkan batas", r"V=2\pi\left(-\frac{#a**3#}{3}#+(a-b)*a**2/2#+#a*a*b#\right)=#pi*(a**3/3+b*a**2)#", l="V=", a="pi*(a**3/3+b*a**2)", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#a#$ dan $0$ dimasukkan?", why="Di $x=0$ semua sukunya nol.")], a="2..6", b="2..5", where="a!=b")
mc(r"Daerah di antara sumbu-$y$ dan kurva $x=#a#-y^2$, dari $y=0$ sampai $y=#b#$, diputar mengelilingi sumbu-$x$. Integral mana yang memberi volumenya dengan metode kulit tabung?",
   r"$2\pi\int_0^{#b#}y(#a#-y^2)\,dy$",
   [(r"$2\pi\int_0^{#b#}y^2(#a#-y^2)\,dy$", "d_circ", r"Rumus kulit tabung memakai keliling, $2\pi r$. Jari-jarinya tidak dikuadratkan."),
    (r"$\pi\int_0^{#b#}(#a#-y^2)^2\,dy$", "i_disk", r"Itu metode cakram untuk putaran mengelilingi sumbu-$y$. Di soal, sumbu putarnya sumbu-$x$.")],
   steps=[S("Cari jari-jarinya", r"r=y", ask=r"Berapa jarak dari pita di ketinggian $y$ ke sumbu-$x$?", why=r"Pitanya harus sejajar dengan sumbu-$x$, jadi mendatar. Jaraknya ke sumbu-$x$ adalah $y$."),
          S("Cari panjang pitanya", r"h=#a#-y^2", ask=r"Pita itu mendatar dari sumbu-$y$ sampai kurva. Berapa panjangnya?", why=r"Ujung kirinya di $x=0$ dan ujung kanannya di $x=#a#-y^2$."),
          S("Tulis integralnya", r"V=2\pi\int_0^{#b#}y(#a#-y^2)\,dy", ask=r"Masukkan $r$ dan $h$ ke rumus. Dari $y$ berapa sampai $y$ berapa?", why=r"Tebal pita mendatar adalah $dy$, jadi integralnya terhadap $y$, dari $0$ sampai $#b#$.")], b=[2, 3], a="5..12", where="a>b*b")
match(r"Daerah di bawah garis $y=x$, dari $x=1$ sampai $x=3$, diputar. Pasangkan sumbu putar dan arah pitanya dengan metode yang cocok.",
      [(r"Sumbu-$x$, pita tegak", r"Cakram, $dx$"),
       (r"Sumbu-$y$, pita mendatar", r"Cincin, $dy$"),
       (r"Sumbu-$y$, pita tegak", r"Kulit tabung, $dx$")],
      msg=r"Pita yang sejajar dengan sumbu putar menjadi kulit tabung. Pita yang tegak lurus menjadi cakram kalau menempel di sumbu, dan menjadi cincin kalau ada celah.")


# 5.4
node("i_arclen", "Panjang busur grafik", "Arc length of a graph", "i_sub_def c_dist t_pow", 7.2, topic="arclen")
lesson(r"Potong kurvanya menjadi ruas-ruas kecil yang hampir lurus. Menurut Pythagoras, panjang tiap ruas $\sqrt{(dx)^2+(dy)^2}$, atau $\sqrt{1+(y')^2}\,dx$. Integral menjumlahkan semua ruas itu.",
       r"L=\int_a^b\sqrt{1+[f'(x)]^2}\,dx",
       trap=r"Memasukkan $f(x)$ ke dalam akar. Yang dikuadratkan adalah turunannya, $f'(x)$.")
q(r"Berapa panjang kurva $y=#2*a#x^{3/2}$ dari $x=0$ sampai $x=#b#$?", "2*(B**Rational(3,2)-1)/(3*k)",
  {"2*B**Rational(3,2)/(3*k)": ("i_sub_def", r"Nilai di batas bawah belum dikurangkan. Saat $x=0$, isi akarnya $1$, jadi nilainya tidak nol."),
   "2*a*b**Rational(3,2)": ("", r"Itu hanya kenaikan $y$-nya. Kurvanya juga bergerak ke kanan.")},
  form="any", work=work({"y": "2*a*x**Rational(3,2)", "y'": "3*a*sqrt(x)", "u": "1+k*x", "L": "2*(B**Rational(3,2)-1)/(3*k)"}, integral=("sqrt(1+k*x)", "x", 0, "b")),
  steps=[S("Turunkan", r"y'=#2*a#\cdot\tfrac32x^{1/2}=#3*a#\sqrt x", l="y'=", a="3*a*sqrt(x)", skill="t_pow", ask=r"Berapa turunan $#2*a#x^{3/2}$?", why=r"Kalikan dengan pangkatnya, $\frac32$, lalu kurangi pangkatnya satu."),
         S("Kuadratkan", r"(y')^2=\left(#3*a#\sqrt x\right)^2=#k#x", l="(y')^2=", a="k*x", ask=r"Berapa $\left(#3*a#\sqrt x\right)^2$?", why=r"$#3*a#^2=#k#$ dan $(\sqrt x)^2=x$."),
         S("Tulis integralnya", r"L=\int_0^{#b#}\sqrt{1+#k#x}\,dx", ask="Masukkan ke rumus panjang kurva. Apa isi akarnya?", why=r"Rumusnya $\int\sqrt{1+(y')^2}\,dx$."),
         S("Substitusi $u=1+#k#x$", r"L=\frac1{#k#}\int_1^{#B#}\sqrt u\,du", "i_sub_def", ask=r"Berapa $u$ di $x=0$ dan di $x=#b#$? Menjadi apa $dx$?", why=r"$du=#k#\,dx$, jadi $dx=\frac1{#k#}\,du$. Batasnya $u(0)=1$ dan $u(#b#)=#B#$."),
         S("Cari antiturunannya", r"L=\frac1{#k#}\left[\tfrac23u^{3/2}\right]_1^{#B#}", "p_anti_gen", ask=r"Apa antiturunan $\sqrt u=u^{1/2}$?", why=r"Pangkatnya naik menjadi $\frac32$. Membagi dengan $\frac32$ sama dengan mengalikan $\frac23$."),
         S("Masukkan batas", r"L=#Rational(2,3*k)#\left(#B#\sqrt{#B#}-1\right)", l="L=", a="2*(B**Rational(3,2)-1)/(3*k)", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#B#$ dan $1$ dimasukkan?", why=r"$\frac1{#k#}\cdot\frac23=#Rational(2,3*k)#$, $\ #B#^{3/2}=#B#\sqrt{#B#}$, dan $1^{3/2}=1$.")],
  a="1..3", b="1..4", let={"k": "9*a**2", "B": "1+k*b"})
mc(r"Integral mana yang memberi panjang kurva $x=y^#j#+#a#$ dari $y=1$ sampai $y=#b#$?",
   r"$\int_1^{#b#}\sqrt{1+#j*j#y^{#2*j-2#}}\,dy$",
   [(r"$\int_1^{#b#}\sqrt{1+(y^#j#+#a#)^2}\,dy$", "", r"Yang dikuadratkan di sini $x$. Seharusnya turunannya, $\frac{dx}{dy}$."),
    (r"$\int_1^{#b#}(1+#j#y^{#j-1#})\,dy$", "c_dist", "Itu menjumlahkan sisi tegak dan sisi datar. Panjang ruasnya adalah sisi miring, jadi pakai Pythagoras.")],
   steps=[S(r"Turunkan terhadap $y$", r"\frac{dx}{dy}=#j*y**(j-1)#", "t_pow", ask=r"Di sini $x$ ditulis dalam $y$. Berapa $\frac{dx}{dy}$?", why=r"Kurvanya berbentuk $x=\dots$, jadi peran $x$ dan $y$ di rumusnya ditukar."),
          S("Kuadratkan", r"\left(\frac{dx}{dy}\right)^2=#j*j#y^{#2*j-2#}", "b_exp_pow", ask=r"Berapa $\left(#j*y**(j-1)#\right)^2$?", why=r"$#j#^2=#j*j#$, dan pangkatnya dikali $2$."),
          S("Tulis integralnya", r"L=\int_1^{#b#}\sqrt{1+#j*j#y^{#2*j-2#}}\,dy", ask="Masukkan ke rumus panjang kurva. Apa isi akarnya?", why=r"Rumusnya $\int\sqrt{1+\left(\frac{dx}{dy}\right)^2}\,dy$, dengan batas nilai $y$.")], j="3..5", b="2..5", a="1..4")


node("i_arc_param", "Panjang lintasan parametrik", "Parametric arc length", "i_arclen f_param t_sincos", 7.3, topic="arclen")
lesson(r"Kalau $x$ dan $y$ bergantung pada waktu $t$, kelajuan titiknya $\sqrt{[x'(t)]^2+[y'(t)]^2}$. Panjang lintasan adalah integral dari kelajuan itu. Bagian yang dilewati dua kali dihitung dua kali.",
       r"L=\int_a^b\sqrt{[x'(t)]^2+[y'(t)]^2}\,dt",
       trap=r"Lupa mengambil akarnya. $[x'(t)]^2+[y'(t)]^2$ baru kuadrat kelajuannya.")
q(r"Sebuah titik bergerak dengan $x=#a#\cos t$ dan $y=#a#\sin t$, dari $t=0$ sampai $t=\frac{\pi}{#b#}$. Berapa panjang lintasannya?", "a*pi/b",
  {"a**2*pi/b": ("", r"Kuadrat kelajuannya $#a*a#$. Kelajuannya berapa?"),
   "2*pi*a": ("d_arc", r"Itu keliling satu lingkaran penuh. Titiknya hanya bergerak sampai $t=\frac{\pi}{#b#}$.")},
  form="any", work=work({"x'": "-a*sin(t)", "y'": "a*cos(t)", "v": "a", "y(t)": "a*sin(t)", "L": "a*pi/b"}),
  steps=[S("Turunkan $x$ dan $y$", r"x'=-#a#\sin t,\qquad y'=#a#\cos t", "t_sincos", ask="Berapa turunan $x$ dan $y$ terhadap $t$?", why=r"Turunan $\cos t$ adalah $-\sin t$, dan turunan $\sin t$ adalah $\cos t$."),
         S("Jumlahkan kuadratnya", r"#a*a#\sin^2t+#a*a#\cos^2t=#a*a#", "d_pyid", l="(x')^2+(y')^2=", a="a**2", ask=r"Berapa $(x')^2+(y')^2$?", why=r"$\sin^2t+\cos^2t=1$."),
         S("Tulis integralnya", r"L=\int_0^{\pi/#b#}\sqrt{#a*a#}\,dt=\int_0^{\pi/#b#}#a#\,dt", ask="Berapa kelajuannya?", why=r"Kelajuannya $\sqrt{#a*a#}=#a#$, sama sepanjang gerak."),
         S("Hitung", r"L=#a#\cdot\frac{\pi}{#b#}=#a*pi/b#", l="L=", a="a*pi/b", skill="i_prop", ask=r"Berapa integral konstanta $#a#$ dari $0$ sampai $\frac{\pi}{#b#}$?", why="Integral konstanta adalah konstanta dikali panjang selangnya.")], a="2..6", b="2..5", where="a!=2*b")
mc(r"Sebuah titik mengelilingi lingkaran berjari-jari $r$ satu putaran, lalu kembali satu putaran ke arah sebaliknya. Berapa panjang lintasannya?",
   r"$4\pi r$", [(r"$2\pi r$", "", "Itu satu putaran. Titiknya berputar berapa kali?"),
                 ("$0$", "i_ftc2", "Titiknya memang kembali ke tempat semula, tetapi panjang lintasannya tetap bertambah saat ia berbalik arah.")],
   msg=r"Tiap putaran panjangnya $2\pi r$, ke arah mana pun.")


# 5.5
node("i_work_spring", "Kerja untuk meregangkan pegas", "Work on a spring", "i_ftc2 a_proportion a_units", 7.1, topic="work")
lesson(r"Gaya untuk menarik pegas sebanding dengan pertambahan panjangnya: $F(x)=kx$ (hukum Hooke). Karena gayanya terus bertambah, kerjanya dihitung dengan integral. $x$ diukur dari panjang alami pegas, dalam meter.",
       r"F(x)=kx,\qquad W=\int_a^b kx\,dx",
       trap=r"Memakai panjang total pegas sebagai $x$. Pegas dengan panjang alami $0{,}5$ m yang ditarik sampai $0{,}7$ m punya $x=0{,}2$.")
q(r"Untuk menahan sebuah pegas yang bertambah panjang $10$ cm, diperlukan gaya $#k#$ N. Berapa kerja (dalam J) untuk menariknya lagi, dari pertambahan $10$ cm sampai $#10*b#$ cm?",
  "k*(b*b-1)/20",
  {"k*b*b/20": ("", r"Itu kerja mulai dari panjang alaminya. Di soal, pegasnya sudah bertambah $10$ cm."),
   "k*b*(b-1)/10": ("", "Kamu memakai gaya akhir untuk seluruh tarikan. Gayanya bertambah sedikit demi sedikit, jadi perlu integral.")},
  work=work({"k": "10*k", "F(x)": "10*k*x", "W": "k*(b*b-1)/20"}, integral=("10*k*x", "x", "1/10", "b/10")),
  steps=[S("Ubah ke meter", r"10\ \text{cm}=0{,}1\ \text{m},\qquad #10*b#\ \text{cm}=#d:b/10#\ \text{m}", "a_units", ask="Berapa kedua pertambahan panjang itu dalam meter?", why=r"$1$ m sama dengan $100$ cm. Joule memakai meter."),
         S("Cari konstanta pegasnya", r"k=\frac{F}{x}=\frac{#k#}{0{,}1}=#10*k#", "a_proportion", l="k=", a="10*k", ask=r"$F=kx$. Berapa $k$ kalau $F=#k#$ dan $x=0{,}1$?", why=r"Dari $F=kx$, bagi kedua ruas dengan $x$. Satuannya N/m."),
         S("Tulis integralnya", r"W=\int_{0{,}1}^{#d:b/10#}#10*k#x\,dx", ask=r"Dari $x$ berapa sampai $x$ berapa pegasnya ditarik?", why=r"Gayanya $F(x)=#10*k#x$. Tarikannya mulai saat $x$ sudah $0{,}1$."),
         S("Cari antiturunannya", r"W=\left[#5*k#x^2\right]_{0{,}1}^{#d:b/10#}", "p_anti", ask=r"Apa antiturunan $#10*k#x$?", why=r"Pangkatnya naik menjadi $2$, lalu $#10*k#$ dibagi $2$."),
         S("Masukkan batas", r"W=#5*k#\cdot #d:b*b/100#-#5*k#\cdot0{,}01=#k*(b*b-1)/20#", l="W=", a="k*(b*b-1)/20", skill="i_ftc2", ask="Berapa nilai di batas atas dikurangi nilai di batas bawah?", why=r"$#d:b/10#^2=#d:b*b/100#$ dan $0{,}1^2=0{,}01$. Satuannya joule.")], k=[5, 10, 15, 20, 25], b="3..5")
mc(r"Panjang alami sebuah pegas $#a#$ m. Pegas itu ditarik dari panjang $#a+1#$ m sampai $#a+3#$ m. Kalau konstanta pegasnya $k$, integral mana yang memberi kerjanya?",
   r"$\int_1^3 kx\,dx$",
   [(r"$\int_{#a+1#}^{#a+3#}kx\,dx$", "", r"Itu memakai panjang total pegas. $x$ diukur dari panjang alaminya, $#a#$ m."),
    (r"$\int_0^2 kx\,dx$", "", r"Tarikannya memang $2$ m, tetapi mulainya saat pegas sudah bertambah $1$ m.")],
   steps=[S("Cari pertambahan panjangnya", r"#a+1#-#a#=1,\qquad #a+3#-#a#=3", ask="Berapa pertambahan panjang di awal dan di akhir?", why=r"$x$ adalah panjang pegas dikurangi panjang alaminya."),
          S("Tulis integralnya", r"W=\int_1^3 kx\,dx", ask="Gayanya $kx$. Dari $x$ berapa sampai $x$ berapa?", why="Kerja adalah integral gaya, dari pertambahan awal sampai pertambahan akhir.")], a="2..5")


node("i_work_pump", "Kerja untuk memompa cairan", "Pumping work", "i_slice d_sim_var", 7.2, topic="work")
lesson(r"Bagi cairannya menjadi lapisan mendatar yang tipis. Lapisan di ketinggian $y$ beratnya $\gamma A(y)\,dy$, dengan $\gamma$ berat per m³ dan $A(y)$ luas lapisannya. Lapisan itu diangkat sejauh $H-y$, dengan $H$ tinggi saluran keluarnya.",
       r"W=\int_a^b \gamma\,A(y)\,(H-y)\,dy",
       fig=tank("b", "H"),
       trap=r"Mengalikan dengan $g$ lagi. Kalau $\gamma$ dalam $\mathrm{N/m^3}$, $g$ sudah termasuk.")
q(r"Sebuah bak berdinding tegak dengan luas alas $#a#$ m² berisi air sedalam $#b#$ m. Semua airnya dipompa ke saluran yang tingginya $#H#$ m dari dasar bak. Berat air $10$ kN/m³. Berapa kerjanya, dalam kJ?",
  "10*a*(H*b-b**2/2)",
  {"10*a*H*b": ("", r"Kamu mengangkat semua air setinggi $#H#$ m. Hanya air di dasar yang diangkat sejauh itu."),
   "5*a*b**2": ("", r"Itu baru sampai permukaan air. Salurannya di ketinggian $#H#$ m.")},
  fig=lambda e: tank(f"{e['b']} m", f"{e['H']} m"),
  work=work({"W": "10*a*(H*b-b**2/2)"}, integral=("10*a*(H-y)", "y", 0, "b")),
  steps=[S("Cari berat satu lapisan", r"10\cdot #a#\,dy=#10*a#\,dy", "i_slice", ask="Berapa volume lapisan setebal $dy$? Lalu berapa beratnya?", why=r"Volumenya luas alas dikali tebal, $#a#\,dy$. Tiap m³ beratnya $10$ kN."),
         S("Cari jarak angkatnya", r"#H#-y", a="H-y", ask=r"Berapa jarak dari ketinggian $y$ ke saluran?", why=r"Salurannya di ketinggian $#H#$ dan lapisannya di ketinggian $y$."),
         S("Tulis integralnya", r"W=\int_0^{#b#}#10*a#(#H#-y)\,dy", ask="Airnya ada dari $y$ berapa sampai $y$ berapa?", why=r"Kerja satu lapisan adalah berat dikali jarak angkat. Airnya ada dari $y=0$ sampai $y=#b#$."),
         S("Cari antiturunannya", r"W=#10*a#\left[#H#y-\frac{y^2}{2}\right]_0^{#b#}", "p_anti", ask=r"Apa antiturunan $#H#-y$ terhadap $y$?", why=r"$#10*a#$ konstanta, jadi bisa ditaruh di depan."),
         S("Masukkan batas", r"W=#10*a#\left(#H*b#-\frac{#b*b#}{2}\right)=#10*a*(H*b-b**2/2)#", l="W=", a="10*a*(H*b-b**2/2)", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#b#$ dan $0$ dimasukkan?", why=r"$#H#\cdot #b#=#H*b#$ dan $#b#^2=#b*b#$. Satuannya kN·m, sama dengan kJ.")],
  a="2..5", b="2..4", c="1..3", let={"H": "b+c"})
mc(r"Tangki berbentuk kerucut terbalik penuh cairan. Tingginya $#2*a#$ m dan jari-jari atasnya $#a#$ m. Cairannya, dengan berat $\gamma$ per m³, dipompa sampai bibir tangki. Kalau $y$ diukur dari ujung bawah, integral mana yang memberi kerjanya?",
   r"$\gamma\pi\int_0^{#2*a#}(y/2)^2(#2*a#-y)\,dy$",
   [(r"$\gamma\pi\int_0^{#2*a#}#a*a#(#2*a#-y)\,dy$", "d_sim_var", r"Itu menganggap semua lapisan berjari-jari $#a#$, seperti tabung. Di kerucut, lapisan bawah lebih kecil."),
    (r"$\gamma\pi\int_0^{#2*a#}(y/2)^2y\,dy$", "", r"$y$ adalah ketinggian lapisan dari bawah. Berapa jaraknya ke bibir tangki?")],
   fig=lambda e: cone(f"{e['a']} m", f"{2*e['a']} m"),
   steps=[S("Cari jari-jari lapisannya", r"\frac ry=\frac{#a#}{#2*a#}\ \Rightarrow\ r=\frac y2", "d_sim_var", ask=r"Berapa jari-jari lapisan di ketinggian $y$?", why="Segitiga kecil dan segitiga besar di penampang kerucut sebangun."),
          S("Cari luas lapisannya", r"A(y)=\pi r^2=\pi\left(\frac y2\right)^2", "d_circ", ask="Berapa luas lingkaran dengan jari-jari itu?", why="Tiap lapisan berbentuk lingkaran."),
          S("Cari jarak angkatnya", r"#2*a#-y", ask=r"Berapa jarak dari ketinggian $y$ ke bibir tangki?", why=r"Bibir tangki di ketinggian $#2*a#$."),
          S("Tulis integralnya", r"W=\int_0^{#2*a#}\gamma\pi\left(\frac y2\right)^2(#2*a#-y)\,dy", ask="Berapa berat satu lapisan dikali jarak angkatnya?", why=r"Beratnya $\gamma A(y)\,dy$. Tangkinya penuh, jadi $y$ dari $0$ sampai $#2*a#$.")], a="2..5")


# 5.6
node("i_mass1", "Pusat massa pada garis", "Point masses on a line", "a_fr_complex c_coord", 6.9, topic="mass")
lesson(r"Pusat massa adalah titik tumpu yang membuat batang seimbang. Kalikan tiap massa dengan posisinya, jumlahkan, lalu bagi dengan massa total. Jumlah $M$ itu disebut momen.",
       r"M=\sum_i m_i x_i,\qquad \bar x=\frac{M}{\sum_i m_i}",
       trap=r"Lupa tanda negatif. Beban $2$ kg di $x=-4$ memberi $2\cdot(-4)=-8$.")
q(r"Dua beban diletakkan pada batang yang sangat ringan: $2$ kg di $x=-#a#$ m dan $3$ kg di $x=#b#$ m. Di mana pusat massanya, dalam meter?", "M/5",
  {"(b-a)/2": ("", r"Itu titik tengah kedua beban. Beban $3$ kg lebih berat, jadi pusat massanya lebih dekat ke sana."),
   "(3*b+2*a)/5": ("", r"Beban $2$ kg ada di kiri $0$, jadi posisinya $-#a#$.")},
  labels=[r"$\bar x=$"], work=work({"M": "M", "m": "5", r"\bar x": "M/5"}),
  steps=[S("Kalikan massa dengan posisinya", r"M=2\cdot(-#a#)+3\cdot #b#=#M#", l="M=", a="M", ask="Berapa jumlah massa dikali posisi untuk kedua beban?", why=r"Beban di kiri $0$ punya posisi negatif."),
         S("Jumlahkan massanya", r"m=2+3=5", l="m=", a="5", ask="Berapa massa totalnya?", why="Kedua beban dijumlahkan, di mana pun letaknya."),
         S("Bagi", r"\bar x=\frac Mm=#M/5#", l=r"\bar x=", a="M/5", ask=r"Berapa $M$ dibagi massa total?", why=r"Rumusnya $\bar x=\frac Mm$.")],
  a="2..7", b="1..6", where="2*a!=3*b", let={"M": "3*b-2*a"})
mc(r"Dua beban diletakkan di $x=0$ dan $x=#b#$. Pusat massanya lebih dekat ke $0$. Beban mana yang lebih berat?",
   r"Beban di $x=0$",
   [(r"Beban di $x=#b#$", "", "Pusat massa selalu lebih dekat ke beban yang lebih berat."),
    ("Keduanya sama berat", "", "Kalau sama berat, pusat massanya tepat di tengah.")],
   msg="Supaya seimbang, massa dikali jarak ke titik tumpu harus sama di kedua sisi. Yang jaraknya lebih pendek harus lebih berat.", b="2..9")


node("i_rod", "Batang dengan massa jenis linear", "Continuous mass along a rod", "i_mass1 i_ftc2", 7.1, topic="mass")
lesson(r"Kalau massanya tersebar di sepanjang batang, potong batangnya tipis-tipis. Massa satu potong adalah $\rho(x)\,dx$, dengan $\rho(x)$ massa per meter di titik $x$. Jumlah di rumus pusat massa berubah menjadi integral.",
       r"\begin{gathered}m=\int_a^b\rho(x)\,dx\\ M=\int_a^b x\,\rho(x)\,dx\\ \bar x=\frac Mm\end{gathered}",
       trap=r"Lupa faktor $x$ saat menghitung $M$. Tanpa $x$, integralnya hanya memberi massa.")
q(r"Sebuah batang terletak dari $x=0$ sampai $x=#b#$ m. Massa per meternya $\rho(x)=#a#+2x$ kg/m. Di mana pusat massanya, dalam meter?", "M/m",
  {"b/2": ("", "Itu titik tengahnya. Batang ini makin berat ke kanan, jadi pusat massanya lebih ke kanan."),
   "m/M": ("i_mass1", r"Pembagiannya terbalik. $\bar x$ adalah $M$ dibagi $m$.")},
  labels=[r"$\bar x=$"], work=work({"m": "m", "M": "M", r"\bar x": "M/m"}),
  steps=[S("Tulis integral massanya", r"m=\int_0^{#b#}(#a#+2x)\,dx", ask="Bagaimana mencari massa total dari massa per meter?", why=r"Satu potong selebar $dx$ massanya $\rho(x)\,dx$."),
         S("Hitung massanya", r"m=\left[#a#x+x^2\right]_0^{#b#}=#m#", l="m=", a="m", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#b#$ dan $0$ dimasukkan?", why=r"$#a#\cdot #b#+#b#^2=#m#$. Di $x=0$ nol."),
         S("Tulis integral momennya", r"M=\int_0^{#b#}x(#a#+2x)\,dx", ask=r"Kalikan $\rho(x)$ dengan posisinya. Apa yang diintegralkan?", why=r"Tiap potong dikali posisinya, $x$. Hasil kalinya $#a#x+2x^2$."),
         S("Hitung momennya", r"M=\left[\frac{#a#x^2}2+\frac{2x^3}3\right]_0^{#b#}=#M#", l="M=", a="M", skill="i_ftc2", ask=r"Berapa hasilnya setelah $#b#$ dan $0$ dimasukkan?", why=r"$#a*b**2/2#+#2*b**3/3#=#M#$. Di $x=0$ nol."),
         S("Bagi", r"\bar x=\frac Mm=#M/m#", l=r"\bar x=", a="M/m", skill="i_mass1", ask=r"Berapa $M$ dibagi $m$?", why=r"Hasilnya sedikit di kanan titik tengah, karena batangnya makin berat ke kanan.")],
  a="2..6", b="2..5", let={"m": "a*b+b**2", "M": "a*b**2/2+2*b**3/3"})
mc(r"Massa per meter sebuah batang dijadikan $#a#$ kali lipat di semua titik. Apa yang terjadi pada pusat massanya?",
   "Tetap di tempat semula",
   [(r"Posisinya menjadi $#a#$ kali semula", "", r"$M$ memang menjadi $#a#$ kali lipat, tetapi massa totalnya juga."),
    (r"Posisinya menjadi $\frac{1}{#a#}$ kali semula", "", r"Massa totalnya memang menjadi $#a#$ kali lipat, tetapi $M$ juga.")],
   msg=r"$M$ dan $m$ sama-sama menjadi $#a#$ kali lipat, jadi $\frac Mm$ tidak berubah.", a="2..8")


node("i_mass2", "Pusat massa lempeng homogen", "Centroid of a uniform lamina", "i_rod i_area", 7.3, topic="mass")
lesson(r"Pada lempeng homogen, massanya merata, jadi luas bisa dipakai sebagai pengganti massa. Iris lempengnya menjadi pita tegak di antara $f$ (atas) dan $g$ (bawah). Pusat tiap pita ada di $x$ dan di tengah tingginya, $\frac{f+g}{2}$.",
       r"\begin{aligned}\bar x&=\frac1A\int_a^b x\,(f-g)\,dx\\ \bar y&=\frac1A\int_a^b \frac{f+g}{2}\,(f-g)\,dx\end{aligned}",
       trap=r"Memakai tinggi penuh pita untuk $\bar y$. Pusat pita ada di tengahnya, jadi ada faktor $\frac12$.")
q(r"Sebuah lempeng homogen berbentuk daerah di bawah kurva $y=#a#x^2$, dari $x=0$ sampai $x=#b#$. Tentukan koordinat pusat massanya.", ["3*b/4", "3*a*b**2/10"],
  {"b/2": ("", "Itu titik tengahnya. Lempengnya makin tinggi ke kanan, jadi pusat massanya lebih ke kanan."),
   "3*a*b**2/5": ("", r"Hasilmu dua kali yang benar. Pusat tiap pita ada di tengah tingginya, jadi ada faktor $\frac12$.")},
  labels=[r"$\bar x=$", r"$\bar y=$"], work=work({"A": "A", r"\bar x": "3*b/4", r"\bar y": "3*a*b**2/10"}),
  steps=[S("Cari luasnya", r"A=\int_0^{#b#}#a#x^2\,dx=\left[\frac{#a#x^3}{3}\right]_0^{#b#}=#A#", "i_area", l="A=", a="A", ask="Berapa luas lempengnya?", why=r"Di bawahnya sumbu-$x$, jadi tinggi pitanya $#a#x^2$."),
         S(r"Hitung integral untuk $\bar x$", r"\int_0^{#b#}x\cdot #a#x^2\,dx=\left[\frac{#a#x^4}{4}\right]_0^{#b#}=#P#", "i_ftc2", l=r"\int_0^{#b#}x\cdot #a#x^2\,dx=", a="P", ask=r"Kalikan tinggi pita dengan $x$. Berapa integralnya?", why=r"$x\cdot #a#x^2=#a#x^3$."),
         S("Bagi dengan luasnya", r"\bar x=\frac{1}{A}\cdot #P#=#3*b/4#", l=r"\bar x=", a="3*b/4", ask=r"Berapa $#P#$ dibagi luasnya?", why=r"Luasnya $A=#A#$."),
         S(r"Hitung integral untuk $\bar y$", r"\int_0^{#b#}\frac{(#a#x^2)^2}{2}\,dx=\left[\frac{#a*a#x^5}{10}\right]_0^{#b#}=#Q#", "i_ftc2", l=r"\int_0^{#b#}\frac{(#a#x^2)^2}{2}\,dx=", a="Q", ask=r"Kalikan tinggi pita dengan setengah tingginya. Berapa integralnya?", why=r"Pusat pita ada di ketinggian $\frac{#a#x^2}{2}$, dan tinggi pitanya $#a#x^2$."),
         S("Bagi dengan luasnya", r"\bar y=\frac{1}{A}\cdot #Q#=#3*a*b**2/10#", l=r"\bar y=", a="3*a*b**2/10", ask=r"Berapa $#Q#$ dibagi luasnya?", why=r"Luasnya tetap $A=#A#$.")],
  a="2..5", b="1..4", let={"A": "a*b**3/3", "P": "a*b**4/4", "Q": "a**2*b**5/10"})
mc(r"Lempeng homogen dengan luas $A$ berada di antara $y=f(x)$ (atas) dan $y=g(x)$ (bawah), dari $x=a$ sampai $x=b$. Rumus mana yang memberi $\bar y$?",
   r"$\dfrac1{2A}\int_a^b(f^2-g^2)\,dx$",
   [(r"$\dfrac1{2A}\int_a^b(f-g)^2\,dx$", "", r"Itu benar hanya kalau $g=0$. Pusat pitanya di $\frac{f+g}{2}$, sedangkan tingginya $f-g$."),
    (r"$\dfrac1A\int_a^b x(f-g)\,dx$", "", r"Itu $\bar x$, karena memakai posisi mendatar $x$.")],
   steps=[S("Cari pusat satu pita", r"\frac{f+g}{2}", "c_mid", ask="Di ketinggian berapa titik tengah pitanya?", why=r"Pitanya membentang dari $g$ sampai $f$."),
          S("Kalikan dengan luas pitanya", r"\frac{f+g}{2}\,(f-g)\,dx=\frac{f^2-g^2}{2}\,dx", "b_fac_ds", ask=r"Berapa $(f+g)(f-g)$?", why=r"$(f+g)(f-g)=f^2-g^2$."),
          S("Integralkan, lalu bagi luasnya", r"\bar y=\frac1{2A}\int_a^b(f^2-g^2)\,dx", ask=r"Bagaimana mendapatkan $\bar y$ dari jumlah semua pita?", why=r"Jumlahnya dibagi luas total, $A$.")])
mc(r"Lempeng homogen dibatasi $y=#a#-x^2$ dan sumbu-$x$. Tanpa menghitung integral, apa yang pasti benar?",
   r"$\bar x=0,\ \bar y>0$",
   [(r"$\bar x>0,\ \bar y=0$", "c_even", r"Lempengnya simetris terhadap sumbu-$y$, dan seluruhnya di atas sumbu-$x$."),
    (r"$\bar x=\bar y=0$", "", r"$\bar x$ memang $0$. Tetapi seluruh lempengnya di atas sumbu-$x$, jadi $\bar y$ tidak mungkin $0$.")],
   viz=dict(x=(-3, 3), y=(-1, 6), fns=["a-x**2"], fill_=dict(fn=0, lo="-sqrt(a)", hi="sqrt(a)")),
   msg=r"Sisi kiri dan kanannya sama, jadi $\bar x=0$. Seluruh lempengnya di atas sumbu-$x$, jadi $\bar y>0$.", a="2..5")
