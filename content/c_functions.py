from dsl import *
from figs import *
import math

strand("C", "Fungsi dan grafik", "Functions and graphs")
i = lambda p, k: int(p[k])

# ---------- koordinat dan garis ----------
node("c_coord", "Titik koordinat dan kuadran", "Coordinates and quadrants", "a_neg_order", 1.8)
lesson("Dari titik asal, bergerak mendatar dulu, lalu tegak. Tanda tiap koordinat menunjukkan arah.",
       "P=(x,y)",
       trap="Ke kiri berarti $x$ negatif. Ke bawah berarti $y$ negatif.")
mc(r"Berapa koordinat titik $P$?", "$(#a#, #b#)$",
   [("$(#b#, #a#)$", "", "Urutan koordinatnya tertukar. Baca sumbu mendatar dulu."),
    ("$(#-a#, #b#)$", "", "Periksa posisi $P$ terhadap sumbu-$y$."),
    ("$(#a#, #-b#)$", "", "Apakah $P$ di atas atau di bawah sumbu-$x$?")],
   fig=lambda p: plot([], pts=[(i(p, "a"), i(p, "b"), True, "P")]),
   steps=[S("Baca posisi mendatar", "x=#a#", ask="Di mana proyeksi $P$ pada sumbu-$x$?", why="Semua titik pada satu garis tegak punya koordinat $x$ yang sama."),
          S("Baca posisi tegak", r"y=#b#,\quad P=(#a#,#b#)", ask="Berapa tinggi bertanda titik itu?", why="Koordinat kedua diukur dari sumbu-$x$.")],
   a=[-4, -3, -2, 2, 4], b=[-3, -2, 1, 3], where="abs(a)!=abs(b)")

node("c_slope", "Kemiringan dari dua titik", "Slope from two points", "c_coord a_neg_div a_fr_simp", 2.8)
lesson("Gradien mengukur perubahan $y$ per satu satuan perubahan $x$. Geser $m$ dan perhatikan tinggi garis saat $x=1$.",
       r"m=\frac{y_2-y_1}{x_2-x_1},\quad x_2\ne x_1",
       trap="Kurangi kedua koordinat dalam urutan titik yang sama.",
       viz=dict(fns=["m*x"], pts=[(0, 0), (1, "m")], sliders=[("m", -4, 4, .5, 2)]))
q(r"Berapa kemiringan (gradien) garis melalui $(#a#, #b#)$ dan $(#c#, #d#)$?", "Rational(d-b,c-a)",
   {"Rational(c-a,d-b)": ("", "Yang dicari perubahan tinggi per langkah mendatar. Mana yang jadi penyebut?"),
    "-Rational(d-b,c-a)": ("a_neg_sub", "Cek urutan pengurangan. Apakah keduanya dari titik pertama ke titik kedua?")},
   work=work(vals={r"\Delta x": "c-a", r"\Delta y": "d-b", "m": "Rational(d-b,c-a)"}),
   steps=[S("Hitung perubahan mendatar", r"\Delta x=#c#-(#a#)=#c-a#", skill="a_neg_sub", l=r"\Delta x =", a="c-a", ask="Berapa perubahan $x$?", why="Koordinat akhir dikurangi koordinat awal memberi perpindahan bertanda."),
          S("Hitung perubahan tegak", r"\Delta y=#d#-(#b#)=#d-b#", skill="a_neg_sub", l=r"\Delta y =", a="d-b", ask="Berapa perubahan $y$ dengan urutan yang sama?", why="Jika titik kedua lebih rendah, selisih ini negatif."),
          S("Bagi", r"m=\frac{#d-b#}{#c-a#}=#Rational(d-b,c-a)#", l="m =", a="Rational(d-b,c-a)", ask="Berapa perubahan $y$ per satuan $x$?", why="Sepanjang garis lurus, perbandingan kedua perubahan selalu sama.")],
   a=[-3, -1, 1, 2], b=[-4, 1, 5], c=[3, 4, 6], d=[-2, 2, 7], where="c!=a and d!=b and abs(d-b)!=abs(c-a)")

node("c_slope_g", "Membaca kemiringan dari grafik", "Reading slope from a graph", "c_slope", 2.9)
lesson("Pilih dua titik yang tepat di perpotongan garis kisi. Baca dari kiri ke kanan agar perubahan $x$ positif.",
       r"m=\frac{\Delta y}{\Delta x}",
       trap="Hitung selang antargaris kisi, bukan banyaknya garis.")
q(r"Berapa kemiringan garis ini?", "Rational(n,d)",
   {"Rational(d,n)": ("c_slope", "Langkah mendatar menjadi penyebut."),
    "-Rational(n,d)": ("", "Ikuti garis ke kanan. Apakah tingginya bertambah atau berkurang?")},
   fig=lambda p: plot([lambda x: int(p["n"]) / int(p["d"]) * x + 1], pts=[(0, 1, True), (i(p, "d"), 1 + i(p, "n"), True)]),
   steps=[S("Baca dua titik", r"(0,1),\quad (#d#,#1+n#)", skill="c_coord", ask="Apa koordinat kedua titik penuh?", why="Titik kiri berada tepat pada sumbu-$y$."),
          S("Bandingkan perubahan", r"m=\frac{#1+n#-1}{#d#-0}=#Rational(n,d)#", skill="c_slope", l="m =", a="Rational(n,d)", ask="Berapa perubahan tinggi per langkah ke kanan?", why="Perubahan tingginya $#n#$ untuk $#d#$ langkah ke kanan.")],
   n=[-3, -2, -1, 1, 2, 3], d=[1, 2, 3, 4], where="abs(n)!=d and gcd(n,d)==1")

node("c_slope_mean", "Arti kemiringan sebagai laju perubahan", "Slope as a rate of change", "c_slope a_rate", 3.0)
lesson("Pada garis lurus, kenaikan masukan yang sama selalu memberi perubahan keluaran yang sama. Satuan gradien mengikuti kedua besaran itu.",
       r"\Delta y=m\,\Delta x",
       trap="Nilai awal bisa besar meskipun lajunya kecil.")
q(r"Suhu air (°C) setelah $t$ menit adalah $#a# + #b#t$. Berapa derajat suhu naik setiap menit?", "b",
   {"a": ("", "Itu suhu saat $t=0$. Berapa kenaikannya?"),
    "a+b": ("", "Itu suhu setelah satu menit. Kurangi suhu awal.")},
   steps=[S("Bandingkan dua waktu", r"T(0)=#a#,\quad T(1)=#a+b#", skill="b_eval", ask="Berapa suhu pada menit ke-0 dan ke-1?", why="Selang satu menit memudahkan kita membaca laju per menit."),
          S("Ambil selisih", "#a+b#-#a#=#b#", a="b", ask="Berapa kenaikan selama satu menit?", why="Suhu awal muncul di kedua nilai sehingga habis saat dikurangkan.")],
   a=[20, 25, 30], b="3..8")
mc(r"Garis dengan kemiringan $-#a#$: jika $x$ bertambah $1$, maka $y$", "berkurang $#a#$",
   [("bertambah $#a#$", "", "Apa arti tanda negatif pada gradien?"),
    ("berkurang $1$", "", "Yang bertambah satu adalah $x$. Berapa perubahan $y$?"),
    ("menjadi $-#a#$", "", "Gradien menentukan perubahan $y$. Nilai akhirnya juga bergantung pada nilai awal.")],
   msg=r"Karena $\Delta y=(-#a#)\cdot 1$, nilai $y$ berkurang $#a#$.",
   a="2..25")

node("c_line_eq", "Persamaan garis y = mx + c", "Slope-intercept form", "c_slope b_formula", 3.4)
lesson("Saat $x=0$, nilai $y$ adalah $c$. Setiap langkah ke kanan menambah $y$ sebesar $m$. Coba ubah keduanya secara terpisah.",
       "y=mx+c",
       trap="Baca koefisien $x$ setelah $y$ berdiri sendiri.",
       viz=dict(fns=["m*x+c"], pts=[(0, "c")], sliders=[("m", -3, 3, .5, 1), ("c", -3, 3, 1, 2)]))
q(r"Berapa kemiringan garis $#a#x + #b#y = #c#$?", "Rational(-a,b)",
   {"Rational(a,b)": ("a_neg_div", "Saat suku $x$ dikurangkan dari kedua ruas, bagaimana tandanya?"),
    "a": ("b_formula", "Koefisien $y$ masih $#b#$. Buat menjadi satu dulu."),
    "Rational(-b,a)": ("", "Coba nyatakan $y$ dalam $x$. Koefisien mana yang membagi ruas kanan?")},
   work=work(vals={"y": "(c-a*x)/b", "m": "Rational(-a,b)"}),
   steps=[S("Pisahkan suku y", "#b#y=#c#-#a#x", skill="b_formula", ask="Bagaimana menghilangkan suku $x$ di kiri?", why="Mengurangi kedua ruas dengan besaran yang sama menjaga kesetaraan."),
          S("Bagi kedua ruas", "y=#(c-a*x)/b#", skill="b_formula", l="y =", a="(c-a*x)/b", ask="Bagaimana membuat koefisien $y$ menjadi satu?", why="Semua suku di kanan ikut dibagi $#b#$."),
          S("Baca gradien", l="m =", a="Rational(-a,b)", ask="Koefisien mana yang menentukan kemiringan?", why="Saat $x$ bertambah satu, suku tetap tidak berubah.")],
   a="2..5", b="2..7", c="3..9", where="a!=b")
mc(r"Persamaan garis pada gambar adalah", "$y = #m*x+c#$",
   [("$y = #-m*x+c#$", "", "Periksa arah garis saat dibaca ke kanan."),
    ("$y = #c*x+m#$", "", "Coba $x=0$. Apakah hasilnya cocok dengan titik potong di gambar?"),
    ("$y = #m*x-c#$", "", "Baca tanda koordinat $y$ saat $x=0$.")],
   fig=lambda p: plot([lambda x: int(p["m"]) * x + int(p["c"])]),
   steps=[S("Cari titik potong", "(0,#c#)", skill="c_intercept", ask="Di mana garis memotong sumbu-$y$?", why="Nilai di sumbu-$y$ menentukan suku tetap."),
          S("Baca kemiringan", r"m=#m#,\quad y=#m*x+c#", skill="c_slope_g", ask="Berapa perubahan $y$ per satu langkah ke kanan?", why="Hitung perubahan tinggi antara dua titik kisi, lalu gabungkan dengan nilai awal.")],
   m=[-3, -2, 2, 3], c=[-3, -1, 1, 4], where="m!=c")

node("c_line_pt", "Garis dari satu titik dan kemiringan", "Point-slope form", "c_line_eq b_dist_neg", 3.5)
lesson("Mulai dari titik yang diketahui. Untuk mencapai $x$, langkah mendatarnya $x-a$, sehingga perubahan tinggi sebesar $m(x-a)$.",
       "y-b=m(x-a)",
       trap="Uji dengan $x=a$. Hasilnya harus $b$.")
q(r"Garis dengan kemiringan $#m#$ melalui $(#a#, #b#)$. Tulis persamaannya.", "m*(x-a)+b",
   {"m*x+b": ("", "Coba $x=#a#$. Apakah garis ini melalui titik yang diberikan?"),
    "m*(x+a)+b": ("a_neg_sub", "Selisih mendatar harus nol di $x=#a#$. Periksa tanda di dalam kurung.")},
   steps=[S("Hitung perubahan tinggi", "y-(#b#)=#m#(x#+-a#)", skill="c_slope_mean", l="y-(#b#) =", a="m*(x-a)", ask="Berapa perubahan $y$ dari titik awal ke $(x,y)$?", why="Gradien mengalikan selisih posisi mendatar."),
          S("Tambahkan tinggi awal", "y=#b##+m#(x#+-a#)=#m*(x-a)+b#", skill="b_eq1", l="y =", a="m*(x-a)+b", ask="Bagaimana mendapatkan $y$ dari perubahannya?", why="Tambahkan $#b#$ ke kedua ruas untuk mengembalikan tinggi awal.")],
   labels=["$y =$"], m=[-3, -2, 2, 3, 4], a=[-2, 1, 2, 3], b=[-1, 2, 5], where="b!=0")

node("c_line_2pt", "Garis melalui dua titik", "Line through two points", "c_line_pt", 3.6)
lesson("Dua titik dengan koordinat $x$ berbeda menentukan gradien. Gunakan salah satu titik sebagai titik awal untuk menulis persamaan garis.",
       r"y-y_1=\frac{y_2-y_1}{x_2-x_1}(x-x_1)",
       trap="Periksa kedua titik. Keduanya harus memenuhi persamaan.")
q(r"Tulis persamaan garis melalui $(#a#, #b#)$ dan $(#a+d#, #b+m*d#)$.", "m*(x-a)+b",
   {"m*x+b": ("c_line_pt", "Nilai $#b#$ terjadi saat $x=#a#$. Apakah itu titik potong sumbu-$y$?"),
    "(x-a)/m+b": ("c_slope", "Bagilah perubahan $y$ dengan perubahan $x$."),
    "-m*(x-a)+b": ("c_slope", "Apakah urutan titik untuk kedua selisih sama?")},
   work=work(vals={"m": "m", "y-(#b#)": "m*(x-a)", "y": "m*(x-a)+b"}),
   steps=[S("Cari gradien", r"m=\frac{#b+m*d#-(#b#)}{#a+d#-(#a#)}=\frac{#m*d#}{#d#}=#m#", skill="c_slope", l="m =", a="m", ask="Berapa gradien dari kedua titik?", why="Selisih tegak dan mendatar diambil dalam arah yang sama."),
          S("Pakai titik pertama", "y-(#b#)=#m#(x#+-a#)", skill="c_line_pt", l="y-(#b#) =", a="m*(x-a)", ask="Bagaimana menyatakan perubahan tinggi dari titik pertama?", why="Di titik awal kedua selisih bernilai nol."),
          S("Pisahkan y", "y=#b##+m#(x#+-a#)=#m*(x-a)+b#", skill="b_eq1", l="y =", a="m*(x-a)+b", ask="Berapa $y$ setelah tinggi awal ditambahkan?", why="Menambahkan konstanta yang sama pada kedua ruas menjaga persamaan.")],
   labels=["$y =$"], m=[-3, -2, 2, 3, 4], a=[-2, -1, 1, 2], b=[-3, 1, 4], d=[2, 3])

node("c_hv", "Garis mendatar dan tegak", "Horizontal and vertical lines", "c_slope a_zero", 3.0)
lesson("Pada garis mendatar, tinggi tetap. Pada garis tegak, posisi mendatar tetap.",
       r"y=b\Rightarrow m=0,\qquad x=a\Rightarrow\Delta x=0",
       trap="Pecahan bernilai nol jika pembilangnya nol dan penyebutnya tidak nol.")
mc(r"Garis $y = #a#$ adalah garis", "mendatar, kemiringannya $0$",
   [("tegak, kemiringannya $0$", "", "Coba tandai $(0,#a#)$ dan $(1,#a#)$. Bagaimana arah garisnya?"),
    ("mendatar, kemiringannya tidak terdefinisi", "", "Pada garis mendatar, yang nol adalah pembilang rumus gradien."),
    ("miring, kemiringannya $#a#$", "", "Nilai $#a#$ menyatakan tinggi. Apakah tinggi itu berubah?")],
   msg=r"Dua titik berbeda pada garis ini punya $\Delta y=0$ dan $\Delta x\ne0$, sehingga gradiennya nol.",
   a="-9..9", where="a!=0")
mc(r"Kemiringan garis tegak $x = #a#$", "tidak terdefinisi",
   [("sama dengan $0$", "", "Apa bedanya $0/1$ dengan $1/0$?"),
    ("sama dengan $#a#$", "", "Angka itu menunjukkan letak garis pada sumbu-$x$."),
    ("sama dengan $1$", "", "Gradien satu memerlukan perubahan $x$ dan $y$ yang sama dan tak nol.")],
   msg=r"Dua titik berbeda pada garis tegak punya $\Delta x=0$, sehingga gradiennya memerlukan pembagian dengan nol.",
   a="-9..9", where="a!=0")

node("c_par", "Garis sejajar dan tegak lurus", "Parallel and perpendicular lines", "c_line_eq a_fr_div", 3.5)
lesson("Garis sejajar punya arah yang sama. Jika arah $(a,b)$ diputar seperempat putaran, hasilnya $(-b,a)$.",
       r"m_{\parallel}=m,\qquad m_{\perp}=-\frac1m\ (m\ne0)",
       trap="Garis yang tegak lurus garis mendatar adalah garis tegak.")
