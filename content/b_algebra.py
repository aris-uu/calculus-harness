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
lesson("Pangkat menghitung banyaknya faktor. $x^3$ berisi tiga faktor $x$ dan $x^2$ berisi dua, jadi hasil kalinya berisi lima faktor.",
       r"x^a\cdot x^b=x^{a+b}", ex=1,
       trap="$x$ tanpa pangkat berarti $x^1$. Ia tetap menyumbang satu faktor.")
q(r"Sederhanakan $x^{#a#} \cdot x^{#b#}$", "x**(a+b)",
  {"x**(a*b)": ("b_exp_pow", "Pangkatnya kamu kalikan. Ada $#a#$ faktor $x$, lalu $#b#$ faktor lagi. Berapa semuanya?")},
  steps=[S("Hitung faktornya", l="#a#+#b# =", a="a+b", skill="a_pow", ask="Ada berapa faktor $x$ di setiap pangkat, dan berapa semuanya?", why="Semua faktor $x$ berderet dalam satu perkalian."),
         S("Tulis satu pangkat", r"x^{#a#}\cdot x^{#b#}=x^{#a+b#}", a="x**(a+b)", ask="Bagaimana menulis semua faktor itu sebagai satu pangkat?", why="Bilangan pokoknya tetap $x$. Yang bertambah hanya banyaknya faktor.")],
  a="3..6", b="2..5")
q(r"Sederhanakan $#c#x^{#a#} \cdot #d#x$", "c*d*x**(a+1)",
  {"c*d*x**a": ("", "Koefisiennya sudah benar. $x$ yang kedua juga satu faktor. Berapa pangkatnya?"),
   "(c+d)*x**(a+1)": ("", "Pangkatnya sudah benar. Angka di depan kamu jumlahkan. Operasi apa yang ada di antara keduanya?")},
  steps=[S("Kalikan angkanya", l=r"#c#\cdot#d# =", a="c*d", skill="a_mulfact", ask="Berapa hasil kali koefisiennya?", why="Urutan perkalian boleh ditukar, jadi angka dikumpulkan dengan angka."),
         S("Gabungkan pangkatnya", l=r"x^{#a#}\cdot x =", a="x**(a+1)", ask="Ada berapa faktor $x$ semuanya?", why="$x$ sendirian berarti $x^1$, jadi pangkatnya bertambah satu."),
         S("Tulis bersama", l=r"#c#x^{#a#}\cdot#d#x =", a="c*d*x**(a+1)", skill="b_var", ask="Bagaimana menulis angka dan pangkatnya bersama?", why="Koefisien ditulis di depan tanpa tanda kali.")],
  a="2..5", c="2..5", d="3..6")

node("b_exp_quot", "Membagi pangkat", "Quotient of powers", "b_exp_prod a_fr_simp", 2.7)
lesson("Setiap faktor $x$ di penyebut menghapus satu faktor $x$ di pembilang. Yang tersisa adalah selisih banyaknya faktor.",
       r"\frac{x^a}{x^b}=x^{a-b}\quad(x\ne0)",
       trap="Pangkatnya dikurangkan, bukan dibagi.")
q(r"Sederhanakan $\dfrac{x^{#a#}}{x^{#b#}}$", "x**(a-b)",
  {"x**Rational(a,b)": ("", "Pangkatnya kamu bagi. Dari $#a#$ faktor di atas, berapa yang habis karena $#b#$ faktor di bawah?"),
   "x**(a+b)": ("b_exp_prod", "Pangkatnya kamu jumlahkan. Itu untuk perkalian. Di sini faktornya saling menghapus.")},
  steps=[S("Pisahkan yang sama", r"\frac{x^{#b#}\cdot x^{#a-b#}}{x^{#b#}}", skill="b_exp_prod", ask="Faktor sebanyak berapa yang ada di atas dan di bawah?", why="$#a#$ faktor di pembilang bisa dibagi menjadi $#b#$ faktor dan $#a-b#$ faktor."),
         S("Hapus faktor bersama", l=r"\frac{x^{#a#}}{x^{#b#}} =", a="x**(a-b)", skill="a_fr_simp", ask="Berapa faktor $x$ yang tersisa di atas?", why="$x^{#b#}$ dibagi $x^{#b#}$ adalah $1$.")],
  a=[6, 8, 9, 10, 12], b="2..4")

node("b_exp_pow", "Pangkat dari pangkat", "Power of a power", "b_exp_prod", 2.7, "b_exp_prod")
lesson("$(x^3)^2$ berarti $x^3$ ditulis dua kali sebagai faktor. Setiap kali membawa tiga faktor $x$, jadi semuanya enam.",
       r"(x^a)^b=x^{ab}",
       trap=r"Bedakan dengan $x^3\cdot x^2$, yang berisi $3+2$ faktor.")
q(r"Sederhanakan $(x^{#a#})^{#b#}$", "x**(a*b)",
  {"x**(a+b)": ("b_exp_prod", r"Pangkatnya kamu jumlahkan. Itu untuk $x^{#a#}\cdot x^{#b#}$. Di sini $x^{#a#}$ muncul berapa kali?"),
   "x**(a**b)": ("", "Kamu memangkatkan pangkatnya. Tulis $x^{#a#}$ sebanyak $#b#$ kali, lalu hitung faktornya.")},
  steps=[S("Tulis sebagai perkalian", r"(x^{#a#})^{#b#}=\underbrace{x^{#a#}\cdots x^{#a#}}_{#b#\text{ kali}}", skill="a_pow", ask="Apa yang dikalikan berulang, dan berapa kali?", why="Bilangan pokok dari pangkat luar adalah seluruh $x^{#a#}$."),
         S("Hitung faktornya", l=r"#b#\cdot#a# =", a="a*b", skill="a_mulfact", ask="Berapa faktor $x$ semuanya?", why="Setiap kelompok berisi $#a#$ faktor."),
         S("Tulis satu pangkat", l="(x^{#a#})^{#b#} =", a="x**(a*b)", ask="Bagaimana menulisnya sebagai satu pangkat?", why="Bilangan pokoknya tetap $x$.")],
  a="2..7", b="2..5", where="a+b!=a*b")

node("b_exp_dist", "Pangkat dari hasil kali dan hasil bagi", "Power of a product or quotient", "b_exp_pow b_coef_pow a_pow_frac", 2.9)
lesson("Pangkat di luar kurung mengenai setiap faktor di dalamnya, termasuk angkanya. Itu karena seluruh isi kurung ditulis berulang.",
       r"(ab)^n=a^nb^n,\qquad\left(\frac ab\right)^n=\frac{a^n}{b^n}",
       trap="Ini hanya untuk perkalian dan pembagian. $(a+b)^2$ bukan $a^2+b^2$.")
q(r"Sederhanakan $(#c#x^{#a#})^{#b#}$", "c**b*x**(a*b)",
  {"c*x**(a*b)": ("b_coef_pow", "Pangkat $x$ sudah benar. Angka $#c#$ juga di dalam kurung. Berapa kali ia muncul?"),
   "c*b*x**(a*b)": ("a_pow", r"Pangkat $x$ sudah benar. $#c#^{#b#}$ kamu hitung sebagai $#c#\times#b#$."),
   "c**b*x**(a+b)": ("b_exp_pow", "Angkanya sudah benar. $x^{#a#}$ muncul $#b#$ kali. Berapa faktor $x$ semuanya?")},
  steps=[S("Pangkatkan setiap faktor", "#c#^{#b#}\\cdot(x^{#a#})^{#b#}", ask="Faktor apa saja yang ada di dalam kurung?", why="Isi kurung ditulis $#b#$ kali, jadi $#c#$ dan $x^{#a#}$ masing-masing muncul $#b#$ kali."),
         S("Hitung angkanya", l="#c#^{#b#} =", a="c**b", skill="a_pow", ask="Berapa $#c#$ pangkat $#b#$?", why="Pangkat berarti perkalian berulang."),
         S("Hitung pangkat x", l="(x^{#a#})^{#b#} =", a="x**(a*b)", skill="b_exp_pow", ask="Berapa faktor $x$ semuanya?", why="$#b#$ kelompok yang masing-masing berisi $#a#$ faktor."),
         S("Tulis bersama", l="(#c#x^{#a#})^{#b#} =", a="c**b*x**(a*b)", ask="Seperti apa hasil akhirnya?", why="Angka kembali menjadi koefisien.")],
  c="2..4", a="3..5", b="2..3")

node("b_exp_zero", "Pangkat nol", "Zero exponent", "b_exp_quot", 2.8)
lesson("Setiap kali pangkat turun satu, nilainya dibagi bilangan pokoknya: $8$, $4$, $2$. Satu langkah lagi memberi $1$.",
       r"2^3=8,\ 2^2=4,\ 2^1=2,\ 2^0=1\qquad a^0=1\ (a\ne0)", ex=2,
       trap="Pangkat nol tidak membuat hasilnya nol.")
q(r"Hitung $#a#^0$", "1",
  {"0": ("", r"Coba bagi: $#a#^1\div#a#^1$ bernilai berapa? Menurut aturan pembagian, itu juga $#a#^{1-1}$."),
   "a": ("", "Itu $#a#^1$. Turunkan pangkatnya satu lagi. Apa yang terjadi pada nilainya?")},
  steps=[S("Tulis sebagai pembagian", r"#a#^0=#a#^{1-1}=\frac{#a#^1}{#a#^1}", skill="b_exp_quot", ask="Pembagian pangkat mana yang selisihnya nol?", why="Aturan pembagian pangkat harus tetap berlaku saat kedua pangkatnya sama."),
         S("Hitung", l="#a#^0 =", a="1", skill="a_fr_simp", ask="Berapa bilangan yang dibagi dirinya sendiri?", why="Ini berlaku untuk semua bilangan pokok selain nol.")],
  a="3..25")
q(r"Hitung $#a#x^0$ untuk $x \neq 0$.", "a",
  {"1": ("b_coef_pow", "$x^0$ memang $1$. Pangkat nol itu hanya milik $x$. Bagaimana dengan $#a#$?"),
   "0": ("", "$x^0$ bukan nol. Berapa nilainya?")},
  steps=[S("Hitung pangkatnya", l="x^0 =", a="1", ask="Bagian mana yang berpangkat nol?", why="Tanpa kurung, pangkat hanya mengenai $x$."),
         S("Kalikan koefisiennya", l="#a#x^0 =", a="a", skill="b_coef_pow", ask="Berapa setelah dikali $#a#$?", why="Mengalikan dengan $1$ tidak mengubah koefisiennya.")],
  a="2..25")

node("b_exp_neg", "Pangkat negatif", "Negative exponents", "b_exp_zero a_neg_sub", 3.0)
lesson("Teruskan polanya: $2^1=2$, $2^0=1$, lalu dibagi $2$ lagi menjadi $2^{-1}=\\frac12$. Pangkat negatif berarti membagi sebanyak itu, jadi hasilnya kebalikan dari pangkat positifnya.",
       r"a^{-n}=\frac{1}{a^n}\quad(a\ne0)",
       trap="Tanda minus di pangkat tidak membuat bilangannya negatif.")
q(r"Hitung $#a#^{-#n#}$", "Rational(1,a**n)",
  {"-a**n": ("", "Tanda minusnya ada di pangkat. Ia menyuruh membagi, bukan membuat hasilnya negatif."),
   "-Rational(1,a**n)": ("", "Kebalikannya sudah benar. Dari mana tanda minus di depannya? Membagi $1$ dengan bilangan positif memberi hasil positif.")},
  steps=[S("Balik menjadi pecahan", r"#a#^{-#n#}=\frac{1}{#a#^{#n#}}", ask="Apa arti tanda minus pada pangkat?", why="$#a#^{#n#}$ dikali $#a#^{-#n#}$ harus $#a#^0=1$, jadi keduanya saling berkebalikan."),
         S("Hitung pangkatnya", l="#a#^{-#n#} =", a="Rational(1,a**n)", skill="a_pow", ask="Berapa nilai penyebutnya?", why="Penyebutnya pangkat biasa.")],
  a="2..10", n="1..3", where="a**n<=125")
q(r"Hitung $\left(\dfrac{#a#}{#b#}\right)^{-2}$", "Rational(b**2,a**2)",
  {"Rational(a**2,b**2)": ("", "Kuadratnya sudah benar, tetapi tanda minus pada pangkat belum dipakai."),
   "-Rational(a**2,b**2)": ("", "Tanda minus pada pangkat tidak menjadi tanda hasilnya. Ia membalik pecahannya."),
   "Rational(b,a)": ("a_pow_frac", "Pecahannya sudah dibalik. Pangkat duanya belum dihitung.")},
  steps=[S("Balik pecahannya", r"\left(\frac{#a#}{#b#}\right)^{-2}=\left(\frac{#b#}{#a#}\right)^{2}", skill="a_fr_div", ask="Apa kebalikan dari pecahan ini?", why=r"$1$ dibagi $\frac{#a#}{#b#}$ sama dengan $\frac{#b#}{#a#}$."),
         S("Kuadratkan", r"\frac{#b#^2}{#a#^2}=#Rational(b*b,a*a)#", a="Rational(b**2,a**2)", skill="a_pow_frac", ask="Berapa kuadrat pecahan yang sudah dibalik?", why="Pembilang dan penyebut sama-sama dikuadratkan.")],
  a="1..5", b="2..9", where="gcd(a,b)==1 and a<b")

node("b_exp_negx", "Menulis pecahan aljabar dengan pangkat negatif", "Rewriting with negative exponents", "b_exp_neg b_exp_dist", 3.2)
lesson("Pangkat berganti tanda saat pindah melewati garis pecahan. Yang pindah hanya faktor yang punya pangkat itu. Koefisiennya tinggal di tempat.",
       r"\frac{3}{x^2}=3x^{-2},\qquad\frac{1}{3x^2}=\frac13x^{-2}", ex=1,
       trap="Pada $3x^{-2}$, angka $3$ tidak ikut turun, karena pangkatnya hanya milik $x$.")
mc(r"$\dfrac{#a#}{x^{#n#}}$ sama dengan", "$#a#x^{-#n#}$",
   [("$#a#x^{1/#n#}$", "b_exp_fr", "Pangkat pecahan berarti akar. Untuk menaikkan faktor dari penyebut, apa yang berubah pada pangkatnya?"),
    (r"$\dfrac{1}{#a#}x^{-#n#}$", "", "Pangkatnya sudah benar. Angka $#a#$ sudah di pembilang sejak awal. Apakah ia perlu pindah?"),
    ("$-#a#x^{#n#}$", "b_exp_neg", "Tanda minusnya milik pangkat, bukan koefisien. Coba $x=1$. Bentuk awal bernilai $#a#$.")],
   steps=[S("Pisahkan koefisiennya", r"\frac{#a#}{x^{#n#}}=#a#\cdot\frac{1}{x^{#n#}}", skill="a_fr_mul", ask="Bagian mana yang ada di pembilang, dan mana di penyebut?", why="Hanya $x^{#n#}$ yang perlu dipindah."),
          S("Naikkan pangkatnya", r"#a#\cdot x^{-#n#}=#a#x^{-#n#}", skill="b_exp_neg", ask=r"Bagaimana menulis $\frac{1}{x^{#n#}}$ tanpa pecahan?", why="Membagi dengan $x^{#n#}$ sama dengan mengalikan dengan $x^{-#n#}$.")],
   a="2..7", n="2..5")
mc(r"$#a#x^{-#n#}$ sama dengan", r"$\dfrac{#a#}{x^{#n#}}$",
   [(r"$\dfrac{1}{#a#x^{#n#}}$", "b_coef_pow", "$x$ memang turun ke penyebut. Pangkat $-#n#$ hanya menempel pada $x$. Bagaimana dengan $#a#$?"),
    ("$-#a#x^{#n#}$", "b_exp_neg", "Pangkat negatif tidak membuat hasilnya negatif. Coba $x=1$."),
    (r"$\dfrac{x^{#n#}}{#a#}$", "", "Posisinya tertukar: yang turun adalah $x^{#n#}$, sedangkan $#a#$ tetap di atas.")],
   steps=[S("Lihat milik siapa pangkatnya", "#a#x^{-#n#}=#a#\\cdot(x^{-#n#})", skill="b_coef_pow", ask="Apa yang langsung ditempeli pangkat negatifnya?", why="Tanpa kurung, angka $#a#$ tidak ikut dipangkatkan."),
          S("Tulis sebagai pecahan", r"#a#\cdot\frac{1}{x^{#n#}}=\frac{#a#}{x^{#n#}}", skill="b_exp_neg", ask="Bagaimana menulis $x^{-#n#}$ sebagai pecahan?", why="$#a#$ mengalikan pembilangnya, yaitu $1$.")],
   a="2..7", n="2..5")
mc(r"$\dfrac{1}{#a#x^{#n#}}$ sama dengan", r"$\dfrac{1}{#a#}x^{-#n#}$",
   [("$#a#x^{-#n#}$", "b_coef_pow", r"Coba $x=1$. Bentuk awal bernilai $\frac{1}{#a#}$, pilihan ini $#a#$."),
    ("$-#a#x^{#n#}$", "b_exp_neg", r"Coba $x=1$. Bentuk awal bernilai $\frac{1}{#a#}$, yang positif."),
    ("$(#a#x)^{-#n#}$", "b_exp_dist", "Dengan kurung ini, $#a#$ ikut dipangkatkan $#n#$. Di soal, apakah $#a#$ punya pangkat?")],
   steps=[S("Pisahkan koefisiennya", r"\frac{1}{#a#x^{#n#}}=\frac{1}{#a#}\cdot\frac{1}{x^{#n#}}", skill="a_fr_mul", ask="Bagaimana memecahnya menjadi dua pecahan yang dikalikan?", why="$#a#$ dan $x^{#n#}$ keduanya faktor di penyebut."),
          S("Naikkan pangkatnya", r"\frac{1}{#a#}x^{-#n#}", skill="b_exp_neg", ask="Faktor mana yang punya pangkat untuk dinaikkan?", why="$#a#$ tetap di penyebut karena pangkat $#n#$ bukan miliknya.")],
   a="2..7", n="2..5")

node("b_exp_fr", "Pangkat pecahan dan bentuk akar", "Fractional exponents and radicals", "b_exp_pow a_cbrt a_fr_mean", 3.3)
lesson(r"Kuadratkan $x^{1/2}$ dan kamu dapat $x^1$. Jadi $x^{1/2}$ adalah bilangan yang kuadratnya $x$, yaitu $\sqrt x$. Penyebut pangkat menjadi jenis akar, pembilangnya tetap pangkat.",
       r"x^{m/n}=\sqrt[n]{x^m}\quad(x>0)",
       trap="Akar biasa adalah akar pangkat dua, jadi penyebutnya $2$ meski tidak tertulis.")
mc(r"$\sqrt[#n#]{x^{#m#}}$ sama dengan", "$x^{#m#/#n#}$",
   [("$x^{#n#/#m#}$", "", "Pecahannya terbalik. Kalau akar pangkat $#n#$ dipangkatkan $#n#$, hasilnya harus $x^{#m#}$."),
    ("$x^{#m+n#}$", "b_exp_prod", "Pangkatnya kamu jumlahkan. Akar pangkat $#n#$ sama dengan pangkat berapa?"),
    ("$x^{#m*n#}$", "", "Itu hasil memangkatkan dengan $#n#$. Akar adalah kebalikannya.")],
   steps=[S("Tulis akarnya sebagai pangkat", r"\sqrt[#n#]{x^{#m#}}=(x^{#m#})^{1/#n#}", ask="Pangkat berapa yang membatalkan pangkat $#n#$?", why=r"$(\ldots)^{1/#n#}$ yang dipangkatkan $#n#$ kembali ke isinya, sama seperti akar pangkat $#n#$."),
          S("Kalikan pangkatnya", r"x^{#m#\cdot\frac{1}{#n#}}=x^{#m#/#n#}", skill="b_exp_pow", ask="Bagaimana menggabungkan pangkat dari pangkat?", why="Aturan pangkat dari pangkat tetap berlaku untuk pecahan.")],
   m="2..8", n=[3, 4, 5], where="gcd(m,n)==1")
mc(r"$#s:r[0]#$ sama dengan", "$#v#^{1/#r[1]#}$",
   [("$#v#^{#r[1]#}$", "", "Itu kebalikannya. Kalau hasil akar dipangkatkan $#r[1]#$, kamu harus kembali ke $#v#$."),
    ("$#v#^{-#r[1]#}$", "b_exp_neg", "Pangkat negatif berarti dibagi. Akar tidak membagi $1$ dengan apa pun."),
    (r"$\dfrac{#v#}{#r[1]#}$", "a_sqrt", r"Akar bukan pembagian dengan $#r[1]#$. Bilangan apa yang dipangkatkan $#r[1]#$ menjadi $#v#$?")],
   msg=r"$(#v#^{1/#r[1]#})^{#r[1]#}=#v#^{1}=#v#$, dan itulah arti $#s:r[0]#$.",
   r=[("\\sqrt{x}", 2, "x"), ("\\sqrt[3]{x}", 3, "x"), ("\\sqrt[4]{x}", 4, "x"), ("\\sqrt{t}", 2, "t"), ("\\sqrt[3]{t}", 3, "t"), ("\\sqrt{u}", 2, "u"), ("\\sqrt[3]{u}", 3, "u"), ("\\sqrt[5]{u}", 5, "u")], v=[SYM["x"], SYM["t"], SYM["u"]], where="str(v)==r[2]")

node("b_exp_fr_eval", "Menghitung pangkat pecahan", "Evaluating fractional powers", "b_exp_fr b_exp_neg", 3.5)
lesson("Kerjakan akarnya dulu supaya bilangannya mengecil, baru pangkatnya. Kalau ada tanda minus, ambil kebalikannya di akhir.",
       r"8^{2/3}=(\sqrt[3]{8})^2=2^2=4,\qquad8^{-2/3}=\frac14",
       trap=r"$8^{2/3}$ tidak dihitung sebagai $8\times\frac23$.")
q(r"Hitung $#b**n#^{#m#/#n#}$", "b**m",
  {"Rational(b**n*m,n)": ("", r"Kamu mengalikan $#b**n#$ dengan $\frac{#m#}{#n#}$. Penyebut $#n#$ pada pangkat berarti akar."),
   "b**n*m": ("", r"Coba akarnya dulu. Bilangan apa yang dipangkatkan $#n#$ menjadi $#b**n#$?"),
   "b": ("", "Akarnya sudah benar. Pembilang pangkatnya, $#m#$, belum dipakai.")},
  steps=[S("Tarik akarnya", l="#b**n#^{1/#n#} =", a="b", skill="b_exp_fr", ask="Bilangan apa yang dipangkatkan $#n#$ menjadi $#b**n#$?", why="Penyebut pangkat menentukan jenis akarnya."),
         S("Pangkatkan", l="#b**n#^{#m#/#n#} =", a="b**m", skill="a_pow", ask="Berapa hasil tadi dipangkatkan $#m#$?", why="Urutan boleh dibalik, tetapi memangkatkan $#b**n#$ dulu memberi bilangan besar.")],
  b="2..5", m="2..5", n=[2, 3, 4], where="gcd(m,n)==1 and b**m<=125 and b**n<=125")
q(r"Hitung $#b**k#^{-1/#k#}$", "Rational(1,b)",
  {"-b": ("b_exp_neg", "Akarnya sudah benar. Tanda minus pada pangkat berarti kebalikan, bukan lawan."),
   "-Rational(b**k,k)": ("b_exp_fr", r"Kamu mengalikan dengan $-\frac{1}{#k#}$. Pangkat $\frac{1}{#k#}$ berarti akar, dan tanda minusnya berarti kebalikan."),
   "b": ("b_exp_neg", "Akarnya sudah benar. Tanda minus pada pangkat belum dipakai.")},
  steps=[S("Tarik akarnya", l="#b**k#^{1/#k#} =", a="b", skill="b_exp_fr", ask="Berapa nilainya kalau tanda minusnya diabaikan dulu?", why="$#b#^{#k#}=#b**k#$."),
         S("Ambil kebalikannya", l="#b**k#^{-1/#k#} =", a="Rational(1,b)", skill="b_exp_neg", ask="Apa pengaruh tanda minus pada pangkat?", why="Pangkat negatif berarti $1$ dibagi pangkat positifnya.")],
  b="2..12", k=[2, 3], where="b**k<=144")

node("b_exp_fr_ops", "Sifat pangkat dengan pangkat pecahan", "Exponent laws with fractions", "b_exp_fr b_exp_quot a_fr_addint a_fr_neg", 3.6)
lesson("Aturan pangkat tidak berubah untuk pecahan: kali berarti tambah, bagi berarti kurang. Yang perlu hati-hati hanya hitungan pecahannya, jadi tulis bilangan bulatnya dengan penyebut yang sama.",
       r"x^{1/2}\cdot x^2=x^{\frac12+\frac42}=x^{5/2}",
       trap=r"$\frac12-1=-\frac12$. Yang dikurangkan $\frac22$, bukan pembilangnya saja dikurangi $1$.")
