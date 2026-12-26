from dsl import *
from figs import *

strand("B", "Aljabar", "Algebra")


def area(cols, rows, cells):
    """Rectangle cut into parts: a product as an area. cols, rows: (label, size). cells: text in each part."""
    X, Y, u = [44], [28], 150 / sum(c[1] for c in cols)
    for c in cols: X.append(X[-1] + c[1] * u)
    for r in rows: Y.append(Y[-1] + r[1] * u)
    o = [f'<svg class="fig" viewBox="0 0 {X[-1] + 44:.0f} {Y[-1] + 14:.0f}" role="img"><path class="sh" d="M{X[0]} {Y[0]}H{X[-1]:.1f}V{Y[-1]:.1f}H{X[0]}Z"/>']
    o += [f'<path class="ax" d="M{x:.1f} {Y[0]}V{Y[-1]:.1f}"/>' for x in X[1:-1]] + [f'<path class="ax" d="M{X[0]} {y:.1f}H{X[-1]:.1f}"/>' for y in Y[1:-1]]
    t = lambda x, y, s: f'<text class="lb" x="{x:.1f}" y="{y + 4:.1f}" text-anchor="middle">{s}</text>'
    o += [t((a + b) / 2, 16, c[0]) for a, b, c in zip(X, X[1:], cols)] + [t(30, (a + b) / 2, r[0]) for a, b, r in zip(Y, Y[1:], rows)]
    o += [t((X[j] + X[j + 1]) / 2, (Y[i] + Y[i + 1]) / 2, s) for i, row in enumerate(cells) for j, s in enumerate(row)]
    return "".join(o) + "</svg>"


# ---------- variabel dan ekspresi ----------
node("b_var", "Arti variabel dan perkalian tersirat", "Variables and implied multiplication", "a_order", 2.0)
lesson("Huruf mewakili sebuah bilangan. Angka yang menempel di depannya menyatakan berapa kali bilangan itu diambil. Tanda kalinya tidak ditulis, tetapi tetap ada.",
       r"3x=3\times x=x+x+x", ex=2,
       trap=r"Saat $x=5$, $3x$ menjadi $3\times5=15$, bukan $35$.")
mc(r"$#a##v#$ artinya", r"$#a# \times #v#$",
   [(r"$#a# + #v#$", "", r"$#a##v#$ adalah $#a#$ buah $#v#$. Kalau $#v#=10$, apakah itu sama dengan $#a#+10$?"),
    (r"bilangan dua angka dengan angka depan $#a#$", "", r"$#v#$ bisa bernilai $25$ atau $-1$. Apakah bilangan seperti itu bisa menjadi angka satuan?"),
    (r"$#v#^{#a#}$", "", r"Pangkat berarti $#v#$ dikali dirinya sendiri. Di mana angka $#a#$ ditulis pada soal?")],
   msg=r"Angka di depan huruf mengalikannya. $#a##v#$ adalah $#v#$ yang dijumlahkan sebanyak $#a#$ kali.",
   a="3..9", v=[SYM["x"], SYM["y"], SYM["n"], SYM["t"]])
q(r"Jika $x = #v#$, berapa $#a#x$?", "a*v",
  {"10*a+v": ("", r"Kamu menaruh $#v#$ sebagai angka satuan. Operasi apa yang tersembunyi di antara $#a#$ dan $x$?"),
   "a+v": ("", r"Kamu menjumlahkan. $#a#x$ berarti $#a#$ buah $x$. Berapa jumlah $#a#$ buah $#v#$?")},
  steps=[S("Tulis tanda kalinya", r"#a#x=#a#\times#v#", ask="Operasi apa yang tersembunyi di antara angka dan hurufnya?", why="Tanpa tanda kali, $#a#$ dan $#v#$ yang bersebelahan akan terbaca sebagai satu bilangan."),
         S("Kalikan", l="#a#x =", a="a*v", skill="a_mulfact", ask="Berapa hasil kalinya?", why="$#a#$ kelompok yang masing-masing berisi $#v#$.")],
  a="3..8", v="4..9")

node("b_eval", "Menghitung nilai ekspresi", "Evaluating expressions", "b_var a_pow", 2.2)
lesson("Ganti setiap $x$ dengan bilangannya. Lalu hitung seperti biasa: pangkat dulu, kemudian kali, terakhir tambah dan kurang.",
       r"x=4:\quad 2x+3=2\cdot4+3=11",
       trap="Tulis tanda kalinya saat mengganti $x$, supaya $2x$ tidak terbaca $24$.")
q(r"Hitung $#a#x + #b#$ untuk $x = #v#$.", "a*v+b",
  {"a*(v+b)": ("a_order", "Kamu menambahkan $#b#$ sebelum mengalikan. Adakah kurung yang meminta itu?"),
   "a+v+b": ("b_var", r"$#a#x$ kamu baca sebagai $#a#+x$. Apa arti angka yang menempel pada huruf?"),
   "10*a+v+b": ("b_var", r"$#a#x$ kamu baca sebagai $#10*a+v#$. Tulis dulu tanda kalinya.")},
  steps=[S("Ganti x", r"#a#\cdot#v#+#b#", skill="b_var", ask="Seperti apa ekspresinya setelah $x$ diganti?", why="$#a#x$ berarti $#a#$ kali $x$."),
         S("Kalikan dulu", l=r"#a#\cdot#v# =", a="a*v", skill="a_order", ask="Bagian mana yang dihitung lebih dulu?", why="$#b#$ hanya ditambahkan sekali. Ia bukan bagian dari yang dikali $#a#$."),
         S("Tambahkan", l="#a#x+#b# =", a="a*v+b", skill="a_add", ask="Berapa setelah ditambah $#b#$?", why="Hanya penjumlahan yang tersisa.")],
  a="2..6", b="3..9", v="3..8")
q(r"Hitung $x^2 + #a#x$ untuk $x = #v#$.", "v**2+a*v",
  {"2*v+a*v": ("a_pow", r"Suku $#a#x$ sudah benar. $#v#^2$ kamu hitung sebagai $2\times#v#$. Apa yang dikalikan pada kuadrat?"),
   "v**2+a+v": ("b_var", "Kuadratnya sudah benar. Pada $#a#x$ kamu menjumlahkan $#a#$ dan $#v#$.")},
  steps=[S("Hitung kuadratnya", l="#v#^2 =", a="v**2", skill="a_pow", ask="Berapa $x^2$ untuk nilai $x$ ini?", why=r"$#v#^2$ berarti $#v#\times#v#$."),
         S("Hitung suku kedua", l=r"#a#\cdot#v# =", a="a*v", skill="b_var", ask="Berapa $#a#x$ untuk nilai $x$ yang sama?", why="Kedua $x$ mewakili bilangan yang sama, jadi keduanya diganti $#v#$."),
         S("Jumlahkan", l="x^2+#a#x =", a="v**2+a*v", skill="a_add", ask="Berapa jumlah kedua suku?", why="Penjumlahan dikerjakan setelah pangkat dan perkalian selesai.")],
  a="2..5", v="3..6")

node("b_eval_neg", "Substitusi bilangan negatif", "Substituting negative numbers", "b_eval a_pow_neg a_order_neg", 2.5)
lesson("Masukkan bilangan negatif bersama kurungnya. Dengan begitu pangkat mengenai seluruh bilangan itu, dan tanda minus di luar tetap terlihat sebagai operasi tersendiri.",
       r"x=-3:\quad x^2=(-3)^2=9,\qquad -x^2=-(-3)^2=-9",
       trap="Tanpa kurung, $-3^2$ bernilai $-9$ karena pangkat hanya mengenai $3$.")
q(r"Hitung $x^2 - #a#x$ untuk $x = -#v#$.", "v**2+a*v",
  {"-v**2+a*v": ("a_pow_neg", "Suku kedua sudah benar. Apa tanda $(-#v#)(-#v#)$?"),
   "v**2-a*v": ("a_neg_mul", "Kuadratnya sudah benar. Pada suku kedua, $-#a#$ dikali $-#v#$. Ada berapa tanda negatif?"),
   "-v**2-a*v": ("a_pow_neg", "Kedua suku kamu buat negatif. Hitung satu per satu: $(-#v#)(-#v#)$, lalu $-#a#(-#v#)$.")},
  work=work(vals={"(-#v#)^2": "v**2", "-#a#(-#v#)": "a*v", "x^2-#a#x": "v**2+a*v"}),
  steps=[S("Masukkan dengan kurung", "(-#v#)^2-#a#(-#v#)", skill="b_eval", ask="Bagaimana menulisnya supaya tanda minusnya ikut dipangkatkan?", why="Kurung menandai bahwa seluruh $-#v#$ menggantikan $x$."),
         S("Hitung kuadratnya", l="(-#v#)^2 =", a="v**2", skill="a_pow_neg", ask="Apa tanda bilangan negatif yang dikuadratkan?", why="Dua faktor negatif menghasilkan bilangan positif."),
         S("Hitung suku kedua", l="-#a#(-#v#) =", a="a*v", skill="a_neg_mul", ask="Berapa $-#a#$ kali $-#v#$?", why="Tanda minus di depan $#a#$ berpasangan dengan tanda minus pada $-#v#$."),
         S("Jumlahkan", l="x^2-#a#x =", a="v**2+a*v", skill="a_add", ask="Berapa jumlah kedua hasil tadi?", why="Kedua suku ternyata positif.")],
  a="2..5", v="2..6")
