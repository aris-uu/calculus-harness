from dsl import *
from figs import *
import math

strand("D", "Geometri dan trigonometri", "Geometry and trigonometry")
i = lambda p, k: int(p[k])


def circle(pts, idx="t", lo=0, hi="2*pi", step="pi/12", at="pi/6", v="cos(t)", h="sin(t)"):
    """Unit circle with a radius to the point at angle t. pts: points that move with t."""
    r = dict(e="tan(t)*x", lo="(cos(t)-Abs(cos(t)))/2", hi="(cos(t)+Abs(cos(t)))/2", c=2)
    return dict(x=(-1.5, 1.5), y=(-1.5, 1.5), fns=[dict(e="sqrt(1-x**2)", c=1), dict(e="-sqrt(1-x**2)", c=1), r],
                pts=pts, vlines=[v] if v else (), hlines=[h] if h else (), sliders=[(idx, lo, hi, step, at)])


# ---------- geometri ----------
node("d_angles", "Jumlah sudut segitiga dan garis lurus", "Angles in triangles and on lines", "a_sub", 1.6)
lesson("Kalau ketiga sudut segitiga dipotong dan dijejerkan, hasilnya membentuk garis lurus. Jadi jumlahnya setengah putaran.",
       r"\alpha+\beta+\gamma=180^\circ",
       trap=r"$360^\circ$ adalah satu putaran penuh. Itu jumlah sudut segi empat.")
q(r"Dua sudut segitiga besarnya $#a#^\circ$ dan $#b#^\circ$. Berapa derajat sudut ketiga?", "180-a-b",
  {"360-a-b": ("", r"$360^\circ$ adalah satu putaran penuh. Berapa jumlah ketiga sudut segitiga?"),
   "a+b": ("", r"Itu jumlah dua sudut yang diketahui. Berapa lagi sampai $180^\circ$?")},
  steps=[S("Jumlahkan yang diketahui", l="#a#+#b# =", a="a+b", skill="a_add", ask="Berapa derajat yang sudah terpakai?", why="Sudut ketiga adalah sisa setelah dua sudut ini diambil."),
         S("Kurangkan dari 180", l="180-#a+b# =", a="180-a-b", skill="a_sub", ask=r"Berapa derajat lagi sampai $180^\circ$?", why="Ketiga sudut segitiga selalu membentuk setengah putaran.")],
  a=[30, 35, 40, 48, 55, 62, 70, 90, 100], b=[20, 25, 35, 41, 50, 57, 65])
q(r"Dua sudut berpelurus. Jika salah satunya $#a#^\circ$, berapa derajat sudut yang lain?", "180-a",
  {"90-a": ("", "Jumlah itu berlaku untuk dua sudut yang membentuk siku-siku."),
   "360-a": ("", "Keduanya membentuk setengah putaran.")},
  steps=[S("Lengkapi sudut lurus", r"\theta=180^\circ-#a#^\circ=#180-a#^\circ", l=r"\theta=", a="180-a", ask="Berapa besar sudut lurus?", why="Dua sudut berpelurus berjumlah 180 derajat.")],
  a=list(range(15, 90, 5)))


node("d_perim", "Keliling bangun datar", "Perimeter", "a_add a_mulfact", 1.4)
lesson("Keliling adalah panjang jalan menyusuri seluruh tepi. Pada persegi panjang, tiap ukuran muncul dua kali.",
       r"K=2(p+l)",
       trap="Keliling diukur dalam cm, luas dalam cm persegi. Keduanya menjawab pertanyaan yang berbeda.")
q(r"Berapa keliling persegi panjang berukuran $#a#$ cm kali $#b#$ cm (dalam cm)?", "2*a+2*b",
  {"a*b": ("d_area", "Itu luasnya. Keliling menjumlahkan panjang sisi-sisi yang dilalui."),
   "a+b": ("", "Itu baru dua sisi. Berapa sisi yang dilalui sampai kembali ke titik awal?")},
  steps=[S("Jumlahkan dua sisi", l="#a#+#b# =", a="a+b", skill="a_add", ask="Berapa panjang satu sisi mendatar ditambah satu sisi tegak?", why="Itu tepat separuh jalan mengelilingi persegi panjang."),
         S("Kalikan dua", l=r"2\times#a+b# =", a="2*a+2*b", skill="a_mulfact", ask="Berapa kali pasangan sisi itu dilalui?", why="Sisi yang berhadapan sama panjang.")],
  a="5..12", b="3..8", where="a!=b")
q(r"Keliling persegi panjang $#2*(a+b)#$ cm. Jika panjangnya $#a#$ cm, berapa sentimeter lebarnya?", "b",
  {"a+2*b": ("", "Ada dua sisi sepanjang $#a#$ cm. Sudahkah keduanya dikurangkan?"),
   "2*b": ("", "Ini jumlah panjang kedua sisi pendek.")},
  steps=[S("Bagi dua", l="p+l=", a="a+b", ask="Berapa setengah kelilingnya?", why="Satu pasang sisi panjang dan pendek membentuk setengah keliling."),
         S("Kurangi panjang", l="l=", a="b", ask="Berapa lebar yang tersisa?", why="Kurangi setengah keliling dengan panjang satu sisi.")],
  a="6..12", b="2..5")

node("d_area", "Luas persegi panjang dan segitiga", "Area of rectangles and triangles", "a_mulmulti a_fr_mul", 1.9)
lesson("Luas menghitung banyaknya persegi satuan di dalam bangun. Segitiga mengisi separuh persegi panjang dengan alas dan tinggi yang sama.",
       r"L_{\text{persegi panjang}}=pl,\qquad L_{\text{segitiga}}=\frac12at", fig=rtri("a", "t"),
       trap="Tinggi segitiga selalu tegak lurus dengan alasnya.")
q(r"Berapa luas segitiga dengan alas $#a#$ dan tinggi $#b#$?", "Rational(a*b,2)",
  {"a*b": ("", "Itu luas persegi panjang dengan alas dan tinggi yang sama. Segitiga mengisi berapa bagiannya?"),
   "a+b": ("", "Luas menghitung persegi satuan, jadi alas dan tinggi tidak dijumlahkan. Berapa isi persegi panjangnya?")},
  steps=[S("Hitung persegi panjangnya", l=r"#a#\times#b# =", a="a*b", skill="a_mulfact", ask="Berapa luas persegi panjang dengan alas dan tinggi itu?", why="Ada $#b#$ baris yang masing-masing berisi $#a#$ persegi satuan."),
         S("Ambil separuhnya", l=r"\frac12\times#a*b# =", a="Rational(a*b,2)", skill="a_fr_mul", ask="Berapa bagian yang ditempati segitiga?", why="Dua segitiga yang sama besar tepat menyusun bangun dengan luas alas kali tinggi.")],
  a="4..12", b="3..9")
q(r"Persegi panjang dengan luas $#a*b#$ m² memiliki lebar $#a#$ m. Berapa meter panjangnya?", "b",
  {"a*a*b": ("", "Jika hasilmu dikalikan lagi dengan lebar, apakah kembali ke luas semula?"),
   "a*b-a": ("", "Luas adalah hasil kali panjang dan lebar.")},
  steps=[S("Bagi dengan lebar", r"p=\frac{#a*b#}{#a#}=#b#", l="p=", a="b", ask="Operasi apa yang membalik perkalian?", why="Lebar kali panjang sama dengan luas.")],
  a="2..5", b="6..10")

node("d_area_comp", "Luas gabungan", "Composite area", "d_area", 2.1)
lesson("Lengkapi bangunnya menjadi persegi panjang utuh, lalu kurangi dengan potongan yang tidak ada. Memecahnya menjadi dua persegi panjang memberi hasil yang sama.",
       "L=pq-rs", fig=lshape("p", "q", "r", "s"),
       trap="Yang dikurangkan adalah luas potongan $rs$, bukan panjang $r$ dan $s$.")
q(r"Berapa luas bangun ini?", "a*b-c*d",
  {"a*b": ("", "Itu luas persegi panjang utuh. Apakah sudut kanan atasnya terisi?"),
   "a*b-c-d": ("", r"Yang hilang adalah persegi panjang kecil. Berapa luas potongan berukuran $#c#$ kali $#d#$?")},
  fig=lambda p: lshape(*[i(p, k) for k in "abcd"]),
  work=work(vals={r"#a#\times#b#": "a*b", r"#c#\times#d#": "c*d", "L": "a*b-c*d"}),
  steps=[S("Hitung bangun utuh", l=r"#a#\times#b# =", a="a*b", ask="Berapa luasnya kalau sudut yang hilang diisi?", why="Persegi panjang utuh lebih mudah dihitung daripada bentuk L."),
         S("Hitung potongan", l=r"#c#\times#d# =", a="c*d", ask="Berapa luas sudut yang hilang?", why="Potongannya juga persegi panjang."),
         S("Kurangkan", "L=#a*b#-#c*d#=#a*b-c*d#", "a_sub", l="L =", a="a*b-c*d", ask="Berapa yang tersisa?", why="Cek dengan memotong bentuk L menjadi dua persegi panjang. Jumlah luasnya harus sama.")],
  a=[8, 9, 10, 12], b=[6, 7, 8, 9], c=[3, 4, 5], d=[2, 3])
q(r"Dari karton persegi bersisi $#a#$ cm dipotong satu persegi bersisi $#b#$ cm di sudutnya. Berapa luas sisanya dalam cm²?", "a*a-b*b",
  {"(a-b)**2": ("", "Dua sisi karton yang berseberangan dengan sudut potongan masih utuh."),
   "a*a+b*b": ("", "Setelah dipotong, luas harus lebih kecil daripada luas semula.")},
  steps=[S("Hitung kedua luas", r"L_1=#a*a#,\quad L_2=#b*b#", "d_area", ask="Berapa luas setiap persegi?", why="Luas persegi sama dengan kuadrat sisi."),
         S("Buang potongan", l="L=", a="a*a-b*b", ask="Berapa luas yang tersisa?", why="Kurangkan luas potongan satu kali.")],
  a="6..11", b="2..5")

node("d_circ", "Keliling dan luas lingkaran", "Circumference and area of a circle", "a_pow d_area", 2.2)
lesson(r"Keliling dibagi diameter menghasilkan bilangan yang sama untuk semua lingkaran, yaitu $\pi$. Luasnya sebanding dengan kuadrat jari-jari.",
       r"K=\pi d=2\pi r,\qquad L=\pi r^2",
       trap="Kalau bingung memilih rumus, lihat satuannya. $r^2$ memberi luas, $2r$ memberi panjang.")
q(r"Berapa luas lingkaran berjari-jari $#r#$? Tulis dalam $\pi$.", "pi*r**2",
  {"2*pi*r": ("", "Itu kelilingnya. Rumus mana yang memberi satuan luas?"),
   "pi*2*r**2": ("", "Bagian $#r#^2$ sudah ada. Faktor $2$ berasal dari rumus keliling.")},
  steps=[S("Kuadratkan jari-jari", l="#r#^2 =", a="r**2", skill="a_pow", ask=r"Berapa $#r#\times#r#$?", why="Hanya jari-jari yang dikuadratkan."),
         S("Kalikan pi", l="L =", a="pi*r**2", ask="Berapa luasnya dalam $\\pi$?", why=r"Lingkaran memuat sekitar $3{,}14$ persegi yang sisinya sepanjang jari-jari.")],
  r="3..15")
q(r"Berapa keliling lingkaran berdiameter $#d#$? Tulis dalam $\pi$.", "pi*d",
  {"2*pi*d": ("", r"Rumus $2\pi r$ memakai jari-jari. Berapa jari-jari lingkaran ini?"),
   "pi*Rational(d*d,4)": ("", "Itu luasnya. Yang ditanya panjang garis tepinya.")},
  steps=[S("Cari jari-jari", l=r"r =", a="Rational(d,2)", skill="a_divfact", ask="Berapa setengah dari diameter?", why="Diameter melewati pusat, jadi panjangnya dua jari-jari."),
         S("Hitung keliling", r"K=2\pi\times#d/2#=#pi*d#", l="K =", a="pi*d", ask=r"Berapa $2\pi r$?", why=r"Dua jari-jari sama dengan diameter, jadi $\pi d$ langsung memberi hasil yang sama.")],
  d=[6, 8, 10, 12, 14, 16, 18, 20, 24, 30])

node("d_pyth", "Teorema Pythagoras", "Pythagorean theorem", "a_sqrt a_neg_add b_eq1", 2.6)
lesson("Pada segitiga siku-siku, kuadrat sisi miring sama dengan jumlah kuadrat dua sisi lainnya. Sisi miring adalah sisi terpanjang, di depan sudut siku-siku.",
       "a^2+b^2=c^2", fig=rtri("a", "b", "c"),
       trap=r"$\sqrt{a^2+b^2}$ tidak sama dengan $a+b$. Untuk $3$ dan $4$ hasilnya $5$, bukan $7$.")
q(r"Berapa panjang sisi miringnya?", "sqrt(a*a+b*b)",
  {"a+b": ("b_rad_sum", "Itu panjang jalan memutar lewat dua sisi siku-siku. Sisi miring adalah jalan pintasnya, jadi harus lebih pendek."),
   "a*a+b*b": ("", "Itu kuadrat sisi miring. Bilangan apa yang kuadratnya $#a*a+b*b#$?")},
  fig=lambda p: rtri(i(p, "a"), i(p, "b"), "?"),
  steps=[S("Jumlahkan kuadrat", "c^2=#a#^2+#b#^2=#a*a+b*b#", "a_pow", l="c^2 =", a="a*a+b*b", ask="Berapa jumlah kuadrat kedua sisi siku-siku?", why="Kedua sisi yang mengapit sudut siku-siku diketahui, dan yang dicari sisi miringnya."),
         S("Ambil akar", l="c =", a="sqrt(a*a+b*b)", skill="a_sqrt", ask="Berapa panjang yang kuadratnya $#a*a+b*b#$?", why="Panjang selalu positif, jadi hanya akar positif yang dipakai.")],
  a=[4, 8, 12, 2, 3], b=[3, 6, 5, 1, 2], where="a>b")
q(r"Berapa panjang alasnya?", "sqrt(c*c-b*b)",
  {"sqrt(c*c+b*b)": ("", "Sisi miring $#c#$ adalah sisi terpanjang. Apakah alasmu lebih pendek dari itu?"),
   "c-b": ("b_rad_sum", "Coba cek: apakah $#c-b#^2+#b#^2$ sama dengan $#c#^2$?")},
  fig=lambda p: rtri("?", i(p, "b"), i(p, "c")),
  steps=[S("Kurangkan kuadrat", "a^2=#c#^2-#b#^2=#c*c-b*b#", "b_eq1", l="a^2 =", a="c*c-b*b", ask="Berapa kuadrat alasnya?", why="Dari $a^2+#b#^2=#c#^2$, kurangi kedua ruas dengan $#b#^2$."),
         S("Ambil akar", l="a =", a="sqrt(c*c-b*b)", skill="a_sqrt", ask="Berapa panjang yang kuadratnya $#c*c-b*b#$?", why="Hasilnya harus lebih pendek dari sisi miring.")],
  b="2..15", c="3..17", where="(c,b) in ((5,3),(5,4),(13,5),(13,12),(10,6),(10,8),(17,8),(17,15),(15,9),(15,12),(4,2),(3,2),(6,3),(7,3))")

node("d_sim", "Segitiga sebangun", "Similar triangles", "a_proportion d_area", 2.6)
lesson("Segitiga sebangun punya bentuk yang sama dengan ukuran berbeda. Semua sisinya dikalikan dengan faktor yang sama.",
       r"\frac{y}{b}=\frac{c}{a}", fig=similar("a", "b", "c", "y"),
       trap="Pasangkan sisi yang letaknya sama: alas dengan alas, tinggi dengan tinggi.")
q(r"Kedua segitiga sebangun. Berapa panjang $y$?", "Rational(b*c,a)",
  {"b+c-a": ("a_proportion", "Alasnya memang bertambah $#c-a#$, tetapi bentuk yang sama menuntut perkalian. Alasnya menjadi berapa kali lipat?"),
   "Rational(a*c,b)": ("", "Pasangkan alas dengan alas dan tinggi dengan tinggi. Sisi mana pada segitiga kecil yang seletak dengan $y$?")},
  fig=lambda p: similar(i(p, "a"), i(p, "b"), i(p, "c"), "y"),
  steps=[S("Cari faktor skala", l=r"\frac{#c#}{#a#} =", a="Rational(c,a)", skill="a_ratio", ask="Alasnya menjadi berapa kali lipat?", why="Kedua alas diketahui, jadi faktornya bisa dihitung dari sana."),
         S("Kalikan tinggi", r"y=#b#\times#Rational(c,a)#=#b*c/a#", "a_proportion", l="y =", a="Rational(b*c,a)", ask="Berapa tinggi setelah diperbesar dengan faktor yang sama?", why="Tinggi berubah dengan faktor yang sama seperti alas.")],
  a=[2, 3, 4, 6], b=[3, 5, 7], c=[8, 9, 12, 18], where="a!=b and (b*c)%a==0")
mc(r"Setiap sisi sebuah segitiga diperbesar menjadi $#k#$ kali semula. Luas segitiga yang baru menjadi berapa kali luas semula?",
   r"$#k*k#$ kali", [(r"$#k#$ kali", "", "Selain alas, tingginya juga berubah."),
                     (r"$#k**3#$ kali", "", "Ada berapa ukuran panjang yang dikalikan untuk menghitung luas?")],
   msg=r"Alas dan tinggi masing-masing menjadi $#k#$ kali semula, sehingga luas dikalikan $#k#^2$.", k="2..9")

node("d_sim_var", "Kesebangunan dengan variabel", "Similar triangles with variables", "d_sim b_formula", 3.6)
lesson("Air di dalam kerucut membentuk kerucut kecil yang sebangun dengan wadahnya. Jadi perbandingan jari-jari dan tinggi sama di setiap ketinggian air.",
       r"\frac rh=\frac RH\implies r=\frac RH\,h",
       trap="$R$ dan $H$ milik wadah dan nilainya tetap. $r$ dan $h$ milik air dan berubah bersama.")
q(r"Kerucut terbalik bertinggi $#H#$ dan berjari-jari $#R#$ berisi air setinggi $h$. Nyatakan jari-jari permukaan air $r$ dalam $h$.", "Rational(R,H)*h",
  {"Rational(H,R)*h": ("", "Coba $h=#H#$, saat kerucut penuh. Apakah rumusmu memberi $r=#R#$?"),
   "h-(H-R)": ("a_proportion", "Coba $h=0$, saat kerucut kosong. Berapa jari-jari yang diberikan rumusmu?")},
  labels=["$r =$"],
  steps=[S("Bandingkan jari-jari dan tinggi", r"\frac{r}{h}=\frac{#R#}{#H#}=#Rational(R,H)#", "d_sim", l=r"\frac{r}{h} =", a="Rational(R,H)", ask="Berapa jari-jari dibagi tinggi untuk wadahnya?", why="Kerucut air dan wadahnya sebangun, jadi hasil baginya sama."),
         S("Bebaskan r", l="r =", a="Rational(R,H)*h", skill="b_formula", ask="Dengan apa kedua ruas dikalikan?", why="Mengalikan dengan $h$ menyisakan $r$ di kiri. Cek: saat $h=#H#$ hasilnya $#R#$.")],
  H=[6, 8, 10, 12], R=[2, 3, 4, 5], where="R*2<=H")
q(r"Tiang tegak setinggi $#a#$ m memiliki bayangan sepanjang $#b#$ m. Pada saat yang sama di tanah datar, pohon tegak memiliki bayangan sepanjang $x$ m. Nyatakan tinggi pohon $h$ dalam meter sebagai fungsi $x$.", "a*x/b",
  {"b*x/a": ("", r"Coba $x=#b#$. Tinggi pohon seharusnya sama dengan tinggi tiang."),
   "a*x": ("", "Perbandingannya memakai tinggi dan panjang bayangan tiang.")},
  steps=[S("Samakan rasio", r"\frac{h}{x}=\frac{#a#}{#b#}", "d_sim", ask="Sisi mana yang bersesuaian?", why="Sinar matahari membentuk sudut yang sama dengan tanah."),
         S("Isolasi tinggi", l="h=", a="a*x/b", ask="Apa yang menghilangkan penyebut di kiri?", why="Kalikan kedua ruas dengan panjang bayangan pohon.")],
  labels=["$h=$"], a="2..7", b="2..6", where="a!=b")

node("d_vol", "Volume balok dan prisma", "Volume of boxes and prisms", "d_area a_pow", 2.0)
lesson("Luas alas menyatakan isi satu lapisan setinggi satu satuan. Tingginya menyatakan banyaknya lapisan.",
       r"V=L_{\text{alas}}\cdot h",
       trap="Alas persegi bersisi $a$ luasnya $a^2$, jadi volumenya $a^2h$.")
q(r"Sebuah kotak beralas persegi bersisi $#a#$ dan bertinggi $#h#$. Berapa volumenya?", "a*a*h",
  {"4*a*h": ("", "Itu luas keempat sisi tegaknya. Volume dimulai dari luas alas."),
   "a*h": ("", "Itu luas satu sisi tegak. Berapa luas alasnya?")},
  steps=[S("Hitung luas alas", l="#a#^2 =", a="a*a", skill="d_area", ask="Berapa luas persegi bersisi $#a#$?", why="Itu juga banyaknya kubus satuan di lapisan paling bawah."),
         S("Kalikan tinggi", l=r"#a*a#\times#h# =", a="a*a*h", skill="a_mulmulti", ask="Berapa isi semua lapisan?", why="Ada $#h#$ lapisan yang sama.")],
  a="3..6", h="4..9", where="a!=4")
