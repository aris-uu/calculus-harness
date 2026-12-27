"""MA1101, minggu 10–12. Integral tentu dan penggunaannya."""
from dsl import *
from figs import revolve, shell, slices

strand("I", "Integral", "Integrals")


# 4.1–4.2
node("i_sigma_area", "Dari persegi panjang ke jumlah Riemann", "Rectangle sums",
     "f_sigma_f d_area c_fn_eval", 6.3, topic="riemann")
lesson(r"Bagi selang menjadi $n$ bagian sama panjang. Untuk jumlah kanan, ambil tinggi di ujung kanan tiap bagian. Geser $n$ dan amati celah antara tangga dan kurva.",
       r"\Delta x=\frac{b-a}{n},\quad R_n=\Delta x\sum_{i=1}^n f(a+i\Delta x)",
       viz=dict(x=(-.5, 3.5), y=(-1, 6), fns=["1+x**2/2"], sliders=[("n", 2, 40, 1, 5)],
                rects=dict(fn=0, lo=0, hi=3, n="n", at="r")),
       trap=r"Jumlah tinggi saja belum memberi luas. Kalikan juga dengan lebar.")
q(r"Untuk $f(x)=x^2+#b#$ pada $[0,#3*h#]$, hitung jumlah kanan dengan tiga bagian sama panjang.", "h*T",
  {"T": ("d_area", r"Tingginya sudah dijumlahkan. Berapa lebar tiap persegi panjang?"),
   "h*(T-9*h**2)": ("", r"Kamu memakai $0$. Ujung kanan bagian pertama ada di mana?")},
  work=work({r"\Delta x": "h", "R_3": "h*T"}),
  steps=[S("Cari lebar", l=r"\Delta x=", a="h", ask="Panjang selang dibagi berapa?", why="Ketiga bagian sama panjang."),
         S("Tandai ujung kanan", r"x_1=#h#,\ x_2=#2*h#,\ x_3=#3*h#", ask="Di mana tiap bagian berakhir?", why=r"Mulai dari $0$, lalu maju satu lebar setiap kali."),
         S("Jumlahkan tinggi", r"\sum f(x_i)=#h**2+b#+#4*h**2+b#+#9*h**2+b#=#T#", "c_fn_eval", a="T", l=r"\sum f(x_i)=", ask="Berapa jumlah ketiga nilai fungsi?", why=r"Kuadratkan tiap absis sebelum menambah $#b#$."),
         S("Kalikan dengan lebar", l="R_3=", a="h*T", ask="Berapa jumlah luasnya?", why="Lebar sama, jadi bisa dikeluarkan dari jumlah.")],
  h=[2, 3, 4], b="2..7", let={"T": "14*h**2+3*b"})
mc(r"Selang $[#a#,#a+b#]$ dibagi menjadi $n$ bagian sama panjang. Mana titik tengah bagian ke-$i$?",
   r"$#a#+(i-\tfrac12)\dfrac{#b#}{n}$",
   [(r"$#a#+i\dfrac{#b#}{n}$", "", r"Untuk $i=1$, ini sudah di ujung kanan bagian pertama."),
    (r"$(i-\tfrac12)\dfrac{#b#}{n}$", "", r"Jaraknya sudah tepat. Dari absis berapa kamu mulai?"),
    (r"$#a#+(i-1)\dfrac{#b#}{n}$", "", "Ini ujung kiri. Maju lagi setengah lebar.")],
   steps=[S("Cari ujung kiri", r"x_{i-1}=#a#+(i-1)\frac{#b#}{n}", ask="Berapa bagian yang sudah dilewati?", why=r"Sebelum bagian ke-$i$ ada $i-1$ bagian."),
          S("Maju setengah lebar", r"\bar x_i=#a#+(i-\tfrac12)\frac{#b#}{n}", ask="Seberapa jauh titik tengah dari ujung kiri?", why="Jaraknya ke kedua ujung sama.")],
   a="1..4", b="3..8")
mc(r"Untuk fungsi positif yang naik tegas, bagaimana letak jumlah kiri dan kanan terhadap luas $A$ pada selang yang sama?",
   r"$L_n<A<R_n$", [(r"$R_n<A<L_n$", "c_read_inc", "Cek persegi panjang pertama. Ujung mana yang lebih tinggi?"),
                    (r"$L_n=A=R_n$", "", "Perhatikan celah antara sisi atas persegi panjang dan kurva untuk jumlah bagian yang berhingga.")],
   msg="Tinggi di kiri adalah nilai terkecil pada tiap bagian, sedangkan tinggi di kanan adalah nilai terbesar.")


node("i_def", "Integral sebagai limit jumlah Riemann", "Integral as a limit of Riemann sums",
     "i_sigma_area l_atinf", 6.5, topic="riemann")
lesson(r"Lebar bagian boleh berbeda. Jika lebar terbesar mendekati nol dan semua pilihan titik sampel memberi limit yang sama, limit itu adalah integral tentu.",
       r"\int_a^b f(x)\,dx=\lim_{\|P\|\to0}\sum_i f(\bar x_i)\,\Delta x_i",
       trap=r"Menambah banyaknya bagian saja belum cukup jika satu bagian tetap lebar.")
q(r"Gunakan jumlah kanan untuk menghitung $\int_0^{#b#}#a#x\,dx$. Pakai $\sum_{i=1}^n i=\dfrac{n(n+1)}2$.", "a*b**2/2",
  {"a*b": ("c_fn_eval", "Ini tinggi terakhir. Berapa luas segitiga di bawah garis?"),
   "a*b**2": ("d_area", "Ini luas persegi panjang setinggi ujung kanan. Bagian mana yang ada di atas garis?")},
  work=work({r"\Delta x": "b/n", "R_n": "a*b**2*(n+1)/(2*n)", "I": "a*b**2/2"}),
  steps=[S("Tentukan partisi", r"\Delta x=\frac{#b#}{n},\quad x_i=\frac{#b#i}{n}", "i_sigma_area", ask="Berapa lebar dan absis ujung kanan?", why=r"Selang mulai di $0$, jadi $x_i=i\Delta x$."),
         S("Jumlahkan luas", r"R_n=\frac{#a*b*b#}{n^2}\sum_{i=1}^n i", "i_sigma_area", ask=r"Berapa $f(x_i)\Delta x$?", why=r"Ada dua faktor $1/n$, dari tinggi dan lebar."),
         S("Pakai rumus jumlah", l="R_n=", a="a*b**2*(n+1)/(2*n)", skill="f_sigma_f", ask="Bagaimana menghilangkan tanda sigma?", why=r"Coret satu faktor $n$ dari pembilang dan penyebut."),
         S("Ambil limit", r"I=\lim_{n\to\infty}R_n=#a*b**2/2#", l="I=", a="a*b**2/2", skill="l_atinf", ask=r"Apa limit $(n+1)/n$?", why=r"Suku $1/n$ menuju nol.")], a="2..6", b="3..7")
mc(r"Limit $\lim_{n\to\infty}\sum_{i=1}^n (#a#+\tfrac{#b#i}{n})^2\tfrac{#b#}{n}$ menyatakan integral mana?",
   r"$\int_{#a#}^{#a+b#}x^2\,dx$",
   [(r"$\int_{#a#}^{#b#}x^2\,dx$", "", r"$#b#$ adalah panjang selang. Tambahkan ke titik awal."),
    (r"$\int_0^{#b#}x^2\,dx$", "", r"Untuk $i=n$, apakah absis terakhir $#b#$ atau $#a+b#$?")],
   steps=[S("Baca lebarnya", r"\Delta x=\frac{#b#}{n}", ask="Faktor mana yang mengalikan setiap kuadrat?", why=r"Panjang totalnya $n\Delta x=#b#$."),
          S("Baca batasnya", r"x_0=#a#,\quad x_n=#a+b#", ask=r"Apa nilai $x_i$ untuk $i=0,n$?", why=r"Yang dikuadratkan adalah absis ujung kanan."),
          S("Tulis integral", r"\int_{#a#}^{#a+b#}x^2\,dx", ask="Apa fungsi tinggi persegi panjang?", why=r"Limit jumlah dengan lebar menuju nol berlaku karena $x^2$ kontinu.")],
   a="1..3", b="4..8")
mc(r"Selang $[0,1]$ dibiarkan utuh, sedangkan $[1,3]$ dibagi rata menjadi $n$ bagian. Mengapa definisi integral belum menjamin jumlah Riemann ini menuju $\int_0^3 f(x)\,dx$ untuk setiap $f$ kontinu?",
   r"Lebar terbesar tetap $1$ untuk $n\ge2$.",
   [("Semua bagian harus sama lebar.", "", "Lebar boleh berbeda asalkan yang terbesar pun menuju nol."),
    ("Titik sampel wajib di tengah.", "", "Ujung kiri atau kanan juga boleh dipilih.")],
   msg=r"Pilihan titik sampel di $[0,1]$ masih bisa mengubah jumlah meski $n$ sangat besar.")


node("i_geom", "Integral dan luas bertanda", "Signed area", "i_def c_read_sign d_circ", 6.5, topic="riemann")
lesson(r"Baca grafik dari kiri ke kanan. Daerah di atas sumbu-$x$ menambah nilai integral, sedangkan daerah di bawahnya mengurangi.",
       r"\int_a^b f(x)\,dx=A_{\text{atas}}-A_{\text{bawah}}\quad(a<b)",
       viz=dict(x=(-3, 3), y=(-3, 3), fns=["x"], fill_=dict(fn=0, lo=-2, hi=1)),
       trap=r"Luas daerah selalu tak negatif. Integral tentu bisa negatif.")