q(r"Hitung $-x^2 + #b#$ untuk $x = -#v#$.", "b-v**2",
  {"b+v**2": ("a_pow_neg", "$(-#v#)^2$ memang positif. Di depannya masih ada satu tanda minus. Sudah kamu pakai?")},
  steps=[S("Hitung kuadratnya", l="(-#v#)^2 =", a="v**2", skill="a_pow_neg", ask="Berapa $x^2$ sebelum tanda minus di depannya dipakai?", why="Pangkat didahulukan. Tanda minus di depan $x^2$ tidak ikut dikuadratkan."),
         S("Pakai tanda minusnya", l="-x^2 =", a="-v**2", skill="a_order_neg", ask="Apa pengaruh tanda minus di depan $x^2$?", why="Yang dibalik tandanya adalah hasil kuadratnya."),
         S("Tambahkan", l="-x^2+#b# =", a="b-v**2", skill="a_neg_add", ask="Berapa setelah ditambah $#b#$?", why="Mulai dari $-#v**2#$, bergerak $#b#$ ke kanan.")],
  b="3..9", v="2..5")

node("b_eval_fr", "Substitusi pecahan", "Substituting fractions", "b_eval a_pow_frac a_fr_add", 2.7)
lesson("Pecahan dimasukkan dengan kurung juga. Kuadratkan pecahannya dulu, kalikan dengan koefisien, baru samakan penyebut untuk menjumlahkan.",
       r"x=\tfrac13:\quad 2x^2+x=\frac29+\frac39=\frac59",
       trap=r"Pada $2x^2$, hanya $x$ yang dikuadratkan. Angka $2$ tidak ikut.")
q(r"Hitung $#a#x^2 + x$ untuk $x = \dfrac{1}{#b#}$.", "a*Rational(1,b)**2+Rational(1,b)",
  {"Rational(a,b)**2+Rational(1,b)": ("b_coef_pow", "Kamu mengalikan $#a#$ dulu, lalu mengkuadratkan. Pangkatnya menempel pada apa?"),
   "Rational(a+1,b*b+b)": ("a_fr_add", r"Kedua sukunya sudah benar, tetapi pembilang dan penyebutnya kamu jumlahkan. Samakan dulu penyebut $#b*b#$ dan $#b#$."),
   "Rational(2*a+1,b)": ("a_pow_frac", r"$\left(\frac{1}{#b#}\right)^2$ kamu hitung sebagai $2\cdot\frac{1}{#b#}$. Berapa $\frac{1}{#b#}\cdot\frac{1}{#b#}$?")},
  work=work(vals={"x^2": "Rational(1,b*b)", "#a#x^2": "Rational(a,b*b)", "#a#x^2+x": "Rational(a+b,b*b)"}),
  steps=[S("Kuadratkan pecahannya", l="x^2 =", a="Rational(1,b*b)", skill="a_pow_frac", ask=r"Berapa $\frac{1}{#b#}\cdot\frac{1}{#b#}$?", why="Pembilang dan penyebut sama-sama dikuadratkan."),
         S("Kalikan koefisiennya", r"#a#x^2=\frac{#a#}{#b*b#}", l="#a#x^2 =", a="Rational(a,b*b)", skill="a_fr_int", ask="Berapa setelah dikali $#a#$?", why=r"Ada $#a#$ potong berukuran $\frac{1}{#b*b#}$. Ukuran potongannya tidak berubah."),
         S("Samakan penyebut", r"\frac{#a#}{#b*b#}+\frac{#b#}{#b*b#}=#Rational(a+b,b*b)#", l="#a#x^2+x =", a="Rational(a+b,b*b)", skill="a_fr_add", ask=r"Bagaimana menulis $\frac{1}{#b#}$ dengan penyebut $#b*b#$?", why="Potongan hanya bisa dihitung bersama kalau ukurannya sama.")],
  a="1..8", b="2..5", where="a!=b and a!=0")

node("b_coef_pow", "Beda ax² dan (ax)²", "Coefficient and power: ax² vs (ax)²", "b_eval", 2.4)
lesson("Pangkat hanya mengenai apa yang langsung ditempelinya. Pada $3x^2$ itu hanya $x$. Dengan kurung, angka $3$ ikut dikuadratkan.",
       r"3x^2=3\cdot x\cdot x,\qquad (3x)^2=3x\cdot3x=9x^2",
       trap="Kuadratkan $x$ dulu, baru kalikan dengan koefisiennya.")
q(r"Hitung $#a#x^2$ untuk $x = #v#$.", "a*v**2",
  {"(a*v)**2": ("", r"Kamu mengkuadratkan $#a#\cdot#v#$. Apakah angka $#a#$ juga di bawah pangkat?"),
   "a*2*v": ("a_pow", r"$#v#^2$ kamu hitung sebagai $2\times#v#$. Apa arti pangkat dua?")},
  steps=[S("Kuadratkan x", l="x^2 =", a="v**2", skill="a_pow", ask="Apa yang langsung ditempeli pangkat dua?", why="Tidak ada kurung, jadi $#a#$ menunggu di luar."),
         S("Kalikan koefisiennya", l="#a#x^2 =", a="a*v**2", skill="b_var", ask="Berapa hasilnya setelah dikali $#a#$?", why="Koefisien menghitung ada berapa buah $x^2$.")],
  a="2..6", v="2..6")
mc(r"$(#a#x)^2$ sama dengan", "$#a**2#x^2$",
   [("$#a#x^2$", "", "Tulis panjangnya: $(#a#x)(#a#x)$. Ada berapa faktor $#a#$?"),
    ("$#2*a#x$", "", "Itu $#a#x+#a#x$. Kuadrat meminta perkalian."),
    ("$#2*a#x^2$", "", r"Bagian $x^2$ sudah benar. Koefisiennya $#a#\times#a#$, sedangkan $#2*a#$ adalah $#a#+#a#$.")],
   steps=[S("Tulis sebagai perkalian", r"(#a#x)^2=#a#x\cdot#a#x", skill="a_pow", ask="Apa yang dikalikan dengan dirinya sendiri?", why="Kurung membuat seluruh $#a#x$ menjadi bilangan pokoknya."),
          S("Kelompokkan", r"(#a#\cdot#a#)(x\cdot x)=#a*a#x^2", skill="a_props", ask="Berapa hasil kali angkanya, dan berapa hasil kali hurufnya?", why="Urutan perkalian boleh ditukar, jadi angka bisa dikumpulkan dengan angka.")],
   a="3..12")

node("b_terms", "Suku, koefisien, dan konstanta", "Terms, coefficients, constants", "b_var a_neg_order", 2.2)
lesson("Tanda tambah dan kurang memisahkan suku, dan tanda di depan suku ikut menjadi miliknya. Koefisien adalah bilangan yang mengalikan variabel. Konstanta adalah suku tanpa variabel.",
       r"4x^2-7x+2=4x^2+(-7)x+2",
       trap="Kalau tidak ada angka di depan $x$, koefisiennya $1$ atau $-1$.")
q(r"Berapa koefisien $x$ pada $#a#x^2 - #b#x + #c#$?", "-b",
  {"b": ("", "Sukunya sudah benar. Tanda apa yang ada di depannya?"),
   "a": ("", "Itu koefisien $x^2$. Cari suku yang memuat $x$ tanpa pangkat."),
   "c": ("", "Itu konstanta. Tidak ada $x$ yang dikalikan dengannya.")},
  steps=[S("Pisahkan sukunya", r"#a#x^2,\quad -#b#x,\quad #c#", ask="Apa saja suku-sukunya, lengkap dengan tandanya?", why="Mengurangi $#b#x$ sama dengan menambah $-#b#x$, jadi tanda minusnya ikut."),
         S("Ambil pengali x", a="-b", ask="Bilangan apa yang mengalikan $x$?", why="Suku $x^2$ dihitung terpisah karena pangkatnya berbeda.")],
  a="2..5", b="6..9", c="10..14")