q(r"Prisma tegak setinggi $#h#$ cm memiliki alas segitiga dengan panjang alas $#a#$ cm dan tinggi $#2*b#$ cm. Berapa volumenya dalam cm³?", "a*b*h",
  {"2*a*b*h": ("d_area", "Penampang alasnya segitiga. Periksa faktor setengah."),
   "a*b": ("", "Ini luas satu penampang. Berapa tinggi prismanya?")},
  steps=[S("Hitung luas alas", r"A=\tfrac12\cdot #a#\cdot #2*b#=#a*b#", "d_area", l="A=", a="a*b", ask="Tinggi mana yang diukur dalam bidang alas?", why="Panjang alas dan tinggi segitiga menentukan luas penampang."),
         S("Kalikan tinggi prisma", l="V=", a="a*b*h", ask="Seberapa jauh alas diperpanjang?", why="Penampang yang sejajar alas sama luasnya di setiap ketinggian.")],
  a="3..8", b="2..5", h="3..8", where="h!=2*b")

node("d_vol_cyl", "Volume tabung, kerucut, dan bola", "Volume of cylinders, cones, spheres", "d_vol d_circ a_fr_mul", 2.8)
lesson("Volume tabung adalah luas alas lingkaran dikali tinggi. Kerucut dengan alas dan tinggi yang sama mengisi sepertiganya. Bola memakai pangkat tiga jari-jari.",
       r"V_{\text{tabung}}=\pi r^2h,\quad V_{\text{kerucut}}=\tfrac13\pi r^2h,\quad V_{\text{bola}}=\tfrac43\pi r^3", ex=2,
       trap="Hanya jari-jari yang dipangkatkan, bukan tingginya.")
q(r"Berapa volume tabung berjari-jari $#r#$ dan bertinggi $#h#$? Tulis dalam $\pi$.", "pi*r**2*h",
  {"2*pi*r*h": ("", "Itu luas selimutnya. Volume dimulai dari luas alas."),
   "pi*r*h": ("", "Cek luas alasnya. Berapa kali jari-jari muncul dalam luas lingkaran?")},
  steps=[S("Hitung luas alas", l=r"\pi\cdot#r#^2 =", a="pi*r**2", skill="d_circ", ask="Berapa luas lingkaran alasnya?", why="Tabung tersusun dari lapisan lingkaran yang sama."),
         S("Kalikan tinggi", l="V =", a="pi*r**2*h", skill="d_vol", ask="Berapa isi semua lapisan?", why="Tingginya $#h#$, jadi luas alas dikali $#h#$.")],
  r="3..6", h="4..9")
q(r"Berapa volume kerucut berjari-jari $#r#$ dan bertinggi $#h#$? Tulis dalam $\pi$.", "pi*r**2*Rational(h,3)",
  {"pi*r**2*h": ("", "Itu volume tabung dengan alas dan tinggi yang sama. Kerucut mengisi berapa bagiannya?"),
   "pi*r**2*Rational(h,2)": ("", "Separuh berlaku untuk segitiga. Satu tabung diisi oleh tiga kerucut.")},
  work=work(vals={r"L_{\text{alas}}": "pi*r**2", r"V_{\text{tabung}}": "pi*r**2*h", "V": "pi*r**2*Rational(h,3)"}),
  steps=[S("Hitung luas alas", l=r"L_{\text{alas}} =", a="pi*r**2", skill="d_circ", ask="Berapa luas lingkaran alasnya?", why="Alasnya sama dengan alas tabung."),
         S("Hitung tabungnya", l=r"V_{\text{tabung}} =", a="pi*r**2*h", skill="d_vol", ask="Berapa volume tabung dengan alas dan tinggi itu?", why="Tabung ini memuat kerucut yang ditanya."),
         S("Ambil sepertiga", l="V =", a="pi*r**2*Rational(h,3)", skill="a_fr_mul", ask="Berapa bagian tabung yang diisi kerucut?", why="Kerucut makin menyempit ke atas. Tepat tiga kerucut mengisi satu tabung.")],
  r="2..5", h=[3, 6, 9, 12])
mc(r"Rumus volume bola berjari-jari $r$ adalah", r"$\frac{4}{3}\pi r^3$",
   [(r"$4\pi r^2$", "", "Itu luas permukaannya. Pangkat berapa yang memberi satuan volume?"),
    (r"$\frac{1}{3}\pi r^3$", "", "Itu volume kerucut berjari-jari $r$ dan bertinggi $r$. Bola jauh lebih besar."),
    (r"$\frac{4}{3}\pi r^2$", "", "Faktor $\\frac43$ sudah sesuai. Satuan apa yang dihasilkan $r^2$?")],
   msg=r"Bola mengisi dua pertiga tabung terkecil yang memuatnya: $\frac23\cdot\pi r^2\cdot2r=\frac43\pi r^3$.")
q(r"Berapa volume bola berjari-jari $#r#$? Tulis dalam $\pi$.", "Rational(4*r**3,3)*pi",
  {"4*r**3*pi": ("a_fr_mul", "Pangkat tiganya sudah benar. Masih ada pembagian dengan $3$."),
   "Rational(4*r**2,3)*pi": ("a_pow", "Itu memakai $#r#^2$. Rumusnya meminta tiga faktor $#r#$."),
   "4*r*pi": ("a_pow", r"Cek arti $#r#^3$. Apakah sama dengan $#r#\times3$?")},
  steps=[S("Pangkatkan jari-jari", l="#r#^3 =", a="r**3", skill="a_pow", ask=r"Berapa $#r#\times#r#\times#r#$?", why="Pangkat dihitung sebelum perkalian lain."),
         S("Kalikan pecahannya", r"V=\frac43\pi\cdot#r**3#=#4*r**3*pi/3#", "a_fr_mul", l="V =", a="Rational(4*r**3,3)*pi", ask=r"Berapa $\frac43$ dari $#r**3#$?", why="Kalau bisa, bagi dengan $3$ dulu supaya angkanya kecil.")],
  r=[1, 2, 3, 6, 9])

node("d_surf", "Luas permukaan kotak dan tabung", "Surface area", "d_vol d_circ d_perim", 2.7)
lesson("Buka bangunnya menjadi bidang datar, lalu jumlahkan luas setiap bagian. Selimut tabung terbuka menjadi persegi panjang yang lebarnya keliling alas.",
       r"L_{\text{tanpa tutup}}=a^2+4ah,\qquad L_{\text{selimut}}=2\pi rh",
       trap="Baca soalnya dulu: dengan tutup, tanpa tutup, atau hanya selimutnya?")
q(r"Kotak tanpa tutup beralas persegi bersisi $#a#$ dan bertinggi $#h#$. Berapa luas permukaannya?", "a*a+4*a*h",
  {"2*a*a+4*a*h": ("", "Itu kotak yang punya tutup. Berapa persegi yang tersisa kalau tutupnya dilepas?"),
   "a*a*h": ("d_vol", "Itu volumenya. Luas permukaan menghitung bahan untuk dinding dan alasnya.")},
  work=work(vals={r"L_{\text{alas}}": "a*a", r"L_{\text{dinding}}": "4*a*h", "L": "a*a+4*a*h"}),
  steps=[S("Hitung alas", l=r"L_{\text{alas}} =", a="a*a", skill="d_area", ask="Berapa luas alas perseginya?", why="Karena tanpa tutup, persegi ini hanya dihitung sekali."),
         S("Hitung dinding", r"L_{\text{dinding}}=4\times#a#\times#h#=#4*a*h#", "d_area", l=r"L_{\text{dinding}} =", a="4*a*h", ask="Berapa luas keempat sisi tegaknya?", why="Tiap dinding berukuran $#a#$ kali $#h#$."),
         S("Jumlahkan", l="L =", a="a*a+4*a*h", skill="a_add", ask="Berapa luas semua bagian?", why="Hanya ada lima bagian: satu alas dan empat dinding.")],
  a="2..5", h="3..8", where="a!=4 and a!=h")
q(r"Berapa luas selimut tabung berjari-jari $#r#$ dan bertinggi $#h#$? Tulis dalam $\pi$.", "2*pi*r*h",
  {"pi*r**2*h": ("", "Itu volumenya. Bayangkan selimutnya dibuka menjadi persegi panjang."),
   "pi*r*h": ("", "Lebar selimut yang dibuka adalah keliling alas. Berapa keliling lingkaran berjari-jari $#r#$?")},
  steps=[S("Cari lebar selimut", l=r"2\pi\cdot#r# =", a="2*pi*r", skill="d_circ", ask="Berapa keliling alasnya?", why="Tepi selimut melingkari alas tepat satu kali."),
         S("Kalikan tinggi", l="L =", a="2*pi*r*h", skill="d_area", ask="Berapa luas persegi panjang yang terbentuk?", why="Tinggi persegi panjang itu sama dengan tinggi tabung.")],
  r="3..6", h="4..9")

# ---------- radian ----------
node("d_rad", "Mengubah derajat dan radian", "Degrees and radians", "d_circ a_fr_simp a_proportion", 3.0)
lesson(r"Satu radian adalah sudut yang panjang busurnya sama dengan jari-jari. Setengah keliling panjangnya $\pi$ jari-jari, jadi setengah putaran sama dengan $\pi$ radian.",
       r"180^\circ=\pi\text{ rad}",
       trap=r"$\pi$ radian baru setengah putaran. Satu putaran penuh adalah $2\pi$.")
q(r"Ubah $#d#^\circ$ ke radian. Tulis dalam $\pi$.", "pi*Rational(d,180)",
  {"pi*Rational(d,90)": ("", r"Coba ubah $180^\circ$ dengan cara yang sama. Apakah hasilnya $\pi$?"),
   "Rational(d,180)": ("", r"Pecahannya sudah benar. Setengah putaran bernilai $\pi$ radian, bukan $1$.")},
  steps=[S("Bandingkan dengan 180", l=r"\frac{#d#}{180} =", a="Rational(d,180)", skill="a_fr_simp", ask="Sudut ini berapa bagian dari setengah putaran?", why=r"Patokannya $180^\circ=\pi$ radian."),
         S("Kalikan pi", l=r"\frac{#d#}{180}\pi =", a="pi*Rational(d,180)", skill="a_proportion", ask=r"Berapa bagian itu dari $\pi$?", why="Derajat dan radian mengukur sudut yang sama, jadi perbandingannya tetap.")],
  d=[30, 45, 60, 90, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330])
q(r"Ubah $\dfrac{#a#\pi}{#b#}$ radian ke derajat.", "Rational(a*180,b)",
  {"Rational(a*360,b)": ("", r"Itu memakai $\pi=360^\circ$. Berapa derajat setengah putaran?")},
  steps=[S("Ganti pi", l=r"180\div#b# =", a="Rational(180,b)", skill="a_divlong", ask=r"Berapa derajat $\frac{\pi}{#b#}$?", why=r"$\pi$ radian sama dengan $180^\circ$."),
         S("Kalikan pembilang", l=r"#a#\times#180/b# =", a="Rational(a*180,b)", skill="a_mulmulti", ask="Ada berapa sudut seperti itu?", why=r"$\frac{#a#\pi}{#b#}$ berisi $#a#$ kali $\frac{\pi}{#b#}$.")],
  a=[2, 3, 5, 7, 11], b=[2, 3, 4, 5, 6, 12], where="gcd(a,b)==1")

node("d_arc", "Panjang busur dan luas juring", "Arc length and sector area", "d_rad", 3.3)
lesson("Dalam radian, besar sudut langsung menyatakan panjang busur dalam satuan jari-jari. Juring mengambil bagian yang sama dari luas lingkaran.",
       r"s=r\theta,\qquad L=\frac12r^2\theta",
       trap=r"Kedua rumus hanya berlaku kalau $\theta$ dalam radian.")
q(r"Berapa panjang busur lingkaran berjari-jari $#r#$ dengan sudut pusat $\dfrac{\pi}{#b#}$? Tulis dalam $\pi$.", "pi*Rational(r,b)",
  {"pi*Rational(r*r,2*b)": ("", "Itu luas juringnya. Yang ditanya panjang lengkungnya."),
   "2*pi*Rational(r,b)": ("", r"Itu $\frac1{#b#}$ dari keliling penuh. Sudutnya $\frac1{#b#}$ dari putaran penuh atau setengah putaran?")},
  steps=[S("Cari bagian putaran", r"\frac{\pi}{#b#}\div2\pi=\frac{1}{#2*b#}", "a_fr_div", l=r"\frac{\pi}{#b#}\div2\pi =", a="Rational(1,2*b)", ask="Sudut itu berapa bagian dari satu putaran?", why=r"Satu putaran penuh adalah $2\pi$ radian."),
         S("Ambil bagian keliling", r"s=\frac{1}{#2*b#}\cdot2\pi\cdot#r#=#pi*r/b#", "d_circ", l="s =", a="pi*Rational(r,b)", ask="Berapa bagian itu dari keliling?", why=r"Hasilnya sama dengan $r\theta$, jadi lain kali bisa langsung dikalikan.")],
  r=[3, 5, 6, 8, 9, 10, 12, 15, 18], b=[2, 3, 4, 6])
q(r"Berapa luas juring berjari-jari $#r#$ dengan sudut pusat $#t#$ radian?", "Rational(r*r*t,2)",
  {"r*t": ("", "Itu panjang busurnya. Luas memerlukan kuadrat jari-jari."),
   "r*r*t": ("", r"Cek dengan satu putaran, $\theta=2\pi$. Rumusmu memberi $2\pi r^2$. Berapa luas lingkaran sebenarnya?")},
  steps=[S("Kuadratkan jari-jari", l="#r#^2 =", a="r*r", skill="a_pow", ask="Berapa kuadrat jari-jarinya?", why="Luas sebanding dengan kuadrat jari-jari."),
         S("Kalikan setengah sudut", r"L=\frac12\cdot#r*r#\cdot#t#=#r*r*t/2#", l="L =", a="Rational(r*r*t,2)", ask=r"Berapa $\frac12r^2\theta$?", why=r"Bagian lingkaran yang diambil $\frac{\theta}{2\pi}$, dan $\frac{\theta}{2\pi}\cdot\pi r^2=\frac12r^2\theta$.")],
  r=[2, 4, 6, 8, 10, 12], t=[1, 2, 3, 4], where="r*t!=8 or r!=2")

# ---------- segitiga siku-siku ----------
node("d_ratio", "Sinus, cosinus, tangen pada segitiga siku-siku", "Right-triangle ratios", "d_pyth d_sim a_ratio", 3.0)
lesson("Semua segitiga siku-siku dengan sudut lancip yang sama saling sebangun. Karena itu perbandingan sisinya hanya bergantung pada sudut, bukan pada ukuran segitiganya.",
       r"\sin\theta=\frac{\text{depan}}{\text{miring}},\quad\cos\theta=\frac{\text{samping}}{\text{miring}},\quad\tan\theta=\frac{\text{depan}}{\text{samping}}",
       fig=rtri("samping", "depan", "miring", "θ"),
       trap="Depan dan samping ditentukan oleh sudut yang dipilih. Untuk sudut lancip yang lain, keduanya bertukar.")
q(r"Berapa $\sin\theta$?", "Rational(b,c)",
  {"Rational(a,c)": ("", r"Itu $\cos\theta$. Sisi mana yang berhadapan dengan $\theta$?"),
   "Rational(b,a)": ("", r"Itu $\tan\theta$. Penyebut sinus adalah sisi miring.")},
  fig=lambda p: rtri(i(p, "a"), i(p, "b"), i(p, "c"), "θ"),
  steps=[S("Kenali sisinya", r"\text{depan}=#b#,\quad\text{miring}=#c#", ask=r"Sisi mana yang tidak menyentuh $\theta$, dan mana yang terpanjang?", why=r"Sisi depan ada di seberang $\theta$. Sisi miring ada di seberang sudut siku-siku."),
         S("Bentuk perbandingan", l=r"\sin\theta =", a="Rational(b,c)", ask="Mana yang menjadi pembilang?", why="Sisi miring paling panjang, jadi hasilnya selalu kurang dari $1$.")],
  a=[3, 4, 5, 6, 7, 8, 12, 15, 24], b=[3, 4, 5, 6, 7, 8, 12, 15, 24], c=[5, 10, 13, 17, 25], where="a*a+b*b==c*c")
q(r"Berapa $\tan\theta$?", "Rational(b,a)",
  {"Rational(a,b)": ("", "Pecahannya terbalik. Sisi depan yang menjadi pembilang."),
   "Rational(b,c)": ("", r"Itu $\sin\theta$. Tangen tidak memakai sisi miring.")},
  fig=lambda p: rtri(i(p, "a"), i(p, "b"), i(p, "c"), "θ"),
  steps=[S("Kenali sisinya", r"\text{depan}=#b#,\quad\text{samping}=#a#", ask=r"Dua sisi mana yang mengapit sudut siku-siku?", why=r"Sisi samping menyentuh $\theta$ tetapi bukan sisi miring."),
         S("Bentuk perbandingan", l=r"\tan\theta =", a="Rational(b,a)", ask="Mana yang menjadi pembilang?", why="Tangen mengukur kemiringan: naik dibagi mendatar.")],
  a=[3, 4, 5, 6, 7, 8, 12, 15, 24], b=[3, 4, 5, 6, 7, 8, 12, 15, 24], c=[5, 10, 13, 17, 25], where="a*a+b*b==c*c")

node("d_solve", "Mencari sisi dengan perbandingan trigonometri", "Solving right triangles", "d_ratio b_formula d_special", 3.5)
lesson("Pilih perbandingan yang memuat sisi yang diketahui dan sisi yang dicari. Setelah itu bebaskan sisi yang dicari seperti pada persamaan biasa.",
       r"\sin\theta=\frac{\text{depan}}{\text{miring}}\implies\text{depan}=\text{miring}\cdot\sin\theta",
       trap="Cek ukurannya. Sisi siku-siku selalu lebih pendek dari sisi miring.")
q(r"Berapa tinggi segitiga ini?", "Rational(c,2)",
  {"c*sqrt(3)/2": ("d_special", r"Itu alasnya, yang memakai $\cos30^\circ$. Tinggi ada di depan sudut $30^\circ$."),
   "2*c": ("", "Sisi miringnya $#c#$. Bisakah tinggi melebihi sisi terpanjang?")},
  fig=lambda p: rtri("", "?", i(p, "c"), "30°"),
  work=work(vals={r"\sin30^\circ": "Rational(1,2)", "t": "Rational(c,2)"}),
  steps=[S("Pilih perbandingan", r"\sin30^\circ=\frac{t}{#c#}", "d_ratio", ask="Perbandingan mana yang memuat sisi depan dan sisi miring?", why="Tinggi berada di depan sudut, dan sisi miringnya diketahui."),
         S("Masukkan nilai sinus", l=r"\sin30^\circ =", a="Rational(1,2)", skill="d_special", ask=r"Berapa $\sin30^\circ$?", why=r"Sisi di depan $30^\circ$ selalu setengah sisi miring."),
         S("Bebaskan tinggi", r"t=#c#\cdot\frac12=#c/2#", "b_formula", l="t =", a="Rational(c,2)", ask="Dengan apa kedua ruas dikalikan?", why="Mengalikan dengan $#c#$ membatalkan penyebutnya.")],
  c=[4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 30])
mc(r"Mana yang menyatakan $h$ dalam $\theta$?", r"$h = #a#\tan\theta$",
   [(r"$h = #a#\sin\theta$", "d_ratio", "Rumus itu memakai $#a#$ sebagai sisi miring. Di mana letak $#a#$ pada gambar?"),
    (r"$h = \dfrac{#a#}{\tan\theta}$", "b_formula", r"Mulai dari $\tan\theta=\frac{h}{#a#}$. Operasi apa yang membebaskan $h$?"),
    (r"$h = #a#\cos\theta$", "d_ratio", r"$\cos$ menghubungkan sisi samping dengan sisi miring. Apakah $h$ salah satunya?")],
   fig=lambda p: rtri(i(p, "a"), "h", "", "θ"),
   steps=[S("Kenali sisinya", r"\text{depan}=h,\quad\text{samping}=#a#", "d_ratio", ask=r"Di mana letak $h$ dan $#a#$ terhadap $\theta$?", why="Sisi miring tidak diketahui dan tidak ditanya."),
          S("Pilih perbandingan", r"\tan\theta=\frac{h}{#a#}", "d_ratio", ask="Perbandingan mana yang memakai kedua sisi itu?", why="Hanya tangen dan kotangen yang tidak melibatkan sisi miring."),
          S("Bebaskan h", r"h=#a#\tan\theta", "b_formula", ask="Bagaimana menghilangkan penyebutnya?", why="Kalikan kedua ruas dengan $#a#$.")],
   a=[5, 6, 8, 9, 10, 12, 15, 20])

node("d_special_tri", "Segitiga istimewa 45-45-90 dan 30-60-90", "Special right triangles", "d_pyth b_rat_den", 3.2)
lesson("Belah persegi menurut diagonalnya, atau belah segitiga sama sisi tepat di tengah. Sisi yang belum diketahui didapat dari Pythagoras.",
       r"45^\circ\text{-}45^\circ\text{-}90^\circ:\ 1:1:\sqrt2\qquad30^\circ\text{-}60^\circ\text{-}90^\circ:\ 1:\sqrt3:2", ex=2,
       trap=r"Pada segitiga kedua, $\sqrt3$ ada di depan $60^\circ$, dan sisi miringnya $2$.")
q(r"Segitiga siku-siku sama kaki punya sisi siku-siku $#a#$. Berapa sisi miringnya?", "a*sqrt(2)",
  {"2*a": ("", "Itu panjang jalan lewat kedua sisi siku-siku. Sisi miring harus lebih pendek dari itu."),
   "a": ("", "Sisi miring selalu lebih panjang dari sisi siku-siku.")},
  steps=[S("Pakai Pythagoras", "c^2=#a#^2+#a#^2=#2*a*a#", "d_pyth", l="c^2 =", a="2*a*a", ask="Berapa jumlah kuadrat kedua sisi yang sama?", why="Sama kaki berarti kedua sisi siku-sikunya sama panjang."),
         S("Ambil akar", l="c =", a="a*sqrt(2)", skill="b_rad_simp", ask="Berapa akarnya dalam bentuk sederhana?", why=r"$#2*a*a#=#a#^2\cdot2$, jadi $#a#$ bisa keluar dari akar.")],
  a="2..25")