q(r"Gunakan luas dua segitiga untuk menentukan $\int_{-#a#}^{#b#}x\,dx$.", "(b**2-a**2)/2",
  {"(b**2+a**2)/2": ("", r"Kedua luas sudah benar. Segitiga mana yang berada di bawah sumbu-$x$?"),
   "(a**2-b**2)/2": ("c_read_sign", r"Cek tanda $x$ di sebelah kiri nol.")},
  viz=dict(x=("-a-1", "b+1"), y=("-a-1", "b+1"), fns=["x"], fill_=dict(fn=0, lo="-a", hi="b")),
  work=work({"A_1": "a**2/2", "A_2": "b**2/2", "I": "(b**2-a**2)/2"}),
  steps=[S("Luas di kiri", l="A_1=", a="a**2/2", skill="d_area", ask="Berapa luas segitiga di kiri nol?", why=r"Alas dan tingginya masing-masing $#a#$."),
         S("Luas di kanan", l="A_2=", a="b**2/2", skill="d_area", ask="Berapa luas segitiga di kanan nol?", why=r"Alas dan tingginya masing-masing $#b#$."),
         S("Beri tanda", r"I=-A_1+A_2=#(b**2-a**2)/2#", a="(b**2-a**2)/2", l="I=", ask="Luas mana yang dikurangkan?", why="Di kiri nol, grafik berada di bawah sumbu mendatar.")],
  a="1..5", b="1..5", where="a!=b")
graph(r"Ketuk semua bagian yang menyumbang nilai negatif pada $\int_{-4}^4 f(x)\,dx$.",
      dict(x=(-4, 4), y=(-4, 4), fns=["(4-x**2)/3"]),
      dict(t="region", cuts=[-4, -2, 2, 4], ok=[0, 2]),
      msg=r"Di kiri $-2$ dan di kanan $2$, nilai $f$ negatif.")
flaw(r"Grafik $f$ pada $[0,#a#]$ berupa seperempat lingkaran berpusat di $(0,0)$ dengan jari-jari $#a#$ di bawah sumbu-$x$. Ketuk baris pertama yang keliru.",
     [r"A_{\text{lingkaran}}=#a*a#\pi", r"A_{\text{seperempat}}=#pi*a*a/4#", r"\int_0^{#a#}f(x)\,dx=#pi*a*a/4#"],
     2, r"\int_0^{#a#}f(x)\,dx=#-pi*a*a/4#", msg="Luas seperempat lingkaran sudah benar. Grafiknya di bawah sumbu, jadi integralnya negatif.", a="2..9")


node("i_prop", "Memecah dan membalik integral", "Properties of definite integrals", "i_geom a_fr_neg", 6.5, topic="riemann")
lesson(r"Pecah selang integrasi di $c$ lalu jumlahkan kedua integral. Jika urutan batas dibalik, tanda integral berubah.",
       r"\int_a^b f=\int_a^c f+\int_c^b f,\qquad \int_b^a f=-\int_a^b f",
       trap="Saat mengintegralkan konstanta, kalikan dengan panjang selang bertanda.")
q(r"Diketahui $\int_0^2 f(x)\,dx=#a#$ dan $\int_5^2 f(x)\,dx=#b#$. Tentukan $\int_0^5 f(x)\,dx$.", "a-b",
  {"a+b": ("", r"Integral kedua berakhir di $2$. Kamu perlu mulai dari $2$."),
   "b-a": ("", r"Integral pertama sudah searah dari $0$ ke $2$. Mana yang perlu dibalik?")},
  work=work({"I_{2,5}": "-b", "I_{0,5}": "a-b"}),
  steps=[S("Balik batas kedua", l=r"\int_2^5 f(x)\,dx=", a="-b", ask=r"Berapa integral dari $2$ ke $5$?", why="Menukar batas membalik tanda."),
         S("Sambung selang", r"\int_0^5 f(x)\,dx=#a#-#b#=#a-b#", a="a-b", l=r"\int_0^5 f(x)\,dx=", ask="Berapa jumlah kedua integral yang searah?", why=r"Kedua selang bertemu di $2$.")],
  a="2..8", b="2..8", where="a!=b")
q(r"Jika $\int_1^{#h+1#} f(x)\,dx=#a#$, berapa $\int_1^{#h+1#}(#b#f(x)-3)\,dx$?", "b*a-3*h",
  {"b*a-3": ("", r"Suku $-3$ berlaku di sepanjang selang. Berapa panjangnya?")},
  work=work({"I_1": "a*b", "I_2": "3*h", "I": "a*b-3*h"}),
  steps=[S("Keluarkan faktor", l=r"\int_1^{#h+1#}#b#f(x)\,dx=", a="a*b", ask=r"Apa pengaruh faktor $#b#$?", why="Setiap tinggi dikalikan dengan faktor yang sama."),
         S("Integralkan konstanta", l=r"\int_1^{#h+1#}3\,dx=", a="3*h", skill="d_area", ask=r"Berapa luas persegi panjang setinggi $3$?", why=r"Lebarnya $#h+1#-1=#h#$."),
         S("Kurangkan", l="I=", a="a*b-3*h", ask="Bagaimana menggabungkan kedua hasil?", why="Integral selisih sama dengan selisih integral.")],
  a="3..8", b="2..5", h="2..5", where="a*b!=3*h")
mc(r"Jika $2\le f(x)\le5$ dan $f$ kontinu pada $[1,#b+1#]$, apa batas paling ketat yang dijamin untuk $I=\int_1^{#b+1#}f(x)\,dx$?",
   r"$#2*b#\le I\le #5*b#$",
   [(r"$2\le I\le5$", "", "Ini batas tinggi, berapa lebar daerahnya?"),
    (r"$#2*(b+1)#\le I\le #5*(b+1)#$", "", r"Lebar diukur dari $1$, bukan dari $0$.")],
   steps=[S("Cari lebar", r"#b+1#-1=#b#", ask="Berapa panjang selang?", why="Kedua persegi panjang memakai alas yang sama."),
          S("Bandingkan luas", r"2\cdot #b#\le I\le5\cdot #b#", ask="Berapa luas terkecil dan terbesar?", why=r"Fungsi konstan $2$ dan $5$ mencapai kedua batas itu.")], b="2..7")


# 4.3–4.4
node("i_ftc1", "Turunan fungsi akumulasi", "First fundamental theorem of calculus",
     "i_prop t_idea l_cont", 6.7, topic="ftc")
lesson(r"Geser batas atas $x$ sedikit ke kanan. Luas bertanda yang bertambah kira-kira sama dengan $f(x)$ kali pergeserannya. Jika $f$ kontinu, laju perubahan akumulasi tepat $f(x)$.",
       r"F(x)=\int_a^x f(t)\,dt\quad\Rightarrow\quad F'(x)=f(x)",
       viz=dict(x=(-3, 4), y=(-3, 4), fns=["x-1"], sliders=[("b", -2, 3, .1, 2)],
                fill_=dict(fn=0, lo=-2, hi="b"), vlines=["b"]),
       trap=r"$F(a)=0$ karena kedua batas sama, tetapi $F'(a)$ belum tentu nol.")
q(r"Jika $F(x)=\int_{#b#}^x \sqrt{t^2+#a#}\,dt$, tentukan $F'(x)$.", "sqrt(x**2+a)",
  {"x/sqrt(x**2+a)": ("", "Kamu menurunkan integrannya. Perubahan luas per satuan lebar sudah diberikan oleh tinggi kurva."),
   "sqrt(x**2+a)-sqrt(b**2+a)": ("", "Batas bawah tetap. Apakah ada pita baru di sana saat batas atas bergerak?")},
  labels=["$F'(x)=$"], work=work({"f(t)": "sqrt(t**2+a)", "F'(x)": "sqrt(x**2+a)"}),
  steps=[S("Kenali integran", l="f(t)=", a="sqrt(t**2+a)", ask="Fungsi apa yang diakumulasikan?", why="Isi akar selalu positif, jadi fungsi ini kontinu."),
         S("Masukkan batas atas", l="F'(x)=", a="sqrt(x**2+a)", ask=r"Berapa tinggi saat $t=x$?", why=r"Teorema dasar kalkulus memberi $F'(x)=f(x)$.")], a="2..8", b="1..5")
q(r"Untuk $G(x)=\int_x^{#b#}(t^2+#a#)\,dt$, berapa $G'(#c#)$?", "-c**2-a",
  {"c**2+a": ("i_prop", "Tingginya benar. Jika batas bawah naik, apakah daerahnya bertambah?")},
  work=work({"G'(x)": "-x**2-a", "G'(#c#)": "-c**2-a"}),
  steps=[S("Balik batas", r"G(x)=-\int_{#b#}^x(t^2+#a#)\,dt", "i_prop", ask=r"Bagaimana menaruh $x$ di atas?", why="Penukaran batas memberi tanda minus."),
         S("Turunkan", l="G'(x)=", a="-x**2-a", ask=r"Berapa laju perubahan $G$?", why="Tanda minus berlaku untuk seluruh integran."),
         S("Masukkan absis", l="G'(#c#)=", a="-c**2-a", skill="t_at", ask=r"Apa hasilnya di $x=#c#$?", why="Yang dievaluasi adalah fungsi turunan.")], a="2..7", b="5..8", c="1..4")