q(r"Berapa koefisien $x$ pada $#a# - x$?", "-1",
  {"1": ("", "Besarnya sudah benar. Apa tanda di depan $x$?"),
   "0": ("", "Kalau koefisiennya nol, suku $x$ tidak ada. Berapa buah $x$ yang dikurangkan?"),
   "a": ("", "$#a#$ berdiri sendiri, tidak mengalikan $x$.")},
  steps=[S("Tulis pengalinya", r"#a#-x=#a#+(-1)\cdot x", skill="b_var", ask="Berapa buah $x$ yang dikurangkan?", why="Angka $1$ di depan huruf biasanya tidak ditulis."),
         S("Baca koefisiennya", a="-1", ask="Bilangan apa yang mengalikan $x$, termasuk tandanya?", why="$-x$ adalah lawan dari $x$, dan itu sama dengan $x$ dikali $-1$.")],
  a="2..25")

node("b_like", "Menggabungkan suku sejenis", "Combining like terms", "b_terms a_neg_sub", 2.4)
lesson("Suku sejenis punya huruf dan pangkat yang sama persis. $5x+2x$ berarti lima $x$ ditambah dua $x$, jadi yang dihitung hanya banyaknya.",
       r"5x+2x=(5+2)x=7x", ex=2,
       trap="Bagian hurufnya tetap. $5x+2x$ bukan $7x^2$.")
q(r"Sederhanakan $#a#x - #b#x$", "(a-b)*x",
  {"(b-a)*x": ("a_neg_sub", "Selisihnya sudah benar, urutannya terbalik. Kamu mulai dari $#a#$ lalu mengurangi $#b#$."),
   "a-b": ("", "Koefisiennya sudah benar. Yang dihitung adalah banyaknya $x$. Ke mana $x$-nya?")},
  steps=[S("Kumpulkan koefisien", "#a#x-#b#x=(#a#-#b#)x", ask="Apa yang sama pada kedua suku?", why="Keduanya menghitung benda yang sama, yaitu $x$."),
         S("Hitung", l="#a#x-#b#x =", a="(a-b)*x", skill="a_neg_sub", ask="Berapa $#a#-#b#$?", why="Yang dikurangkan lebih banyak, jadi koefisiennya negatif.")],
  a="2..5", b="7..12")
q(r"Sederhanakan $#a#x + #b# - #c#x - #d#$", "(a-c)*x+b-d",
  {"(a+c)*x+b+d": ("a_neg_sub", "Semua angka kamu jumlahkan. Tanda apa yang ada di depan $#c#x$ dan $#d#$?"),
   "(a-c)*x+b+d": ("b_terms", "Suku $x$ sudah benar. Pada konstanta, tanda minus di depan $#d#$ ikut dengannya."),
   "(a-c)*x+d-b": ("a_neg_sub", "Suku $x$ sudah benar. Konstantanya $#b#-#d#$, dan urutannya berpengaruh."),
   "(a-c+b-d)*x": ("", "Kamu memasukkan konstanta ke dalam suku $x$. Apakah $#b#$ menghitung banyaknya $x$?")},
  steps=[S("Kelompokkan", "(#a#x-#c#x)+(#b#-#d#)", skill="b_terms", ask="Suku mana saja yang sejenis?", why="Saat suku dipindah tempat, tanda di depannya ikut."),
         S("Gabungkan suku x", l="#a#x-#c#x =", a="(a-c)*x", ask="Berapa $x$ yang tersisa?", why="Dari $#a#$ buah $x$ diambil $#c#$ buah."),
         S("Gabungkan konstanta", l="#b#-#d# =", a="b-d", skill="a_neg_sub", ask="Berapa selisih kedua konstanta?", why="Bilangan tanpa huruf sejenis satu sama lain."),
         S("Tulis hasilnya", a="(a-c)*x+b-d", ask="Seperti apa bentuk akhirnya?", why="Suku $x$ dan konstanta tidak sejenis, jadi berhenti di sini.")],
  a="6..9", b="2..4", c="2..4", d="5..9")

node("b_unlike", "Suku yang tidak bisa digabung", "Terms that cannot be combined", "b_like a_pow", 2.5)
lesson("Suku dengan huruf atau pangkat berbeda menghitung benda yang berbeda. Saat $x=10$, $x^2$ bernilai $100$ dan $x$ bernilai $10$, jadi keduanya tidak bisa dihitung sebagai satu jenis.",
       r"3x+2\quad\text{dan}\quad x^2+5x\quad\text{sudah sederhana}",
       trap="Jawaban akhir boleh memuat tanda tambah atau kurang.")
mc(r"Bentuk paling sederhana dari $#a#x - #b#$ adalah", r"$#a#x - #b#$ (sudah sederhana)",
   [("$#a-b#x$", "", "Coba $x=0$. Bentuk awal bernilai $-#b#$. Berapa nilai pilihan ini?"),
    ("$#a-b#$", "", "Pilihan ini selalu $#a-b#$. Bentuk awal ikut berubah saat $x$ berubah. Coba $x=2$."),
    ("$-#a*b#x$", "", "Itu hasil mengalikan. Operasi di antara $#a#x$ dan $#b#$ adalah pengurangan.")],
   msg=r"$#a#x$ berubah kalau $x$ berubah, sedangkan $#b#$ tetap. Keduanya tidak sejenis.",
   a="6..9", b="2..4")
mc(r"Bentuk paling sederhana dari $x^2 + #a#x$ adalah", r"$x^2 + #a#x$ (sudah sederhana)",
   [("$#a+1#x^3$", "", "Coba $x=2$. Bentuk awal bernilai $4+#2*a#=#4+2*a#$, pilihan ini $#8*(a+1)#$."),
    ("$#a#x^3$", "b_exp_prod", r"Pangkatnya kamu jumlahkan. Itu berlaku untuk $x^2\cdot#a#x$. Operasi apa yang ada di soal?"),
    ("$#a+1#x^2$", "", "Kamu menghitung $x$ seolah-olah $x^2$. Coba $x=2$. Apakah keduanya sama?")],
   msg=r"$x^2$ adalah $x\cdot x$, sedangkan $#a#x$ adalah $#a#$ buah $x$. Pangkatnya berbeda, jadi tidak sejenis.",
   a="2..25")

node("b_dist", "Mengalikan masuk ke dalam kurung", "Distributing", "b_like a_props", 2.5)
lesson("$3(x+2)$ berarti tiga kelompok yang masing-masing berisi $x+2$. Jumlahnya tiga $x$ dan tiga kali $2$. Karena itu pengali di luar mengenai setiap suku di dalam.",
       r"a(b+c)=ab+ac", fig=area([("x", 3), ("2", 2)], [("3", 2)], [["3x", "6"]]),
       trap="Suku kedua sering terlewat: $3(x+2)$ bukan $3x+2$.")
q(r"Jabarkan $#a#(#b#x + #c#)$", "a*b*x+a*c",
  {"a*b*x+c": ("", "Suku pertama sudah benar. Setiap kelompok juga berisi $#c#$. Ada berapa kelompok?"),
   "a*b*x+a+c": ("", "Suku pertama sudah benar. Pada suku kedua kamu menambahkan $#a#$, padahal $#a#$ adalah banyaknya kelompok.")},
  form="expanded",
  steps=[S("Kalikan suku pertama", l=r"#a#\cdot#b#x =", a="a*b*x", skill="b_var", ask="Berapa $#a#$ kali $#b#x$?", why="Angka dikalikan dengan angka, sedangkan $x$ tetap."),
         S("Kalikan suku kedua", l=r"#a#\cdot#c# =", a="a*c", skill="a_mulfact", ask="Suku mana lagi yang ada di setiap kelompok?", why="Setiap kelompok membawa $#c#$, dan ada $#a#$ kelompok."),
         S("Jumlahkan", l="#a#(#b#x+#c#) =", a="a*b*x+a*c", ask="Bagaimana menulis keduanya bersama?", why="Suku $x$ dan konstanta tidak sejenis, jadi tetap terpisah.")],
  a="2..6", b="2..5", c="3..9")