q(r"Berapa kemiringan garis yang tegak lurus dengan $y = \dfrac{#a#}{#b#}x + #c#$?", "Rational(-b,a)",
   {"Rational(b,a)": ("", "Pecahannya sudah dibalik. Setelah diputar, apakah garis masih naik ke kanan?"),
    "Rational(-a,b)": ("", "Tandanya sudah berubah. Apa yang terjadi pada langkah mendatar dan tegak setelah diputar?"),
    "Rational(a,b)": ("", "Gradien itu menghasilkan arah sejajar.")},
   steps=[S("Baca gradien awal", skill="c_line_eq", l="m =", a="Rational(a,b)", ask="Berapa koefisien $x$?", why="Konstanta hanya menggeser garis ke atas atau ke bawah."),
          S("Putar arah", r"m_{\perp}=-\frac{1}{#Rational(a,b)#}=#Rational(-b,a)#", l=r"m_{\perp} =", a="Rational(-b,a)", ask=r"Apa gradien setelah arah diputar $90^\circ$?", why="Langkah $(#b#,#a#)$ berubah menjadi $(-#a#,#b#)$.")],
   a="1..5", b="2..7", c="1..5", where="gcd(a,b)==1 and a!=b")

node("c_intercept", "Titik potong dengan sumbu", "Intercepts", "c_line_eq b_q_fac", 3.6)
lesson("Di sumbu mendatar, tinggi nol. Di sumbu tegak, posisi mendatar nol.",
       r"(x,0)\ \text{atau}\ (0,y)",
       trap="Koordinat yang dibuat nol adalah koordinat yang lain.")
q(r"Di $x$ berapa garis $y = #a#x - #b#$ memotong sumbu-$x$?", "Rational(b,a)",
   {"-b": ("", "Itu tinggi saat $x=0$. Yang dicari posisi saat $y=0$."),
    "Rational(-b,a)": ("b_eq1", "Coba masukkan nilai ini ke persamaan. Apakah $y$ menjadi nol?")},
   steps=[S("Tetapkan tinggi nol", "0=#a#x-#b#", ask="Berapa nilai $y$ pada sumbu-$x$?", why="Semua titik pada sumbu mendatar berbentuk $(x,0)$."),
          S("Cari x", r"#a#x=#b#\ \Rightarrow\ x=#Rational(b,a)#", skill="b_eq2", l="x =", a="Rational(b,a)", ask="Berapa $x$ yang memenuhi persamaan itu?", why="Tambahkan $#b#$ pada kedua ruas, lalu bagi dengan $#a#$.")],
   labels=["$x =$"], a="2..5", b="3..9", where="a!=b")
q(r"Berapa nilai $y$ di titik potong $y = #expand((x-a)*(x+b))#$ dengan sumbu-$y$?", "-a*b",
   {"a*b": ("", "Lihat tanda suku yang tersisa saat $x=0$."),
    "a": ("", "Di $x=#a#$ grafik memotong sumbu-$x$. Sumbu mana yang ditanyakan?")},
   steps=[S("Tetapkan x nol", "x=0", ask="Apa ciri semua titik pada sumbu-$y$?", why="Jarak mendatarnya dari sumbu-$y$ nol."),
          S("Baca suku tetap", "y=#-a*b#", skill="b_eval", l="y =", a="-a*b", ask="Suku mana yang tersisa?", why="Setiap suku yang mengandung faktor $x$ bernilai nol.")],
   a="2..5", b="1..6", where="a!=b")

node("c_dist", "Jarak dua titik", "Distance formula", "c_coord d_pyth b_rad_simp a_neg_sub", 3.4)
lesson("Hubungkan kedua titik dengan satu ruas mendatar dan satu ruas tegak. Jarak langsung adalah sisi miring segitiga yang terbentuk.",
       r"d=\sqrt{(\Delta x)^2+(\Delta y)^2}",
       trap="Jumlah panjang kedua ruas adalah panjang lintasan memutar.")
q(r"Berapa jarak antara $(#a#, #b#)$ dan $(#a+c#, #b-d#)$?", "sqrt(c*c+d*d)",
   {"c+d": ("b_rad_sum", "Itu jarak jika harus berjalan mendatar lalu tegak. Berapa panjang ruas langsung?"),
    "c*c+d*d": ("", "Itu kuadrat jaraknya. Berapa jaraknya?")},
   work=work(vals={"d^2": "c*c+d*d", "d": "sqrt(c*c+d*d)"}),
   steps=[S("Cari selisih", r"\Delta x=#a+c#-(#a#)=#c#,\quad\Delta y=#b-d#-(#b#)=-#d#", skill="a_neg_sub", ask="Berapa perubahan tiap koordinat?", why="Kedua selisih memberi arah dan panjang langkah sepanjang sumbu."),
          S("Gunakan Pythagoras", "d^2=#c#^2+(-#d#)^2=#c*c+d*d#", skill="d_pyth", l="d^2 =", a="c*c+d*d", ask="Berapa kuadrat sisi miring?", why="Kedua sumbu tegak lurus, sehingga kedua langkah membentuk sudut siku-siku."),
          S("Ambil akar", skill="a_sqrt", l="d =", a="sqrt(c*c+d*d)", ask="Akar mana yang menyatakan jarak?", why="Panjang ruas selalu tak negatif.")],
   a=[-3, -1, 2], b=[-2, 1, 4], c=[3, 6, 5, 1, 2], d=[4, 8, 12, 3])

node("c_mid", "Titik tengah", "Midpoint", "c_coord a_neg_add a_fr_mean", 2.6)
lesson("Separuh jalan dari satu titik ke titik lain berarti separuh perubahan pada setiap koordinat. Ini sama dengan mengambil rata-rata masing-masing koordinat.",
       r"M=\left(\frac{x_1+x_2}{2},\frac{y_1+y_2}{2}\right)",
       trap="Setengah selisih memberi perpindahan dari titik awal.")
q(r"Berapa titik tengah $(#a#, #b#)$ dan $(#c#, #d#)$?", ["Rational(a+c,2)", "Rational(b+d,2)"],
   {"Rational(c-a,2)": ("", "Itu setengah perubahan $x$. Mulai dari koordinat $x$ yang mana?")},
   steps=[S("Rata-ratakan x", r"x=\frac{#a#+#c#}{2}=#Rational(a+c,2)#", l="x =", a="Rational(a+c,2)", ask="Berapa posisi mendatar di tengah?", why="Menambah setengah selisih ke posisi awal memberi rata-rata kedua posisi."),
          S("Rata-ratakan y", r"y=\frac{#b#+#d#}{2}=#Rational(b+d,2)#", l="y =", a="Rational(b+d,2)", ask="Berapa posisi tegak di tengah?", why="Kedua ujung harus sama jauhnya dari titik tengah dalam arah tegak juga.")],
   labels=["$x =$", "$y =$"], a=[-4, -1, 2], b=[-5, 1, 3], c=[3, 6, 8], d=[2, 7])

node("c_circle", "Persamaan lingkaran", "Equation of a circle", "c_dist b_sq", 3.8)
lesson("Semua titik lingkaran berjarak $r$ dari pusat $(a,b)$. Kuadrat jarak memberi persamaan lingkaran.",
       "(x-a)^2+(y-b)^2=r^2",
       trap="Pusat membuat kedua isi kurung nol. Ruas kanan menyatakan kuadrat jari-jari.")
mc(r"Pusat dan jari-jari lingkaran $(x - #a#)^2 + (y + #b#)^2 = #r*r#$ adalah", "$(#a#, -#b#)$, $r = #r#$",
   [("$(-#a#, #b#)$, $r = #r#$", "", "Masukkan pusat pilihanmu. Apakah kedua isi kurung nol?"),
    ("$(#a#, -#b#)$, $r = #r*r#$", "", "Pusat sudah cocok. Bilangan di kanan adalah $r^2$."),
    ("$(-#a#, #b#)$, $r = #r*r#$", "", "Cari nilai yang menolkan kedua kurung, lalu periksa apakah $r$ masih dikuadratkan.")],
   steps=[S("Temukan pusat", r"x-#a#=y+#b#=0\Rightarrow (#a#,-#b#)", ask="Di titik mana kedua selisih koordinat nol?", why="Selisih di dalam kurung diukur dari pusat."),
          S("Ambil akar", r"r=\sqrt{#r*r#}=#r#", skill="a_sqrt", ask="Berapa jari-jarinya?", why="Ruas kanan adalah kuadrat jarak ke pusat.")],
   a="1..5", b="1..5", r="2..6")
q(r"Separuh atas lingkaran $x^2 + y^2 = #r*r#$ adalah grafik fungsi apa?", "sqrt(r*r-x*x)",
   {"r-x": ("b_rad_sum", "Coba kuadratkan $#r#-x$. Apakah hasilnya $#r*r#-x^2$?")},
   steps=[S("Pisahkan kuadrat", "y^2=#r*r#-x^2", skill="b_formula", l="y^2 =", a="r*r-x*x", ask="Berapa $y^2$ dalam $x$?", why="Kurangi kedua ruas dengan $x^2$."),
          S("Pilih cabang atas", l="y =", a="sqrt(r*r-x*x)", ask="Tanda akar mana yang sesuai?", why=r"Titik di separuh atas memenuhi $y\ge0$ dan $-#r#\le x\le #r#$.")],
   labels=["$y =$"], r="2..10")

node("c_circle_csq", "Lingkaran dengan melengkapkan kuadrat", "Circles by completing the square", "c_circle b_q_csq", 4.3)
lesson("Lengkapi kuadrat untuk $x$ dan $y$ secara terpisah. Setelah itu, ruas kiri menunjukkan kuadrat jarak dari pusat.",
       "x^2+2ax+a^2=(x+a)^2",
       trap="Setiap tambahan di kiri harus ditambahkan juga di kanan.")
q(r"Berapa jari-jari lingkaran $x^2 + y^2 - #2*a#x + #2*b#y + #a*a+b*b-r*r# = 0$?", "r",
   {"r*r": ("", "Itu kuadrat jari-jari. Panjang berapa yang kuadratnya sebesar itu?")},
   work=work(vals={"r^2": "r*r", "r": "r"}),
   steps=[S("Lengkapi kedua kuadrat", "(x-#a#)^2+(y+#b#)^2=#a#^2+#b#^2-#a*a+b*b-r*r#", skill="b_q_csq", ask="Berapa yang perlu ditambahkan untuk tiap variabel?", why="Kuadrat dari setengah koefisien linear melengkapi masing-masing kuadrat."),
          S("Hitung ruas kanan", skill="c_circle", l="r^2 =", a="r*r", ask="Berapa kuadrat jarak ke pusat?", why="Tambahan dari dua kuadrat dikurangi konstanta awal menghasilkan $r^2$."),
          S("Ambil akar", skill="a_sqrt", l="r =", a="r", ask="Berapa panjang jari-jarinya?", why="Jari-jari menyatakan jarak, jadi ambil akar positif.")],
   a="2..4", b="2..5", r="2..4", where="a*a+b*b-r*r>0")

# ---------- konsep fungsi ----------
node("c_fn", "Fungsi: masukan menghasilkan satu keluaran", "A function takes an input and gives one output", "b_eval c_coord", 2.8)
lesson("Huruf $f$ menamai suatu aturan. Untuk setiap masukan dalam daerah asalnya, aturan itu memberi tepat satu keluaran. Dua masukan berbeda boleh memberi keluaran yang sama.",
       r"f(a)=b\quad\Longleftrightarrow\quad a\xrightarrow{f} b",
       trap="Pada $f(3)$, angka $3$ adalah masukan. Tidak ada faktor $f$ yang bisa dicoret.")
mc(r"$#s:f#(#a#) = #b#$ artinya", "jika masukannya $#a#$, keluarannya $#b#$",
   [("$#s:f#$ dikali $#a#$ sama dengan $#b#$", "", "Huruf $#s:f#$ menamai fungsi. Angka di dalam kurung adalah masukannya."),
    ("jika masukannya $#b#$, keluarannya $#a#$", "", "Baca dari dalam kurung ke ruas kanan. Mana yang diberikan lebih dulu?"),
    ("$#s:f# = #b# : #a#$", "", "Pembagian ini mengandaikan perkalian. Coba baca $#s:f#$ sebagai nama aturan.")],
   msg="Aturan $#s:f#$ menerima $#a#$ di dalam kurung dan menghasilkan $#b#$ di ruas kanan.",
   a="2..6", b="7..12", f=["f", "g"])
mc(r"Tabel mana yang BUKAN fungsi dari $x$?", r"$x: #a#, #a#, #a+1#$; $y: 1, 2, 3$",
   [(r"$x: #a#, #a+1#, #a+2#$; $y: 1, 1, 1$", "", "Keluaran boleh berulang. Adakah satu masukan dengan dua keluaran?"),
    (r"$x: #a#, #a+1#, #a+2#$; $y: 3, 2, 1$", "", "Keluaran boleh menurun saat masukan bertambah."),
    (r"$x: #a#, #a+1#, #a+3#$; $y: 0, 5, 0$", "", "Dua masukan boleh menghasilkan nol. Periksa apakah ada masukan yang berulang.")],
   steps=[S("Bandingkan masukan", "x_1=x_2=#a#", ask="Di tabel mana masukan yang sama muncul dua kali?", why="Kita perlu memeriksa konsistensi keluaran pada masukan yang sama."),
          S("Periksa keluaran", r"#a#\mapsto1,\qquad #a#\mapsto2", ask="Apa hasil untuk masing-masing kemunculan itu?", why="Aturan ini memberi dua jawaban berbeda untuk satu masukan, sehingga gagal menjadi fungsi.")],
   a="1..25")

node("c_vert", "Uji garis tegak", "Vertical line test", "c_fn", 3.0)
lesson("Satu garis tegak mewakili satu masukan. Geser garis itu sepanjang grafik dan hitung titik potongnya.",
       r"x=a\ \Rightarrow\ \text{paling banyak satu }y",
       trap="Garis mendatar menguji apakah keluaran bisa berulang.",
       viz=dict(fns=["sqrt(4-x**2)", "-sqrt(4-x**2)"], vlines=["a"], sliders=[("a", -3, 3, .25, 1)]))
mc(r"Grafik mana yang BUKAN grafik fungsi $y = f(x)$?", lambda p: plot([(lambda x, s=s: s * math.sqrt(max(0, i(p, "r") ** 2 - (x - i(p, "k")) ** 2)), i(p, "k") - i(p, "r"), i(p, "k") + i(p, "r")) for s in (1, -1)] if p["r"] < 4 else [lambda x: math.sqrt(x - i(p, "k") + 1), lambda x: -math.sqrt(x - i(p, "k") + 1)], w=150).replace("c2", "c1"),
   [(lambda p: plot([lambda x: x * x - 3], w=150), "", "Parabola ini bisa memberi tinggi yang sama untuk dua masukan. Coba tarik garis tegak."),
    (lambda p: plot([lambda x: -x / 2 + i(p, "k")], w=150), "", "Garis miring ini punya satu tinggi untuk setiap $x$."),
    (lambda p: plot([lambda x: abs(x) - 2], w=150), "", "Kedua cabang bertemu di satu titik. Apakah ada dua tinggi pada $x$ yang sama?")],
   steps=[S("Tarik garis tegak", "x=#k#", skill="c_fn", ask="Apa yang terjadi jika garis melalui $x=#k#$?", why="Posisi mendatar tetap berarti masukan yang sama."),
          S("Hitung perpotongan", "y_1<0<y_2", ask="Ada berapa tinggi pada garis itu di grafik yang dipilih?", why="Pada grafik dengan dua cabang atas dan bawah, satu masukan ini saja sudah menghasilkan dua keluaran.")],
   r=[2, 3, 4], k=[-1, 0, 1])

node("c_fn_eval", "Menghitung nilai fungsi", "Evaluating a function", "c_fn b_eval_neg b_coef_pow", 3.0)
lesson("Setiap $x$ dalam rumus mewakili masukan yang sama. Tulis masukan negatif dalam kurung agar tanda ikut dipangkatkan.",
       r"f(x)=x^2-x\ \Rightarrow\ f(-2)=(-2)^2-(-2)",
       trap="Koefisien di depan $x^2$ tidak ikut dikuadratkan.")
q(r"Jika $f(x) = #a#x^2 - #b#x$, berapa $f(-#c#)$?", "a*c**2+b*c",
   {"a*c**2-b*c": ("b_eval_neg", r"Periksa suku kedua. Apa tanda hasil $-#b#\cdot(-#c#)$?"),
    "-a*c**2+b*c": ("b_eval_neg", "Tanda negatif di dalam $(-#c#)^2$ ikut dikuadratkan."),
    "(a*c)**2+b*c": ("b_coef_pow", "Cermati pangkat dua. Apakah $#a#$ juga berada di dalam kurung?")},
   work=work(vals={"f(-#c#)": "a*c**2+b*c"}),
   steps=[S("Ganti setiap x", "f(-#c#)=#a#(-#c#)^2-#b#(-#c#)", l="f(-#c#) =", a="a*c**2+b*c", ask="Di mana masukan negatif harus ditulis?", why="Kedua kemunculan $x$ merujuk ke masukan yang sama."),
          S("Tentukan tanda", r"f(-#c#)=#a#\cdot #c*c#+#b*c#", skill="b_eval_neg", l="f(-#c#) =", a="a*c**2+b*c", ask="Apa tanda kedua suku setelah dihitung?", why="Kuadrat bilangan negatif positif, begitu pula hasil kali dua bilangan negatif."),
          S("Jumlahkan", "f(-#c#)=#a*c*c#+#b*c#=#a*c*c+b*c#", skill="a_order", l="f(-#c#) =", a="a*c**2+b*c", ask="Berapa jumlah keduanya?", why="Kerjakan perkalian sebelum penjumlahan.")],
   a="2..3", b="2..6", c="1..3", where="a*c!=b")