graph(r"Grafik menunjukkan $f$. Jika $A(x)=\int_{-3}^x f(t)\,dt$, ketuk semua bagian tempat $A$ naik.",
      dict(x=(-3, 3), y=(-3, 3), fns=["x*(4-x**2)/5"]),
      dict(t="region", cuts=[-3, -2, 0, 2, 3], ok=[0, 2]),
      msg=r"Karena $A'=f$, pilih bagian dengan grafik $f$ di atas sumbu-$x$, meski grafik itu sendiri sedang turun.")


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
lesson(r"Jika $f$ kontinu, cari satu fungsi $F$ dengan $F'=f$. Integral tentu memberi perubahan nilai $F$ dari awal ke akhir.",
       r"\int_a^b f(x)\,dx=[F(x)]_a^b=F(b)-F(a)",
       trap=r"Kurangkan seluruh nilai di batas bawah. Konstanta yang sama di kedua batas saling menghapus.")
q(r"Hitung $\int_1^{#b#}(#3*a#x^2-#d#)\,dx$.", "B-A",
  {"B": ("", "Ini baru nilai di batas atas. Berapa nilai di batas bawah?"),
   "B-a-d": ("b_dist_neg", r"Di batas bawah nilainya $#a#-#d#$. Tulis tanda kurang di depan kurung.")},
  work=work({"F(x)": "a*x**3-d*x", "F(#b#)": "B", "F(1)": "A", "I": "B-A"}, integral=("3*a*x**2-d", "x", 1, "b")),
  steps=[S("Cari antiturunan", l="F(x)=", a="a*x**3-d*x", skill="p_anti", ask="Fungsi apa yang turunannya sama dengan integran?", why="Naikkan pangkat setiap suku satu tingkat, lalu bagi dengan pangkat baru."),
         S("Nilai di atas", l="F(#b#)=", a="B", skill="c_fn_eval", ask=r"Berapa $F(#b#)$?", why=r"Kedua suku memuat $x$. Masukkan $#b#$ ke keduanya."),
         S("Nilai di bawah", l="F(1)=", a="A", skill="c_fn_eval", ask=r"Berapa $F(1)$?", why=r"Karena $1^3=1$, tersisa selisih koefisien."),
         S("Kurangkan", r"I=#B#-(#A#)=#B-A#", l="I=", a="B-A", ask="Berapa perubahan totalnya?", why="Mengurangi bilangan negatif sama dengan menambah lawannya.")],
  a="2..4", b="2..4", d="5..8", where="a*b**2>d", let={"B": "a*b**3-d*b", "A": "a-d"})
q(r"Tentukan $\int_{\pi/3}^{\pi/2}(#a#\sin x+#b#\cos x)\,dx$.", "b-D",
  {"b": ("", r"Di $\pi/3$ kedua fungsi trigonometri bernilai tak nol. Periksa batas itu."),
   "b-a/2-b*sqrt(3)/2": ("p_anti_trig", r"Turunan $\cos x$ adalah $-\sin x$. Tanda apa yang diperlukan di depan kosinus?")},
  form="any", work=work({"F(x)": "-a*cos(x)+b*sin(x)", "I": "b-D"}, integral=("a*sin(x)+b*cos(x)", "x", "pi/3", "pi/2")),
  steps=[S("Cari antiturunan", l="F(x)=", a="-a*cos(x)+b*sin(x)", skill="p_anti_trig", ask=r"Apa antiturunan sinus dan kosinus?", why="Turunkan kembali untuk memeriksa tanda."),
         S("Masukkan batas atas", l=r"F(\pi/2)=", a="b", skill="d_special_r", ask=r"Suku mana yang nol di $\pi/2$?", why=r"Kosinusnya nol dan sinusnya satu."),
         S("Masukkan batas bawah", l=r"F(\pi/3)=", a="D", skill="d_special_r", ask=r"Berapa $F(\pi/3)$?", why=r"Gunakan $\cos(\pi/3)=1/2$ dan $\sin(\pi/3)=\sqrt3/2$."),
         S("Ambil selisih", l="I=", a="b-D", ask="Berapa nilai atas dikurangi nilai bawah?", why="Tanda kedua suku pada nilai bawah ikut berbalik.")],
  a=[2, 4, 6, 8], b=[2, 4, 6, 8], let={"D": "-a/2+b*sqrt(3)/2"})
mc(r"Jika $v$ adalah kecepatan bertanda sebuah benda pada garis lurus, apa arti $\int_1^5 v(t)\,dt$?",
   "Posisi akhir dikurangi posisi awal",
   [("Jarak total yang ditempuh", "i_geom", r"Saat benda berbalik arah, jarak tetap bertambah. Untuk jarak, integralkan $|v|$."),
    ("Kecepatan pada detik terakhir", "t_motion", r"Kecepatan akhir langsung diberikan oleh $v(5)$.")],
   msg=r"Turunan posisi adalah kecepatan, sehingga integral ini memberi perpindahan $s(5)-s(1)$.")


node("i_sub", "Substitusi pada integral tak tentu", "Indefinite integration by substitution",
     "p_anti_gen p_anti_trig t_diff c_decomp", 6.9, topic="subst")
lesson(r"Cari bagian yang turunannya juga muncul sebagai faktor. Namai bagian itu $u$, ubah seluruh integral ke $u$, lalu kembalikan ke variabel semula.",
       r"u=g(x),\quad du=g'(x)\,dx,\quad \int f(u)\,du=F(u)+C\quad(F'=f)",
       trap=r"Periksa faktor konstanta dengan menurunkan hasilnya. Untuk semua antiturunan, sertakan $+C$.")
q(r"Tentukan $\int x(x^2+#a#)^{#j#}\,dx$. Tulis dalam $x$ dan sertakan $+C$.", "U**(j+1)/(2*(j+1))+C",
  {"U**(j+1)/(j+1)+C": ("", r"Turunkan jawabanmu. Faktor dari turunan $x^2+#a#$ membuat hasilnya berapa kali integran?"),
   "U**(j+1)/(2*j)+C": ("p_anti", "Pangkatnya sudah naik. Pangkat mana yang menjadi pembagi?")},
  form="any", work=work({"u": "U", "u'": "2*x", "F(x)": "U**(j+1)/(2*(j+1))+C"}, integral=("x*U**j", "x")),
  steps=[S("Pilih substitusi", l="u=", a="U", skill="c_decomp", ask="Apa yang dipangkatkan?", why=r"Turunannya sebanding dengan faktor $x$ di luar kurung."),
         S("Ubah diferensial", r"du=2x\,dx,\quad x\,dx=\tfrac12\,du", "t_diff", ask=r"Apa pengganti $x\,dx$?", why=r"Faktor $2$ berasal dari turunan $x^2$."),
         S("Integralkan", r"\frac12\int u^{#j#}\,du=\frac{u^{#j+1#}}{#2*(j+1)#}+C", "p_anti", ask="Berapa pangkat dan penyebut baru?", why=r"Selain membagi dengan $#j+1#$, pertahankan faktor setengah."),
         S("Kembalikan variabel", l="F(x)=", a="U**(j+1)/(2*(j+1))+C", ask=r"Apa hasilnya dalam $x$?", why="Substitusi hanya mengubah cara menulis fungsi.")],
  a="2..6", j="2..5", let={"U": "x**2+a"})
q(r"Cari $\int #b#x\sin(#a#x^2)\,dx$ dalam $x$. Sertakan $+C$.", "-b*cos(a*x**2)/(2*a)+C",
  {"b*cos(a*x**2)/(2*a)+C": ("p_anti_trig", r"Faktor konstanta sudah tepat. Cek tanda turunan $\cos u$."),
   "-b*cos(a*x**2)+C": ("", r"Dari $du=#2*a#x\,dx$, berapa $x\,dx$?")},
  form="any", work=work({"u": "a*x**2", "u'": "2*a*x", "F(x)": "-b*cos(a*x**2)/(2*a)+C"}, integral=("b*x*sin(a*x**2)", "x")),
  steps=[S("Pilih sudut", l="u=", a="a*x**2", ask=r"Apa masukan $\sin$?", why=r"Turunan sudut memuat faktor $x$ yang diperlukan."),
         S("Sesuaikan faktor", r"#b#x\,dx=#b/(2*a)#\,du", "t_diff", ask=r"Berapa pengali $du$?", why=r"Karena $du=#2*a#x\,dx$, bagi dengan $#2*a#$ lalu kalikan dengan $#b#$."),
         S("Integralkan sinus", r"\int\sin u\,du=-\cos u+C", "p_anti_trig", ask="Fungsi apa yang turunannya sinus?", why="Tanda minus meniadakan minus dari turunan kosinus."),
         S("Kembalikan sudut", l="F(x)=", a="-b*cos(a*x**2)/(2*a)+C", ask="Apa hasilnya dengan faktor tadi?", why=r"Masukkan sudut semula. Kelipatan tak nol dari konstanta bebas tetap konstanta bebas.")],
  a="2..6", b="2..7", where="b!=2*a")
tap(r"Agar integral langsung menjadi $\int u^{#j#}\,du$, ketuk bagian yang dipilih sebagai $u$.",
    r"\int <<factor:#3*a#x^2>>\left(<<inside:#a#x^3+#b#>>\right)^{<<power:#j#>>}\,dx", "inside",
    {"factor": ("t_diff", r"Bagian ini bersama $dx$ justru menjadi $du$."),
     "power": ("c_decomp", "Pangkat ini tetap. Turunan konstanta nol.")},
    msg=r"Jika $u=#a#x^3+#b#$, maka $du=#3*a#x^2\,dx$.", a="2..5", b="1..5", j="2..4")