q(r"Jabarkan $x(#a#x - #b#)$", "a*x**2-b*x",
  {"a*x**2-b": ("", "Suku pertama sudah benar. Apakah $x$ di luar juga mengalikan $#b#$?"),
   "2*a*x-b*x": ("a_pow", r"Suku kedua sudah benar. $x\cdot x$ kamu tulis sebagai $2x$. Coba $x=5$. Apakah sama?")},
  form="expanded",
  steps=[S("Kalikan suku pertama", l=r"x\cdot#a#x =", a="a*x**2", skill="a_pow", ask=r"Berapa $x\cdot#a#x$?", why=r"$x$ muncul dua kali sebagai faktor, jadi menjadi $x^2$."),
         S("Kalikan suku kedua", l=r"x\cdot(-#b#) =", a="-b*x", skill="b_terms", ask="Berapa $x$ kali suku kedua, termasuk tandanya?", why="Tanda minus menjadi bagian dari suku $-#b#$."),
         S("Jumlahkan", l="x(#a#x-#b#) =", a="a*x**2-b*x", ask="Seperti apa hasil gabungannya?", why="$x^2$ dan $x$ tidak sejenis, jadi berhenti di sini.")],
  a="2..6", b="2..9")

node("b_dist_neg", "Mengalikan masuk tanda negatif", "Distributing a negative", "b_dist a_neg_mul", 2.7)
lesson("Tanda minus di depan kurung berarti dikali $-1$. Ia mengenai setiap suku di dalam, jadi semua tandanya berbalik.",
       r"-(a-b)=-a+b",
       trap="Uji dengan $x=0$. $-(x-3)$ bernilai $3$, dan $-x+3$ juga $3$.")
q(r"Hilangkan kurung: $-(#a#x - #b#)$", "-a*x+b",
  {"-a*x-b": ("", "Suku pertama sudah berbalik. Coba $x=0$. Bentuk awal bernilai $#b#$. Berapa nilai jawabanmu?"),
   "a*x-b": ("", "Kurungnya hilang, tetapi tandanya belum berubah. Ke mana tanda minus di depan kurung?")},
  form="expanded",
  steps=[S("Balik suku pertama", l=r"-1\cdot#a#x =", a="-a*x", ask="Apa tanda $#a#x$ setelah dikali $-1$?", why="Tanda minus di depan kurung sama dengan pengali $-1$."),
         S("Balik suku kedua", l=r"-1\cdot(-#b#) =", a="b", skill="a_neg_mul", ask="Apa tanda $-#b#$ setelah dikali $-1$?", why="Dua tanda negatif menghasilkan positif."),
         S("Gabungkan", l="-(#a#x-#b#) =", a="-a*x+b", skill="b_dist", ask="Seperti apa bentuk tanpa kurungnya?", why="Setiap suku di dalam sudah kena pengali itu satu kali.")],
  a="2..9", b="2..9")
q(r"Jabarkan $-#k#(x - #b#)$", "-k*x+k*b",
  {"-k*x-k*b": ("", "Angkanya sudah benar. Pada suku kedua, $-#k#$ bertemu $-#b#$. Apa tandanya?"),
   "-k*x-b": ("b_dist", "Pengali $-#k#$ baru mengenai $x$. Suku $-#b#$ juga harus dikali."),
   "-k*x+b": ("b_dist", "Tandanya sudah berbalik, tetapi $#b#$ belum dikali $#k#$.")},
  form="expanded",
  steps=[S("Kalikan suku pertama", l=r"-#k#\cdot x =", a="-k*x", skill="b_dist", ask="Berapa $-#k#$ kali $x$?", why="Tanda minusnya milik pengali, jadi ikut masuk."),
         S("Kalikan suku kedua", l=r"-#k#\cdot(-#b#) =", a="k*b", skill="a_neg_mul", ask="Berapa $-#k#$ kali $-#b#$?", why="Kedua faktor negatif, jadi hasilnya positif."),
         S("Gabungkan", l="-#k#(x-#b#) =", a="-k*x+k*b", ask="Seperti apa hasil akhirnya?", why="Cek dengan $x=#b#$. Bentuk awal bernilai nol, dan hasil ini juga.")],
  k="2..5", b="2..7")

node("b_dist_sub", "Mengurangkan ekspresi dalam kurung", "Subtracting a bracketed expression", "b_dist_neg", 2.9)
lesson("Mengurangkan sebuah kurung berarti mengurangkan setiap suku di dalamnya. Buka dulu kurungnya dengan membalik semua tanda, baru gabungkan suku sejenis.",
       r"A-(B-C)=A-B+C",
       trap="Suku kedua di dalam kurung paling sering lupa dibalik.")
q(r"Sederhanakan $#a#x - (#b#x - x^2)$", "(a-b)*x+x**2",
  {"(a-b)*x-x**2": ("b_dist_neg", "Suku $x$ sudah benar. Tanda minus di depan kurung juga mengenai $-x^2$.")},
  steps=[S("Buka kurung", l="-(#b#x-x^2) =", a="-b*x+x**2", skill="b_dist_neg", ask="Apa tanda setiap suku setelah kurungnya dibuka?", why="Mengurangi sesuatu yang sudah dikurangi $x^2$ berarti $x^2$ itu kembali."),
         S("Gabungkan suku x", a="(a-b)*x+x**2", skill="b_like", ask="Suku mana saja yang sejenis?", why="$#a#x$ dan $-#b#x$ sejenis. $x^2$ berdiri sendiri.")],
  a="5..9", b="2..4")
q(r"Sederhanakan $#a*x# - (#a*x# + #k#)$", "-k",
  {"k": ("b_dist_neg", "$#a*x#$ memang habis. Apa tanda $#k#$ setelah kurungnya dibuka?"),
   "2*a*x+k": ("a_neg_sub", "Itu hasil menjumlahkan. Operasi di depan kurung adalah pengurangan.")},
  steps=[S("Buka kurung", "#a*x#-#a*x#-#k#", skill="b_dist_neg", ask="Apa tanda kedua suku setelah kurungnya dibuka?", why="Yang dikurangkan adalah seluruh isi kurung, termasuk $#k#$."),
         S("Gabungkan", a="-k", skill="b_like", ask="Apa yang tersisa setelah suku sejenis digabung?", why="$#a*x#$ dikurangi dirinya sendiri menjadi nol. Pola ini muncul terus saat menghitung turunan dari definisi.")],
  a="1..6", k=[SYM["h"], SYM["k"], SYM["y"]])
q(r"Sederhanakan $#a#(x + #b#) - #c#(x - #d#)$", "(a-c)*x+a*b+c*d",
  {"(a-c)*x+a*b-c*d": ("b_dist_neg", "Hampir semua sudah benar. Pada kurung kedua, $-#c#$ bertemu $-#d#$. Apa tandanya?"),
   "(a-c)*x+a*b-d": ("b_dist", "Pengali $-#c#$ baru mengenai $x$. Suku $-#d#$ juga harus dikali."),
   "(a-c)*x+b+c*d": ("b_dist", "Kurung kedua sudah benar. Pada kurung pertama, $#b#$ belum dikali $#a#$.")},
  work=work(vals={"#a#(x+#b#)": "a*x+a*b", "-#c#(x-#d#)": "-c*x+c*d", "#a#(x+#b#)-#c#(x-#d#)": "(a-c)*x+a*b+c*d"}),
  steps=[S("Buka kurung pertama", l="#a#(x+#b#) =", a="a*x+a*b", skill="b_dist", ask="Berapa hasil kali $#a#$ dengan setiap suku?", why="Kedua kurung bisa dikerjakan terpisah."),
         S("Buka kurung kedua", l="-#c#(x-#d#) =", a="-c*x+c*d", skill="b_dist_neg", ask="Berapa hasil kali $-#c#$ dengan setiap suku?", why="Tanda kurang dibawa bersama $#c#$ supaya tidak tertinggal."),
         S("Gabungkan", a="(a-c)*x+a*b+c*d", skill="b_like", ask="Suku mana saja yang sejenis?", why="Suku $x$ digabung dengan suku $x$, konstanta dengan konstanta.")],
  a="5..7", b="2..4", c="2..4", d="2..5")

node("b_words", "Menerjemahkan kalimat menjadi ekspresi", "Words to expressions", "b_terms b_dist", 2.6)
lesson("Beri nama $x$ pada bilangan yang belum diketahui, lalu susun kalimatnya sedikit demi sedikit. Setelah itu uji dengan satu bilangan yang mudah, misalnya $x=10$.",
       r"\text{“}5\text{ kurangnya dari }2x\text{”}\ \longrightarrow\ 2x-5",
       trap="Urutan kata bisa terbalik dari urutan hitung. “$5$ kurangnya dari $A$” berarti $A-5$.")