node("c_fn_expr", "Memasukkan ekspresi ke dalam fungsi", "Substituting an expression into a function", "c_fn_eval b_exp_dist b_dist", 3.4)
lesson("Masukan bisa berupa satu ekspresi utuh. Tulis aturan dengan huruf lain, misalnya $u$, lalu ganti setiap $u$ dengan ekspresi itu.",
       r"f(u)=u^2+1\Rightarrow f(2x)=(2x)^2+1",
       trap="Pada $f(2x)$, yang dikali dua adalah masukan. Pada $2f(x)$, yang dikali dua adalah keluaran.")
q(r"Jika $f(x) = x^2 + #a#$, berapa $f(#b#x)$?", "b**2*x**2+a",
   {"b*x**2+a": ("b_coef_pow", "Tuliskan $(#b#x)(#b#x)$. Berapa kali faktor $#b#$ muncul?"),
    "b*x**2+a*b": ("c_fn_notmul", "Itu $#b#f(x)$. Coba $x=0$ dan perhatikan suku tetap.")},
   steps=[S("Masukkan ekspresi", "f(#b#x)=(#b#x)^2+#a#", l="f(#b#x) =", a="b**2*x**2+a", ask="Bagian mana yang menggantikan $x$?", why="Aturan menguadratkan seluruh masukannya, lalu menambah $#a#$."),
          S("Kuadratkan hasil kali", "f(#b#x)=#b#^2x^2+#a#=#b*b#x^2+#a#", skill="b_exp_dist", l="f(#b#x) =", a="b**2*x**2+a", ask="Faktor apa saja yang muncul dua kali?", why="Mengalikan dua salinan $#b#x$ menghasilkan dua faktor $#b#$ dan dua faktor $x$.")],
   a="1..7", b="2..5")
q(r"Jika $f(x) = #a#x - #b#$, berapa $f(x^2)$?", "a*x**2-b",
   {"(a*x-b)**2": ("", "Itu kuadrat keluaran $f(x)$. Apakah pangkat dua berada di dalam atau di luar kurung fungsi?")},
   steps=[S("Kenali aturan", "f(u)=#a#u-#b#", skill="c_fn", ask="Operasi apa yang dilakukan pada masukan $u$?", why="Nama variabel boleh berubah tanpa mengubah aturan."),
          S("Ganti masukan", "f(x^2)=#a#(x^2)-#b#", l="f(x^2) =", a="a*x**2-b", ask="Apa hasilnya jika $u=x^2$?", why="Hanya tempat masukan yang diganti. Suku $-#b#$ tidak berubah.")],
   a="2..6", b="1..7")

node("c_fn_xh", "Menghitung f(x + h)", "Evaluating f(x + h)", "c_fn_expr b_sq", 3.6)
lesson("Dari posisi $x$, bergeser sejauh $h$ membawa kita ke masukan baru $x+h$. Hitung ulang fungsi di posisi itu. Gunakan kurung di setiap tempat masukan muncul.",
       r"f(u)=u^2\Rightarrow f(x+h)=(x+h)^2",
       trap="Menulis $f(x)+h$ menambah keluaran lama tanpa menghitung ulang fungsi.")
q(r"Jika $f(x) = x^2 - #a#x$, berapa $f(x + h)$?", "(x+h)**2-a*(x+h)",
   {"x**2-a*x+h": ("c_fn_notmul", "Itu $f(x)+h$. Coba $x=0$ dan $h=1$ di kedua bentuk."),
    "x**2+h**2-a*x-a*h": ("b_sq", "Kalikan $(x+h)(x+h)$. Di mana kedua suku silang?"),
    "(x+h)**2-a*x+h": ("b_dist_neg", "Pada suku kedua, masukannya juga $x+h$. Berapa hasil $-#a#(x+h)$?")},
   work=work(vals={"f(x+h)": "(x+h)**2-a*(x+h)"}),
   steps=[S("Tandai kedua tempat", "f(u)=u^2-#a#u", skill="c_fn_expr", ask="Berapa kali masukan dipakai?", why="Satu masukan dipakai untuk suku kuadrat dan suku linear."),
          S("Ganti keduanya", "f(x+h)=(x+h)^2-#a#(x+h)", l="f(x+h) =", a="(x+h)**2-a*(x+h)", ask="Apa yang menggantikan kedua $u$?", why="Kurung menjaga agar pangkat dan koefisien berlaku pada seluruh masukan. Bentuk ini sudah cukup."),
          S("Uraikan bila perlu", "f(x+h)=x^2+2xh+h^2-#a#x-#a#h", skill="b_sq", l="f(x+h) =", a="(x+h)**2-a*(x+h)", ask="Jika diuraikan, dari mana suku campurannya?", why="Dua hasil kali silang $xh$ dan $hx$ bergabung menjadi $2xh$.")],
   form="any", a="2..25")
q(r"Jika $f(x) = \dfrac{#p#}{x}$, berapa $f(x + h)$?", "p/(x+h)",
   {"p/x+h": ("", "Pada bentuk itu $h$ ditambahkan setelah pembagian. Di mana letak masukan pada rumus awal?"),
    "p/x+p/h": ("c_fn_notmul", "Coba $x=h=1$. Bandingkan satu pecahan berpenyebut dua dengan jumlah dua pecahan.")},
   steps=[S("Cari tempat masukan", r"f(u)=\frac{#p#}{u}", skill="c_fn_expr", ask="Apakah masukan ada di pembilang atau penyebut?", why="Pembilang selalu $#p#$ berapa pun masukannya."),
          S("Ganti penyebut", l="f(x+h) =", a="p/(x+h)", ask="Apa penyebut untuk masukan baru?", why=r"Seluruh $x+h$ menjadi pembagi, sehingga $x+h\ne0$.")],
   p="1..12")

node("c_fn_notmul", "f(…) bukan perkalian", "f(…) is not multiplication", "c_fn_eval", 3.1)
lesson("Pada $f(2x)$, hitung $2x$ dulu, lalu gunakan aturan $f$. Pada $2f(x)$, gunakan aturan dulu, lalu kalikan hasilnya dengan dua.",
       r"f(x)=x^2:\quad f(2x)=4x^2,\quad 2f(x)=2x^2",
       trap="Nama fungsi tidak bisa dibagikan ke tiap suku seperti faktor di depan kurung.")
mc(r"Untuk fungsi $f$ sembarang, mana yang selalu benar?", "$#n#f(x) + f(x) = #n+1#f(x)$",
   [("$f(#n#x) = #n#f(x)$", "", "Coba $f(x)=x^2$ dan $x=1$. Bandingkan $#n#^2$ dengan $#n#$."),
    ("$f(x + #n#) = f(x) + f(#n#)$", "", "Coba aturan kuadrat. Adakah suku silang di ruas kanan?"),
    ("$f(x + #n#) = f(x) + #n#$", "", "Ambil $f(x)=0$ untuk semua $x$. Berapa masing-masing ruas?")],
   msg="Jika $u=f(x)$, menjumlahkan $#n#u+u$ memberi $#n+1#u$ untuk nilai $u$ apa pun.",
   n="2..12")
q(r"Jika $f(x) = x^2$, berapa $f(#a# + #b#) - f(#a#)$?", "(a+b)**2-a**2",
   {"b**2": ("", "Itu $f(#b#)$. Bandingkan dengan selisih dua kuadrat di soal."),
    "b": ("", "Itu perubahan masukan. Bagaimana dengan perubahan hasil kuadratnya?")},
   steps=[S("Hitung nilai baru", "f(#a#+#b#)=#a+b#^2=#(a+b)**2#", skill="c_fn_eval", l="f(#a+b#) =", a="(a+b)**2", ask="Apa yang dikuadratkan pada suku pertama?", why="Penjumlahan di dalam kurung menentukan masukan sebelum fungsi bekerja."),
          S("Kurangi nilai awal", "#(a+b)**2#-#a*a#=#(a+b)**2-a*a#", a="(a+b)**2-a**2", ask="Berapa selisih kedua keluaran?", why="Nilai yang dikurangkan adalah $f(#a#)=#a*a#$.")],
   a="1..6", b="1..5")

node("c_dq", "Hasil bagi selisih", "Difference quotient", "c_fn_xh b_fac_gcf b_rat_complex b_poly_add", 4.5)
lesson("Dari $x$ ke $x+h$, perubahan masukannya $h$. Gradien garis yang menghubungkan keduanya membandingkan perubahan keluaran dengan perubahan masukan. Geser $h$ untuk mendekatkan kedua titik.",
       r"\frac{f(x+h)-f(x)}{h},\qquad h\ne0",
       trap="Kurangi seluruh $f(x)$. Sederhanakan dengan membagi faktor yang dimiliki semua suku pembilang.",
       viz=dict(x=(-2, 4), y=(-2, 10), fns=["x**2"], secant=dict(fn=0, a="1", h="h"), sliders=[("h", .1, 2, .1, 1.5)]))
q(r"Sederhanakan $\dfrac{f(x + h) - f(x)}{h}$ untuk $f(x) = x^2 + #a#x$.", "2*x+h+a",
   {"h+a": ("c_fn_xh", "Suku linear sudah diperhitungkan. Apa suku silang dari $(x+h)^2$?"),
    "h": ("c_fn_xh", "Uraikan $(x+h)^2$ dan $#a#(x+h)$. Suku mana saja yang memuat $h$?"),
    "1": ("c_fn_notmul", "Nilai $1$ mengandaikan $f(x+h)=f(x)+h$. Coba $x=0$ dan $h=1$.")},
   work=work(vals={"f(x+h)": "expand((x+h)**2+a*(x+h))", r"\Delta f": "h*(2*x+h+a)", r"\frac{\Delta f}{h}": "2*x+h+a"}),
   steps=[S("Hitung nilai baru", "f(x+h)=(x+h)^2+#a#(x+h)", skill="c_fn_xh", l="f(x+h) =", a="(x+h)**2+a*(x+h)", ask="Bagaimana menulis fungsi di posisi baru?", why="Kedua $x$ menerima tambahan $h$ sebelum fungsi dihitung."),
          S("Uraikan kuadrat", "f(x+h)=x^2+2xh+h^2+#a#x+#a#h", skill="b_sq", l="f(x+h) =", a="expand((x+h)**2+a*(x+h))", ask="Suku apa saja yang muncul dari dua kurung?", why="Dua suku silang memberi $2xh$. Faktor $#a#$ mengalikan $x$ dan $h$."),
          S("Kurangi nilai awal", r"\Delta f=2xh+h^2+#a#h", skill="b_poly_add", l=r"\Delta f =", a="2*x*h+h*h+a*h", ask="Suku mana yang tersisa setelah dikurangi $f(x)$?", why="Suku $x^2$ dan $#a#x$ ada pada kedua nilai sehingga habis dikurangkan."),
          S("Faktorkan pembilang", r"\Delta f=h(2x+h+#a#)", skill="b_fac_gcf", l=r"\Delta f =", a="h*(2*x+h+a)", ask="Faktor apa yang dimiliki ketiga suku?", why="Setiap suku memuat setidaknya satu faktor $h$."),
          S("Bagi dengan h", r"\frac{\Delta f}{h}=\frac{h(2x+h+#a#)}{h}=2x+h+#a#", skill="b_rat_cancel", l=r"\frac{\Delta f}{h} =", a="2*x+h+a", ask="Faktor mana yang bisa dicoret?", why=r"Karena $h\ne0$, hasil bagi $h/h$ adalah satu.")],
   a="2..25")
q(r"Sederhanakan $\dfrac{f(x + h) - f(x)}{h}$ untuk $f(x) = #a#x - #b#$.", "a",
   {"1": ("c_fn_notmul", "Perubahan masukan memang $h$. Berapa kali lipatnya perubahan keluaran?")},
   work=work(vals={"f(x+h)": "a*(x+h)-b", r"\Delta f": "a*h", r"\frac{\Delta f}{h}": "a"}),
   steps=[S("Ganti masukan", "f(x+h)=#a#x+#a#h-#b#", skill="c_fn_xh", l="f(x+h) =", a="a*(x+h)-b", ask="Bagaimana bentuk nilai yang baru?", why="Faktor $#a#$ mengalikan seluruh $x+h$."),
          S("Kurangi nilai awal", r"\Delta f=#a#x+#a#h-#b#-(#a#x-#b#)=#a#h", skill="b_dist_neg", l=r"\Delta f =", a="a*h", ask="Apa yang tersisa jika nilai awal dikurangkan?", why="Tanda minus di depan kurung mengubah $-#b#$ menjadi $+#b#$."),
          S("Bagi perubahan", r"\frac{\Delta f}{h}=\frac{#a#h}{h}=#a#", l=r"\frac{\Delta f}{h} =", a="a", ask="Berapa perubahan keluaran per satuan masukan?", why="Faktor $h$ dapat dicoret karena tak nol. Gradien garis lurus ini sama di setiap selang.")],
   a="2..7", b="2..7")

q(r"Untuk $f(x)=\dfrac{#p#}{x}$, sederhanakan $\dfrac{f(x+h)-f(x)}{h}$.",
   "-p/(x*(x+h))",
   {"p/(x*(x+h))": ("b_dist_neg", r"Periksa urutan pengurangan. Berapa $x-(x+h)$?"),
    "p/h**2": ("c_fn_xh", r"Coba $x=h=1$. Apakah $f(2)-f(1)$ sama dengan $f(1)$?")},
   work=work(vals={"f(x+h)": "p/(x+h)", r"\Delta f": "-p*h/(x*(x+h))", r"\Delta f/h": "-p/(x*(x+h))"}),
   steps=[S("Ganti penyebut", skill="c_fn_xh", l="f(x+h) =", a="p/(x+h)", ask="Bagian mana yang menerima masukan baru?", why=r"Penyebut memuat seluruh masukan. Di sini $x$, $x+h$, dan $h$ harus tak nol."),
          S("Samakan penyebut", r"\Delta f=\frac{#p#x-#p#(x+h)}{x(x+h)}", "b_rat_add", l=r"\Delta f =", a="-p*h/(x*(x+h))", ask="Bagaimana mengurangkan kedua pecahan?", why=r"Kalikan pecahan pertama dengan $x/x$ dan yang kedua dengan $(x+h)/(x+h)$."),
          S("Uraikan pembilang", r"\Delta f=\frac{#p#x-#p#x-#p#h}{x(x+h)}=\frac{-#p#h}{x(x+h)}", "b_dist_neg", l=r"\Delta f =", a="-p*h/(x*(x+h))", ask="Apa yang tersisa di pembilang?", why=r"Tanda minus berlaku pada kedua suku di dalam kurung."),
          S("Bagi dengan h", r"\frac{\Delta f}{h}=\frac{-#p#h}{x(x+h)}\cdot\frac1h=\frac{-#p#}{x(x+h)}", "b_rat_complex", l=r"\Delta f/h =", a="-p/(x*(x+h))", ask=r"Bagaimana membagi pecahan dengan $h$?", why=r"Membagi dengan $h$ sama dengan mengalikan dengan $1/h$. Faktor $h$ bisa dicoret karena tak nol.")],
   p="2..13")

node("c_avg", "Laju perubahan rata-rata", "Average rate of change", "c_fn_eval c_slope_mean", 3.5)
lesson("Laju rata-rata adalah gradien garis melalui dua titik ujung grafik. Bagi perubahan keluaran dengan panjang selang dari $a$ ke $b$.",
       r"\frac{f(b)-f(a)}{b-a},\qquad b>a",
       trap="Membagi dengan $b$ saja cocok jika selang dimulai dari nol.")
q(r"Berapa laju perubahan rata-rata $f(x) = x^2 + #a#$ dari $x = #b#$ ke $x = #c#$?", "b+c",
   {"c**2-b**2": ("", "Itu perubahan keluaran. Berapa panjang selangnya?"),
    "2*c": ("", "Itu laju sesaat di ujung kanan. Gunakan kedua ujung untuk laju rata-rata.")},
   work=work(vals={"f(#b#)": "b*b+a", "f(#c#)": "c*c+a", r"\frac{\Delta f}{\Delta x}": "b+c"}),
   steps=[S("Hitung nilai awal", "f(#b#)=#b#^2+#a#=#b*b+a#", skill="c_fn_eval", l="f(#b#) =", a="b*b+a", ask="Berapa nilai di ujung kiri?", why="Nilai awal diperlukan untuk mengukur perubahan."),
          S("Hitung nilai akhir", "f(#c#)=#c#^2+#a#=#c*c+a#", skill="c_fn_eval", l="f(#c#) =", a="c*c+a", ask="Berapa nilai di ujung kanan?", why="Gunakan aturan yang sama pada masukan kedua."),
          S("Bandingkan selisih", r"\frac{#c*c+a#-#b*b+a#}{#c#-#b#}=\frac{#c*c-b*b#}{#c-b#}=#b+c#", skill="c_slope", l=r"\frac{\Delta f}{\Delta x} =", a="b+c", ask="Berapa perubahan keluaran per satuan masukan?", why="Konstanta $#a#$ hilang saat kedua nilai dikurangkan.")],
   a="1..5", b="1..3", c="4..7", where="c-b>1")