q(r"Tulis sebagai satu pangkat: $x^{#r[0]#/#r[1]#} \cdot #x**n#$. Isi pangkatnya: $x^{\ldots}$", "Rational(r[0],r[1])+n",
  {"Piecewise((Rational(r[0],r[1])*n, Ne(r[0]*n,r[0]+n)),(nan,True))": ("b_exp_prod", "Pangkatnya kamu kalikan. Untuk perkalian dengan bilangan pokok sama, apa yang dilakukan pada pangkat?"),
   "Piecewise((Rational(r[0]+n,r[1]), Eq(r[0]*n,r[0]+n)),(nan,True))": ("a_fr_addint", r"Kedua pangkatnya dijumlahkan: $\frac{#r[0]#}{#r[1]#}+#n#$. Berapa $#n#$ kalau ditulis per $#r[1]#$?"),
   "Piecewise((Rational(r[0]+n,r[1]), Ne(r[0]*n,r[0]+n)),(nan,True))": ("a_fr_addint", "Kamu menambahkan $#n#$ ke pembilang. Berapa $#n#$ kalau ditulis per $#r[1]#$?")},
  steps=[S("Jumlahkan pangkatnya", r"\frac{#r[0]#}{#r[1]#}+#n#", skill="b_exp_prod", ask="Apa yang terjadi pada pangkat saat $x$ dikalikan?", why="Pangkat menghitung faktor, termasuk yang pecahan."),
         S("Samakan penyebut", r"\frac{#r[0]#}{#r[1]#}+\frac{#n*r[1]#}{#r[1]#}=#Rational(r[0],r[1])+n#", a="Rational(r[0],r[1])+n", skill="a_fr_addint", ask="Bagaimana menulis $#n#$ dengan penyebut $#r[1]#$?", why=r"$#n#$ satuan berisi $#n*r[1]#$ potong berukuran $\frac{1}{#r[1]#}$.")],
  r=[(1, 2), (3, 2), (1, 3), (2, 3), (4, 3), (1, 4), (3, 4), (2, 5)], n="1..3")
q(r"Tulis sebagai satu pangkat: $\dfrac{x^{#n#}}{\sqrt{x}}$. Isi pangkatnya: $x^{\ldots}$", "n-Rational(1,2)",
  {"2*n": ("b_exp_quot", r"Pangkatnya kamu bagi dengan $\frac12$. Pembagian $x$ mengurangkan pangkat."),
   "n+Rational(1,2)": ("b_exp_quot", r"$\sqrt x=x^{1/2}$ sudah benar. Akarnya ada di penyebut. Pangkatnya ditambah atau dikurang?")},
  steps=[S("Tulis akarnya sebagai pangkat", r"\frac{x^{#n#}}{x^{1/2}}", skill="b_exp_fr", ask=r"Pangkat berapa yang sama dengan $\sqrt x$?", why="Setelah semuanya berupa pangkat, aturan pembagian bisa dipakai."),
         S("Kurangkan pangkatnya", r"#n#-\frac12=\frac{#2*n#}{2}-\frac12=#n-Rational(1,2)#", a="n-Rational(1,2)", skill="b_exp_quot", ask="Berapa selisih kedua pangkatnya?", why="Faktor di penyebut menghapus faktor di pembilang.")],
  n="2..9")
q(r"Berapa $\dfrac{#a#}{#b#} - 1$? (Dipakai saat menurunkan $x^{#a#/#b#}$.)", "Rational(a,b)-1",
  {"Rational(a-1,b)": ("a_fr_addint", r"Kamu mengurangi pembilangnya saja dengan $1$. Itu sama dengan mengurangi $\frac{1}{#b#}$. Berapa $1$ kalau ditulis per $#b#$?"),
   "Piecewise((1-Rational(a,b), Ne(2*a,b+1)),(nan,True))": ("a_neg_sub", r"Besarnya sudah benar, urutannya terbalik. Kamu mulai dari $\frac{#a#}{#b#}$.")},
  steps=[S("Samakan penyebut", r"\frac{#a#}{#b#}-\frac{#b#}{#b#}", skill="a_fr_addint", ask="Bagaimana menulis $1$ dengan penyebut $#b#$?", why="Satu utuh terdiri dari $#b#$ potong."),
         S("Kurangkan", r"\frac{#a#-#b#}{#b#}=#Rational(a-b,b)#", a="Rational(a-b,b)", skill="a_fr_neg", ask="Berapa selisih pembilangnya?", why="Ukuran potongannya sudah sama, jadi cukup menghitung banyaknya.")],
  a="1..5", b="2..7", where="gcd(a,b)==1 and a!=b")

node("b_exp_radx", "Akar di penyebut sebagai pangkat", "Radicals in denominators as powers", "b_exp_negx b_exp_fr", 3.6)
lesson("Kerjakan dua langkah berurutan. Akar menjadi pangkat pecahan, lalu naik dari penyebut membuat pangkatnya negatif.",
       r"\frac{1}{\sqrt x}=\frac{1}{x^{1/2}}=x^{-1/2}", ex=2,
       trap="Yang berganti tanda adalah pangkatnya. Pecahannya tidak dibalik.")
mc(r"$\dfrac{1}{#s:r[0]#}$ sama dengan", "$#v#^{-1/#r[1]#}$",
   [("$#v#^{1/#r[1]#}$", "b_exp_neg", "Itu akarnya sendiri. Akarnya ada di penyebut, jadi apa tanda pangkatnya?"),
    ("$#v#^{-#r[1]#}$", "b_exp_fr", "Tanda minusnya sudah benar. Akar pangkat $#r[1]#$ sama dengan pangkat berapa?"),
    ("$-#v#^{1/#r[1]#}$", "b_exp_neg", "Pangkatnya sudah pecahan. Tanda minus seharusnya di pangkat. Coba $#v#=1$. Bentuk awal bernilai $1$.")],
   steps=[S("Ubah akarnya", r"\frac{1}{#s:r[0]#}=\frac{1}{#v#^{1/#r[1]#}}", skill="b_exp_fr", ask="Pangkat berapa yang sama dengan akar itu?", why="Jenis akarnya menjadi penyebut pangkat."),
          S("Naikkan ke pembilang", "#v#^{-1/#r[1]#}", skill="b_exp_negx", ask="Apa yang berubah saat pangkat naik dari penyebut?", why="Hanya tandanya yang berganti.")],
   r=[("\\sqrt{x}", 2, "x"), ("\\sqrt[3]{x}", 3, "x"), ("\\sqrt[4]{x}", 4, "x"), ("\\sqrt{t}", 2, "t"), ("\\sqrt[3]{t}", 3, "t"), ("\\sqrt{u}", 2, "u"), ("\\sqrt[3]{u}", 3, "u"), ("\\sqrt[5]{u}", 5, "u")], v=[SYM["x"], SYM["t"], SYM["u"]], where="str(v)==r[2]")
mc(r"$\dfrac{#a#}{\sqrt[#n#]{x^#m#}}$ sama dengan", "$#a#x^{-#m#/#n#}$",
   [("$#a#x^{-#n#/#m#}$", "b_exp_fr", "Tanda dan koefisiennya sudah benar. Pecahannya terbalik: jenis akar menjadi penyebut."),
    ("$#a#x^{#m#/#n#}$", "b_exp_neg", "Pecahannya sudah benar. Akarnya ada di penyebut, jadi pangkatnya harus berganti tanda saat naik."),
    (r"$\dfrac{1}{#a#}x^{-#m#/#n#}$", "b_exp_negx", "Pangkatnya sudah benar. Angka $#a#$ sudah di pembilang. Apakah ia ikut pindah?")],
   steps=[S("Ubah akarnya", r"\frac{#a#}{x^{#m#/#n#}}", skill="b_exp_fr", ask="Bagaimana menulis akar itu sebagai pangkat pecahan?", why="$#m#$ tetap menjadi pembilang pangkat, dan jenis akar $#n#$ menjadi penyebutnya."),
          S("Naikkan ke pembilang", "#a#x^{-#m#/#n#}", skill="b_exp_negx", ask="Faktor mana yang pindah, dan apa yang berubah?", why="Bentuk seperti ini siap diturunkan dengan aturan pangkat.")],
   a="2..12", m="2..4", n="3..5", where="m<n and gcd(m,n)==1")

# ---------- bentuk akar ----------
node("b_rad_simp", "Menyederhanakan akar bilangan", "Simplifying radicals", "a_sqrt a_factors", 2.8)
lesson("Akar boleh dipecah pada perkalian. Cari faktor kuadrat sempurna yang terbesar, lalu keluarkan akarnya.",
       r"\sqrt{12}=\sqrt{4\cdot3}=\sqrt4\cdot\sqrt3=2\sqrt3",
       trap="Yang keluar adalah akar dari faktor itu: dari $4$ yang keluar $2$.")
q(r"Sederhanakan $\sqrt{#a*a*b#}$ ke bentuk $m\sqrt{n}$.", "a*sqrt(b)",
  {"a**2*sqrt(b)": ("", r"Faktornya sudah tepat. Yang keluar dari akar adalah $\sqrt{#a*a#}$. Berapa itu?"),
   "b*sqrt(a)": ("", r"Coba kuadratkan jawabanmu: $#b#^2\cdot#a#=#b*b*a#$. Seharusnya $#a*a*b#$.")},
  form="surd",
  steps=[S("Cari faktor kuadrat", r"#a*a*b#=#a*a#\cdot#b#", skill="a_factors", ask="Kuadrat sempurna terbesar mana yang membagi $#a*a*b#$?", why="Coba $4$, $9$, $16$, $25$, dan seterusnya. $#b#$ tidak punya faktor kuadrat lagi."),
         S("Pecah akarnya", r"\sqrt{#a*a#}\cdot\sqrt{#b#}", ask="Bagaimana akar dari sebuah perkalian ditulis?", why=r"Kuadrat dari $\sqrt a\cdot\sqrt b$ adalah $ab$."),
         S("Hitung akarnya", l=r"\sqrt{#a*a*b#} =", a="a*sqrt(b)", skill="a_sqrt", ask=r"Berapa $\sqrt{#a*a#}$?", why="Angka ditulis di depan akar, dan di antaranya ada tanda kali yang tersirat.")],
  a="2..10", b=[2, 3, 5, 6, 7], where="a*a*b<=300")

node("b_rad_mul", "Mengalikan dan membagi akar", "Multiplying and dividing radicals", "b_rad_simp a_fr_mul", 3.0)
lesson("Akar dikali akar bisa digabung di bawah satu akar, begitu juga pembagian. Akar yang dikali dirinya sendiri kembali ke bilangannya.",
       r"\sqrt a\cdot\sqrt b=\sqrt{ab},\qquad\sqrt a\cdot\sqrt a=a",
       trap=r"$\sqrt3\cdot\sqrt3=3$. Hasilnya bukan $9$ dan bukan $\sqrt3$.")
q(r"Hitung $#a#\sqrt{#b#} \cdot \sqrt{#b#}$", "a*b",
  {"a*b**2": ("a_sqrt", r"$\sqrt{#b#}\cdot\sqrt{#b#}=\sqrt{#b*b#}$. Akarnya belum kamu hitung."),
   "a*sqrt(b)": ("", r"Kedua akar masih kamu tulis sebagai satu $\sqrt{#b#}$. Berapa $\sqrt{#b#}$ dikali dirinya sendiri?")},
  steps=[S("Kalikan akarnya", l=r"\sqrt{#b#}\cdot\sqrt{#b#} =", a="b", skill="a_sqrt", ask=r"Berapa $\sqrt{#b#}$ kalau dikuadratkan?", why=r"$\sqrt{#b#}$ adalah bilangan yang kuadratnya $#b#$."),
         S("Kalikan angkanya", l=r"#a#\sqrt{#b#}\cdot\sqrt{#b#} =", a="a*b", skill="a_mulfact", ask="Berapa setelah dikali $#a#$?", why="Angka di depan akar hanya sebuah pengali.")],
  a="2..6", b=[2, 3, 5, 7])
q(r"Hitung $\dfrac{\sqrt{#a*a*b#}}{\sqrt{#b#}}$", "a",
  {"a**2": ("a_sqrt", r"Pembagiannya sudah benar: $#a*a*b#\div#b#=#a*a#$. Hasilnya masih di bawah akar."),
   "a*sqrt(b)": ("b_rad_simp", r"Itu pembilangnya. Masih perlu dibagi $\sqrt{#b#}$.")},
  steps=[S("Gabungkan akarnya", r"\sqrt{\frac{#a*a*b#}{#b#}}=\sqrt{#a*a#}", ask="Bagaimana menulis pembagian ini di bawah satu akar?", why="Akar juga boleh dipecah atau digabung pada pembagian."),
         S("Hitung akarnya", l=r"\sqrt{#a*a#} =", a="a", skill="a_sqrt", ask="Berapa akarnya?", why=r"Cek: $#a#\sqrt{#b#}=\sqrt{#a*a*b#}$.")],
  a="2..7", b=[2, 3, 5])

node("b_rad_add", "Menjumlah akar sejenis", "Adding radicals", "b_rad_simp b_like", 3.0)
lesson(r"Akar dengan isi yang sama digabung seperti suku sejenis: tiga $\sqrt2$ ditambah dua $\sqrt2$ adalah lima $\sqrt2$. Sederhanakan dulu setiap akar supaya isinya bisa dibandingkan.",
       r"\sqrt8+3\sqrt2=2\sqrt2+3\sqrt2=5\sqrt2",
       trap=r"Isi akar tidak dijumlahkan: $\sqrt2+\sqrt2$ bukan $\sqrt4$.")
q(r"Sederhanakan $\sqrt{#a*a*c#} + #b#\sqrt{#c#}$", "(a+b)*sqrt(c)",
  {"b*sqrt(a*a*c+c)": ("", r"Isi akarnya kamu jumlahkan. Coba $\sqrt9+\sqrt{16}$ dan $\sqrt{25}$. Apakah sama?"),
   "(a*a+b)*sqrt(c)": ("b_rad_simp", r"Penjumlahannya sudah benar. Yang keluar dari $\sqrt{#a*a*c#}$ adalah $\sqrt{#a*a#}$, bukan $#a*a#$."),
   "(1+b)*sqrt(c)": ("b_rad_simp", r"Kamu menghitung $\sqrt{#a*a*c#}$ sebagai satu $\sqrt{#c#}$. Sederhanakan dulu akar itu.")},
  form="surd",
  steps=[S("Sederhanakan akar pertama", l=r"\sqrt{#a*a*c#} =", a="a*sqrt(c)", skill="b_rad_simp", ask="Kuadrat sempurna mana yang bisa dikeluarkan?", why=r"$#a*a*c#=#a*a#\cdot#c#$. Sekarang isi kedua akar sama."),
         S("Jumlahkan banyaknya", r"#a#\sqrt{#c#}+#b#\sqrt{#c#}=#a+b#\sqrt{#c#}", a="(a+b)*sqrt(c)", skill="b_like", ask=r"Ada berapa $\sqrt{#c#}$ semuanya?", why=r"$\sqrt{#c#}$ berperan seperti $x$ pada suku sejenis.")],
  a="2..5", b="2..5", c=[2, 3, 5])

node("b_rad_sum", "Akar tidak bisa dibagi ke penjumlahan", "Roots do not split over sums", "a_sqrt a_order", 2.7)
lesson(r"Tanda akar bekerja seperti kurung, jadi jumlahkan dulu isinya. Bayangkan segitiga siku-siku: sisi miring $\sqrt{a^2+b^2}$ selalu lebih pendek daripada $a+b$.",
       r"\sqrt{9+16}=\sqrt{25}=5,\qquad\sqrt9+\sqrt{16}=7",
       trap="Akar boleh dipecah pada perkalian, tidak pada penjumlahan.")
q(r"Hitung $\sqrt{#a**2# + #b**2#}$", "sqrt(a**2+b**2)",
  {"a+b": ("", "Kamu mengakarkan setiap suku. Jumlahkan dulu yang ada di bawah akar."),
   "a**2+b**2": ("a_sqrt", "Jumlahnya sudah benar. Akarnya belum dihitung.")},
  steps=[S("Jumlahkan isinya", l="#a*a#+#b*b# =", a="a*a+b*b", skill="a_order", ask="Apa yang harus selesai sebelum akarnya dihitung?", why="Garis di atas akar mengelompokkan isinya, sama seperti kurung."),
         S("Hitung akarnya", r"\sqrt{#a*a+b*b#}=#sqrt(a*a+b*b)#", a="sqrt(a**2+b**2)", skill="a_sqrt", ask="Bilangan positif apa yang kuadratnya sebesar itu?", why="Hasilnya lebih kecil dari $#a#+#b#=#a+b#$.")],
  a=[3, 4, 5, 6, 7, 8, 9, 12, 15, 16, 24], b=[3, 4, 5, 6, 7, 8, 9, 12, 15, 16, 24], where="(a*a+b*b)**0.5%1==0")
mc(r"Bentuk paling sederhana dari $\sqrt{x^2 + #a*a#}$ adalah", r"$\sqrt{x^2 + #a*a#}$ (sudah sederhana)",
   [("$x + #a#$", "", r"Coba kuadratkan $x+#a#$. Selain $x^2$ dan $#a*a#$, suku apa yang muncul?"),
    ("$x + #a*a#$", "", "Coba $x=0$. Bentuk awal bernilai $#a#$, pilihan ini $#a*a#$."),
    ("$|x| + #a#$", "", r"Coba $x=#a#$. Bentuk awal bernilai $\sqrt{#2*a*a#}$, pilihan ini $#2*a#$. Apakah kuadratnya sama?")],
   msg=r"Kuadrat dari $x+#a#$ adalah $x^2+#2*a#x+#a*a#$. Suku tengahnya membuat keduanya berbeda.",
   a="2..12")

node("b_rad_var", "Akar dari kuadrat variabel: √(x²) = |x|", "The root of a square is |x|", "a_abs b_exp_fr", 3.4)
lesson(r"Tanda akar selalu memberi hasil yang tidak negatif. Saat $x=-3$, $\sqrt{x^2}=\sqrt9=3$, bukan $-3$. Hasilnya jarak $x$ dari nol, yaitu $|x|$.",
       r"\sqrt{x^2}=|x|", viz=dict(fns=["abs(x)", dict(e="x", dash=1, c=2)], x=(-4, 4), y=(-4, 4)),
       trap=r"$\sqrt{x^2}=x$ hanya benar kalau $x\ge0$.")
mc(r"Untuk semua bilangan real $x$, $\sqrt{#s:r[0]#^2}$ sama dengan", "$|#s:r[1]#|$",
   [("$#s:r[1]#$", "", "Pilih $x$ yang membuat $#s:r[1]#$ negatif, misalnya $x=-20$. Bisakah akar menghasilkan bilangan negatif?"),
    (r"$\pm #s:r[0]#$", "a_sqrt", "Tanda akar menyatakan satu bilangan, yaitu yang tidak negatif. Dua jawaban muncul saat menyelesaikan persamaan."),
    ("$#s:r[2]#$", "", "Coba $x=20$. Apa tanda pilihan ini?")],
   msg=r"Kuadrat menghapus tanda, dan akar mengembalikan besarnya saja. Besar tanpa tanda adalah nilai mutlak.",
   r=[("x", "x", "-x")] + [(f"(x - {a})", f"x - {a}", f"{a} - x") for a in range(1, 11)] + [(f"(x + {a})", f"x + {a}", f"-x - {a}") for a in range(1, 5)])
q(r"Hitung $\sqrt{(#a# - #b#)^2}$", "b-a",
  {"a-b": ("", "Kamu menghapus akar dan kuadrat begitu saja. Hitung dari dalam: berapa $(#a-b#)^2$?"),
   "(a-b)**2": ("a_sqrt", "Kuadratnya sudah benar. Akarnya belum dihitung.")},
  steps=[S("Hitung isi kurung", l="#a#-#b# =", a="a-b", skill="a_neg_sub", ask="Berapa selisih di dalam kurung?", why="Isinya negatif, dan di sinilah tandanya penting."),
         S("Kuadratkan", l="(#a-b#)^2 =", a="(a-b)**2", skill="a_pow_neg", ask="Berapa kuadratnya?", why="Tanda negatifnya hilang."),
         S("Tarik akarnya", l=r"\sqrt{#(a-b)**2#} =", a="b-a", skill="a_sqrt", ask="Berapa akar yang tidak negatif?", why=r"Hasilnya $|#a-b#|=#b-a#$.")],
  a="2..5", b="8..13")

node("b_rat_den", "Merasionalkan penyebut", "Rationalising the denominator", "b_rad_mul a_fr_equiv", 3.2)
lesson(r"Kalikan pembilang dan penyebut dengan akar yang sama. Nilainya tetap karena itu sama dengan dikali $1$, dan akar di penyebut hilang karena $\sqrt b\cdot\sqrt b=b$.",
       r"\frac{3}{\sqrt2}=\frac{3}{\sqrt2}\cdot\frac{\sqrt2}{\sqrt2}=\frac{3\sqrt2}{2}",
       trap="Mengalikan penyebutnya saja mengubah nilai pecahan.")
q(r"Rasionalkan penyebut $\dfrac{#a#}{\sqrt{#b#}}$", "a*sqrt(b)/b",
  {"a*sqrt(b)": ("", r"Pembilangnya sudah benar. Penyebutnya sekarang $\sqrt{#b#}\cdot\sqrt{#b#}$. Berapa itu?"),
   "Rational(a,b)": ("", r"Penyebutnya sudah benar. Pembilang juga harus dikali $\sqrt{#b#}$ supaya nilainya tetap.")},
  form="ratden",
  steps=[S("Kalikan dengan satu", r"\frac{#a#}{\sqrt{#b#}}\cdot\frac{\sqrt{#b#}}{\sqrt{#b#}}", skill="a_fr_equiv", ask="Akar apa yang harus dikalikan supaya penyebutnya menjadi bilangan bulat?", why=r"$\frac{\sqrt{#b#}}{\sqrt{#b#}}=1$, jadi nilai pecahannya tidak berubah."),
         S("Hitung penyebutnya", l=r"\sqrt{#b#}\cdot\sqrt{#b#} =", a="b", skill="b_rad_mul", ask="Berapa penyebutnya sekarang?", why="Akar yang dikuadratkan kembali ke isinya."),
         S("Tulis hasilnya", l=r"\frac{#a#}{\sqrt{#b#}} =", a="a*sqrt(b)/b", ask="Berapa pembilangnya sekarang?", why=r"$#a#$ dan $#b#$ tidak punya faktor bersama, jadi ini sudah paling sederhana.")],
  a="1..9", b=[2, 3, 5, 6, 7], where="gcd(a,b)==1")

node("b_conj", "Mengalikan dengan bentuk sekawan", "Using conjugates", "b_rat_den b_diffsq b_dist_sub", 3.8)
lesson(r"Bentuk sekawan dari $\sqrt a-b$ adalah $\sqrt a+b$. Saat keduanya dikalikan, suku tengahnya saling menghapus dan akarnya hilang. Karena itu ia dipakai untuk membersihkan akar dari penyebut, dan nanti dari limit.",
       r"(\sqrt a-b)(\sqrt a+b)=a-b^2", ex=2,
       trap=r"Mengalikan dengan $\sqrt a-b$ sendiri masih menyisakan suku $-2b\sqrt a$.")
q(r"Jabarkan $(\sqrt{x + #a#} - #b#)(\sqrt{x + #a#} + #b#)$", "x+a-b**2",
  {"x+a+b**2": ("", "Suku akarnya sudah habis. Apa tanda $-#b#$ kali $#b#$?"),
   "x+a-b": ("", "Suku pertama sudah benar. Suku terakhirnya $-#b#$ kali $#b#$. Berapa itu?")},
  steps=[S("Pakai selisih kuadrat", r"(\sqrt{x+#a#})^2-#b#^2", skill="b_diffsq", ask="Pola perkalian apa yang cocok dengan jumlah kali selisih?", why=r"Suku $+#b#\sqrt{x+#a#}$ dan $-#b#\sqrt{x+#a#}$ saling menghapus."),
         S("Hitung kuadrat akarnya", l=r"(\sqrt{x+#a#})^2 =", a="x+a", skill="b_rad_mul", ask="Berapa akar yang dikuadratkan?", why="Kuadrat membatalkan akar, dan seluruh isinya keluar."),
         S("Gabungkan", "x+#a#-#b*b#=#x+a-b*b#", a="x+a-b**2", skill="b_like", ask="Berapa sisa konstantanya?", why="$#a#$ dan $-#b*b#$ sejenis.")],
  a="3..9", b="2..5", where="a!=b*b")
q(r"Rasionalkan penyebut $\dfrac{1}{\sqrt{#a#} - #b#}$", "(sqrt(a)+b)/(a-b**2)",
  {"(sqrt(a)-b)/(a-b**2)": ("", "Penyebutnya sudah benar. Pembilang dikali dengan bentuk sekawannya. Apa tandanya?"),
   "(sqrt(a)+b)/(a+b**2)": ("b_diffsq", r"Pembilangnya sudah benar. Di penyebut, $-#b#$ dikali $+#b#$. Apa tandanya?")},
  form="ratden",
  steps=[S("Pilih bentuk sekawan", r"\frac{1}{\sqrt{#a#}-#b#}\cdot\frac{\sqrt{#a#}+#b#}{\sqrt{#a#}+#b#}", skill="b_rat_den", ask="Apa yang harus dikalikan supaya akarnya hilang dari penyebut?", why="Pembilang dan penyebut dikali hal yang sama, jadi nilainya tetap."),
         S("Hitung penyebutnya", l=r"(\sqrt{#a#}-#b#)(\sqrt{#a#}+#b#) =", a="a-b*b", skill="b_diffsq", ask="Berapa penyebutnya sekarang?", why="$#a#-#b#^2$, tanpa suku akar."),
         S("Tulis hasilnya", l=r"\frac{1}{\sqrt{#a#}-#b#} =", a="(sqrt(a)+b)/(a-b**2)", ask="Apa pembilangnya?", why="$1$ dikali bentuk sekawan adalah bentuk sekawan itu sendiri.")],
  a=[2, 3, 5, 6, 7, 10, 11, 13, 14, 15], b=[1, 2, 3], where="a>b*b")

# ---------- polinom ----------
node("b_poly", "Derajat dan suku utama polinom", "Degree and leading term", "b_terms", 2.7)
lesson("Derajat adalah pangkat tertinggi dari $x$. Suku yang memuat pangkat itu disebut suku utama. Untuk $x$ yang sangat besar, suku inilah yang menentukan nilai polinomnya.",
       r"5x^2-3x^4+1:\quad\text{derajat }4,\quad\text{suku utama }-3x^4",
       trap="Suku utama belum tentu ditulis paling depan.")