mc(r"“$#a#$ kurangnya dari #s:w[0]# kali suatu bilangan $x$” ditulis", "$#w[1]#x - #a#$",
   [("$#a# - #w[1]#x$", "", "Uji dengan $x=10$. $#a#$ kurangnya dari $#10*w[1]#$ adalah $#10*w[1]-a#$. Apa hasil pilihanmu?"),
    ("$#w[1]#(x - #a#)$", "", "Di sini $#a#$ dikurangkan sebelum dikali. Menurut kalimatnya, $#a#$ dikurangkan dari apa?"),
    ("$#w[1]# - #a#x$", "", "Angka mana yang mengalikan $x$ menurut kalimatnya?")],
   steps=[S("Tulis bagian dalamnya", r"\text{#s:w[0]# kali }x=#w[1]#x", skill="b_var", ask="Bagian kalimat mana yang bisa ditulis lebih dulu?", why="Pengurangannya dilakukan terhadap hasil kali ini, jadi hasil kalinya harus ada dulu."),
          S("Kurangi", "#w[1]#x-#a#", ask="Mana yang dikurangi, dan mana pengurangnya?", why="Hasilnya harus $#a#$ lebih kecil dari $#w[1]#x$.")],
   a="2..15", w=[("dua", 2), ("tiga", 3), ("empat", 4), ("lima", 5)], where="a!=w[1]")
mc(r"Panjang persegi panjang $#a#$ cm lebih dari lebarnya. Jika lebarnya $w$, luasnya adalah", "$w(w + #a#)$",
   [("$#a#w$", "", "Itu luas kalau panjangnya tepat $#a#$. Berapa panjangnya kalau $w=10$?"),
    ("$w + (w + #a#)$", "", "Kedua sisinya sudah benar. Bagaimana luas dihitung dari kedua sisi?"),
    ("$w^2 + #a#$", "b_dist", "Panjangnya $w+#a#$. Seluruhnya dikali $w$, jadi $#a#$ juga ikut dikali.")],
   steps=[S("Tulis panjangnya", r"\text{panjang}=w+#a#", ask="Berapa panjangnya kalau lebarnya $w$?", why="“$#a#$ cm lebih dari” berarti ditambah $#a#$."),
          S("Kalikan kedua sisi", r"\text{luas}=w(w+#a#)", skill="b_dist", ask="Bagaimana menulis lebar kali panjang?", why="Kurung diperlukan supaya seluruh panjang ikut dikalikan.")],
   a="3..25")

# ---------- persamaan linear ----------
node("b_eq_sol", "Memeriksa penyelesaian persamaan", "Checking a solution", "b_eval a_equals", 2.4)
lesson("Penyelesaian adalah bilangan yang membuat kedua ruas bernilai sama. Kamu bisa mengujinya langsung: masukkan ke $x$, hitung, lalu bandingkan.",
       r"2x-3=7,\ x=5:\quad 2\cdot5-3=7",
       trap="Bilangan di ruas kanan bukan jawabannya. Itu nilai yang harus dicapai ruas kiri.")
mc(r"Mana yang merupakan penyelesaian $#a#x - #b# = #a*s-b#$?", "$x = #s#$",
   [("$x = #a*s-b#$", "", "Itu nilai ruas kanan. Kalau dimasukkan ke $x$, ruas kiri menjadi $#a*(a*s-b)-b#$."),
    ("$x = #s+1#$", "", r"Hitung $#a#\cdot#s+1#-#b#$. Apakah hasilnya $#a*s-b#$?"),
    ("$x = #s-2#$", "", r"Hitung $#a#\cdot#s-2#-#b#$. Apakah hasilnya $#a*s-b#$?")],
   steps=[S("Masukkan ke ruas kiri", r"#a#\cdot#s#-#b#=#a*s#-#b#", skill="b_eval", ask="Berapa ruas kiri kalau $x$ diganti pilihan ini?", why="Persamaan adalah pertanyaan: untuk $x$ berapa kedua ruas sama?"),
          S("Bandingkan kedua ruas", "#a*s#-#b#=#a*s-b#", skill="a_equals", ask="Apakah nilainya sama dengan ruas kanan?", why="Pilihan lain memberi nilai yang berbeda dari $#a*s-b#$.")],
   a="2..5", b="3..9", s="4..8")

node("b_eq1", "Persamaan satu langkah", "One-step equations", "b_eq_sol a_neg_sub a_fr_simp", 2.4)
lesson("Persamaan tetap benar kalau kedua ruas diperlakukan sama. Supaya $x$ sendirian, pakai kebalikan dari operasi yang menempel padanya.",
       r"x+a=b\Rightarrow x=b-a,\qquad ax=b\Rightarrow x=\frac ba\ \ (a\ne0)",
       trap="Pada $3x=12$, angka $3$ mengalikan $x$. Kebalikannya membagi, bukan mengurangi.")
q(r"Selesaikan $x + #a# = #b#$", "b-a",
  {"a+b": ("", "Coba masukkan. $#a+b#+#a#$ tidak menghasilkan $#b#$. Operasi apa yang membatalkan $+#a#$?"),
   "a-b": ("a_neg_sub", "Operasinya sudah benar, urutannya terbalik. Ruas kanan mulai dari $#b#$ lalu dikurangi $#a#$.")},
  labels=["$x =$"],
  steps=[S("Kurangi kedua ruas", "x+#a#-#a#=#b#-#a#", ask="Operasi apa yang membatalkan $+#a#$?", why="Yang dilakukan di kiri dilakukan juga di kanan, supaya kedua ruas tetap sama."),
         S("Hitung", l="x =", a="b-a", skill="a_neg_sub", ask="Berapa $#b#-#a#$?", why="$#a#$ lebih besar dari $#b#$, jadi hasilnya di bawah nol.")],
  a="6..12", b="1..5")
q(r"Selesaikan $#a#x = #b#$", "Rational(b,a)",
  {"Rational(a,b)": ("", "Pembagiannya terbalik. Kedua ruas dibagi dengan pengali $x$, yaitu $#a#$."),
   "b-a": ("", "Kamu mengurangi dengan $#a#$. Di sini $#a#$ mengalikan $x$. Apa kebalikannya?")},
  labels=["$x =$"],
  steps=[S("Bagi kedua ruas", r"\frac{#a#x}{#a#}=\frac{#b#}{#a#}", ask="Operasi apa yang membatalkan dikali $#a#$?", why="Setelah dibagi $#a#$, tersisa satu buah $x$."),
         S("Sederhanakan", l="x =", a="Rational(b,a)", skill="a_fr_simp", ask="Bisakah pecahannya disederhanakan?", why="Jawaban pecahan tidak perlu diubah ke desimal.")],
  a="4..9", b="2..13", where="b%a!=0")

node("b_eq2", "Persamaan dua langkah", "Two-step equations", "b_eq1 a_neg_div", 2.6)
lesson("Pada $3x+5$, $x$ dikali $3$ dulu, lalu ditambah $5$. Untuk membukanya, mundur dari yang terakhir: hilangkan $5$, baru bagi dengan $3$.",
       r"ax+b=c\ \Rightarrow\ ax=c-b\ \Rightarrow\ x=\frac{c-b}{a}",
       trap="Pada $5-x=8$, yang didapat setelah mengurangi $5$ adalah $-x$, belum $x$.")
q(r"Selesaikan $#a#x + #b# = #a*s+b#$", "s",
  {"Rational(a*s+2*b,a)": ("", "Pembagiannya sudah benar. Sebelumnya kamu menambah ruas kanan dengan $#b#$. Apa yang membatalkan $+#b#$?"),
   "a*s": ("b_eq1", "Itu nilai $#a#x$. Masih ada satu langkah untuk mendapat $x$."),
   "a*s-a": ("b_eq1", "$#a#x=#a*s#$ sudah benar. Setelah itu kamu mengurangi $#a#$, padahal $#a#$ mengalikan $x$.")},
  labels=["$x =$"], work=work(solve=("x", ["s"])),
  steps=[S("Hilangkan konstantanya", l="#a#x =", a="a*s", skill="b_eq1", ask="Operasi mana yang terakhir dikenakan pada $x$?", why="Kurangi kedua ruas dengan $#b#$. Kalau dibagi dulu, $#b#$ juga harus ikut dibagi."),
         S("Bagi dengan koefisien", l="x =", a="s", skill="a_neg_div", ask="Bagaimana dari $#a#x$ menjadi $x$?", why=r"Cek: $#a#\cdot(#s#)+#b#=#a*s+b#$.")],
  a="3..7", b="4..9", s=[-5, -4, -3, -2, 3, 4])
q(r"Selesaikan $#b# - x = #c#$", "b-c",
  {"c-b": ("a_neg_div", "Itu nilai $-x$. Yang ditanya $x$."),
   "b+c": ("", "Coba masukkan: $#b#-#b+c#=-#c#$. Tandanya terbalik dari ruas kanan.")},
  labels=["$x =$"],
  steps=[S("Hilangkan konstantanya", l="-x =", a="c-b", skill="b_eq1", ask="Bagaimana menghilangkan $#b#$ dari ruas kiri?", why="Kurangi kedua ruas dengan $#b#$. Tanda minus tetap menempel pada $x$."),
         S("Balik tandanya", l="x =", a="b-c", skill="a_neg_div", ask="Kalau $-x$ diketahui, berapa $x$?", why="Kalikan kedua ruas dengan $-1$.")],
  b="2..6", c="8..14")