q(r"Posisi mobil $s(t) = #a#t^2$ meter. Berapa kecepatan rata-rata (m/detik) dari $t = 1$ sampai $t = #c#$?", "a*(c+1)",
   {"a*c**2-a": ("", "Itu perpindahan dalam meter. Berapa detik yang berlalu?"),
    "a*c": ("", "Itu rata-rata sejak $t=0$. Kapan pengamatan dimulai?"),
    "a*c**2": ("", "Itu posisi akhir. Di mana mobil saat pengamatan dimulai?")},
   work=work(vals={r"\Delta s": "a*(c*c-1)", r"\Delta t": "c-1", r"v_{\text{rata-rata}}": "a*(c+1)"}),
   steps=[S("Hitung perpindahan", r"\Delta s=#a#\cdot #c#^2-#a#\cdot1^2=#a*(c*c-1)#", skill="c_fn_eval", l=r"\Delta s =", a="a*(c*c-1)", ask="Berapa selisih posisi akhir dan awal?", why="Mobil sudah berada di posisi $#a#$ meter pada detik pertama."),
          S("Hitung durasi", r"\Delta t=#c#-1=#c-1#", skill="a_sub", l=r"\Delta t =", a="c-1", ask="Berapa detik yang berlalu?", why="Waktu pengamatan dihitung dari detik pertama."),
          S("Bagi dengan durasi", r"v_{\text{rata-rata}}=\frac{#a*(c*c-1)#}{#c-1#}=#a*(c+1)#", l=r"v_{\text{rata-rata}} =", a="a*(c+1)", ask="Berapa meter perpindahan rata-rata tiap detik?", why="Membagi meter dengan detik memberi satuan kecepatan.")],
   a="2..6", c="3..6")

# ---------- daerah asal ----------
node("c_dom_fr", "Daerah asal fungsi pecahan", "Domain of a rational function", "c_fn_eval b_rat_undef b_fac_ds", 3.6)
lesson("Suatu masukan boleh dipakai jika pembagian menghasilkan nilai real. Cari semua pembuat nol penyebut pada rumus awal.",
       r"\frac{p(x)}{q(x)}:\quad q(x)\ne0",
       trap="Pembilang boleh nol selama penyebutnya tidak nol.")
mc(r"Daerah asal $f(x) = \dfrac{x}{x^2 - #a*a#}$ adalah semua bilangan real kecuali", r"$x = #a#$ dan $x = -#a#$",
   [("$x = #a#$", "", "Coba kuadratkan $-#a#$."),
    ("$x = 0$", "", "Di $x=0$, berapa penyebutnya?"),
    ("$x = 0$, $x = #a#$, dan $x = -#a#$", "", "Kedua akar penyebut sudah benar. Apakah pembilang nol menghalangi pembagian?")],
   steps=[S("Periksa penyebut", r"x^2-#a*a#\ne0", skill="b_rat_undef", ask="Bagian mana yang tidak boleh nol?", why="Pembagian dengan nol tidak terdefinisi."),
          S("Faktorkan", r"(x-#a#)(x+#a#)\ne0", skill="b_fac_ds", ask="Nilai mana yang menolkan salah satu faktor?", why="Hasil kali nol tepat ketika setidaknya satu faktor nol. Keluarkan $#a#$ dan $-#a#$.")],
   a="2..12")

node("c_dom_rt", "Daerah asal fungsi akar", "Domain of a root function", "c_fn_eval b_ineq_flip a_sqrt", 3.6)
lesson("Kuadrat bilangan real selalu tak negatif. Jadi, isi akar kuadrat harus nol atau positif.",
       r"\sqrt{u}\ \text{real}\iff u\ge0",
       trap="Uji batasnya. Akar dari nol terdefinisi.")
mc(r"Daerah asal $f(x) = \sqrt{#a# - x}$ adalah", r"$x \leq #a#$",
   [(r"$x \geq #a#$", "", "Coba $x=#a+1#$. Berapa isi akarnya?"),
    (r"$x \geq 0$", "", "Yang harus tak negatif adalah $#a#-x$."),
    (r"$x < #a#$", "", "Bagaimana dengan $x=#a#$? Apakah akar nol terdefinisi?")],
   steps=[S("Tentukan syarat", r"#a#-x\ge0", skill="a_sqrt", ask="Ekspresi mana yang harus tak negatif?", why="Nilai di bawah tanda akar harus mungkin menjadi kuadrat bilangan real."),
          S("Tambahkan x", r"#a#\ge x\iff x\le #a#", skill="b_ineq", ask="Nilai $x$ mana yang memenuhi?", why="Menambah $x$ pada kedua ruas menjaga arah pertidaksamaan.")],
   a="1..25")

node("c_dom_mix", "Daerah asal gabungan", "Domains with several conditions", "c_dom_fr c_dom_rt b_ineq_q", 4.2)
lesson("Satu masukan harus memenuhi semua syarat sekaligus. Kalau akar menjadi penyebut, nilai akarnya juga harus tak nol.",
       r"\frac1{\sqrt{u}}\ \text{real dan terdefinisi}\iff u>0",
       trap="Periksa apakah akar ada di pembilang atau penyebut sebelum membuang titik batas.")
mc(r"Daerah asal $f(x) = \dfrac{1}{\sqrt{x - #a#}}$ adalah", "$x > #a#$",
   [(r"$x \geq #a#$", "", "Saat $x=#a#$, berapa penyebutnya?"),
    (r"$x \neq #a#$", "", "Coba $x=0$. Apakah akarnya real?"),
    ("$x > 0$", "", "Periksa $x=#a#$ yang positif. Apakah bisa dipakai?")],
   steps=[S("Periksa akar", r"x-#a#\ge0", skill="c_dom_rt", ask="Kapan akar ini real?", why="Isi akar tidak boleh negatif."),
          S("Periksa pembagi", r"x-#a#>0\iff x>#a#", skill="c_dom_fr", ask="Nilai mana yang harus dikeluarkan dari hasil tadi?", why="Di batas $x=#a#$ akar bernilai nol, sehingga tidak bisa menjadi pembagi.")],
   a="1..15")
mc(r"Daerah asal $f(x) = \dfrac{\sqrt{x}}{x - #a#}$ adalah", r"$x \geq 0$ dan $x \neq #a#$",
   [(r"$x \neq #a#$", "", "Bagaimana dengan $x=-1$ di dalam akar?"),
    (r"$x \geq #a#$", "", "Penyebut negatif boleh. Apa yang terjadi tepat di $x=#a#$?"),
    (r"$x > 0$ dan $x \neq #a#$", "", "Di $x=0$ akar ada di pembilang. Apakah penyebutnya juga nol?")],
   steps=[S("Periksa pembilang", r"x\ge0", skill="c_dom_rt", ask="Apa syarat agar akar real?", why="Akar di pembilang boleh bernilai nol."),
          S("Periksa penyebut", r"x-#a#\ne0\iff x\ne #a#", skill="c_dom_fr", ask="Masukan mana yang perlu dikeluarkan?", why="Semua $x$ tak negatif bisa dipakai kecuali $#a#$ karena pembagian dengan nol tidak terdefinisi.")],
   a="1..15")

# ---------- membaca grafik ----------
def _cub(p):
    a = int(p["a"])
    return lambda x: a * (x ** 3 - 12 * x) / 8


node("c_read", "Membaca nilai fungsi dari grafik", "Reading values from a graph", "c_fn c_coord", 3.0)
lesson("Untuk mencari $f(a)$, mulai dari $a$ di sumbu mendatar dan telusuri garis tegak. Untuk mencari semua $x$ dengan $f(x)=b$, telusuri garis mendatar setinggi $b$.",
       r"f(a)=b\iff(a,b)\ \text{ada pada grafik}",
       trap="Satu tinggi bisa dicapai pada beberapa masukan.",
       viz=dict(fns=["x**2-2"], hlines=["b"], sliders=[("b", -3, 4, 1, 2)]))
q(r"Dari grafik $y = f(x)$, berapa $f(#v#)$?", "a*(v-h)**2+k",
   {"v": ("", "Itu masukannya. Baca tinggi grafik pada posisi itu."),
    "-a*(v-h)**2-k": ("", "Apakah titiknya di atas atau di bawah sumbu mendatar?")},
   fig=lambda p: plot([lambda x: i(p, "a") * (x - i(p, "h")) ** 2 + i(p, "k")]),
   steps=[S("Cari titik", "( #v#, #a*(v-h)**2+k# )", skill="c_coord", ask="Di mana garis tegak $x=#v#$ bertemu grafik?", why="Koordinat pertama menentukan posisi mendatar."),
          S("Baca tinggi", l="f(#v#) =", a="a*(v-h)**2+k", ask="Koordinat mana yang memberi nilai fungsi?", why="Koordinat kedua adalah keluaran untuk masukan tersebut.")],
   a=[-1, 1], h=[-1, 0, 1], k=[-3, -2, 2, 3], v=[-2, -1, 0, 1, 2, 3], where="abs(a*(v-h)**2+k)<=4 and v!=h")
q(r"Berapa banyak penyelesaian $f(x) = #c#$ berdasarkan grafik ini?", "n",
   {"c": ("", "Itu tinggi garis bantu. Berapa kali garis itu bertemu grafik?")},
   fig=lambda p: plot([lambda x: i(p, "a") * (x ** 3 - 12 * x) / 8 + i(p, "b")]),
   steps=[S("Tentukan tinggi", "y=#c#", ask="Garis bantu apa yang memuat semua titik dengan keluaran $#c#$?", why="Keluaran yang sama berarti tinggi yang sama."),
          S("Hitung titik potong", l="N =", a="n", ask="Ada berapa perpotongan pada tinggi itu?", why="Tiap titik potong memberi satu nilai $x$ yang berbeda.")],
   a=[-1, 1], b=[-1, 0, 1], c=[-4, -3, -2, -1, 0, 1, 2, 3, 4], where="abs(c-b)!=2 and abs(c-b)<=3", let={"n": "Piecewise((3,abs(c-b)<2),(1,True))"})

node("c_read_sign", "Kapan grafik positif atau negatif", "Where a graph is positive or negative", "c_read b_set", 3.2)
lesson("Tanda keluaran ditentukan oleh posisi grafik terhadap sumbu mendatar. Mulai dengan menandai semua perpotongannya dengan sumbu itu.",
       r"f(x)>0\iff\text{grafik di atas sumbu-}x",
       trap="Masukan negatif bisa menghasilkan keluaran positif.")
mc(r"Pada selang mana $f(x) #s:s[1]# 0$?", "$#a# < x < #b#$",
   [("$x < #a#$ atau $x > #b#$", "", "Coba lihat grafik di $x=0$."),
    ("$x < 0$", "", "Tanda $x$ memberi posisi kiri atau kanan. Yang ditanya adalah tanda tinggi."),
    ("$x > #b#$", "", "Cek posisi grafik di kanan akar terakhir terhadap sumbu-$x$.")],
   fig=lambda p: plot([lambda x: .5 * p["s"][0] * (x - i(p, "a")) * (x - i(p, "b"))]),
   steps=[S("Tandai batas", r"x=#a#,\quad x=#b#", skill="c_intercept", ask="Di mana grafik mencapai tinggi nol?", why="Di kedua titik potong, syarat ketat tidak terpenuhi."),
          S("Periksa bagian tengah", r"f(x)#s:s[1]#0\iff #a#<x<#b#", ask="Di antara batas atau di luarnya grafik berada pada sisi yang diminta?", why="Grafik ini memotong sumbu di kedua batas dan berada di sisi yang diminta hanya di antaranya.")],
   a=[-4, -3, -2, -1], b=[1, 2, 3, 4], s=[(1, "<"), (-1, ">")], where="2<b-a<=6")

node("c_read_inc", "Kapan grafik naik atau turun", "Where a graph rises or falls", "c_read b_ineq_not", 3.2)
lesson("Baca grafik dari kiri ke kanan. Pada bagian yang turun, masukan yang lebih besar memberi keluaran yang lebih kecil.",
       r"x_1<x_2\Rightarrow f(x_1)>f(x_2)",
       trap="Grafik bisa turun sambil tetap di atas sumbu-$x$.")
mc(r"Pada selang mana $f$ turun?", "$#c-2# < x < #c+2#$",
   [("$x < #c-2#$ atau $x > #c+2#$", "", "Ikuti kedua bagian luar ke kanan. Apakah tingginya berkurang?"),
    ("$x < #c#$", "", "Periksa bagian di kiri puncak. Apakah seluruhnya turun?"),
    ("$f$ tidak pernah turun", "", "Bandingkan tinggi di puncak dan di lembah setelahnya.")],
   fig=lambda p: plot([lambda x: ((x - i(p, "c")) ** 3 - 12 * (x - i(p, "c"))) / 8 + i(p, "b")]),
   steps=[S("Tandai perubahan arah", r"x=#c-2#,\quad x=#c+2#", ask="Di posisi mana arah naik atau turun berganti?", why="Puncak dan lembah memisahkan bagian grafik dengan arah berbeda."),
          S("Ikuti ke kanan", "#c-2#<x<#c+2#", ask="Pada bagian mana tinggi terus berkurang?", why="Dari puncak menuju lembah, tiap langkah ke kanan menghasilkan nilai lebih kecil.")],
   c=[-1, 0, 1], b=[-1, 0, 1, 2])

node("c_read_ext", "Titik maksimum dan minimum pada grafik", "Maxima and minima on a graph", "c_read_inc", 3.3)
lesson("Maksimum lokal berarti nilainya paling tinggi dibandingkan titik di dekatnya. Pada puncak yang tajam atau melengkung, grafik beralih dari naik ke turun.",
       r"f(a)\ge f(x)\quad\text{untuk }x\text{ di sekitar }a",
       trap="Bedakan lokasi $a$ dan tinggi $f(a)$.")
q(r"Di $x$ berapa grafik ini mencapai maksimum lokal?", "c-2",
   {"c+2": ("", "Di sana grafik berubah dari turun menjadi naik. Ekstrem mana itu?"),
    "2+b": ("c_read", "Itu tinggi puncak. Baca posisi mendatarnya.")},
   fig=lambda p: plot([lambda x: ((x - i(p, "c")) ** 3 - 12 * (x - i(p, "c"))) / 8 + i(p, "b")]),
   steps=[S("Temukan puncak", "P=(#c-2#,#2+b#)", skill="c_read_inc", ask="Di mana grafik beralih dari naik ke turun?", why="Di dekat puncak ini, nilai di kiri dan kanan lebih kecil."),
          S("Baca posisi", skill="c_coord", l="x =", a="c-2", ask="Koordinat mana yang menyatakan lokasi puncak?", why="Yang diminta adalah masukan saat maksimum tercapai.")],
   labels=["$x =$"], c=[-1, 0, 1], b=[-1, 0, 1, 2])

node("c_meet", "Perpotongan dua grafik", "Intersections of graphs", "c_read b_sys", 3.5)
lesson("Bandingkan tinggi kedua grafik pada posisi mendatar yang sama. Di titik potong, tinggi keduanya sama.",
       r"f(x)>g(x)\iff f(x)-g(x)>0",
       trap="Urutan grafik bisa bertukar saat berpotongan.")
mc(r"Garis lurus adalah grafik $f$, parabola adalah grafik $g$. Pada selang mana $f(x) > g(x)$?", "$#p# < x < #q#$",
   [("$x < #p#$ atau $x > #q#$", "", "Di luar kedua titik potong, mana yang lebih tinggi?"),
    ("$x > #q#$", "", "Periksa tinggi parabola di kanan perpotongan terakhir."),
    ("$x < #p#$", "", "Lihat apakah garis di atas parabola di kiri perpotongan pertama.")],
   fig=lambda p: plot([lambda x: i(p, "m") * x + i(p, "b"), lambda x: (x - i(p, "p")) * (x - i(p, "q")) + i(p, "m") * x + i(p, "b")]),
   steps=[S("Cari batas", r"f(x)=g(x)\ \text{di }x=#p#,#q#", skill="c_read", ask="Pada masukan berapa kedua grafik sama tinggi?", why="Di titik potong, pertidaksamaan ketat tidak berlaku."),
          S("Bandingkan tinggi", "#p#<x<#q#", ask="Pada bagian mana garis berada di atas parabola?", why="Di antara dua perpotongan, tinggi garis selalu melebihi tinggi parabola.")],
   p=[-3, -2, -1, 0], q=[1, 2, 3], m=[-1, 1], b=[-1, 0, 1], where="2<q-p<=4 and abs(m*p+b)<=4 and abs(m*q+b)<=4")