flaw(r"Dicari semua antiturunan $f(x)=#a#\cos(#a#x)$. Ketuk baris pertama yang belum memenuhi permintaan.",
     [r"u=#a#x", r"du=#a#\,dx", r"\int f(x)\,dx=\sin(#a#x)"], 2,
     r"\int f(x)\,dx=\sin(#a#x)+C", tag="p_anti", msg=r"Turunannya sudah benar. Menambahkan sembarang konstanta juga memberi turunan yang sama.", a="2..9")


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
lesson(r"Ratakan tinggi grafik tanpa mengubah luas bertanda. Jika $f$ kontinu pada $[a,b]$ dengan $a<b$, grafik mencapai tinggi rata-rata itu di suatu titik $c$.",
       r"f(c)=f_{\text{rata}}=\frac1{b-a}\int_a^b f(x)\,dx",
       viz=dict(x=(-.5, 3.5), y=(-1, 10), fns=["x**2"], hlines=[3], pts=[("sqrt(3)", 3)], fill_=dict(fn=0, lo=0, hi=3)),
       trap=r"Bedakan absis $c$ dari tinggi $f(c)$. Titiknya tidak harus di tengah selang.")
q(r"Tentukan nilai rata-rata $f(x)=#3*a#x^2+#d#$ pada $[0,#b#]$.", "a*b**2+d",
  {"a*b**3+d*b": ("", "Integralnya benar. Berapa tinggi persegi panjang dengan luas itu?"),
   "3*a*b": ("c_avg", r"Ini laju perubahan rata-rata. Yang diratakan di sini nilai $f$ sendiri.")},
  work=work({"I": "a*b**3+d*b", r"\bar f": "a*b**2+d"}),
  steps=[S("Hitung integral", r"I=[#a#x^3+#d#x]_0^{#b#}=#a*b**3+d*b#", "i_ftc2", a="a*b**3+d*b", l="I=", ask="Berapa luas di bawah grafik?", why="Nilai antiturunan di nol sama dengan nol."),
         S("Bagi dengan lebar", r"\bar f=\frac{#a*b**3+d*b#}{#b#}=#a*b**2+d#", l=r"\bar f=", a="a*b**2+d", ask="Berapa tinggi yang seragam?", why="Tinggi kali lebar harus menghasilkan luas tadi.")], a="2..5", b="2..4", d="1..5")
q(r"Di titik $c$ mana $f(x)=#a#x^2$ mencapai nilai rata-ratanya pada $[0,#b#]$?", "b/sqrt(3)",
  {"a*b**2/3": ("", r"Itu tinggi rata-rata. Untuk $x$ berapa grafik mencapai tinggi itu?"),
   "b/2": ("", "Ini titik tengah. Bandingkan tinggi di sana dengan tinggi rata-rata.")}, labels=["$c=$"], form="any",
  work=work({r"\bar f": "a*b**2/3", "c^2": "b**2/3", "c": "b/sqrt(3)"}),
  steps=[S("Cari tinggi rata-rata", r"\bar f=\frac{1}{#b#}\left[\frac{#a#x^3}{3}\right]_0^{#b#}=#a*b**2/3#", l=r"\bar f=", a="a*b**2/3", ask="Berapa integral dibagi panjang selang?", why="Fungsi kontinu sehingga rata-ratanya tercapai."),
         S("Samakan tinggi", r"#a#c^2=#a*b**2/3#\ \Rightarrow\ c^2=#b**2/3#", l="c^2=", a="b**2/3", ask=r"Apa persamaan untuk $c^2$?", why=r"Bagi kedua ruas dengan $#a#$."),
         S("Pilih akar", l="c=", a="b/sqrt(3)", skill="a_sqrt", ask="Akar mana yang masuk selang?", why="Akar negatif berada di luar selang.")], a="2..5", b="2..6")
mc(r"Pada $[0,2]$, nilai $f$ adalah $0$ untuk $x<1$ dan $2$ untuk $x\ge1$. Mengapa tidak ada $c$ dengan $f(c)=1$ meski rata-ratanya $1$?",
   r"Grafik meloncat dari $0$ ke $2$, jadi syarat kontinu gagal.",
   [("Integral fungsi itu tidak ada.", "i_geom", "Kedua bagian berupa fungsi konstan dan luasnya bisa dijumlahkan."),
    ("Teorema hanya berlaku untuk fungsi yang memiliki turunan.", "l_cont", "Teorema nilai rata-rata integral hanya memerlukan kekontinuan pada selang tertutup.")],
   msg=r"Rata-ratanya $(0+2)/2=1$, tetapi fungsi hanya mengambil dua nilai, yaitu $0$ dan $2$.")


node("i_trap", "Aturan trapesium", "Trapezoidal rule", "i_def", 6.7, topic="numint")
lesson(r"Hubungkan titik-titik sampel yang berjarak sama dengan ruas garis. Setiap tinggi di bagian dalam dipakai oleh dua trapesium yang bersebelahan.",
       r"T_n=\frac h2(y_0+2y_1+\cdots+2y_{n-1}+y_n),\quad h=\frac{b-a}{n}",
       trap=r"Ada $n+1$ titik untuk $n$ trapesium. Hanya kedua ujung yang berbobot satu.")
q(r"Pada $x=0,#h#,#2*h#,#3*h#$, nilai $f$ berturut-turut $#a#,4,#b#,3$. Taksir $\int_0^{#3*h#}f(x)\,dx$ dengan tiga trapesium.", "h*T/2",
  {"T/2": ("", r"Bobot sudah benar. Jarak antartitiknya berapa?"),
   "h*(a+4+b+3)/2": ("", "Dua tinggi di tengah dipakai oleh berapa trapesium?")},
  work=work({"h": "h", "B": "T", "T_3": "h*T/2"}),
  steps=[S("Cari lebar", l="h=", a="h", ask="Berapa selisih dua absis berurutan?", why="Lebar ketiga trapesium sama."),
         S("Jumlahkan dengan bobot", r"B=#a#+2(4+#b#)+3=#T#", l="B=", a="T", ask="Tinggi mana yang dihitung dua kali?", why="Kedua ujung hanya muncul sekali."),
         S("Kalikan faktor luas", r"T_3=\frac{#h#}{2}\cdot #T#=#h*T/2#", a="h*T/2", l="T_3=", ask="Dengan apa jumlah tadi dikalikan?", why="Luas tiap trapesium adalah lebar kali rata-rata kedua tingginya.")],
  h=[2, 3, 4], a="1..3", b="5..9", let={"T": "a+2*(4+b)+3"})
mc(r"Pada grafik $y=x^2$, bagaimana hasil aturan trapesium dibandingkan dengan $\int_0^2 x^2\,dx$ untuk $n$ berhingga?",
   "Lebih besar karena tali busur berada di atas kurva.",
   [("Lebih kecil karena grafik naik.", "i_sigma_area", "Jumlah kiri memang lebih kecil. Trapesium memakai kedua ujung."),
    ("Tepat karena jarak antartitik sama.", "", "Jarak sama belum membuat grafik berimpit dengan garis penghubung.")],
   viz=dict(x=(-.25, 2.25), y=(-.5, 5), fns=["x**2", dict(e="x", lo=0, hi=1, c=2), dict(e="3*x-2", lo=1, hi=2, c=2)]),
   msg="Grafik cekung ke atas. Di antara dua titik sampel selalu ada tambahan luas di bawah garis penghubung.")
mc(r"Dengan partisi yang sama, bagaimana memperoleh $T_n$ dari jumlah kiri $L_n$ dan jumlah kanan $R_n$?",
   r"$\dfrac{L_n+R_n}{2}$", [(r"$L_n+R_n$", "", "Persegi panjang dari kedua sisi sudah dijumlahkan. Berapa rata-ratanya?"),
                           (r"$\dfrac{R_n-L_n}{2}$", "", "Coba fungsi konstan positif. Apakah taksirannya nol?")],
   msg="Merata-ratakan tinggi kiri dan kanan pada setiap bagian sama dengan merata-ratakan kedua jumlah.")


node("i_simpson", "Aturan Simpson", "Simpson’s rule", "i_trap", 6.9, topic="numint", conf="i_trap")
lesson(r"Ganti dua ruas garis berurutan dengan satu busur parabola melalui tiga titik. Bagi selang menjadi sejumlah genap subselang yang sama panjang.",
       r"S_n=\frac h3(y_0+4y_1+2y_2+\cdots+4y_{n-1}+y_n)",
       trap=r"Bobot $4$ untuk indeks ganjil, bukan untuk nilai fungsi yang ganjil. Kedua ujung berbobot $1$.")