node("b_eq_both", "Variabel di kedua ruas", "Variables on both sides", "b_eq2 b_like", 2.8)
lesson("Kumpulkan suku $x$ di satu ruas dan bilangan di ruas lainnya. Kalau suku $x$ yang lebih kecil dikurangkan dari kedua ruas, koefisien yang tersisa positif.",
       r"5x+1=2x+10\ \Rightarrow\ 3x=9\ \Rightarrow\ x=3",
       trap="Suku yang pindah ruas berganti tanda, karena sebenarnya ia dikurangkan dari kedua ruas.")
q(r"Selesaikan $#a#x + #b# = #c#x #+b+(a-c)*s#$", "s",
  {"s+Rational(2*b,a-c)": ("b_eq2", "Suku $x$ sudah benar. $#b#$ kamu tambahkan ke ruas kanan. Apa yang membatalkan $+#b#$?"),
   "Rational((a-c)*s,a+c)": ("", "Bilangannya sudah benar. $#c#x$ kamu tambahkan ke ruas kiri. Bagaimana menghilangkannya dari ruas kanan?"),
   "Piecewise(((a-c)*s, a-c>1),(nan,True))": ("b_eq1", "Itu nilai $#a-c#x$. Masih perlu dibagi.")},
  labels=["$x =$"], work=work(solve=("x", ["s"])),
  steps=[S("Kumpulkan suku x", "#a-c#x+#b#=#b+(a-c)*s#", skill="b_like", ask="Suku $x$ mana yang dikurangkan dari kedua ruas?", why="Mengurangi $#c#x$ menghabiskan suku $x$ di kanan."),
         S("Hilangkan konstantanya", l="#a-c#x =", a="(a-c)*s", skill="b_eq1", ask="Bilangan apa yang masih menemani suku $x$?", why="Kurangi kedua ruas dengan $#b#$."),
         S("Selesaikan", l="x =", a="s", skill="b_eq1", ask="Berapa $x$ kalau sudah sendirian?", why=r"Masukkan ke kedua ruas untuk memeriksa. Keduanya bernilai $#a*s+b#$.")],
  a="5..9", b="1..9", c="2..4", s=[-5, -4, -3, -2, 2, 3, 4, 5], where="b+(a-c)*s!=0")

node("b_eq_paren", "Persamaan dengan kurung", "Equations with brackets", "b_eq_both b_dist_neg", 3.0)
lesson("Selama $x$ masih di dalam kurung, sukunya belum bisa digabung dengan suku di ruas lain. Buka kurungnya dulu, lalu kumpulkan suku sejenis.",
       r"3(x-2)=x+4\ \Rightarrow\ 3x-6=x+4\ \Rightarrow\ x=5",
       trap="Pengali di depan kurung mengenai kedua suku: $3(x-2)=3x-6$.")
q(r"Selesaikan $#a#(x - #b#) = #c#x + #a*(s-b)-c*s#$", "s",
  {"Rational((a-c)*s-a*b+b,a-c)": ("b_dist", "Saat membuka kurung, $#b#$ belum dikali $#a#$. Hitung lagi $#a#(x-#b#)$."),
   "s-Rational(2*a*b,a-c)": ("b_dist", "Saat membuka kurung, suku keduanya menjadi $+#a*b#$. Tanda apa yang ada di depan $#b#$?")},
  labels=["$x =$"], work=work(solve=("x", ["s"])),
  steps=[S("Buka kurung", l="#a#(x-#b#) =", a="a*x-a*b", skill="b_dist", ask="Berapa $#a#$ kali setiap suku di dalam kurung?", why="Setelah itu suku $x$ di kiri dan kanan bisa dibandingkan."),
         S("Kumpulkan suku x", "#a-c#x-#a*b#=#a*(s-b)-c*s#", skill="b_eq_both", ask="Suku $x$ mana yang dikurangkan dari kedua ruas?", why="$#c#x$ di kanan habis kalau dikurangkan."),
         S("Hilangkan konstantanya", l="#a-c#x =", a="(a-c)*s", skill="b_eq1", ask="Apa yang membatalkan $-#a*b#$?", why="Tambahkan $#a*b#$ ke kedua ruas."),
         S("Selesaikan", l="x =", a="s", skill="b_eq1", ask="Berapa $x$?", why="Bagi kedua ruas dengan $#a-c#$.")],
  a="4..7", b="2..5", c="2..3", s=[-3, -2, 4, 5, 6, 7, 8], where="a*(s-b)-c*s>0")

node("b_eq_frac", "Persamaan dengan pecahan", "Equations with fractions", "b_eq_paren a_fr_add a_lcm", 3.2)
lesson("Kalikan kedua ruas dengan KPK semua penyebut. Setiap penyebut habis dibagi, dan yang tersisa persamaan tanpa pecahan.",
       r"\frac x2+\frac x3=5\ \xrightarrow{\ \times6\ }\ 3x+2x=30",
       trap="Ruas kanan juga harus dikali KPK itu, walaupun tidak memuat pecahan.")
q(r"Selesaikan $\dfrac{x}{#a#} + \dfrac{x}{#b#} = #k*(a+b)#$", "k*a*b",
  {"Rational(k*(a+b)**2,2)": ("a_fr_add", r"Kamu menulis ruas kiri sebagai $\frac{2x}{#a+b#}$. Pembilang dan penyebut tidak dijumlahkan terpisah."),
   "k": ("", "Ruas kiri sudah menjadi $#a+b#x$. Ruas kanan juga harus dikali $#a*b#$.")},
  labels=["$x =$"], work=work(solve=("x", ["k*a*b"])),
  steps=[S("Cari KPK penyebut", l=r"\operatorname{KPK}(#a#,#b#) =", a="a*b", skill="a_lcm", ask="Bilangan terkecil apa yang habis dibagi kedua penyebut?", why="Dengan bilangan ini kedua penyebut hilang sekaligus."),
         S("Kalikan kedua ruas", "#b#x+#a#x=#k*(a+b)*a*b#", skill="b_dist", ask="Menjadi apa setiap suku setelah dikali $#a*b#$?", why=r"$#a*b#\cdot\frac{x}{#a#}=#b#x$, dan ruas kanan ikut dikali $#a*b#$."),
         S("Selesaikan", r"#a+b#x=#k*(a+b)*a*b#\ \Rightarrow\ x=#k*a*b#", l="x =", a="k*a*b", skill="b_eq1", ask="Berapa $x$ setelah suku sejenis digabung?", why="Bagi kedua ruas dengan $#a+b#$.")],
  a="2..4", b="3..5", k="1..3", where="gcd(a,b)==1 and a<b")

node("b_eq_types", "Persamaan tanpa solusi atau selalu benar", "No solution or always true", "b_eq_paren", 3.1)
lesson("Kadang semua suku $x$ habis saat disederhanakan, dan yang tersisa hanya pernyataan tentang bilangan. Kalau salah, tidak ada $x$ yang memenuhi. Kalau benar, semua $x$ memenuhi.",
       r"6=9:\ \text{tidak ada penyelesaian},\qquad 6=6:\ \text{semua }x",
       trap="$0=0$ tidak berarti $x=0$. Coba $x=1$, persamaannya juga benar.")
mc(r"Penyelesaian $#a#(x + #b#) = #a#x + #c#$ adalah", "Tidak ada",
   [("Semua bilangan real", "", "Coba $x=0$. Ruas kiri $#a*b#$, ruas kanan $#c#$. Apakah sama?"),
    ("$x = 0$", "", "Masukkan $x=0$. Ruas kiri $#a*b#$, ruas kanan $#c#$."),
    ("$x = #c-a*b#$", "", "Suku $x$ habis di kedua ruas, jadi $#c-a*b#$ adalah selisih konstantanya. Masukkan ke persamaan. Apakah kedua ruas sama?")],
   steps=[S("Buka kurung", "#a#x+#a*b#=#a#x+#c#", skill="b_dist", ask="Seperti apa ruas kiri tanpa kurung?", why="Baru sekarang terlihat bahwa koefisien $x$ di kedua ruas sama."),
          S("Kurangi suku x", "#a*b#=#c#", skill="b_eq_both", ask="Apa yang tersisa setelah $#a#x$ dikurangkan dari kedua ruas?", why="Selisih kedua ruas tidak bergantung pada $x$."),
          S("Nilai pernyataannya", r"#a*b#\ne#c#", ask="Apakah pernyataan yang tersisa benar?", why="Pernyataan ini salah untuk $x$ berapa pun, jadi tidak ada penyelesaian.")],
   a="2..5", b="2..5", c="3..9", where="a*b!=c")