# ---------- grafik dasar ----------
_basic = {"$y = x^2$": lambda x: x * x, "$y = x^3$": lambda x: x ** 3, r"$y = \sqrt{x}$": lambda x: math.sqrt(x), r"$y = \dfrac{1}{x}$": lambda x: 1 / x, "$y = |x|$": abs}
node("c_g_basic", "Grafik dasar: x², x³, √x, 1/x, |x|", "Basic graphs", "c_read c_line_eq a_abs a_sqrt a_fr_mean", 3.4)
lesson(r"Kenali bentuknya dari daerah asal, simetri, dan beberapa titik. Misalnya $x^2$ dan $\lvert x\rvert$ sama di $x=1$, tetapi berbeda di $x=2$.",
       r"2^2=4,\quad \lvert2\rvert=2",
       trap="Periksa juga bentuk di dekat nol. Sudut dan lengkungan bisa tampak mirip dari jauh.")
_clues = {
    "$y = x^2$": "Parabola ini simetris terhadap sumbu-$y$ dan melalui $(2,4)$.",
    "$y = x^3$": "Kurva naik melewati titik asal, mendatar sesaat di sana, lalu naik lagi.",
    r"$y = \sqrt{x}$": "Kurva mulai di titik asal dan mencapai tinggi satu saat $x=1$, lalu makin landai.",
    r"$y = \dfrac{1}{x}$": "Kedua cabang mendekati sumbu tanpa menyentuhnya dan melalui $(1,1)$ serta $(-1,-1)$.",
    "$y = |x|$": "Dua ruas lurus membentuk sudut di titik asal dan tingginya selalu tak negatif.",
}
for _name, _f in _basic.items():
    _w = [n for n in _basic if n != _name][:3]
    mc(r"Grafik ini adalah grafik fungsi", _name,
       [(name, "", "Ciri pilihan ini berbeda dari gambar. " + _clues[name]) for name in _w],
       fig=lambda p, f=_f: plot([f]),
       msg=_clues[_name])
mc(r"Mana grafik $y = \sqrt{x}$?", lambda p: plot([lambda x: math.sqrt(x)], w=150),
   [(lambda p: plot([lambda x: x * x], w=150), "", "Grafik ini juga punya titik untuk $x<0$."),
    (lambda p: plot([lambda x: 1 / x], w=150), "", "Grafik ini tidak melalui titik asal."),
    (lambda p: plot([lambda x: abs(x)], w=150), "", "Perhatikan cabang di sebelah kiri sumbu-$y$. Apakah akar real ada di sana?")],
   msg=r"Grafik $\sqrt{x}$ mulai di $(0,0)$ dan naik makin landai untuk $x>0$.")

node("c_sh_v", "Geser grafik ke atas dan ke bawah", "Vertical shifts", "c_g_basic", 3.5)
lesson("Menambahkan $k$ setelah fungsi dihitung mengubah tinggi setiap titik sebesar $k$. Geser $k$ dan ikuti puncak parabola.",
       r"y=f(x)+k:\quad(a,b)\mapsto(a,b+k)",
       trap="Koordinat $x$ tetap.",
       viz=dict(fns=[dict(e="x**2", dash=1), "x**2+k"], pts=[(0, "k")], sliders=[("k", -4, 4, 1, -2)]))
mc(r"Grafik $y = x^2 - #a#$ diperoleh dari $y = x^2$ dengan menggeser", "$#a#$ satuan ke bawah",
   [("$#a#$ satuan ke atas", "", "Berapa nilai baru di $x=0$?"),
    ("$#a#$ satuan ke kanan", "", "Angka di luar kuadrat mengubah tinggi."),
    ("$#a#$ satuan ke kiri", "", "Apakah posisi $x$ puncak berubah?")],
   steps=[S("Bandingkan tinggi", r"y_{\rm baru}-y_{\rm lama}=(x^2-#a#)-x^2=-#a#", ask="Berapa selisih kedua tinggi pada $x$ yang sama?", why="Selisihnya negatif dan tetap untuk semua $x$, jadi grafik turun $#a#$ satuan.")],
   a="2..25")

node("c_sh_h", "Geser grafik ke kiri dan ke kanan", "Horizontal shifts", "c_sh_v c_fn_expr", 3.7)
lesson("Untuk menemukan posisi baru, cari $x$ yang memberi masukan lama. Geser $h$ dan amati di mana isi kuadrat menjadi nol.",
       r"y=f(x-h):\quad(a,b)\mapsto(a+h,b)",
       trap="Pada $f(x+3)$, masukan nol tercapai di $x=-3$.",
       viz=dict(fns=[dict(e="x**2", dash=1), "(x-h)**2"], pts=[("h", 0)], sliders=[("h", -4, 4, 1, 2)]))
mc(r"Grafik $y = (x + #a#)^2$ diperoleh dari $y = x^2$ dengan menggeser", "$#a#$ satuan ke kiri",
   [("$#a#$ satuan ke kanan", "", "Kalau $x=#a#$, apakah isi kurung nol?"),
    ("$#a#$ satuan ke atas", "", "Puncak masih setinggi nol. Koordinat mana yang berubah?"),
    ("$#a#$ satuan ke bawah", "", "Yang berubah adalah masukan sebelum dikuadratkan.")],
   steps=[S("Cari puncak baru", r"x+#a#=0\Rightarrow x=-#a#", skill="b_eq1", ask="Di mana kuadrat mencapai nol?", why="Nilai terkecil kuadrat terjadi ketika bilangan yang dikuadratkan nol."),
          S("Bandingkan posisi", r"(0,0)\mapsto(-#a#,0)", ask="Ke arah mana puncak berpindah?", why="Koordinat mendatar berkurang $#a#$ dan tinggi tetap.")],
   a="2..25")
mc(r"Persamaan grafik ini adalah", "$y = |x #+-a#|$",
   [("$y = |x #+a#|$", "", "Uji $x=#a#$. Apakah isi nilai mutlak nol?"),
    ("$y = |x| #+-a#$", "", "Periksa apakah puncak masih berada di sumbu-$y$."),
    ("$y = |x| #+a#$", "", "Penambahan di luar nilai mutlak mengubah tinggi puncak.")],
   fig=lambda p: plot([lambda x: abs(x - i(p, "a"))]),
   steps=[S("Baca titik sudut", "P=(#a#,0)", skill="c_read", ask="Di mana kedua ruas garis bertemu?", why="Titik sudut grafik nilai mutlak semula di titik asal."),
          S("Nolkan isi", r"y=\lvert x#+-a#\rvert", ask="Ekspresi mana yang nol tepat di $x=#a#$?", why="Selisih antara posisi $x$ dan posisi sudut menentukan tinggi grafik ini.")],
   a=[-4, -3, -2, -1, 1, 2, 3, 4])

node("c_refl", "Pencerminan grafik", "Reflections", "c_sh_v c_fn_expr a_pow_neg", 3.7)
lesson("Tanda minus di luar fungsi membalik tinggi. Tanda minus pada masukan menukar sisi kiri dan kanan.",
       r"-f(x): (x,-y),\qquad f(-x):(-x,y)",
       trap="Pencerminan terhadap suatu sumbu mempertahankan koordinat sepanjang sumbu itu.")
mc(r"Grafik $#s:r[0]#$ adalah grafik $y = f(x)$ yang dicerminkan terhadap", "sumbu-$#s:r[1]#$",
   [("sumbu-$#s:r[2]#$", "", "Periksa apakah yang berubah tanda adalah masukan atau keluaran."),
    ("titik asal", "", "Pencerminan terhadap titik asal mengubah tanda kedua koordinat."),
    ("garis $y = x$", "", "Pencerminan terhadap $y=x$ menukar urutan koordinat.")],
   msg="Pada $#s:r[0]#$, koordinat $#s:r[1]#$ tetap dan koordinat $#s:r[2]#$ berbalik tanda.",
   r=[("y = -f(x)", "x", "y"), ("y = f(-x)", "y", "x")])
mc(r"Mana grafik $y = \sqrt{-x}$?", lambda p: plot([lambda x: math.sqrt(-x)], w=150),
   [(lambda p: plot([lambda x: -math.sqrt(x)], w=150), "", "Coba $x=-1$. Di sisi mana grafiknya harus ada?"),
    (lambda p: plot([lambda x: math.sqrt(x)], w=150), "", r"Syarat $-x\ge0$ menentukan sisi grafik."),
    (lambda p: plot([lambda x: -math.sqrt(-x)], w=150), "", "Untuk $x=-1$, apakah hasil akar utama negatif?")],
   steps=[S("Cari daerah asal", r"-x\ge0\iff x\le0", skill="c_dom_rt", ask="Untuk $x$ mana akar real?", why="Isi akar harus tak negatif."),
          S("Periksa keluaran", r"y\ge0,\quad (-1,1)", ask="Di sisi mana terhadap sumbu-$x$ grafik berada?", why="Akar utama tak negatif. Grafik menjulur ke kiri atas dari titik asal.")])

node("c_str", "Meregangkan dan memampatkan grafik", "Stretches and compressions", "c_sh_h", 3.9)
lesson(r"Faktor di luar fungsi mengalikan tinggi. Faktor di dalam mengubah posisi yang memberi masukan lama. Geser $a$ dan $b$ pada $a f(bx)$ dengan $f(x)=\lvert x-1\rvert$.",
       r"f(u)=v\Rightarrow (u/b,av),\quad b>0",
       trap="Jika $b=2$, tinggi lama pada $f(2x)$ dicapai di setengah posisi semula.",
       viz=dict(fns=[dict(e="Abs(x-1)", dash=1), "a*Abs(b*x-1)"], pts=[("1/b", 0), ("2/b", "a")], sliders=[("a", .5, 3, .5, 2), ("b", .5, 3, .5, 1)]))
mc(r"Titik $(#a#, #b#)$ ada pada grafik $y = f(x)$. Titik mana yang pasti ada pada $y = #c#f(x)$?", "$(#a#, #b*c#)$",
   [("$(#a*c#, #b#)$", "", "Faktor $#c#$ ada di luar fungsi. Koordinat mana yang berubah?"),
    ("$(#a*c#, #b*c#)$", "", "Apakah masukan juga dikali $#c#$?"),
    ("$(#a#, #b+c#)$", "", "Operasi di depan $f$ adalah perkalian.")],
   steps=[S("Baca nilai lama", "f(#a#)=#b#", skill="c_fn", ask="Apa arti titik yang diberikan?", why="Titik pada grafik memasangkan masukan dengan keluarannya."),
          S("Kalikan tinggi", r"#c#f(#a#)=#b*c#\Rightarrow (#a#,#b*c#)", ask="Berapa tinggi baru pada posisi yang sama?", why="Faktor luar bekerja setelah nilai fungsi diperoleh.")],
   a="2..5", b="3..7", c="2..4")
mc(r"Titik $(#a*c#, #b#)$ ada pada grafik $y = f(x)$. Titik mana yang pasti ada pada $y = f(#c#x)$?", "$(#a#, #b#)$",
   [("$(#a*c*c#, #b#)$", "", "Masukkan koordinat pertama ke $#c#x$. Apakah hasilnya $#a*c#$?"),
    ("$(#a*c#, #b*c#)$", "", "Itu efek mengalikan keluaran dengan $#c#$."),
    ("$(#a#, #b*c#)$", "", "Posisinya sesuai. Apa yang mengalikan keluaran?")],
   steps=[S("Samakan masukan", r"#c#x=#a*c#\Rightarrow x=#a#", skill="b_eq1", ask="Kapan fungsi menerima masukan yang diketahui?", why="Kita hanya tahu hasil $f$ untuk masukan $#a*c#$."),
          S("Pertahankan tinggi", r"f(#c#\cdot #a#)=#b#\Rightarrow (#a#,#b#)", ask="Berapa keluaran pada posisi baru?", why="Fungsi menerima masukan lama tanpa ada pengali di luar.")],
   a="1..4", b="2..7", c="2..4")

node("c_transf", "Gabungan beberapa transformasi", "Combined transformations", "c_str c_refl", 4.1)
lesson("Cari titik acuan seperti puncak parabola. Posisi puncak menunjukkan pergeseran, sedangkan arah buka menunjukkan tanda pengali.",
       r"y=a(x-h)^2+k,\quad a\ne0",
       trap="Jika $a<0$, parabola membuka ke bawah meskipun $k>0$.")
mc(r"Persamaan grafik ini adalah", "$y = -(x #+-a#)^2 #+b#$",
   [("$y = -(x #+a#)^2 #+b#$", "", "Di mana isi kurung pada pilihan ini nol?"),
    ("$y = (x #+-a#)^2 #+b#$", "", "Lihat arah buka parabola."),
    ("$y = -(x #+-a#)^2 #+-b#$", "", "Berapa tinggi puncak pada pilihan ini?")],
   fig=lambda p: plot([lambda x: -(x - i(p, "a")) ** 2 + i(p, "b")]),
   steps=[S("Baca puncak", "P=(#a#,#b#)", skill="c_read_ext", ask="Di mana titik tertinggi?", why="Di puncak, suku kuadrat bernilai nol sehingga tersisa tinggi puncak."),
          S("Periksa arah buka", "y=-(x#+-a#)^2#+b#", skill="c_refl", ask="Apa tanda suku kuadratnya?", why="Satu langkah dari puncak menurunkan tinggi satu satuan. Koefisien kuadratnya $-1$.")],
   a=[-3, -2, -1, 1, 2, 3], b=[-1, 1, 2, 3, 4])

node("c_parab", "Puncak dan grafik parabola", "Vertex and graph of a parabola", "c_transf b_q_csq c_intercept", 4.2)
lesson("Tulis parabola sebagai kuadrat ditambah konstanta. Saat kuadrat nol, nilai fungsi paling kecil jika pengalinya positif dan paling besar jika negatif.",
       r"y=a(x-h)^2+k\Rightarrow P=(h,k),\ a\ne0",
       trap="Jika ditanya nilai maksimum, berikan tinggi puncak.")
q(r"Tentukan titik puncak parabola $y = x^2 - #2*a#x + #c#$.", ["a", "c-a*a"],
   {"-a": ("", "Coba nolkan $x-#a#$."),
    "2*a": ("", "Itu besar koefisien linear. Berapa setengahnya?")},
   work=work(vals={"y": "x*x-2*a*x+c", "x": "a", r"y_{\min}": "c-a*a"}),
   steps=[S("Lengkapi kuadrat", "y=(x-#a#)^2-#a*a#+#c#", skill="b_q_csq", l="y =", a="x*x-2*a*x+c", ask="Berapa konstanta yang melengkapi kuadrat?", why="Kuadrat $(x-#a#)^2$ memuat tambahan $#a*a#$, sehingga jumlah itu harus dikurangi kembali."),
          S("Cari posisi", l="x =", a="a", ask="Di mana suku kuadrat nol?", why="Kuadrat tak negatif, jadi nol adalah nilai terkecilnya."),
          S("Baca tinggi", r"y_{\min}=#c#-#a*a#=#c-a*a#", l=r"y_{\min} =", a="c-a*a", ask="Berapa nilai fungsi di posisi itu?", why="Hanya konstanta yang tersisa di puncak.")],
   labels=["$x =$", "$y =$"], a="1..5", c="1..9", where="c!=a*a")
q(r"Berapa nilai maksimum $f(x) = -x^2 + #2*a#x + #c#$?", "a*a+c",
   {"a": ("", "Itu posisi puncak. Berapa tinggi di sana?"),
    "c": ("", "Itu tinggi di $x=0$. Apakah puncak di sana?")},
   steps=[S("Lengkapi kuadrat", "f(x)=-(x-#a#)^2+#a*a#+#c#", skill="b_q_csq", l="f(x) =", a="-x*x+2*a*x+c", ask="Bagaimana menulisnya sebagai negatif kuadrat ditambah konstanta?", why="Tanda minus di depan kuadrat membuat kita perlu menambahkan kembali $#a*a#$."),
          S("Ambil nilai maksimum", "f(#a#)=#a*a#+#c#=#a*a+c#", l="f(#a#) =", a="a*a+c", ask="Kapan suku negatif kuadrat paling besar?", why="Suku itu paling besar saat bernilai nol, yaitu di $x=#a#$.")],
   a="1..5", c="1..9")

# ---------- fungsi sepotong-sepotong ----------
node("c_pw", "Menghitung fungsi sepotong-sepotong", "Evaluating piecewise functions", "c_fn_eval b_ineq_not", 3.4)
lesson("Setiap baris memasangkan rumus dengan syarat masukan. Cocokkan masukan dengan syarat dulu, baru gunakan rumus di baris itu.",
       r"f(x)=\begin{cases}x^2&x<1\\2x&x\ge1\end{cases}\quad f(1)=2",
       trap="Di batas, cari baris yang memuat tanda sama dengan.")