q(r"Berapa derajat polinom $#a#x^2 - #b#x^{#n#} + x$?", "n",
  {"2": ("", "Itu pangkat suku yang ditulis pertama. Adakah pangkat yang lebih tinggi?"),
   "n+3": ("", "Semua pangkatnya kamu jumlahkan. Yang dicari satu pangkat yang paling tinggi.")},
  steps=[S("Baca semua pangkat", r"2,\quad #n#,\quad 1", skill="b_terms", ask="Berapa pangkat $x$ di setiap suku?", why="$x$ tanpa pangkat berarti $x^1$."),
         S("Ambil yang tertinggi", a="n", ask="Mana yang paling besar?", why="Urutan penulisan suku tidak berpengaruh.")],
  a="6..9", b="2..5", n="4..7")
q(r"Berapa koefisien suku utama dari $#a#x^2 - #b#x^{#n#} + x$?", "-b",
  {"a": ("", "Itu koefisien suku yang ditulis pertama. Suku mana yang pangkatnya tertinggi?"),
   "b": ("b_terms", "Sukunya sudah benar. Tanda di depannya ikut menjadi bagian koefisien."),
   "Piecewise((n, And(Ne(n,a),Ne(n,b))),(nan,True))": ("", "Itu derajatnya. Yang ditanya bilangan yang mengalikan $x^{#n#}$.")},
  steps=[S("Cari suku utama", "-#b#x^{#n#}", ask="Suku mana yang pangkatnya paling tinggi?", why="$x^{#n#}$ tumbuh lebih cepat daripada $x^2$ dan $x$."),
         S("Baca koefisiennya", a="-b", skill="b_terms", ask="Bilangan apa yang mengalikannya, termasuk tandanya?", why="Mengurangi $#b#x^{#n#}$ sama dengan menambah $-#b#x^{#n#}$.")],
  a="6..9", b="2..5", n="4..7")

node("b_poly_add", "Menjumlah dan mengurangkan polinom", "Adding and subtracting polynomials", "b_dist_sub b_unlike", 3.0)
lesson("Buka kurungnya, lalu gabungkan suku dengan pangkat yang sama. Pada pengurangan, setiap suku di kurung kedua berganti tanda.",
       r"(3x^2-x)-(x^2-4x)=3x^2-x-x^2+4x=2x^2+3x",
       trap="Suku kedua dan ketiga di kurung yang dikurangkan juga berganti tanda.")
q(r"Sederhanakan $(#a#x^2 - #b#x + #c#) - (#d#x^2 - #e#x - #f#)$", "(a-d)*x**2+(e-b)*x+c+f",
  {"(a-d)*x**2-(e+b)*x+c-f": ("b_dist_neg", "Suku $x^2$ sudah benar. Tanda minus di depan kurung juga mengenai $-#e#x$ dan $-#f#$."),
   "(a-d)*x**2+(e-b)*x+c-f": ("b_dist_neg", "Suku $x^2$ dan $x$ sudah benar. Suku terakhir di kurung kedua, $-#f#$, juga berganti tanda."),
   "(a+d)*x**2-(b+e)*x+c-f": ("", "Itu hasil menjumlahkan. Operasi di antara kedua kurung adalah pengurangan.")},
  work=work(vals={"-(#d#x^2-#e#x-#f#)": "-d*x**2+e*x+f"}),
  steps=[S("Buka kurung kedua", l="-(#d#x^2-#e#x-#f#) =", a="-d*x**2+e*x+f", skill="b_dist_neg", ask="Menjadi apa setiap suku setelah dikurangkan?", why="Ketiga suku sama-sama dikali $-1$."),
         S("Gabungkan suku x²", l="#a#x^2-#d#x^2 =", a="(a-d)*x**2", skill="b_like", ask="Berapa $x^2$ yang tersisa?", why="Hanya suku dengan pangkat yang sama boleh digabung."),
         S("Gabungkan suku x", l="-#b#x+#e#x =", a="(e-b)*x", skill="b_like", ask="Berapa jumlah kedua suku $x$?", why="Suku kedua sudah menjadi positif."),
         S("Tulis semuanya", r"#(a-d)*x**2+(e-b)*x+c+f#", a="(a-d)*x**2+(e-b)*x+c+f", ask="Berapa konstantanya, dan seperti apa hasil lengkapnya?", why="Konstantanya $#c#+#f#=#c+f#$.")],
  a="4..7", b="2..5", c="2..5", d="1..3", e="2..5", f="2..6", where="d>1 and b!=e")

node("b_foil", "Mengalikan dua binomial", "Multiplying binomials", "b_dist_neg b_exp_prod", 3.0)
lesson("Setiap suku di kurung pertama dikali setiap suku di kurung kedua, jadi ada empat hasil kali. Pada gambar, keempatnya adalah potongan dari satu persegi panjang.",
       r"(x+a)(x+b)=x^2+(a+b)x+ab", fig=area([("x", 3), ("3", 2)], [("x", 3), ("2", 1.4)], [["x²", "3x"], ["2x", "6"]]),
       trap="Dua hasil kali silang menjadi suku $x$. Kalau suku itu tidak ada di jawabanmu, periksa lagi.")
q(r"Jabarkan $(x + #a#)(x - #b#)$", "expand((x+a)*(x-b))",
  {"x**2-a*b": ("", "Kamu mengalikan suku pertama dengan pertama dan terakhir dengan terakhir. Masih ada dua hasil kali silang."),
   "x**2+(a+b)*x-a*b": ("a_neg_add", "Suku pertama dan terakhir sudah benar. Suku silangnya $#a#x$ dan $-#b#x$. Berapa jumlahnya?"),
   "x**2+(b-a)*x-a*b": ("a_neg_add", "Suku tengahmu terbalik tandanya. Hitung lagi $#a#x-#b#x$."),
   "x**2+(a-b)*x+a*b": ("a_neg_mul", "Suku tengah sudah benar. Apa tanda $#a#$ kali $-#b#$?")},
  form="expanded", work=work(vals={"(x+#a#)(x-#b#)": "expand((x+a)*(x-b))"}),
  steps=[S("Kalikan semua pasangan", "x^2-#b#x+#a#x-#a*b#", skill="b_dist_neg", ask="Apa keempat hasil kalinya?", why="$x$ dikali seluruh kurung kedua, lalu $#a#$ dikali seluruh kurung kedua."),
         S("Gabungkan suku silang", l="-#b#x+#a#x =", a="(a-b)*x", skill="b_like", ask="Suku mana yang sejenis?", why="Kedua suku silang sama-sama memuat $x$."),
         S("Tulis hasilnya", l="(x+#a#)(x-#b#) =", a="expand((x+a)*(x-b))", ask="Seperti apa hasil akhirnya?", why="Cek dengan $x=#b#$. Kedua bentuk bernilai nol.")],
  a="2..7", b="2..7", where="a!=b")
q(r"Jabarkan $(#p#x - #a#)(x - #b#)$", "expand((p*x-a)*(x-b))",
  {"p*x**2+a*b": ("", "Suku pertama dan terakhir sudah benar. Dua hasil kali silangnya belum ada."),
   "p*x**2-(a+b)*x+a*b": ("", r"Pada suku silang, $-#b#$ dikali $#p#x$, bukan hanya $x$."),
   "p*x**2-(p*b+a)*x-a*b": ("a_neg_mul", "Suku tengah sudah benar. Apa tanda $-#a#$ kali $-#b#$?")},
  form="expanded", work=work(vals={"(#p#x-#a#)(x-#b#)": "expand((p*x-a)*(x-b))"}),
  steps=[S("Kalikan semua pasangan", "#p#x^2-#p*b#x-#a#x+#a*b#", skill="b_dist_neg", ask="Apa keempat hasil kalinya?", why="Tanda minus ikut dengan suku di belakangnya."),
         S("Gabungkan suku silang", l="-#p*b#x-#a#x =", a="-(p*b+a)*x", skill="b_like", ask="Berapa jumlah kedua suku silang?", why="Keduanya negatif, jadi besarnya dijumlahkan."),
         S("Tulis hasilnya", l="(#p#x-#a#)(x-#b#) =", a="expand((p*x-a)*(x-b))", ask="Seperti apa hasil akhirnya?", why="Konstantanya positif karena berasal dari dua faktor negatif.")],
  p="2..4", a="2..5", b="2..5")

node("b_sq", "Kuadrat jumlah dan selisih", "Squares of binomials", "b_foil", 3.1)
lesson("Kuadrat berarti kurungnya dikali dirinya sendiri. Dua hasil kali silangnya sama, seperti dua persegi panjang $3x$ pada gambar, jadi suku tengahnya dua kali lipat.",
       r"(a+b)^2=a^2+2ab+b^2,\qquad(a-b)^2=a^2-2ab+b^2", fig=area([("x", 3), ("3", 1.8)], [("x", 3), ("3", 1.8)], [["x²", "3x"], ["3x", "9"]]),
       trap="$(x+3)^2$ bukan $x^2+9$. Coba $x=1$: nilainya $16$ dan $10$.")
q(r"Jabarkan $(x + #a#)^2$", "expand((x+a)**2)",
  {"x**2+a**2": ("", "Coba $x=1$. Bentuk awal bernilai $#(1+a)**2#$, jawabanmu $#1+a*a#$. Bagian mana yang hilang?"),
   "x**2+a*x+a**2": ("", "Suku pertama dan terakhir sudah benar. Suku silang $#a#x$ muncul berapa kali?")},
  form="expanded",
  steps=[S("Tulis sebagai perkalian", "(x+#a#)(x+#a#)=x^2+#a#x+#a#x+#a*a#", skill="b_foil", ask="Apa saja hasil kalinya kalau kurungnya ditulis dua kali?", why="Kuadrat adalah perkalian dua kurung yang sama."),
         S("Gabungkan suku silang", l="#a#x+#a#x =", a="2*a*x", skill="b_like", ask="Berapa jumlah kedua suku silang?", why="Keduanya sama, dari sinilah angka $2$ di rumus."),
         S("Tulis hasilnya", l="(x+#a#)^2 =", a="expand((x+a)**2)", ask="Seperti apa hasil akhirnya?", why="Konstantanya $#a#^2=#a*a#$.")],
  a="2..12")
q(r"Jabarkan $(#p#x - #a#)^2$", "expand((p*x-a)**2)",
  {"p**2*x**2-a**2": ("", "Itu hasil $(#p#x-#a#)(#p#x+#a#)$. Di sini kedua kurungnya sama."),
   "p**2*x**2+a**2": ("", "Kuadrat setiap suku sudah benar. Dua suku silangnya belum ada."),
   "p*x**2-2*a*p*x+a**2": ("b_coef_pow", "Suku tengah dan terakhir sudah benar. Pada $(#p#x)^2$, angka $#p#$ juga dikuadratkan."),
   "p**2*x**2-a*p*x+a**2": ("", "Hampir benar. Suku silang $-#a*p#x$ muncul dua kali."),
   "p**2*x**2+2*a*p*x+a**2": ("a_neg_mul", "Besarnya sudah benar semua. Apa tanda $#p#x$ kali $-#a#$?")},
  form="expanded", work=work(vals={"(#p#x)^2": "p**2*x**2", r"2\cdot#p#x\cdot#a#": "2*a*p*x", "(#p#x-#a#)^2": "expand((p*x-a)**2)"}),
  steps=[S("Kuadratkan suku pertama", l="(#p#x)^2 =", a="p**2*x**2", skill="b_coef_pow", ask="Berapa kuadrat seluruh suku pertama?", why="Koefisiennya ada di dalam kurung, jadi ikut dikuadratkan."),
         S("Hitung suku tengah", l=r"-2\cdot#p#x\cdot#a# =", a="-2*a*p*x", ask="Berapa jumlah kedua hasil kali silang?", why="$-#a*p#x$ muncul dua kali."),
         S("Tulis hasilnya", l="(#p#x-#a#)^2 =", a="expand((p*x-a)**2)", ask="Apa suku terakhirnya, dan seperti apa hasil lengkapnya?", why="$(-#a#)^2=#a*a#$ positif.")],
  p="2..6", a="2..7")

node("b_diffsq", "Hasil kali jumlah dan selisih", "Product of sum and difference", "b_foil", 3.1)
lesson("Kedua hasil kali silangnya sama besar tetapi berlawanan tanda, jadi saling menghapus. Yang tersisa hanya kuadrat pertama dikurangi kuadrat kedua.",
       r"(a-b)(a+b)=a^2-b^2",
       trap="Bedakan dengan $(a-b)^2$, yang masih punya suku tengah.")
q(r"Jabarkan $(#p#x - #a#)(#p#x + #a#)$", "p**2*x**2-a**2",
  {"p**2*x**2+a**2": ("a_neg_mul", "Suku silangnya memang habis. Apa tanda $-#a#$ kali $#a#$?"),
   "p*x**2-a**2": ("b_coef_pow", r"Konstantanya sudah benar. Berapa $#p#x\cdot#p#x$?"),
   "p**2*x**2-2*a*p*x-a**2": ("a_neg_add", "Suku silangnya $+#a*p#x$ dan $-#a*p#x$. Berapa jumlahnya?")},
  form="expanded",
  steps=[S("Kalikan semua pasangan", "(#p#x)^2+#a*p#x-#a*p#x-#a*a#", skill="b_foil", ask="Apa keempat hasil kalinya?", why="Perhatikan tanda kedua suku silang."),
         S("Hapus suku silang", l="(#p#x-#a#)(#p#x+#a#) =", a="p**2*x**2-a**2", skill="b_coef_pow", ask="Apa yang tersisa setelah suku yang berlawanan digabung?", why="$(#p#x)^2=#p*p#x^2$, dan konstantanya tetap negatif.")],
  p="2..5", a="3..7")

node("b_polymul", "Mengalikan polinom", "Multiplying polynomials", "b_foil b_poly_add", 3.3)
lesson("Caranya sama dengan dua binomial: setiap suku pertama mengalikan seluruh kurung kedua. Lalu kumpulkan suku menurut pangkatnya, dari yang tertinggi.",
       r"(x-2)(x^2+3x+1)=x(x^2+3x+1)-2(x^2+3x+1)",
       trap="Dua suku kali tiga suku memberi enam hasil kali. Hitung apakah semuanya sudah ada.")
q(r"Jabarkan $(x - #a#)(x^2 + #b#x + #c#)$", "expand((x-a)*(x**2+b*x+c))",
  {"x**3-a*c": ("", "Itu hanya suku pertama dan terakhir. Masih ada empat hasil kali lain."),
   "expand((x+a)*(x**2+b*x+c))": ("b_dist_neg", "Besarnya sudah lengkap, tetapi $#a#$ kamu kalikan sebagai bilangan positif."),
   "x**3+(b-a)*x**2+(c+a*b)*x-a*c": ("b_dist_neg", r"Hanya suku $x$ yang belum tepat. Apa tanda $-#a#\cdot#b#x$?")},
  form="expanded", work=work(vals={"x(x^2+#b#x+#c#)": "x**3+b*x**2+c*x", "-#a#(x^2+#b#x+#c#)": "-a*x**2-a*b*x-a*c", "(x-#a#)(x^2+#b#x+#c#)": "expand((x-a)*(x**2+b*x+c))"}),
  steps=[S("Kalikan dengan x", l="x(x^2+#b#x+#c#) =", a="x**3+b*x**2+c*x", skill="b_exp_prod", ask="Berapa $x$ kali seluruh kurung kedua?", why="Setiap pangkat naik satu."),
         S("Kalikan dengan konstantanya", l="-#a#(x^2+#b#x+#c#) =", a="-a*x**2-a*b*x-a*c", skill="b_dist_neg", ask="Berapa $-#a#$ kali seluruh kurung kedua?", why="Ketiga suku menjadi negatif."),
         S("Kumpulkan menurut pangkat", l="(x-#a#)(x^2+#b#x+#c#) =", a="expand((x-a)*(x**2+b*x+c))", skill="b_poly_add", ask="Berapa jumlah suku $x^2$, dan berapa jumlah suku $x$?", why="Suku $x^2$ berasal dari $#b#x^2-#a#x^2$, suku $x$ dari $#c*x#-#a*b*x#$.")],
  a="2..4", b="2..5", c="1..5")

node("b_cube", "Pangkat tiga binomial", "Cubes of binomials", "b_polymul b_sq", 3.5)
lesson("Kuadratkan dulu, lalu kalikan sekali lagi. Suku $a^2b$ muncul tiga kali karena $b$ bisa diambil dari salah satu dari tiga kurung. Begitu juga $ab^2$.",
       r"(a+b)^3=a^3+3a^2b+3ab^2+b^3",
       trap="Pangkat $a$ turun dan pangkat $b$ naik. Pada setiap suku jumlah pangkatnya $3$.")
q(r"Jabarkan $(x #+a#)^3$", "expand((x+a)**3)",
  {"x**3+a**3": ("b_sq", "Itu hanya suku pertama dan terakhir. Pangkat tiga berarti tiga kurung yang dikalikan."),
   "x**3+3*a*x**2+3*a*x+a**3": ("", r"Suku $x^2$ sudah benar. Pada suku $x$, bilangan $#a#$ dipakai dua kali: $3\cdot(#a#)^2$."),
   "x**3+a*x**2+a**2*x+a**3": ("", "Pangkatnya sudah benar semua. Berapa kali suku $x^2$ dan suku $x$ muncul?")},
  form="expanded", work=work(vals={"(x#+a#)^2": "expand((x+a)**2)", "(x#+a#)^3": "expand((x+a)**3)"}),
  steps=[S("Kuadratkan dulu", l="(x#+a#)^2 =", a="expand((x+a)**2)", skill="b_sq", ask="Berapa hasil kali dua kurung yang pertama?", why="Pangkat tiga adalah kuadrat dikali sekali lagi."),
         S("Kalikan sekali lagi", "(#expand((x+a)**2)#)(x#+a#)", skill="b_polymul", ask="Apa yang masih harus dikalikan?", why="Tinggal kurung ketiga."),
         S("Kumpulkan", l="(x#+a#)^3 =", a="expand((x+a)**3)", skill="b_poly_add", ask="Berapa jumlah suku $x^2$ dan suku $x$?", why=r"Suku $x^2$: $#2*a#+(#a#)=#3*a#$. Suku $x$: $#a*a#+#2*a*a#=#3*a*a#$.")],
  a=[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])
q(r"Jabarkan $(#v# + h)^3 - #v**3#$", "expand((v+h)**3-v**3)",
  {"h**3": ("b_sq", r"Kamu menghitung $(#v#+h)^3$ sebagai $#v**3#+h^3$. Suku silangnya hilang."),
   "3*v**2*h+3*v*h**2": ("", "Suku silangnya sudah benar. Setelah $#v**3#$ dikurangkan, $h^3$ masih ada."),
   "v**2*h+v*h**2+h**3": ("", "Pangkatnya sudah benar. Berapa kali suku $#v**2#h$ muncul?")},
  form="expanded", work=work(vals={"(#v#+h)^3": "expand((v+h)**3)"}),
  steps=[S("Jabarkan pangkat tiganya", l="(#v#+h)^3 =", a="expand((v+h)**3)", ask="Berapa hasil penjabaran $(a+b)^3$ dengan $a=#v#$ dan $b=h$?", why="Koefisiennya $1, 3, 3, 1$."),
         S("Kurangkan", l="(#v#+h)^3-#v**3# =", a="expand((v+h)**3-v**3)", skill="b_poly_add", ask="Suku mana yang habis?", why="Semua yang tersisa memuat $h$. Ini yang membuat $h$ bisa dicoret saat menghitung turunan dari definisi.")],
  v=[SYM[c] for c in "xtuyzr"])

# ---------- pemfaktoran ----------
node("b_fac_gcf", "Mengeluarkan faktor persekutuan", "Factoring out the GCF", "b_dist a_gcf b_exp_quot", 3.0)
lesson("Memfaktorkan adalah kebalikan dari membuka kurung. Cari faktor terbesar yang ada di setiap suku, tulis di depan, lalu isi kurungnya dengan hasil bagi setiap suku.",
       r"6x^2+9x=3x\cdot2x+3x\cdot3=3x(2x+3)",
       trap="Periksa dengan mengalikan kembali. Hasilnya harus sama dengan bentuk awal.")
q(r"Faktorkan $#g*a#x^2 + #g*b#x$ sampai tuntas.", "g*x*(a*x+b)",
  {"g*(a*x+b)": ("", "Kalikan kembali: suku pertama menjadi $#g*a#x$, bukan $#g*a#x^2$. Faktor apa yang tertinggal?"),
   "g*x*(a*x+b*x)": ("b_exp_quot", "Suku pertama di dalam kurung sudah benar. $#g*b#x$ dibagi $#g#x$ tidak lagi memuat $x$."),
   "g*x*(a*x+g*b)": ("", "Suku kedua belum dibagi $#g#$. Kalikan kembali untuk memeriksa.")},
  form="factored",
  steps=[S("Cari faktor terbesar", "#g*a#x^2=#g#x\\cdot#a#x,\\quad #g*b#x=#g#x\\cdot#b#", skill="a_gcf", ask="Angka dan pangkat $x$ mana yang ada di kedua suku?", why="FPB $#g*a#$ dan $#g*b#$ adalah $#g#$, dan kedua suku punya paling tidak satu $x$."),
         S("Tulis di depan kurung", "#g#x(#a*x+b#)", a="g*x*(a*x+b)", ask="Apa yang tersisa dari setiap suku?", why="$#a#$ dan $#b#$ tidak punya faktor bersama lagi, jadi sudah tuntas.")],
  g="2..5", a="2..5", b="3..7", where="gcd(a,b)==1")
q(r"Faktorkan $#a#xh #+b*h**2#$", "h*(a*x+b*h)",
  {"x*h*(a+b)": ("b_unlike", "Suku kedua memuat $h^2$, bukan $xh$. Apa saja yang ada di kedua suku?"),
   "h*(a*x+b)": ("b_exp_quot", "Suku pertama sudah benar. $h^2$ dibagi $h$ masih menyisakan satu $h$.")},
  form="factored",
  steps=[S("Cari faktor bersama", r"#a#xh=h\cdot#a#x,\quad #b*h**2#=h\cdot(#b*h#)", ask="Huruf mana yang ada di kedua suku?", why="$x$ hanya ada di suku pertama."),
         S("Tulis di depan kurung", "h(#a*x+b*h#)", a="h*(a*x+b*h)", ask="Apa yang tersisa dari setiap suku?", why="Langkah ini yang membuat $h$ di pembilang bisa dicoret dengan $h$ di penyebut.")],
  a="2..9", b=[-7, -5, -3, -1, 1, 3, 5, 7], where="gcd(a,b)==1")

node("b_fac_tri", "Memfaktorkan x² + bx + c", "Factoring x² + bx + c", "b_foil b_fac_gcf", 3.2)
lesson("Kalau $(x+p)(x+q)$ dijabarkan, suku tengahnya memuat jumlah $p+q$ dan konstantanya hasil kali $pq$. Jadi cari dua bilangan yang cocok untuk keduanya sekaligus.",
       r"x^2+(p+q)x+pq=(x+p)(x+q)",
       trap="Konstanta positif berarti kedua bilangan bertanda sama. Konstanta negatif berarti berlawanan tanda.")
q(r"Faktorkan $#expand((x-a)*(x+b))#$", "(x-a)*(x+b)",
  {"(x+a)*(x-b)": ("a_neg_add", "Hasil kalinya sudah $-#a*b#$. Jumlahnya menjadi $#a-b#$, padahal koefisien $x$ adalah $#b-a#$."),
   "(x-a)*(x-b)": ("a_neg_mul", "Dua bilangan negatif memberi konstanta positif. Di soal konstantanya $-#a*b#$."),
   "(x+a)*(x+b)": ("a_neg_mul", "Dua bilangan positif memberi konstanta positif. Di soal konstantanya $-#a*b#$.")},
  form="factored",
  steps=[S("Cari dua bilangan", r"(-#a#)\cdot#b#=-#a*b#,\quad -#a#+#b#=#b-a#", skill="a_factors", ask="Dua bilangan mana yang hasil kalinya konstanta dan jumlahnya koefisien $x$?", why="Daftar dulu pasangan faktor $#a*b#$, lalu atur tandanya. Hasil kalinya negatif, jadi tandanya berlawanan."),
         S("Tulis faktornya", a="(x-a)*(x+b)", ask="Bagaimana kedua bilangan itu masuk ke dalam kurung?", why="Setiap bilangan masuk bersama tandanya.")],
  a="2..7", b="2..7", where="a!=b")
q(r"Faktorkan $#expand((x-a)*(x-b))#$", "(x-a)*(x-b)",
  {"(x+a)*(x+b)": ("a_neg_mul", "Hasil kalinya sudah $#a*b#$. Jumlahnya harus $-#a+b#$. Dua bilangan negatif juga memberi hasil kali positif."),
   "(x-a)*(x+b)": ("a_neg_mul", "Tanda yang berlawanan memberi konstanta negatif. Di soal konstantanya $#a*b#$.")},
  form="factored",
  steps=[S("Cari dua bilangan", r"(-#a#)(-#b#)=#a*b#,\quad -#a#+(-#b#)=-#a+b#", skill="a_neg_mul", ask="Dua bilangan mana yang hasil kalinya konstanta dan jumlahnya koefisien $x$?", why="Hasil kalinya positif dan jumlahnya negatif, jadi keduanya negatif."),
         S("Tulis faktornya", a="(x-a)*(x-b)", ask="Bagaimana kedua bilangan itu masuk ke dalam kurung?", why="Cek suku tengahnya: $-#b#x-#a#x=-#a+b#x$.")],
  a="2..6", b="3..7", where="a<b")

node("b_fac_tri2", "Memfaktorkan ax² + bx + c", "Factoring ax² + bx + c", "b_fac_tri", 3.5)
lesson("Kalikan koefisien $x^2$ dengan konstantanya, lalu cari dua bilangan dengan hasil kali sebesar itu dan jumlah sebesar koefisien $x$. Pecah suku tengah dengan kedua bilangan itu, lalu keluarkan faktor dua-dua.",
       r"2x^2+5x-3=2x^2+6x-x-3=2x(x+3)-(x+3)=(2x-1)(x+3)",
       trap="Suku pertama dan terakhir bisa cocok padahal tengahnya tidak. Selalu periksa suku tengahnya.")