q(r"Pada $x=0,#h#,#2*h#,#3*h#,#4*h#$ diperoleh nilai $f$ berturut-turut $2,#a#,5,#b#,4$. Taksir $\int_0^{#4*h#} f(x)\,dx$ dengan aturan Simpson.", "h*B/3",
  {"h*(6+2*(a+b+5))/2": ("i_trap", "Bobot ini untuk trapesium. Di mana letak kedua titik tengah pasangan subselang?"),
   "h*(6+2*(a+b)+20)/3": ("", r"Cek indeks pertama sesudah $0$. Berapa bobotnya?")},
  work=work({"h": "h", "B": "B", "S_4": "h*B/3"}),
  steps=[S("Cari lebar", l="h=", a="h", ask="Ada berapa subselang di antara lima titik?", why="Bagi panjang selang dengan empat."),
         S("Pasang bobot", r"B=2+4(#a#+#b#)+2\cdot5+4=#B#", l="B=", a="B", ask="Nilai mana yang berbobot empat?", why="Titik kedua dan keempat adalah titik tengah tiap pasangan."),
         S("Kalikan faktor Simpson", r"S_4=\frac{#h#}{3}\cdot #B#=#h*B/3#", a="h*B/3", l="S_4=", ask="Apa faktor di depan jumlah berbobot?", why="Dua subselang per parabola memberi faktor sepertiga lebar satu subselang.")],
  a="2..5", b="6..9", h="1..3", where="a+b!=8", let={"B": "16+4*(a+b)"})
mc(r"Ada $#2*a#$ titik data berjarak sama, termasuk kedua ujung. Bisakah aturan Simpson $1/3$ majemuk dipakai pada semua subselang tanpa menambah titik?",
   r"Tidak, ada $#2*a-1#$ subselang.",
   [(r"Bisa, jumlah titiknya genap.", "", "Hitung celah di antara titik, bukan titiknya."),
    ("Bisa, asal kedua ujung diberi bobot satu.", "", "Bobot ujung sudah benar. Apakah semua subselang bisa dipasangkan?")],
   msg="Setiap parabola memerlukan sepasang subselang. Satu subselang akan tersisa.", a="3..8")
mc(r"Pada partisi seragam untuk $S_{#2*a#}$, berapa bobot $y_{#2*b#}$ di dalam kurung?",
   "$2$", [("$4$", "", "Indeks ini genap. Bobot empat untuk titik tengah tiap pasangan."),
           ("$1$", "", "Titik ini bukan ujung seluruh selang.")],
   msg="Titik itu menjadi ujung bersama dua parabola sehingga bobotnya satu ditambah satu.", a="3..7", b="1..6", where="b<a")


node("i_error", "Batas galat integrasi numerik", "Quadrature error bounds", "i_simpson t_high", 7.1, topic="numint")
lesson(r"Misalkan $f^{(j)}$ kontinu dan $|f^{(j)}|\le M_j$ di seluruh selang. Dengan $h=(b-a)/n$, batas galat menyatakan seberapa jauh taksiran bisa meleset.",
       r"|I-T_n|\le\frac{M_2(b-a)h^2}{12},\quad |I-S_n|\le\frac{M_4(b-a)h^4}{180}",
       trap="Batas atas galat bisa lebih besar daripada galat sebenarnya.")
q(r"Pada $[0,#b#]$, turunan kedua kontinu dan $|f''|\le #12*a#$. Hitung batas galat trapesium dari rumus untuk $n=#b*k#$.", "a*b/k**2",
  {"a*b/k": ("", r"Cek pangkat $h$ pada batas galat trapesium."),
   "a/k**2": ("", "Lebar satu subselang sudah dipakai. Masih ada faktor panjang seluruh selang.")},
  work=work({"h": "1/k", "B": "a*b/k**2"}),
  steps=[S("Cari lebar", r"h=\frac{#b#}{#b*k#}=#1/k#", "i_trap", a="1/k", l="h=", ask="Berapa panjang satu subselang?", why="Bagi panjang total dengan banyaknya trapesium."),
         S("Hitung batas", r"B=\frac{#12*a#\cdot #b#}{12}\left(#1/k#\right)^2=#a*b/k**2#", l="B=", a="a*b/k**2", ask="Berapa batas dengan lebar ini?", why="Pakai batas nilai mutlak turunan kedua, sehingga hasilnya tak negatif.")],
  a="1..4", b="2..5", k="2..4")
mc(r"Selang dan batas $M_4>0$ tetap. Jika banyak subselang Simpson dilipatduakan, batas galat dari rumus menjadi berapa kali semula?",
   r"$\dfrac1{16}$", [(r"$\dfrac14$", "", "Ini faktor untuk galat trapesium. Berapa pangkat lebar pada aturan Simpson?"),
                     (r"$\dfrac12$", "", "Lebarnya memang menjadi setengah. Batas galat memuat pangkat dari lebar.")],
   steps=[S("Bandingkan lebar", r"h_{2n}=h_n/2", ask="Apa yang terjadi pada lebar subselang?", why="Jumlah subselang menjadi dua kali lipat pada selang yang sama."),
          S("Pangkatkan", r"(h_n/2)^4=h_n^4/16", ask="Faktor apa yang berubah dalam batas galat?", why="Semua faktor selain pangkat empat lebar tetap.")])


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
lesson(r"Tentukan di mana selisih kedua fungsi berubah tanda. Hitung luas tiap bagian dengan urutan atas dikurangi bawah, lalu jumlahkan.",
       r"A=\int_a^b |f(x)-g(x)|\,dx",
       trap=r"Nilai mutlak setelah integrasi tidak bisa mengembalikan luas yang terhapus.")
q(r"Cari luas antara $y=x^2$ dan $y=#a*a#$ pada $[0,#a+b#]$.", "2*a**3/3+R",
  {"R-2*a**3/3": ("i_geom", "Bagian kiri masih dihitung negatif. Periksa grafik mana yang lebih tinggi di sana."),
   "abs(2*a**3/3-R)": ("", "Nilai mutlak dari satu integral masih membiarkan dua bagian saling menghapus.")},
  work=work({"A_1": "2*a**3/3", "A_2": "R", "A": "2*a**3/3+R"}),
  steps=[S("Pisahkan di perpotongan", r"x^2=#a*a#\ \Rightarrow\ x=#a#\text{ pada selang ini}", "c_meet", ask="Di mana urutan grafik berubah?", why="Akar negatif di luar selang."),
         S("Garis di atas", r"A_1=\left[#a*a#x-\frac{x^3}3\right]_0^{#a#}=#2*a**3/3#", "i_area", l="A_1=", a="2*a**3/3", ask="Berapa luas di kiri perpotongan?", why=r"Pada bagian ini tingginya $#a*a#-x^2$."),
         S("Parabola di atas", r"A_2=\left[\frac{x^3}3-#a*a#x\right]_{#a#}^{#a+b#}=#R#", "i_area", l="A_2=", a="R", ask="Apa yang berubah di kanan perpotongan?", why=r"Di sini tinggi menjadi $x^2-#a*a#$."),
         S("Jumlahkan luas", l="A=", a="2*a**3/3+R", ask="Berapa luas gabungannya?", why="Kedua daerah hanya bertemu di satu titik.")],
  a="2..6", b="1..4", where="b*b*(3*a+b)<2*a**3", let={"R": "a*b**2+b**3/3"})
mc(r"Benda bergerak di garis lurus dengan $v(t)=t-#a#$ m/s selama $0\le t\le #a+b#$ detik. Mana rumus jarak totalnya?",
   r"$-\int_0^{#a#}v(t)\,dt+\int_{#a#}^{#a+b#}v(t)\,dt$",
   [(r"$\int_0^{#a+b#}v(t)\,dt$", "i_ftc2", "Ini perpindahan. Gerak ke arah negatif juga menambah jarak."),
    (r"$\left|\int_0^{#a+b#}v(t)\,dt\right|$", "", "Gerak bolak-balik sudah saling mengurangi sebelum nilai mutlak diambil.")],
   steps=[S("Cari saat berbalik", r"v(t)=0\ \Rightarrow\ t=#a#", "t_motion", ask="Kapan kecepatan berganti tanda?", why="Sebelum saat itu kecepatannya negatif, sesudahnya positif."),
          S("Integralkan kelajuan", r"\int_0^{#a#}(-v(t))\,dt+\int_{#a#}^{#a+b#}v(t)\,dt", ask="Kapan kelajuan sama dengan negatif kecepatan?", why=r"Jarak menjumlahkan $|v(t)|\,dt$ sepanjang perjalanan.")], a="2..6", b="1..5", where="a>b")


node("i_area_y", "Luas dengan irisan mendatar", "Area with horizontal slices", "i_area i_sym c_inv_f", 7.1, topic="area")
lesson(r"Untuk pita mendatar, tulis kedua batas sebagai fungsi dari $y$. Panjang pita diukur dari kurva kiri ke kurva kanan.",
       r"A=\int_c^d [x_{\text{kanan}}(y)-x_{\text{kiri}}(y)]\,dy",
       trap=r"Gunakan ordinat titik potong sebagai batas integral terhadap $y$.")