q(r"Pada segitiga $30^\circ$-$60^\circ$-$90^\circ$ dengan sisi miring $#2*a#$, berapa sisi di depan sudut $60^\circ$?", "a*sqrt(3)",
  {"a": ("", r"Itu sisi di depan $30^\circ$, sisi yang terpendek."),
   "a*sqrt(2)": ("", r"Faktor $\sqrt2$ milik segitiga $45^\circ$-$45^\circ$-$90^\circ$.")},
  work=work(vals={"p": "a", "x^2": "3*a*a", "x": "a*sqrt(3)"}),
  steps=[S("Cari sisi terpendek", l="p =", a="a", ask=r"Berapa sisi di depan $30^\circ$?", why="Dua segitiga ini menyusun segitiga sama sisi bersisi $#2*a#$. Alasnya terbagi dua."),
         S("Pakai Pythagoras", "x^2=#2*a#^2-#a#^2=#3*a*a#", "d_pyth", l="x^2 =", a="3*a*a", ask="Berapa kuadrat sisi yang tersisa?", why="Sisi miring dan satu sisi siku-siku sudah diketahui."),
         S("Ambil akar", l="x =", a="a*sqrt(3)", skill="b_rad_simp", ask="Berapa akarnya dalam bentuk sederhana?", why=r"$#3*a*a#=#a#^2\cdot3$, jadi $#a#$ bisa keluar dari akar.")],
  a="2..25")

# ---------- lingkaran satuan ----------
node("d_uc", "Lingkaran satuan: cos adalah x, sin adalah y", "Unit circle definition", "d_ratio d_rad c_coord c_fn", 3.4)
lesson(r"Mulai dari $(1,0)$, sebuah titik berputar sejauh $t$ berlawanan arah jarum jam pada lingkaran berjari-jari $1$. Koordinat mendatarnya $\cos t$, koordinat tegaknya $\sin t$. Geser $t$ dan ikuti kedua garis bantunya.",
       r"P=(\cos t,\ \sin t)",
       trap=r"Titiknya tidak pernah keluar dari lingkaran, jadi $\sin t$ dan $\cos t$ selalu antara $-1$ dan $1$.",
       viz=circle([("cos(t)", "sin(t)", "P")]))
mc(r"Titik pada lingkaran satuan dengan sudut $#t#$ memiliki koordinat", r"$(\cos #t#, \sin #t#)$",
   [(r"$(\sin #t#, \cos #t#)$", "", "Coba sudut $0$. Titiknya $(1,0)$. Apakah koordinatmu cocok?"),
    (r"$(#t#, \sin #t#)$", "", r"Itu titik pada grafik fungsi $\sin$. Pada lingkaran, posisi mendatarnya bukan besar sudutnya."),
    (r"$(\tan #t#, 1)$", "", "Titik setinggi $1$ di lingkaran satuan hanya ada di puncaknya. Apakah titik ini selalu di sana?")],
   steps=[S("Tarik segitiga", r"\text{miring}=1", "d_ratio", ask="Berapa panjang jari-jari ke titik itu?", why="Jari-jari menjadi sisi miring segitiga siku-siku, dan panjangnya $1$."),
          S("Baca kedua sisi", r"x=\frac{x}{1}=\cos #t#,\quad y=\frac{y}{1}=\sin #t#", "d_ratio", ask="Sisi samping dan sisi depan dibagi $1$ menjadi apa?", why="Karena penyebutnya $1$, perbandingannya sama dengan panjang sisinya. Di kuadran lain, koordinat inilah yang menjadi definisi $\\cos$ dan $\\sin$.")],
   t=[SYM["th"], sp.Symbol("alpha"), SYM["t"]])
mc(r"Mana yang TIDAK mungkin untuk sudut real $\theta$?", r"$#s:f[0]#\theta = #a#$",
   [(r"$#s:f[0]#\theta = -1$", "", "Lingkaran satuan punya titik paling kiri dan paling bawah. Berapa koordinatnya di sana?"),
    (r"$#s:f[1]#\theta = 0{,}#b#$", "", "Nilai ini ada di antara $-1$ dan $1$. Adakah titik lingkaran dengan koordinat itu?"),
    (r"$\tan\theta = #a#$", "", r"$\tan\theta$ adalah $\sin\theta$ dibagi $\cos\theta$. Seberapa besar hasilnya kalau $\cos\theta$ mendekati nol?")],
   msg=r"$\sin\theta$ dan $\cos\theta$ adalah koordinat titik pada lingkaran berjari-jari $1$. Nilai $#a#$ berada di luar lingkaran.",
   a=[-5, -4, -3, -2, 2, 3, 4, 5], b=[3, 6, 9], f=[("\\sin", "\\cos"), ("\\cos", "\\sin")])

QUAD = {"I": r"Di kuadran I, $x$ dan $y$ positif, jadi $\sin$, $\cos$, dan $\tan$ semuanya positif.",
        "II": r"Di kuadran II, $x$ negatif dan $y$ positif, jadi hanya $\sin$ yang positif.",
        "III": r"Di kuadran III, $x$ dan $y$ negatif, jadi hanya $\tan$ yang positif.",
        "IV": r"Di kuadran IV, $x$ positif dan $y$ negatif, jadi hanya $\cos$ yang positif."}
WHERE = {r"\sin\theta < 0": "III, IV", r"\sin\theta > 0": "I, II", r"\cos\theta < 0": "II, III", r"\cos\theta > 0": "I, IV", r"\tan\theta < 0": "II, IV", r"\tan\theta > 0": "I, III"}
node("d_quad", "Tanda sin, cos, tan di tiap kuadran", "Signs by quadrant", "d_uc a_neg_div", 3.5)
lesson(r"Tanda $\cos$ mengikuti koordinat $x$, dan tanda $\sin$ mengikuti koordinat $y$. Tanda $\tan$ adalah tanda hasil bagi keduanya.",
       r"\begin{array}{c|cccc}&\text{I}&\text{II}&\text{III}&\text{IV}\\\hline\sin&+&+&-&-\\\cos&+&-&-&+\\\tan&+&-&+&-\end{array}",
       trap=r"Di kuadran III, $\sin$ dan $\cos$ sama-sama negatif, sehingga $\tan$ positif.")
mc(r"$#s:r[0]#$ dan $#s:r[1]#$. Sudut $\theta$ ada di kuadran", "#s:r[2]#",
   [("#s:r[3]#", "", "#s:r[6]#"), ("#s:r[4]#", "", "#s:r[7]#"), ("#s:r[5]#", "", "#s:r[8]#")],
   steps=[S("Pakai syarat pertama", r"#s:r[0]#:\ \text{kuadran #s:r[9]#}", ask="Di kuadran mana saja syarat pertama terpenuhi?", why=r"$\sin$ positif di atas sumbu-$x$, $\cos$ positif di kanan sumbu-$y$, dan $\tan$ positif kalau keduanya bertanda sama."),
          S("Pakai syarat kedua", r"#s:r[1]#:\ \text{kuadran #s:r[10]#}", ask="Di kuadran mana saja syarat kedua terpenuhi?", why="Tanda koordinat titik menentukan jawabannya."),
          S("Ambil yang sama", r"\text{kuadran #s:r[2]#}", ask="Kuadran mana yang memenuhi keduanya?", why="Kedua syarat harus berlaku sekaligus.")],
   r=[(*t, QUAD[t[3]], QUAD[t[4]], QUAD[t[5]], WHERE[t[0]], WHERE[t[1]]) for t in [
    (r"\sin\theta < 0", r"\cos\theta > 0", "IV", "I", "II", "III"), (r"\sin\theta > 0", r"\cos\theta < 0", "II", "I", "III", "IV"),
    (r"\sin\theta < 0", r"\cos\theta < 0", "III", "I", "II", "IV"), (r"\tan\theta < 0", r"\sin\theta > 0", "II", "I", "III", "IV"),
    (r"\tan\theta < 0", r"\cos\theta > 0", "IV", "I", "II", "III"), (r"\tan\theta > 0", r"\sin\theta < 0", "III", "I", "II", "IV")]])
mc(r"Di kuadran #s:r[0]#, mana yang positif?", r"$#s:r[1]#\theta$",
   [(r"$#s:r[2]#\theta$", "", r"Di kuadran #s:r[0]# berlaku $#s:r[4]#$. Jadi apa tanda $#s:r[2]#\theta$?"),
    (r"$#s:r[3]#\theta$", "", r"Di kuadran #s:r[0]# berlaku $#s:r[4]#$. Jadi apa tanda $#s:r[3]#\theta$?"),
    (r"semuanya", "", "Itu hanya terjadi di kuadran I, saat $x$ dan $y$ sama-sama positif.")],
   steps=[S("Baca tanda koordinat", "#s:r[4]#", "c_coord", ask="Di kiri atau kanan? Di atas atau bawah?", why="Kuadran dihitung berlawanan arah jarum jam mulai dari kanan atas."),
          S("Tentukan tandanya", "#s:r[5]#", ask=r"Apa tanda $\sin$, $\cos$, dan hasil baginya?", why=r"$\sin$ adalah $y$, $\cos$ adalah $x$, dan $\tan$ adalah $y$ dibagi $x$.")],
   r=[("II", "\\sin", "\\cos", "\\tan", "x<0,\\ y>0", r"\sin\theta>0,\ \cos\theta<0,\ \tan\theta<0"),
      ("III", "\\tan", "\\sin", "\\cos", "x<0,\\ y<0", r"\sin\theta<0,\ \cos\theta<0,\ \tan\theta>0"),
      ("IV", "\\cos", "\\sin", "\\tan", "x>0,\\ y<0", r"\sin\theta<0,\ \cos\theta>0,\ \tan\theta<0")])

node("d_axis", "Nilai trigonometri di 0, π/2, π, 3π/2", "Values at quadrantal angles", "d_uc", 3.5)
lesson(r"Setiap $\frac\pi2$ adalah seperempat putaran. Titiknya berhenti di ujung kanan, atas, kiri, atau bawah, jadi koordinatnya hanya $0$, $1$, atau $-1$. Geser $t$ dan baca koordinat $P$.",
       r"\begin{array}{c|cccc}t&0&\frac\pi2&\pi&\frac{3\pi}2\\\hline\cos t&1&0&-1&0\\\sin t&0&1&0&-1\end{array}",
       trap=r"$\cos$ adalah koordinat $x$. Di titik paling atas, $x=0$, jadi $\cos\frac\pi2=0$.",
       viz=circle([("cos(t)", "sin(t)", "P")], step="pi/2", at="pi/2"))
q(r"Hitung $\cos\left(#t#\right)$", "cos(t)",
  {"sin(t)": ("", r"Itu koordinat $y$ titiknya. $\cos$ membaca koordinat $x$."),
   "w": ("", "Cek lagi arah putarnya. Di ujung mana titik berhenti: kanan, atas, kiri, atau bawah?")},
  steps=[S("Hitung seperempat putaran", r"#t#=#k#\cdot\frac{\pi}{2}", "d_rad", l=r"\text{Seperempat putaran} =", a="k", ask=r"Ada berapa kali $\frac\pi2$ dalam sudut ini?", why="Sudut positif berputar berlawanan arah jarum jam, sudut negatif searah jarum jam."),
         S("Cari titiknya", r"P=(#cos(t)#,\,#sin(t)#)", "d_uc", ask="Di mana titik berhenti kalau mulai dari $(1,0)$?", why="Empat seperempat putaran mengembalikan titik ke $(1,0)$."),
         S("Ambil koordinat x", l=r"\cos\left(#t#\right) =", a="cos(t)", ask=r"Koordinat mana yang dibaca $\cos$?", why="Koordinat mendatar titik itu.")],
  k="-4..6", let={"t": "k*pi/2", "w": "Piecewise((-cos(t),k%2<1),(-sin(t),True))"})
q(r"Hitung $\sin\left(#t#\right)$", "sin(t)",
  {"cos(t)": ("", r"Itu koordinat $x$ titiknya. $\sin$ membaca koordinat $y$."),
   "w": ("", "Cek lagi arah putarnya. Di ujung mana titik berhenti: kanan, atas, kiri, atau bawah?")},
  steps=[S("Hitung seperempat putaran", r"#t#=#k#\cdot\frac{\pi}{2}", "d_rad", l=r"\text{Seperempat putaran} =", a="k", ask=r"Ada berapa kali $\frac\pi2$ dalam sudut ini?", why="Sudut positif berputar berlawanan arah jarum jam, sudut negatif searah jarum jam."),
         S("Cari titiknya", r"P=(#cos(t)#,\,#sin(t)#)", "d_uc", ask="Di mana titik berhenti kalau mulai dari $(1,0)$?", why="Empat seperempat putaran mengembalikan titik ke $(1,0)$."),
         S("Ambil koordinat y", l=r"\sin\left(#t#\right) =", a="sin(t)", ask=r"Koordinat mana yang dibaca $\sin$?", why="Tinggi titik itu dari sumbu-$x$.")],
  k="-4..6", let={"t": "k*pi/2", "w": "Piecewise((-cos(t),k%2<1),(-sin(t),True))"})
q(r"Titik pada lingkaran satuan dengan sudut $#k*pi/2#$ punya koordinat berapa?", ["cos(k*pi/2)", "sin(k*pi/2)"],
  {"-cos(k*pi/2)-sin(k*pi/2)": ("d_quad", r"Periksa arah putaran dan tanda koordinat yang tidak nol. Mulai dari $(1,0)$ lalu putar berlawanan arah jarum jam.")},
  steps=[S("Hitung seperempat putaran", r"#k*pi/2#=#k#\cdot\frac{\pi}{2}", "d_rad", l=r"\text{Seperempat putaran} =", a="k", ask=r"Ada berapa kali $\frac\pi2$ dalam sudut ini?", why="Mulai dari $(1,0)$, berlawanan arah jarum jam."),
         S("Baca x", l="x =", a="cos(k*pi/2)", skill="d_uc", ask="Seberapa jauh titik ke kanan atau ke kiri?", why=r"Koordinat mendatar adalah $\cos$."),
         S("Baca y", l="y =", a="sin(k*pi/2)", skill="d_uc", ask="Seberapa tinggi titiknya?", why=r"Koordinat tegak adalah $\sin$.")],
  labels=["$x =$", "$y =$"], k="0..5")

s2, s3, R_ = sp.sqrt(2), sp.sqrt(3), sp.Rational
node("d_special", "Nilai istimewa di kuadran I", "Special values in quadrant I", "d_special_tri d_uc", 3.4)
lesson(r"Nilai ini berasal dari dua segitiga istimewa. Makin besar sudutnya, makin tinggi titiknya di lingkaran, jadi $\sin$ naik dan $\cos$ turun.",
       r"\begin{array}{c|ccc}&30^\circ&45^\circ&60^\circ\\\hline\sin&\frac12&\frac{\sqrt2}2&\frac{\sqrt3}2\\\cos&\frac{\sqrt3}2&\frac{\sqrt2}2&\frac12\end{array}",
       trap=r"$\frac{\sqrt3}2\approx0{,}87$ lebih besar dari $\frac12$. Untuk $\sin$, nilai besar itu milik $60^\circ$.")
q(r"Hitung $\sin #r[0]#^\circ$", "r[1]",
  {"r[2]": ("", r"Nilai $\sin30^\circ$, $\sin45^\circ$, $\sin60^\circ$ makin besar. Di urutan mana $\sin #r[0]#^\circ$?")},
  steps=[S("Ambil segitiga istimewa", r"\text{depan}=#r[3]#,\quad\text{miring}=#r[5]#", "d_special_tri", ask=r"Berapa sisi depan dan sisi miring untuk sudut $#r[0]#^\circ$?", why="Ukuran segitiga tidak mengubah perbandingan, jadi pakai ukuran termudah."),
         S("Bagi", r"\sin #r[0]#^\circ=\frac{#r[3]#}{#r[5]#}=#r[1]#", "d_ratio", l=r"\sin #r[0]#^\circ =", a="r[1]", ask="Berapa sisi depan dibagi sisi miring?", why="Titik di lingkaran satuan punya tinggi sebesar ini.")],
  r=[(sp.Integer(30), R_(1, 2), s3 / 2, 1, s3, 2), (sp.Integer(45), s2 / 2, R_(1, 2), 1, 1, s2), (sp.Integer(60), s3 / 2, R_(1, 2), s3, 1, 2)])
q(r"Hitung $\cos #r[0]#^\circ$", "r[1]",
  {"r[2]": ("", r"Nilai $\cos30^\circ$, $\cos45^\circ$, $\cos60^\circ$ makin kecil. Di urutan mana $\cos #r[0]#^\circ$?")},
  steps=[S("Ambil segitiga istimewa", r"\text{samping}=#r[4]#,\quad\text{miring}=#r[5]#", "d_special_tri", ask=r"Berapa sisi samping dan sisi miring untuk sudut $#r[0]#^\circ$?", why="Ukuran segitiga tidak mengubah perbandingan, jadi pakai ukuran termudah."),
         S("Bagi", r"\cos #r[0]#^\circ=\frac{#r[4]#}{#r[5]#}=#r[1]#", "d_ratio", l=r"\cos #r[0]#^\circ =", a="r[1]", ask="Berapa sisi samping dibagi sisi miring?", why="Titik di lingkaran satuan punya posisi mendatar sebesar ini.")],
  r=[(sp.Integer(30), s3 / 2, R_(1, 2), 1, s3, 2), (sp.Integer(45), s2 / 2, R_(1, 2), 1, 1, s2), (sp.Integer(60), R_(1, 2), s3 / 2, s3, 1, 2)])
q(r"Hitung $\tan #r[0]#^\circ$", "r[1]",
  {"r[2]": ("", r"Di $45^\circ$ kedua sisi siku-siku sama, jadi $\tan45^\circ=1$. Apakah jawabanmu cocok dengan patokan itu?"),
   "r[3]": ("", r"$\tan$ membagi sisi depan dengan sisi samping. Berapa kedua sisi itu untuk $#r[0]#^\circ$?")},
  steps=[S("Ambil segitiga istimewa", r"\text{depan}=#r[4]#,\quad\text{samping}=#r[5]#", "d_special_tri", ask=r"Berapa sisi depan dan sisi samping untuk sudut $#r[0]#^\circ$?", why="Tangen tidak memerlukan sisi miring."),
         S("Bagi", r"\tan #r[0]#^\circ=\frac{#r[4]#}{#r[5]#}=#r[1]#", "d_ratio", l=r"\tan #r[0]#^\circ =", a="r[1]", ask="Berapa sisi depan dibagi sisi samping?", why=r"Hasilnya kurang dari $1$ di bawah $45^\circ$ dan lebih dari $1$ di atasnya.")],
  r=[(sp.Integer(30), s3 / 3, s3, R_(1, 2), 1, s3), (sp.Integer(45), sp.Integer(1), s2 / 2, s3, 1, 1), (sp.Integer(60), s3, s3 / 3, s3 / 2, s3, 1)])

node("d_special_r", "Nilai istimewa dalam radian", "Special values in radians", "d_special d_axis", 3.6)
lesson(r"Sudutnya sama, hanya satuannya berbeda. Penyebut yang lebih besar berarti sudut yang lebih kecil.",
       r"\frac\pi6=30^\circ,\qquad\frac\pi4=45^\circ,\qquad\frac\pi3=60^\circ",
       trap=r"$\sin\frac\pi3$ bukan $\frac13\sin\pi$. Seluruh $\frac\pi3$ adalah masukan $\sin$.")
for _f, _w in (("sin", "naik"), ("cos", "turun")):
    _o = {"sin": "cos", "cos": "sin"}[_f]
    q(rf"Hitung $\{_f} \dfrac{{\pi}}{{#b#}}$", f"{_f}(pi/b)",
      {"r": ("", rf"Ubah dulu ke derajat: $\frac{{\pi}}{{#b#}}$ sama dengan $#180/b#^\circ$. Berapa $\{_f}#180/b#^\circ$?"),
       "Rational(1,b)": ("d_trig_fn", rf"$\{_f}$ bukan faktor yang bisa dicoret bersama $\pi$. Seluruh $\frac{{\pi}}{{#b#}}$ adalah masukannya.")},
      steps=[S("Ubah ke derajat", r"\frac{\pi}{#b#}\text{ rad}=#180/b#^\circ", "d_rad", l=r"180\div#b# =", a="Rational(180,b)", ask=r"Berapa derajat $\frac{\pi}{#b#}$ radian?", why=r"Setengah putaran, $\pi$ radian, sama dengan $180^\circ$."),
             S("Baca nilainya", l=rf"\{_f}\frac{{\pi}}{{#b#}} =", a=f"{_f}(pi/b)", skill="d_special", ask=rf"Berapa $\{_f}#180/b#^\circ$?", why=rf"Di kuadran I, $\{_f}$ {_w} dari $30^\circ$ ke $60^\circ$.")],
      b=[3, 4, 6], let={"r": f"Piecewise(({_o}(pi/b),Ne(b,4)),(1,True))"})
q(r"Hitung $\tan \dfrac{\pi}{#b#}$", "tan(pi/b)",
  {"r": ("", r"$\tan$ adalah $\sin$ dibagi $\cos$. Hitung keduanya di $#180/b#^\circ$ dulu.")},
  steps=[S("Cari sin dan cos", r"\sin\frac{\pi}{#b#}=#sin(pi/b)#,\quad\cos\frac{\pi}{#b#}=#cos(pi/b)#", "d_special", ask=r"Berapa koordinat titik pada sudut $#180/b#^\circ$?", why=r"$\frac{\pi}{#b#}$ radian sama dengan $#180/b#^\circ$."),
         S("Bagi", l=r"\tan\frac{\pi}{#b#} =", a="tan(pi/b)", skill="a_fr_div", ask=r"Berapa $\sin$ dibagi $\cos$?", why="Penyebut $2$ pada keduanya saling menghapus.")],
  b=[3, 4, 6], let={"r": "Piecewise((1/tan(pi/b),Ne(b,4)),(sqrt(2)/2,True))"})

# steps for a function at a*pi/b in any quadrant: reference angle first, then the sign
REF = {"t": "Mod(Rational(a,b),2)", "ref": "Min(t,Abs(t-1),2-t)",
       "Q": "Piecewise((Symbol('I'),2*t<1),(Symbol('II'),t<1),(Symbol('III'),2*t<3),(Symbol('IV'),True))"}