q(r"Faktorkan $#expand((p*x-a)*(x+b))#$", "(p*x-a)*(x+b)",
  {"(p*x+a)*(x-b)": ("a_neg_add", "Suku pertama dan terakhir sudah benar. Suku tengahmu $#a-p*b#x$, tandanya terbalik."),
   "Piecewise(((p*x-b)*(x+a), Ne(a,b)),(nan,True))": ("", "Suku pertama dan terakhir sudah benar. Suku tengahmu $#p*a-b#x$. Coba tukar letak $#a#$ dan $#b#$.")},
  form="factored",
  steps=[S("Cari dua bilangan", r"#p*b#\cdot(-#a#)=-#p*a*b#,\quad #p*b#+(-#a#)=#p*b-a#", skill="b_fac_tri", ask="Dua bilangan mana yang hasil kalinya $-#p*a*b#$ dan jumlahnya koefisien $x$?", why="Kedua bilangan ini adalah koefisien dua hasil kali silang."),
         S("Pecah suku tengahnya", "#p#x^2+#p*b#x-#a*x#-#a*b#", skill="b_like", ask="Bagaimana suku tengah ditulis sebagai dua suku?", why="Nilainya tidak berubah, tetapi sekarang setiap pasangan punya faktor bersama."),
         S("Keluarkan faktor", "#p#x(x+#b#)-#a#(x+#b#)", skill="b_fac_gcf", ask="Faktor apa yang keluar dari dua suku pertama, dan dari dua suku terakhir?", why="Kedua kurung menjadi sama. Itu tanda pasangan bilangannya tepat."),
         S("Gabungkan", a="(p*x-a)*(x+b)", ask="Apa yang mengalikan kurung yang sama?", why="$x+#b#$ muncul di kedua bagian, jadi ia menjadi faktor.")],
  p="2..3", a="1..5", b="1..5", where="gcd(a,p)==1 and p*b!=a")

node("b_fac_ds", "Memfaktorkan selisih kuadrat", "Factoring a difference of squares", "b_diffsq b_fac_gcf a_sqrt", 3.2)
lesson("Kalau hanya ada dua kuadrat dengan tanda kurang di antaranya, bentuk itu berasal dari jumlah kali selisih. Cari akar setiap kuadrat, lalu tulis kedua kurungnya.",
       r"a^2-b^2=(a-b)(a+b)", ex=2,
       trap="Jumlah kuadrat seperti $x^2+9$ tidak bisa difaktorkan dengan bilangan real.")
q(r"Faktorkan $x^2 - #a*a#$", "(x-a)*(x+a)",
  {"(x-a)**2": ("b_sq", "Coba jabarkan $(x-#a#)^2$. Muncul suku tengah $-#2*a#x$ yang tidak ada di soal."),
   "(x-a**2)*(x+a**2)": ("a_sqrt", "Bentuknya sudah tepat. Konstantanya $#a*a#^2$ kalau dikalikan kembali. Berapa akar $#a*a#$?")},
  form="factored",
  steps=[S("Tulis sebagai dua kuadrat", "x^2-#a#^2", skill="a_sqrt", ask="Bilangan apa yang kuadratnya $#a*a#$?", why="Polanya memerlukan bilangan sebelum dikuadratkan."),
         S("Tulis faktornya", a="(x-a)*(x+a)", ask="Apa kedua kurungnya?", why="Suku silang $+#a#x$ dan $-#a#x$ saling menghapus.")],
  a="2..12")
q(r"Faktorkan $#p*p#x^2 - #a*a#$", "(p*x-a)*(p*x+a)",
  {"(p*x-a)**2": ("b_sq", "Kuadrat selisih punya suku tengah. Di soal tidak ada suku $x$."),
   "(p**2*x-a)*(x+a)": ("b_coef_pow", "Kalikan kembali. Muncul suku $x$ yang tidak habis. Berapa akar $#p*p#x^2$ seluruhnya?"),
   "(p*x-a**2)*(p*x+a**2)": ("a_sqrt", "Suku pertama sudah benar. Berapa akar $#a*a#$?")},
  form="factored",
  steps=[S("Tulis sebagai dua kuadrat", "(#p#x)^2-#a#^2", skill="b_coef_pow", ask="Apa yang kuadratnya $#p*p#x^2$, dan apa yang kuadratnya $#a*a#$?", why="Koefisien $#p*p#$ ikut diakarkan menjadi $#p#$."),
         S("Tulis faktornya", a="(p*x-a)*(p*x+a)", ask="Apa kedua kurungnya?", why="Suku silang $+#a*p#x$ dan $-#a*p#x$ saling menghapus.")],
  p="2..5", a="3..7", where="gcd(a,p)==1")

node("b_fac_ps", "Memfaktorkan kuadrat sempurna", "Factoring perfect squares", "b_sq b_fac_tri", 3.3)
lesson("Kalau suku pertama dan terakhir berupa kuadrat, curigai kuadrat sempurna. Pastikan suku tengahnya tepat dua kali hasil kali kedua akarnya.",
       r"a^2\pm2ab+b^2=(a\pm b)^2",
       trap=r"$x^2+10x+16$ berawal dan berakhir dengan kuadrat, tetapi $2\cdot4\ne10$. Itu bukan kuadrat sempurna.")
q(r"Faktorkan $#expand((x-a)**2)#$", "(x-a)**2",
  {"(x-a)*(x+a)": ("b_fac_ds", "Itu $x^2-#a*a#$, tanpa suku tengah. Di soal ada suku $#-2*a#x$."),
   "(x+a)**2": ("", "Bilangannya sudah benar. Jabarkan kembali: suku tengahnya menjadi $#2*a#x$. Di soal $#-2*a#x$.")},
  form="factored",
  steps=[S("Akarkan konstantanya", r"#a*a#=#abs(a)#^2", skill="a_sqrt", ask="Kuadrat dari bilangan berapa konstantanya?", why="Suku pertama adalah kuadrat dari $x$."),
         S("Cocokkan suku tengah", r"#-2*a#=2\cdot(#-a#)", skill="b_sq", ask="Apakah koefisien $x$ dua kali bilangan itu, dan apa tandanya?", why="Tanda suku tengah menentukan tanda di dalam kurung."),
         S("Tulis kuadratnya", a="(x-a)**2", ask="Seperti apa kuadratnya?", why="Kedua faktornya sama, jadi ditulis sebagai pangkat dua.")],
  a=[-12, -10, -9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12])

node("b_fac_group", "Memfaktorkan dengan mengelompokkan", "Factoring by grouping", "b_fac_gcf b_polymul", 3.6)
lesson("Kalau ada empat suku, coba pasangkan dua-dua. Keluarkan faktor dari setiap pasangan. Kalau kedua kurungnya sama, kurung itu menjadi faktor bersama.",
       r"x^3+2x^2+3x+6=x^2(x+2)+3(x+2)=(x+2)(x^2+3)",
       trap="$x^2(x+2)+3(x+2)$ belum selesai, karena masih berupa penjumlahan.")
q(r"Faktorkan sampai tuntas: $#expand((x+a)*(x**2+b))#$", "(x+a)*(x**2+b)",
  {"(x+a)*b*x**2": ("b_unlike", "Kurungnya sudah benar. Pengalinya $x^2$ dan $#b#$ dijumlahkan, bukan dikalikan."),
   "Piecewise(((x+b)*(x**2+a), Ne(a,b)),(nan,True))": ("", "Coba jabarkan kembali. Suku $x^2$ menjadi $#b#x^2$. Coba tukar letak $#a#$ dan $#b#$.")},
  form="factored",
  steps=[S("Pasangkan", "(x^3+#a#x^2)+(#b#x+#a*b#)", ask="Dua suku mana yang punya faktor bersama?", why="Pasangan yang baik menghasilkan kurung yang sama."),
         S("Keluarkan faktor", "x^2(x+#a#)+#b#(x+#a#)", skill="b_fac_gcf", ask="Faktor apa yang keluar dari setiap pasangan?", why="$#a*b#$ dibagi $#b#$ adalah $#a#$."),
         S("Keluarkan kurungnya", a="(x+a)*(x**2+b)", skill="b_fac_gcf", ask="Apa yang mengalikan kurung yang sama?", why="$x^2+#b#$ selalu positif, jadi tidak bisa difaktorkan lagi.")],
  a="2..6", b=[2, 3, 5, 7])

node("b_fac_cubes", "Jumlah dan selisih pangkat tiga", "Sum and difference of cubes", "b_polymul a_cbrt b_fac_gcf", 3.8)
lesson("Kurung pertama memuat kedua akar pangkat tiganya. Suku tengah di kurung kedua dipasang supaya semua suku lain habis saat dikalikan kembali.",
       r"a^3-b^3=(a-b)(a^2+ab+b^2),\qquad a^3+b^3=(a+b)(a^2-ab+b^2)",
       trap="Kurung pertama bertanda sama dengan soal. Suku tengah di kurung kedua berlawanan.")
mc(r"$x^3 #+-a**3#$ sama dengan", "$(x #+-a#)(x^2 #+a*x# + #a*a#)$",
   [("$(x #+-a#)(x^2 #+-a*x# + #a*a#)$", "", "Kalikan kembali dan lihat suku $x^2$. Jumlahnya $#-2*a*x**2#$, padahal seharusnya habis."),
    ("$(x #+-a#)^3$", "b_cube", "Pangkat tiga dari kurung masih punya suku $x^2$ dan $x$. Di soal kedua suku itu tidak ada."),
    ("$(x #+-a#)(x^2 + #a*a#)$", "", "Kalikan kembali. Muncul $#-a*x**2#$ yang tidak punya pasangan untuk menghapusnya.")],
   steps=[S("Tulis sebagai pangkat tiga", "#-a**3#=(#-a#)^3", skill="a_cbrt", ask="Bilangan apa yang dipangkatkan tiga menjadi konstanta ini?", why="Bilangan itu masuk ke kurung pertama bersama $x$."),
          S("Susun kurung kedua", r"(x#+-a#)(x^2#+a*x#+#a*a#)", ask="Suku tengah apa yang membuat suku $x^2$ habis?", why="Dari $x\\cdot(#a*x#)$ dan $#-a#\\cdot x^2$, suku $x^2$ berjumlah nol. Suku $x$ juga habis dengan cara yang sama.")],
   a=[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 10])

node("b_fac_full", "Memfaktorkan sampai tuntas", "Factoring completely", "b_fac_ds b_fac_tri", 3.7)
lesson("Keluarkan faktor bersama lebih dulu, karena setelah itu polanya biasanya terlihat. Lalu periksa setiap kurung: masih bisa difaktorkan lagi?",
       r"2x^3-18x=2x(x^2-9)=2x(x-3)(x+3)",
       trap="Faktor yang dikeluarkan tetap ditulis di depan sampai akhir.")
q(r"Faktorkan sampai tuntas: $#c#x^3 - #c*a*a#x$", "c*x*(x-a)*(x+a)",
  {"c*x*(x-a)**2": ("b_sq", "Faktor depannya sudah benar. $x^2-#a*a#$ tidak punya suku tengah, jadi bukan kuadrat selisih."),
   "c*(x-a)*(x+a)": ("b_fac_gcf", "Kedua kurungnya sudah benar. Kalau dikalikan kembali, pangkat tertingginya hanya $x^2$. Faktor apa yang hilang?"),
   "x*(x-a)*(x+a)": ("b_fac_gcf", "Tinggal koefisiennya. $#c#$ yang dikeluarkan tetap menjadi faktor.")},
  form="factored",
  steps=[S("Keluarkan faktor bersama", "#c#x(x^2-#a*a#)", skill="b_fac_gcf", ask="Faktor apa yang ada di kedua suku?", why="$#c*a*a#=#c#\\cdot#a*a#$, dan kedua suku punya satu $x$."),
         S("Periksa kurungnya", a="c*x*(x-a)*(x+a)", skill="b_fac_ds", ask="Pola apa yang terlihat di dalam kurung?", why="$#a*a#$ adalah kuadrat $#a#$, jadi isinya selisih kuadrat.")],
  c="2..5", a="2..5")
q(r"Faktorkan sampai tuntas: $#c#x^2 - #c*(a+b)#x + #c*a*b#$", "(x-a)*(x-b)*c",
  {"(x-a)*(x-b)": ("b_fac_gcf", "Kedua kurungnya sudah benar. Kalikan kembali: koefisien $x^2$ menjadi $1$. Di soal $#c#$."),
   "(x+a)*(x+b)*c": ("a_neg_mul", "Faktor depannya sudah benar. Suku tengahnya negatif dan konstantanya positif. Apa tanda kedua bilangan?")},
  form="factored",
  steps=[S("Keluarkan faktor bersama", "#c#(#expand((x-a)*(x-b))#)", skill="b_fac_gcf", ask="Angka berapa yang membagi ketiga koefisien?", why="Bilangan di dalam kurung mengecil, jadi lebih mudah dicari pasangannya."),
         S("Faktorkan kurungnya", a="(x-a)*(x-b)*c", skill="b_fac_tri", ask="Dua bilangan mana yang hasil kalinya $#a*b#$ dan jumlahnya $-#a+b#$?", why="Keduanya negatif: $-#a#$ dan $-#b#$.")],
  c="2..4", a="1..3", b="2..5", where="a<b")

node("b_fac_common", "Mengeluarkan faktor berbentuk kurung", "Factoring out a common bracket", "b_fac_gcf b_dist_sub b_exp_dist", 4.2)
lesson("Kurung yang muncul di setiap suku diperlakukan seperti satu huruf. Keluarkan dengan pangkat terkecil yang ada, lalu sederhanakan yang tersisa di dalam. Bentuk seperti ini sering muncul setelah menurunkan hasil kali.",
       r"x(x+1)^2+(x+1)^3=(x+1)^2\left[x+(x+1)\right]=(x+1)^2(2x+1)",
       trap="Dari $(x+1)^3$ yang tersisa adalah $x+1$, bukan $1$.")
q(r"Faktorkan: $#a#(x + #b#)^2 \cdot x + (x + #b#)^3$", "(x+b)**2*((a+1)*x+b)",
  {"(x+b)**2*(a*x+1)": ("b_exp_quot", "Faktor depannya sudah benar. $(x+#b#)^3$ dibagi $(x+#b#)^2$ menyisakan apa?"),
   "(x+b)**3*(a*x+1)": ("", "Suku pertama hanya punya dua faktor $(x+#b#)$, jadi yang bisa keluar paling banyak pangkat dua.")},
  form="factored",
  steps=[S("Ambil pangkat terkecil", "(x+#b#)^2", skill="b_fac_gcf", ask="Berapa faktor $(x+#b#)$ yang dimiliki kedua suku?", why="Suku pertama punya dua, suku kedua punya tiga."),
         S("Tulis sisanya", r"(x+#b#)^2\left[#a#x+(x+#b#)\right]", skill="b_exp_quot", ask="Apa yang tersisa dari setiap suku?", why="Dari pangkat tiga masih tersisa satu faktor $(x+#b#)$."),
         S("Sederhanakan", "(x+#b#)^2(#a+1#x+#b#)", a="(x+b)**2*((a+1)*x+b)", skill="b_like", ask="Suku mana yang sejenis di dalam kurung siku?", why="$#a#x+x=#a+1#x$.")],
  a="2..5", b="1..5", where="gcd(a+1,b)==1")
q(r"Faktorkan: $x(x - #a#)^2 - #b#(x - #a#)$", "(x-a)*(x**2-a*x-b)",
  {"(x-a)*(x-b)": ("b_exp_quot", "Faktor depannya sudah benar. $(x-#a#)^2$ dibagi $(x-#a#)$ masih menyisakan satu kurung, bukan $1$."),
   "(x-a)*(x**2-a-b)": ("b_dist", "Tinggal satu tempat: $x(x-#a#)$. Apakah $x$ juga mengalikan $#a#$?")},
  form="factored",
  steps=[S("Keluarkan kurungnya", r"(x-#a#)\left[x(x-#a#)-#b#\right]", skill="b_fac_gcf", ask="Berapa faktor $(x-#a#)$ yang dimiliki kedua suku?", why="Suku kedua hanya punya satu, jadi hanya satu yang keluar."),
         S("Sederhanakan", l=r"x(x-#a#)-#b# =", a="x**2-a*x-b", skill="b_dist", ask="Seperti apa isi kurung siku setelah dibuka?", why="$x$ mengalikan kedua suku di dalam kurung."),
         S("Tulis hasilnya", a="(x-a)*(x**2-a*x-b)", ask="Seperti apa hasilnya, dan bisakah kurung kedua difaktorkan lagi?", why="Tidak ada dua bilangan bulat dengan hasil kali $-#b#$ dan jumlah $-#a#$, jadi berhenti di sini.")],
  a="2..5", b="2..7", where="(a*a+4*b)**0.5%1!=0")

node("b_fac_exp", "Memfaktorkan dengan pangkat pecahan atau negatif", "Factoring with fractional or negative powers", "b_fac_common b_exp_fr_ops b_exp_negx", 4.8)
lesson("Aturannya tetap sama: keluarkan pangkat yang paling kecil. Sisa setiap suku didapat dengan mengurangkan pangkat, jadi tidak ada lagi pangkat pecahan di dalam kurung.",
       r"x^{1/2}+3x^{-1/2}=x^{-1/2}(x+3)",
       trap=r"$-\frac12$ lebih kecil daripada $\frac12$, jadi yang keluar $x^{-1/2}$.")
mc(r"$x^{1/2} #+c#x^{-1/2}$ sama dengan", "$x^{-1/2}(x #+c#)$",
   [("$x^{-1/2}(x^{1/2} #+c#)$", "b_exp_fr_ops", r"Faktor depannya sudah benar. Kalikan kembali: $x^{-1/2}\cdot x^{1/2}=x^0=1$, bukan $x^{1/2}$."),
    ("$x^{1/2}(1 #+c#x)$", "b_exp_quot", r"Kalikan kembali suku kedua: pangkatnya $\frac12+1=\frac32$. Di soal pangkatnya $-\frac12$."),
    ("$x^{1/2}(x #+c#)$", "b_exp_fr_ops", r"Isi kurungnya sudah benar. Kalikan kembali: suku pertama menjadi $x^{3/2}$. Pangkat mana yang lebih kecil?")],
   steps=[S("Cari pangkat terkecil", r"-\frac12<\frac12", skill="a_neg_order", ask="Pangkat mana yang lebih kecil?", why="Dengan mengeluarkan yang terkecil, sisa pangkatnya tidak negatif."),
          S("Kurangkan pangkatnya", r"\frac12-\left(-\frac12\right)=1,\qquad-\frac12-\left(-\frac12\right)=0", skill="b_exp_fr_ops", ask="Berapa sisa pangkat setiap suku?", why="Mengeluarkan faktor sama dengan membagi, dan membagi berarti mengurangkan pangkat."),
          S("Tulis hasilnya", "x^{-1/2}(x#+c#)", skill="b_fac_common", ask="Apa isi kurungnya?", why="$x^1=x$ dan $x^0=1$.")],
   c=[-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9])
mc(r"$x^{#a#/3} - #b#x^{#a-3#/3}$ sama dengan", "$x^{#a-3#/3}(x - #b#)$",
   [("$x^{#a-3#/3}(x^{1/3} - #b#)$", "b_exp_fr_ops", r"Faktor depannya sudah benar. Berapa $\frac{#a#}{3}-\frac{#a-3#}{3}$?"),
    ("$x^{#a#/3}(1 - #b#x)$", "b_exp_quot", r"Kalikan kembali suku kedua: pangkatnya $\frac{#a#}{3}+1$. Di soal lebih kecil dari $\frac{#a#}{3}$."),
    ("$x^{#a-3#/3}(1 - #b#)$", "", "Suku pertama masih menyisakan pangkat $x$ setelah dibagi. Sisanya bukan $1$.")],
   steps=[S("Cari pangkat terkecil", r"\frac{#a-3#}{3}<\frac{#a#}{3}", skill="a_fr_comp", ask="Pangkat mana yang lebih kecil?", why="Yang keluar adalah pangkat yang dimiliki kedua suku."),
          S("Kurangkan pangkatnya", r"\frac{#a#}{3}-\frac{#a-3#}{3}=1", skill="b_exp_fr_ops", ask="Berapa sisa pangkat di suku pertama?", why="Suku kedua habis pangkatnya dan menyisakan koefisien $#b#$."),
          S("Tulis hasilnya", "x^{#a-3#/3}(x-#b#)", skill="b_fac_common", ask="Apa isi kurungnya?", why="Dari bentuk ini langsung terlihat kapan ekspresinya nol.")],
   a=[4, 5, 7], b="2..6")

# ---------- persamaan kuadrat ----------
node("b_zero", "Sifat hasil kali nol", "Zero product property", "b_eq2 a_zero", 3.1)
lesson("Hasil kali bernilai nol hanya kalau paling tidak satu faktornya nol. Jadi satu persamaan dengan dua faktor bisa dipecah menjadi dua persamaan kecil.",
       r"AB=0\ \Longleftrightarrow\ A=0\ \text{ atau }\ B=0",
       trap="Ini hanya berlaku untuk nol. Dari $AB=6$ kita belum tahu apa-apa tentang $A$.")
q(r"Selesaikan $(x - #a#)(#p#x + #b#) = 0$", ["a", "-Rational(b,p)"],
  {"-a": ("b_eq1", "Masukkan $x=-#a#$ ke kurung pertama. Hasilnya $-#2*a#$, bukan nol."),
   "Rational(b,p)": ("b_eq2", "Masukkan jawabanmu ke kurung kedua. Kedua sukunya positif, jadi jumlahnya tidak nol."),
   "Piecewise((-b, Ne(a,b)),(nan,True))": ("b_eq2", "$-#b#$ adalah nilai $#p#x$. Masih perlu dibagi.")},
  labels=["$x_1 =$", "$x_2 =$"], un=True, work=work(solve=("x", ["a", "-Rational(b,p)"])),
  steps=[S("Pecah menjadi dua", r"x-#a#=0\quad\text{atau}\quad #p#x+#b#=0", ask="Kapan hasil kali dua bilangan bernilai nol?", why="Kedua kurung diperiksa sendiri-sendiri."),
         S("Selesaikan yang pertama", l="x_1 =", a="a", skill="b_eq1", ask="Berapa $x$ yang membuat kurung pertama nol?", why="Selisihnya nol saat $x$ sama dengan $#a#$."),
         S("Selesaikan yang kedua", l="x_2 =", a="-Rational(b,p)", skill="b_eq2", ask="Berapa $x$ yang membuat kurung kedua nol?", why="$#p#x=-#b#$, lalu dibagi $#p#$.")],
  a="2..7", p="2..3", b="1..7", where="gcd(b,p)==1")

node("b_q_fac", "Persamaan kuadrat dengan pemfaktoran", "Quadratics by factoring", "b_zero b_fac_tri", 3.4)
lesson("Kumpulkan semua suku di satu ruas sampai ruas lainnya nol. Setelah difaktorkan, setiap kurung memberi satu penyelesaian.",
       r"x^2-x-6=0\ \Rightarrow\ (x-3)(x+2)=0\ \Rightarrow\ x=3\text{ atau }x=-2",
       trap="Jangan membagi kedua ruas dengan $x$. Penyelesaian $x=0$ bisa hilang.")
q(r"Selesaikan $#expand((x-a)*(x+b))# = 0$", ["a", "-b"],
  {"-a": ("b_zero", "$-#a#$ adalah bilangan di dalam kurung. Berapa $x$ supaya $x-#a#$ bernilai nol?"),
   "b": ("b_zero", "$#b#$ adalah bilangan di dalam kurung. Berapa $x$ supaya $x+#b#$ bernilai nol?")},
  labels=["$x_1 =$", "$x_2 =$"], un=True, work=work(solve=("x", ["a", "-b"])),
  steps=[S("Faktorkan", "(x-#a#)(x+#b#)=0", skill="b_fac_tri", ask="Dua bilangan mana yang hasil kalinya $-#a*b#$ dan jumlahnya $#b-a#$?", why="Ruas kanannya sudah nol, jadi pemfaktoran langsung berguna."),
         S("Nolkan kurung pertama", l="x_1 =", a="a", skill="b_zero", ask="Berapa $x$ yang membuat kurung pertama nol?", why="Hasil kalinya nol kalau salah satu kurungnya nol."),
         S("Nolkan kurung kedua", l="x_2 =", a="-b", skill="b_zero", ask="Berapa $x$ yang membuat kurung kedua nol?", why="Tandanya berlawanan dengan bilangan di dalam kurung.")],
  a="2..7", b="1..6", where="a!=b")
q(r"Selesaikan $x^2 = #a#x$", ["0", "a"],
  {"-a": ("b_zero", "Coba masukkan $x=-#a#$. Ruas kiri positif, ruas kanan negatif.")},
  labels=["$x_1 =$", "$x_2 =$"], un=True, work=work(solve=("x", ["0", "a"])),
  steps=[S("Nolkan ruas kanan", "x^2-#a#x=0", skill="b_eq_both", ask="Bagaimana supaya salah satu ruas menjadi nol?", why="Kalau dibagi $x$, penyelesaian $x=0$ hilang, karena membagi dengan nol tidak boleh."),
         S("Faktorkan", "x(x-#a#)=0", skill="b_fac_gcf", ask="Faktor apa yang ada di kedua suku?", why="$x$ sendiri adalah sebuah faktor."),
         S("Nolkan faktor pertama", l="x_1 =", a="0", skill="b_zero", ask="Kapan faktor pertama nol?", why="Faktor pertamanya hanya $x$."),
         S("Nolkan faktor kedua", l="x_2 =", a="a", skill="b_zero", ask="Kapan faktor kedua nol?", why="Kedua nilai memenuhi persamaan awal.")],
  a="2..20")