q(r"Cari luas daerah yang dibatasi $x=y^2+#a#$ dan $x=#a+b*b#$.", "4*b**3/3",
  {"2*b**3/3": ("", r"Kamu sudah menghitung bagian di atas sumbu-$x$. Apakah daerahnya berhenti di sana?"),
   "-4*b**3/3": ("", r"Cek saat $y=0$. Kurva mana yang lebih jauh ke kanan?")},
  work=work({"w(y)": "b**2-y**2", "A": "4*b**3/3"}, solve=("y", ["-b", "b"]), integral=("b**2-y**2", "y", "-b", "b")),
  steps=[S("Cari batas ordinat", r"y^2=#b*b#\ \Rightarrow\ y=\pm #b#", "c_meet", ask="Untuk ordinat berapa kedua absis sama?", why="Garis memotong kedua cabang parabola."),
         S("Cari panjang pita", r"w(y)=#a+b*b#-(y^2+#a#)=#b*b#-y^2", l="w(y)=", a="b**2-y**2", ask="Apa selisih absis kanan dan kiri?", why="Garis tegak menjadi batas kanan sepanjang daerah."),
         S("Pakai simetri", r"A=2\int_0^{#b#}(#b*b#-y^2)\,dy", "i_sym", ask="Bagaimana memanfaatkan bentuk genap?", why="Panjang pita sama di dua ketinggian yang berlawanan tanda."),
         S("Hitung luas", r"A=2\left[#b*b#y-\frac{y^3}{3}\right]_0^{#b#}=#4*b**3/3#", "i_ftc2", a="4*b**3/3", l="A=", ask="Berapa dua kali luas separuh atas?", why="Faktor dua mengembalikan separuh bawah.")], a="1..5", b="2..5")
mc(r"Daerah diapit $x=y^2$ dan $x=y+#a*(a+1)#$. Tanpa membagi daerah, mana integral luasnya?",
   r"$\int_{-#a#}^{#a+1#}(y+#a*(a+1)#-y^2)\,dy$",
   [(r"$\int_{-#a#}^{#a+1#}(y^2-y-#a*(a+1)#)\,dy$", "", r"Coba $y=0$. Harusnya panjang pita positif."),
    (r"$\int_0^{#(a+1)**2#}2\sqrt{x}\,dx$", "i_area", "Irisan tegak ini memakai kedua cabang parabola hingga akhir, padahal sebagian dibatasi garis.")],
   steps=[S("Samakan absis", r"(y+#a#)(y-#a+1#)=0", "c_meet", ask="Di mana kedua kurva bertemu?", why=r"Faktorkan $y^2-y-#a*(a+1)#$."),
          S("Iris mendatar", r"A=\int_{-#a#}^{#a+1#}(y+#a*(a+1)#-y^2)\,dy", ask="Kurva mana yang selalu di sebelah kanan?", why="Garis menjadi batas kanan di antara kedua perpotongan.")], a="1..4")