SG = {"cos": r"$\cos$ mengikuti tanda koordinat $x$.", "sin": r"$\sin$ mengikuti tanda koordinat $y$.", "tan": r"$\tan$ positif kalau $x$ dan $y$ bertanda sama."}


def refsteps(f):
    return dict(work=work(vals={r"\text{Sudut acuan}": "ref*pi", rf"\{f} #ref*pi#": f"{f}(ref*pi)", rf"\{f} #a*pi/b#": f"{f}(a*pi/b)"}),
                steps=[S("Tentukan kuadran", r"#t*pi#\ \text{di kuadran #s:Q#}", "d_rad", ask=r"Di kuadran mana titiknya? Kalau sudutnya melebihi $2\pi$, kurangi satu putaran dulu.", why="Satu putaran penuh tidak mengubah posisi titik."),
                       S("Cari sudut acuan", l=r"\text{Sudut acuan} =", a="ref*pi", skill="a_fr_add", ask="Berapa jaraknya ke sumbu-$x$ terdekat?", why=r"Sumbu-$x$ ada di sudut $0$, $\pi$, dan $2\pi$."),
                       S("Hitung besarnya", l=rf"\{f} #ref*pi# =", a=f"{f}(ref*pi)", skill="d_special_r", ask=rf"Berapa $\{f}$ dari sudut acuannya?", why="Titik asal dan titik acuan adalah cerminan, jadi besar koordinatnya sama."),
                       S("Beri tanda", l=rf"\{f} #a*pi/b# =", a=f"{f}(a*pi/b)", skill="d_quad", ask=rf"Apa tanda $\{f}$ di kuadran #s:Q#?", why=SG[f])])


node("d_ref", "Sudut acuan di kuadran lain", "Reference angles", "d_quad d_special_r a_fr_neg", 3.9)
lesson("Ukur jarak sudut ke sumbu-$x$ terdekat. Itulah sudut acuannya: besar nilainya sama dengan di kuadran I, dan kuadran asalnya menentukan tanda. Geser $t$ dan bandingkan $P$ dengan cerminannya $A$.",
       r"\cos\frac{2\pi}3=-\cos\frac\pi3=-\frac12",
       trap="Sudut acuan diukur ke sumbu-$x$, bukan ke sumbu-$y$.",
       viz=circle([("cos(t)", "sin(t)", "P"), ("Abs(cos(t))", "Abs(sin(t))", "A")], at="2*pi/3", v=None))
q(r"Hitung $\cos \dfrac{#a#\pi}{#b#}$", "cos(a*pi/b)", {"-cos(a*pi/b)": ("d_quad", "Besarnya sudah benar. Di kuadran #s:Q#, koordinat $x$ positif atau negatif?")}, **refsteps("cos"),
  let=REF, a=[2, 3, 4, 5, 7, 11], b=[3, 4, 6], where="gcd(a,b)==1 and a>b/2")
q(r"Hitung $\sin \dfrac{#a#\pi}{#b#}$", "sin(a*pi/b)", {"-sin(a*pi/b)": ("d_quad", "Besarnya sudah benar. Di kuadran #s:Q#, koordinat $y$ positif atau negatif?")}, **refsteps("sin"),
  let=REF, a=[2, 3, 4, 5, 7, 11], b=[3, 4, 6], where="gcd(a,b)==1 and a>b/2")

node("d_trig_fn", "sin dan cos adalah fungsi, bukan faktor", "sin and cos are functions, not factors", "d_uc c_fn_notmul", 3.5)
lesson(r"$\sin$ menerima satu sudut dan mengeluarkan satu bilangan antara $-1$ dan $1$. Angka di dalam mengubah sudutnya, angka di luar mengalikan hasilnya. Geser $a$: $\sin(ax)$ makin rapat, sedangkan $a\sin x$ makin tinggi.",
       r"\sin(2x)\ne2\sin x",
       trap=r"$\sin$ tidak bisa berdiri sendiri. $\frac{\sin x}{x}$ tidak bisa dicoret menjadi $\sin$.",
       viz=dict(x=(0, "2*pi"), y=(-4, 4), pi=True, fns=["sin(a*x)", dict(e="a*sin(x)", dash=1)], sliders=[("a", 1, 4, 1, 2)]))
mc(r"$#s:f[0]#(#n#x)$ dan $#n##s:f[0]# x$", "umumnya berbeda",
   [("selalu sama", "", r"Coba $x=#f[1]#^\circ$ pada kedua bentuk. Apakah nilainya sama?"),
    ("sama karena $#n#$ boleh dikeluarkan", "", r"Itu berlaku untuk perkalian. Apakah $#s:f[0]#$ dan isinya sedang dikalikan?"),
    ("sama untuk sudut lancip", "", r"Coba $x=#f[3]#^\circ$, yang lancip. Apakah kedua nilainya sama?")],
   steps=[S("Uji satu sudut", r"x=#f[1]#^\circ:\quad #s:f[0]#(#n*f[1]#^\circ)=#f[2](n*f[1]*pi/180)#,\quad #n##s:f[0]# #f[1]#^\circ=#n#", "d_axis", ask="Pilih sudut yang mudah. Berapa nilai kedua bentuk?", why=r"$#s:f[0]#$ paling besar $1$, sedangkan bentuk kedua bisa mencapai $#n#$."),
          S("Simpulkan", r"#s:f[0]#(#n#x)\ne#n##s:f[0]# x", ask="Berapa contoh yang diperlukan untuk membantah kesamaan?", why="Satu sudut yang berbeda sudah cukup.")],
   n="2..9", f=[("\\sin", 90, sp.sin, 30), ("\\cos", 0, sp.cos, 60)])
mc(r"Bentuk $#a#\cos(#b#)$ sama dengan", r"$#a#$ dikali nilai $\cos$ dari $#b#$",
   [("$#a*b#$", "", r"$\cos(#b#)$ adalah bilangan antara $-1$ dan $1$. Bisakah $#a#$ kali bilangan itu menjadi $#a*b#$?"),
    (r"$\cos(#a*b#)$", "", r"Angka $#a#$ ada di luar $\cos$. Kapan ia dikalikan, sebelum atau sesudah $\cos$ dihitung?"),
    (r"$#a# + \cos + #b#$", "", r"$\cos$ tidak bisa berdiri tanpa masukan. Angka mana yang menjadi masukannya?")],
   msg=r"$\cos$ mengubah masukan $#b#$ menjadi satu bilangan. Setelah itu bilangan tersebut dikali $#a#$.",
   a="3..6", b="7..9")
mc(r"Mana yang tidak punya arti?", r"$(#a##s:f#) - #b#$",
   [("$#a##s:f#(#b#)$", "", r"Di sini $#s:f#$ menerima masukan $#b#$. Hasilnya bilangan yang bisa dikali $#a#$."),
    (r"$#s:f#(#a#) - #b#$", "", r"Di sini $#s:f#$ menerima masukan $#a#$. Hasilnya bilangan yang bisa dikurangi $#b#$."),
    (r"$#s:f#(#a# - #b#)$", "", r"Selisih $#a#-#b#$ adalah satu bilangan. Bisakah ia menjadi masukan $#s:f#$?")],
   msg=r"Di dalam $(#a##s:f#)$, $#s:f#$ tidak diberi sudut, jadi belum ada bilangan yang bisa dihitung. Sama seperti menulis $\sqrt{\ }$ tanpa isi.",
   a="2..5", b="6..9", f=["\\sin", "\\cos"])

node("d_trig_pow", "Arti sin²x dan sin x²", "Notation: sin²x versus sin(x²)", "d_trig_fn b_coef_pow", 3.6)
lesson(r"Letak pangkat menentukan apa yang dipangkatkan. Pada $\sin^2x$, hasil $\sin x$ yang dikuadratkan. Pada $\sin x^2$, sudutnya yang dikuadratkan.",
       r"\sin^2x=(\sin x)^2,\qquad\sin x^2=\sin(x^2)", ex=2,
       trap=r"Saat mengkuadratkan nilainya, $(\sqrt3)^2=3$, bukan $9$.")
mc(r"$#s:f#^{#n#} x$ artinya", r"$(#s:f# x)^{#n#}$",
   [(r"$#s:f#(x^{#n#})$", "", r"Di situ sudutnya yang dipangkatkan. Pada soal, pangkatnya menempel di mana?"),
    (r"$#n##s:f# x$", "a_pow", "Itu perkalian dengan $#n#$. Apa arti pangkat?"),
    (r"$#s:f#(#n#x)$", "", r"Itu mengubah sudutnya menjadi $#n#$ kali. Apakah pangkat mengubah masukan?")],
   msg=r"Hitung $#s:f# x$ dulu, lalu pangkatkan hasilnya. Penulisan $#s:f#^{#n#}x$ dipakai agar tidak tertukar dengan $#s:f#(x^{#n#})$.",
   n="2..7", f=["\\sin", "\\cos", "\\tan"])
q(r"Hitung $#s:f[0]#^2 \dfrac{\pi}{#b#}$", "f[1](pi/b)**2",
  {"f[1](pi/b)": ("", r"Itu nilai $#s:f[0]#\frac{\pi}{#b#}$. Masih ada pangkat dua."),
   "2*f[1](pi/b)": ("a_pow", "Itu dua kali nilainya. Kuadrat berarti nilai itu dikali dirinya sendiri."),
   "m": ("a_sqrt", r"Cek kuadrat akarnya. $\sqrt{#rr#}\times\sqrt{#rr#}$ hasilnya $#rr#$ atau $#rr**2#$?")},
  steps=[S("Hitung nilai fungsinya", l=r"#s:f[0]#\frac{\pi}{#b#} =", a="f[1](pi/b)", skill="d_special_r", ask=r"Berapa $#s:f[0]#$ di sudut $#180/b#^\circ$?", why="Pangkatnya berlaku untuk hasil fungsi, jadi fungsinya dihitung lebih dulu."),
         S("Kuadratkan", r"#s:f[0]#^2\frac{\pi}{#b#}=\left(#f[1](pi/b)#\right)^2=#f[1](pi/b)**2#", "a_pow_frac", l=r"#s:f[0]#^2\frac{\pi}{#b#} =", a="f[1](pi/b)**2", ask="Berapa nilai itu dikali dirinya sendiri?", why=r"Pembilang dan penyebut sama-sama dikuadratkan. Kalau ada akar, $(\sqrt a)^2=a$.")],
  let={"v": "f[1](pi/b)", "rr": "Piecewise((2,Eq(b,4)),(3,True))", "m": "Piecewise((nan,Eq(v,Rational(1,2))),(1,Eq(v,sqrt(3)/3)),(9,Eq(v,sqrt(3))),(4*v**4,True))"},
  b=[3, 4, 6], f=[("\\sin", sp.sin), ("\\cos", sp.cos), ("\\tan", sp.tan)], where="not (b==4 and f[0]=='\\\\tan')")

node("d_tan", "tan, sec, csc, cot dari sin dan cos", "The other four trig functions", "d_uc a_fr_div", 3.6)
lesson(r"Empat fungsi lainnya dibangun dari $\sin$ dan $\cos$. Kalau ragu, tulis kembali semuanya dengan kedua fungsi itu.",
       r"\tan x=\frac{\sin x}{\cos x},\quad\cot x=\frac{\cos x}{\sin x},\quad\sec x=\frac1{\cos x},\quad\csc x=\frac1{\sin x}", ex=2,
       trap=r"Huruf awalnya bersilang: $\sec$ berpasangan dengan $\cos$, dan $\csc$ dengan $\sin$.")
mc(r"$#s:r[0]# x$ sama dengan", r"$#s:r[1]#$",
   [(r"$#s:r[2]#$", "", "#s:r[5]#"), (r"$#s:r[3]#$", "", "#s:r[6]#"), (r"$#s:r[4]#$", "", "#s:r[7]#")],
   msg=r"$\sec$ dan $\csc$ adalah satu dibagi $\cos$ dan satu dibagi $\sin$. $\tan$ dan $\cot$ adalah hasil bagi $\sin$ dan $\cos$.",
   r=[(r"\sec", r"\dfrac{1}{\cos x}", r"\dfrac{1}{\sin x}", r"\cos^{-1} x", r"\dfrac{\cos x}{\sin x}",
       r"Itu $\csc x$. Dengan fungsi mana $\sec$ berpasangan?", r"$\cos^{-1}x$ adalah sudut yang cosinusnya $x$. Itu berbeda dari satu dibagi $\cos x$.", r"Itu $\cot x$."),
      (r"\csc", r"\dfrac{1}{\sin x}", r"\dfrac{1}{\cos x}", r"\sin^{-1} x", r"\dfrac{\cos x}{\sin x}",
       r"Itu $\sec x$. Dengan fungsi mana $\csc$ berpasangan?", r"$\sin^{-1}x$ adalah sudut yang sinusnya $x$. Itu berbeda dari satu dibagi $\sin x$.", r"Itu $\cot x$."),
      (r"\cot", r"\dfrac{\cos x}{\sin x}", r"\dfrac{\sin x}{\cos x}", r"\tan^{-1} x", r"\dfrac{1}{\cos x}",
       r"Itu $\tan x$. Bagaimana hubungan $\cot x$ dengan $\tan x$?", r"$\tan^{-1}x$ adalah sudut yang tangennya $x$. Itu berbeda dari satu dibagi $\tan x$.", r"Itu $\sec x$."),
      (r"\tan", r"\dfrac{\sin x}{\cos x}", r"\dfrac{\cos x}{\sin x}", r"\dfrac{1}{\cos x}", r"\sin x \cos x",
       r"Itu $\cot x$. Pada segitiga, $\tan$ adalah depan dibagi samping. Mana yang menjadi pembilang?", r"Itu $\sec x$.", r"$\tan$ membandingkan $\sin$ dengan $\cos$. Operasi apa yang membandingkan?")])
q(r"Jika $\sin\theta = \dfrac{#a#}{#c#}$ dan $\cos\theta = \dfrac{#b#}{#c#}$, berapa $\cot\theta$?", "Rational(b,a)",
  {"Rational(a,b)": ("", r"Itu $\tan\theta$. Pada $\cot\theta$, mana yang menjadi pembilang?"),
   "Rational(c,a)": ("", r"Itu $\csc\theta$, satu dibagi $\sin\theta$. $\cot\theta$ memakai $\sin$ dan $\cos$ sekaligus.")},
  steps=[S("Tulis sebagai hasil bagi", r"\cot\theta=\frac{\cos\theta}{\sin\theta}", ask=r"Bagaimana $\cot$ ditulis dengan $\sin$ dan $\cos$?", why=r"$\cot$ adalah kebalikan $\tan$, jadi $\cos$ ada di atas."),
         S("Bagi pecahannya", r"\cot\theta=\frac{#b#}{#c#}\div\frac{#a#}{#c#}=#Rational(b,a)#", "a_fr_div", l=r"\cot\theta =", a="Rational(b,a)", ask="Berapa hasil bagi kedua pecahan?", why="Kedua penyebutnya $#c#$, jadi saling menghapus.")],
  a=[3, 5, 8, 4, 12, 15, 7, 24], b=[3, 5, 8, 4, 12, 15, 7, 24], c=[5, 13, 17, 25], where="a*a+b*b==c*c")

node("d_tan_val", "Nilai tan dan sec di sudut istimewa", "Special values of tan and sec", "d_tan d_ref a_zero b_rat_den", 4.0)
lesson(r"Cari nilai $\sin$ dan $\cos$ dulu, baru bagi atau balik. Kalau penyebutnya nol, nilainya tidak terdefinisi.",
       r"\sec\frac\pi6=\frac{1}{\cos\frac\pi6}=\frac2{\sqrt3}=\frac{2\sqrt3}3",
       trap=r"$\tan\frac\pi2$ tidak terdefinisi, sedangkan $\tan0=0$. Lihat mana yang nol: penyebut atau pembilang.")
q(r"Hitung $#s:r[0]#$", "r[1]",
  {"1/r[1]": ("d_tan", r"Itu $#s:r[3]#$. $\sec$ dan $\csc$ adalah satu dibagi nilai itu."),
   "r[2]": ("d_special_r", r"Cek lagi nilai $#s:r[3]#$. Hasilmu cocok untuk sudut istimewa yang lain.")},
  steps=[S("Cari pasangannya", l="#s:r[3]# =", a="1/r[1]", skill="d_special_r", ask=r"Fungsi mana yang dibalik, $\sin$ atau $\cos$? Berapa nilainya?", why=r"$\sec$ berpasangan dengan $\cos$, dan $\csc$ dengan $\sin$."),
         S("Balik nilainya", l="#s:r[0]# =", a="r[1]", skill="b_rat_den", ask="Berapa satu dibagi nilai itu?", why="Balik pecahannya. Kalau penyebutnya akar, rasionalkan.")],
  r=[(r"\sec \dfrac{\pi}{3}", sp.Integer(2), 2 * s3 / 3, r"\cos \dfrac{\pi}{3}"), (r"\sec \dfrac{\pi}{4}", s2, sp.Integer(2), r"\cos \dfrac{\pi}{4}"), (r"\sec \dfrac{\pi}{6}", 2 * s3 / 3, sp.Integer(2), r"\cos \dfrac{\pi}{6}"),
     (r"\csc \dfrac{\pi}{3}", 2 * s3 / 3, sp.Integer(2), r"\sin \dfrac{\pi}{3}"), (r"\csc \dfrac{\pi}{4}", s2, sp.Integer(2), r"\sin \dfrac{\pi}{4}"), (r"\csc \dfrac{\pi}{6}", sp.Integer(2), 2 * s3 / 3, r"\sin \dfrac{\pi}{6}")])
mc(r"$#s:r[0]#$ adalah", "tidak terdefinisi",
   [("$0$", "a_zero", "Pecahan bernilai nol kalau pembilangnya nol. Di sini mana yang nol?"),
    ("$1$", "a_zero", r"Tulis dengan $\sin$ dan $\cos$. Berapa penyebutnya di sudut ini?"),
    (r"$\sqrt{3}$", "d_special_r", r"$\sqrt3$ adalah $\tan\frac\pi3$. Sudut di soal terletak tepat pada sumbu koordinat.")],
   steps=[S("Tulis dengan sin dan cos", "#s:r[0]#=#s:r[1]#", "d_tan", ask=r"Fungsi mana yang ada di penyebut?", why=r"$\tan$ dan $\sec$ dibagi $\cos$, sedangkan $\cot$ dan $\csc$ dibagi $\sin$."),
          S("Hitung penyebutnya", "#s:r[2]#=0", "d_axis", ask="Berapa nilai penyebut di sudut ini?", why="Baca koordinat titiknya pada lingkaran satuan."),
          S("Simpulkan", r"\text{tidak terdefinisi}", "a_zero", ask="Bisakah dibagi dengan nilai itu?", why="Tidak ada bilangan yang dikali nol menghasilkan bilangan bukan nol.")],
   r=[(rf"\{f} {a}", rf"\frac{{{n}}}{{\{d} {a}}}", rf"\{d} {a}") for f, a, n, d in (
      ("tan", r"\dfrac{\pi}{2}", r"\sin \dfrac{\pi}{2}", "cos"), ("tan", r"\dfrac{3\pi}{2}", r"\sin \dfrac{3\pi}{2}", "cos"), ("sec", r"\dfrac{\pi}{2}", "1", "cos"), ("sec", r"\dfrac{3\pi}{2}", "1", "cos"),
      ("csc", r"\pi", "1", "sin"), ("cot", r"\pi", r"\cos \pi", "sin"), ("csc", "0", "1", "sin"), ("cot", "0", r"\cos 0", "sin"))])
q(r"Hitung $\tan \dfrac{#a#\pi}{#b#}$", "tan(a*pi/b)",
  {"-tan(a*pi/b)": ("d_quad", r"Besarnya sudah benar. Di kuadran #s:Q#, apakah $\sin$ dan $\cos$ bertanda sama?"),
   "1/tan(a*pi/b)": ("d_special_r", r"Itu $\cot$. $\tan$ adalah $\sin$ dibagi $\cos$, bukan sebaliknya.")}, **refsteps("tan"),
  let=REF, a=[2, 3, 4, 5, 7, 11], b=[3, 4, 6], where="gcd(a,b)==1 and b<a*2 and a<2*b and b!=4")
q(r"Hitung $\tan \dfrac{#a#\pi}{4}$", "tan(a*pi/4)",
  {"-tan(a*pi/4)": ("d_quad", r"Besarnya sudah benar. Di kuadran #s:Q#, apakah $\sin$ dan $\cos$ bertanda sama?")}, **refsteps("tan"),
  let={"b": "4", **REF}, a=[3, 5, 7, 9, 11, 13])

node("d_period", "Sifat periodik", "Periodicity", "d_uc", 3.6)
lesson(r"Setelah satu putaran penuh, titik kembali ke tempat semula. Karena itu $\sin$ dan $\cos$ berulang setiap $2\pi$.",
       r"\sin(\theta+2\pi)=\sin\theta,\qquad\cos(\theta+2\pi)=\cos\theta",
       trap=r"Setengah putaran membawa titik ke seberang: $\sin(\theta+\pi)=-\sin\theta$.")
q(r"Hitung $\cos #2*k#\pi$", "1",
  {"-1": ("", r"Itu $\cos\pi$, setelah setengah putaran. Di mana titiknya setelah $#k#$ putaran penuh?"),
   "0": ("", r"Itu $\sin$, koordinat $y$. $\cos$ membaca koordinat $x$.")},
  steps=[S("Hitung putarannya", l=r"#2*k#\pi\div2\pi =", a="k", skill="a_divfact", ask="Berapa putaran penuh yang ditempuh?", why=r"Satu putaran penuh adalah $2\pi$."),
         S("Baca koordinat x", r"\cos #2*k#\pi=\cos0=1", "d_axis", l=r"\cos #2*k#\pi =", a="1", ask="Di mana titiknya sekarang?", why="Setelah putaran penuh, titik kembali ke $(1,0)$.")],
  k="2..12")