node("b_q_sqrt", "Persamaan kuadrat dengan akar", "Quadratics by square roots", "b_eq2 b_rad_simp", 3.2)
lesson(r"Kalau $x$ hanya muncul di dalam satu kuadrat, sendirikan kuadrat itu, lalu tarik akarnya. Dua bilangan yang berlawanan punya kuadrat yang sama, jadi tulis $\pm$.",
       r"x^2=c\ \Rightarrow\ x=\pm\sqrt c\quad(c\ge0)", ex=2,
       trap=r"$\sqrt9$ sendiri hanya $3$. Tanda $\pm$ ditulis karena persamaannya punya dua penyelesaian.")
q(r"Selesaikan $#a#x^2 = #a*b*b#$", ["b", "-b"],
  {"b*b": ("a_sqrt", "Itu nilai $x^2$. Bilangan apa yang kuadratnya $#b*b#$?"),
   "a*b*b": ("b_eq1", "Itu ruas kanannya. Bagi dulu dengan $#a#$, lalu tarik akarnya.")},
  labels=["$x_1 =$", "$x_2 =$"], un=True, work=work(solve=("x", ["b", "-b"])),
  steps=[S("Sendirikan kuadratnya", l="x^2 =", a="b*b", skill="b_eq1", ask="Bagaimana dari $#a#x^2$ menjadi $x^2$?", why="Pangkat hanya mengenai $x$, jadi $#a#$ dibagi lebih dulu."),
         S("Ambil akar positif", l="x_1 =", a="b", skill="a_sqrt", ask="Bilangan positif apa yang kuadratnya $#b*b#$?", why=r"Ini $\sqrt{#b*b#}$."),
         S("Ambil lawannya", l="x_2 =", a="-b", skill="a_pow_neg", ask="Bilangan lain apa yang kuadratnya juga $#b*b#$?", why="Kuadrat bilangan negatif juga positif.")],
  a="2..5", b="2..6")
q(r"Selesaikan $(x - #a#)^2 = #b*b#$", ["a+b", "a-b"],
  {"b-a": ("b_eq1", "Dari $x-#a#=#b#$, tambahkan $#a#$ ke kedua ruas. Kamu mengurangkannya."),
   "a+b*b": ("a_sqrt", "Akarnya belum ditarik. Berapa $x-#a#$ kalau kuadratnya $#b*b#$?"),
   "Piecewise((b, Ne(a,2*b)),(nan,True))": ("b_eq1", "Itu nilai $x-#a#$. Yang ditanya $x$.")},
  labels=["$x_1 =$", "$x_2 =$"], un=True, work=work(solve=("x", ["a+b", "a-b"])),
  steps=[S("Tarik akarnya", r"x-#a#=\pm#b#", skill="a_sqrt", ask="Berapa saja nilai isi kurungnya?", why="Kurungnya satu kesatuan, jadi tidak perlu dijabarkan."),
         S("Pakai tanda tambah", l="x_1 =", a="a+b", skill="b_eq1", ask="Berapa $x$ kalau isi kurungnya positif?", why="Tambahkan $#a#$ ke kedua ruas."),
         S("Pakai tanda kurang", l="x_2 =", a="a-b", skill="b_eq1", ask="Berapa $x$ kalau isi kurungnya negatif?", why="Kedua penyelesaian berjarak $#b#$ dari $#a#$.")],
  a="1..6", b="2..7", where="a!=b")

node("b_q_csq", "Melengkapkan kuadrat", "Completing the square", "b_fac_ps b_q_sqrt a_fr_add", 3.9)
lesson("Kuadrat $(x+p)^2$ punya suku tengah $2px$ dan konstanta $p^2$, jadi $p$ adalah setengah koefisien $x$. Tambahkan $p^2$ untuk melengkapi kuadratnya, lalu kurangi lagi supaya nilainya tetap.",
       r"x^2+bx=\left(x+\tfrac b2\right)^2-\left(\tfrac b2\right)^2",
       trap="Bagi dua dulu, baru kuadratkan.")
q(r"Isi titik-titik: $x^2 - #2*a#x + #c# = (x - #a#)^2 + \ldots$", "c-a*a",
  {"c+a*a": ("", "Kuadrat $(x-#a#)^2$ sudah membawa $+#a*a#$. Supaya konstantanya $#c#$, itu harus ditambah lagi atau dikurangi?"),
   "c": ("", "Coba $x=0$. Ruas kiri $#c#$. Ruas kanan sudah $#a*a#$ sebelum titik-titiknya diisi.")},
  steps=[S("Jabarkan kuadratnya", l="(x-#a#)^2 =", a="expand((x-a)**2)", skill="b_sq", ask="Konstanta apa yang dibawa oleh kuadrat itu?", why="Suku $x^2$ dan $x$ sudah cocok dengan ruas kiri."),
         S("Perbaiki konstantanya", l="#c#-#a*a# =", a="c-a*a", skill="a_neg_sub", ask="Berapa yang harus ditambahkan supaya konstantanya $#c#$?", why="Yang dibawa kuadrat itu $#a*a#$, yang dibutuhkan $#c#$.")],
  a="2..6", c="1..15", where="c!=a*a")
q(r"Berapa bilangan yang harus ditambahkan ke $x^2 + #b#x$ agar menjadi kuadrat sempurna?", "Rational(b*b,4)",
  {"Rational(b,2)": ("", "Setengahnya sudah benar. Itu bilangan di dalam kurung. Konstantanya kuadrat bilangan itu."),
   "b*b": ("", "Kamu mengkuadratkan koefisiennya langsung. Bilangan di dalam kurung hanya setengahnya.")},
  steps=[S("Ambil setengah koefisien", l="p =", a="Rational(b,2)", skill="b_fac_ps", ask="Bilangan apa yang dua kalinya $#b#$?", why="Pada $(x+p)^2$, koefisien $x$ adalah $2p$."),
         S("Kuadratkan", l="p^2 =", a="Rational(b*b,4)", skill="a_pow_frac", ask="Berapa konstanta pada $(x+p)^2$?", why=r"Hasilnya $x^2+#b#x+#Rational(b*b,4)#=\left(x+#Rational(b,2)#\right)^2$.")],
  b="3..16")

node("b_q_form", "Rumus kuadrat", "Quadratic formula", "b_q_sqrt b_eval_neg b_rad_simp a_fr_simp", 3.8)
lesson("Rumus ini adalah hasil melengkapkan kuadrat untuk $ax^2+bx+c=0$, jadi selalu bisa dipakai. Tulis dulu $a$, $b$, dan $c$ lengkap dengan tandanya.",
       r"x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}\quad(a\ne0)", ex=2,
       trap="Seluruh pembilang dibagi $2a$, termasuk $-b$.")
q(r"Selesaikan $x^2 - #2*a#x #+a*a-b# = 0$", ["a+sqrt(b)", "a-sqrt(b)"],
  {"-a+sqrt(b)": ("b_eval_neg", "Akarnya sudah benar. Di sini $b=-#2*a#$. Berapa $-b$?"),
   "a+2*sqrt(b)": ("a_fr_simp", r"Pembilangnya $#2*a#\pm2\sqrt{#b#}$. Hanya suku pertama yang kamu bagi $2$."),
   "2*a+2*sqrt(b)": ("", "Itu baru pembilangnya. Masih perlu dibagi $2a$, yaitu $2$.")},
  labels=["$x_1 =$", "$x_2 =$"], un=True, work=work(solve=("x", ["a+sqrt(b)", "a-sqrt(b)"])),
  steps=[S("Baca koefisiennya", "a=1,\\quad b=-#2*a#,\\quad c=#a*a-b#", skill="b_terms", ask="Berapa $a$, $b$, dan $c$ dengan tandanya?", why="Tanda yang salah di sini terbawa sampai akhir."),
         S("Hitung isi akar", l="b^2-4ac =", a="4*b", skill="b_eval_neg", ask="Berapa $b^2-4ac$?", why="$(-#2*a#)^2=#4*a*a#$, lalu dikurangi $4\\cdot(#a*a-b#)=#4*(a*a-b)#$."),
         S("Sederhanakan akarnya", l=r"\sqrt{#4*b#} =", a="2*sqrt(b)", skill="b_rad_simp", ask="Kuadrat sempurna mana yang bisa keluar?", why="$#4*b#=4\\cdot#b#$."),
         S("Ambil tanda tambah", l="x_1 =", a="a+sqrt(b)", skill="a_fr_simp", ask="Berapa hasilnya setelah pembilang dibagi $2$?", why=r"$\frac{#2*a#+2\sqrt{#b#}}{2}$. Kedua suku dibagi $2$."),
         S("Ambil tanda kurang", l="x_2 =", a="a-sqrt(b)", ask="Berapa penyelesaian yang satunya?", why="Hanya tanda di depan akar yang berbeda.")],
  a="1..5", b=[2, 3, 5, 6, 7, 10])
q(r"Selesaikan $#p#x^2 + #b*x# - #c# = 0$", ["(-b+sqrt(b*b+4*p*c))/(2*p)", "(-b-sqrt(b*b+4*p*c))/(2*p)"],
  {"(b+sqrt(b*b+4*p*c))/(2*p)": ("", "Isi akar dan penyebutnya sudah benar. Rumusnya mulai dengan $-b$, dan di sini $b=#b#$."),
   "Piecewise(((-b+sqrt(b*b-4*p*c))/(2*p), b*b>4*p*c),(nan,True))": ("a_neg_mul", r"Periksa isi akarnya. $c=-#c#$ negatif, jadi apa tanda $-4ac$?"),
   "(-b+sqrt(b*b+4*p*c))/2": ("", r"Pembilangnya sudah benar. Penyebutnya $2a$, dan di sini $a=#p#$.")},
  labels=["$x_1 =$", "$x_2 =$"], un=True, work=work(solve=("x", ["(-b+sqrt(b*b+4*p*c))/(2*p)", "(-b-sqrt(b*b+4*p*c))/(2*p)"])),
  steps=[S("Baca koefisiennya", "a=#p#,\\quad b=#b#,\\quad c=-#c#", skill="b_terms", ask="Berapa $a$, $b$, dan $c$ dengan tandanya?", why="Tanda kurang di depan $#c#$ menjadi milik $c$."),
         S("Hitung isi akar", l="b^2-4ac =", a="b*b+4*p*c", skill="b_eval_neg", ask="Berapa $b^2-4ac$?", why=r"$-4\cdot#p#\cdot(-#c#)=+#4*p*c#$."),
         S("Ambil tanda tambah", r"x_1=\frac{-#b#+\sqrt{#b*b+4*p*c#}}{#2*p#}", l="x_1 =", a="(-b+sqrt(b*b+4*p*c))/(2*p)", ask="Bagaimana rumusnya setelah diisi, dengan tanda tambah?", why="$#b*b+4*p*c#$ bukan kuadrat sempurna, jadi akarnya dibiarkan."),
         S("Ambil tanda kurang", r"x_2=\frac{-#b#-\sqrt{#b*b+4*p*c#}}{#2*p#}", l="x_2 =", a="(-b-sqrt(b*b+4*p*c))/(2*p)", ask="Berapa penyelesaian yang satunya?", why="Hanya tanda di depan akar yang berbeda.")],
  p="2..3", b=[1, 3, 5], c=[1, 2, 3], where="(b*b+4*p*c)**0.5%1!=0")

node("b_q_disc", "Diskriminan dan banyaknya akar", "Discriminant", "b_q_form", 3.9)
lesson("Diskriminan adalah isi akar pada rumus kuadrat. Kalau positif, tanda $\\pm$ memberi dua akar. Geser $c$ dan lihat kapan grafiknya memotong, menyentuh, atau tidak mencapai sumbu-$x$.",
       r"D=b^2-4ac:\quad D>0\text{ dua},\quad D=0\text{ satu},\quad D<0\text{ tidak ada akar real}",
       viz=dict(fns=["x**2-2*x+c"], x=(-3, 5), y=(-5, 5), sliders=[("c", -3, 4, .5, -1)]), ex=2,
       trap="Banyaknya akar ditentukan oleh tanda $D$, bukan oleh besarnya.")
mc(r"Berapa banyak akar real dari $x^2 + #b#x + #c# = 0$?", "#s:r[1]#",
   [("#s:r[2]#", "", "#s:r[4]# Di sini $D=#b*b#-#4*c#=#b*b-4*c#$."),
    ("#s:r[3]#", "", "#s:r[5]# Di sini $D=#b*b#-#4*c#=#b*b-4*c#$."),
    ("Tak hingga", "", "Setiap akar memberi satu faktor. Persamaan berderajat dua punya paling banyak dua.")],
   steps=[S("Hitung diskriminan", r"D=#b#^2-4\cdot1\cdot#c#=#b*b-4*c#", skill="b_eval", ask="Berapa $b^2-4ac$?", why="Akar real memerlukan isi akar yang tidak negatif."),
          S("Lihat tandanya", "#s:r[6]#", ask="Apa artinya untuk tanda $\\pm$ di rumus?", why="#s:r[7]#")],
   b="2..8", c="1..16", r=[
    (1, "Dua", "Satu", "Tidak ada", "Satu akar muncul kalau $D=0$.", "Tidak ada akar real kalau $D$ negatif.", "D>0", "Akar dari $D$ bisa ditambahkan dan dikurangkan, dan hasilnya berbeda."),
    (0, "Satu", "Dua", "Tidak ada", "Dua akar muncul kalau $D$ positif.", "Tidak ada akar real kalau $D$ negatif.", "D=0", "Menambah atau mengurangi nol memberi hasil yang sama."),
    (-1, "Tidak ada", "Satu", "Dua", "Satu akar muncul kalau $D=0$.", "Dua akar muncul kalau $D$ positif.", "D<0", "Tidak ada bilangan real yang kuadratnya negatif.")], where="(b*b>4*c)-(b*b<4*c)==r[0]")
q(r"Berapa nilai positif $k$ agar $x^2 + kx + #a*a# = 0$ punya tepat satu akar real?", "2*a",
  {"a": ("", "Coba $k=#a#$: $D=#a*a#-#4*a*a#$ negatif, jadi tidak ada akar real."),
   "4*a": ("", "Coba $k=#4*a#$: $D=#16*a*a#-#4*a*a#$ positif, jadi ada dua akar."),
   "4*a*a": ("a_sqrt", "Itu nilai $k^2$. Berapa $k$?")},
  labels=["$k =$"],
  steps=[S("Tulis syaratnya", r"D=k^2-4\cdot1\cdot#a*a#=0", ask="Berapa diskriminan harus bernilai supaya akarnya hanya satu?", why="Tanda $\\pm$ baru tidak berpengaruh kalau yang ditambahkan nol."),
         S("Sendirikan kuadratnya", l="k^2 =", a="4*a*a", skill="b_eq1", ask="Berapa $k^2$?", why=r"$4\cdot#a*a#=#4*a*a#$."),
         S("Ambil akar positif", l="k =", a="2*a", skill="b_q_sqrt", ask="Berapa $k$ yang positif?", why="Persamaannya menjadi $(x+#a#)^2=0$.")],
  a="2..12")

node("b_q_sub", "Persamaan berbentuk kuadrat", "Equations quadratic in form", "b_q_fac b_exp_pow b_q_sqrt", 4.2)
lesson("Kalau yang muncul hanya $x^4$ dan $x^2$, beri nama $u=x^2$. Persamaannya menjadi kuadrat biasa dalam $u$. Setelah $u$ ketemu, kembali ke $x$.",
       r"x^4-5x^2+4=0\ \xrightarrow{\ u=x^2\ }\ u^2-5u+4=0", ex=2,
       trap="$u=x^2$ tidak bisa negatif. Nilai $u$ yang negatif tidak memberi $x$ real.")
q(r"Berapa banyak penyelesaian real dari $#expand((x**2-a)*(x**2-b))# = 0$?", "n",
  {"Piecewise((2,n>3),(nan,True))": ("b_q_sqrt", "Itu banyaknya nilai $u=x^2$. Setiap $u$ yang positif memberi berapa $x$?"),
   "Piecewise((4,n<4),(nan,True))": ("", "Kamu menghitung dua $x$ untuk setiap $u$. Salah satu $u$ negatif. Adakah $x$ real yang kuadratnya negatif?"),
   "Piecewise((2,Eq(n,0)),(nan,True))": ("", "Itu banyaknya nilai $u$. Keduanya negatif. Adakah $x$ real yang kuadratnya negatif?"),
   "Piecewise((1,Eq(n,2)),(nan,True))": ("b_q_sqrt", "Memang hanya satu nilai $u$ yang bisa dipakai. $x^2=#b#$ punya berapa penyelesaian?")},
  steps=[S("Misalkan u", "u=x^2:\\quad #expand((u-a)*(u-b))#=0", skill="b_exp_pow", ask="Apa yang bisa diberi nama supaya persamaannya kuadrat?", why="$x^4=(x^2)^2=u^2$."),
         S("Selesaikan untuk u", r"(u#+-a#)(u#+-b#)=0\ \Rightarrow\ u=#a#\text{ atau }u=#b#", skill="b_q_fac", ask="Berapa saja nilai $u$?", why="Kuadrat dalam $u$ difaktorkan seperti biasa."),
         S("Hitung x untuk setiap u", r"\text{banyaknya }x=#n#", a="n", skill="b_q_sqrt", ask="Setiap nilai $u$ memberi berapa $x$ real?", why="$u$ positif memberi dua $x$, dan $u$ negatif tidak memberi satu pun.")],
  a=[-9, -4, -2, -1, 1, 2, 3, 4, 9], b=[-5, -3, 1, 2, 4, 5, 7, 9, 16, 25], where="a<b", let={"n": "2+sign(a)+sign(b)", "w": "Piecewise((2,n>3),(4,True))"})
q(r"Selesaikan $u^2 - #a+b#u + #a*b# = 0$ dengan $u = x^2$. Berapa $x$ positif yang terbesar?", "sqrt(b)",
  {"b": ("", "Itu nilai $u$ yang terbesar. Yang ditanya $x$, dan $u=x^2$."),
   "sqrt(a)": ("", "Itu $x$ positif dari $u=#a#$. Nilai $u$ yang satunya memberi $x$ yang lebih besar.")},
  steps=[S("Selesaikan untuk u", r"(u-#a#)(u-#b#)=0\ \Rightarrow\ u=#a#\text{ atau }u=#b#", skill="b_q_fac", ask="Berapa saja nilai $u$?", why="Dua bilangan dengan hasil kali $#a*b#$ dan jumlah $#a+b#$."),
         S("Ambil u terbesar", l="x^2 =", a="b", ask="Nilai $u$ mana yang memberi $x$ terbesar?", why="Untuk $x$ positif, $x$ yang lebih besar punya kuadrat yang lebih besar."),
         S("Kembali ke x", l="x =", a="sqrt(b)", skill="b_q_sqrt", ask="Berapa $x$ yang positif?", why="Penyelesaian lengkapnya masih memuat lawan setiap $x$.")],
  a=[1, 2, 3, 4, 5], b=[9, 16, 25, 36, 49])

node("b_q_words", "Soal cerita persamaan kuadrat", "Quadratic word problems", "b_q_fac b_words_eq", 4.0)
lesson("Beri nama yang ditanya, lalu susun persamaannya dari kalimat soal. Persamaan kuadrat bisa memberi dua akar. Pilih yang masuk akal untuk situasinya.",
       r"x(x+2)=24\ \Rightarrow\ (x-4)(x+6)=0\ \Rightarrow\ x=4",
       trap="Panjang tidak bisa negatif, jadi akar negatifnya dibuang.")
q(r"Panjang sebuah persegi panjang $#d#$ m lebih dari lebarnya, dan luasnya $#w*(w+d)#\ \text{m}^2$. Berapa meter lebarnya?", "w",
  {"w+d": ("", "Itu panjangnya. Yang ditanya lebarnya."),
   "-w-d": ("", "Itu memang akar persamaannya. Bisakah lebar bernilai negatif?")},
  work=work(solve=("x", ["w", "-w-d"])),
  steps=[S("Beri nama", r"\text{lebar}=x,\quad\text{panjang}=x+#d#", skill="b_words", ask="Kalau lebarnya $x$, berapa panjangnya?", why="Yang ditanya diberi nama $x$."),
         S("Susun persamaan", "x(x+#d#)=#w*(w+d)#", skill="b_words_eq", ask="Bagaimana luasnya ditulis dengan $x$?", why="Luas adalah lebar kali panjang."),
         S("Nolkan dan faktorkan", "x^2+#d*x#-#w*(w+d)#=(x-#w#)(x+#w+d#)=0", skill="b_q_fac", ask="Dua bilangan mana yang hasil kalinya $-#w*(w+d)#$ dan selisihnya $#d#$?", why="Kurung dibuka dulu, lalu semua suku dikumpulkan di satu ruas."),
         S("Pilih akar yang mungkin", "x=#w#", a="w", ask="Akar mana yang bisa menjadi lebar?", why="Cek: $#w#\\cdot#w+d#=#w*(w+d)#$.")],
  w="3..9", d="1..6")

# ---------- pecahan aljabar ----------
node("b_rat_undef", "Kapan pecahan aljabar tidak terdefinisi", "When a rational expression is undefined", "a_zero b_zero", 3.2)
lesson("Pecahan tidak punya nilai saat penyebutnya nol. Jadi lihat penyebutnya saja, lalu cari $x$ yang membuatnya nol.",
       r"\frac{x+2}{x-5}\ \text{tidak terdefinisi saat }x-5=0",
       trap="Pembilang yang nol tidak masalah. Pecahannya hanya bernilai nol.")
q(r"Untuk $x$ berapa $\dfrac{x + #a#}{x - #b#}$ tidak terdefinisi?", "b",
  {"-a": ("", "Di sana pembilangnya nol, jadi pecahannya bernilai $0$. Bagian mana yang tidak boleh nol?"),
   "-b": ("b_eq1", "Penyebutnya sudah kamu lihat. Masukkan $x=-#b#$: hasilnya $-#2*b#$, bukan nol."),
   "0": ("", r"Coba masukkan $x=0$: pecahannya $\frac{#a#}{-#b#}$, dan itu ada nilainya.")},
  labels=["$x =$"],
  steps=[S("Nolkan penyebutnya", "x-#b#=0", skill="a_zero", ask="Bagian mana yang tidak boleh bernilai nol?", why="Tidak ada bilangan yang dikali $0$ menghasilkan pembilang yang bukan nol."),
         S("Selesaikan", l="x =", a="b", skill="b_eq1", ask="Berapa $x$ yang membuat penyebutnya nol?", why="Pembilangnya di sana $#a+b#$, jadi pecahannya memang tidak punya nilai.")],
  a="2..7", b="1..8", where="a!=b")

node("b_rat_simp", "Menyederhanakan pecahan aljabar", "Simplifying rational expressions", "b_fac_tri b_fac_ds a_fr_simp b_rat_undef", 3.6)
lesson("Faktorkan dulu pembilang dan penyebutnya. Faktor yang sama di atas dan di bawah hasil baginya $1$, jadi boleh dicoret.",
       r"\frac{(x-a)(x+b)}{(x-a)(x+c)}=\frac{x+b}{x+c}\quad(x\ne a)", ex=2,
       trap="Yang dicoret harus faktor. Selama masih ada tanda tambah di luar kurung, belum boleh dicoret.")
q(r"Sederhanakan $\dfrac{x^2 - #a*a#}{x - #a#}$", "x+a",
  {"x-a": ("b_fac_ds", "Kurung $x-#a#$ sudah habis dicoret dengan penyebut. Kurung mana yang tersisa?"),
   "x-a**2": ("b_rat_cancel", "Kamu mencoret $x$ dengan $x$ di antara suku. Faktorkan dulu pembilangnya.")},
  steps=[S("Faktorkan pembilang", l="x^2-#a*a# =", a="(x-a)*(x+a)", skill="b_fac_ds", ask="Pola apa yang cocok untuk pembilangnya?", why="$#a*a#$ adalah kuadrat $#a#$."),
         S("Coret faktor bersama", l=r"\frac{x^2-#a*a#}{x-#a#} =", a="x+a", skill="a_fr_simp", ask="Faktor mana yang ada di atas dan di bawah?", why=r"$x-#a#$ dibagi dirinya sendiri adalah $1$, asalkan $x\ne#a#$.")],
  a="2..12")
q(r"Sederhanakan $\dfrac{#expand((x-a)*(x+b))#}{#expand((x-a)*(x+c))#}$", "(x+b)/(x+c)",
  {"Rational(b,c)": ("b_rat_cancel", r"Dari $\frac{x+#b#}{x+#c#}$ kamu mencoret $x$. Di sana $x$ hanya suku, bukan faktor."),
   "(x+c)/(x+b)": ("", "Faktornya sudah benar, tetapi pembilang dan penyebutnya tertukar.")},
  form="single",
  steps=[S("Faktorkan pembilang", l="#expand((x-a)*(x+b))# =", a="(x-a)*(x+b)", skill="b_fac_tri", ask="Apa faktor pembilangnya?", why="Hasil kali kedua bilangannya $-#a*b#$, jumlahnya $#b-a#$."),
         S("Faktorkan penyebut", l="#expand((x-a)*(x+c))# =", a="(x-a)*(x+c)", skill="b_fac_tri", ask="Apa faktor penyebutnya?", why="Hasil kali kedua bilangannya $-#a*c#$, jumlahnya $#c-a#$."),
         S("Coret faktor bersama", a="(x+b)/(x+c)", skill="a_fr_simp", ask="Faktor mana yang ada di atas dan di bawah?", why=r"Setelah $x-#a#$ dicoret, tidak ada faktor bersama lagi. Syarat $x\ne#a#$ tetap berlaku.")],
  a="1..5", b="2..5", c="1..6", where="b!=c")