q(r"Diketahui $f(x) = \begin{cases} x^2 & x < #a# \\ #b#x + 1 & x \geq #a# \end{cases}$. Berapa $f(#a#)$?", "a*b+1",
   {"a*a": ("b_ineq_not", "Nilai itu berasal dari baris pertama. Apakah $#a#<#a#$ benar?"),
    "a*a+a*b+1": ("", "Satu masukan hanya memakai satu baris. Periksa syarat yang memuat batas.")},
   steps=[S("Periksa batas", r"#a#\ge #a#", skill="b_ineq_not", ask="Syarat mana yang dipenuhi $x=#a#$?", why=r"Tanda $\ge$ mencakup kesamaan, sedangkan $<$ tidak."),
          S("Gunakan baris kedua", r"f(#a#)=#b#\cdot #a#+1=#a*b+1#", skill="c_fn_eval", l="f(#a#) =", a="a*b+1", ask="Rumus mana yang berlaku di batas?", why="Syarat baris kedua terpenuhi, sehingga yang dihitung adalah $#b#x+1$.")],
   a="1..4", b="2..5", where="a*a!=a*b+1")
q(r"Diketahui $f(x) = \begin{cases} #c# - x & x \leq 0 \\ x^2 & x > 0 \end{cases}$. Berapa $f(-#a#)$?", "c+a",
   {"c-a": ("a_neg_sub", "Barisnya sesuai. Periksa hasil mengurangi bilangan negatif."),
    "a*a": ("", "Itu hasil menguadratkan. Apakah masukan positif?"),
    "-a*a": ("", "Periksa syarat sebelum menguadratkan. Baris mana yang memuat masukan negatif?")},
   steps=[S("Pilih baris", r"-#a#\le0", skill="b_ineq_not", ask="Syarat mana yang dipenuhi masukan ini?", why="Semua masukan negatif ada pada baris pertama."),
          S("Hitung selisih", "f(-#a#)=#c#-(-#a#)=#c+a#", skill="a_neg_sub", l="f(-#a#) =", a="c+a", ask="Bagaimana tanda masukan memengaruhi pengurangan?", why="Mengurangi bilangan negatif sama dengan menambah lawannya.")],
   a="2..5", c="3..9", where="a*a!=a+c")

node("c_pw_g", "Grafik fungsi sepotong-sepotong", "Graphing piecewise functions", "c_pw c_g_basic c_line_eq", 3.8)
lesson("Perhatikan ujung tiap potongan. Pada garis tegak yang sama, hanya titik penuh yang memberi nilai fungsi.",
       r"(a,b)\ \text{penuh}\Rightarrow f(a)=b",
       trap="Titik kosong bisa menunjukkan nilai yang didekati tanpa pernah diambil di batas itu.",
       fig=plot([(lambda x: x-1, -4, 1), (lambda x: 4-x, 1, 5)], pts=[(1, 0, False), (1, 3, True)]))
q(r"Berdasarkan grafik, berapa $f(1)$? Titik penuh berarti termasuk, titik kosong berarti tidak.", "a",
   {"b": ("", "Itu tinggi titik kosong. Apakah titik itu termasuk?"),
    "a+b": ("", "Kedua tinggi tidak dijumlahkan. Titik mana yang termasuk?")},
   fig=lambda p: plot([(lambda x: x + int(p["b"]) - 1, -5, 1), (lambda x: -x + int(p["a"]) + 1, 1, 5)], pts=[(1, i(p, "b"), False), (1, i(p, "a"), True)]).replace("c2", "c1"),
   steps=[S("Bandingkan ujung", r"(1,#b#)\ \circ,\quad(1,#a#)\ \bullet", skill="c_pw", ask="Titik mana yang penuh pada $x=1$?", why="Lingkaran kosong menandai titik yang dikeluarkan dari potongan grafik."),
          S("Baca tinggi", skill="c_read", l="f(1) =", a="a", ask="Apa koordinat kedua titik penuh?", why="Tinggi titik yang termasuk memberi keluaran fungsi.")],
   a=[1, 2, 3, 4], b=[-3, -2, -1, 0, 1], where="a!=b")

node("c_abs_pw", "Menulis |x| sebagai fungsi sepotong-sepotong", "Writing |x| piecewise", "c_pw b_abs_def b_rat_cancel", 4.0)
lesson("Nilai mutlak menyatakan jarak dari nol. Jika isinya negatif, ambil lawannya agar hasilnya positif.",
       r"\lvert u\rvert=\begin{cases}-u&u<0\\u&u\ge0\end{cases}",
       trap="Tentukan tanda seluruh isi nilai mutlak sebelum membuka tandanya.")
q(r"Untuk $x < 0$, berapa nilai $\dfrac{#a*z#}{#b*x#}$?", "-Rational(a,b)",
   {"Rational(a,b)": ("", "Pembilang positif dan penyebut negatif. Apa tanda hasil baginya?"),
    "0": ("", "Nilai $x$ negatif, jadi pembilangnya tidak nol.")},
   steps=[S("Tentukan tanda", r"\lvert x\rvert=-x", skill="b_abs_def", l=r"\lvert x\rvert =", a="-x", ask="Apa lawan dari masukan negatif ini?", why="Karena $x<0$, yang positif adalah $-x$."),
          S("Bagi faktor sama", r"\frac{#a*(-x)#}{#b*x#}=#-Rational(a,b)#", skill="b_rat_cancel", a="-Rational(a,b)", ask="Faktor apa yang boleh dicoret?", why="Faktor $x$ tak nol. Tanda minus tetap ada setelah pembagian.")],
   a="1..6", b="1..6", where="gcd(a,b)==1", let={"z": "Abs(Symbol('x'))"})
q(r"Untuk $x < #a#$, berapa nilai $\dfrac{|x - #a#|}{x - #a#}$?", "-1",
   {"1": ("", "Coba $x=#a-1#$. Apa tanda penyebutnya?"),
    "0": ("", "Agar pembilang nol, $x$ harus sama dengan batas. Apakah itu diizinkan?")},
   steps=[S("Periksa selisih", r"x-#a#<0\Rightarrow\lvert x-#a#\rvert=-(x-#a#)", skill="b_abs_def", l=r"\lvert x-#a#\rvert =", a="a-x", ask="Apa tanda isi nilai mutlak?", why="Mengurangi kedua ruas $x<#a#$ dengan $#a#$ memberi selisih negatif."),
          S("Bandingkan tanda", r"\frac{-(x-#a#)}{x-#a#}=-1", skill="b_rat_opp", a="-1", ask="Bagaimana hubungan pembilang dan penyebut?", why="Pembilang adalah lawan penyebut yang tak nol.")],
   a="1..15")

node("c_floor", "Fungsi bilangan bulat terbesar", "Greatest integer function", "c_pw a_neg_order a_dec_place", 3.6)
lesson("Cari dua bilangan bulat berurutan yang mengapit $x$. Ambil yang di kiri, atau $x$ sendiri jika sudah bulat.",
       r"\lfloor x\rfloor=n\iff n\le x<n+1,\ n\in\mathbb Z",
       trap="Untuk bilangan negatif, membuang bagian desimal bisa membuat hasilnya lebih besar.")
q(r"$\lfloor x \rfloor$ adalah bilangan bulat terbesar yang tidak melebihi $x$. Berapa $\lfloor -#d:a/10# \rfloor$?", "floor(-Rational(a,10))",
   {"-floor(Rational(a,10))": ("a_neg_order", "Bandingkan hasilmu dengan $-#d:a/10#$ di garis bilangan. Apakah hasilmu lebih besar?")},
   steps=[S("Apit masukan", "#floor(-a/10)#<-#d:a/10#<#ceiling(-a/10)#", skill="a_neg_order", ask="Bilangan bulat mana yang mengapitnya?", why="Pada sisi negatif, bilangan dengan nilai mutlak lebih besar terletak lebih ke kiri."),
          S("Pilih batas kiri", l=r"\lfloor-#d:a/10#\rfloor =", a="floor(-Rational(a,10))", ask="Mana yang tidak melebihi masukan?", why="Tidak ada bilangan bulat lain di antara dua bilangan bulat berurutan.")],
   a="11..98", where="a%10!=0")

# ---------- operasi dan komposisi ----------
node("c_ops", "Menjumlah, mengalikan, dan membagi fungsi", "Combining functions", "c_fn_eval b_dist_sub", 3.4)
lesson("Untuk menggabungkan dua fungsi, gunakan masukan yang sama pada keduanya. Lakukan operasi pada kedua keluarannya.",
       r"(fg)(x)=f(x)g(x),\quad(f-g)(x)=f(x)-g(x)",
       trap="Pada pembagian, periksa juga bahwa nilai fungsi pembagi tak nol.")
q(r"Jika $f(x) = #a#x$ dan $g(x) = #b#x - x^2$, berapa $(f - g)(x)$?", "a*x-b*x+x**2",
   {"a*x-b*x-x**2": ("b_dist_neg", "Tanda minus berlaku untuk seluruh $g(x)$. Apa hasil $-(-x^2)$?")},
   steps=[S("Tulis kedua keluaran", "(f-g)(x)=#a#x-(#b#x-x^2)", l="(f-g)(x) =", a="a*x-b*x+x**2", ask="Apa yang harus dikurangkan dari $f(x)$?", why="Kurung menunjukkan bahwa seluruh keluaran $g$ dikurangkan."),
          S("Buka kurung", "(f-g)(x)=#a#x-#b#x+x^2=#(a-b)*x#+x^2", skill="b_dist_neg", l="(f-g)(x) =", a="a*x-b*x+x**2", ask="Bagaimana tanda suku kuadrat setelah kurung dibuka?", why="Mengurangkan suku negatif menambah lawannya. Kedua suku linear bisa digabung.")],
   a="5..9", b="2..4")
q(r"Jika $f(2) = #a#$ dan $g(2) = #b#$, berapa $(fg)(2)$?", "a*b",
   {"a+b": ("", "Itu nilai $(f+g)(2)$. Operasi apa yang dilambangkan $fg$?"),
    "2*a*b": ("", "Angka dua sudah dipakai sebagai masukan. Apakah perlu menjadi faktor lagi?")},
   steps=[S("Gunakan masukan sama", "(fg)(2)=f(2)g(2)", ask="Nilai mana yang perlu dikalikan?", why="Perkalian dua fungsi dilakukan pada keluaran untuk masukan yang sama."),
          S("Kalikan", r"(fg)(2)=#a#\cdot #b#=#a*b#", skill="a_mulfact", l="(fg)(2) =", a="a*b", ask="Berapa hasil kali kedua nilai itu?", why="Masukan $2$ sudah diperhitungkan pada masing-masing nilai.")],
   a="3..6", b="4..8")

node("c_comp", "Menghitung komposisi di satu titik", "Evaluating a composition", "c_fn_eval", 3.4)
lesson("Pada $f(g(a))$, hasil dari $g$ menjadi masukan bagi $f$. Baca dari kurung terdalam ke luar.",
       r"a\xrightarrow{g}g(a)\xrightarrow{f}f(g(a))",
       trap="Menukar urutan bisa mengubah hasil. Menambah dua lalu menguadratkan berbeda dari menguadratkan lalu menambah dua.")
q(r"Jika $f(x) = x^2$ dan $g(x) = x + #a#$, berapa $f(g(#b#))$?", "(a+b)**2",
   {"b**2+a": ("", "Cek urutannya. Berapa hasil $g(#b#)$, dan nilai apa yang harus dikuadratkan?"),
    "b**2*(a+b)": ("c_fn_notmul", "Itu hasil kali dua keluaran. Apa yang menjadi masukan $f$?")},
   steps=[S("Hitung bagian dalam", "g(#b#)=#b#+#a#=#a+b#", skill="c_fn_eval", l="g(#b#) =", a="a+b", ask="Fungsi mana yang menerima $#b#$ dulu?", why="Di dalam kurung $f$ ada satu nilai, yaitu hasil dari $g$."),
          S("Masukkan ke f", "f(g(#b#))=f(#a+b#)=#a+b#^2=#(a+b)**2#", l="f(g(#b#)) =", a="(a+b)**2", ask="Bilangan mana yang dikuadratkan?", why="Aturan $f$ bekerja pada hasil langkah pertama.")],
   a="1..4", b="1..4")

node("c_comp_f", "Rumus komposisi fungsi", "Formula of a composition", "c_comp c_fn_expr", 3.7)
lesson("Tulis rumus fungsi luar memakai $u$. Ganti setiap $u$ dengan seluruh rumus fungsi dalam, termasuk konstanta dan tandanya.",
       r"(f\circ g)(x)=f(g(x))",
       trap="Periksa urutan dengan satu masukan. Pada $g(f(x))$, fungsi $f$ bekerja dulu.")
q(r"Jika $f(x) = \sqrt{x}$ dan $g(x) = #a#x^2 + #b#$, berapa $f(g(x))$?", "sqrt(a*x**2+b)",
   {"a*x+b": ("", r"Itu $g(f(x))$ untuk $x\ge0$. Coba $x=1$ pada kedua urutan."),
    "sqrt(x)*(a*x**2+b)": ("c_fn_notmul", "Hasil kali $f(x)g(x)$ memakai dua masukan yang sama. Dalam komposisi, apa masukan $f$?")},
   steps=[S("Siapkan masukan", skill="c_comp", l="u =", a="a*x**2+b", ask="Ekspresi apa yang menjadi masukan akar?", why="Yang masuk ke $f$ adalah seluruh keluaran $g$."),
          S("Ambil akar", l="f(g(x)) =", a="sqrt(a*x**2+b)", ask="Sampai mana garis akar harus memanjang?", why=r"Rumus $f(u)=\sqrt u$ mengambil akar dari satu ekspresi utuh. Di sini $u$ selalu positif.")],
   a="2..5", b="1..7")
q(r"Jika $f(x) = #a#x + #b#$ dan $g(x) = x^2$, berapa $g(f(x))$?", "(a*x+b)**2",
   {"a*x**2+b": ("", "Itu urutan $f(g(x))$. Fungsi mana yang bekerja terakhir?"),
    "a**2*x**2+b**2": ("b_sq", "Coba kalikan dua salinan $(#a#x+#b#)$. Di mana suku silangnya?")},
   steps=[S("Ambil keluaran f", skill="c_comp", l="u =", a="a*x+b", ask="Apa masukan untuk $g$?", why="Fungsi yang paling dekat dengan $x$ bekerja dulu."),
          S("Kuadratkan seluruhnya", "g(f(x))=(#a#x+#b#)^2", l="g(f(x)) =", a="(a*x+b)**2", ask="Bagian mana yang dipangkatkan dua?", why="Aturan $g(u)=u^2$ memakai seluruh $u$, termasuk $#b#$.")],
   form="any", a="2..5", b="1..7")

node("c_decomp", "Mengenali fungsi luar dan fungsi dalam", "Identifying outer and inner functions", "c_comp_f b_exp_fr", 3.9)
lesson("Cari operasi terakhir. Tutupi masukan operasi itu dan beri nama $u$. Buka kembali untuk memeriksa apakah rumus awal terbentuk.",
       r"y=\sqrt{x^2+1}\Rightarrow u=x^2+1,\quad y=\sqrt u",
       trap="Semua suku di bawah satu tanda akar atau di dalam satu kurung ikut menjadi masukan.")
q(r"$y = (#a#x^2 - #b#)^{#n#}$ dapat ditulis $y = u^{#n#}$. Berapa $u$?", "a*x**2-b",
   {"a*x**2": ("", "Apakah $-#b#$ juga berada dalam kurung yang dipangkatkan?"),
    "x": ("", "Jika $u=x$, hasilnya hanya $x^{#n#}$. Bagian mana yang hilang?")},
   steps=[S("Kenali operasi terakhir", r"y=(\,\cdots\,)^{#n#}", ask="Operasi apa yang dilakukan terakhir?", why="Letak pangkat di luar kurung menunjukkan bahwa seluruh isi kurung dipangkatkan."),
          S("Baca isi kurung", l="u =", a="a*x**2-b", ask="Apa yang harus menggantikan titik-titik?", why="Memasukkan kembali $u$ ke $u^{#n#}$ harus memberi bentuk semula.")],
   labels=["$u =$"], a="2..5", b="1..7", n="3..7")
mc(r"Untuk $y = \sqrt{x^2 + #a#}$, fungsi luar dan fungsi dalamnya adalah", r"luar $\sqrt{u}$, dalam $u = x^2 + #a#$",
   [(r"luar $u^2 + #a#$, dalam $u = \sqrt{x}$", "", "Coba susun kembali. Apakah akar dilakukan paling akhir?"),
    (r"luar $\sqrt{u} + #a#$, dalam $u = x^2$", "", "Pada urutan itu $#a#$ berada di luar akar. Periksa panjang garis akar."),
    (r"luar $u + #a#$, dalam $u = x^2$", "", "Urutan itu berhenti sebelum pengambilan akar.")],
   steps=[S("Tandai bagian dalam", "u=x^2+#a#", ask="Apa saja yang dinaungi tanda akar?", why="Penjumlahan dilakukan sebelum akar diambil."),
          S("Baca bagian luar", r"y=\sqrt{u}", ask="Operasi apa yang masih tersisa?", why="Setelah seluruh isi akar diganti $u$, tinggal fungsi akar.")],
   a="1..15")