mc(r"$#s:f#(\theta #s:k#)$ sama dengan", r"$#s:f#\theta$",
   [(r"$#s:f#\theta #s:k#$", "d_trig_fn", r"Yang berubah adalah sudut di dalam $#s:f#$. Apakah hasil $#s:f#$ ikut berubah sebesar itu?"),
    (r"$-#s:f#\theta$", "", r"Tanda berbalik setelah setengah putaran. Berapa putaran yang ditempuh di sini?"),
    (r"$2\pi #s:f#\theta$", "d_trig_fn", r"$2\pi$ ada di dalam masukan. Bisakah ia keluar menjadi pengali?")],
   msg="Putaran penuh, searah atau berlawanan jarum jam, mengembalikan titik ke tempat semula. Koordinatnya tidak berubah.",
   f=["\\sin", "\\cos"], k=["+ 2\\pi", "- 2\\pi", "+ 4\\pi", "+ 6\\pi"])

node("d_parity", "sin(−x) dan cos(−x)", "Even and odd trig functions", "d_uc c_even", 3.9)
lesson("Sudut $-t$ adalah cerminan sudut $t$ terhadap sumbu-$x$. Koordinat mendatar kedua titik sama, koordinat tegaknya berlawanan. Geser $t$ dan bandingkan $P$ dengan $Q$.",
       r"\cos(-x)=\cos x,\qquad\sin(-x)=-\sin x",
       trap=r"Tanda minus di dalam $\cos$ hilang. Dari dalam $\sin$, tandanya keluar ke depan.",
       viz=circle([("cos(t)", "sin(t)", "P"), ("cos(t)", "-sin(t)", "Q")], hi="pi", at="pi/4", h=None))
mc(r"$\cos(-#a*x#)$ sama dengan", r"$\cos #a*x#$",
   [(r"$-\cos #a*x#$", "", r"Coba $x=0$. $\cos0=1$. Berapa nilai pilihan ini?"),
    (r"$\sin #a*x#$", "", r"Coba $x=0$. $\cos0=1$, sedangkan $\sin0$ berapa?"),
    (r"$-\sin #a*x#$", "", r"Coba $x=0$. $\cos0=1$, sedangkan $-\sin0$ berapa?")],
   steps=[S("Cerminkan titiknya", r"(\cos #a*x#,\ \sin #a*x#)\mapsto(\cos #a*x#,\ -\sin #a*x#)", "c_refl", ask="Apa yang berubah kalau titik diputar ke arah sebaliknya?", why="Pencerminan terhadap sumbu-$x$ hanya mengubah tanda $y$."),
          S("Baca koordinat x", r"\cos(-#a*x#)=\cos #a*x#", "d_uc", ask="Koordinat mendatarnya menjadi berapa?", why=r"$\cos$ membaca koordinat $x$, dan koordinat itu tetap.")],
   a="1..5")
mc(r"$\sin(-#a*x#)$ sama dengan", r"$-\sin #a*x#$",
   [(r"$\sin #a*x#$", "", r"Coba sudut $90^\circ$. Titik pada sudut $-90^\circ$ ada di atas atau di bawah?"),
    (r"$\cos #a*x#$", "", r"Coba $x=0$. $\sin0=0$, sedangkan $\cos0$ berapa?"),
    (r"$-\cos #a*x#$", "", r"Coba $x=0$. $\sin0=0$, sedangkan $-\cos0$ berapa?")],
   steps=[S("Cerminkan titiknya", r"(\cos #a*x#,\ \sin #a*x#)\mapsto(\cos #a*x#,\ -\sin #a*x#)", "c_refl", ask="Apa yang berubah kalau titik diputar ke arah sebaliknya?", why="Pencerminan terhadap sumbu-$x$ hanya mengubah tanda $y$."),
          S("Baca koordinat y", r"\sin(-#a*x#)=-\sin #a*x#", "d_uc", ask="Koordinat tegaknya menjadi berapa?", why=r"$\sin$ membaca koordinat $y$, dan tandanya berbalik.")],
   a="1..5")

# ---------- grafik ----------
node("d_g_sin", "Grafik sin dan cos", "Graphs of sin and cos", "d_axis d_period c_read", 3.8)
lesson(r"Grafik ini mencatat koordinat titik lingkaran saat sudutnya bertambah. $\sin$ mulai dari $0$ lalu naik, $\cos$ (putus-putus) mulai dari $1$ lalu turun. Geser $t$ dan baca kedua tinggi.",
       r"\sin0=0,\qquad\cos0=1",
       trap=r"Untuk mengenali grafiknya, periksa tinggi di $x=0$, lalu lihat apakah grafik naik atau turun.",
       viz=dict(x=(0, "2*pi"), y=(-2, 2), pi=True, fns=["sin(x)", dict(e="cos(x)", dash=1)], pts=[("t", "sin(t)"), ("t", "cos(t)")], vlines=["t"], sliders=[("t", 0, "2*pi", "pi/12", "pi/4")]))
_tan = (r"$y = \tan x$", "", r"Tinggi grafik ini tidak pernah melewati $1$. Apakah $\tan x$ juga begitu?")
mc(r"Grafik ini adalah grafik", r"$y = \sin x$",
   [(r"$y = \cos x$", "", r"Grafik ini melalui $(0,0)$. Berapa $\cos0$?"), (r"$y = -\sin x$", "", "Tepat di kanan $x=0$, grafik ini naik atau turun?"), _tan],
   steps=[S("Baca tinggi awal", r"y(0)=0", "c_read", ask="Berapa tinggi grafik di $x=0$?", why=r"$\cos0=1$, jadi bukan grafik $\cos$."),
          S("Lihat arahnya", r"y\left(\tfrac\pi2\right)=1", "c_read", ask=r"Setelah $x=0$, grafiknya naik atau turun?", why=r"$\sin\frac\pi2=1$, sedangkan $-\sin\frac\pi2=-1$.")],
   fig=lambda p: plot([math.sin], xr=(-math.pi, 2 * math.pi), yr=(-2, 2), pi=True))
mc(r"Grafik ini adalah grafik", r"$y = \cos x$",
   [(r"$y = \sin x$", "", r"Grafik ini melalui $(0,1)$. Berapa $\sin0$?"), (r"$y = -\cos x$", "", r"Grafik ini melalui $(0,1)$. Berapa $-\cos0$?"), _tan],
   steps=[S("Baca tinggi awal", r"y(0)=1", "c_read", ask="Berapa tinggi grafik di $x=0$?", why=r"$\cos0=1$, sedangkan $\sin0=0$ dan $-\cos0=-1$.")],
   fig=lambda p: plot([math.cos], xr=(-math.pi, 2 * math.pi), yr=(-2, 2), pi=True))
mc(r"Grafik ini adalah grafik", r"$y = -\sin x$",
   [(r"$y = \sin x$", "", r"Di $x=\frac\pi2$ grafik ini ada di bawah sumbu. Berapa $\sin\frac\pi2$?"), (r"$y = -\cos x$", "", r"Grafik ini melalui $(0,0)$. Berapa $-\cos0$?"), (r"$y = \cos x$", "", r"Grafik ini melalui $(0,0)$. Berapa $\cos0$?")],
   steps=[S("Baca tinggi awal", r"y(0)=0", "c_read", ask="Berapa tinggi grafik di $x=0$?", why=r"$\cos0$ dan $-\cos0$ tidak nol, jadi tersisa $\sin x$ dan $-\sin x$."),
          S("Lihat arahnya", r"y\left(\tfrac\pi2\right)=-1", "c_refl", ask=r"Setelah $x=0$, grafiknya naik atau turun?", why=r"Grafik ini cerminan $y=\sin x$ terhadap sumbu-$x$.")],
   fig=lambda p: plot([lambda x: -math.sin(x)], xr=(-math.pi, 2 * math.pi), yr=(-2, 2), pi=True))

node("d_amp", "Amplitudo dan periode", "Amplitude and period", "d_g_sin c_str", 4.1)
lesson(r"Faktor di luar mengalikan tinggi, faktor di dalam mempercepat sudut. Satu gelombang selesai saat $bx$ mencapai $2\pi$, di garis bantu. Geser $a$ dan $b$ satu per satu.",
       r"y=a\sin(bx):\quad\text{amplitudo}=\lvert a\rvert,\quad\text{periode}=\frac{2\pi}b\ (b>0)", ex=2,
       trap="Makin besar $b$, makin rapat gelombangnya, jadi periodenya makin pendek.",
       viz=dict(x=(0, "2*pi"), y=(-4, 4), pi=True, fns=["a*sin(b*x)", dict(e="sin(x)", dash=1)], vlines=["2*pi/b"], sliders=[("a", -3, 3, .5, 2), ("b", 1, 4, 1, 2)]))
q(r"Berapa amplitudo $y = -#a#\sin(#b#x)$?", "a",
  {"-a": ("a_abs", "Amplitudo adalah jarak dari garis tengah ke puncak. Bisakah jarak bernilai negatif?"),
   "b": ("", r"Angka $#b#$ ada di dalam $\sin$. Angka itu mengatur kerapatan gelombang, bukan tingginya.")},
  steps=[S("Cari faktor luar", l=r"\text{Faktor luar} =", a="-a", skill="d_trig_fn", ask=r"Bilangan mana yang mengalikan hasil $\sin$?", why=r"$\sin(#b#x)$ bergerak antara $-1$ dan $1$, lalu dikali $-#a#$."),
         S("Ambil besarnya", r"\lvert-#a#\rvert=#a#", "a_abs", l=r"\text{Amplitudo} =", a="a", ask="Seberapa jauh grafik naik dari garis tengahnya?", why="Tanda minus membalik grafik, tetapi puncaknya tetap setinggi $#a#$.")],
  a="2..6", b="2..5", where="a!=b")
q(r"Berapa periode $y = \cos(#b#x)$? Tulis dalam $\pi$.", "2*pi/b",
  {"2*pi*b": ("", r"Sudutnya berjalan $#b#$ kali lebih cepat. Satu gelombang selesai lebih cepat atau lebih lambat dari $2\pi$?"),
   "2*pi": ("", r"Itu periode $\cos x$. Apa pengaruh faktor $#b#$ di dalam?"),
   "b": ("", r"Itu banyak gelombang dalam selang $2\pi$. Berapa lebar satu gelombang?")},
  steps=[S("Tulis satu putaran", r"#b#x=2\pi", "d_period", ask=r"Isi $\cos$ harus mencapai berapa agar satu gelombang selesai?", why=r"Polanya mulai berulang setelah isi $\cos$ bertambah $2\pi$."),
         S("Cari x", l="x =", a="2*pi/b", skill="b_eq1", ask="Berapa $x$ saat itu?", why="Bagi kedua ruas dengan $#b#$.")],
  b="3..25")

node("d_phase", "Pergeseran fase", "Phase shift", "d_amp c_transf b_fac_gcf", 4.4)
lesson(r"Keluarkan dulu pengali $x$ dari kurung. Bentuk $\sin(b(x-c))$ menunjukkan bahwa gelombang yang semula mulai di $0$ sekarang mulai di $x=c$. Geser $c$ dan ikuti titik awalnya.",
       r"\sin(bx-d)=\sin\left(b\left(x-\frac db\right)\right)",
       trap="$d$ belum menunjukkan besar pergeseran. Cari $x$ yang membuat isi kurung nol.",
       viz=dict(x=(0, "2*pi"), y=(-2, 2), pi=True, fns=["sin(2*(x-c))", dict(e="sin(2*x)", dash=1)], pts=[("c", 0)], sliders=[("c", 0, "pi", "pi/12", "pi/4")]))
mc(r"Grafik $y = \sin(#b#x - #a*pi#)$ adalah grafik $y = \sin #b#x$ yang digeser ke kanan sejauh $c$. Kalau rumusnya ditulis sebagai $\sin(#b#(x - c))$, nilai $c$ adalah", r"$#a*pi/b#$",
   [(r"$#a*pi#$", "b_fac_gcf", r"Jabarkan $#b#(x-#a*pi#)$. Apakah hasilnya $#b#x-#a*pi#$?"),
    (r"$#a*b*pi#$", "b_fac_gcf", r"Jabarkan $#b#(x-#a*b*pi#)$. Apakah hasilnya $#b#x-#a*pi#$?"),
    (r"$#a*pi/(2*b)#$", "", r"Pengali $x$ adalah $#b#$. Berapa $#a*pi#$ dibagi $#b#$?")],
   steps=[S("Keluarkan faktor", r"\sin(#b#x-#a*pi#)=\sin\left(#b#\left(x-#a*pi/b#\right)\right)", "b_fac_gcf", ask=r"Bagaimana $#b#x-#a*pi#$ ditulis dengan $#b#$ di depan kurung?", why="Kedua suku dibagi $#b#$."),
          S("Baca pergeserannya", r"c=#a*pi/b#", "c_sh_h", ask="Berapa $x$ yang membuat isi kurung nol?", why=r"Karena gelombang berulang, menambah satu periode, $#2*pi/b#$, memberi gambar yang sama. Rumus di soal menunjuk pergeseran yang ini.")],
   a=[1, 2, 3, 5, 7], b="2..5", where="gcd(a,b)==1")
q(r"Tulis $\cos(#a#x+#b#\pi)$ sebagai $\cos(#a#(x+c))$ dengan menyamakan argumennya. Berapa $c$?", "b*pi/a",
  {"b*pi": ("", "Keluarkan faktor di depan $x$ dari kedua suku."),
   "-b*pi/a": ("", "Periksa tanda setelah kurung dikalikan kembali.")},
  steps=[S("Samakan konstanta", r"#a#c=#b#\pi", ask="Apa hasil perkalian faktor luar dengan $c$?", why="Koefisien $x$ sudah sama."),
         S("Bagi koefisien", l="c=", a="b*pi/a", ask="Berapa nilai $c$?", why="Pergeseran ke kiri menghasilkan tanda tambah pada argumen.")],
  a="3..8", b="2..5", where="a>b", form="any")


node("d_g_tan", "Grafik tan dan sec", "Graphs of tan and sec", "d_tan_val c_va d_g_sin", 4.4)
lesson(r"$\tan$ dan $\sec$ sama-sama punya $\cos$ di penyebut. Setiap kali $\cos$ bernilai nol, muncul asimtot tegak. Geser $b$ dan lihat asimtot $\tan(bx)$ merapat.",
       r"\cos(bx)=0\iff bx=\frac\pi2+k\pi",
       trap=r"$\tan x=0$ saat $\sin x=0$. Itu titik potong, bukan asimtot.",
       viz=dict(x=("-pi", "pi"), y=(-4, 4), pi=True, fns=["tan(b*x)"], vlines=["pi/(2*b)", "-pi/(2*b)"], sliders=[("b", .5, 2, .5, 1)]))
mc(r"Asimtot tegak $y = #s:f# #b*x#$ yang terdekat dari $x = 0$ adalah", r"$x = \pm #pi/(2*b)#$",
   [(r"$x = \pm #pi/b#$", "d_axis", r"Di sana penyebutnya $\cos(\pm\pi)=-1$. Asimtot muncul saat penyebutnya nol."),
    (r"$x = 0$", "d_axis", r"Di $x=0$ penyebutnya $\cos0=1$. Apakah fungsinya bermasalah di sana?"),
    (r"$x = \pm #pi/(4*b)#$", "d_special_r", r"Di sana penyebutnya $\cos(\pm\frac\pi4)=\frac{\sqrt2}2$. Apakah itu nol?")],
   steps=[S("Nolkan penyebut", r"\cos #b*x#=0", "d_tan", ask=r"Fungsi apa yang ada di penyebut $#s:f# #b*x#$?", why=r"Pembilangnya tidak nol di sana, jadi nilainya membesar tanpa batas."),
          S("Cari sudutnya", r"#b*x#=\pm\frac{\pi}{2}", "d_axis", ask=r"Di sudut terdekat mana $\cos$ bernilai nol?", why="Titik paling atas dan paling bawah lingkaran satuan punya $x=0$."),
          S("Selesaikan x", r"x=\pm #pi/(2*b)#", "b_eq1", ask="Berapa $x$?", why="Bagi kedua ruas dengan pengali $x$, yaitu $#b#$.")],
   f=["\\tan", "\\sec"], b="1..3")

q(r"Berapa absis asimtot tegak pertama di kanan nol untuk $y=\tan(#a#x)$?", "pi/(2*a)",
  {"pi/2": ("", r"Yang mencapai $\pi/2$ adalah seluruh sudut."),
   "pi/a": ("", "Itu periode tangen. Pada absis itu grafik memotong sumbu mendatar.")},
  steps=[S("Cari nol penyebut", r"#a#x=\pi/2", ask="Kapan cosinus pertama kali nol untuk sudut positif?", why="Di sana sinus tidak nol."),
         S("Cari absis", l="x=", a="pi/(2*a)", ask="Berapa absisnya?", why="Bagi sudut dengan koefisien $x$.")],
  a="2..10", form="any")

# ---------- identitas ----------
node("d_pyid", "Identitas sin²x + cos²x = 1", "Pythagorean identity", "d_trig_pow d_pyth b_formula", 3.9)
lesson(r"Titik $(\cos x,\sin x)$ selalu berjarak $1$ dari pusat, jadi Pythagoras berlaku untuk koordinatnya. Dengan memindahkan satu suku, $1-\sin^2x$ dan $1-\cos^2x$ langsung dikenali.",
       r"\sin^2x+\cos^2x=1,\qquad1-\sin^2x=\cos^2x",
       trap=r"Yang berjumlah $1$ adalah kuadratnya. $\sin x+\cos x$ umumnya bukan $1$.")
q(r"Sederhanakan $#a# - #a##s:f[0]#^2 x$", "a*f[1](x)**2",
  {"a*f[1](x)": ("", r"Fungsinya sudah sesuai. Coba $x=60^\circ$ di soal dan di jawabanmu. Apakah nilainya sama?"),
   "0": ("b_unlike", r"Coba $x$ yang membuat $#s:f[0]# x=0$. Berapa nilai soalnya?")},
  work=work(vals={r"1-#s:f[0]#^2x": "f[1](x)**2", r"#a#-#a##s:f[0]#^2x": "a*f[1](x)**2"}),
  steps=[S("Keluarkan faktor", r"#a#-#a##s:f[0]#^2x=#a#(1-#s:f[0]#^2x)", "b_fac_gcf", ask="Faktor apa yang ada di kedua suku?", why="Setelah $#a#$ keluar, terlihat bentuk satu dikurangi kuadrat."),
         S("Pakai identitas", l=r"1-#s:f[0]#^2x =", a="f[1](x)**2", ask=r"Kuadrat apa yang tersisa kalau $#s:f[0]#^2x$ diambil dari $1$?", why=r"$\sin^2x$ dan $\cos^2x$ berjumlah $1$."),
         S("Susun hasil", l=r"#a#-#a##s:f[0]#^2x =", a="a*f[1](x)**2", skill="b_dist", ask="Bagaimana hasilnya setelah faktor $#a#$ dikembalikan?", why="Faktor di depan kurung tetap mengalikan.")],
  a="2..12", f=[("\\sin", sp.cos), ("\\cos", sp.sin)])
q(r"$\sin\theta = \dfrac{#a#}{#c#}$ dan $\theta$ di kuadran II. Berapa $\cos\theta$?", "-Rational(b,c)",
  {"Rational(b,c)": ("d_quad", "Besarnya sudah benar. Di kuadran II, titiknya di kiri atau di kanan sumbu-$y$?"),
   "1-Rational(a,c)": ("b_rad_sum", r"Itu memakai $\sin\theta+\cos\theta=1$. Yang berjumlah $1$ adalah kuadratnya.")},
  work=work(vals={r"\cos^2\theta": "Rational(b,c)**2", r"\lvert\cos\theta\rvert": "Rational(b,c)", r"\cos\theta": "-Rational(b,c)"}),
  steps=[S("Cari kuadratnya", r"\cos^2\theta=1-\frac{#a*a#}{#c*c#}=#Rational(b*b,c*c)#", "a_fr_addint", l=r"\cos^2\theta =", a="Rational(b,c)**2", ask=r"Berapa $1-\sin^2\theta$?", why="Kuadratkan pembilang dan penyebut, lalu kurangkan dari $1$."),
         S("Ambil akar", l=r"\lvert\cos\theta\rvert =", a="Rational(b,c)", skill="a_sqrt", ask=r"Berapa besar $\cos\theta$?", why="Kuadrat menyembunyikan tanda, jadi akar baru memberi besarnya."),
         S("Beri tanda", l=r"\cos\theta =", a="-Rational(b,c)", skill="d_quad", ask=r"Apa tanda $\cos$ di kuadran II?", why="Di kuadran II, koordinat $x$ negatif.")],
  a=[3, 5, 8, 4, 12, 15, 7, 24], b=[3, 5, 8, 4, 12, 15, 7, 24], c=[5, 13, 17, 25], where="a*a+b*b==c*c")

node("d_pyid2", "Identitas dengan tan dan sec", "Identities with tan and sec", "d_pyid d_tan", 4.2)
lesson(r"Bagi setiap suku $\sin^2x+\cos^2x=1$ dengan $\cos^2x$. Hasilnya identitas antara $\tan$ dan $\sec$. Membagi dengan $\sin^2x$ memberi pasangan $\cot$ dan $\csc$.",
       r"1+\tan^2x=\sec^2x,\qquad1+\cot^2x=\csc^2x",
       trap=r"Identitas ini berlaku untuk kuadrat. $1+\tan x$ tidak sama dengan $\sec x$.")
_pyth = lambda: [S("Mulai dari identitas dasar", r"\sin^2 #a*v#+\cos^2 #a*v#=1", "d_pyid", ask=r"Identitas mana yang menghubungkan $\sin$ dan $\cos$?", why="Identitas ini berlaku untuk sudut apa pun."),
                 S("Bagi dengan kuadrat cos", r"\frac{\sin^2 #a*v#}{\cos^2 #a*v#}+1=\frac{1}{\cos^2 #a*v#}", "b_rat_split", ask=r"Apa yang terjadi kalau setiap suku dibagi $\cos^2 #a*v#$?", why=r"$\tan$ dan $\sec$ sama-sama punya penyebut $\cos$.")]