node("b_rat_cancel", "Mencoret faktor, bukan suku", "Cancel factors, not terms", "a_fr_simp b_unlike", 3.3)
lesson("Mencoret berarti membagi pembilang dan penyebut dengan bilangan yang sama. Itu hanya bisa kalau bilangan tersebut mengalikan seluruh pembilang dan seluruh penyebut.",
       r"\frac{3x}{3}=x,\qquad\frac{x+3}{3}=\frac x3+1",
       trap=r"Kalau ragu, coba angka. $\frac{2+3}{3}=\frac53$, bukan $2$.")
mc(r"$\dfrac{x + #a#}{#a#}$ sama dengan", r"$\dfrac{x}{#a#} + 1$",
   [("$x$", "", "Coba $x=0$. Bentuk awal bernilai $1$, pilihan ini $0$."),
    ("$x + 1$", "", r"$\frac{#a#}{#a#}=1$ sudah benar. $x$ juga harus dibagi $#a#$."),
    ("$x + #a#$", "", "Coba $x=0$. Bentuk awal bernilai $1$, pilihan ini $#a#$.")],
   msg=r"Seluruh pembilang dibagi $#a#$, jadi setiap suku ikut dibagi: $\frac{x}{#a#}+\frac{#a#}{#a#}$.",
   a="2..25")
mc(r"Mana yang boleh disederhanakan dengan mencoret $x$?", r"$\dfrac{x(x + #a#)}{x}$",
   [(r"$\dfrac{x + #a#}{x}$", "", "Di pembilang, $x$ hanya mengalikan dirinya sendiri. Bisakah $#a#$ dibagi $x$ sampai habis?"),
    (r"$\dfrac{x}{x + #a#}$", "", r"Coba $x=#a#$. Nilainya $\frac12$. Kalau $x$ dicoret, hasilnya $\frac{1}{1+#a#}$."),
    (r"$\dfrac{x + #a#}{x + #b#}$", "", r"Coba $x=1$. Nilainya $\frac{#1+a#}{#1+b#}$, sedangkan setelah dicoret $\frac{#a#}{#b#}$. Apakah sama?")],
   msg=r"Hanya di sini $x$ mengalikan seluruh pembilang dan juga seluruh penyebut. Hasilnya $x+#a#$ untuk $x\ne0$.",
   a="2..8", b="6..13")

node("b_rat_opp", "Faktor yang berlawanan tanda", "Opposite factors", "b_dist_neg a_neg_div b_fac_gcf", 3.6)
lesson("$5-x$ dan $x-5$ selalu berlawanan. Saat $x=3$ nilainya $2$ dan $-2$. Keluarkan $-1$ dari salah satunya, maka kedua kurung menjadi sama.",
       r"a-x=-(x-a),\qquad\frac{a-x}{x-a}=-1", ex=2,
       trap="Hasil baginya $-1$. Jangan lupa membawa tanda minus itu ke hasil akhir.")
q(r"Sederhanakan $\dfrac{#a# - x}{x - #a#}$", "-1",
  {"1": ("", r"Coba $x=0$. Pecahannya $\frac{#a#}{-#a#}$. Berapa nilainya?"),
   "0": ("", "Pembilang dan penyebutnya saling meniadakan dengan pembagian, bukan pengurangan. Coba $x=0$.")},
  steps=[S("Keluarkan tanda minus", "#a#-x=-(x-#a#)", skill="b_dist_neg", ask="Bagaimana menulis pembilang supaya mirip penyebutnya?", why="Kalau kurungnya dibuka kembali, hasilnya $-x+#a#$."),
         S("Coret", r"\frac{-(x-#a#)}{x-#a#}=-1", a="-1", skill="a_fr_simp", ask="Apa yang tersisa setelah kurung yang sama dicoret?", why=r"Pengali $-1$ tetap ada. Ini berlaku untuk $x\ne#a#$.")],
  a="2..25")
q(r"Sederhanakan $\dfrac{x^2 - #a*a#}{#a# - x}$", "-x-a",
  {"x+a": ("", r"Kurungnya sudah benar. Coba $x=0$: $\frac{-#a*a#}{#a#}=-#a#$. Bagaimana tandanya?"),
   "a-x": ("b_fac_ds", "Tanda minusnya sudah kamu perhatikan. Kurung mana yang tersisa setelah $x-#a#$ dicoret?")},
  steps=[S("Faktorkan pembilang", l="x^2-#a*a# =", a="(x-a)*(x+a)", skill="b_fac_ds", ask="Apa faktor pembilangnya?", why="Ini selisih dua kuadrat."),
         S("Samakan penyebutnya", "#a#-x=-(x-#a#)", ask="Bagaimana menulis penyebut supaya mirip salah satu kurung?", why="Kedua selisih itu berlawanan."),
         S("Coret", r"\frac{(x-#a#)(x+#a#)}{-(x-#a#)}=-(x+#a#)", a="-x-a", skill="a_neg_div", ask="Apa yang tersisa, dan apa tandanya?", why="Membagi dengan $-1$ membalik tanda seluruh hasilnya.")],
  a="2..12")

node("b_rat_mul", "Mengalikan dan membagi pecahan aljabar", "Multiplying and dividing rational expressions", "b_rat_simp a_fr_div", 3.8)
lesson("Membagi dengan pecahan sama dengan mengalikan dengan kebalikannya. Faktorkan dulu semuanya sebelum mengalikan, supaya faktor yang sama bisa dicoret.",
       r"\frac AB\div\frac CD=\frac AB\cdot\frac DC",
       trap="Yang dibalik hanya pecahan pembaginya.")
q(r"Sederhanakan $\dfrac{x^2 - #a*a#}{x} \div \dfrac{x + #a#}{x^2}$", "x*(x-a)",
  {"(x-a)*(x+a)**2/x**3": ("a_fr_div", "Kamu mengalikan langsung. Pecahan kedua harus dibalik dulu."),
   "x*(x+a)": ("b_fac_ds", "Pangkat $x$ sudah benar. Kurung $x+#a#$ sudah habis dicoret. Kurung mana yang tersisa?"),
   "(x-a)/x": ("b_exp_quot", r"Kurungnya sudah benar. Setelah dibalik, ada $\frac{x^2}{x}$. Di mana $x$ yang tersisa?")},
  steps=[S("Balik pembaginya", r"\frac{x^2-#a*a#}{x}\cdot\frac{x^2}{x+#a#}", skill="a_fr_div", ask="Bagaimana pembagian ini ditulis sebagai perkalian?", why="Membagi dengan $C/D$ sama dengan mengalikan dengan $D/C$."),
         S("Faktorkan", r"\frac{(x-#a#)(x+#a#)\cdot x^2}{x(x+#a#)}", skill="b_fac_ds", ask="Bagian mana yang masih bisa difaktorkan?", why="Setelah semuanya berupa faktor, yang sama langsung terlihat."),
         S("Coret", "x(x-#a#)", a="x*(x-a)", skill="b_rat_simp", ask="Faktor apa saja yang habis?", why="$x+#a#$ habis, dan satu $x$ dari $x^2$ juga habis.")],
  a="2..12")

node("b_rat_add1", "Menjumlah pecahan aljabar berpenyebut sama", "Adding rational expressions, same denominator", "b_dist_sub a_fr_add1", 3.3)
lesson("Penyebutnya sudah sama, jadi cukup gabungkan pembilangnya. Beri kurung pada pembilang yang dikurangkan, karena tanda minus mengenai seluruhnya.",
       r"\frac{A}{C}-\frac{B}{C}=\frac{A-(B)}{C}",
       trap="Garis pecahan bekerja seperti kurung. Kurung itu harus muncul saat kedua pembilang digabung.")
q(r"Sederhanakan $\dfrac{#a#x}{x + #c#} - \dfrac{x - #b#}{x + #c#}$", "((a-1)*x+b)/(x+c)",
  {"((a-1)*x-b)/(x+c)": ("b_dist_neg", "Suku $x$ sudah benar. Tanda minus juga mengenai $-#b#$."),
   "((a+1)*x-b)/(x+c)": ("", "Itu hasil menjumlahkan. Operasi di antara kedua pecahan adalah pengurangan."),
   "((a-1)*x+b)/(2*x+2*c)": ("a_fr_add1", "Pembilangnya sudah benar. Apakah penyebut ikut dijumlahkan?")},
  form="single",
  steps=[S("Gabungkan pembilangnya", r"\frac{#a#x-(x-#b#)}{x+#c#}", skill="a_fr_add1", ask="Bagaimana kedua pembilang ditulis di atas satu garis?", why="Kurung menjaga supaya kedua suku dikurangkan."),
         S("Buka kurung", l="#a#x-(x-#b#) =", a="(a-1)*x+b", skill="b_dist_sub", ask="Berapa pembilangnya setelah disederhanakan?", why="$-(x-#b#)=-x+#b#$."),
         S("Tulis hasilnya", a="((a-1)*x+b)/(x+c)", ask="Seperti apa pecahan akhirnya?", why="Pembilang dan penyebut tidak punya faktor bersama.")],
  a="3..6", b="2..7", c="1..5", where="b!=(a-1)*c")

node("b_rat_add", "Menjumlah pecahan aljabar berbeda penyebut", "Adding rational expressions", "b_rat_add1 a_fr_add b_foil", 3.9)
lesson("Kalikan atas dan bawah setiap pecahan dengan faktor penyebut yang belum dimilikinya. Setelah penyebutnya sama, gabungkan pembilangnya.",
       r"\frac1x+\frac{2}{x+3}=\frac{x+3}{x(x+3)}+\frac{2x}{x(x+3)}=\frac{3x+3}{x(x+3)}", ex=2,
       trap=r"Penyebut tidak dijumlahkan. $\frac12+\frac12=1$, bukan $\frac24$.")
q(r"Jadikan satu pecahan: $\dfrac{1}{x} + \dfrac{#a#}{x + #b#}$", "((a+1)*x+b)/(x*(x+b))",
  {"(a+1)/(2*x+b)": ("a_fr_add", "Kamu menjumlahkan pembilang dan penyebutnya terpisah. Samakan dulu penyebutnya."),
   "(1+a)/(x*(x+b))": ("a_fr_add", "Penyebutnya sudah benar. Saat penyebut dikalikan, pembilangnya harus ikut dikalikan."),
   "Piecewise((((a+1)*x+a*b)/(x*(x+b)), Ne(a,1)),(nan,True))": ("", r"Penyebutnya sudah benar. Pembilangnya tertukar: $\frac1x$ kekurangan faktor $x+#b#$, bukan $x$.")},
  form="single",
  steps=[S("Samakan penyebut", r"\frac{x+#b#}{x(x+#b#)}+\frac{#a*x#}{x(x+#b#)}", skill="a_fr_equiv", ask="Faktor apa yang belum ada di setiap penyebut?", why="Pecahan pertama belum punya $x+#b#$, pecahan kedua belum punya $x$."),
         S("Gabungkan pembilangnya", l="(x+#b#)+#a*x# =", a="(a+1)*x+b", skill="b_like", ask="Berapa jumlah kedua pembilang?", why="Suku $x$ digabung dengan suku $x$."),
         S("Tulis hasilnya", a="((a+1)*x+b)/(x*(x+b))", skill="b_rat_add1", ask="Seperti apa pecahan akhirnya?", why="Penyebutnya boleh dibiarkan dalam bentuk faktor.")],
  a="1..5", b="2..7")
q(r"Jadikan satu pecahan: $\dfrac{#p#}{x + h} - \dfrac{#p#}{x}$", "-p*h/(x*(x+h))",
  {"p*h/(x*(x+h))": ("b_dist_sub", "Besarnya sudah benar. Pembilangnya $#p*x#-(#p*x#+#p*h#)$. Apa tanda yang tersisa?"),
   "0": ("a_fr_add", "Pembilangnya memang sama, tetapi penyebutnya berbeda. Coba $x=1$ dan $h=1$.")},
  form="single",
  steps=[S("Samakan penyebut", r"\frac{#p*x#}{x(x+h)}-\frac{#p#(x+h)}{x(x+h)}", skill="a_fr_equiv", ask="Faktor apa yang belum ada di setiap penyebut?", why="Pecahan pertama belum punya $x$, pecahan kedua belum punya $x+h$."),
         S("Kurangkan pembilangnya", l="#p*x#-#p#(x+h) =", a="-p*h", skill="b_dist_sub", ask="Berapa selisih kedua pembilang?", why="Suku $x$ habis. Tanda minus tetap menempel pada $h$."),
         S("Tulis hasilnya", a="-p*h/(x*(x+h))", skill="b_rat_add1", ask="Seperti apa pecahan akhirnya?", why="Hasilnya negatif untuk $x$ dan $h$ positif, karena penyebut yang lebih besar membuat pecahannya lebih kecil.")],
  p="1..9")

node("b_rat_complex", "Pecahan aljabar bertingkat", "Complex rational expressions", "b_rat_add b_rat_mul a_fr_complex", 4.3)
lesson("Kerjakan bagian atas dulu sampai menjadi satu pecahan. Lalu bagi dengan bagian bawah, yang sama saja dengan mengalikan dengan kebalikannya. Bentuk ini muncul saat menurunkan $\\frac1x$ dari definisi.",
       r"\frac{\;\frac{A}{B}\;}{h}=\frac AB\cdot\frac1h=\frac{A}{Bh}", ex=2,
       trap="Jangan mencoret $h$ sebelum bagian atas menjadi satu pecahan.")
q(r"Sederhanakan $\dfrac{\frac{1}{x} - \frac{1}{#a#}}{x - #a#}$", "-1/(a*x)",
  {"1/(a*x)": ("b_rat_opp", "Tinggal tandanya. Pembilangnya $#a#-x$, penyebutnya $x-#a#$. Berapa hasil baginya?"),
   "-1": ("b_rat_add", r"$#a#-x$ dan $x-#a#$ memang memberi $-1$. Penyebut $#a*x#$ dari bagian atas masih ada."),
   "-(x-a)**2/(a*x)": ("a_fr_complex", "Bagian atasnya sudah benar. Kamu mengalikan dengan $x-#a#$, padahal seharusnya membagi.")},
  form="single",
  steps=[S("Gabungkan bagian atas", l=r"\frac1x-\frac{1}{#a#} =", a="(a-x)/(a*x)", skill="b_rat_add", ask="Berapa bagian atasnya sebagai satu pecahan?", why="Penyebut bersamanya $#a*x#$."),
         S("Bagi dengan bagian bawah", r"\frac{#a#-x}{#a*x#}\cdot\frac{1}{x-#a#}", skill="a_fr_complex", ask="Bagaimana pembagian ini ditulis sebagai perkalian?", why="Bagian bawahnya masuk ke penyebut."),
         S("Coret", l="", a="-1/(a*x)", skill="b_rat_opp", ask="Apa hasil bagi $#a#-x$ dengan $x-#a#$?", why="Keduanya berlawanan, jadi menyisakan $-1$.")],
  a="2..25")
q(r"Sederhanakan $\dfrac{\frac{#p#}{x+h} - \frac{#p#}{x}}{h}$", "-p/(x*(x+h))",
  {"p/(x*(x+h))": ("b_dist_sub", "Tinggal tandanya. Berapa $#p*x#-#p#(x+h)$?"),
   "-p*h**2/(x*(x+h))": ("a_fr_complex", "Bagian atasnya sudah benar. Kamu mengalikan dengan $h$, padahal seharusnya membagi."),
   "-p*h/(x*(x+h))": ("a_fr_complex", "Itu baru bagian atasnya. Pembagian dengan $h$ belum dikerjakan.")},
  form="single", work=work(vals={r"\frac{#p#}{x+h}-\frac{#p#}{x}": "-p*h/(x*(x+h))"}),
  steps=[S("Gabungkan bagian atas", l=r"\frac{#p#}{x+h}-\frac{#p#}{x} =", a="-p*h/(x*(x+h))", skill="b_rat_add", ask="Berapa bagian atasnya sebagai satu pecahan?", why="$#p*x#-#p#(x+h)=#-p*h#$."),
         S("Bagi dengan h", r"\frac{#-p*h#}{x(x+h)}\cdot\frac1h", skill="a_fr_complex", ask="Bagaimana membagi pecahan dengan $h$?", why=r"Membagi dengan $h$ sama dengan mengalikan dengan $\frac1h$."),
         S("Coret h", l="", a="-p/(x*(x+h))", skill="b_rat_cancel", ask="Faktor apa yang habis?", why="$h$ sekarang mengalikan seluruh pembilang dan seluruh penyebut. Setelah ini $h$ boleh menuju nol.")],
  p="1..9")

node("b_rat_split", "Memecah pembilang", "Splitting the numerator", "b_rat_cancel b_exp_quot", 3.5)
lesson("Penyebut membagi seluruh pembilang, jadi setiap suku di atas boleh dibagi sendiri-sendiri. Dengan begitu satu pecahan yang rumit menjadi beberapa suku sederhana.",
       r"\frac{A+B}{C}=\frac AC+\frac BC",
       trap=r"Penyebut tidak bisa dipecah. $\frac{6}{1+2}=2$, tetapi $\frac61+\frac62=9$.")
mc(r"$\dfrac{x^2 + #a#}{x}$ sama dengan", r"$x + \dfrac{#a#}{x}$",
   [("$x + #a#$", "", r"$\frac{x^2}{x}=x$ sudah benar. $#a#$ juga harus dibagi $x$."),
    ("$x^2 + #a#$", "", "Itu pembilangnya saja. Coba $x=2$. Apakah nilainya sama?"),
    (r"$1 + \dfrac{#a#}{x}$", "b_exp_quot", r"Suku kedua sudah benar. Berapa $\frac{x^2}{x}$?")],
   steps=[S("Pecah pembilangnya", r"\frac{x^2}{x}+\frac{#a#}{x}", ask="Bagaimana setiap suku di atas dibagi?", why="Kedua suku memakai penyebut yang sama."),
          S("Sederhanakan", r"x+\frac{#a#}{x}", skill="b_exp_quot", ask="Suku mana yang masih bisa disederhanakan?", why="Hanya suku pertama yang punya faktor $x$.")],
   a="2..25")
mc(r"Mana yang BENAR?", r"$\dfrac{x + #a#}{x} = 1 + \dfrac{#a#}{x}$",
   [(r"$\dfrac{x}{x + #a#} = 1 + \dfrac{x}{#a#}$", "", r"Coba $x=#a#$. Ruas kiri $\frac12$, ruas kanan $2$. Yang dipecah di sini penyebutnya."),
    (r"$\dfrac{#a#}{x + #a#} = \dfrac{#a#}{x} + 1$", "", r"Coba $x=#a#$. Ruas kiri $\frac12$, ruas kanan $2$. Yang dipecah di sini penyebutnya."),
    (r"$\dfrac{x + #a#}{x} = #a#$", "b_rat_cancel", "Coba $x=1$. Ruas kiri $#1+a#$, ruas kanan $#a#$.")],
   msg=r"Pembilangnya yang dipecah: $\frac xx+\frac{#a#}{x}$, dan $\frac xx=1$.",
   a="2..25")

node("b_rat_eq", "Persamaan pecahan aljabar", "Rational equations", "b_rat_add b_eq_frac b_q_fac", 4.1)
lesson("Kalikan kedua ruas dengan semua penyebutnya supaya pecahannya hilang. Setelah selesai, periksa jawabannya: yang membuat penyebut nol harus dibuang.",
       r"\frac Ax=\frac{B}{x+c}\ \Rightarrow\ A(x+c)=Bx",
       trap="Jawaban yang membuat penyebut nol bukan penyelesaian, walaupun hitungannya benar.")
q(r"Selesaikan $\dfrac{#a#}{x} = \dfrac{#b#}{x + #c#}$", "Rational(a*c,b-a)",
  {"-Rational(a*c,b-a)": ("b_eq_both", "Besarnya sudah benar. Setelah suku $x$ dikumpulkan di satu ruas, periksa lagi tandanya."),
   "Rational(c,b-a)": ("b_dist", "Saat mengalikan silang, $#a#$ mengalikan seluruh $x+#c#$, termasuk $#c#$."),
   "Piecewise((a*c, Abs(b-a)>1),(nan,True))": ("b_eq1", "Itu nilai $#b-a#x$. Masih perlu dibagi.")},
  labels=["$x =$"], work=work(solve=("x", ["Rational(a*c,b-a)"])),
  steps=[S("Kalikan silang", "#a#(x+#c#)=#b*x#", skill="b_eq_frac", ask="Apa yang tersisa kalau kedua ruas dikali $x(x+#c#)$?", why="Di setiap ruas, satu penyebut habis dan yang lain menjadi pengali."),
         S("Buka kurung", "#a*x#+#a*c#=#b*x#", skill="b_dist", ask="Berapa $#a#$ kali isi kurung?", why="$#a#$ mengenai kedua suku."),
         S("Kumpulkan suku x", "#a*c#=#(b-a)*x#", skill="b_eq_both", ask="Suku $x$ mana yang dikurangkan dari kedua ruas?", why="Dengan mengurangi $#a*x#$, suku $x$ hanya ada di kanan."),
         S("Selesaikan dan periksa", l="x =", a="Rational(a*c,b-a)", skill="b_rat_undef", ask="Berapa $x$, dan apakah kedua penyebut tidak nol?", why="Di sini $x$ dan $x+#c#$ keduanya tidak nol, jadi jawabannya sah.")],
  a="2..6", b="1..9", c="1..8", where="a!=b and a*c%(b-a)==0")
mc(r"Penyelesaian $\dfrac{x}{x - #a#} = \dfrac{#a#}{x - #a#}$ adalah", "Tidak ada",
   [("$x = #a#$", "b_rat_undef", "Hitungannya memang memberi $#a#$. Masukkan ke penyebutnya. Berapa nilainya?"),
    ("$x = 0$", "", "Masukkan $x=0$. Ruas kiri $0$, ruas kanan $-1$."),
    ("Semua bilangan real", "", "Coba $x=0$. Ruas kiri $0$, ruas kanan $-1$.")],
   steps=[S("Hilangkan penyebut", "x=#a#", skill="b_eq_frac", ask="Apa yang tersisa kalau kedua ruas dikali $x-#a#$?", why="Perkalian ini hanya sah kalau $x-#a#$ tidak nol."),
          S("Periksa penyebutnya", "x-#a#=#a#-#a#=0", skill="b_rat_undef", ask="Berapa penyebutnya untuk nilai $x$ itu?", why="Satu-satunya calon jawaban membuat pecahannya tidak terdefinisi, jadi tidak ada penyelesaian.")],
   a="2..25")

node("b_rad_eq", "Persamaan bentuk akar", "Radical equations", "b_sq b_q_fac b_eq_sol", 4.1)
lesson("Sendirikan akarnya, lalu kuadratkan kedua ruas. Karena $3^2$ dan $(-3)^2$ sama, pengkuadratan bisa menambah jawaban palsu. Jadi periksa setiap jawaban di persamaan awal.",
       r"\sqrt A=B\ \Rightarrow\ A=B^2,\ \text{lalu periksa }B\ge0", ex=2,
       trap="Yang dikuadratkan adalah seluruh ruas, bukan suku demi suku.")
q(r"Selesaikan $\sqrt{x + #a#} = #b#$", "b*b-a",
  {"b-a": ("", "Akarnya kamu hapus, tetapi ruas kanan belum dikuadratkan."),
   "b*b+a": ("b_eq1", "Kuadratnya sudah benar: $x+#a#=#b*b#$. Apa yang membatalkan $+#a#$?"),
   "b*b": ("b_eq1", "Itu nilai $x+#a#$. Yang ditanya $x$.")},
  labels=["$x =$"],
  steps=[S("Kuadratkan kedua ruas", l="x+#a# =", a="b*b", ask="Operasi apa yang membatalkan akar?", why="Kedua ruas positif, jadi pengkuadratan tidak menambah jawaban."),
         S("Selesaikan", l="x =", a="b*b-a", skill="b_eq1", ask="Berapa $x$?", why=r"Cek: $\sqrt{#b*b-a#+#a#}=\sqrt{#b*b#}=#b#$.")],
  a="2..9", b="4..7")
q(r"Selesaikan $\sqrt{x + #a#} = x$. Berapa $x$ yang benar-benar memenuhi?", "s",
  {"1-s": ("b_eq_sol", "Itu memang akar persamaan kuadratnya. Masukkan ke persamaan awal: ruas kiri $#s-1#$, ruas kanan $#1-s#$."),
   "Piecewise((a, Ne(a,s)),(nan,True))": ("", r"Coba masukkan. $\sqrt{#a#+#a#}$ tidak sama dengan $#a#$. Kuadratkan dulu kedua ruas.")},
  labels=["$x =$"],
  steps=[S("Kuadratkan kedua ruas", "x+#a#=x^2", ask="Seperti apa persamaannya tanpa akar?", why="Ruas kanan bisa negatif, jadi jawaban palsu mungkin muncul."),
         S("Faktorkan", "x^2-x-#a#=(x-#s#)(x+#s-1#)=0", skill="b_q_fac", ask="Dua bilangan mana yang hasil kalinya $-#a#$ dan jumlahnya $-1$?", why="Semua suku dikumpulkan di satu ruas dulu."),
         S("Periksa di persamaan awal", l="x =", a="s", skill="b_eq_sol", ask="Akar mana yang membuat ruas kanan tidak negatif?", why=r"Untuk $x=#s#$: $\sqrt{#s*s#}=#s#$. Untuk $x=#1-s#$, akar tidak mungkin negatif.")],
  s="2..9", let={"a": "s*s-s"})

# ---------- pembagian polinom ----------
node("b_pdiv", "Pembagian polinom bersusun", "Polynomial long division", "b_polymul a_divlong b_exp_quot", 4.0)
lesson("Caranya sama dengan pembagian bersusun biasa. Bagi suku tertinggi, kalikan kembali dengan pembagi, kurangkan, lalu ulangi dengan sisanya.",
       r"p(x)=(x-a)\,q(x)+\text{sisa}",
       trap="Saat mengurangkan, semua tanda suku yang dikurangkan berbalik.")