node("c_decomp3", "Memecah komposisi tiga lapis", "Three-layer compositions", "c_decomp d_trig_pow", 4.4)
lesson("Susun urutan dari masukan sampai keluaran. Setiap hasil sementara menjadi satu masukan untuk operasi berikutnya.",
       r"x\mapsto 5x\mapsto\cos(5x)\mapsto(\cos(5x))^3",
       trap=r"Pada $\cos^3(5x)$, yang dipangkatkan tiga adalah nilai cosinus.")
mc(r"$y = \cos^{#n#}(#a#x)$ dihitung dengan urutan", r"kali $#a#$, lalu $\cos$, lalu pangkat $#n#$",
   [(r"kali $#a#$, lalu pangkat $#n#$, lalu $\cos$", "", "Pangkat yang menempel pada nama fungsi berlaku pada hasilnya."),
    (r"$\cos$, lalu pangkat $#n#$, lalu kali $#a#$", "", "Faktor $#a#$ berada di dalam kurung. Kapan ia bekerja?"),
    (r"pangkat $#n#$, lalu kali $#a#$, lalu $\cos$", "", "Pangkat $#n#$ tidak menempel pada $x$.")],
   steps=[S("Baca sudut", "u=#a#x", skill="d_trig_fn", ask="Ekspresi mana yang diterima cosinus?", why="Angka $#a#$ mengalikan $x$ sebelum cosinus dihitung."),
          S("Baca pangkat", r"v=\cos u,\qquad y=v^{#n#}", skill="d_trig_pow", ask="Apa yang dipangkatkan setelah itu?", why=r"Notasi $\cos^{#n#}u$ berarti $(\cos u)^{#n#}$.")],
   a="3..7", n=[2, 3, 4])
mc(r"$y = \sin(x^{#n#} + #a#)$. Fungsi paling luar adalah", r"$\sin$",
   [("pangkat $#n#$", "", "Pangkat itu bekerja lebih dulu pada $x$."),
    ("tambah $#a#$", "", "Setelah ditambah $#a#$, operasi apa yang masih tersisa?"),
    ("tidak ada, ini perkalian", "", r"Nama fungsi $\sin$ memerlukan satu masukan. Apa isi kurungnya?")],
   msg="Seluruh $x^{#n#}+#a#$ menjadi satu sudut, sehingga sinus dihitung terakhir.",
   n="2..4", a="1..6")

# ---------- invers ----------
node("c_one", "Fungsi satu-satu", "One-to-one functions", "c_vert c_g_basic", 3.8)
lesson("Fungsi satu-satu tidak pernah memberi keluaran yang sama untuk dua masukan berbeda. Setiap garis mendatar memotong grafiknya paling banyak sekali.",
       r"f(a)=f(b)\Rightarrow a=b",
       trap="Uji garis tegak hanya memeriksa apakah grafik menyatakan fungsi.")
mc(r"Mana yang merupakan fungsi satu-satu pada semua bilangan real?", "$y = x^3 #+a#$",
   [("$y = x^2 #+a#$", "", "Bandingkan nilai di $1$ dan $-1$."),
    ("$y = |x| #+a#$", "", "Apakah jarak $1$ dan $-1$ dari nol berbeda?"),
    ("$y = x^4 #+a#$", "", "Apa hasil memangkatkan $1$ dan $-1$ dengan empat?")],
   steps=[S("Uji pasangan", r"(-1)^2=1^2,\quad\lvert-1\rvert=\lvert1\rvert,\quad(-1)^4=1^4", ask="Pilihan mana yang memberi nilai sama di $1$ dan $-1$?", why="Menambah konstanta yang sama tidak membedakan dua hasil yang sama."),
          S("Periksa kubik", r"a<b\Rightarrow a^3#+a#<b^3#+a#", skill="c_read_inc", ask="Mengapa fungsi yang tersisa tidak mengulang nilai?", why="Fungsi kubik $x^3$ terus naik di seluruh garis bilangan, begitu juga setelah digeser.")],
   a=[-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9])

node("c_inv", "Arti fungsi invers", "Meaning of an inverse function", "c_one c_comp", 3.9)
lesson("Fungsi invers mengembalikan masukan semula dari keluarannya. Ini bisa dilakukan pada daerah hasil jika setiap keluaran berasal dari satu masukan saja.",
       r"f(a)=b\iff f^{-1}(b)=a",
       trap="Bedakan $f^{-1}(x)$ dari $(f(x))^{-1}=1/f(x)$.")
q(r"Jika $f(#a#) = #b#$ dan $f$ punya invers, berapa $f^{-1}(#b#)$?", "a",
   {"Rational(1,b)": ("", "Itu kebalikan bilangan $#b#$. Masukan mana yang menghasilkan $#b#$?"),
    "b": ("", "Itu keluaran $f$. Telusuri kembali ke masukannya."),
    "Rational(1,a)": ("b_exp_neg", "Invers membalik arah pemetaan. Tidak perlu mengambil kebalikan bilangan.")},
   steps=[S("Baca arah awal", r"#a#\xrightarrow{f}#b#", skill="c_fn", ask="Dari mana nilai $#b#$ berasal?", why="Nilai di dalam kurung adalah masukan fungsi."),
          S("Balik arah", l="f^{-1}(#b#) =", a="a", ask="Berapa masukan semula?", why="Karena invers ada, hanya satu masukan yang menghasilkan $#b#$.")],
   a="2..6", b="7..12")
mc(r"$#s:f#^{-1}(x)$ berarti", "invers dari $#s:f#$",
   [(r"$\dfrac{1}{#s:f#(x)}$", "", "Itu pangkat negatif pada nilai fungsi, $({#s:f#}(x))^{-1}$."),
    ("$-#s:f#(x)$", "", "Mengganti tanda keluaran mencerminkan grafik terhadap sumbu-$x$."),
    (r"$#s:f#\left(\dfrac{1}{x}\right)$", "", "Bentuk ini mengganti masukan dengan kebalikannya.")],
   msg="Fungsi $#s:f#^{-1}$ mengembalikan masukan yang menghasilkan nilai $x$.",
   f=["f", "g", "h"])

node("c_inv_f", "Mencari rumus fungsi invers", "Finding an inverse", "c_inv b_formula b_exp_fr", 4.1)
lesson("Beri nama $y$ pada keluaran. Selesaikan persamaan untuk masukan lama, lalu gunakan $x$ sebagai nama masukan invers.",
       r"y=f(u)\iff u=f^{-1}(y)",
       trap="Batalkan operasi terakhir lebih dulu.")
q(r"Tentukan invers $f(x) = #a#x - #b#$.", "(x+b)/a",
   {"(x-b)/a": ("b_eq1", "Operasi apa yang membatalkan pengurangan $#b#$?"),
    "x/a+b": ("b_eq2", "Coba masukkan jawabanmu ke $f$. Apakah hasilnya $x$?"),
    "1/(a*x-b)": ("c_inv", "Itu kebalikan nilai fungsi. Invers harus mengembalikan masukan awal.")},
   work=work(vals={"#a#u": "x+b", "f^{-1}(x)": "(x+b)/a"}),
   steps=[S("Tetapkan keluaran", "x=#a#u-#b#", skill="c_inv", ask="Jika $f(u)=x$, apa persamaannya?", why="Kita mencari $u$ yang menghasilkan keluaran $x$."),
          S("Batalkan pengurangan", "#a#u=x+#b#", skill="b_eq1", l="#a#u =", a="x+b", ask="Bagaimana menghilangkan $-#b#$?", why="Penambahan yang sama pada kedua ruas menjaga kesetaraan."),
          S("Batalkan perkalian", r"f^{-1}(x)=u=\frac{x+#b#}{#a#}", skill="b_formula", l="f^{-1}(x) =", a="(x+b)/a", ask="Apa yang harus dibagi dengan $#a#$?", why="Seluruh ruas kanan sama dengan $#a#u$, sehingga seluruhnya dibagi.")],
   labels=["$f^{-1}(x) =$"], a="2..6", b="1..9")

node("c_inv_g", "Grafik fungsi invers", "Graph of an inverse", "c_inv", 4.1)
lesson("Invers menukar peran masukan dan keluaran. Pada grafik, pertukaran itu adalah pencerminan terhadap garis $y=x$.",
       r"(a,b)\mapsto(b,a)",
       trap="Menukar koordinat tidak mengubah tanda masing-masing bilangan.",
       viz=dict(fns=["2*x-1", "(x+1)/2", dict(e="x", dash=1)], pts=[("a", "2*a-1"), ("2*a-1", "a")], sliders=[("a", -1.5, 2.5, .5, 2)]))
mc(r"Titik $(#a#, #b#)$ ada pada grafik $f$. Titik mana yang ada pada grafik $f^{-1}$?", "$(#b#, #a#)$",
   [("$(-#a#, #b#)$", "", "Itu pencerminan terhadap sumbu-$y$."),
    ("$(#a#, -#b#)$", "", "Itu pencerminan terhadap sumbu-$x$."),
    (r"$\left(#a#, \frac{1}{#b#}\right)$", "", "Coba tukar peran kedua koordinat tanpa membagi.")],
   msg="Karena $f(#a#)=#b#$, invers menerima $#b#$ dan menghasilkan $#a#$.",
   a="2..5", b="6..9")

node("c_even", "Fungsi genap dan ganjil", "Even and odd functions", "c_refl b_eval_neg b_exp_dist", 3.9)
lesson("Bandingkan nilai fungsi pada dua masukan yang berlawanan. Grafik fungsi genap simetris terhadap sumbu-$y$, grafik fungsi ganjil terhadap titik asal.",
       r"f(-x)=f(x)\ \text{(genap)},\quad f(-x)=-f(x)\ \text{(ganjil)}",
       trap="Ada fungsi yang tidak genap maupun ganjil.")
mc(r"Fungsi mana yang ganjil?", "$f(x) = x^3 - #a#x$",
   [("$f(x) = x^2 + #a#$", "", "Kuadrat tetap sama saat $x$ diganti $-x$."),
    ("$f(x) = x^3 + #a#$", "", "Apakah suku tetap juga berganti tanda saat masukannya dibalik?"),
    ("$f(x) = |x| - #a#$", "", "Nilai mutlak memberi hasil yang sama untuk $x$ dan $-x$.")],
   steps=[S("Balik masukan", "f(-x)=(-x)^3-#a#(-x)=-x^3+#a#x", skill="b_eval_neg", ask="Apa yang terjadi pada tiap suku kubik dan linear?", why="Kedua pangkat ganjil membuat tanda kedua suku berubah."),
          S("Bandingkan keluaran", "f(-x)=-(x^3-#a#x)=-f(x)", ask="Bagaimana hubungannya dengan nilai awal?", why="Seluruh nilai berubah tanda. Tiga pilihan lain bahkan tidak bernilai nol di $x=0$.")],
   a="2..25")
q(r"$f$ fungsi genap dan $f(#a#) = #b#$. Berapa $f(-#a#)$?", "b",
   {"-b": ("", "Perubahan tanda keluaran itu sifat fungsi ganjil.")},
   steps=[S("Gunakan simetri", "f(-#a#)=f(#a#)", ask="Apa hubungan nilai di dua masukan berlawanan?", why="Pada grafik genap, titik yang saling mencerminkan terhadap sumbu-$y$ sama tinggi."),
          S("Baca nilai", l="f(-#a#) =", a="b", ask="Berapa tinggi yang diketahui?", why="Kedua masukan berjarak sama dari nol.")],
   a="2..6", b="3..9")

# ---------- polinom dan rasional ----------
node("c_end", "Perilaku ujung grafik polinom", "End behaviour of polynomials", "b_poly c_g_basic a_pow_neg", 4.0)
lesson("Untuk $x$ positif yang sangat besar, suku berpangkat tertinggi menentukan arah ujung grafik. Setelah pangkat tertinggi dikeluarkan, suku berpangkat lebih rendah menyumbang pecahan yang mendekati nol.",
       "ax^2-x^3=x^3(a/x-1)",
       trap="Koefisien besar bisa menunda perubahan arah, tetapi derajat lebih tinggi akhirnya menentukan.")
mc(r"Jika $x$ makin besar tanpa batas, nilai $#a#x^2 - x^3$", "makin negatif tanpa batas",
   [("makin positif tanpa batas", "", "Bandingkan kedua suku saat $x>#a#$."),
    ("mendekati $0$", "", "Faktorkan $x^2$. Apakah faktor sisanya mendekati nol?"),
    ("mendekati $#a#$", "", "Angka $#a#$ mengalikan $x^2$, bukan suku tetap.")],
   steps=[S("Faktorkan", "#a#x^2-x^3=x^2(#a#-x)", skill="b_fac_gcf", ask="Apa faktor bersama kedua suku?", why="Bentuk hasil kali memperlihatkan tanda seluruh ekspresi."),
          S("Periksa arah", r"x\to\infty\Rightarrow x^2(#a#-x)\to-\infty", ask="Bagaimana tanda dan besar kedua faktor untuk $x$ besar?", why="Faktor pertama positif dan membesar, sedangkan faktor kedua makin negatif tanpa batas.")],
   a=[3, 5, 8, 10, 50, 100, 1000])
mc(r"Jika $x$ makin besar tanpa batas, nilai $x^3 - #a#x^2$", "makin positif tanpa batas",
   [("makin negatif tanpa batas", "", "Periksa tanda suku kubik."),
    ("mendekati $0$", "", "Apakah selisihnya tetap kecil saat $x$ jauh melebihi $#a#$?"),
    ("mendekati $-#a#$", "", "Faktor $x^2$ juga berubah saat $x$ membesar.")],
   steps=[S("Faktorkan", "x^3-#a#x^2=x^2(x-#a#)", skill="b_fac_gcf", ask="Apa yang tersisa setelah $x^2$ dikeluarkan?", why="Selisih dalam kurung memperlihatkan kapan hasilnya positif."),
          S("Periksa arah", r"x\to\infty\Rightarrow x^2(x-#a#)\to\infty", ask="Bagaimana kedua faktor berubah untuk $x$ besar?", why="Keduanya positif dan membesar tanpa batas setelah $x$ melewati $#a#$.")],
   a=[3, 5, 8, 10, 50, 100, 1000])

node("c_mult", "Akar dan kelipatannya pada grafik", "Zeros and multiplicity", "c_intercept b_sign", 4.1)
lesson("Di dekat suatu akar, periksa pangkat faktor yang nol di sana. Faktor lain yang tidak nol mempertahankan tandanya di sekitar akar itu.",
       r"(x-a)^m:\quad m\ \text{ganjil}\Rightarrow\text{tanda berganti}",
       trap="Akar berkelipatan genap tetap menghasilkan titik pada sumbu-$x$.")
mc(r"Di $x = #a#$, grafik $y = (x - #a#)^2(x + #b#)$", "menyinggung sumbu-$x$ lalu berbalik",
   [("memotong sumbu-$x$", "", "Apakah kuadrat berubah tanda saat melewati nol?"),
    ("tidak menyentuh sumbu-$x$", "", "Masukkan $x=#a#$. Berapa nilai fungsi?"),
    ("punya asimtot tegak", "", "Polinom ini terdefinisi di $x=#a#$.")],
   steps=[S("Periksa faktor", r"(x-#a#)^2\ge0,\quad x+#b#>0\ \text{di dekat }#a#", skill="b_sign", ask="Faktor mana yang nol di $#a#$?", why="Faktor kuadrat bernilai positif di kedua sisi akar."),
          S("Baca perilaku", r"+\ \longrightarrow\ 0\ \longrightarrow\ +", ask="Apakah grafik menyeberangi sumbu?", why="Grafik mencapai nol lalu kembali ke sisi atas karena kedua faktor tetap positif di kiri dan kanan dekat akar.")],
   a="1..5", b="1..5")

node("c_poly_g", "Sketsa grafik polinom", "Sketching polynomials", "c_mult c_end", 4.3)
lesson("Tandai akar dari faktor polinom. Periksa apakah grafik melintasi sumbu di setiap akar, lalu cocokkan arah ujung kanan dengan tanda koefisien utama.",
       r"p(x)=ax(x-r)(x+r),\quad a\ne0",
       trap="Grafik $p$ dan $-p$ punya akar yang sama.")
mc(r"Mana grafik $y = #s:t[0]#(x - #r#)(x + #r#)$?", lambda p: plot([lambda x: p["t"][1] * x * (x * x - i(p, "r") ** 2)], w=150),
   [(lambda p: plot([lambda x: -p["t"][1] * x * (x * x - i(p, "r") ** 2)], w=150), "", "Akarnya cocok. Periksa tanda fungsi di kanan akar terbesar."),
    (lambda p: plot([lambda x: abs(p["t"][1]) * x * x * (x - i(p, "r"))], w=150), "", "Apakah grafik memotong sumbu di $x=-#r#$?"),
    (lambda p: plot([lambda x: (x * x - i(p, "r") ** 2) / 3], w=150), "", "Cek apakah grafik melalui titik asal.")],
   steps=[S("Cari akar", r"x=-#r#,\ 0,\ #r#", skill="c_mult", ask="Apa saja pembuat nol ketiga faktor?", why="Tiap akar muncul sekali, sehingga grafik melintasi sumbu di ketiganya."),
          S("Uji ujung kanan", r"x>#r#\Rightarrow (x-#r#)(x+#r#)>0", skill="b_sign", ask="Di sisi mana grafik berada setelah akar terbesar?", why="Kedua faktor dalam kurung positif. Ikuti tanda $#s:t[0]#$ untuk memilih arah yang sesuai.")],
   r=[2, 3], t=[("x", 1, 2), ("-x", -1, 2), (r"\dfrac{1}{4}x", .25, 3), (r"-\dfrac{1}{4}x", -.25, 3)], where="t[2]==r")