mc(r"$1 + \tan^2 #a*v#$ sama dengan", r"$\sec^2 #a*v#$",
   [(r"$\csc^2 #a*v#$", "d_tan", r"$\tan$ punya penyebut $\cos$. Fungsi mana yang juga satu dibagi $\cos$?"),
    (r"$\cos^2 #a*v#$", "", r"$1+\tan^2 #a*v#$ tidak pernah kurang dari $1$. Bagaimana dengan $\cos^2 #a*v#$?"),
    (r"$1$", "d_pyid", r"Coba sudut $45^\circ$. Berapa $1+\tan^245^\circ$?")],
   steps=[*_pyth(), S("Ganti namanya", r"\tan^2 #a*v#+1=\sec^2 #a*v#", "d_tan", ask="Fungsi apa kedua pecahan itu?", why=r"$\frac{\sin}{\cos}$ adalah $\tan$, dan $\frac1{\cos}$ adalah $\sec$.")],
   a="1..3", v=[SYM["x"], SYM["t"], SYM["th"]])
mc(r"$\sec^2 #a*v# - 1$ sama dengan", r"$\tan^2 #a*v#$",
   [(r"$\cot^2 #a*v#$", "d_tan", r"Coba sudut $0$. $\sec^20-1=0$, sedangkan $\cot0$ tidak terdefinisi."),
    (r"$\sin^2 #a*v#$", "d_pyid", r"Coba sudut $45^\circ$. $\sec^245^\circ-1=1$. Berapa $\sin^245^\circ$?"),
    (r"$\cos^2 #a*v#$", "d_pyid", r"Coba sudut $0$. $\sec^20-1=0$. Berapa $\cos^20$?")],
   steps=[*_pyth(), S("Pindahkan satu", r"\tan^2 #a*v#=\sec^2 #a*v#-1", "b_eq1", ask=r"Bagaimana membuat $\sec^2-1$ di satu ruas?", why="Kurangi kedua ruas dengan $1$.")],
   a="1..3", v=[SYM["x"], SYM["t"], SYM["th"]])

node("d_simp", "Menyederhanakan bentuk trigonometri", "Simplifying trig expressions", "d_pyid2 b_rat_mul b_rat_add b_fac_ds", 4.4)
lesson(r"Tulis semuanya dengan $\sin$ dan $\cos$, lalu olah seperti pecahan aljabar. Di sini $\sin x$ berperan seperti satu huruf.",
       r"1-\sin^2x=(1-\sin x)(1+\sin x)", ex=3,
       trap=r"Yang boleh dicoret hanya faktor. Pada $\frac{1-\sin^2x}{1-\sin x}$, angka $1$ adalah suku.")
q(r"Sederhanakan $\tan #v# \cos #v#$", "sin(v)",
  {"1": ("", r"$\cos #v#$ memang habis. Apa yang tersisa di pembilang $\tan #v#$?"),
   "tan(v)": ("", r"Coba sudut $45^\circ$. Berapa nilai soalnya, dan berapa $\tan45^\circ$?")},
  steps=[S("Tulis tan sebagai pecahan", r"\tan #v#\cos #v#=\frac{\sin #v#}{\cos #v#}\cdot\cos #v#", "d_tan", ask=r"Bagaimana $\tan$ ditulis dengan $\sin$ dan $\cos$?", why=r"Dengan begitu $\cos #v#$ terlihat di atas dan di bawah."),
         S("Coret faktor", l=r"\tan #v#\cos #v# =", a="sin(v)", skill="b_rat_mul", ask="Faktor apa yang saling menghapus?", why=r"Ini berlaku untuk $\cos #v#\ne0$, yaitu di tempat $\tan #v#$ terdefinisi.")],
  v=[SYM["x"], SYM["t"], SYM["th"]])
q(r"Sederhanakan $\dfrac{1 - \cos^2 #v#}{\sin #v#}$", "sin(v)",
  {"1/sin(v)": ("d_pyid", r"Itu menganggap pembilangnya $1$. Berapa $1-\cos^2 #v#$?"),
   "1": ("", r"Pembilangnya $\sin^2 #v#$, dua faktor. Berapa yang tersisa setelah dibagi satu faktor?")},
  steps=[S("Kenali pembilang", l=r"1-\cos^2 #v# =", a="sin(v)**2", skill="d_pyid", ask=r"Kuadrat apa yang sama dengan $1-\cos^2 #v#$?", why=r"$\sin^2 #v#$ dan $\cos^2 #v#$ berjumlah $1$."),
         S("Coret faktor", r"\frac{\sin^2 #v#}{\sin #v#}=\sin #v#", "b_rat_cancel", l=r"\frac{\sin^2 #v#}{\sin #v#} =", a="sin(v)", ask=r"Berapa faktor $\sin #v#$ yang tersisa?", why=r"$\sin^2 #v#=\sin #v#\cdot\sin #v#$.")],
  v=[SYM["x"], SYM["t"], SYM["th"]])
q(r"Sederhanakan $\dfrac{1 - #s:f[0]#^2 x}{1 #s:s[0]# #s:f[0]# x}$", "1+s[1]*f[1](x)",
  {"f[1](x)": ("b_rat_cancel", r"Angka $1$ di atas dan di bawah adalah suku, jadi tidak bisa dicoret. Faktorkan pembilangnya dulu."),
   "1-s[1]*f[1](x)": ("b_fac_ds", "Itu penyebutnya, faktor yang tercoret. Faktor mana yang tersisa?")},
  steps=[S("Faktorkan pembilang", r"1-#s:f[0]#^2x=(1-#s:f[0]# x)(1+#s:f[0]# x)", "b_fac_ds", l=r"1-#s:f[0]#^2x =", a="(1-f[1](x))*(1+f[1](x))", ask="Bentuk selisih kuadrat apa yang terlihat?", why="$1$ adalah kuadrat dari $1$, jadi ini $A^2-B^2$."),
         S("Coret faktor", l=r"\frac{1-#s:f[0]#^2x}{1#s:s[0]##s:f[0]# x} =", a="1+s[1]*f[1](x)", skill="b_rat_cancel", ask="Faktor mana yang sama dengan penyebut?", why="Seluruh penyebut muncul sebagai satu faktor di pembilang.")],
  f=[("\\sin", sp.sin), ("\\cos", sp.cos)], s=[("-", 1), ("+", -1)])

node("d_cof", "Identitas sudut komplemen", "Cofunction identities", "d_uc d_ratio", 3.9)
lesson(r"Kedua sudut lancip segitiga siku-siku berjumlah $\frac\pi2$. Sisi depan bagi sudut yang satu adalah sisi samping bagi yang lain, jadi $\sin$ dan $\cos$ bertukar.",
       r"\sin\theta=\frac bc=\cos\alpha,\qquad\alpha=\frac\pi2-\theta", fig=rtri("a", "b", "c", "θ", "α"),
       trap=r"$\cos\left(\frac\pi2-x\right)$ tidak bisa dipecah menjadi $\cos\frac\pi2-\cos x$.")
mc(r"$#s:f[0]#\left(\dfrac{\pi}{2} - #v#\right)$ sama dengan", r"$#s:f[1]# #v#$",
   [(r"$-#s:f[0]# #v#$", "", "Coba $#v#=0$. Apakah kedua nilainya sama?"),
    (r"$-#s:f[1]# #v#$", "", r"Kalau $#v#$ lancip, $\frac\pi2-#v#$ juga lancip. Bisakah nilainya negatif?"),
    (r"$\dfrac{\pi}{2} - #s:f[0]# #v#$", "d_trig_fn", r"Seluruh $\frac\pi2-#v#$ adalah masukan $#s:f[0]#$. Pengurangannya tidak bisa dikeluarkan.")],
   steps=[S("Gambar segitiganya", r"\alpha=\frac{\pi}{2}-#v#", "d_angles", ask=r"Di segitiga siku-siku bersudut $#v#$, berapa sudut lancip satunya?", why=r"Ketiga sudutnya berjumlah $\pi$, dan satu di antaranya $\frac\pi2$."),
          S("Bandingkan sisinya", r"#s:f[0]#\alpha=\frac{\text{#s:f[2]#}}{\text{miring}}=#s:f[1]# #v#", "d_ratio", ask=r"Sisi yang dipakai $#s:f[0]#\alpha$ terletak di mana kalau dilihat dari $#v#$?", why=r"Nama sisinya dilihat dari $#v#$. Untuk sudut yang tidak lancip, rumusnya tetap berlaku.")],
   f=[("\\cos", "\\sin", "depan"), ("\\sin", "\\cos", "samping")], v=[SYM["x"], SYM["t"], SYM["th"]])
q(r"Jika $\sin x=\dfrac{#a#}{#b#}$, hitung $\cos(\pi/2-x)$.", "a/b",
  {"-a/b": ("", "Periksa tanda dengan memilih sudut lancip."), "sqrt(b**2-a**2)/b": ("", r"Ini nilai $|\cos x|$. Sudut yang ditanyakan adalah komplemen $x$.")},
  steps=[S("Gunakan komplemen", r"\cos(\pi/2-x)=\sin x=#a/b#", l=r"\cos(\pi/2-x)=", a="a/b", ask="Fungsi apa yang berubah menjadi cosinus sudut komplemen?", why="Pada lingkaran satuan, pencerminan terhadap garis $y=x$ menukar kedua koordinat.")],
  a="2..6", b="3..10", where="a<b and gcd(a,b)==1")


node("d_sum", "Rumus jumlah dan selisih sudut", "Sum and difference formulas", "d_trig_fn d_ref b_rad_mul", 4.3)
lesson(r"$\sin$ dari jumlah bukan jumlah $\sin$. Rumus $\sin$ mencampur $\sin$ dan $\cos$ di tiap suku, dan tandanya mengikuti soal. Rumus $\cos$ mengelompokkan yang sejenis, dan tandanya berbalik.",
       r"\begin{aligned}\sin(A\pm B)&=\sin A\cos B\pm\cos A\sin B\\\cos(A\pm B)&=\cos A\cos B\mp\sin A\sin B\end{aligned}", ex=3,
       trap="Kalau ragu, uji dengan $B=0$. Hasilnya harus kembali ke fungsi semula.")
mc(r"$\sin(#s:v[0]# + #s:v[1]#)$ sama dengan", r"$\sin #s:v[0]# \cos #s:v[1]# + \cos #s:v[0]# \sin #s:v[1]#$",
   [(r"$\sin #s:v[0]# + \sin #s:v[1]#$", "d_trig_fn", r"Coba kedua sudut $90^\circ$. $\sin180^\circ=0$. Berapa jumlah ini?"),
    (r"$\sin #s:v[0]# \sin #s:v[1]# + \cos #s:v[0]# \cos #s:v[1]#$", "", r"Coba kedua sudut $0$. $\sin0=0$. Berapa nilai pilihan ini?"),
    (r"$\sin #s:v[0]# \cos #s:v[1]# - \cos #s:v[0]# \sin #s:v[1]#$", "", r"Itu $\sin(#s:v[0]#-#s:v[1]#)$. Untuk $\sin$, tanda di tengah mengikuti tanda di dalam kurung.")],
   msg=r"Cek dengan $#s:v[1]#=0$: rumus ini menjadi $\sin #s:v[0]#\cdot1+\cos #s:v[0]#\cdot0=\sin #s:v[0]#$.",
   v=[("x", "h"), ("x", "y"), ("A", "B"), ("\\alpha", "\\beta")])
mc(r"$\cos(#s:v[0]# + #s:v[1]#)$ sama dengan", r"$\cos #s:v[0]# \cos #s:v[1]# - \sin #s:v[0]# \sin #s:v[1]#$",
   [(r"$\cos #s:v[0]# + \cos #s:v[1]#$", "d_trig_fn", r"Coba kedua sudut $0$. $\cos0=1$. Berapa jumlah ini?"),
    (r"$\cos #s:v[0]# \cos #s:v[1]# + \sin #s:v[0]# \sin #s:v[1]#$", "", r"Itu $\cos(#s:v[0]#-#s:v[1]#)$. Untuk $\cos$, tanda di tengah berlawanan dengan tanda di dalam kurung."),
    (r"$\sin #s:v[0]# \cos #s:v[1]# + \cos #s:v[0]# \sin #s:v[1]#$", "", r"Itu $\sin(#s:v[0]#+#s:v[1]#)$.")],
   msg=r"Cek dengan kedua sudut $90^\circ$: rumus ini memberi $0\cdot0-1\cdot1=-1$, sama dengan $\cos180^\circ$.",
   v=[("x", "h"), ("x", "y"), ("A", "B"), ("\\alpha", "\\beta")])
q(r"Tulis $#A#^\circ #s:r[2]# #B#^\circ=#C#^\circ$, lalu hitung $#s:r[3]# #C#^\circ$.", "u+k*w",
  {"f(A)+(C-A)/B*f(B)": ("d_trig_fn", r"Itu $#s:r[3]# #A#^\circ #s:r[2]# #s:r[3]# #B#^\circ$. Rumus sudutnya memerlukan $\sin$ dan $\cos$ dari kedua sudut."),
   "u-k*w": ("", r"Kedua hasil kalinya sudah sesuai. Periksa tanda di antara keduanya.")},
  work=work(vals={r"#s:r[4]# #A#^\circ#s:r[5]# #B#^\circ": "u", r"#s:r[6]# #A#^\circ#s:r[7]# #B#^\circ": "w", r"#s:r[3]# #C#^\circ": "u+k*w"}),
  steps=[S("Tulis rumusnya", r"#s:r[3]# #C#^\circ=#s:r[4]# #A#^\circ#s:r[5]# #B#^\circ #s:r[8]# #s:r[6]# #A#^\circ#s:r[7]# #B#^\circ", ask=r"Rumus mana yang cocok, dan apa tanda di tengahnya?", why=r"Untuk $\sin$ tandanya mengikuti soal, untuk $\cos$ tandanya berbalik."),
         S("Hitung hasil kali pertama", l=r"#s:r[4]# #A#^\circ#s:r[5]# #B#^\circ =", a="u", skill="b_rad_mul", ask="Berapa hasil kali kedua nilai istimewanya?", why=r"Kalikan pembilang dan penyebut. $\sqrt2\cdot\sqrt3=\sqrt6$."),
         S("Hitung hasil kali kedua", l=r"#s:r[6]# #A#^\circ#s:r[7]# #B#^\circ =", a="w", skill="b_rad_mul", ask="Berapa hasil kali pada suku kedua?", why="Nilainya diambil dari tabel sudut istimewa."),
         S("Gabungkan", l=r"#s:r[3]# #C#^\circ =", a="u+k*w", skill="b_rad_add", ask="Berapa jumlah atau selisihnya?", why=r"$\sqrt6$ dan $\sqrt2$ bukan akar sejenis, jadi keduanya dibiarkan terpisah.")],
  let={"A": "r[0]", "B": "r[1]", "C": "r[9]", "k": "r[10]", "F": "pi/180", "u": "r[11](A*F)*r[12](B*F)", "w": "r[13](A*F)*r[14](B*F)", "f": "r[15]"},
  r=[(A, B, s, "\\" + f, *(("\\sin", "\\cos", "\\cos", "\\sin", s) if f == "sin" else ("\\cos", "\\cos", "\\sin", "\\sin", "-" if s == "+" else "+")),
      A + B if s == "+" else A - B, (1 if s == "+" else -1) * (1 if f == "sin" else -1),
      *((sp.sin, sp.cos, sp.cos, sp.sin) if f == "sin" else (sp.cos, sp.cos, sp.sin, sp.sin)), D)
     for f in ("sin", "cos") for D in (sp.Lambda(SYM["x"], getattr(sp, f)(SYM["x"] * sp.pi / 180)),) for A, B, s in ((45, 30, "+"), (60, 45, "+"), (45, 30, "-"))])

node("d_double", "Rumus sudut ganda", "Double-angle formulas", "d_sum d_pyid", 4.4)
lesson(r"Tulis $2x$ sebagai $x+x$, lalu pakai rumus jumlah. $\cos2x$ punya tiga bentuk. Pilih yang memakai fungsi yang sudah diketahui.",
       r"\begin{aligned}\sin2x&=2\sin x\cos x\\\cos2x&=\cos^2x-\sin^2x=2\cos^2x-1=1-2\sin^2x\end{aligned}",
       trap=r"$\sin2x$ bukan $2\sin x$. Di $x=90^\circ$, nilainya $0$ dan $2$.")
mc(r"$\sin 2#v#$ sama dengan", r"$2\sin #v#\cos #v#$",
   [(r"$2\sin #v#$", "d_trig_fn", r"Coba $#v#=90^\circ$ pada kedua bentuk. Apakah nilainya sama?"),
    (r"$\sin^2 #v#$", "d_trig_pow", r"Coba $#v#=90^\circ$. $\sin180^\circ=0$. Berapa $\sin^290^\circ$?"),
    (r"$\sin^2 #v# - \cos^2 #v#$", "", r"Coba $#v#=0$. $\sin0=0$. Berapa nilai pilihan ini?")],
   steps=[S("Pecah sudutnya", r"\sin2#v#=\sin(#v#+#v#)", ask=r"Bagaimana $2#v#$ ditulis sebagai jumlah?", why="Rumus jumlah berlaku untuk dua sudut apa pun, termasuk dua sudut yang sama."),
          S("Pakai rumus jumlah", r"\sin #v#\cos #v#+\cos #v#\sin #v#", "d_sum", ask="Apa hasil rumus jumlah kalau kedua sudutnya sama?", why=r"Setiap suku memuat satu $\sin$ dan satu $\cos$."),
          S("Gabungkan", r"2\sin #v#\cos #v#", "b_like", ask="Apakah kedua suku itu sejenis?", why="Urutan perkalian tidak mengubah hasil, jadi kedua sukunya sama.")],
   v=[SYM["x"], SYM["t"], SYM["th"]])
q(r"Jika $\cos x = \dfrac{#a#}{#b#}$, berapa $\cos 2x$?", "2*Rational(a,b)**2-1",
  {"2*Rational(a,b)": ("d_trig_fn", r"Itu $2\cos x$. Angka $2$ ada di dalam $\cos$, bukan di depannya."),
   "Rational(a,b)**2": ("", r"Itu $\cos^2x$. Menggandakan sudut berbeda dari mengkuadratkan nilainya.")},
  work=work(vals={r"\cos^2x": "Rational(a,b)**2", r"2\cos^2x": "2*Rational(a,b)**2", r"\cos2x": "2*Rational(a,b)**2-1"}),
  steps=[S("Pilih rumus", r"\cos2x=2\cos^2x-1", ask=r"Bentuk mana yang hanya memerlukan $\cos x$?", why=r"$\sin x$ tidak diketahui, jadi pakai bentuk tanpa $\sin$."),
         S("Kuadratkan", l=r"\cos^2x =", a="Rational(a,b)**2", skill="a_pow_frac", ask=r"Berapa kuadrat $\cos x$?", why="Pembilang dan penyebut sama-sama dikuadratkan."),
         S("Selesaikan", r"\cos2x=2\cdot#Rational(a,b)**2#-1=#2*Rational(a,b)**2-1#", "a_fr_addint", l=r"\cos2x =", a="2*Rational(a,b)**2-1", ask="Berapa hasil setelah dikali $2$ dan dikurangi $1$?", why="Hasilnya boleh negatif, tetapi harus antara $-1$ dan $1$.")],
  a="1..6", b="2..7", where="gcd(a,b)==1 and a<b")

node("d_half", "Rumus penurun pangkat", "Power-reducing formulas", "d_double b_formula", 4.7)
lesson(r"Bebaskan $\sin^2x$ atau $\cos^2x$ dari rumus $\cos2x$. Kuadratnya hilang, dan sebagai gantinya muncul sudut $2x$. Bentuk ini jauh lebih mudah diintegralkan.",
       r"\sin^2x=\frac{1-\cos2x}2,\qquad\cos^2x=\frac{1+\cos2x}2",
       trap=r"Pastikan tandanya dengan $x=0$. $\sin^20=0$, jadi pembilangnya harus $1-\cos0$.")
mc(r"$#s:f[0]#^2 #v#$ sama dengan", r"$\dfrac{1 #s:f[1]# \cos 2#v#}{2}$",
   [(r"$\dfrac{1 #s:f[2]# \cos 2#v#}{2}$", "", r"Coba $#v#=0$. $#s:f[0]#^20=#f[5]#$. Berapa nilai pilihan ini?"),
    (r"$\dfrac{1 #s:f[1]# \sin 2#v#}{2}$", "d_double", r"Coba $#v#=0$. $#s:f[0]#^20=#f[5]#$. Berapa nilai pilihan ini?"),
    (r"$1 #s:f[1]# \cos 2#v#$", "b_formula", r"Nilai terbesar $#s:f[0]#^2 #v#$ adalah $1$. Berapa nilai terbesar pilihan ini?")],
   steps=[S("Pilih bentuk cos 2x", r"\cos2#v#=#s:f[3]# #v##s:f[4]#", "d_double", ask=r"Bentuk $\cos2#v#$ mana yang hanya memuat $#s:f[0]#^2 #v#$?", why="Dengan satu fungsi saja, kuadratnya bisa dibebaskan."),
          S("Pisahkan kuadratnya", r"2#s:f[0]#^2 #v#=1#s:f[1]#\cos2#v#", "b_formula", ask="Bagaimana memindahkan suku lainnya?", why="Pindahkan suku satu per satu sambil menjaga tandanya."),
          S("Bagi dua", r"#s:f[0]#^2 #v#=\frac{1#s:f[1]#\cos2#v#}{2}", "b_formula", ask="Bagaimana menghilangkan faktor $2$?", why="Seluruh ruas kanan dibagi, bukan hanya satu suku.")],
   f=[("\\sin", "-", "+", "1-2\\sin^2", "", 0), ("\\cos", "+", "-", "2\\cos^2", "-1", 1)], v=[SYM["x"], SYM["t"], SYM["th"]])