q(r"Berapa hasil bagi $#expand((x-a)*(x**2+b*x+c))#$ oleh $x - #a#$?", "x**2+b*x+c",
  {"x**2+(b-2*a)*x+c-2*a*b+2*a*a": ("b_poly_add", "Suku pertama sudah benar. Pada pengurangan pertama ada $#(b-a)*x**2#-(#-a*x**2#)$. Apa tanda yang kedua?"),
   "x**2+b*x": ("", "Sejauh ini sudah benar. Sisanya masih $#c*x-a*c#$, dan itu masih bisa dibagi.")},
  work=work(vals={r"x^2(x-#a#)": "x**3-a*x**2", r"#b#x(x-#a#)": "b*x**2-a*b*x"}),
  steps=[S("Bagi suku tertinggi", l=r"x^3\div x =", a="x**2", skill="b_exp_quot", ask="Berapa kali $x$ masuk ke suku tertinggi?", why="Suku lain di pembagi diurus saat mengalikan kembali."),
         S("Kalikan dan kurangkan", l=r"\text{sisa}_1 =", a="b*x**2+(c-a*b)*x-a*c", skill="b_poly_add", ask="Apa yang tersisa setelah $x^2(x-#a#)$ dikurangkan?", why="$x^2(x-#a#)=#x**3-a*x**2#$. Suku $x^3$ habis."),
         S("Ulangi", r"#b#x^2\div x=#b#x,\quad\text{sisa}_2=#c*x-a*c#", ask="Berapa suku berikutnya, dan apa sisanya?", why="Kurangkan $#b#x(x-#a#)=#b#x^2-#a*b#x$."),
         S("Ulangi sekali lagi", r"#c*x#\div x=#c#,\quad\text{sisa}_3=0", ask="Berapa suku terakhirnya?", why="$#c#(x-#a#)$ tepat menghabiskan sisanya."),
         S("Kumpulkan hasil baginya", a="x**2+b*x+c", ask="Suku apa saja yang sudah didapat?", why="Cek dengan mengalikannya kembali dengan $x-#a#$.")],
  a="1..3", b="2..4", c="1..5")

node("b_remainder", "Teorema sisa dan teorema faktor", "Remainder and factor theorems", "b_pdiv b_eval_neg b_zero", 4.2)
lesson("Tulis $p(x)=(x-a)q(x)+r$, lalu masukkan $x=a$. Kurungnya nol, jadi yang tersisa hanya $r$. Sisa pembagian bisa dihitung tanpa membagi.",
       r"p(a)=r,\qquad p(a)=0\ \Longleftrightarrow\ x-a\text{ faktor dari }p(x)",
       trap="Untuk pembagi $x+3$, nilai yang dimasukkan adalah $-3$.")
q(r"Berapa sisa pembagian $x^3 - #a#x + #b#$ oleh $x + #c#$?", "-c**3+a*c+b",
  {"c**3-a*c+b": ("", "Kamu memasukkan $x=#c#$. Nilai mana yang membuat $x+#c#$ nol?"),
   "c**3+a*c+b": ("a_pow_neg", "Dua suku terakhir sudah benar. Apa tanda $(-#c#)^3$?"),
   "-c**3-a*c+b": ("a_neg_mul", "Pangkat tiganya sudah benar. Apa tanda $-#a#$ kali $-#c#$?")},
  steps=[S("Nolkan pembaginya", l="x =", a="-c", skill="b_zero", ask="Nilai $x$ mana yang membuat pembaginya nol?", why="Di sana bagian yang memuat hasil bagi hilang."),
         S("Masukkan ke polinomnya", "p(-#c#)=(-#c#)^3-#a#(-#c#)+#b#", skill="b_eval_neg", ask="Bagaimana polinomnya setelah $x$ diganti?", why="Pakai kurung untuk bilangan negatif."),
         S("Hitung", l="p(-#c#) =", a="-c**3+a*c+b", skill="a_order_neg", ask="Berapa nilainya?", why="$-#c**3#+#a*c#+#b#$.")],
  a="2..5", b="1..9", c="1..3")
mc(r"Jika $p(#a#) = 0$ untuk polinom $p$, maka faktor dari $p(x)$ adalah", "$x - #a#$",
   [("$x + #a#$", "b_zero", "Faktornya harus nol saat $x=#a#$. Berapa $x+#a#$ di sana?"),
    ("$#a#x$", "", "Faktornya harus nol saat $x=#a#$. Berapa $#a#x$ di sana?"),
    ("$x^{#a#}$", "", "$x^{#a#}$ hanya nol di $x=0$. Di mana faktor yang dicari harus nol?")],
   msg="Sisa pembagian oleh $x-#a#$ adalah $p(#a#)=0$, jadi pembagiannya habis.",
   a="2..25")

node("b_poly_roots", "Mencari akar polinom derajat tiga", "Solving cubics with rational roots", "b_remainder b_q_fac", 4.5)
lesson("Kalau koefisiennya bulat dan koefisien depannya $1$, setiap akar bulat pasti membagi konstantanya. Coba pembagi itu satu per satu sampai ketemu satu akar. Setelah dibagi dengan faktornya, tinggal persamaan kuadrat.",
       r"p(a)=0\ \Rightarrow\ p(x)=(x-a)(x^2+\cdots)",
       trap="Coba juga pembagi yang negatif.")
q(r"Selesaikan $#expand((x-a)*(x-b)*(x+c))# = 0$", ["a", "b", "-c"],
  {"Piecewise((c, And(Ne(c,a),Ne(c,b))),(nan,True))": ("b_zero", "Faktornya $x+#c#$. Berapa $x$ yang membuatnya nol?"),
   "Piecewise((-a, Ne(a,c)),(nan,True))": ("b_eval_neg", "Masukkan $x=-#a#$ ke polinomnya. Hasilnya bukan nol. Coba pembagi yang positif.")},
  labels=["$x_1 =$", "$x_2 =$", "$x_3 =$"], un=True, work=work(solve=("x", ["a", "b", "-c"])),
  steps=[S("Cari satu akar", "p(#a#)=0", skill="b_remainder", ask="Pembagi mana dari $#a*b*c#$ yang membuat polinomnya nol?", why=r"Mulai dari yang kecil: $\pm1$, $\pm2$, dan seterusnya."),
         S("Bagi dengan faktornya", l=r"p(x)\div(x-#a#) =", a="expand((x-b)*(x+c))", skill="b_pdiv", ask="Berapa hasil bagi polinomnya oleh $x-#a#$?", why="Sisanya pasti nol karena $x-#a#$ sebuah faktor."),
         S("Faktorkan kuadratnya", "(x-#a#)(x-#b#)(x+#c#)=0", skill="b_fac_tri", ask="Apa faktor dari hasil bagi itu?", why="Hasil kali kedua bilangannya $-#b*c#$, jumlahnya $#c-b#$."),
         S("Baca ketiga akarnya", r"x=#a#,\quad x=#b#,\quad x=-#c#", a="-c", skill="b_zero", ask="Kapan setiap kurung bernilai nol?", why="Hasil kali nol kalau salah satu faktornya nol.")],
  a="1..2", b="2..5", c="1..4")

# ---------- pertidaksamaan ----------
node("b_ineq_not", "Notasi selang dan garis bilangan", "Interval notation", "a_neg_order", 2.8)
lesson("Kurung siku berarti ujungnya ikut, kurung biasa berarti tidak. Pada garis bilangan, titik penuh ikut dan titik kosong tidak.",
       r"[-2,3)\ =\ \text{semua }x\text{ dengan }-2\le x<3", fig=numline([(-2, 3, True, False)]),
       trap=r"$\infty$ bukan bilangan, jadi di sisinya selalu kurung biasa.")
mc(r"Selang mana yang digambarkan?", "$(#a#, #b#]$",
   [("$[#a#, #b#)$", "", "Kedua kurungnya tertukar. Titik di $#a#$ kosong. Apakah $#a#$ ikut?"),
    ("$[#a#, #b#]$", "", "Ujung kanannya sudah benar. Titik di $#a#$ kosong. Apakah $#a#$ ikut?"),
    ("$(#a#, #b#)$", "", "Ujung kirinya sudah benar. Titik di $#b#$ penuh. Apakah $#b#$ ikut?")],
   msg="Titik kosong di $#a#$ berarti kurung biasa, titik penuh di $#b#$ berarti kurung siku.",
   fig=lambda p: numline([(p["a"], p["b"], False, True)]), a=[-4, -3, -2, -1], b="1..4")
mc(r"$x \geq #a#$ dalam notasi selang adalah", r"$[#a#, \infty)$",
   [(r"$(#a#, \infty)$", "", r"Arahnya sudah benar. Tanda $\ge$ berarti $x=#a#$ juga memenuhi. Kurung apa yang menyertakan ujungnya?"),
    (r"$(-\infty, #a#]$", "", "Selang ini berisi bilangan yang lebih kecil dari $#a#$. Ke arah mana $x$ boleh bergerak?"),
    (r"$[#a#, \infty]$", "", r"Ujung kirinya sudah benar. Bisakah $x$ bernilai tepat $\infty$?")],
   msg=r"$#a#$ ikut, jadi kurung siku. Ke kanan tidak ada batasnya, jadi $\infty$ dengan kurung biasa.",
   a="-9..9")

node("b_ineq", "Pertidaksamaan linear", "Linear inequalities", "b_ineq_not b_eq_both", 3.0)
lesson("Selesaikan seperti persamaan. Menambah, mengurangi, atau membagi kedua ruas dengan bilangan positif tidak mengubah mana yang lebih besar. Bedanya, jawabannya bukan satu bilangan, tetapi sebuah selang.",
       r"2x-3<7\ \Rightarrow\ 2x<10\ \Rightarrow\ x<5",
       trap="Uji satu bilangan dari jawabanmu di pertidaksamaan awal, misalnya $x=0$.")
mc(r"Penyelesaian $#a#x - #b# < #a*s-b#$ adalah", "$x < #s#$",
   [("$x > #s#$", "", "Coba $x=0$. $-#b#<#a*s-b#$ benar. Apakah $0$ ada di pilihanmu?"),
    (r"$x \leq #s#$", "b_ineq_not", "Coba $x=#s#$. Kedua ruas sama-sama $#a*s-b#$. Apakah yang satu lebih kecil?"),
    ("$x < #a*s-b#$", "b_eq2", "Itu ruas kanan semula. $x$ masih dikali $#a#$ dan dikurangi $#b#$.")],
   steps=[S("Hilangkan konstantanya", "#a#x<#a*s#", skill="b_eq2", ask="Bagaimana menghilangkan $-#b#$ dari ruas kiri?", why="Menambah bilangan yang sama menggeser kedua ruas sejauh yang sama."),
          S("Bagi dengan koefisien", "x<#s#", skill="b_eq1", ask="Bagaimana dari $#a#x$ menjadi $x$?", why="$#a#$ positif, jadi arah tandanya tetap.")],
   a="2..5", b="1..7", s="2..7", where="a*s!=b")

node("b_ineq_flip", "Mengalikan pertidaksamaan dengan bilangan negatif", "Flipping an inequality", "b_ineq a_neg_div", 3.2)
lesson("Mengalikan dengan bilangan negatif mencerminkan garis bilangan terhadap nol. Yang tadinya di kanan menjadi di kiri: $2<5$, tetapi $-2>-5$. Karena itu tandanya berbalik.",
       r"-ax<b\ \Rightarrow\ x>-\frac ba\quad(a>0)", fig=numline(pts=[(-5, "−5"), (-2, "−2"), (2, "2"), (5, "5")]), ex=2,
       trap="Tandanya hanya berbalik saat mengalikan atau membagi, tidak saat menambah atau mengurangi.")
mc(r"Penyelesaian $-#a#x < #a*s#$ adalah", "$x > -#s#$",
   [("$x < -#s#$", "", "Bilangannya sudah benar. Coba $x=0$: $0<#a*s#$ benar. Apakah $0$ ada di pilihanmu?"),
    ("$x > #s#$", "a_neg_div", "Arah tandanya sudah benar. Berapa $#a*s#$ dibagi $-#a#$?"),
    ("$x < #s#$", "a_neg_div", "Coba $x=-#s+1#$. Ruas kiri $#a*(s+1)#$, tidak lebih kecil dari $#a*s#$. Padahal bilangan itu ada di pilihanmu.")],
   steps=[S("Bagi dengan bilangan negatif", r"\frac{-#a#x}{-#a#}>\frac{#a*s#}{-#a#}", ask="Dibagi berapa supaya tersisa $x$, dan apa akibatnya pada tandanya?", why="Pembaginya negatif, jadi urutannya terbalik."),
          S("Hitung", "x>-#s#", skill="a_neg_div", ask="Berapa ruas kanannya?", why="Cek dengan $x=0$, yang memenuhi pertidaksamaan awal.")],
   a="2..5", s="2..7")
mc(r"Penyelesaian $#b# - #a#x \geq #b+a*s#$ adalah", r"$x \leq -#s#$",
   [(r"$x \geq -#s#$", "", r"Bilangannya sudah benar. Coba $x=0$: $#b#\ge#b+a*s#$ salah. Padahal $0$ ada di pilihanmu."),
    (r"$x \leq #s#$", "a_neg_div", r"Arah tandanya sudah benar. Coba $x=0$: $#b#\ge#b+a*s#$ salah. Periksa tanda bilangannya."),
    (r"$x \geq #s#$", "a_neg_div", r"Coba $x=#s#$. Ruas kiri $#b-a*s#$, lebih kecil dari $#b+a*s#$.")],
   steps=[S("Hilangkan konstantanya", r"-#a#x\ge#a*s#", skill="b_ineq", ask="Bagaimana menghilangkan $#b#$ dari ruas kiri?", why="Mengurangi tidak mengubah arah tanda."),
          S("Bagi dan balik tandanya", r"x\le-#s#", ask="Apa yang terjadi saat dibagi $-#a#$?", why="Ruas kanan menjadi $#a*s#$ dibagi $-#a#$, dan urutannya terbalik.")],
   a="2..5", b="1..6", s="2..6")

node("b_ineq_comp", "Pertidaksamaan ganda", "Compound inequalities", "b_ineq_flip b_set", 3.4)
lesson("Kerjakan ketiga bagiannya sekaligus: apa yang dilakukan di tengah dilakukan juga di kiri dan di kanan. Kalau dibagi bilangan negatif, kedua tandanya berbalik.",
       r"-6<-2x<4\ \Rightarrow\ 3>x>-2\ \Rightarrow\ -2<x<3",
       trap="Tulis hasil akhirnya dari yang kecil ke yang besar.")
mc(r"Penyelesaian $#b-a*s# < #b# - #a#x < #b+a*t#$ adalah", "$-#t# < x < #s#$",
   [("$-#s# < x < #t#$", "b_ineq_flip", "Coba $x=#s#$. Bagian tengahnya $#b-a*s#$, tepat di batas kiri. Apakah $#s#$ menjadi batas di pilihanmu?"),
    ("$#s# < x < -#t#$", "", "Bilangannya sudah benar, urutannya belum. Adakah bilangan yang lebih besar dari $#s#$ dan lebih kecil dari $-#t#$?"),
    ("$x < #s#$", "b_set", "Itu baru dari pertidaksamaan sebelah kiri. Yang sebelah kanan memberi batas satu lagi.")],
   steps=[S("Kurangi ketiga bagian", "-#a*s#<-#a#x<#a*t#", skill="b_ineq", ask="Apa yang harus dikurangkan supaya di tengah tersisa suku $x$?", why="$#b#$ dikurangkan dari kiri, tengah, dan kanan."),
          S("Bagi dan balik kedua tanda", "#s#>x>-#t#", skill="b_ineq_flip", ask="Apa yang terjadi saat ketiga bagian dibagi $-#a#$?", why="Pembaginya negatif, jadi kedua tanda berbalik."),
          S("Urutkan", "-#t#<x<#s#", skill="a_neg_order", ask="Bagaimana menulisnya dari yang terkecil?", why="Artinya sama, hanya dibaca dari arah sebaliknya.")],
   a="2..4", b="1..5", s="1..5", t="2..6", where="s!=t")

node("b_set", "Gabungan dan irisan selang", "Unions and intersections", "b_ineq_not", 3.0)
lesson(r"Irisan $\cap$ berisi bilangan yang ada di kedua selang, jadi ambil bagian yang tumpang tindih. Gabungan $\cup$ berisi bilangan yang ada di paling tidak satu selang, jadi ambil semuanya.",
       r"x\in A\cap B:\ A\textbf{ dan }B,\qquad x\in A\cup B:\ A\textbf{ atau }B",
       trap="Gambar kedua selang di satu garis bilangan sebelum menjawab.")
mc(r"$(-\infty, #b#] \cap (#a#, \infty)$ sama dengan", "$(#a#, #b#]$",
   [(r"$(-\infty, \infty)$", "", r"Itu gabungannya. Coba $x=#b+1#$. Apakah ia ada di kedua selang?"),
    ("$[#a#, #b#)$", "b_ineq_not", "Letaknya sudah benar. Periksa ujungnya: $#a#$ tidak ada di selang kedua, dan $#b#$ ada di keduanya."),
    (r"$\varnothing$", "", "Coba $x=#a+1#$. Apakah ia ada di selang pertama dan juga di selang kedua?")],
   steps=[S("Tulis kedua syarat", r"x\le#b#\quad\text{dan}\quad x>#a#", skill="b_ineq_not", ask="Apa syarat untuk berada di setiap selang?", why="Kurung siku menyertakan ujung, kurung biasa tidak."),
          S("Ambil yang memenuhi keduanya", r"#a#<x\le#b#\ \Rightarrow\ (#a#,#b#]", ask="Bilangan mana yang memenuhi kedua syarat?", why="Setiap ujung membawa kurungnya sendiri.")],
   a=[-3, -1, 0, 2], b="3..7")
mc(r"$x < #a#$ atau $x > #b#$ dalam notasi selang adalah", r"$(-\infty, #a#) \cup (#b#, \infty)$",
   [(r"$(-\infty, #a#) \cap (#b#, \infty)$", "", r"Kedua selangnya sudah benar. Adakah bilangan yang lebih kecil dari $#a#$ dan sekaligus lebih besar dari $#b#$?"),
    ("$(#a#, #b#)$", "", "Itu bagian di antaranya. Coba $x=#b+1#$, yang memenuhi syarat. Apakah ia ada di pilihanmu?"),
    (r"$(-\infty, #a#] \cup [#b#, \infty)$", "b_ineq_not", "Arahnya sudah benar. Tanda $<$ dan $>$ tidak menyertakan ujungnya.")],
   msg="Kata “atau” berarti cukup salah satu syarat yang benar, jadi kedua selang digabung.",
   a=[-3, -1, 0], b="2..6")

node("b_sign", "Tabel tanda", "Sign charts", "b_zero a_neg_mul b_ineq_not", 3.5)
lesson("Tanda sebuah hasil kali hanya bisa berubah di tempat salah satu faktornya nol. Tandai titik-titik nol itu. Di setiap selang di antaranya, uji satu bilangan saja.",
       r"(+)(+)=+,\qquad(+)(-)=-,\qquad(-)(-)=+", viz=dict(fns=["(x+2)*(x-3)/2"], pts=[(-2, 0), (3, 0)]),
       trap="Faktor berpangkat genap tidak mengubah tanda saat dilewati.")
mc(r"Pada selang $(-#a#, #b#)$, tanda dari $(x + #a#)(x - #b#)$ adalah", "Negatif",
   [("Positif", "a_neg_mul", "Coba $x=0$, yang ada di selang ini. Kurungnya bernilai $#a#$ dan $-#b#$."),
    ("Nol", "b_zero", "Nilainya nol hanya di $x=-#a#$ dan $x=#b#$. Kedua ujung itu tidak ikut."),
    ("Berubah-ubah", "", "Tanda hanya berubah saat melewati titik nol. Adakah titik nol di dalam selang ini?")],
   steps=[S("Pilih bilangan uji", r"x=0", ask="Bilangan mudah mana yang ada di selang ini?", why="Tidak ada titik nol di dalamnya, jadi satu bilangan mewakili seluruh selang."),
          S("Lihat tanda setiap faktor", r"(#a#)(-#b#)<0", skill="a_neg_mul", ask="Apa tanda setiap kurung di sana?", why="Satu faktor positif dan satu negatif.")],
   a="1..5", b="2..6")
mc(r"Saat $x$ melewati $#a#$ dari kiri ke kanan, tanda dari $(x - #a#)^2(x + #b#)$", "Tetap positif",
   [("Berubah dari $-$ ke $+$", "a_pow_neg", "$x-#a#$ memang berubah tanda, tetapi ia dikuadratkan. Apa tanda kuadratnya di kiri $#a#$?"),
    ("Berubah dari $+$ ke $-$", "", "Kuadratnya positif di kedua sisi, dan $x+#b#$ di dekat $#a#$ tidak berubah tanda."),
    ("Tetap negatif", "", "Tandanya memang tidak berubah. Berapa kira-kira $x+#b#$ di dekat $x=#a#$?")],
   steps=[S("Periksa faktor kuadrat", r"(x-#a#)^2>0\ \text{ di kiri dan kanan }#a#", skill="a_pow_neg", ask="Apa tanda kuadratnya di kedua sisi?", why="Kuadrat bilangan negatif juga positif."),
          S("Periksa faktor lainnya", r"x+#b#\approx#a+b#>0", skill="b_eval", ask="Apa tanda $x+#b#$ di dekat $x=#a#$?", why="Titik nolnya jauh di $-#b#$. Jadi kedua faktor positif di kedua sisi.")],
   a="1..5", b="1..5")
mc(r"Pada selang $(-\infty, -#a#)$, tanda dari $(x + #a#)(x - #b#)$ adalah", "Positif",
   [("Negatif", "a_neg_mul", "Coba $x=-#a+1#$. Kurungnya bernilai $-1$ dan $-#a+b+1#$. Apa tanda hasil kalinya?"),
    ("Nol", "b_zero", "Nilainya nol hanya di $x=-#a#$ dan $x=#b#$. Keduanya tidak ada di selang ini."),
    ("Berubah-ubah", "", "Tanda hanya berubah saat melewati titik nol. Adakah titik nol di sebelah kiri $-#a#$?")],
   steps=[S("Pilih bilangan uji", "x=-#a+1#", ask="Bilangan mana yang ada di kiri $-#a#$?", why="Satu bilangan mewakili seluruh selang."),
          S("Lihat tanda setiap faktor", r"(-1)(-#a+b+1#)>0", skill="a_neg_mul", ask="Apa tanda setiap kurung di sana?", why="Dua faktor negatif memberi hasil positif.")],
   a="1..5", b="1..6")

node("b_ineq_q", "Pertidaksamaan kuadrat", "Quadratic inequalities", "b_sign b_fac_tri b_set", 3.8)
lesson("Kumpulkan semuanya di satu ruas dan faktorkan. Titik nolnya membagi garis bilangan menjadi beberapa selang, lalu pilih selang yang tandanya diminta.",
       r"(x-p)(x-q)>0,\ p<q:\quad x<p\text{ atau }x>q", viz=dict(fns=["(x+2)*(x-3)/2"], pts=[(-2, 0), (3, 0)]),
       trap=r"$x^2<9$ tidak cukup dijawab $x<3$. Coba $x=-5$.")
mc(r"Penyelesaian $#expand((x-a)*(x+b))# > 0$ adalah", "$x < -#b#$ atau $x > #a#$",
   [("$-#b# < x < #a#$", "b_sign", "Coba $x=0$, yang ada di pilihan ini. Ruas kiri bernilai $-#a*b#$. Apakah lebih dari nol?"),
    ("$x > #a#$", "b_sign", "Bagian ini sudah benar. Coba juga $x=-#b+1#$. Kedua kurungnya negatif."),
    ("$x < -#a#$ atau $x > #b#$", "b_zero", "Bentuknya sudah benar, titik nolnya belum. Berapa $x$ yang membuat $x-#a#$ dan $x+#b#$ nol?")],
   steps=[S("Faktorkan", "(x-#a#)(x+#b#)>0", skill="b_fac_tri", ask="Apa faktor ruas kirinya?", why="Tanda hasil kali bisa dibaca dari tanda faktornya."),
          S("Tandai titik nol", "x=-#b#,\\quad x=#a#", skill="b_zero", ask="Di mana ruas kirinya nol?", why="Hanya di sini tandanya bisa berubah."),
          S("Uji setiap selang", r"+\quad(-#b#)\quad-\quad(#a#)\quad+", skill="b_sign", ask="Apa tanda ruas kiri di setiap selang?", why="Di $x=0$ nilainya $-#a*b#$, dan tandanya berganti di setiap titik nol. Yang diminta adalah bagian positif.")],
   a="2..6", b="1..5", where="a!=b")
mc(r"Penyelesaian $x^2 < #a*a#$ adalah", "$-#a# < x < #a#$",
   [("$x < #a#$", "", "Coba $x=-#a+1#$, yang ada di pilihan ini. Kuadratnya $#(a+1)**2#$."),
    (r"$x < \pm #a#$", "", r"Tulisan ini tidak menyatakan selang. Bilangan mana saja yang jaraknya ke nol kurang dari $#a#$?"),
    ("$x < -#a#$ atau $x > #a#$", "b_sign", "Coba $x=0$, yang jelas memenuhi. Apakah ia ada di pilihan ini?")],
   steps=[S("Nolkan ruas kanan", "(x-#a#)(x+#a#)<0", skill="b_fac_ds", ask="Seperti apa bentuk faktornya setelah semua dikumpulkan di kiri?", why="Mengakarkan kedua ruas langsung sering menghilangkan sisi negatifnya."),
          S("Ambil bagian negatif", "-#a#<x<#a#", skill="b_sign", ask="Di selang mana hasil kalinya negatif?", why="Di $x=0$ hasil kalinya $-#a*a#$, jadi selang yang memuat nol.")],
   a="2..12")