node("c_va", "Asimtot tegak dan lubang", "Vertical asymptotes and holes", "c_dom_fr b_rat_simp c_g_basic", 4.3)
lesson("Pada fungsi rasional, faktorkan dulu dan coret semua faktor bersama. Jika penyebut masih nol di titik terlarang, ada asimtot tegak. Jika tidak, ada lubang.",
       r" \frac{x^2-a^2}{x-a}=x+a,\quad x\ne a",
       trap="Mencoret faktor tidak mengembalikan titik yang hilang dari daerah asal.")
mc(r"Pada grafik $y = \dfrac{x^2 - #a*a#}{x - #a#}$, di $x = #a#$ terdapat", "lubang",
   [("asimtot tegak", "", "Apakah penyebut masih nol setelah disederhanakan?"),
    ("titik potong sumbu-$x$", "", "Untuk menjadi titik potong, fungsi harus terdefinisi di sana."),
    ("titik biasa", "", "Periksa penyebut pada rumus awal.")],
   steps=[S("Faktorkan pembilang", r"\frac{(x-#a#)(x+#a#)}{x-#a#}=x+#a#,\quad x\ne #a#", skill="b_fac_ds", ask="Faktor apa yang sama di atas dan bawah?", why="Selisih kuadrat memuat faktor yang sama dengan penyebut."),
          S("Periksa titik terlarang", r"(#a#,#2*a#)\ \text{berlubang}", ask="Tinggi berapa yang didekati saat $x$ mendekati $#a#$?", why="Garis mendekati tinggi $#2*a#$, tetapi fungsi asal tidak terdefinisi di titik itu.")],
   a="2..12")
mc(r"Asimtot tegak $y = \dfrac{x}{(x - #a#)(x + #b#)}$ adalah", "$x = #a#$ dan $x = -#b#$",
   [("$x = 0$", "", "Pada $x=0$ pembilang yang nol."),
    ("$x = -#a#$ dan $x = #b#$", "", "Masukkan kedua nilai itu ke faktor penyebut. Faktor mana yang nol?"),
    ("$y = 1$", "", "Asimtot tegak ditulis dengan $x$ tetap.")],
   steps=[S("Nolkan penyebut", "(x-#a#)(x+#b#)=0", skill="b_zero", ask="Apa pembuat nol tiap faktor?", why="Pembagian bisa tidak terdefinisi saat salah satu faktor nol."),
          S("Periksa pembilang", r"x=#a#,\quad x=-#b#", ask="Adakah faktor penyebut yang bisa dicoret?", why="Pembilang tak nol di kedua nilai itu, jadi besar hasil bagi tumbuh tanpa batas saat mendekatinya.")],
   a="1..5", b="1..5", where="a!=b")

node("c_ha", "Asimtot datar", "Horizontal asymptotes", "c_end b_rat_split c_va", 4.4)
lesson("Bagi pembilang dan penyebut dengan pangkat tertinggi penyebut. Saat $x$ membesar, suku dengan $x$ di penyebut saja mendekati nol.",
       r"\frac{ax^2+b}{cx^2+d}\to\frac ac\quad(c\ne0)",
       trap="Bandingkan derajat sebelum memakai perbandingan koefisien.")
q(r"Jika $x$ makin besar tanpa batas, $\dfrac{#a#x^2 + x}{#b#x^2 - 5}$ mendekati berapa?", "Rational(a,b)",
   {"0": ("", "Derajat pembilang dan penyebut sama. Apa yang tersisa setelah dibagi $x^2$?"),
    "-Rational(a,5)": ("", "Suku $-5$ menjadi $-5/x^2$. Bagaimana nilainya saat $x$ membesar?"),
    "-Rational(1,5)": ("", "Bandingkan kedua suku berpangkat tertinggi.")},
   steps=[S("Bagi dengan kuadrat", r"\frac{#a#+1/x}{#b#-5/x^2}", skill="b_rat_split", a="(a*x**2+x)/(b*x**2-5)", ask="Bagaimana bentuknya setelah setiap suku dibagi $x^2$?", why="Membagi atas dan bawah dengan faktor tak nol yang sama menjaga nilai pecahan."),
          S("Ambil limit", l=r"\lim_{x\to\infty}f(x) =", a="Rational(a,b)", ask="Suku mana yang masih tersisa?", why="Kedua pecahan kecil menuju nol dan penyebut menuju $#b#$ yang tak nol.")],
   a="2..9", b="2..9", where="a!=b")
q(r"Jika $x$ makin besar tanpa batas, $\dfrac{#a#x}{x^2 + #b#}$ mendekati berapa?", "0",
   {"a": ("", "Penyebut tumbuh lebih cepat. Coba bagi semua suku dengan $x^2$."),
    "Rational(a,b)": ("", "Konstanta $#b#$ juga harus dibagi $x^2$.")},
   steps=[S("Bagi dengan kuadrat", r"\frac{#a#/x}{1+#b#/x^2}", skill="b_rat_split", a="a*x/(x*x+b)", ask="Apa bentuk pembilang setelah dibagi $x^2$?", why="Pangkat $x$ di pembilang lebih rendah satu daripada di penyebut."),
          S("Ambil limit", r"\frac{#a#/x}{1+#b#/x^2}\to\frac01=0", a="0", ask="Ke mana nilai hasil bagi bergerak?", why="Pembilang menuju nol dan penyebut menuju satu.")],
   a="2..7", b="1..7")

node("c_oblique", "Asimtot miring", "Slant asymptotes", "c_ha b_pdiv", 4.7)
lesson("Pisahkan hasil bagi polinom dari suku sisa. Jika selisih kurva dengan garis menuju nol saat $x$ membesar, garis itu asimtot miringnya untuk gradien tak nol.",
       r"f(x)=mx+b+\frac{c}{x}\Rightarrow y=mx+b",
       trap="Suku tetap tidak hilang meskipun $x$ sangat besar.")
q(r"Berapa persamaan asimtot miring $y = \dfrac{x^2 #+a*x# + #b#}{x}$?", "x+a",
   {"x": ("", "Berapa hasil membagi $#a*x#$ dengan $x$?"),
    "x+a+b": ("b_rat_split", "Suku $#b#$ di pembilang juga dibagi $x$. Apa limitnya?")},
   steps=[S("Pisahkan pecahan", r"y=x#+a#+\frac{#b#}{x}", skill="b_rat_split", l="y =", a="x+a+b/x", ask="Apa hasil membagi tiap suku dengan $x$?", why="Penyebut yang sama dapat dibagikan ke semua suku pembilang."),
          S("Ambil bagian linear", l=r"y_{\rm asimtot} =", a="x+a", ask="Garis mana yang selisihnya dengan kurva mendekati nol?", why="Suku sisa $#b#/x$ menuju nol di kedua ujung grafik.")],
   labels=["$y =$"], a=[-6, -5, -4, -3, -2, 2, 3, 4, 5, 6], b="1..7")

node("c_rat_g", "Sketsa grafik fungsi rasional", "Sketching rational functions", "c_ha c_intercept b_sign", 4.7)
lesson("Cari asimtot tegak dan datar untuk membatasi pilihan. Lalu uji satu titik biasa untuk menentukan posisi cabang.",
       r" \frac{x}{x-a}=1+\frac a{x-a},\quad x\ne a",
       trap="Periksa tanda pada penyebut ketika mencari letak asimtot tegak.")
mc(r"Mana grafik $y = \dfrac{x}{x #+-a#}$?", lambda p: plot([lambda x: x / (x - i(p, "a"))], w=150, vlines=[i(p, "a")], hlines=[1]),
   [(lambda p: plot([lambda x: x / (x + i(p, "a"))], w=150, vlines=[-i(p, "a")], hlines=[1]), "", "Nilai $x$ mana yang menolkan $x#+-a#$?"),
    (lambda p: plot([lambda x: 1 / (x - i(p, "a"))], w=150, vlines=[i(p, "a")]), "", "Apakah grafik ini melalui titik asal?"),
    (lambda p: plot([lambda x: -x / (x - i(p, "a"))], w=150, vlines=[i(p, "a")], hlines=[-1]), "", "Cek tanda perbandingan koefisien utama.")],
   steps=[S("Cari asimtot tegak", r"x#+-a#=0\Rightarrow x=#a#", skill="c_va", ask="Di mana penyebut nol?", why="Pembilang tidak nol di sana, jadi tidak ada faktor yang bisa dicoret."),
          S("Cari asimtot datar", "y=1", skill="c_ha", ask="Berapa rasio koefisien utama?", why="Derajat sama dan kedua koefisien utama satu. Grafik juga melalui $(0,0)$.")],
   a=[-2, -1, 1, 2])

# ---------- pemodelan ----------
node("c_var", "Perbandingan lurus, terbalik, dan kuadrat", "Direct, inverse and square variation", "a_proportion b_formula c_fn_eval", 3.6)
lesson("Perhatikan apa yang tetap saat $x$ berubah. Jika $y$ berbanding terbalik dengan $x$, hasil kali keduanya tetap. Jika $y$ sebanding dengan $x^2$, faktor perubahan $x$ ikut dikuadratkan.",
       r"y=kx,\qquad y=k/x,\qquad y=kx^2",
       trap="Periksa jenis perbandingan sebelum mengalikan $y$ dengan faktor perubahan $x$.")
q(r"$y$ berbanding terbalik dengan $x$. Jika $x = #a#$ maka $y = #b*c#$. Berapa $y$ ketika $x = #a*c#$?", "b",
   {"b*c*c": ("a_proportion", "Itu untuk perbandingan lurus. Apakah hasil kali $xy$ tetap?"),
    "b*c": ("", "Jika $x$ berubah dan $y$ tetap, apa yang terjadi pada $xy$?")},
   steps=[S("Cari hasil kali", r"k=#a#\cdot #b*c#=#a*b*c#", l="k =", a="a*b*c", ask="Berapa nilai yang harus tetap?", why="Dari $y=k/x$, mengalikan kedua ruas dengan $x$ memberi $xy=k$."),
          S("Bagi dengan x", r"y=\frac{#a*b*c#}{#a*c#}=#b#", l="y =", a="b", ask="Berapa $y$ untuk $x$ yang baru?", why="Saat $x$ menjadi $#c#$ kali semula, $y$ dibagi $#c#$.")],
   a="2..5", b="3..7", c="2..4")
q(r"Luas lingkaran sebanding dengan kuadrat jari-jari. Jika jari-jari menjadi $#k#$ kali, luas menjadi berapa kali?", "k*k",
   {"k": ("", "Itu faktor perubahan panjang. Ada berapa faktor jari-jari dalam luas?"),
    "2*k": ("a_pow", "Pangkat dua berarti mengalikan faktor dengan dirinya sendiri.")},
   steps=[S("Ganti jari-jari", r"L_{\rm baru}=\pi(#k#r)^2", skill="d_circ", l=r"L_{\rm baru} =", a="pi*(k*r)**2", ask="Bagaimana luas setelah jari-jari berubah?", why=r"Kedua faktor $r$ pada $\pi r^2$ ikut berubah."),
          S("Bandingkan luas", r"\frac{\pi(#k#r)^2}{\pi r^2}=#k#^2=#k*k#", skill="b_exp_dist", a="k*k", ask="Berapa perbandingan luas baru dengan luas awal?", why=r"Faktor $\pi r^2$ sama di atas dan bawah.")],
   k="2..10")

node("c_model", "Menulis besaran sebagai fungsi satu variabel", "Writing a quantity as a function of one variable", "b_words_eq b_formula c_fn_expr d_area", 4.0)
lesson("Tulis rumus besaran yang dicari. Gunakan informasi lain untuk mengganti variabel yang belum diketahui.",
       r"K=2(p+x)\Rightarrow L=x(K/2-x)",
       trap="Pastikan semua panjang tetap positif.")
q(r"Persegi panjang berkeliling $#2*k#$ cm dan lebarnya $x$. Nyatakan luasnya dalam $x$.", "x*(k-x)",
   {"x*(2*k-x)": ("d_perim", "Keliling memuat dua panjang dan dua lebar. Berapa jumlah satu panjang dan satu lebar?"),
    "2*k*x": ("", "Luas adalah lebar kali panjang. Apakah keliling sama dengan panjang?")},
   work=work(vals={"p+x": "k", "p": "k-x", "L": "x*(k-x)"}),
   steps=[S("Bagi dua keliling", r"p+x=\frac{#2*k#}{2}=#k#", skill="d_perim", l="p+x =", a="k", ask="Berapa jumlah panjang dan lebar?", why="Sisi berhadapan pada persegi panjang sama panjang."),
          S("Nyatakan panjang", skill="b_formula", l="p =", a="k-x", ask="Jika lebarnya $x$, berapa panjangnya?", why="Kurangi jumlah tadi dengan lebar."),
          S("Kalikan kedua sisi", "L=x(#k#-x)", skill="d_area", l="L =", a="x*(k-x)", ask="Bagaimana menulis luas dengan $x$ saja?", why="Luas adalah panjang kali lebar. Keduanya positif untuk $0<x<#k#$.")],
   labels=["$L =$"], k="5..30")

node("c_model_c", "Kendala dan tujuan dalam soal optimasi", "Constraint and objective", "c_model d_surf b_exp_negx", 4.6)
lesson("Kendala harus tetap terpenuhi saat ukuran berubah. Gunakan kendala untuk menulis besaran yang ingin diperkecil atau diperbesar dalam satu variabel.",
       r"V=x^2h,\quad L=x^2+4xh\quad\text{(tanpa tutup)}",
       trap="Menghemat bahan tidak boleh mengurangi volume yang diminta.")
q(r"Kotak tanpa tutup dengan alas persegi bersisi $x$ harus bervolume $#v#$. Nyatakan luas bahannya hanya dalam $x$.", "x**2+4*v/x",
   {"2*x**2+4*v/x": ("d_surf", "Empat dinding sudah ada. Berapa bidang persegi jika kotak tanpa tutup?"),
    "x**2+4*v*x": ("b_formula", "Uji tinggi yang kamu pakai. Apakah $x^2h=#v#$ untuk setiap $x>0$?"),
    "x**2+v/x": ("d_surf", "Itu baru alas dan satu dinding. Berapa dinding yang diperlukan?")},
   work=work(vals={"x^2h": "v", "h": "v/x**2", "L": "x**2+4*v/x"}),
   steps=[S("Tulis kendala", "x^2h=#v#", skill="d_vol", l="x^2h =", a="v", ask="Apa hubungan tinggi $h$ dan sisi alas $x$?", why="Volume sama dengan luas alas kali tinggi. Nilainya ditetapkan sebesar $#v#$."),
          S("Tentukan tinggi", skill="b_formula", l="h =", a="v/x**2", ask="Bagaimana menyatakan tinggi dalam $x$?", why="Karena $x>0$, kedua ruas boleh dibagi luas alas $x^2$."),
          S("Hitung luas bahan", r"L=x^2+4xh=x^2+4x\frac{#v#}{x^2}", skill="d_surf", l="L =", a="x**2+4*v/x", ask="Bidang mana saja yang memakai bahan?", why="Ada satu alas dan empat dinding berukuran $x$ kali $h$."),
          S("Sederhanakan", skill="b_rat_cancel", l="L =", a="x**2+4*v/x", ask="Faktor apa yang bisa dicoret pada suku kedua?", why="Satu faktor $x$ habis dibagi sehingga tersisa $x$ di penyebut.")],
   labels=["$L =$"], form="any", v=[8, 9, 16, 18, 25, 32, 36, 50, 54, 108])
mc(r"“Kotak bervolume $#v#$ dibuat dengan bahan sesedikit mungkin.” Apa yang tetap, dan apa yang dibuat minimum?", "Volume tetap, luas permukaan minimum",
   [("Luas permukaan tetap, volume minimum", "", "Angka $#v#$ menyatakan volume yang wajib dipenuhi."),
    ("Keduanya dibuat minimum", "", "Jika volume dikurangi, apakah kotak masih memenuhi pesanan?"),
    ("Volume dan tinggi tetap", "", "Tinggi bisa berubah. Besaran apa yang mengukur kebutuhan bahan?")],
   msg="Kapasitas harus tetap $#v#$, sedangkan jumlah bahan ditentukan oleh luas bidang yang dibuat.",
   v=[8, 9, 16, 18, 25, 32, 36, 50, 54, 108])