q(r"Jika $\cos(2x)=\dfrac{1}{#a#}$, berapa $\sin^2 x$?", "(a-1)/(2*a)",
  {"(a+1)/(2*a)": ("", "Tanda tambah memberi kuadrat cosinus."), "(a-1)/a": ("", "Periksa koefisien kuadrat sinus dalam rumus sudut ganda.")},
  steps=[S("Gunakan sudut ganda", r"1-2\sin^2 x=\frac1{#a#}", "d_double", ask="Rumus mana yang hanya memuat sinus di ruas kiri?", why="Rumus ini langsung memuat kuadrat yang dicari."),
         S("Isolasi kuadrat sinus", l=r"\sin^2 x=", a="(a-1)/(2*a)", ask="Bagaimana menghilangkan faktor dua?", why="Kurangkan nilai cosinus dari satu, lalu bagi dua.")],
  a="2..13")


node("d_prod", "Mengubah perkalian menjadi penjumlahan", "Product-to-sum formulas", "d_sum b_sys", 4.9)
lesson("Tulis rumus $\\sin(A+B)$ dan $\\sin(A-B)$, lalu jumlahkan. Satu suku habis dan yang lain muncul dua kali. Cara yang sama pada rumus $\\cos$ memberi dua rumus lainnya.",
       r"\begin{aligned}2\sin A\cos B&=\sin(A+B)+\sin(A-B)\\2\cos A\cos B&=\cos(A-B)+\cos(A+B)\\2\sin A\sin B&=\cos(A-B)-\cos(A+B)\end{aligned}",
       trap="Kalau di soal tidak ada faktor $2$, bagi hasilnya dengan $2$.")
mc(r"$2\sin A\cos B$ sama dengan", r"$\sin(A + B) + \sin(A - B)$",
   [(r"$\cos(A - B) - \cos(A + B)$", "", r"Coba $B=0$. Ruas kiri menjadi $2\sin A$. Berapa pilihan ini?"),
    (r"$\sin(A + B) - \sin(A - B)$", "", r"Coba $B=0$. Ruas kiri menjadi $2\sin A$. Berapa pilihan ini?"),
    (r"$\sin 2A + \cos 2B$", "d_trig_fn", r"Coba $A=90^\circ$ dan $B=0$. Ruas kiri menjadi $2$. Berapa pilihan ini?")],
   steps=[S("Tulis kedua rumus", r"\sin(A\pm B)=\sin A\cos B\pm\cos A\sin B", "d_sum", ask=r"Rumus mana yang memuat $\sin A\cos B$?", why=r"Kedua rumus memuat suku $\sin A\cos B$ dengan tanda yang sama."),
          S("Jumlahkan", r"\sin(A+B)+\sin(A-B)=2\sin A\cos B", "b_like", ask="Suku mana yang habis kalau keduanya dijumlahkan?", why=r"Suku $\cos A\sin B$ muncul sekali positif dan sekali negatif.")])
mc(r"Ubah $\sin(#a#x)\sin(#b#x)$ menjadi selisih dua cosinus.",
   r"$\tfrac12[\cos(#a-b#x)-\cos(#a+b#x)]$",
   [(r"$\cos(#a-b#x)-\cos(#a+b#x)$", "", r"Rumus selisih cosinus itu menghasilkan dua kali perkalian semula."),
    (r"$\tfrac12[\cos(#a+b#x)-\cos(#a-b#x)]$", "d_sum", "Periksa tanda suku sinus pada cosinus jumlah dua sudut.")],
   steps=[S("Kurangkan rumus", r"\cos(A-B)-\cos(A+B)=2\sin A\sin B", "d_sum", ask="Bagaimana menghilangkan hasil kali cosinus?", why="Kedua rumus memuat hasil kali cosinus dengan tanda yang sama."),
          S("Bagi dua", r"\tfrac12[\cos(#a-b#x)-\cos(#a+b#x)]", ask="Berapa selisih dan jumlah kedua sudut?", why=r"Gunakan $A=#a#x$ dan $B=#b#x$. Faktor dua di ruas kanan harus dibagi.")],
   a="4..9", b="2..6", where="a>b+1")


node("d_verify", "Memeriksa kebenaran identitas", "Verifying identities", "d_simp b_eq_types", 4.6)
lesson("Untuk membantah, cukup satu $x$ yang membuat kedua ruas berbeda. Untuk membuktikan, ubah satu ruas sampai menjadi ruas lainnya.",
       r"x=90^\circ:\quad\sin2x=0\ne2=2\sin x",
       trap=r"Cocok di satu sudut belum membuktikan identitas. $\sin x+\cos x=1$ benar di $x=0$, tetapi tidak di $x=45^\circ$.")
mc(r"Mana yang merupakan identitas (benar untuk semua $x$ yang terdefinisi)?", r"$#s:r[0]#$",
   [(r"$\sin x + \cos x = 1$", "d_pyid", r"Coba $x=45^\circ$. Berapa jumlah kedua nilainya?"),
    (r"$\sin 2x = 2\sin x$", "d_trig_fn", r"Coba $x=90^\circ$ pada kedua ruas."),
    (r"$\sqrt{1 - \sin^2 x} = \cos x$", "b_rad_var", r"Coba $x=180^\circ$. Bisakah akar kuadrat menghasilkan bilangan negatif?")],
   steps=[S("Bantah dengan contoh", r"\begin{aligned}x=45^\circ&:\ \sin x+\cos x=\sqrt2\\x=90^\circ&:\ \sin2x=0\ne2\\x=180^\circ&:\ \sqrt{1-0}=1\ne-1\end{aligned}", "d_axis", ask="Sudut mana yang mudah dipakai untuk menguji tiap pilihan?", why="Satu sudut yang gagal sudah menggugurkan sebuah pilihan."),
          S("Buktikan sisanya", "#s:r[1]#", "d_simp", ask="Bagaimana mengubah ruas kiri menjadi ruas kanan?", why="Setiap langkah berlaku untuk semua $x$ yang terdefinisi.")],
   r=[(r"\dfrac{\sin x}{\tan x} = \cos x", r"\frac{\sin x}{\tan x}=\sin x\cdot\frac{\cos x}{\sin x}=\cos x"),
      (r"\cos x \tan x = \sin x", r"\cos x\tan x=\cos x\cdot\frac{\sin x}{\cos x}=\sin x"),
      (r"\sec x \cos x = 1", r"\sec x\cos x=\frac{1}{\cos x}\cdot\cos x=1"),
      (r"(\sin x + \cos x)^2 = 1 + \sin 2x", r"\sin^2x+2\sin x\cos x+\cos^2x=1+\sin2x"),
      (r"\cos^2 x - \sin^2 x = 1 - 2\sin^2 x", r"\cos^2x-\sin^2x=(1-\sin^2x)-\sin^2x=1-2\sin^2x")])

mc(r"Mana nilai $x$ yang membantah dugaan $\sin(#a#x)=#a#\sin x$ untuk semua $x$?",
   r"$\pi/2$", [(r"$0$", "", "Kedua ruas nol di sini."), (r"$\pi$", "", "Sinus setiap kelipatan bulat dari pi bernilai nol.")],
   msg=r"Untuk $x=\pi/2$, ruas kanan bernilai $#a#$, sementara nilai ruas kiri paling besar satu.", a="2..10")

# ---------- persamaan dan invers ----------
node("d_eq", "Persamaan trigonometri dasar", "Basic trig equations", "d_ref d_g_sin b_eq2", 4.2)
lesson(r"Cari semua titik lingkaran satuan yang koordinatnya cocok. Satu putaran biasanya memuat dua. Geser $k$ dan hitung perpotongan $y=\sin x$ dengan $y=k$.",
       r"\cos x=\cos\alpha:\ x=\alpha,\ 2\pi-\alpha\qquad\sin x=\sin\alpha:\ x=\alpha,\ \pi-\alpha",
       trap="Setelah menemukan satu sudut, cari pasangannya: cerminkan terhadap sumbu-$x$ untuk $\\cos$, terhadap sumbu-$y$ untuk $\\sin$.",
       viz=dict(x=(0, "2*pi"), y=(-2, 2), pi=True, fns=["sin(x)"], hlines=["k"], sliders=[("k", -1.5, 1.5, .25, .5)]))
q(r"Selesaikan $#s:r[0]#$ untuk $0 \leq x < 2\pi$.", ["pi*r[1]", "2*pi-pi*r[1]"],
  {"pi-pi*r[1]": ("d_quad", r"Di sudut itu $\cos$ berlawanan tanda. Di mana lagi koordinat $x$ titiknya sama?")},
  labels=["$x_1 =$", "$x_2 =$"], un=True,
  work=work(solve=("x", ["pi*r[1]", "2*pi-pi*r[1]"])),
  steps=[S("Pisahkan cos", l=r"\cos x =", a="cos(pi*r[1])", skill="b_eq1", ask=r"Berapa $\cos x$ sendirian?", why="Bagi kedua ruas dengan $2$."),
         S("Cari sudut pertama", l="x_1 =", a="pi*r[1]", skill="d_ref", ask=r"Sudut mana di setengah lingkaran atas yang cocok?", why=r"$\cos$ positif di kuadran I dan negatif di kuadran II."),
         S("Cari pasangannya", r"x_2=2\pi-#pi*r[1]#=#2*pi-pi*r[1]#", l="x_2 =", a="2*pi-pi*r[1]", ask="Titik mana lagi yang posisi mendatarnya sama?", why="Pencerminan terhadap sumbu-$x$ tidak mengubah koordinat $x$.")],
  r=[(r"2\cos x = 1", R_(1, 3)), (r"2\cos x = -1", R_(2, 3)), (r"2\cos x = \sqrt{2}", R_(1, 4)), (r"2\cos x = -\sqrt{2}", R_(3, 4)), (r"2\cos x = \sqrt{3}", R_(1, 6)), (r"2\cos x = -\sqrt{3}", R_(5, 6))])
q(r"Selesaikan $#s:r[0]#$ untuk $0 \leq x < 2\pi$.", ["pi*r[1]", "pi*r[2]"],
  {"pi*r[3]": ("d_quad", r"Di sudut itu $\sin$ berlawanan tanda. Di mana koordinat $y$ titiknya bertanda sesuai?")},
  labels=["$x_1 =$", "$x_2 =$"], un=True,
  work=work(solve=("x", ["pi*r[1]", "pi*r[2]"])),
  steps=[S("Pisahkan sin", l=r"\sin x =", a="sin(pi*r[1])", skill="b_eq1", ask=r"Berapa $\sin x$ sendirian?", why="Bagi kedua ruas dengan $2$."),
         S("Cari sudut pertama", l="x_1 =", a="pi*r[1]", skill="d_ref", ask="Sudut mana yang cocok?", why=r"$\sin$ positif di kuadran I dan II, negatif di kuadran III dan IV."),
         S("Cari pasangannya", l="x_2 =", a="pi*r[2]", ask="Titik mana lagi yang tingginya sama?", why="Pencerminan terhadap sumbu-$y$ tidak mengubah koordinat $y$.")],
  r=[(r"2\sin x = 1", R_(1, 6), R_(5, 6), R_(7, 6)), (r"2\sin x = -1", R_(7, 6), R_(11, 6), R_(5, 6)), (r"2\sin x = \sqrt{2}", R_(1, 4), R_(3, 4), R_(5, 4)), (r"2\sin x = -\sqrt{2}", R_(5, 4), R_(7, 4), R_(3, 4)), (r"2\sin x = \sqrt{3}", R_(1, 3), R_(2, 3), R_(4, 3)), (r"2\sin x = -\sqrt{3}", R_(4, 3), R_(5, 3), R_(2, 3))])
q(r"Selesaikan $#s:r[0]#$ untuk $0 \leq x < 2\pi$.", "r[1]*pi/2",
  {"r[2]*pi/2": ("d_axis", "Masukkan jawabanmu kembali ke persamaannya. Berapa nilai ruas kirinya?"),
   "r[3]*pi/2": ("d_axis", "Cari titiknya dulu. Di ujung mana lingkaran satuan punya koordinat itu?")},
  steps=[S("Cari titiknya", r"P=(#cos(r[1]*pi/2)#,\,#sin(r[1]*pi/2)#)", "d_uc", ask="Titik mana di lingkaran satuan yang koordinatnya cocok?", why=r"Nilai $1$ dan $-1$ hanya dicapai di satu ujung lingkaran."),
         S("Baca sudutnya", l="x =", a="r[1]*pi/2", skill="d_axis", ask="Berapa putaran dari $(1,0)$ sampai ke titik itu?", why=r"Setiap seperempat putaran adalah $\frac\pi2$.")],
  labels=["$x =$"], r=[(r"\sin x = -1", 3, 1, 2), (r"\sin x = 1", 1, 0, 3), (r"\cos x = -1", 2, 3, 1), (r"\cos x = 1", 0, 1, 2)])

node("d_eq_q", "Persamaan trigonometri dengan pemfaktoran", "Trig equations by factoring", "d_eq b_q_fac d_pyid", 4.6)
lesson("Pindahkan semua ke satu ruas dan faktorkan. Nolkan tiap faktor, lalu kumpulkan sudutnya. Sudut yang muncul dari dua faktor dihitung sekali.",
       r"2\sin^2x=\sin x\iff\sin x\,(2\sin x-1)=0", ex=2,
       trap=r"Membagi kedua ruas dengan $\sin x$ membuang penyelesaian dari $\sin x=0$.")
_one = "Itu penyelesaian dari satu faktor saja. Apakah faktor lainnya juga bisa nol?"
_both = lambda c: rf"Setiap faktor nol di dua sudut. Adakah sudut yang sama?" if c else ""
_sin0, _cos0 = r"\sin x=0:\ x=0,\ \pi", r"\cos x=0:\ x=\frac\pi2,\ \frac{3\pi}2"
q(r"Berapa banyak penyelesaian $#s:r[0]# = 0$ untuk $0 \leq x < 2\pi$?", "r[1]*1", {"r[2]*1": ("b_zero", "#s:r[4]#"), "r[3]*1": ("", "#s:r[5]#")},
  steps=[S("Nolkan faktor pertama", "#s:r[6]#", "d_eq", ask="Di sudut mana faktor pertama nol?", why="Hasil kali nol kalau salah satu faktornya nol."),
         S("Nolkan faktor kedua", "#s:r[7]#", "d_eq", ask="Di sudut mana faktor kedua nol?", why=r"Ingat selangnya: $0$ termasuk, $2\pi$ tidak."),
         S("Hitung sudut berbeda", l=r"\text{Banyak penyelesaian} =", a="r[1]*1", skill="b_set", ask="Ada berapa sudut yang berbeda?", why="Sudut yang muncul dua kali tetap satu penyelesaian.")],
  r=[(r"\sin x \cos x", 4, 2, 1, _one, "Setiap faktor nol di dua titik lingkaran. Berapa seluruhnya?", _sin0, _cos0),
     (r"(2\cos x - 1)\sin x", 4, 2, 3, _one, _both(1), r"\cos x=\frac12:\ x=\frac\pi3,\ \frac{5\pi}3", _sin0),
     (r"(2\sin x - 1)\cos x", 4, 2, 3, _one, _both(1), r"\sin x=\frac12:\ x=\frac\pi6,\ \frac{5\pi}6", _cos0),
     (r"(\cos x + 1)\sin x", 2, 1, 3, _one, r"Sudut $\pi$ menolkan kedua faktor. Berapa kali ia dihitung?", r"\cos x=-1:\ x=\pi", _sin0),
     (r"(\sin x - 1)\cos x", 2, 1, 3, _one, r"Sudut $\frac\pi2$ menolkan kedua faktor. Berapa kali ia dihitung?", r"\sin x=1:\ x=\frac\pi2", _cos0),
     (r"(\sin x - 2)\cos x", 2, 1, 4, r"$\cos x=0$ di titik paling atas dan paling bawah lingkaran. Ada berapa sudutnya?", r"Bisakah $\sin x$ bernilai $2$?", r"\sin x=2:\ \text{tidak ada}", _cos0),
     (r"(\cos x - 1)(2\sin x + 1)", 3, 1, 4, _one, r"$x=2\pi$ tidak termasuk selang. Jadi ada berapa sudut dengan $\cos x=1$?", r"\cos x=1:\ x=0", r"\sin x=-\frac12:\ x=\frac{7\pi}6,\ \frac{11\pi}6")])
q(r"Berapa banyak penyelesaian $#s:r[0]#$ untuk $0 \leq x < 2\pi$?", "r[1]*1",
  {"r[2]*1": ("b_zero", r"Kalau kedua ruas dibagi $#s:r[4]#$, sudut yang membuat $#s:r[4]#=0$ ikut hilang."),
   "r[3]*1": ("b_q_sqrt", r"Bilangan positif punya dua akar, positif dan negatif. Bagaimana dengan $#s:r[4]#$ yang negatif?")},
  steps=[S("Faktorkan", "#s:r[5]#=0", "b_q_fac", ask="Bagaimana bentuknya setelah semua dipindah ke satu ruas?", why=r"Perlakukan $\sin x$ atau $\cos x$ seperti satu huruf."),
         S("Nolkan faktor pertama", "#s:r[6]#", "d_eq", ask="Di sudut mana faktor pertama nol?", why="Hasil kali nol kalau salah satu faktornya nol."),
         S("Nolkan faktor kedua", "#s:r[7]#", "d_eq", ask="Di sudut mana faktor kedua nol?", why=r"Ingat selangnya: $0$ termasuk, $2\pi$ tidak."),
         S("Hitung sudut berbeda", l=r"\text{Banyak penyelesaian} =", a="r[1]*1", skill="b_set", ask="Ada berapa sudut yang berbeda?", why="Semua sudut dari kedua faktor dikumpulkan.")],
  r=[(r"2\sin^2 x = \sin x", 4, 2, sp.nan, r"\sin x", r"\sin x\,(2\sin x-1)", _sin0, r"\sin x=\frac12:\ x=\frac\pi6,\ \frac{5\pi}6"),
     (r"2\cos^2 x = \cos x", 4, 2, sp.nan, r"\cos x", r"\cos x\,(2\cos x-1)", _cos0, r"\cos x=\frac12:\ x=\frac\pi3,\ \frac{5\pi}3"),
     (r"\sin^2 x = \sin x", 3, 1, sp.nan, r"\sin x", r"\sin x\,(\sin x-1)", _sin0, r"\sin x=1:\ x=\frac\pi2"),
     (r"\cos^2 x = \cos x", 3, 1, sp.nan, r"\cos x", r"\cos x\,(\cos x-1)", _cos0, r"\cos x=1:\ x=0"),
     (r"\sin^2 x = 1", 2, sp.nan, 1, r"\sin x", r"(\sin x-1)(\sin x+1)", r"\sin x=1:\ x=\frac\pi2", r"\sin x=-1:\ x=\frac{3\pi}2"),
     (r"4\cos^2 x = 1", 4, sp.nan, 2, r"\cos x", r"(2\cos x-1)(2\cos x+1)", r"\cos x=\frac12:\ x=\frac\pi3,\ \frac{5\pi}3", r"\cos x=-\frac12:\ x=\frac{2\pi}3,\ \frac{4\pi}3")])

node("d_eq_m", "Persamaan dengan sudut kelipatan", "Equations with multiple angles", "d_eq d_amp", 4.7)
lesson("Saat $x$ menempuh satu putaran, $nx$ menempuh $n$ putaran. Cari semua nilai $nx$ dulu, baru bagi dengan $n$. Geser $n$ dan hitung berapa kali grafik menyentuh garis $y=1$.",
       r"0\le x<2\pi\iff0\le nx<2n\pi",
       trap="Kalau $nx$ hanya dicari dalam satu putaran, sebagian penyelesaian hilang.",
       viz=dict(x=(0, "2*pi"), y=(-2, 2), pi=True, fns=["sin(n*x)"], hlines=["1"], sliders=[("n", 1, 6, 1, 2)]))
q(r"Berapa banyak penyelesaian $#s:f# #n#x = #a#$ untuk $0 \leq x < 2\pi$?", "n",
  {"1": ("", r"Itu banyak penyelesaian $#s:f# x=#a#$. Berapa putaran yang ditempuh $#n#x$?"),
   "2*n": ("d_axis", r"Dalam satu putaran, nilai $#a#$ dicapai di satu ujung lingkaran saja. Berapa kali per putaran?")},
  steps=[S("Cari rentang sudutnya", r"0\le #n#x<#2*n#\pi", "b_ineq", ask="Dari mana sampai mana $#n#x$ bergerak?", why=r"Kalikan semua bagian $0\le x<2\pi$ dengan $#n#$."),
         S("Hitung putarannya", l=r"#2*n#\pi\div2\pi =", a="n", skill="d_period", ask="Berapa putaran penuh itu?", why=r"Satu putaran adalah $2\pi$."),
         S("Hitung penyelesaiannya", r"#n#\times1=#n#", "d_axis", l=r"\text{Banyak penyelesaian} =", a="n", ask=r"Berapa kali $#s:f#$ mencapai $#a#$ tiap putaran?", why="Tiap putaran memberi satu sudut, dan setiap sudut memberi $x$ yang berbeda.")],
  n="2..9", a=[-1, 1], f=["\\sin", "\\cos"])
q(r"Berapa banyak penyelesaian $\cos(#a#x)=0$ pada $0\le x<2\pi$?", "2*a",
  {"a": ("", "Ada lebih dari satu nol cosinus tiap putaran."), "2": ("", "Itu hitungan untuk satu putaran saja.")},
  steps=[S("Hitung putaran", r"0\le #a#x<#2*a#\pi", ask="Berapa putaran yang ditempuh argumen?", why=r"Kalikan kedua batas dengan $#a#$ yang positif."),
         S("Hitung nol", r"N=2\cdot #a#=#2*a#", l="N=", a="2*a", ask="Berapa kali grafik memotong sumbu mendatar?", why=r"Dalam satu putaran cosinus nol di $\pi/2$ dan $3\pi/2$.")],
  a="2..12")


node("d_inv", "Fungsi invers trigonometri", "Inverse trig functions", "d_special_r c_inv", 4.3)
lesson(r"$\arcsin x$ menjawab pertanyaan: sudut mana yang sinusnya $x$? Masukannya nilai, keluarannya sudut.",
       r"\arcsin\frac12=\frac\pi6\quad\text{karena}\quad\sin\frac\pi6=\frac12",
       trap=r"$\sin^{-1}x$ berarti $\arcsin x$, bukan $\frac1{\sin x}$.")