mc(r"Penyelesaian $#a#(x + #b#) = #a#x + #a*b#$ adalah", "Semua bilangan real",
   [("Tidak ada", "", "Coba $x=1$. Kedua ruas bernilai $#a+a*b#$, jadi paling tidak ada satu penyelesaian."),
    ("$x = 0$", "", "$x=0$ memang memenuhi. Coba juga $x=1$."),
    ("$x = #b#$", "", "$x=#b#$ memang memenuhi. Coba juga $x=0$.")],
   steps=[S("Buka kurung", "#a#x+#a*b#=#a#x+#a*b#", skill="b_dist", ask="Seperti apa ruas kiri tanpa kurung?", why="Pengali $#a#$ mengenai $x$ dan $#b#$."),
          S("Bandingkan", "#a*b#=#a*b#", ask="Apa yang tersisa setelah $#a#x$ dikurangkan dari kedua ruas?", why="Pernyataan ini benar tanpa bergantung pada $x$, jadi setiap bilangan real memenuhi.")],
   a="2..5", b="2..5")

node("b_param", "Membedakan parameter dan variabel", "Parameters versus variables", "b_eq2 b_eval", 3.2)
lesson("Parameter adalah huruf yang nilainya tetap selama satu soal, sedangkan $x$ boleh berubah. Kalau nilai $x$ diketahui, masukkan dulu. Yang tersisa adalah persamaan biasa dalam parameter itu.",
       r"2x+k=11,\ x=4\ \Rightarrow\ 8+k=11\ \Rightarrow\ k=3",
       trap="Baca dulu huruf mana yang ditanya.")
q(r"Jika $#a#x + k = #b#$ dan $x = #v#$ adalah penyelesaiannya, berapa $k$?", "b-a*v",
  {"b+a*v": ("b_eq2", "Nilai $#a#x$ sudah benar. $#a*v#+k=#b#$, jadi apa yang harus dilakukan pada $#a*v#$?"),
   "Piecewise((b-a-v, a*v-a-v>0),(nan,True))": ("b_var", "Kamu mengurangi $#a#$ dan $#v#$ satu per satu. $#a#x$ berarti $#a#$ kali $x$.")},
  labels=["$k =$"],
  steps=[S("Masukkan x", l="#a#x =", a="a*v", skill="b_eval", ask="Bagian mana yang nilainya sudah bisa dihitung?", why="Penyelesaian membuat persamaannya benar, jadi $x$ boleh diganti $#v#$."),
         S("Selesaikan untuk k", l="k =", a="b-a*v", skill="b_eq1", ask="Berapa yang harus ditambahkan pada $#a*v#$ supaya menjadi $#b#$?", why="Sekarang hanya $k$ yang belum diketahui. Kurangi kedua ruas dengan $#a*v#$.")],
  a="2..5", b="6..15", v="2..5")
q(r"Berapa $k$ agar $#a# - k + #b#x = 0$ ketika $x = 0$?", "a",
  {"-a": ("", "Masukkan $k=-#a#$: $#a#-(-#a#)=#2*a#$, bukan nol."),
   "0": ("", "Yang bernilai nol adalah $x$. Berapa $k$ supaya $#a#-k$ menjadi nol?"),
   "a+b": ("b_eval", r"Kamu menghitung $#b#x$ sebagai $#b#$. Berapa $#b#\cdot0$?")},
  labels=["$k =$"],
  steps=[S("Masukkan x", l="#b#x =", a="0", skill="a_zero", ask="Berapa $#b#x$ saat $x=0$?", why="Suku itu hilang, dan tersisa $#a#-k=0$."),
         S("Selesaikan untuk k", l="k =", a="a", skill="b_eq2", ask="Kapan $#a#-k$ menjadi nol?", why="Selisih dua bilangan nol tepat saat keduanya sama.")],
  a="2..9", b="2..5")

node("b_formula", "Mengubah subjek rumus", "Rearranging formulas", "b_eq_both b_param", 3.3)
lesson("Langkahnya sama dengan menyelesaikan persamaan. Anggap huruf lain sebagai bilangan yang sudah diketahui, lalu lepaskan huruf yang dicari dari operasi di sekitarnya.",
       r"V=x^2h\ \Rightarrow\ h=\frac{V}{x^2}\quad(x\ne0)", ex=2,
       trap="Pengali dihilangkan dengan membagi. Yang ditambahkan dihilangkan dengan mengurangi.")
q(r"Nyatakan $#r[1]#$ dari $#s:r[0]#$.", "r[2]", {"r[3]": ("", "#s:r[5]#"), "r[4]": ("", "#s:r[6]#")}, labels=["$#r[1]# =$"],
  steps=[S("Lihat operasinya", "#s:r[7]#", ask="Operasi apa saja yang dikenakan pada $#r[1]#$?", why="#s:r[8]#"),
         S("Lepaskan", l="#r[1]# =", a="r[2]", skill="b_eq1", ask="Operasi apa yang membatalkannya di kedua ruas?", why="#s:r[9]#")],
  r=[
    ("V = x^2 h", SYM["h"], SYM["V"] / SYM["x"]**2, SYM["V"] - SYM["x"]**2, SYM["x"]**2 / SYM["V"],
     "Kamu mengurangi $x^2$. Di rumusnya $x^2$ mengalikan $h$. Apa kebalikan dari mengalikan?", "Pembagiannya terbalik. Kedua ruas dibagi $x^2$, jadi $x^2$ ada di bawah.",
     r"V=x^2\cdot h", "$h$ hanya dikali $x^2$, yang dianggap satu bilangan.", "Membagi kedua ruas dengan $x^2$ meninggalkan $h$ sendirian."),
    ("V = \\pi r^2 h", SYM["h"], SYM["V"] / (sp.pi * SYM["r"]**2), SYM["V"] - sp.pi * SYM["r"]**2, sp.pi * SYM["r"]**2 / SYM["V"],
     r"Kamu mengurangi $\pi r^2$. Di rumusnya $\pi r^2$ mengalikan $h$. Apa kebalikan dari mengalikan?", r"Pembagiannya terbalik. Kedua ruas dibagi $\pi r^2$, jadi $\pi r^2$ ada di bawah.",
     r"V=(\pi r^2)\cdot h", r"$h$ hanya dikali. Seluruh $\pi r^2$ bisa dianggap satu bilangan, yaitu luas alas tabung.", r"Membagi kedua ruas dengan $\pi r^2$ meninggalkan $h$ sendirian."),
    ("s = vt", SYM["t"], SYM["s"] / SYM["v"], SYM["s"] - SYM["v"], SYM["v"] / SYM["s"],
     "Kamu mengurangi $v$. Di rumusnya $v$ mengalikan $t$. Apa kebalikan dari mengalikan?", "Pembagiannya terbalik. Coba $60$ km dengan $30$ km per jam. Berapa jam?",
     r"s=v\cdot t", "$t$ hanya dikali $v$.", "Waktu adalah jarak dibagi kecepatan."),
    ("P = 2x + 2y", SYM["y"], (SYM["P"] - 2 * SYM["x"]) / 2, SYM["P"] - 2 * SYM["x"], (SYM["P"] + 2 * SYM["x"]) / 2,
     "Itu baru $2y$. Masih ada pengali $2$ yang harus dihilangkan.", "Pembagian dengan $2$ sudah benar. Apa yang membatalkan $+2x$?",
     r"P=2x+(2\cdot y)", "$y$ dikali $2$ dulu, baru ditambah $2x$. Yang terakhir dilepas dulu.", "Kurangi $2x$ dulu, lalu bagi seluruh ruas dengan $2$."),
    ("A = \\dfrac{xt}{2}", SYM["t"], 2 * SYM["A"] / SYM["x"], SYM["A"] / (2 * SYM["x"]), 2 * SYM["A"] - SYM["x"],
     "Pembagian dengan $x$ sudah benar. Di rumusnya $xt$ dibagi $2$. Apa yang membatalkan pembagian itu?", "$2A=xt$ sudah benar. Setelah itu $x$ dikurangkan, padahal $x$ mengalikan $t$.",
     r"A=\frac{x\cdot t}{2}", "$t$ dikali $x$, lalu dibagi $2$.", "Kalikan kedua ruas dengan $2$, lalu bagi dengan $x$."),
    ("L = \\pi r s", SYM["s"], SYM["L"] / (sp.pi * SYM["r"]), SYM["L"] - sp.pi * SYM["r"], sp.pi * SYM["r"] / SYM["L"],
     r"Kamu mengurangi $\pi r$. Di rumusnya $\pi r$ mengalikan $s$. Apa kebalikan dari mengalikan?", r"Pembagiannya terbalik. Kedua ruas dibagi $\pi r$, jadi $\pi r$ ada di bawah.",
     r"L=(\pi r)\cdot s", r"$s$ hanya dikali. $\pi r$ bisa dianggap satu bilangan.", r"Membagi kedua ruas dengan $\pi r$ meninggalkan $s$ sendirian."),
    ("P = 2x + y", SYM["x"], (SYM["P"] - SYM["y"]) / 2, SYM["P"] - SYM["y"] / 2, (SYM["P"] + SYM["y"]) / 2,
     "Hanya $y$ yang kamu bagi $2$. Saat kedua ruas dibagi, $P$ juga ikut dibagi.", "Pembagian dengan $2$ sudah benar. Apa yang membatalkan $+y$?",
     r"P=(2\cdot x)+y", "$x$ dikali $2$ dulu, baru ditambah $y$. Yang terakhir dilepas dulu.", "Kurangi $y$ dulu, lalu bagi seluruh ruas dengan $2$."),
])
q(r"Nyatakan $y$ dalam $x$ dari $#a#x + #b#y = #c#$.", "(c-a*x)/b",
  {"(a*x-c)/b": ("a_neg_div", "Semua tandanya terbalik. Setelah $#a#x$ dikurangkan, ruas kanan menjadi $#c#-#a#x$."),
   "c-a*x/b": ("b_dist", "Hanya $#a#x$ yang kamu bagi $#b#$. Seluruh ruas kanan harus dibagi, termasuk $#c#$."),
   "(c+a*x)/b": ("b_eq2", "Pembagiannya sudah benar. Apa yang membatalkan $+#a#x$ di ruas kiri?")},
  labels=["$y =$"], work=work(vals={"#b#y": "c-a*x", "y": "(c-a*x)/b"}),
  steps=[S("Pisahkan suku y", l="#b#y =", a="c-a*x", skill="b_eq1", ask="Bagaimana menghilangkan $#a#x$ dari ruas kiri?", why="Kurangi kedua ruas dengan $#a#x$, sama seperti kalau itu sebuah bilangan."),
         S("Bagi seluruh ruas", l="y =", a="(c-a*x)/b", skill="b_eq1", ask="Bagaimana dari $#b#y$ menjadi $y$?", why="Kedua suku di ruas kanan berada di atas garis pecahan yang sama.")],
  a="2..5", b="2..7", c="3..9")