node("b_ineq_poly", "Pertidaksamaan polinom", "Polynomial inequalities", "b_ineq_q b_fac_full", 4.2)
lesson("Caranya sama dengan kuadrat, hanya titik nolnya lebih banyak. Mulai dari selang paling kanan, tempat semua faktor $x-a$ positif. Lalu bergerak ke kiri dan balik tanda di setiap titik nol dengan pangkat ganjil.",
       r"x(x-2)(x+1):\quad-\ (-1)\ +\ (0)\ -\ (2)\ +",
       trap=r"Pada $\ge$ dan $\le$, titik nolnya ikut. Pada $>$ dan $<$, tidak ikut.")
mc(r"Penyelesaian $x(x - #a#)(x + #b#) \geq 0$ adalah", r"$[-#b#, 0] \cup [#a#, \infty)$",
   [(r"$(-\infty, -#b#] \cup [0, #a#]$", "b_sign", "Itu bagian yang negatif. Coba $x=#a+1#$. Ketiga faktornya positif. Apakah ia ada di pilihanmu?"),
    (r"$[#a#, \infty)$", "", r"Bagian ini sudah benar. Coba juga $x=-\frac12$. Ada berapa faktor yang negatif di sana?"),
    (r"$[-#b#, #a#]$", "", r"Coba $x=\frac12$. Faktor $x$ dan $x+#b#$ positif, $x-#a#$ negatif. Apa tanda hasil kalinya?")],
   steps=[S("Tandai titik nol", "x=-#b#,\\quad x=0,\\quad x=#a#", skill="b_zero", ask="Kapan setiap faktor nol?", why="Faktor $x$ sendiri nol di $x=0$."),
          S("Isi tandanya", r"-\ (-#b#)\ +\ (0)\ -\ (#a#)\ +", skill="b_sign", ask="Apa tanda di selang paling kanan, dan bagaimana seterusnya ke kiri?", why="Setiap faktor berpangkat satu, jadi tandanya berganti di setiap titik nol."),
          S("Ambil yang positif atau nol", r"[-#b#,0]\cup[#a#,\infty)", skill="b_set", ask="Selang mana yang diminta, dan apakah ujungnya ikut?", why=r"Tanda $\ge$ menyertakan titik nolnya.")],
   a="1..6", b="1..6")
mc(r"Penyelesaian $x^2(x - #a#) > 0$ adalah", "$x > #a#$",
   [("$x < 0$ atau $x > #a#$", "b_sign", "Coba $x=-1$. $x^2$ positif, tetapi $x-#a#$ negatif. Tanda tidak berganti di titik nol berpangkat genap."),
    ("$0 < x < #a#$", "b_sign", "Di selang ini $x^2$ positif dan $x-#a#$ negatif. Apa tanda hasil kalinya?"),
    ("$x > 0$", "", "Sebagian sudah benar. Untuk $x$ di antara $0$ dan $#a#$, apa tanda $x-#a#$?")],
   steps=[S("Periksa faktor kuadrat", r"x^2>0\ \text{ untuk }x\ne0", skill="a_pow_neg", ask="Apa tanda $x^2$?", why="Faktor ini tidak pernah negatif, jadi tidak menentukan tandanya."),
          S("Periksa faktor sisanya", r"x-#a#>0\ \Rightarrow\ x>#a#", skill="b_ineq", ask="Kapan faktor yang satunya positif?", why="Di $x=0$ hasil kalinya nol, dan nol tidak diminta.")],
   a="1..25")

node("b_ineq_rat", "Pertidaksamaan pecahan", "Rational inequalities", "b_ineq_q b_rat_add", 4.4)
lesson("Jangan mengalikan silang dengan penyebut yang memuat $x$, karena tandanya belum diketahui. Kumpulkan semuanya di satu ruas, jadikan satu pecahan, lalu baca tandanya dari pembilang dan penyebut.",
       r"\frac{A}{B}<0\ \Longleftrightarrow\ A\text{ dan }B\text{ berlawanan tanda}", ex=2,
       trap=r"Nilai yang membuat penyebut nol tidak pernah ikut, walaupun tandanya $\le$.")
mc(r"Penyelesaian $\dfrac{x - #a#}{x + #b#} \leq 0$ adalah", "$(-#b#, #a#]$",
   [("$[-#b#, #a#]$", "b_rat_undef", "Selangnya sudah benar. Masukkan $x=-#b#$. Berapa penyebutnya?"),
    (r"$(-\infty, -#b#) \cup [#a#, \infty)$", "b_sign", r"Coba $x=0$. Nilainya $-\frac{#a#}{#b#}$, jadi memenuhi. Apakah $0$ ada di pilihanmu?"),
    (r"$(-\infty, #a#]$", "b_ineq_flip", "Kamu mengalikan dengan penyebutnya seolah selalu positif. Coba $x=-#b+1#$. Pembilang dan penyebutnya negatif.")],
   steps=[S("Tandai titik penting", r"x=#a#\ (\text{pembilang}),\quad x=-#b#\ (\text{penyebut})", skill="b_zero", ask="Kapan pembilang atau penyebutnya nol?", why="Tanda pecahan bisa berubah di kedua tempat itu."),
          S("Isi tandanya", r"+\ (-#b#)\ -\ (#a#)\ +", skill="b_sign", ask="Apa tanda pecahannya di setiap selang?", why="Pembagian mengikuti aturan tanda yang sama dengan perkalian."),
          S("Periksa ujungnya", r"(-#b#,#a#]", skill="b_rat_undef", ask="Ujung mana yang boleh ikut?", why="Di $#a#$ nilainya nol dan itu diminta. Di $-#b#$ pecahannya tidak terdefinisi.")],
   a="1..6", b="1..6")
mc(r"Penyelesaian $\dfrac{1}{x} < \dfrac{1}{#a#}$ adalah", "$x < 0$ atau $x > #a#$",
   [("$x > #a#$", "b_ineq_flip", r"Bagian ini sudah benar. Coba juga $x=-1$. Apakah $-1<\frac{1}{#a#}$?"),
    ("$x < #a#$", "", r"Coba $x=\frac12$. Nilai $\frac1x=2$. Apakah lebih kecil dari $\frac{1}{#a#}$?"),
    ("$0 < x < #a#$", "b_sign", r"Coba $x=\frac12$. Nilai $\frac1x=2$. Apakah lebih kecil dari $\frac{1}{#a#}$?")],
   steps=[S("Kumpulkan di satu ruas", r"\frac1x-\frac{1}{#a#}<0", skill="b_eq_both", ask="Bagaimana supaya ruas kanannya nol?", why="Tanda $x$ belum diketahui, jadi mengalikan silang berbahaya."),
          S("Jadikan satu pecahan", r"\frac{#a#-x}{#a*x#}<0", skill="b_rat_add", ask="Berapa selisihnya sebagai satu pecahan?", why="Penyebut bersamanya $#a*x#$."),
          S("Baca tandanya", r"-\ (0)\ +\ (#a#)\ -\quad\Rightarrow\quad x<0\text{ atau }x>#a#", skill="b_sign", ask="Di selang mana pembilang dan penyebutnya berlawanan tanda?", why="Pembilangnya positif di kiri $#a#$, penyebutnya positif di kanan $0$.")],
   a="2..25")

# ---------- nilai mutlak ----------
node("b_abs_def", "Definisi nilai mutlak sebagai dua kasus", "Absolute value as two cases", "a_abs b_dist_neg b_ineq_not", 3.2)
lesson("Nilai mutlak menyatakan jarak, jadi tidak pernah negatif. Kalau isinya positif atau nol, biarkan. Kalau isinya negatif, balik tandanya.",
       r"|A|=\begin{cases}A,&A\ge0\\-A,&A<0\end{cases}", viz=dict(fns=["abs(x-2)"], pts=[(2, 0)]),
       trap="$-A$ di sini bernilai positif, karena $A$-nya sendiri negatif.")
mc(r"Jika $x < #a#$, maka $|x - #a#|$ sama dengan", "$#a# - x$",
   [("$x - #a#$", "", "Coba $x=#a-1#$, yang memenuhi syarat. Pilihan ini bernilai $-1$. Bisakah jarak negatif?"),
    ("$x + #a#$", "", "Coba $x=-20$. Jaraknya ke $#a#$ adalah $#20+a#$. Berapa nilai pilihan ini?"),
    ("$-x - #a#$", "b_dist_neg", "Tanda $x$ sudah berbalik. Tanda $-#a#$ juga harus berbalik.")],
   steps=[S("Periksa tanda isinya", "x-#a#<0", skill="b_ineq", ask="Positif atau negatifkah isinya kalau $x<#a#$?", why="Kurangi kedua ruas dari $x<#a#$ dengan $#a#$."),
          S("Balik tandanya", "-(x-#a#)=#a#-x", skill="b_dist_neg", ask="Bagaimana membuatnya positif?", why="Lawan dari bilangan negatif adalah positif. Kedua suku berganti tanda.")],
   a="1..15")

node("b_abs_eq", "Persamaan nilai mutlak", "Absolute value equations", "b_abs_def b_eq2", 3.4)
lesson("Dua bilangan punya jarak yang sama dari nol: $5$ dan $-5$. Jadi isi nilai mutlaknya bisa bernilai $b$ atau $-b$, dan keduanya menjadi persamaan sendiri.",
       r"|A|=b\ \Rightarrow\ A=b\ \text{ atau }\ A=-b\qquad(b\ge0)",
       trap="Kalau ruas kanannya negatif, tidak ada penyelesaian.")
q(r"Selesaikan $|#p#x - #a#| = #b#$", ["Rational(a+b,p)", "Rational(a-b,p)"],
  {"-Rational(a+b,p)": ("", "Kamu membalik tanda jawaban pertama. Yang bisa bernilai $#b#$ atau $-#b#$ adalah isinya, $#p#x-#a#$."),
   "Rational(b-a,p)": ("b_eq1", "Dari $#p#x-#a#=#b#$, apa yang membatalkan $-#a#$?"),
   "a+b": ("b_eq2", "Itu nilai $#p#x$. Masih perlu dibagi $#p#$.")},
  labels=["$x_1 =$", "$x_2 =$"], un=True, work=work(solve=("x", ["Rational(a+b,p)", "Rational(a-b,p)"])),
  steps=[S("Pecah menjadi dua", r"#p#x-#a#=#b#\quad\text{atau}\quad#p#x-#a#=-#b#", ask="Berapa saja nilai isinya supaya jaraknya ke nol $#b#$?", why="$#b#$ dan $-#b#$ sama jauhnya dari nol."),
         S("Selesaikan yang pertama", l="x_1 =", a="Rational(a+b,p)", skill="b_eq2", ask="Berapa $x$ dari persamaan pertama?", why="$#p#x=#a+b#$, lalu dibagi $#p#$."),
         S("Selesaikan yang kedua", l="x_2 =", a="Rational(a-b,p)", skill="b_eq2", ask="Berapa $x$ dari persamaan kedua?", why="$#p#x=#a-b#$, lalu dibagi $#p#$.")],
  p="2..3", a="1..7", b="2..9", where="a!=b")
mc(r"Penyelesaian $|x + #a#| = -#b#$ adalah", "Tidak ada",
   [("$x = -#a+b#$", "", "Coba masukkan. $|-#b#|=#b#$, bukan $-#b#$."),
    ("$x = #b-a#$", "", "Coba masukkan. $|#b#|=#b#$, bukan $-#b#$."),
    ("Semua bilangan real", "", "Coba $x=0$. $|#a#|=#a#$. Apakah sama dengan $-#b#$?")],
   msg="Ruas kiri sebuah jarak, jadi paling kecil nol. Ia tidak pernah mencapai $-#b#$.",
   a="1..5", b="6..9")

node("b_abs_ineq", "Pertidaksamaan nilai mutlak", "Absolute value inequalities", "b_abs_eq b_ineq_comp", 3.7)
lesson("Baca $|x-a|$ sebagai jarak $x$ ke $a$. Jarak kurang dari $b$ berarti $x$ berada di sekitar $a$. Jarak lebih dari $b$ berarti $x$ berada di luar, di kiri atau di kanan.",
       r"|x-a|<b\ \Longleftrightarrow\ a-b<x<a+b", fig=numline([(-1, 5, False, False)], pts=[(2, "a")]),
       trap="$|x+3|$ adalah jarak $x$ ke $-3$.")
mc(r"Penyelesaian $|x - #a#| < #b#$ adalah", "$#a-b# < x < #a+b#$",
   [("$x < #a+b#$", "", "Coba $x=#a-b-1#$, yang ada di pilihan ini. Berapa jaraknya ke $#a#$?"),
    ("$x < #a-b#$ atau $x > #a+b#$", "", "Itu bilangan yang jaraknya lebih dari $#b#$. Coba $x=#a#$, yang jaraknya nol."),
    ("$-#b# < x < #b#$", "", "Itu jarak ke nol. Di soal, jarak diukur dari bilangan berapa?")],
   steps=[S("Tulis sebagai pertidaksamaan ganda", "-#b#<x-#a#<#b#", ask="Di antara nilai berapa saja isinya boleh berada?", why="Jaraknya ke nol harus kurang dari $#b#$ di kedua sisi."),
          S("Tambahkan ke ketiga bagian", "#a-b#<x<#a+b#", skill="b_ineq_comp", ask="Bagaimana supaya di tengah tersisa $x$?", why="$#a#$ ditambahkan di kiri, tengah, dan kanan.")],
   a="1..5", b="2..6")
mc(r"Penyelesaian $|x - #a#| > #b#$ adalah", "$x < #a-b#$ atau $x > #a+b#$",
   [("$x > #a+b#$", "", "Bagian kanan sudah benar. Bilangan di kiri $#a#$ juga bisa berjarak lebih dari $#b#$. Coba $x=#a-b-1#$."),
    ("$#a-b# < x < #a+b#$", "", "Itu bilangan yang jaraknya kurang dari $#b#$. Coba $x=#a#$, yang jaraknya nol."),
    (r"$x > \pm #a+b#$", "", "Tulisan ini tidak menyatakan selang. Tulis batas kiri dan batas kanannya terpisah.")],
   steps=[S("Pecah menjadi dua", r"x-#a#>#b#\quad\text{atau}\quad x-#a#<-#b#", skill="b_abs_def", ask="Isinya harus berada di mana supaya jaraknya ke nol lebih dari $#b#$?", why="Bisa jauh ke kanan atau jauh ke kiri."),
          S("Selesaikan keduanya", r"x>#a+b#\quad\text{atau}\quad x<#a-b#", skill="b_ineq", ask="Berapa batas untuk $x$?", why="Tambahkan $#a#$ ke kedua ruas di setiap pertidaksamaan.")],
   a="1..5", b="2..6")
mc(r"“Jarak $x$ ke $#a#$ kurang dari $#d:b/10#$” ditulis", "$|x - #a#| < #d:b/10#$",
   [("$|x + #a#| < #d:b/10#$", "", "Coba $x=#a#$, yang jaraknya nol. Pilihan ini memberi $|#2*a#|$."),
    ("$|x| - #a# < #d:b/10#$", "", "Coba $x=0$. Jaraknya ke $#a#$ adalah $#a#$, tetapi pilihan ini memberi $-#a#$, yang lolos."),
    ("$|x - #d:b/10#| < #a#$", "", "Kedua bilangannya tertukar. Dari titik mana jaraknya diukur?")],
   msg="Selisih $x-#a#$ memberi jarak bertanda, dan nilai mutlak membuang tandanya. Kalimat seperti ini dipakai di definisi limit.",
   a="2..6", b=[1, 2, 5])

# ---------- sistem persamaan ----------
node("b_sys", "Sistem persamaan linear dua variabel", "Linear systems in two variables", "b_formula b_eq_paren", 3.4)
lesson("Ubah dua persamaan dengan dua huruf menjadi satu persamaan dengan satu huruf. Caranya mengganti satu huruf dengan bentuk yang nilainya sama, atau menjumlahkan kedua persamaan kalau satu huruf saling menghapus.",
       r"y=2x-1,\ 3x+y=9\ \Rightarrow\ 3x+(2x-1)=9\ \Rightarrow\ x=2,\ y=3",
       viz=dict(fns=["2*x-1", "9-3*x"], pts=[(2, 3)], x=(-3, 7), y=(-4, 6)),
       trap="Setelah $x$ ketemu, jangan lupa menghitung $y$. Jawabannya titik potong kedua garis.")
q(r"Selesaikan $y = #a#x - #b#$ dan $#c#x + y = #(a+c)*s-b#$.", ["s", "a*s-b"],
  {"s-Rational(2*b,a+c)": ("b_eq2", "Penggantian $y$ sudah benar. Apa yang membatalkan $-#b#$ di ruas kiri?"),
   "(a+c)*s": ("b_eq1", "Itu nilai $#a+c#x$. Masih perlu dibagi.")},
  labels=["$x =$", "$y =$"], work=work(vals={"#a+c#x": "(a+c)*s"}),
  steps=[S("Ganti y", "#c#x+(#a#x-#b#)=#(a+c)*s-b#", skill="b_formula", ask="Apa yang bisa menggantikan $y$ di persamaan kedua?", why="Persamaan pertama menyatakan $y$ sama dengan bentuk itu."),
         S("Gabungkan suku x", l="#a+c#x =", a="(a+c)*s", skill="b_eq2", ask="Seperti apa persamaannya setelah suku sejenis digabung?", why="Tambahkan $#b#$ ke kedua ruas."),
         S("Hitung x", l="x =", a="s", skill="b_eq1", ask="Berapa $x$?", why="Sekarang satu huruf sudah diketahui."),
         S("Hitung y", l="y =", a="a*s-b", skill="b_eval", ask="Berapa $y$ untuk $x$ itu?", why="Masukkan ke persamaan pertama, yang paling mudah.")],
  a="2..4", b="1..5", c="2..5", s="2..4")
q(r"Selesaikan $#a#x + #b#y = #a*s+b*t#$ dan $#c#x - #b#y = #c*s-b*t#$.", ["s", "t"],
  {"(a+c)*s": ("b_eq1", "Itu nilai $#a+c#x$ setelah kedua persamaan dijumlahkan. Masih perlu dibagi."),
   "Piecewise((-t, Ne(-t,s)),(nan,True))": ("a_neg_sub", "Besarnya sudah benar. Masukkan ke persamaan pertama dan periksa tanda $y$.")},
  labels=["$x =$", "$y =$"], work=work(vals={"#a+c#x": "(a+c)*s", "#b#y": "b*t"}),
  steps=[S("Jumlahkan kedua persamaan", l="#a+c#x =", a="(a+c)*s", skill="b_like", ask="Huruf mana yang hilang kalau kedua persamaan dijumlahkan?", why="$+#b#y$ dan $-#b#y$ saling menghapus."),
         S("Hitung x", l="x =", a="s", skill="b_eq1", ask="Berapa $x$?", why="Bagi kedua ruas dengan $#a+c#$."),
         S("Masukkan ke persamaan pertama", l="#b#y =", a="b*t", skill="b_eval", ask="Apa yang tersisa untuk $y$ setelah $x$ diganti?", why="$#a*s+b*t#-#a*s#=#b*t#$."),
         S("Hitung y", l="y =", a="t", skill="b_eq1", ask="Berapa $y$?", why=r"Cek di persamaan kedua: $#c#\cdot#s#-#b#\cdot(#t#)=#c*s-b*t#$.")],
  a="2..4", b="2..5", c="1..3", s="2..5", t=[-2, -1, 1, 2, 3], where="c>1")

node("b_sys_words", "Soal cerita sistem persamaan", "Word problems with systems", "b_sys b_words_eq", 3.7)
lesson("Beri satu huruf untuk setiap hal yang belum diketahui. Setiap keterangan di soal menjadi satu persamaan. Biasanya satu untuk banyaknya dan satu untuk nilainya.",
       r"\text{banyaknya: }x+y=\ldots,\qquad\text{harganya: }px+ry=\ldots",
       trap="Jangan mencampur satuan. Banyak tiket dan harga masuk ke persamaan yang berbeda.")
q(r"Tiket dewasa $#p#$ ribu dan tiket anak $#r#$ ribu rupiah. Terjual $#m+n#$ tiket seharga $#p*m+r*n#$ ribu rupiah. Berapa tiket dewasa yang terjual?", "m",
  {"n": ("", "Itu banyaknya tiket anak. Yang ditanya tiket dewasa."),
   "Rational(p*m+r*n,p+r)": ("", "Itu kalau kedua jenis tiket terjual sama banyak. Soal hanya memberi jumlah keduanya, $#m+n#$.")},
  steps=[S("Tulis kedua persamaan", "x+y=#m+n#,\\quad #p#x+#r#y=#p*m+r*n#", skill="b_words_eq", ask="Kalau ada $x$ tiket dewasa dan $y$ tiket anak, apa dua persamaannya?", why="Satu untuk banyaknya tiket, satu untuk uangnya."),
         S("Ganti y", "#p#x+#r#(#m+n#-x)=#p*m+r*n#", skill="b_sys", ask="Bagaimana menyatakan $y$ dengan $x$?", why="Tiket anak adalah semua tiket yang bukan tiket dewasa."),
         S("Gabungkan suku x", "#p-r#x=#p*m+r*n#-#r*(m+n)#=#(p-r)*m#", skill="b_eq_paren", ask="Seperti apa persamaannya setelah kurung dibuka?", why="$#r#$ kali seluruh tiket pindah ke kanan. Sisanya selisih harga yang dibayar tiket dewasa."),
         S("Hitung x", "x=#m#", a="m", skill="b_eq1", ask="Berapa tiket dewasa?", why=r"Cek: $#p#\cdot#m#+#r#\cdot#n#=#p*m+r*n#$.")],
  p=[20, 30, 40, 50], r=[10, 15], m=[5, 8, 12, 15, 20], n=[6, 10, 16, 25, 30])

node("b_sys_non", "Sistem dengan persamaan kuadrat", "Nonlinear systems", "b_sys b_q_fac", 4.0)
lesson("Di titik potong, kedua kurva punya $x$ dan $y$ yang sama. Samakan kedua rumus $y$, lalu selesaikan persamaan kuadrat yang muncul. Langkah ini juga membuka soal luas daerah di antara dua kurva.",
       r"x^2=x+2\ \Rightarrow\ (x-2)(x+1)=0\ \Rightarrow\ x=2\text{ atau }x=-1",
       viz=dict(fns=["x**2", "x+2"], pts=[(-1, 1), (2, 4)], x=(-4, 4), y=(-1, 7)),
       trap="Parabola dan garis bisa berpotongan di dua titik. Cari keduanya.")
q(r"Kurva $y = x^2$ dan garis $y = #a-b#x + #a*b#$ berpotongan di $x$ berapa saja?", ["a", "-b"],
  {"-a": ("b_zero", "Faktornya $x-#a#$. Berapa $x$ yang membuatnya nol?"),
   "b": ("b_zero", "Faktornya $x+#b#$. Berapa $x$ yang membuatnya nol?")},
  labels=["$x_1 =$", "$x_2 =$"], un=True, work=work(solve=("x", ["a", "-b"])),
  steps=[S("Samakan kedua y", "x^2=#a-b#x+#a*b#", skill="b_sys", ask="Apa yang sama di titik potong?", why="Titik potong ada di kedua grafik, jadi kedua rumus memberi $y$ yang sama."),
         S("Nolkan dan faktorkan", "x^2-#a-b#x-#a*b#=(x-#a#)(x+#b#)=0", skill="b_q_fac", ask="Seperti apa faktornya setelah semua dikumpulkan di kiri?", why="Hasil kali kedua bilangannya $-#a*b#$, jumlahnya $-#a-b#$."),
         S("Baca akar pertama", l="x_1 =", a="a", skill="b_zero", ask="Kapan kurung pertama nol?", why="Di sini $y=#a*a#$ pada kedua grafik."),
         S("Baca akar kedua", l="x_2 =", a="-b", skill="b_zero", ask="Kapan kurung kedua nol?", why="Di sini $y=#b*b#$ pada kedua grafik.")],
  a="2..7", b="1..5", where="a-b>1")

node("b_sys3", "Sistem tiga variabel", "Systems in three variables", "b_sys", 4.2)
lesson("Kurangkan atau jumlahkan persamaan sampai hurufnya tinggal sedikit. Begitu satu nilai ketemu, masukkan ke persamaan lain, satu per satu. Lihat dulu apakah ada kelompok huruf yang muncul di dua persamaan.",
       r"x+(y+z)=9,\ \ y+z=5\ \Rightarrow\ x=4",
       trap="Periksa hasilnya di ketiga persamaan.")
q(r"Selesaikan $x + y + z = #a+b+c#$, $x - y = #a-b#$, dan $y + z = #b+c#$.", ["a", "b", "c"],
  {"-b": ("b_eq1", "Dari $x-y=#a-b#$, coba masukkan $x=#a#$. Bilangan apa yang dikurangkan dari $#a#$ supaya tersisa $#a-b#$?"),
   "a+b+c": ("", "Itu jumlah ketiganya. Persamaan mana yang bisa dikurangkan supaya hanya $x$ yang tersisa?")},
  labels=["$x =$", "$y =$", "$z =$"],
  steps=[S("Kurangkan persamaan ketiga", "x=#a+b+c#-#b+c#=#a#", skill="b_sys", ask="Kelompok huruf mana yang muncul di persamaan pertama dan ketiga?", why="$y+z$ habis sekaligus, jadi tersisa $x$."),
         S("Hitung y", "y=#a#-#a-b#=#b#", skill="b_eq1", ask="Berapa $y$ dari $x-y=#a-b#$?", why="$y$ adalah selisih antara $x$ dan $#a-b#$."),
         S("Hitung z", l="z =", a="c", skill="b_eq1", ask="Berapa $z$ dari $y+z=#b+c#$?", why="Cek: $#a#+#b#+#c#=#a+b+c#$.")],
  a="3..6", b="1..2", c="2..5")