q(r"Hitung $#s:r[0]#$ (dalam radian).", "pi*r[1]",
  {"pi*r[2]": ("d_special_r", r"Hitung kembali $#s:r[3]#$ dari sudut itu. Apakah hasilnya $#s:r[4]#$?")},
  steps=[S("Ubah menjadi pertanyaan", r"#s:r[3]# y=#s:r[4]#,\quad y=\ ?", "c_inv", ask="Sudut dengan sifat apa yang dicari?", why=r"Fungsi invers menukar masukan dan keluaran."),
         S("Cari sudutnya", l="#s:r[0]# =", a="pi*r[1]", skill="d_special_r", ask=r"Sudut mana dari $0$ sampai $\frac\pi2$ yang cocok?", why="Untuk nilai yang tidak negatif, jawabannya selalu ada di selang itu.")],
  r=[(r"\arcsin \dfrac{1}{2}", R_(1, 6), R_(1, 3), r"\sin", r"\frac12"), (r"\arcsin \dfrac{\sqrt{3}}{2}", R_(1, 3), R_(1, 6), r"\sin", r"\frac{\sqrt3}2"), (r"\arcsin \dfrac{\sqrt{2}}{2}", R_(1, 4), R_(1, 2), r"\sin", r"\frac{\sqrt2}2"),
     (r"\arccos \dfrac{1}{2}", R_(1, 3), R_(1, 6), r"\cos", r"\frac12"), (r"\arccos \dfrac{\sqrt{3}}{2}", R_(1, 6), R_(1, 3), r"\cos", r"\frac{\sqrt3}2"), (r"\arccos \dfrac{\sqrt{2}}{2}", R_(1, 4), R_(1, 2), r"\cos", r"\frac{\sqrt2}2"),
     (r"\arcsin 1", R_(1, 2), sp.Integer(0), r"\sin", "1"), (r"\arccos 0", R_(1, 2), sp.Integer(0), r"\cos", "0")])
q(r"Hitung $#s:r[0]#$ (dalam radian).", "pi*r[1]",
  {"pi*r[2]": ("", r"Hitung kembali $\tan$ dari sudut itu. Apakah hasilnya $#s:r[4]#$?"),
   "r[3]": ("c_inv", r"Yang ditanya sudutnya. Sudut mana yang tangennya $#s:r[4]#$?")},
  steps=[S("Ubah menjadi pertanyaan", r"\tan y=#s:r[4]#,\quad y=\ ?", "c_inv", ask="Sudut dengan sifat apa yang dicari?", why="Fungsi invers menukar masukan dan keluaran."),
         S("Cari sudutnya", l="#s:r[0]# =", a="pi*r[1]", skill="d_special_r", ask=r"Di sudut mana $\sin$ dibagi $\cos$ menghasilkan nilai itu?", why=r"$\tan$ naik dari $0$ dan mencapai $1$ di $\frac\pi4$.")],
  r=[(r"\arctan 1", R_(1, 4), R_(1, 2), sp.Integer(1), "1"), (r"\arctan \sqrt{3}", R_(1, 3), R_(1, 6), s3 / 3, r"\sqrt3"), (r"\arctan \dfrac{\sqrt{3}}{3}", R_(1, 6), R_(1, 3), s3, r"\frac{\sqrt3}3"), (r"\arctan 0", sp.Integer(0), R_(1, 2), sp.Integer(1), "0")])
mc(r"$#s:r[0]#^{-1} x$ berarti", r"sudut yang #s:r[1]# $x$",
   [(r"$\dfrac{1}{#s:r[0]# x}$", "", r"Itu $(#s:r[0]# x)^{-1}$. Pada nama fungsi, tanda $-1$ berarti invers."),
    (r"$#s:r[2]# x$", "d_tan", r"$#s:r[2]# x$ adalah satu dibagi $#s:r[0]# x$. Apakah hasilnya sebuah sudut?"),
    (r"$-#s:r[0]# x$", "", "Angka $-1$ di sini bukan tanda negatif. Ia menandai fungsi yang membalik prosesnya.")],
   msg=r"$#s:r[0]#$ menerima sudut dan memberi nilai. Inversnya menerima nilai dan memberi sudut.",
   r=[("\\sin", "sinusnya", "\\csc"), ("\\cos", "cosinusnya", "\\sec"), ("\\tan", "tangennya", "\\cot")])

node("d_inv_r", "Daerah hasil invers trigonometri", "Ranges of inverse trig functions", "d_inv d_ref c_one", 4.5)
lesson(r"$\sin$ mencapai nilai yang sama di banyak sudut, jadi inversnya harus memilih satu. $\arcsin$ mengambil sudut dari bagian grafik yang selalu naik di tengah. Geser $t$: di selang ini, setiap tinggi hanya muncul sekali.",
       r"\begin{aligned}-\tfrac\pi2&\le\arcsin x\le\tfrac\pi2\\0&\le\arccos x\le\pi\\-\tfrac\pi2&<\arctan x<\tfrac\pi2\end{aligned}",
       trap=r"$\arcsin(\sin x)=x$ hanya kalau $x$ sudah ada di selang hasil $\arcsin$.",
       viz=dict(x=("-pi", "pi"), y=(-2, 2), pi=True, fns=[dict(e="sin(x)", dash=1), dict(e="sin(x)", lo="-pi/2", hi="pi/2")], pts=[("t", "sin(t)")], hlines=["sin(t)"], sliders=[("t", "-pi/2", "pi/2", "pi/12", "pi/6")]))
_out = lambda f, iv: rf"$\{f}$ dari sudut itu memang cocok, tetapi hasil $\arc{f}$ harus di selang ${iv}$."
_neg = r"$\cos$ tidak berubah kalau sudutnya diberi tanda minus, jadi $\cos$ dari sudut itu masih positif."
_As, _Ac, _At = r"\left[-\frac\pi2,\frac\pi2\right]", r"\left[0,\pi\right]", r"\left(-\frac\pi2,\frac\pi2\right)"
q(r"Hitung $#s:r[0]#$ (dalam radian).", "pi*r[1]",
  {"pi*r[2]": ("", "#s:r[4]#"),
   "pi*r[3]": ("d_quad", "Itu jawaban untuk nilai positifnya. Di sudut itu, apakah hasilnya negatif?")},
  work=work(vals={"#s:r[5]#": "pi*r[3]", "#s:r[0]#": "pi*r[1]"}),
  steps=[S("Abaikan tandanya dulu", l="#s:r[5]# =", a="pi*r[3]", skill="d_inv", ask="Berapa jawabannya kalau masukannya positif?", why="Ini menjadi sudut acuannya."),
         S("Ingat selang hasilnya", "#s:r[0]#\\in#s:r[6]#", ask="Sudut mana saja yang boleh menjadi jawaban?", why="Fungsi hanya boleh memberi satu keluaran, jadi selangnya ditetapkan."),
         S("Pilih sudutnya", l="#s:r[0]# =", a="pi*r[1]", skill="d_ref", ask="Di bagian mana selang itu nilainya negatif?", why="#s:r[7]#")],
  r=[(*t, r"\cos" and _neg, t0, _Ac, r"$\cos$ negatif di kuadran II, jadi jawabannya $\pi$ dikurangi sudut acuan.") for *t, t0 in (
      (r"\arccos\left(-\dfrac{1}{2}\right)", R_(2, 3), R_(-1, 3), R_(1, 3), r"\arccos\frac12"),
      (r"\arccos\left(-\dfrac{\sqrt{2}}{2}\right)", R_(3, 4), R_(-1, 4), R_(1, 4), r"\arccos\frac{\sqrt2}2"),
      (r"\arccos\left(-\dfrac{\sqrt{3}}{2}\right)", R_(5, 6), R_(-1, 6), R_(1, 6), r"\arccos\frac{\sqrt3}2"))] +
    [(r"\arcsin\left(-\dfrac{1}{2}\right)", R_(-1, 6), R_(7, 6), R_(1, 6), _out("sin", _As), r"\arcsin\frac12", _As, r"$\sin$ negatif di bawah sumbu-$x$, jadi sudutnya negatif."),
     (r"\arcsin\left(-\dfrac{\sqrt{3}}{2}\right)", R_(-1, 3), R_(4, 3), R_(1, 3), _out("sin", _As), r"\arcsin\frac{\sqrt3}2", _As, r"$\sin$ negatif di bawah sumbu-$x$, jadi sudutnya negatif."),
     (r"\arctan(-1)", R_(-1, 4), R_(3, 4), R_(1, 4), _out("tan", _At), r"\arctan1", _At, r"Di selang ini $\tan$ negatif untuk sudut negatif.")])
q(r"Hitung $#s:r[0]#$ (dalam radian).", "pi*r[1]",
  {"pi*r[2]": ("", r"Keduanya hanya saling membatalkan di selang $#s:r[5]#$. Apakah $#pi*r[2]#$ ada di sana?")},
  steps=[S("Hitung bagian dalam", l="#s:r[3]# =", a="r[4]", skill="d_ref", ask="Berapa nilai fungsi di dalam kurung?", why="Hasil bagian dalam menjadi masukan fungsi invers."),
         S("Cari sudut di selangnya", l="#s:r[0]# =", a="pi*r[1]", skill="d_inv", ask=r"Sudut mana di $#s:r[5]#$ yang nilainya sama?", why=r"$#pi*r[2]#$ di luar selang itu, jadi diganti sudut lain dengan nilai yang sama.")],
  r=[(r"\arcsin\left(\sin \dfrac{5\pi}{6}\right)", R_(1, 6), R_(5, 6), r"\sin \dfrac{5\pi}{6}", R_(1, 2), _As), (r"\arcsin\left(\sin \dfrac{2\pi}{3}\right)", R_(1, 3), R_(2, 3), r"\sin \dfrac{2\pi}{3}", s3 / 2, _As),
     (r"\arcsin\left(\sin \dfrac{3\pi}{4}\right)", R_(1, 4), R_(3, 4), r"\sin \dfrac{3\pi}{4}", s2 / 2, _As), (r"\arccos\left(\cos \dfrac{5\pi}{3}\right)", R_(1, 3), R_(5, 3), r"\cos \dfrac{5\pi}{3}", R_(1, 2), _Ac),
     (r"\arccos\left(\cos \dfrac{7\pi}{4}\right)", R_(1, 4), R_(7, 4), r"\cos \dfrac{7\pi}{4}", s2 / 2, _Ac), (r"\arctan\left(\tan \dfrac{3\pi}{4}\right)", R_(-1, 4), R_(3, 4), r"\tan \dfrac{3\pi}{4}", sp.Integer(-1), _At)])

node("d_inv_c", "Komposisi trigonometri dan inversnya", "Trig of an inverse trig function", "d_inv d_pyid d_ratio", 4.7)
lesson(r"Beri nama sudutnya, $y=\arcsin x$, lalu gambar segitiga dengan sisi depan $x$ dan sisi miring $1$. Pythagoras memberi sisi ketiga. Dari gambar itu, fungsi trigonometri lain dari $y$ bisa dibaca.",
       r"\cos(\arcsin x)=\sqrt{1-x^2}", fig=rtri("√(1−x²)", "x", "1", "y"),
       trap=r"$\cos(\arcsin x)$ bukan $x$. Yang saling membatalkan adalah $\sin$ dan $\arcsin$.")
q(r"Sederhanakan $#s:f[0]#(#s:f[1]# #a*x#)$ (untuk $x$ yang terdefinisi).", "sqrt(1-(a*x)**2)",
  {"1-a*x": ("b_rad_sum", r"$\sqrt{1-u^2}$ tidak sama dengan $1-u$. Coba $u=0{,}6$: hasilnya $0{,}8$ dan $0{,}4$."),
   "a*x": ("", r"Itu berlaku untuk $#s:f[2]#(#s:f[1]# #a*x#)$. Di sini fungsi luarnya $#s:f[0]#$.")},
  work=work(vals={r"#s:f[2]# y": "a*x", r"#s:f[0]#^2y": "1-(a*x)**2", r"#s:f[0]# y": "sqrt(1-(a*x)**2)"}),
  steps=[S("Beri nama sudutnya", r"y=#s:f[1]# #a*x#\implies #s:f[2]# y=#a*x#", "d_inv", l=r"#s:f[2]# y =", a="a*x", ask=r"Kalau $y=#s:f[1]# #a*x#$, berapa $#s:f[2]# y$?", why="Itulah arti fungsi invers."),
         S("Pakai identitas", l=r"#s:f[0]#^2y =", a="1-(a*x)**2", skill="d_pyid", ask=r"Berapa $#s:f[0]#^2y$?", why=r"$\sin^2y+\cos^2y=1$."),
         S("Ambil akar positif", l=r"#s:f[0]# y =", a="sqrt(1-(a*x)**2)", skill="d_inv_r", ask=r"Apa tanda $#s:f[0]# y$ di selang hasil $#s:f[1]#$?", why=r"Hasil $#s:f[1]#$ ada di $#s:f[3]#$. Di sana $#s:f[0]#$ tidak negatif.")],
  f=[("\\cos", "\\arcsin", "\\sin", _As), ("\\sin", "\\arccos", "\\cos", _Ac)], a=[1, 2])
q(r"Hitung $\tan\left(\arcsin \dfrac{#a#}{#c#}\right)$", "Rational(a,b)",
  {"Rational(b,a)": ("", r"Itu $\cot$. $\tan$ adalah sisi depan dibagi sisi samping."),
   "Rational(b,c)": ("d_ratio", r"Itu $\cos$ dari sudutnya. $\tan$ tidak memakai sisi miring.")},
  work=work(vals={r"\text{samping}^2": "b*b", r"\text{samping}": "b", r"\tan y": "Rational(a,b)"}),
  steps=[S("Gambar segitiganya", r"\sin y=\frac{#a#}{#c#}:\quad\text{depan}=#a#,\ \text{miring}=#c#", "d_ratio", ask=r"Segitiga mana yang punya sinus $\frac{#a#}{#c#}$?", why=r"$y=\arcsin\frac{#a#}{#c#}$ adalah sudut dengan sinus itu."),
         S("Cari sisi samping", r"\text{samping}=\sqrt{#c#^2-#a#^2}=#b#", "d_pyth", l=r"\text{samping} =", a="b", ask="Berapa panjang sisi ketiga?", why="Pythagoras dengan sisi miring yang diketahui."),
         S("Baca tangen", l=r"\tan y =", a="Rational(a,b)", skill="d_ratio", ask="Berapa sisi depan dibagi sisi samping?", why="Sudutnya lancip, jadi semua nilainya positif.")],
  a=[3, 5, 8, 4, 12, 15, 7, 24], b=[3, 5, 8, 4, 12, 15, 7, 24], c=[5, 13, 17, 25], where="a*a+b*b==c*c")

# ---------- segitiga sembarang ----------
node("d_sinl", "Aturan sinus dan luas segitiga", "Law of sines and triangle area", "d_ref d_solve", 4.1)
lesson(r"Tinggi segitiga bisa ditulis dengan $\sin$ dari sudut di alasnya. Tinggi yang sama ditulis dari dua sudut berbeda memberi aturan sinus.",
       r"\frac{a}{\sin A}=\frac{b}{\sin B}=\frac{c}{\sin C},\qquad L=\frac12ab\sin C", ex=2,
       trap="Untuk luas, sudut yang dipakai harus diapit kedua sisi yang diketahui.")
q(r"Berapa luas segitiga dengan dua sisi $#a#$ dan $#b#$ yang mengapit sudut $30^\circ$?", "Rational(a*b,4)",
  {"Rational(a*b,2)": ("", r"Itu luas kalau kedua sisi saling tegak lurus. Berapa tingginya kalau sudutnya $30^\circ$?"),
   "a*b*sqrt(3)/4": ("d_special", r"Itu memakai $\cos30^\circ$. Tingginya ada di depan sudut $30^\circ$.")},
  steps=[S("Cari tingginya", r"t=#b#\sin30^\circ=#b/2#", "d_solve", l="t =", a="Rational(b,2)", ask="Kalau sisi $#a#$ menjadi alas, berapa tingginya?", why=r"Sisi $#b#$ menjadi sisi miring, dan tingginya ada di depan sudut $30^\circ$."),
         S("Hitung luas", r"L=\frac12\cdot#a#\cdot#b/2#=#a*b/4#", "d_area", l="L =", a="Rational(a*b,4)", ask="Berapa setengah alas kali tinggi?", why=r"Secara umum, $L=\frac12ab\sin C$.")],
  a=[4, 6, 8, 10, 12], b=[3, 5, 7, 9, 10])

q(r"Pada segitiga $ABC$, $\angle A = #r[0]#^\circ$ dan $\angle B = #r[1]#^\circ$. Sisi di depan $A$ panjangnya $#a#$. Berapa panjang sisi di depan $B$?", "a*r[2]",
  {"a/r[2]": ("", "Sudut $B$ lebih besar dari sudut $A$, jadi sisi di depannya harus lebih panjang. Apakah jawabanmu begitu?"),
   "a*Rational(r[1],r[0])": ("a_proportion", r"Panjang sisi sebanding dengan $\sin$ sudutnya, bukan dengan besar sudutnya.")},
  steps=[S("Susun perbandingan", r"\frac{b}{\sin #r[1]#^\circ}=\frac{#a#}{\sin #r[0]#^\circ}", "a_proportion", ask="Sisi mana berpasangan dengan sudut mana?", why="Setiap sisi dibagi sinus sudut di depannya."),
         S("Cari kedua sinus", r"\sin #r[0]#^\circ=#sin(r[0]*pi/180)#,\quad\sin #r[1]#^\circ=#sin(r[1]*pi/180)#", "d_ref", ask="Berapa sinus kedua sudut itu?", why="Keduanya sudut istimewa."),
         S("Bebaskan b", r"b=#a#\cdot\frac{\sin #r[1]#^\circ}{\sin #r[0]#^\circ}=#a*r[2]#", "b_formula", l="b =", a="a*r[2]", ask="Berapa $b$ setelah kedua ruas dikalikan?", why=r"Kalikan kedua ruas dengan $\sin #r[1]#^\circ$, lalu bagi kedua pecahannya.")],
  a="3..15", r=[(30, 90, sp.Integer(2)), (30, 45, s2), (30, 60, s3), (30, 120, s3), (45, 90, s2)])

node("d_cosl", "Aturan cosinus", "Law of cosines", "d_ref d_pyth b_eval_neg", 4.2)
lesson("Aturan cosinus adalah Pythagoras dengan koreksi untuk sudut yang bukan siku-siku. Sudut lancip memendekkan sisi ketiga, sudut tumpul memanjangkannya.",
       r"c^2=a^2+b^2-2ab\cos C",
       trap=r"Untuk sudut tumpul, $\cos C$ negatif, jadi $-2ab\cos C$ menjadi positif.")
q(r"Dua sisi segitiga $#a#$ dan $#b#$ mengapit sudut $#t#^\circ$. Berapa kuadrat panjang sisi ketiga?", "a*a+b*b+s*a*b",
  {"a*a+b*b": ("", r"Itu Pythagoras, yang berlaku untuk sudut $90^\circ$. Koreksi apa yang diperlukan di sini?"),
   "a*a+b*b-s*a*b": ("d_quad", r"Besarnya sudah sesuai. Periksa tanda $\cos #t#^\circ$ dan tanda minus di rumusnya."),
   "a*a+b*b-2*a*b": ("d_special", r"Itu memakai $\cos #t#^\circ=1$. Berapa nilai sebenarnya?")},
  work=work(vals={"#a#^2+#b#^2": "a*a+b*b", r"\cos #t#^\circ": "cos(t*pi/180)", r"-2\cdot#a#\cdot#b#\cos #t#^\circ": "s*a*b", "c^2": "a*a+b*b+s*a*b"}),
  steps=[S("Jumlahkan kuadrat", l="#a#^2+#b#^2 =", a="a*a+b*b", skill="a_pow", ask="Berapa jumlah kuadrat kedua sisi yang diketahui?", why="Bagian ini sama dengan Pythagoras."),
         S("Cari cosinusnya", l=r"\cos #t#^\circ =", a="cos(t*pi/180)", skill="d_ref", ask=r"Berapa $\cos #t#^\circ$?", why="Tandanya bergantung pada sudutnya, lancip atau tumpul."),
         S("Hitung koreksinya", l=r"-2\cdot#a#\cdot#b#\cos #t#^\circ =", a="s*a*b", skill="a_neg_mul", ask="Berapa suku yang ditambahkan ke Pythagoras?", why=r"Faktor $2$ habis dengan penyebut $\cos #t#^\circ$."),
         S("Gabungkan", l="c^2 =", a="a*a+b*b+s*a*b", skill="a_neg_add", ask="Berapa kuadrat sisi ketiganya?", why="Yang ditanya kuadratnya, jadi tidak perlu diakarkan.")],
  a="3..6", b="5..9", t=[60, 120], where="a<b", let={"s": "(t-90)/30"})
q(r"Dua sisi segitiga panjangnya $#a#$ dan $#b#$. Kuadrat panjang sisi ketiga $#a*a+b*b+a*b#$. Berapa derajat sudut apit kedua sisi pertama?", "120",
  {"60": ("", "Sisi ketiga lebih panjang daripada sisi miring untuk sudut siku-siku. Sudut apitnya tumpul."),
   "90": ("", "Bandingkan kuadrat sisi ketiga dengan jumlah kedua kuadrat lainnya.")},
  steps=[S("Cari cosinus", r"\cos C=\frac{#a*a#+#b*b#-#a*a+b*b+a*b#}{#2*a*b#}=-\frac12", l=r"\cos C=", a="-1/2", ask="Bagaimana mengisolasi cosinus dalam aturan cosinus?", why="Pindahkan kuadrat sisi ketiga ke ruas lain lalu bagi dengan dua kali hasil kali kedua sisi."),
         S("Pilih sudut", r"C=120^\circ", l="C=", a="120", ask="Sudut segitiga mana yang cosinusnya negatif setengah?", why="Sudutnya di kuadran II dengan sudut acuan 60 derajat.")],
  a="2..6", b="4..9", where="a<b")