q(r"Hitung luas daerah di antara $x=y^2$ dan $x=#a#y$.", "a**3/6",
  {"-a**3/6": ("", r"Uji di $y=1$. Absis mana yang lebih besar?"),
   "a**3/2": ("", "Luas di bawah garis sudah dihitung. Bagian mana yang harus dibuang?")},
  work=work({"w(y)": "a*y-y**2", "A": "a**3/6"}, solve=("y", [0, "a"]), integral=("a*y-y**2", "y", 0, "a")),
  steps=[S("Cari titik potong", r"y(y-#a#)=0\Rightarrow y=0,\ #a#", "c_meet", ask="Kapan kedua absis sama?", why="Keluarkan faktor bersama agar kedua akar terlihat."),
         S("Ukur pita mendatar", l="w(y)=", a="a*y-y**2", ask="Kurva mana di kanan?", why=r"Untuk $0<y<#a#$ berlaku $y^2<#a#y$."),
         S("Jumlahkan pita", r"A=\left[\frac{#a#y^2}{2}-\frac{y^3}{3}\right]_0^{#a#}=#a**3/6#", "i_ftc2", l="A=", a="a**3/6", ask="Berapa integral panjang pita?", why=r"Tebal pita adalah $dy$. Kedua suku bernilai nol di batas bawah.")],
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
lesson(r"Hampiri busur dengan ruas-ruas pendek. Teorema Pythagoras memberi $ds^2=dx^2+dy^2$. Untuk grafik dengan turunan kontinu, jumlah panjang ruas menuju panjang busur.",
       r"L=\int_a^b\sqrt{1+[f'(x)]^2}\,dx",
       trap=r"Yang dikuadratkan adalah kemiringan. Akar mencakup seluruh jumlah.")
q(r"Cari panjang grafik $y=#2*a#x^{3/2}$ dari $x=0$ sampai $x=#b#$.", "2*(B**Rational(3,2)-1)/(3*k)",
  {"2*B**Rational(3,2)/(3*k)": ("i_sub_def", r"Saat $x=0$, berapa nilai variabel baru di dalam akar?"),
   "2*a*b**Rational(3,2)": ("", "Ini perubahan vertikal saja. Panjang juga memperhitungkan perubahan mendatar.")},
  form="any", work=work({"y": "2*a*x**Rational(3,2)", "y'": "3*a*sqrt(x)", "u": "1+k*x", "L": "2*(B**Rational(3,2)-1)/(3*k)"}, integral=("sqrt(1+k*x)", "x", 0, "b")),
  steps=[S("Cari kemiringan", l="y'=", a="3*a*sqrt(x)", skill="t_pow", ask="Apa turunan fungsi ini?", why="Kalikan koefisien dengan $3/2$, lalu kurangi pangkat dengan satu."),
         S("Bentuk integral", r"L=\int_0^{#b#}\sqrt{1+#k#x}\,dx", ask="Apa yang ada di bawah akar?", why=r"Kuadrat $#3*a#\sqrt{x}$ adalah $#k#x$."),
         S("Ganti variabel", r"u=1+#k#x,\quad L=\frac1{#k#}\int_1^{#B#}\sqrt u\,du", "i_sub_def", ask="Apa batas untuk variabel baru?", why=r"Karena $du=#k#\,dx$, keluarkan faktor $1/#k#$."),
         S("Hitung panjang", r"L=\frac{2}{#3*k#}[u^{3/2}]_1^{#B#}=#2*(B**Rational(3,2)-1)/(3*k)#", "i_ftc2", l="L=", a="2*(B**Rational(3,2)-1)/(3*k)", ask="Berapa hasil integral akar?", why=r"Pangkat $1/2$ naik menjadi $3/2$, sehingga pembaginya $3/2$.")],
  a="1..3", b="1..4", let={"k": "9*a**2", "B": "1+k*b"})
mc(r"Untuk busur $x=y^#j#+#a#$, $1\le y\le #b#$, pilih integral panjang tanpa mencari fungsi invers.",
   r"$\int_1^{#b#}\sqrt{1+#j*j#y^{#2*j-2#}}\,dy$",
   [(r"$\int_1^{#b#}\sqrt{1+(y^#j#+#a#)^2}\,dy$", "", "Ini memakai absis. Perubahan absis per satuan ordinat ditunjukkan oleh apa?"),
    (r"$\int_1^{#b#}(1+#j#y^{#j-1#})\,dy$", "c_dist", "Menjumlahkan dua sisi siku-siku berbeda dari mengukur sisi miring.")],
   steps=[S(r"Turunkan terhadap $y$", r"\frac{dx}{dy}=#j*y**(j-1)#", "t_pow", ask="Variabel apa yang bebas?", why=r"Absis sudah diberikan dalam $y$."),
          S("Susun panjang", r"L=\int_1^{#b#}\sqrt{1+(#j*y**(j-1)#)^2}\,dy", ask="Apa rumus panjang jika peran $x$ dan $y$ ditukar?", why="Pada rumus Pythagoras kedua komponen dapat dipertukarkan.")], j="3..5", b="2..5", a="1..4")


node("i_arc_param", "Panjang lintasan parametrik", "Parametric arc length", "i_arclen f_param t_sincos", 7.3, topic="arclen")
lesson(r"Jika kedua koordinat bergantung pada waktu, gabungkan laju mendatar dan tegak untuk mencari kelajuan. Integralkan kelajuan selama gerak berlangsung.",
       r"L=\int_a^b\sqrt{[x'(t)]^2+[y'(t)]^2}\,dt",
       trap="Bagian lintasan yang dilewati dua kali ikut terhitung dua kali.")
q(r"Sebuah titik mengikuti $x=#a#\cos t$, $y=#a#\sin t$ pada $0\le t\le \pi/#b#$. Berapa panjang lintasannya?", "a*pi/b",
  {"a**2*pi/b": ("", "Jumlah kuadrat sudah diperoleh. Bagaimana mengubah kuadrat kelajuan menjadi kelajuan?"),
   "2*pi*a": ("d_arc", "Itu keliling satu putaran penuh. Berapa sudut yang ditempuh?")},
  form="any", work=work({"x(t)": "a*cos(t)", "y(t)": "a*sin(t)", "x'": "-a*sin(t)", "y'": "a*cos(t)", "v": "a", "L": "a*pi/b"}),
  steps=[S("Turunkan kedua koordinat", r"x'=-#a#\sin t,\quad y'=#a#\cos t", "t_sincos", ask="Apa kedua komponen kecepatan?", why="Turunan kosinus membawa tanda minus."),
         S("Hitung kelajuan", r"v=\sqrt{#a*a#(\sin^2t+\cos^2t)}=#a#", "d_pyid", l="v=", a="a", ask="Bagaimana menyederhanakan akar jumlah kuadrat?", why="Jumlah kuadrat sinus dan kosinus sama dengan satu."),
         S("Kalikan dengan durasi", r"L=#a#\cdot\frac{\pi}{#b#}=#a*pi/b#", l="L=", a="a*pi/b", ask="Berapa jauh titik bergerak?", why="Kelajuan konstan, jadi jaraknya sebanding dengan waktu.")], a="2..6", b="2..5", where="a!=2*b")
mc(r"Sebuah titik mengelilingi lingkaran satu putaran, lalu menempuh satu putaran lagi dengan arah berlawanan. Jika jari-jarinya $r$, berapa integral kelajuan selama perjalanan?",
   r"$4\pi r$", [(r"$2\pi r$", "", "Ini panjang satu putaran. Berapa kali tiap busur dilewati?"),
                 ("$0$", "i_ftc2", "Perpindahannya nol. Kelajuan tetap positif saat bergerak kembali.")],
   msg=r"Setiap putaran menambah jarak $2\pi r$ meski arah gerak dibalik.")


# 5.5
node("i_work_spring", "Kerja untuk meregangkan pegas", "Work on a spring", "i_ftc2 a_proportion a_units", 7.1, topic="work")
lesson(r"Menurut hukum Hooke, gaya tarik untuk menahan pegas sebanding dengan pertambahan panjang $x$. Saat pegas diregangkan perlahan, jumlahkan gaya kali perpindahan kecil.",
       r"F(x)=kx,\qquad W=\int_a^b kx\,dx=\frac{k}{2}(b^2-a^2)",
       trap=r"Ukur $x$ dari panjang alami pegas. Gunakan meter dan newton agar kerja dinyatakan dalam joule.")
q(r"Pegas mengikuti hukum Hooke. Gaya $#k#$ N diperlukan untuk menahan pegas yang bertambah panjang $10$ cm. Berapa kerja (J) untuk meregangkan pegas perlahan dari pertambahan panjang $10$ cm menjadi $#10*b#$ cm?",
  "k*(b*b-1)/20",
  {"k*b*b/20": ("", "Ini kerja dari panjang alami. Pegas sudah diregangkan saat perhitungan dimulai."),
   "k*b*(b-1)/10": ("", "Kamu menggunakan gaya akhir sepanjang perpindahan. Bagaimana gaya berubah saat pegas memanjang?")},
  work=work({"k": "10*k", "F(x)": "10*k*x", "W": "k*(b*b-1)/20"}, integral=("10*k*x", "x", "1/10", "b/10")),
  steps=[S("Ubah ke meter", r"a=0{,}1,\quad b=#d:b/10#", "a_units", ask="Berapa kedua pertambahan panjang dalam meter?", why="Satu meter sama dengan seratus sentimeter."),
         S("Cari konstanta pegas", r"k=\frac{#k#}{0{,}1}=#10*k#\ \mathrm{N/m}", "a_proportion", l="k=", a="10*k", ask="Berapa gaya dibagi pertambahan panjang?", why="Pada hukum Hooke, rasio ini tetap."),
         S("Integralkan gaya", r"W=\int_{0{,}1}^{#d:b/10#}#10*k#x\,dx=[#5*k#x^2]_{0{,}1}^{#d:b/10#}", "i_ftc2", ask="Apa batas integral gaya?", why="Hanya bagian gerak dari regangan awal ke akhir yang dihitung."),
         S("Hitung kerja", r"W=#5*k#\left((#d:b/10#)^2-(0{,}1)^2\right)=#k*(b*b-1)/20#\ \mathrm J", l="W=", a="k*(b*b-1)/20", ask="Berapa selisih nilai di kedua batas?", why="Kuadratkan kedua regangan sebelum mengambil selisih.")], k=[5, 10, 15, 20, 25], b="3..5")
mc(r"Panjang alami pegas $#a#$ m. Pegas ditarik perlahan dari panjang $#a+1#$ m ke $#a+3#$ m. Jika $x$ adalah pertambahan panjang dan $k$ konstanta pegas, pilih integral kerja gaya tarik.",
   r"$\int_1^3 kx\,dx$",
   [(r"$\int_{#a+1#}^{#a+3#}kx\,dx$", "", "Ini panjang total. Berapa nilai $x$ saat pegas tidak ditarik?"),
    (r"$\int_0^2 kx\,dx$", "", "Perpindahannya memang dua meter, tetapi gaya awal tidak nol.")],
   steps=[S("Kurangi panjang alami", r"x_1=#a+1#-#a#=1,\quad x_2=#a+3#-#a#=3", ask="Apa dua nilai regangan?", why="Panjang alami menjadi acuan nol."),
          S("Susun kerja", r"W=\int_1^3 kx\,dx", ask="Gaya apa yang bekerja untuk setiap regangan?", why="Gaya tarik perlahan mengimbangi besar gaya pemulih.")], a="2..5")


node("i_work_pump", "Kerja untuk memompa cairan", "Pumping work", "i_slice d_sim_var", 7.2, topic="work")
lesson(r"Bagi cairan menjadi lapisan mendatar. Pada ketinggian $y$, kalikan berat lapisan dengan jarak angkat ke saluran keluar setinggi $H$. Abaikan gesekan.",
       r"W=\int_a^b \gamma A(y)(H-y)\,dy,\qquad \gamma=\rho g",
       trap=r"$\gamma$ adalah berat per satuan volume. Jika satuannya $\mathrm{N/m^3}$, jangan kalikan dengan $g$ lagi.")
q(r"Bak berdinding tegak beralas $#a#$ m² berisi air sedalam $#b#$ m. Semua air dipompa ke saluran $#H#$ m di atas dasar. Dengan berat per satuan volume air $10$ kN/m³ dan tanpa gesekan, berapa kerja dalam kJ?",
  "10*a*(H*b-b**2/2)",
  {"10*a*H*b": ("", "Kamu mengangkat semua air dari dasar. Lapisan di dekat permukaan perlu diangkat sejauh apa?"),
   "5*a*b**2": ("", "Ini baru sampai permukaan air semula. Saluran keluar masih lebih tinggi.")},
  work=work({"D(y)": "H-y", "W": "10*a*(H*b-b**2/2)"}, integral=("10*a*(H-y)", "y", 0, "b")),
  steps=[S("Timbang lapisan", r"dF=10\cdot #a#\,dy=#10*a#\,dy", "i_slice", ask="Berapa berat lapisan setebal $dy$?", why="Volume lapisan adalah luas alas kali tebal. Kalikan volume dengan berat per satuan volume."),
         S("Cari jarak angkat", l="D(y)=", a="H-y", ask="Berapa jarak dari ketinggian $y$ ke saluran?", why="Tinggi lapisan dan saluran sama-sama diukur dari dasar."),
         S("Susun kerja", r"W=#10*a#\int_0^{#b#}(#H#-y)\,dy", ask="Sampai ketinggian berapa ada air?", why="Batas atas integral adalah permukaan air semula."),
         S("Evaluasi", r"W=#10*a#\left[#H#y-\frac{y^2}{2}\right]_0^{#b#}=#10*a*(H*b-b**2/2)#\ \mathrm{kJ}", "i_ftc2", a="10*a*(H*b-b**2/2)", l="W=", ask="Berapa jumlah kerja semua lapisan?", why="Satu kilonewton meter sama dengan satu kilojoule.")],
  a="2..5", b="2..4", c="1..3", let={"H": "b+c"})
mc(r"Tangki kerucut penuh dengan puncak di bawah, tinggi $#2*a#$ m dan jari-jari atas $#a#$ m. Ketinggian $y$ diukur dari puncak. Pilih integral kerja untuk memompa cairan dengan berat per volume $\gamma$ sampai bibir tangki.",
   r"$\gamma\pi\int_0^{#2*a#}(y/2)^2(#2*a#-y)\,dy$",
   [(r"$\gamma\pi\int_0^{#2*a#}#a*a#(#2*a#-y)\,dy$", "d_sim_var", "Luas ini tetap seperti pada tabung. Berapa jari-jari dekat puncak kerucut?"),
    (r"$\gamma\pi\int_0^{#2*a#}(y/2)^2y\,dy$", "", r"$y$ diukur dari dasar. Ke mana lapisan harus diangkat?")],
   steps=[S("Gunakan kesebangunan", r"r/y=#a#/#2*a#\ \Rightarrow\ r=y/2\quad(y>0)", "d_sim_var", ask="Bagaimana jari-jari berubah dengan ketinggian?", why="Perbandingan jari-jari dan tinggi sama di setiap kerucut sebangun."),
          S("Kalikan dengan jarak", r"dW=\gamma\pi(y/2)^2(#2*a#-y)\,dy", ask="Berapa kerja untuk satu lapisan?", why="Tepat di bibir tangki jarak angkat nol. Jumlahkan dari puncak sampai bibir.")], a="2..5")


# 5.6
node("i_mass1", "Pusat massa pada garis", "Point masses on a line", "a_fr_complex c_coord", 6.9, topic="mass")
lesson(r"Pusat massa adalah titik tumpu yang membuat sistem seimbang. Kalikan setiap massa dengan koordinat bertanda untuk memperoleh momennya terhadap titik asal.",
       r"M=\sum_i m_i x_i,\qquad \bar x=\frac{M}{\sum_i m_i}",
       trap="Massa selalu positif, tetapi posisi di sisi kiri titik asal menyumbang momen negatif.")
q(r"Pada batang yang massanya diabaikan, beban $2$ kg ada di $x=-#a#$ m dan beban $3$ kg di $x=#b#$ m. Tentukan absis pusat massa dalam meter.", "M/5",
  {"(b-a)/2": ("", "Ini titik tengah kedua posisi. Ke arah mana titik tumpu bergeser jika satu beban lebih berat?"),
   "(3*b+2*a)/5": ("", "Beban kiri dan kanan memutar batang ke arah berlawanan. Cek tanda momennya.")},
  labels=[r"$\bar x=$"], work=work({"M": "M", "m": "5", r"\bar x": "M/5"}),
  steps=[S("Jumlahkan momen", r"M=2(-#a#)+3(#b#)=#M#", l="M=", a="M", ask="Berapa jumlah hasil kali massa dan posisi?", why="Pertahankan tanda masing-masing koordinat."),
         S("Jumlahkan massa", r"m=2+3=5", l="m=", a="5", ask="Berapa massa seluruh beban?", why="Posisi tidak memengaruhi penjumlahan massa."),
         S("Bagi dengan massa", l=r"\bar x=", a="M/5", ask="Di mana satu beban setara memberi momen yang sama?", why=r"Harus berlaku $5\bar x=M$.")],
  a="2..7", b="1..6", where="2*a!=3*b", let={"M": "3*b-2*a"})
mc(r"Pusat massa dua beban positif di $x=0$ dan $x=#b#$ lebih dekat ke $0$ daripada ke $#b#$. Apa yang dapat disimpulkan?",
   r"Beban di $0$ lebih berat.",
   [(r"Beban di $#b#$ lebih berat.", "", "Beban yang lebih jauh dari titik tumpu memerlukan massa lebih kecil untuk menyeimbangkan batang."),
    ("Kedua beban sama berat.", "", "Dua massa sama memberi titik tumpu tepat di tengah.")],
   msg="Terhadap titik tumpu, hasil kali massa dan jarak di kedua sisi sama. Jarak lebih pendek mengharuskan massa lebih besar.", b="2..9")


node("i_rod", "Batang dengan massa jenis linear", "Continuous mass along a rod", "i_mass1 i_ftc2", 7.1, topic="mass")
lesson(r"Pada batang tipis, massa tiap potongan sama dengan massa jenis linear kali panjang kecilnya. Ganti jumlah massa dan momen dengan integral.",
       r"m=\int_a^b\rho(x)\,dx,\quad M=\int_a^b x\rho(x)\,dx,\quad\bar x=M/m",
       trap=r"$\rho(x)$ bersatuan massa per panjang. Untuk momen, kalikan lagi dengan posisi $x$.")
q(r"Batang pada $0\le x\le #b#$ m memiliki massa jenis linear $\rho(x)=#a#+2x$ kg/m. Tentukan absis pusat massanya dalam meter.", "M/m",
  {"b/2": ("", "Ini titik tengah. Perhatikan ujung mana yang lebih besar massa jenisnya."),
   "m/M": ("i_mass1", "Periksa satuan. Hasil pembagian harus berupa panjang.")},
  labels=[r"$\bar x=$"], work=work({"m": "m", "M": "M", r"\bar x": "M/m"}),
  steps=[S("Hitung massa", r"m=[#a#x+x^2]_0^{#b#}=#m#", "i_ftc2", l="m=", a="m", ask="Berapa integral massa jenis linear?", why=r"Setiap potongan menyumbang $\rho(x)\,dx$."),
         S("Hitung momen", r"M=\left[\frac{#a#x^2}2+\frac{2x^3}3\right]_0^{#b#}=#M#", l="M=", a="M", ask="Apa hasil integral setelah menyertakan posisi?", why=r"Integrannya $x(#a#+2x)=#a#x+2x^2$."),
         S("Cari titik tumpu", l=r"\bar x=", a="M/m", skill="i_mass1", ask="Berapa momen per satuan massa?", why="Hasilnya harus di kanan titik tengah karena massa jenis bertambah.")],
  a="2..6", b="2..5", let={"m": "a*b+b**2", "M": "a*b**2/2+2*b**3/3"})
mc(r"Massa jenis linear di setiap titik batang dikalikan $#a#$. Apa yang terjadi pada pusat massa?",
   "Tetap di tempat semula.",
   [(r"Absisnya menjadi $#a#$ kali semula.", "", "Momennya memang naik. Periksa juga massa totalnya."),
    (r"Absisnya menjadi $1/#a#$ kali semula.", "", "Massa sudah dikalikan. Bagaimana dengan momen tiap potongan?")],
   msg=r"Massa dan momen dikalikan faktor yang sama sehingga rasionya tetap.", a="2..8")


node("i_mass2", "Pusat massa lempeng homogen", "Centroid of a uniform lamina", "i_rod i_area", 7.3, topic="mass")
lesson(r"Pada lempeng homogen, massa sebanding dengan luas. Untuk pita tegak antara $g$ dan $f$ dengan $f\ge g$, pusat pita berada di tengah tingginya. Rata-ratakan koordinat pusat pita dengan luas pita sebagai bobot.",
       r"dA=(f-g)\,dx,\quad \bar x=\frac{\int x\,dA}{A},\quad \bar y=\frac{\int \frac{f+g}{2}\,dA}{A}",
       trap=r"Momen terhadap sumbu-$y$ memakai jarak mendatar $x$. Momen inilah yang menentukan $\bar x$.")
q(r"Lempeng homogen menempati $0\le y\le #a#x^2$, $0\le x\le #b#$. Cari kedua koordinat pusat massanya.", ["3*b/4", "3*a*b**2/10"],
  {"b/2": ("", "Pita di kanan lebih tinggi. Apakah semua posisi mendatar berbobot sama?"),
   "3*a*b**2/5": ("", "Berat tiap pita terkonsentrasi di tengah tingginya untuk perhitungan momen. Sudahkah tingginya dibagi dua?")},
  labels=[r"$\bar x=$", r"$\bar y=$"], work=work({"A": "A", "M_y": "P", "M_x": "Q", r"\bar x": "3*b/4", r"\bar y": "3*a*b**2/10"}),
  steps=[S("Cari luas", r"A=\int_0^{#b#}#a#x^2\,dx=#A#", "i_area", l="A=", a="A", ask="Berapa luas total sebagai pembagi?", why="Massa per satuan luas konstan, sehingga boleh diambil satu untuk menghitung pusat massa."),
         S(r"Momen terhadap $y$", r"M_y=\int_0^{#b#}#a#x^3\,dx=#P#", l="M_y=", a="P", ask="Apa hasil integral luas pita kali absis?", why=r"Kalikan $#a#x^2\,dx$ dengan $x$."),
         S("Cari absis", r"\bar x=M_y/A=#3*b/4#", l=r"\bar x=", a="3*b/4", ask="Berapa momen terhadap sumbu tegak dibagi luas?", why="Jarak pita ke sumbu tegak menentukan koordinat mendatar."),
         S(r"Momen terhadap $x$", r"M_x=\frac12\int_0^{#b#}#a*a#x^4\,dx=#Q#", l="M_x=", a="Q", ask="Di ketinggian berapa pusat tiap pita?", why=r"Kalikan luas pita dengan setengah tinggi, yaitu $#a#x^2/2$."),
         S("Cari ordinat", r"\bar y=M_x/A=#3*a*b**2/10#", l=r"\bar y=", a="3*a*b**2/10", ask="Berapa momen terhadap sumbu mendatar dibagi luas?", why="Pembaginya tetap luas seluruh lempeng.")],
  a="2..5", b="1..4", let={"A": "a*b**3/3", "P": "a*b**4/4", "Q": "a**2*b**5/10"})
mc(r"Lempeng homogen seluas $A$ berada di antara $y=f(x)$ dan $y=g(x)$, dengan $f\ge g$ pada $[a,b]$. Pilih rumus $\bar y$.",
   r"$\dfrac1{2A}\int_a^b(f^2-g^2)\,dx$",
   [(r"$\dfrac1{2A}\int_a^b(f-g)^2\,dx$", "", r"Jika kedua grafik dinaikkan satu satuan, rumus ini tidak berubah. Apakah $\bar y$ ikut naik?"),
    (r"$\dfrac1A\int_a^b x(f-g)\,dx$", "", "Ini memakai absis pusat pita, jadi menghasilkan koordinat mendatar.")],
   steps=[S("Tentukan pusat pita", r"y_*=\frac{f+g}{2}", "c_mid", ask="Berapa ordinat di tengah kedua batas?", why="Sebuah pita tipis dengan massa jenis seragam seimbang di titik tengahnya."),
          S("Beri bobot luas", r"y_*\,dA=\frac{(f+g)(f-g)}2\,dx", ask="Berapa luas yang diwakili pusat pita?", why="Panjang pita adalah selisih kedua ordinat."),
          S("Jumlahkan dan bagi", r"\bar y=\frac1{2A}\int_a^b(f^2-g^2)\,dx", ask="Apa hasil setelah membagi momen dengan luas?", why="Jumlah kali selisih menghasilkan selisih kuadrat.")])
mc(r"Lempeng homogen dibatasi $y=#a#-x^2$ dan $y=0$. Tanpa menghitung integral, apa yang pasti benar?",
   r"$\bar x=0,\ \bar y>0$",
   [(r"$\bar x>0,\ \bar y=0$", "c_even", "Tentukan sumbu simetrinya. Apakah ada bagian lempeng di bawah sumbu mendatar?"),
    (r"$\bar x=\bar y=0$", "", "Sisi kiri dan kanan seimbang. Apakah bagian atas memiliki pasangan di bawah sumbu?")],
   viz=dict(x=(-3, 3), y=(-1, 6), fns=["a-x**2"], fill_=dict(fn=0, lo="-sqrt(a)", hi="sqrt(a)")),
   msg="Setiap pita di kiri berpasangan dengan pita di kanan yang sama tinggi. Keduanya menyumbang momen positif terhadap sumbu mendatar.", a="2..5")