node("b_formula2", "Subjek rumus yang muncul dua kali", "Solving for a variable that appears twice", "b_formula b_fac_gcf", 3.8)
lesson("Kalau huruf yang dicari ada di dua suku, kumpulkan kedua suku itu di satu ruas. Keluarkan huruf itu sebagai faktor supaya tinggal muncul sekali, lalu bagi dengan isi kurungnya.",
       r"am+bm=c\ \Rightarrow\ m(a+b)=c\ \Rightarrow\ m=\frac{c}{a+b}",
       trap="Jawaban belum selesai kalau huruf yang dicari masih ada di ruas kanan.")
q(r"Nyatakan $m$ dari $#a#ym + #b#m = #c#x$.", "c*x/(a*y+b)",
  {"c*x/(a*y)-b": ("", "Kamu memperlakukan $#b#$ seperti konstanta. Di soal $#b#$ mengalikan $m$. Kumpulkan kedua suku $m$ dulu."),
   "c*x/((a+b)*y)": ("b_unlike", "$#a#y$ dan $#b#$ kamu gabung menjadi $#a+b#y$. Apakah keduanya sejenis?"),
   "(c*x-b*m)/(a*y)": ("", "Jawabanmu masih memuat $m$. Supaya $m$ tinggal muncul sekali, keluarkan dulu sebagai faktor.")},
  labels=["$m =$"],
  steps=[S("Keluarkan m", "m(#a#y+#b#)=#c#x", skill="b_fac_gcf", ask="Faktor apa yang ada di kedua suku kiri?", why="Dengan difaktorkan, $m$ tinggal muncul satu kali."),
         S("Bagi dengan isi kurung", l="m =", a="c*x/(a*y+b)", skill="b_formula", ask="Apa yang mengalikan $m$ sekarang?", why="Seluruh isi kurung adalah satu pengali, jadi dibagikan sekaligus.")],
  a="2..5", b="2..5", c="2..7", where="gcd(gcd(a,b),c)==1")
q(r"Nyatakan $m$ dari $xm + y = #a#m$.", "y/(a-x)",
  {"y/(x-a)": ("a_neg_div", "Faktornya sudah benar, tandanya terbalik. Kalau $xm$ dikurangkan dari kedua ruas, apa yang tersisa di kanan?"),
   "(a*m-y)/x": ("", "Jawabanmu masih memuat $m$. Kumpulkan dulu kedua suku $m$ di satu ruas.")},
  labels=["$m =$"],
  steps=[S("Kumpulkan suku m", "y=#a#m-xm", skill="b_eq_both", ask="Bagaimana supaya kedua suku $m$ berada di ruas yang sama?", why="Kurangi kedua ruas dengan $xm$."),
         S("Keluarkan m", "y=m(#a#-x)", skill="b_fac_gcf", ask="Faktor apa yang ada di kedua suku itu?", why="$#a#m$ berarti $#a#$ buah $m$, dan $xm$ berarti $x$ buah $m$."),
         S("Bagi dengan isi kurung", l="m =", a="y/(a-x)", skill="b_formula", ask="Apa yang mengalikan $m$ sekarang?", why=r"Ini berlaku kalau $x\ne#a#$.")],
  a="2..25")

node("b_words_eq", "Soal cerita menjadi persamaan", "Word problems to equations", "b_words b_eq_paren", 3.2)
lesson("Pilih satu huruf untuk yang ditanya, lalu nyatakan besaran lain dengan huruf itu. Kalimat yang memberi total atau kesamaan menjadi persamaannya.",
       r"n+(n+1)+(n+2)=33\ \Rightarrow\ n=10",
       trap="Setelah selesai, baca lagi pertanyaannya. Apakah huruf yang kamu hitung memang yang ditanya?")
q(r"Jumlah tiga bilangan bulat berurutan adalah $#3*n+3#$. Berapa bilangan terkecil?", "n",
  {"n+1": ("", "Itu bilangan yang di tengah. Yang ditanya yang terkecil."),
   "n+2": ("", "Itu bilangan yang terbesar. Yang ditanya yang terkecil.")},
  work=work(solve=("n", ["n"])),
  steps=[S("Beri nama", r"n,\quad n+1,\quad n+2", skill="b_words", ask="Kalau yang terkecil $n$, berapa dua bilangan berikutnya?", why="Bilangan bulat berurutan berselisih satu."),
         S("Tulis jumlahnya", "3n+3=#3*n+3#", skill="b_like", ask="Berapa jumlah ketiganya dalam $n$?", why="Ada tiga $n$, ditambah $1$ dan $2$."),
         S("Selesaikan", "n=#n#", a="n", skill="b_eq2", ask="Berapa $n$ dari persamaan itu?", why="Cek: $#n#+#n+1#+#n+2#=#3*n+3#$.")],
  n="8..40")
q(r"Ali $#d#$ tahun lebih tua dari Budi. Jumlah umur mereka $#2*b+d#$ tahun. Berapa umur Budi?", "b",
  {"b+d": ("", "Itu umur Ali. Siapa yang ditanya?"),
   "Rational(2*b+d,2)": ("", "Itu umur mereka kalau sama. Ali $#d#$ tahun lebih tua, jadi totalnya tidak bisa dibagi rata.")},
  steps=[S("Beri nama", r"\text{Budi}=x,\quad\text{Ali}=x+#d#", skill="b_words", ask="Kalau umur Budi $x$, berapa umur Ali?", why="Yang ditanya diberi nama $x$ supaya jawabannya langsung terbaca."),
         S("Tulis jumlahnya", "2x+#d#=#2*b+d#", skill="b_like", ask="Berapa jumlah umur mereka dalam $x$?", why="$x+(x+#d#)$ berisi dua $x$."),
         S("Selesaikan", "x=#b#", a="b", skill="b_eq2", ask="Berapa $x$?", why="Cek: umur Ali $#b+d#$, dan $#b#+#b+d#=#2*b+d#$.")],
  b="9..25", d="2..9")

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
