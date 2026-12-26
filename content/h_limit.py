"""Limits and continuity (Purcell 1.1 to 1.6): topics limit, limit_def, limit_trig, limit_inf, cont."""
from dsl import *
from figs import plot
import math

strand("L", "Limit dan kekontinuan", "Limits and continuity")
i = lambda p, k: int(p[k])
one = lambda svg: svg.replace('class="c2"', 'class="c1"').replace('class="c3"', 'class="c1"')   # pieces of one function in one colour


ints = lambda rows: [tuple(sp.Integer(v) if isinstance(v, int) else v for v in r) for r in rows]   # so that t[0] in an expression is a SymPy number


def lim(to, body=""):
    return r"\lim\limits_{x\to " + to + "} " + body


# ================================================== limit ==================================================
node("l_idea", "Arti limit dari grafik dan tabel", "What a limit means", "c_read c_va", 5.0, topic="limit")
lesson(r"Limit menjawab satu pertanyaan: kalau $x$ makin dekat ke $c$, $f(x)$ makin dekat ke bilangan berapa? Yang terjadi tepat di $x = c$ tidak ikut dihitung. Geser titiknya mendekati lubang: tingginya menuju $4$, padahal $f(2)$ tidak ada.",
       r"\lim_{x\to c} f(x) = L", ex=1,
       viz=dict(x=(-1, 5), y=(-1, 7), fns=["x+2"], pts=[("2", "4", "open"), ("t", "t+2")], sliders=[("t", 0.05, 3.95, 0.1, 0.55)]),
       trap=r"Menganggap limit selalu sama dengan $f(c)$. Limit adalah tinggi yang didekati kurva, bukan tinggi titik di $x = c$.")
_hole = lambda p: (lambda x: i(p, "L") + i(p, "m") * (x - i(p, "c")) / 2 + (x - i(p, "c")) ** 2 / 10)
q(r"Berdasarkan grafik $y = f(x)$, berapa $" + lim("#c#", "f(x)") + "$?", "L",
  {"V": ("l_idea", r"Itu $f(#c#)$, tinggi titik penuh. Di dekat $x = #c#$, kurvanya sendiri menuju tinggi berapa?"),
   "c": ("c_read", r"Itu letaknya pada sumbu-$x$. Limit dibaca pada sumbu-$y$: seberapa tinggi kurva di dekat sana?")},
  fig=lambda p: plot([_hole(p)], pts=[(i(p, "c"), i(p, "L"), False), (i(p, "c"), i(p, "V"), True)]),
  steps=[S("Dekati dari kiri", r"f(x) \to #L#", "c_read", ask=r"Ikuti kurva dari kiri sampai hampir $x = #c#$. Tingginya menuju berapa?", why=r"Kurva dari kiri berujung di titik kosong yang tingginya $#L#$."),
         S("Dekati dari kanan", r"f(x) \to #L#", "c_read", ask=r"Sekarang dari kanan. Tingginya menuju berapa?", why="Kurva dari kanan berujung di titik kosong yang sama."),
         S("Simpulkan", l=lim("#c#", "f(x) ="), a="L", ask="Apakah titik penuh ikut menentukan limit?", why=r"Titik penuh hanya memberi tahu $f(#c#) = #V#$. Limit melihat $x$ di sekitar $#c#$, bukan tepat di $#c#$.")],
  c=[-2, -1, 1, 2], L=[-2, -1, 1, 2, 3], V=[-3, -1, 1, 2, 4], m=[-1, 1], where="L!=V and c!=L and c!=V and abs(L-V)>1")
q(r"Tabel ini memuat nilai $f(x)$ di sekitar $x = #c#$. $$\begin{array}{c|ccccc} x & #d:c-Rational(1,10)# & #d:c-Rational(1,100)# & #c# & #d:c+Rational(1,100)# & #d:c+Rational(1,10)# \\ \hline f(x) & #d:L-Rational(m,10)# & #d:L-Rational(m,100)# & #V# & #d:L+Rational(m,100)# & #d:L+Rational(m,10)# \end{array}$$ Berdasarkan pola di kedua sisi, perkirakan limit $f(x)$ saat $x \to #c#$.", "L",
  {"V": ("l_idea", r"Itu $f(#c#)$, nilai tepat di $x = #c#$. Lihat kolom di kiri dan kanannya: nilainya makin dekat ke berapa?"),
   "L-Rational(m,100)": ("l_idea", r"Itu nilai di $x = #d:c-Rational(1,100)#$. Kalau $x$ lebih dekat lagi ke $#c#$, nilainya masih berubah. Menuju berapa?"),
   "L+Rational(m,100)": ("l_idea", r"Itu nilai di $x = #d:c+Rational(1,100)#$. Kalau $x$ lebih dekat lagi ke $#c#$, nilainya masih berubah. Menuju berapa?")},
  steps=[S("Baca dari kiri", r"#d:L-Rational(m,10)#,\ #d:L-Rational(m,100)#,\ \ldots \to #L#", "a_dec_place", ask=r"Dari kolom $#d:c-Rational(1,10)#$ ke $#d:c-Rational(1,100)#$, nilainya bergerak ke mana?", why=r"Selisihnya terhadap $#L#$ mengecil dari $#d:Rational(abs(m),10)#$ menjadi $#d:Rational(abs(m),100)#$."),
         S("Baca dari kanan", r"#d:L+Rational(m,10)#,\ #d:L+Rational(m,100)#,\ \ldots \to #L#", "a_dec_place", ask="Bagaimana dengan kolom di sebelah kanan?", why="Dari sisi ini nilainya menuju bilangan yang sama."),
         S("Simpulkan", l=lim("#c#", "f(x) ="), a="L", ask=r"Apakah kolom $x = #c#$ dipakai?", why=r"Kolom tengah adalah $f(#c#)$. Limit tidak memakainya.")],
  c="1..6", L="2..9", V="0..9", m=[-3, -2, 2, 3], where="L!=V and abs(L-V)>1")
mc(r"$" + lim("#c#", "f(x) = #L#") + r"$ berarti",
   r"$f(x)$ bisa dibuat sedekat apa pun ke $#L#$, asalkan $x$ cukup dekat ke $#c#$ dan $x \neq #c#$",
   [(r"$f(#c#) = #L#$", "l_idea", r"Limit tidak mengatakan apa pun tentang nilai tepat di $x = #c#$. Bandingkan dengan $\dfrac{x^2 - 4}{x - 2}$: di $x = 2$ nilainya tidak ada, tetapi limitnya $4$."),
    (r"$f(x)$ mendekati $#L#$ tetapi tidak boleh sama dengan $#L#$", "l_idea", r"Fungsi konstan $f(x) = #L#$ selalu bernilai $#L#$, dan limitnya juga $#L#$. Jadi mencapai $#L#$ tidak dilarang."),
    (r"$f(x)$ mendekati $#c#$ kalau $x$ mendekati $#L#$", "c_fn", r"Tertukar. Yang ditulis di bawah $\lim$ adalah gerak masukan $x$, dan $#L#$ adalah tujuan keluarannya.")],
   msg=r"Limit berbicara tentang $f(x)$ di sekitar $#c#$. Nilai tepat di $#c#$ boleh sama, berbeda, atau tidak ada.", c="1..6", L="2..9", where="c!=L")
mc(r"Mengapa $" + lim("0", r"\sin\dfrac{#k#}{x}") + "$ tidak ada?",
   r"Sedekat apa pun $x$ ke $0$, nilainya terus berayun antara $-1$ dan $1$",
   [(r"Karena $\dfrac{#k#}{x}$ tidak terdefinisi di $x = 0$", "l_idea", r"Tidak terdefinisi di satu titik belum menghilangkan limit. $\dfrac{x^2 - 4}{x - 2}$ juga tidak terdefinisi di $x = 2$, tetapi limitnya ada."),
    (r"Karena nilainya membesar tanpa batas", "d_trig_fn", r"Yang membesar adalah $\dfrac{#k#}{x}$. Nilai $\sin$ dari bilangan apa pun tetap di antara $-1$ dan $1$."),
    (r"Karena limit kirinya $-1$ dan limit kanannya $1$", "l_onesided", r"Coba ikuti satu sisi saja. Dari kanan pun grafiknya bolak-balik antara $-1$ dan $1$ tanpa pernah menetap.")],
   viz=dict(x=(-1, 1), y=(-1.5, 1.5), fns=["sin(k/x)"]),
   msg=r"Limit harus satu bilangan yang didekati. Di sini tidak ada bilangan seperti itu, karena semua nilai antara $-1$ dan $1$ muncul berulang-ulang.", k="1..5")

node("l_onesided", "Limit kiri dan limit kanan", "One-sided limits", "l_idea c_pw_g", 5.1, topic="limit")
lesson(r"$x \to c^-$ berarti $x$ mendekati $c$ dari kiri ($x < c$), dan $x \to c^+$ dari kanan ($x > c$). Limit di $c$ ada hanya kalau kedua sisi menuju bilangan yang sama.",
       r"\lim_{x\to c} f(x) = L \iff \lim_{x\to c^-} f(x) = L \text{ dan } \lim_{x\to c^+} f(x) = L", ex=1,
       viz=dict(x=(-3, 5), y=(-2, 6), fns=[dict(e="x/2+1/2", hi=1), dict(e="x/2+5/2", lo=1)], pts=[(1, 1, "open"), (1, 3), ("t", "t/2+3/2+abs(t-1)/(t-1)")], sliders=[("t", -1.95, 3.95, 0.1, -0.45)]),
       trap=r"Tanda $-$ pada $c^-$ bukan bilangan negatif. $x \to 2^-$ berarti $x = 1{,}9;\ 1{,}99;\ 1{,}999;\ \ldots$")
_side = ints([("-", "kiri", "kanan", 1), ("+", "kanan", "kiri", 0)])
_jump = lambda p: one(plot([(lambda x: i(p, "A") + (x - i(p, "c")) / 2, -5, i(p, "c")), (lambda x: i(p, "B") - (x - i(p, "c")) / 2, i(p, "c"), 5)],
                           pts=[(i(p, "c"), i(p, "A"), i(p, "v") == 0), (i(p, "c"), i(p, "B"), i(p, "v") == 1)]))
q(r"Berdasarkan grafik $y = f(x)$, berapa $" + lim("#c#^{#s:s[0]#}", "f(x)") + "$?", "A*s[3]+B*(1-s[3])",
  {"B*s[3]+A*(1-s[3])": ("l_onesided", r"Itu tinggi kurva dari sisi #s:s[2]#. Tanda ${}^{#s:s[0]#}$ berarti $x$ mendekat dari #s:s[1]#."),
   "c": ("c_read", r"Itu letaknya pada sumbu-$x$. Limit dibaca pada sumbu-$y$.")},
  fig=_jump,
  steps=[S("Tentukan sisinya", r"x \to #c#^{#s:s[0]#}:\ \text{dari #s:s[1]#}", ask=r"Tanda ${}^{#s:s[0]#}$ menunjuk ke sisi mana?", why=r"${}^-$ berarti $x$ sedikit lebih kecil dari $#c#$, ${}^+$ berarti sedikit lebih besar."),
         S("Ikuti kurvanya", l=lim("#c#^{#s:s[0]#}", "f(x) ="), a="A*s[3]+B*(1-s[3])", skill="c_read", ask=r"Berapa tinggi ujung potongan di sebelah #s:s[1]#?", why="Titik penuh atau kosong tidak berpengaruh. Yang dibaca adalah tinggi yang didekati kurva.")],
  c=[-2, -1, 0, 1, 2], A=[-3, -2, -1, 1, 2, 3], B=[-3, -1, 1, 2, 4], v=[0, 1], s=_side, where="abs(A-B)>1 and c!=A and c!=B")
mc(r"Barisan mana yang mendekati $#c#$ dari kiri, seperti pada $x \to #c#^-$?", r"$#d:c-Rational(1,10)#;\ #d:c-Rational(1,100)#;\ #d:c-Rational(1,1000)#;\ \ldots$",
   [(r"$#d:c+Rational(1,10)#;\ #d:c+Rational(1,100)#;\ #d:c+Rational(1,1000)#;\ \ldots$", "l_onesided", r"Bilangan ini lebih besar dari $#c#$, jadi letaknya di kanan $#c#$."),
    (r"$-#d:c-Rational(1,10)#;\ -#d:c-Rational(1,100)#;\ -#d:c-Rational(1,1000)#;\ \ldots$", "l_onesided", r"Barisan ini mendekati $-#c#$. Tanda ${}^-$ pada $#c#^-$ menunjukkan arah, bukan bilangan negatif."),
    (r"$#d:c-1#;\ #d:c-2#;\ #d:c-3#;\ \ldots$", "l_idea", r"Barisan ini memang bergerak ke kiri, tetapi menjauhi $#c#$.")],
   msg=r"Dari kiri berarti selalu lebih kecil dari $#c#$, dan selisihnya makin mengecil.", c="2..15")
mc(r"Diketahui $" + lim("#c#^-", "f(x) = #A#") + "$, $" + lim("#c#^+", "f(x) = #B#") + r"$, dan $f(#c#) = #A#$. Berapa $" + lim("#c#", "f(x)") + "$?", "Tidak ada",
   [(r"$#A#$", "l_onesided", r"Itu tujuan dari kiri, dan kebetulan sama dengan $f(#c#)$. Dari kanan, $f(x)$ menuju bilangan lain."),
    (r"$#B#$", "l_onesided", r"Itu tujuan dari kanan saja. Dari kiri, $f(x)$ menuju bilangan lain."),
    (r"$#Rational(A+B,2)#$", "l_idea", r"Limit bukan rata-rata kedua sisi. Untuk $x$ yang sangat dekat ke $#c#$, $f(x)$ dekat ke $#A#$ atau ke $#B#$, tidak ke $#Rational(A+B,2)#$.")],
   msg=r"Kedua sisi menuju bilangan yang berbeda, jadi tidak ada satu bilangan yang didekati $f(x)$.", c="1..5", A="-4..6", B="-4..6", where="abs(A-B)>1")
graph(r"Di $x$ mana limit $f$ ada, tetapi nilainya tidak sama dengan $f(x)$? Ketuk $x$ itu pada grafik.",
      dict(x=(-5, 5), y=(-5, 5), fns=[dict(e="(x-j)/2+1", lo=-5, hi="j"), dict(e="(x-j)/2-2", lo="j", hi=5)], pts=[("j", 1), ("j", -2, "open"), ("g", "(g-j)/2-2", "open"), ("g", "(g-j)/2-2+w")]),
      dict(t="x", ok=["g"], tol=0.35),
      msg=r"Di $x = #g#$ kurva dari kiri dan kanan menuju titik kosong yang sama, tetapi titik penuhnya di tempat lain. Di $x = #j#$ ada lompatan, jadi limitnya tidak ada.", j=[-3, -2, -1], g=[1, 2, 3], w=[2, 3, -2])
q(r"$\lfloor x \rfloor$ adalah bilangan bulat terbesar yang tidak melebihi $x$. Berapa $" + lim("#n#^-", r"\lfloor x \rfloor") + "$?", "n-1",
  {"n": ("l_onesided", r"Itu $\lfloor #n# \rfloor$, juga limit dari kanan. Coba $x = #d:n-Rational(1,10)#$, sedikit di kiri $#n#$. Berapa $\lfloor x \rfloor$?"),
   "n+1": ("c_floor", r"$\lfloor x \rfloor$ tidak pernah lebih besar dari $x$, dan di sini $x$ sedikit di bawah $#n#$.")},
  steps=[S("Pilih sisi", r"#n-1# < x < #n#", ask=r"Untuk $x \to #n#^-$, $x$ ada di antara dua bilangan bulat mana?", why=r"Dari kiri berarti $x$ sedikit lebih kecil dari $#n#$, misalnya $#d:n-Rational(1,10)#$."),
         S("Bulatkan ke bawah", l=lim("#n#^-", r"\lfloor x \rfloor ="), a="n-1", skill="c_floor", ask=r"Berapa $\lfloor x \rfloor$ di seluruh selang itu?", why=r"Bilangan bulat terbesar yang tidak melebihi $x$ di selang itu selalu $#n-1#$, jadi limitnya juga $#n-1#$.")],
  n=[-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10])

node("l_laws", "Sifat-sifat limit", "Limit laws", "l_idea c_ops", 5.1, topic="limit")
lesson(r"Kalau limit $f$ dan $g$ di $c$ ada, limit dari jumlah, selisih, hasil kali, pangkat, dan akarnya dihitung dari kedua limit itu. Untuk hasil bagi ada satu syarat: limit penyebutnya tidak $0$.",
       r"\lim_{x\to c} \frac{f(x)}{g(x)} = \frac{\lim\limits_{x\to c} f(x)}{\lim\limits_{x\to c} g(x)}, \quad \lim_{x\to c} g(x) \neq 0", ex=1,
       trap=r"Memakai aturan hasil bagi saat limit penyebutnya $0$. Dalam keadaan itu, hasilnya belum bisa disimpulkan dari kedua limitnya saja.")
q(r"Diketahui $" + lim("#c#", "f(x) = #A#") + "$ dan $" + lim("#c#", "g(x) = #B#") + "$. Berapa $" + lim("#c#", r"\left[#p#f(x) - #r#g(x)\right]") + "$?", "p*A-r*B",
  {"p*A+r*B": ("a_neg_sub", r"Suku keduanya $-#r# \cdot (#B#)$. Bilangan negatif dikali bilangan negatif menghasilkan tanda apa?"),
   "A-B": ("l_laws", r"Pengali $#p#$ dan $#r#$ ikut dihitung: $\lim #p#f(x) = #p# \cdot \lim f(x)$.")},
  work=work(vals={r"#p#L_f": "p*A", r"#r#L_g": "r*B", "L": "p*A-r*B"}),
  steps=[S("Pecah selisihnya", lim("#c#", "#p#f(x)") + " - " + lim("#c#", "#r#g(x)"), ask="Limit dari selisih bisa ditulis sebagai apa?", why="Limit selisih adalah selisih limit, karena kedua limitnya ada."),
         S("Keluarkan konstanta", r"#p# \cdot (#A#) - #r# \cdot (#B#)", ask="Apa yang terjadi dengan bilangan pengali?", why=r"$\lim k f(x) = k \lim f(x)$. Setelah itu masukkan limit yang diketahui."),
         S("Hitung", l=lim("#c#", r"\left[#p#f(x) - #r#g(x)\right] ="), a="p*A-r*B", skill="a_neg_sub", ask=r"Berapa $#p*A# - (#r*B#)$?", why="Mengurangi bilangan negatif sama dengan menambah.")],
  c="1..4", A="2..6", B=[-5, -4, -3, -2], p="2..5", r="2..5", where="p!=r")
q(r"Diketahui $" + lim("#c#", "f(x) = #t[0]*u#") + "$ dan $" + lim("#c#", "g(x) = #t[1]*v#") + "$. Berapa $" + lim("#c#", r"\sqrt{f(x)^2 + g(x)^2}") + "$?", "t[2]",
  {"t[0]+t[1]": ("b_rad_sum", r"Akar tidak bisa dibagi ke penjumlahan. Hitung dulu $#t[0]**2# + #t[1]**2#$, baru tarik akarnya."),
   "t[2]**2": ("a_sqrt", r"$#t[2]**2#$ benar untuk jumlah kuadratnya. Akarnya belum diambil.")},
  work=work(vals={"L_f^2": "t[0]**2", "L_g^2": "t[1]**2", "L": "t[2]"}),
  steps=[S("Kuadratkan limitnya", r"(#t[0]*u#)^2 = #t[0]**2#,\quad (#t[1]*v#)^2 = #t[1]**2#", "a_pow_neg", ask=r"Menuju berapa $f(x)^2$ dan $g(x)^2$?", why="Limit dari pangkat adalah pangkat dari limit."),
         S("Jumlahkan", l=lim("#c#", r"\left[f(x)^2 + g(x)^2\right] ="), a="t[2]**2", ask="Menuju berapa isi akarnya?", why="Limit dari jumlah adalah jumlah limit."),
         S("Tarik akarnya", l=lim("#c#", r"\sqrt{f(x)^2 + g(x)^2} ="), a="t[2]", skill="a_sqrt", ask=r"Berapa $\sqrt{#t[2]**2#}$?", why="Limit boleh masuk ke dalam akar karena isinya menuju bilangan positif.")],
  c="1..3", t=ints([(3, 4, 5), (4, 3, 5), (6, 8, 10), (5, 12, 13), (8, 6, 10)]), u=[-1, 1], v=[-1, 1], where="u+v<2")
q(r"Diketahui $" + lim("#c#", "f(x) = #A#") + "$. Berapa $" + lim("#c#", r"\left[(x^2 + #k#)\,f(x)\right]") + "$?", "(c**2+k)*A",
  {"(A**2+k)*A": ("l_laws", r"Yang menuju $#A#$ adalah $f(x)$. $x$ sendiri menuju $#c#$."),
   "c**2+k+A": ("l_laws", r"$(x^2 + #k#)\,f(x)$ adalah hasil kali, jadi limitnya dikalikan, bukan dijumlahkan."),
   "c**2+k*A": ("b_dist", r"$f(x)$ mengalikan seluruh isi kurung, bukan hanya $#k#$.")},
  work=work(vals={"L_1": "c**2+k", "L_2": "A", "L": "(c**2+k)*A"}),
  steps=[S("Limit faktor pertama", l=lim("#c#", "(x^2 + #k#) ="), a="c**2+k", ask=r"Menuju berapa $x^2 + #k#$ jika $x \to #c#$?", why=r"$x$ menuju $#c#$, jadi $x^2$ menuju $#c**2#$."),
         S("Limit faktor kedua", l=lim("#c#", "f(x) ="), a="A", ask="Faktor yang lain sudah diketahui limitnya. Berapa?", why="Ini diberikan di soal."),
         S("Kalikan", l=lim("#c#", r"\left[(x^2 + #k#)\,f(x)\right] ="), a="(c**2+k)*A", ask="Bagaimana kedua limit itu digabung?", why="Limit dari hasil kali adalah hasil kali limit, karena keduanya ada.")],
  c="2..4", k="1..5", A=[-3, -2, 2, 3, 5], where="A!=c")
mc(r"Diketahui $" + lim("#c#", "f(x) = 0") + "$ dan $" + lim("#c#", "g(x) = 0") + "$. Berapa $" + lim("#c#", r"\dfrac{f(x)}{g(x)}") + "$?", r"Belum bisa ditentukan dari kedua limit itu saja",
   [(r"$1$", "l_laws", r"Coba $f(x) = #k#(x - #c#)$ dan $g(x) = x - #c#$. Keduanya menuju $0$. Berapa hasil baginya?"),
    (r"$0$", "l_laws", r"Coba $f(x) = #k#(x - #c#)$ dan $g(x) = x - #c#$. Keduanya menuju $0$. Berapa hasil baginya?"),
    (r"Tidak ada", "l_laws", r"Coba $f(x) = #k#(x - #c#)$ dan $g(x) = x - #c#$. Hasil baginya $#k#$ untuk setiap $x \neq #c#$, jadi limitnya ada.")],
   msg=r"Aturan hasil bagi tidak berlaku kalau limit penyebutnya $0$. Tergantung rumusnya, hasilnya bisa bilangan apa saja atau tidak ada.", c="1..5", k="2..5")

node("l_subst", "Menghitung limit dengan substitusi", "Limits by substitution", "l_laws b_eval_neg", 5.2, topic="limit")
lesson(r"Grafik polinom tidak punya lubang atau lompatan, jadi limitnya sama dengan nilainya: masukkan $x = c$. Fungsi rasional juga begitu, selama penyebutnya tidak $0$ di $c$.",
       r"\lim_{x\to c} \frac{p(x)}{q(x)} = \frac{p(c)}{q(c)} \quad \text{jika } q(c) \neq 0", ex=1,
       trap=r"Masih menulis $\lim$ setelah $x$ diganti bilangan, atau menghilangkannya selagi $x$ masih ada. $\lim$ hilang tepat ketika $c$ dimasukkan.")
q(r"Hitung $" + lim("-#c#", r"\left(#a#x^2 - #b#x + #d#\right)") + "$.", "a*c**2+b*c+d",
  {"a*c**2-b*c+d": ("b_eval_neg", r"Periksa suku tengahnya: $-#b# \cdot (-#c#)$. Tandanya apa?"),
   "-a*c**2+b*c+d": ("b_eval_neg", r"Suku tengahnya benar. Untuk suku pertama, berapa $(-#c#)^2$?"),
   "(a*c)**2+b*c+d": ("b_coef_pow", r"Pada $#a#x^2$, yang dikuadratkan hanya $x$.")},
  work=work(limit=("a*x**2-b*x+d", "x", "-c")),
  steps=[S("Masukkan nilai", r"#a#(-#c#)^2 - #b#(-#c#) + #d#", "b_eval_neg", ask=r"Ini polinom. Apa yang boleh langsung dilakukan?", why=r"Untuk polinom, limit di $c$ sama dengan nilainya di $c$. Beri kurung pada bilangan negatif."),
         S("Hitung pangkatnya", r"#a# \cdot #c**2# + #b*c# + #d#", "a_pow_neg", ask=r"Berapa $(-#c#)^2$ dan $-#b# \cdot (-#c#)$?", why="Kuadrat bilangan negatif positif, dan negatif kali negatif juga positif."),
         S("Jumlahkan", l=lim("-#c#", r"\left(#a#x^2 - #b#x + #d#\right) ="), a="a*c**2+b*c+d", skill="a_order_neg", ask="Berapa jumlahnya?", why="Kalikan dulu, baru jumlahkan.")],
  a="2..4", b="2..6", c="1..4", d="1..9", where="a*c*c!=b*c")
q(r"Hitung $" + lim("#c#", r"\dfrac{x^2 + #a#}{#x+b#}") + "$.", "Rational(c**2+a,c+b)",
  {"c+Rational(a,b)": ("b_rat_cancel", r"Sepertinya $x^2$ dibagi $x$ dan $#a#$ dibagi $#b#$ sendiri-sendiri. Coba dengan $x = 1$: apakah $\dfrac{1 + #a#}{1 #+b#}$ sama dengan $1 #+Rational(a,b)#$?"),
   "Rational(2*c+a,c+b)": ("a_pow", r"$(#c#)^2$ berarti $#c#$ dikali $#c#$, bukan dikali $2$.")},
  work=work(limit=("(x**2+a)/(x+b)", "x", "c")),
  steps=[S("Periksa penyebutnya", l="#x+b# =", a="c+b", skill="b_rat_undef", ask=r"Berapa nilai penyebut di $x = #c#$? Apakah $0$?", why=r"Penyebutnya tidak $0$, jadi $x = #c#$ boleh langsung dimasukkan."),
         S("Hitung pembilangnya", l="x^2 + #a# =", a="c**2+a", skill="b_eval", ask=r"Berapa pembilangnya di $x = #c#$?", why=r"$(#c#)^2 = #c**2#$."),
         S("Bagi", l=lim("#c#", r"\dfrac{x^2 + #a#}{#x+b#} ="), a="Rational(c**2+a,c+b)", skill="a_fr_simp", ask="Tulis hasil baginya sesederhana mungkin.", why="Limit hasil bagi adalah hasil bagi limit, karena limit penyebutnya tidak $0$.")],
  c=[-4, -3, -1, 1, 3, 4, 5], a="1..7", b=[-6, -2, 2, 3, 5, 6], where="c+b!=0 and abs(c+b)!=1 and b!=-1")
q(r"Hitung $" + lim("#c#", r"\dfrac{\sqrt{x^2 + #t[1]**2#}}{x}") + "$.", "Rational(t[2],c)",
  {"Rational(c+t[1],c)": ("b_rad_sum", r"$\sqrt{x^2 + #t[1]**2#}$ bukan $x + #t[1]#$. Hitung dulu isi akarnya di $x = #c#$."),
   "Rational(-t[2],c)": ("b_rad_var", r"Akarnya selalu positif, sedangkan penyebutnya $#c#$. Periksa lagi tandanya."),
   "Rational(t[2]**2,c)": ("a_sqrt", r"Isi akarnya memang $#t[2]**2#$. Akarnya belum diambil.")},
  work=work(limit=("sqrt(x**2+t[1]**2)/x", "x", "c")), let={"c": "u*t[0]"},
  steps=[S("Periksa penyebutnya", r"x \to #c# \neq 0", "b_rat_undef", ask=r"Apakah penyebutnya $0$ di $x = #c#$?", why=r"Tidak, dan isi akarnya positif, jadi $x = #c#$ boleh langsung dimasukkan."),
         S("Hitung isi akar", l="x^2 + #t[1]**2# =", a="t[2]**2", skill="b_eval", ask=r"Berapa isi akarnya di $x = #c#$?", why=r"$#t[0]**2# + #t[1]**2# = #t[2]**2#$."),
         S("Tarik akar dan bagi", l=lim("#c#", r"\dfrac{\sqrt{x^2 + #t[1]**2#}}{x} ="), a="Rational(t[2],c)", skill="a_sqrt", ask=r"Berapa $\dfrac{\sqrt{#t[2]**2#}}{#c#}$?", why="Jumlahkan dulu di dalam akar, baru tarik akarnya.")],
  t=ints([(3, 4, 5), (4, 3, 5), (6, 8, 10), (8, 6, 10), (5, 12, 13), (12, 5, 13), (8, 15, 17), (15, 8, 17)]), u=[-1, 1])
mc(r"Limit mana yang boleh langsung dihitung dengan memasukkan $x = #c#$?", "$" + lim("#c#", r"\dfrac{x - #c#}{x^2 + #c**2#}") + "$",
   [("$" + lim("#c#", r"\dfrac{x^2 - #c**2#}{x - #c#}") + "$", "b_rat_undef", r"Di $x = #c#$ penyebutnya $0$, jadi rumus hasil bagi belum bisa dipakai."),
    ("$" + lim("#c#", r"\dfrac{x + #a#}{#c# - x}") + "$", "b_rat_undef", r"Berapa nilai $#c# - x$ di $x = #c#$?"),
    ("$" + lim("#c#", r"\dfrac{x + #a#}{#expand((x-c)*(x+c+a))#}") + "$", "b_rat_undef", r"Hitung penyebutnya di $x = #c#$: $#c**2# + #a*c# - #c*(c+a)#$.")],
   msg=r"Penyebut $x^2 + #c**2#$ bernilai $#2*c**2#$ di $x = #c#$, bukan $0$. Pembilangnya boleh $0$: limitnya $0$.", c="2..6", a="2..5", where="a!=c")

node("l_form", "Membaca hasil substitusi: bilangan, 0/0, atau k/0", "Reading the form: a number, 0/0 or k/0", "l_subst b_rat_undef", 5.3, topic="limit")
lesson(r"Masukkan dulu $x = c$, lalu baca hasilnya. Kalau keluar bilangan, itu limitnya. Kalau keluar $\dfrac00$, limitnya belum diketahui dan bentuknya harus diubah dulu.",
       r"\frac{0}{0} \Rightarrow \text{ubah bentuknya} \qquad \frac{k}{0}\ (k \neq 0) \Rightarrow \text{tidak ada limit berupa bilangan}", ex=2,
       trap=r"Menjawab $\dfrac00$ dengan $0$, $1$, atau “tidak ada”. $\dfrac00$ hanya berarti cara ini belum cukup.")
match(r"Masukkan $x = #c#$ ke tiap fungsi. Pasangkan dengan kesimpulannya untuk $x \to #c#$.",
      [(r"$\dfrac{x^2 - #c**2#}{x - #c#}$", r"$\dfrac00$: ubah dulu bentuknya"),
       (r"$\dfrac{x + #a#}{x - #c#}$", r"$\dfrac{#a+c#}{0}$: tidak ada limit berupa bilangan"),
       (r"$\dfrac{x - #c#}{x + #a#}$", r"$\dfrac{0}{#a+c#}$: limitnya $0$"),
       (r"$\dfrac{x + #a#}{x + #c#}$", r"$\dfrac{#a+c#}{#2*c#}$: ini limitnya")],
      msg=r"Yang perlu dikerjakan lebih lanjut hanya $\dfrac00$. Pembilang $0$ dengan penyebut bukan $0$ langsung memberi $0$.", c="2..6", a="1..7", where="a!=c")
q(r"Agar $" + lim("#c#", r"\dfrac{x^2 #+a*x# + k}{#x-c#}") + "$ ada (berupa bilangan), berapa nilai $k$?", "-c**2-a*c",
  {"c**2+a*c": ("b_eq1", r"Masukkan $k$-mu ke pembilang di $x = #c#$. Apakah hasilnya $0$?"),
   "0": ("l_form", r"Kalau $k = 0$, pembilangnya menuju $#c**2+a*c#$ sedangkan penyebutnya menuju $0$. Apa yang terjadi pada hasil baginya?")},
  labels=["$k =$"], work=work(solve=("k", ["-c**2-a*c"])),
  steps=[S("Lihat penyebutnya", "#x-c# \\to 0", "b_rat_undef", ask=r"Menuju berapa penyebutnya jika $x \to #c#$?", why=r"Penyebutnya menuju $0$. Kalau pembilangnya tidak ikut menuju $0$, hasil baginya membesar tanpa batas."),
         S("Tentukan syarat pembilang", r"(#c#)^2 #+a# \cdot (#c#) + k = 0", ask=r"Pembilangnya harus menuju berapa supaya limitnya masih mungkin ada?", why=r"Hanya bentuk $\dfrac00$ yang masih mungkin punya limit berupa bilangan. Jadi pembilangnya harus $0$ di $x = #c#$."),
         S("Selesaikan", l="k =", a="-c**2-a*c", skill="b_eq1", ask=r"Berapa $k$ dari $#c**2+a*c# + k = 0$?", why=r"Dengan $k$ ini $#x-c#$ menjadi faktor pembilang, jadi bisa dicoret dan limitnya memang ada.")],
  c=[-3, -2, -1, 1, 2, 3, 4], a=[-5, -4, -3, -2, 2, 3, 4, 5], where="c+a!=0")
tap(r"Di $x = #c#$ pecahan ini berbentuk $\dfrac00$. Ketuk semua faktor yang menyebabkannya.", r"\dfrac{<<r:(x + #a#)>>\,<<p:(x - #c#)>>}{<<q:(x - #c#)>>\,<<s:(x - #b#)>>}", "p q",
    {"r": ("l_form", r"Masukkan $x = #c#$ ke $x + #a#$. Hasilnya $#c+a#$, bukan $0$."), "s": ("l_form", r"Masukkan $x = #c#$ ke $x - #b#$. Hasilnya $#c-b#$, bukan $0$.")},
    msg=r"$x - #c#$ bernilai $0$ di $x = #c#$, di pembilang dan di penyebut. Itulah faktor yang nanti dicoret.", a="1..6", b="1..7", c="2..6", where="b!=c")

ZZ = r"Mendapat $\dfrac00$ tidak berarti limitnya $0$. "
node("l_factor", "Limit 0/0 dengan memfaktorkan", "0/0 limits by factoring", "l_form b_rat_simp", 5.4, topic="limit")
lesson(r"Kalau pembilang dan penyebut berupa polinom dan keduanya $0$ di $x = c$, maka $x - c$ adalah faktor bersama. Faktorkan, coret $x - c$, lalu masukkan $x = c$. Mencoret boleh karena dalam limit $x \neq c$.",
       r"\lim_{x\to c} \frac{(x - c)\,p(x)}{(x - c)\,q(x)} = \lim_{x\to c} \frac{p(x)}{q(x)}", ex=1,
       trap=r"Mencoret suku, bukan faktor. Pada $\dfrac{x^2 - 4}{x - 2}$, $x^2$ dan $x$ tidak bisa dicoret sebelum pembilangnya difaktorkan.")
q(r"Hitung $" + lim("#c#", r"\dfrac{#expand((x-c)*(x+b))#}{#x-c#}") + "$.", "c+b",
  {"0": ("l_form", ZZ + r"Faktorkan pembilangnya, coret $#x-c#$, baru masukkan $x = #c#$."),
   "c-b": ("b_fac_tri", r"Periksa pemfaktoranmu dengan mengalikannya lagi. Apakah $(#x-c#)(#x-b#)$ kembali menjadi $#expand((x-c)*(x+b))#$?"),
   "b": ("l_factor", r"$#x+b#$ sudah tersisa dengan benar. Sekarang masukkan $x = #c#$, bukan $x = 0$.")},
  work=work(limit=("expand((x-c)*(x+b))/(x-c)", "x", "c")),
  steps=[S("Masukkan $x = #c#$", r"\dfrac{0}{0}", "l_form", ask=r"Apa yang keluar kalau $x = #c#$ langsung dimasukkan?", why=r"Pembilang dan penyebutnya $0$, jadi $#x-c#$ adalah faktor keduanya."),
         S("Faktorkan pembilang", l="#expand((x-c)*(x+b))# =", a="(x-c)*(x+b)", skill="b_fac_tri", ask=r"Salah satu faktornya $#x-c#$. Faktor yang lain apa?", why=r"Cari dua bilangan yang hasil kalinya $#-c*b#$ dan jumlahnya $#b-c#$."),
         S("Coret faktor bersama", l=r"\dfrac{#expand((x-c)*(x+b))#}{#x-c#} =", a="x+b", skill="b_rat_simp", ask=r"Apa yang tersisa setelah $#x-c#$ dicoret?", why=r"Ini berlaku untuk setiap $x \neq #c#$, dan limit memang tidak memakai $x = #c#$."),
         S("Masukkan $x = #c#$ lagi", l=lim("#c#", r"\dfrac{#expand((x-c)*(x+b))#}{#x-c#} ="), a="c+b", skill="l_subst", ask=r"Berapa $#x+b#$ di $x = #c#$?", why=r"Yang tersisa adalah polinom, jadi langsung dimasukkan.")],
  c=[-4, -3, -2, 1, 2, 3, 4, 5], b=[-7, -6, -5, -1, 1, 2, 3, 4, 6, 7], where="b+c!=0 and b!=c")
q(r"Hitung $" + lim("#c#", r"\dfrac{#expand((x-c)*(p*x+a))#}{#expand((x-c)*(x+b))#}") + "$.", "Rational(p*c+a,c+b)",
  {"p": ("l_factor", r"Membandingkan koefisien $x^2$ adalah cara untuk $x \to \infty$. Di sini $x \to #c#$, jadi faktorkan dulu."),
   "Rational(a,b)": ("l_factor", r"Itu nilai pecahannya di $x = 0$. Setelah $#x-c#$ dicoret, masukkan $x = #c#$."),
   "0": ("l_form", ZZ + r"Pembilang dan penyebut punya faktor yang sama. Faktor apa?")},
  work=work(limit=("expand((x-c)*(p*x+a))/expand((x-c)*(x+b))", "x", "c")),
  steps=[S("Masukkan $x = #c#$", r"\dfrac{0}{0}", "l_form", ask=r"Apa yang keluar kalau $x = #c#$ langsung dimasukkan?", why=r"Keduanya $0$ di $x = #c#$, jadi $#x-c#$ adalah faktor pembilang dan penyebut."),
         S("Faktorkan pembilang", l="#expand((x-c)*(p*x+a))# =", a="(x-c)*(p*x+a)", skill="b_fac_tri2", ask=r"Satu faktornya $#x-c#$. Berapa kali $x$, dan ditambah berapa, faktor yang lain?", why=r"Suku pertama $#p*x**2#$ memberi $#p*x#$, dan suku terakhir $#-a*c#$ dibagi $#-c#$ memberi $#a#$."),
         S("Faktorkan penyebut", l="#expand((x-c)*(x+b))# =", a="(x-c)*(x+b)", skill="b_fac_tri", ask=r"Faktorkan penyebutnya. Satu faktornya juga $#x-c#$.", why=r"Suku terakhir $#-b*c#$ dibagi $#-c#$ memberi $#b#$."),
         S("Coret faktor bersama", r"\dfrac{#p*x+a#}{#x+b#}", "b_rat_simp", ask="Apa yang tersisa?", why=r"Yang boleh dicoret hanya faktor $#x-c#$, karena $x \neq #c#$."),
         S("Masukkan $x = #c#$ lagi", l=lim("#c#", r"\dfrac{#p*x+a#}{#x+b#} ="), a="Rational(p*c+a,c+b)", skill="l_subst", ask=r"Berapa nilainya di $x = #c#$?", why=r"Penyebutnya sekarang $#c+b#$, bukan $0$.")],
  c=[-3, -2, 2, 3, 4], p=[1, 2, 3], a=[-5, -1, 1, 3, 5], b=[-5, -1, 1, 2, 4], where="c+b!=0 and p*c+a!=0 and a!=p*b and gcd(p,a)==1 and p*c+a!=c+b")
q(r"Hitung $\lim\limits_{h\to 0} \dfrac{(#a# + h)^2 - #a**2#}{#k*h#}$.", "Rational(2*a,k)",
  {"0": ("b_sq", r"Jabarkan $(#a# + h)^2$ selengkapnya. Selain $#a**2#$ dan $h^2$, masih ada satu suku lagi."),
   "Rational(a,k)": ("b_sq", r"Suku tengah dari $(#a# + h)^2$ adalah $2 \cdot #a# \cdot h$."),
   "2*a": ("b_rat_simp", r"Pembilangnya sudah benar. Penyebutnya $#k#h$, jadi bilangan $#k#$ masih tersisa setelah $h$ dicoret.")},
  work=work(limit=("((a+h)**2-a**2)/(k*h)", "h", "0")),
  steps=[S("Jabarkan kuadratnya", l="(#a# + h)^2 =", a="a**2+2*a*h+h**2", skill="b_sq", ask=r"Jabarkan $(#a# + h)^2$.", why=r"Kuadrat pertama, dua kali hasil kali, kuadrat kedua."),
         S("Kurangi", l="(#a# + h)^2 - #a**2# =", a="2*a*h+h**2", skill="b_poly_add", ask=r"Apa yang tersisa setelah dikurangi $#a**2#$?", why=r"Kedua $#a**2#$ saling menghapus. Semua suku yang tersisa memuat $h$."),
         S("Coret $h$", l=r"\dfrac{(#a# + h)^2 - #a**2#}{#k*h#} =", a="(2*a+h)/k", skill="b_rat_simp", ask=r"Keluarkan $h$ dari pembilang, lalu coret.", why=r"$h(#2*a# + h)$ dibagi $#k*h#$. Boleh, karena $h \neq 0$."),
         S("Masukkan $h = 0$", l=r"\lim\limits_{h\to 0} \dfrac{(#a# + h)^2 - #a**2#}{#k*h#} =", a="Rational(2*a,k)", skill="l_subst", ask=r"Berapa hasilnya di $h = 0$?", why=r"Setelah $h$ dicoret, penyebutnya tidak lagi $0$.")],
  a="2..9", k=[2, 3, 4, 5], where="gcd(a,k)<k")
q(r"Hitung $" + lim("#c#", r"\dfrac{x^3 #+-c**3#}{#x-c#}") + "$.", "3*c**2",
  {"0": ("b_fac_cubes", ZZ + r"$x^3 #+-c**3#$ bukan $(#x-c#)^3$. Periksa rumus selisih atau jumlah pangkat tiga."),
   "2*c**2": ("b_fac_cubes", r"Faktor keduanya punya tiga suku. Kalikan $(#x-c#)(x^2 + #c**2#)$: apakah hasilnya $x^3 #+-c**3#$?"),
   "c**2": ("b_fac_cubes", r"Faktor keduanya $#x**2+c*x+c**2#$. Masukkan $x = #c#$ ke ketiga sukunya.")},
  work=work(limit=("(x**3-c**3)/(x-c)", "x", "c")),
  steps=[S("Masukkan $x = #c#$", r"\dfrac{0}{0}", "l_form", ask=r"Apa yang keluar kalau $x = #c#$ langsung dimasukkan?", why=r"$(#c#)^3 = #c**3#$, jadi pembilangnya $0$."),
         S("Faktorkan pembilang", l="x^3 #+-c**3# =", a="(x-c)*(x**2+c*x+c**2)", skill="b_fac_cubes", ask=r"Tulis pembilangnya sebagai $(#x-c#)$ kali tiga suku.", why=r"$a^3 - b^3 = (a - b)(a^2 + ab + b^2)$ dengan $a = x$ dan $b = #c#$."),
         S("Coret faktor bersama", l=r"\dfrac{x^3 #+-c**3#}{#x-c#} =", a="x**2+c*x+c**2", skill="b_rat_simp", ask=r"Apa yang tersisa setelah $#x-c#$ dicoret?", why=r"Berlaku untuk $x \neq #c#$."),
         S("Masukkan $x = #c#$ lagi", l=lim("#c#", r"\dfrac{x^3 #+-c**3#}{#x-c#} ="), a="3*c**2", skill="l_subst", ask=r"Berapa nilainya di $x = #c#$?", why=r"Ketiga sukunya sama-sama bernilai $#c**2#$.")],
  c=[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 10])
flaw(r"Baris mana yang pertama salah?",
     [lim("#c#", r"\dfrac{#expand((x-c)*(x+b))#}{x^2 - #c**2#}"), "= " + lim("#c#", r"\dfrac{(x - #c#)(x + #b#)}{(x - #c#)(x + #c#)}"), "= " + lim("#c#", r"\dfrac{x + #b#}{x + #c#}"), r"= \dfrac{#b#}{#c#}"], 3, r"= \dfrac{#c# + #b#}{#c# + #c#} = #Rational(c+b,2*c)#", tag="b_rat_cancel",
     msg=r"$x$ pada $\dfrac{x + #b#}{x + #c#}$ adalah suku, bukan faktor, jadi tidak bisa dicoret. Masukkan $x = #c#$.", c="2..6", b="1..9", where="b!=c")

node("l_conj", "Limit 0/0 dengan bentuk akar", "0/0 limits with roots", "l_form b_conj", 5.5, topic="limit")
lesson(r"Kalau $\dfrac00$ muncul bersama akar, kalikan pembilang dan penyebut dengan bentuk sekawannya. Akarnya hilang karena $(\sqrt A - b)(\sqrt A + b) = A - b^2$, dan faktor yang membuat $0$ jadi terlihat.",
       r"\frac{\sqrt{x} - k}{x - k^2} \cdot \frac{\sqrt{x} + k}{\sqrt{x} + k} = \frac{x - k^2}{(x - k^2)(\sqrt{x} + k)} = \frac{1}{\sqrt{x} + k}", ex=1,
       trap=r"Menjabarkan bagian yang tidak memuat selisih akar. Biarkan $(x - k^2)(\sqrt{x} + k)$ tetap berupa perkalian supaya bisa dicoret.")
_cj = r"\dfrac{\sqrt{#x+a#} - #k#}{#x-c#}"
q(r"Hitung $" + lim("#c#", _cj) + "$.", "Rational(1,2*k)",
  {"0": ("l_form", ZZ + r"Kalikan pembilang dan penyebut dengan $\sqrt{#x+a#} + #k#$."),
   "2*k": ("l_conj", r"$\sqrt{#x+a#} + #k#$ memang menuju $#2*k#$. Letaknya di pembilang atau di penyebut?"),
   "Rational(1,k)": ("l_conj", r"Yang tersisa di penyebut adalah $\sqrt{#x+a#} + #k#$. Berapa nilai akarnya di $x = #c#$?")},
  work=work(limit=("(sqrt(x+a)-k)/(x-c)", "x", "c")), let={"c": "k**2-a"},
  steps=[S("Masukkan $x = #c#$", r"\dfrac{\sqrt{#k**2#} - #k#}{0} = \dfrac{0}{0}", "l_form", ask=r"Apa yang keluar kalau $x = #c#$ langsung dimasukkan?", why=r"Bentuknya $\dfrac00$ dan ada akar, jadi pakai bentuk sekawan."),
         S("Kalikan dengan sekawan", l=r"(\sqrt{#x+a#} - #k#)(\sqrt{#x+a#} + #k#) =", a="x-c", skill="b_conj", ask=r"Kalikan pembilangnya dengan $\sqrt{#x+a#} + #k#$. Hasilnya apa?", why=r"$(\sqrt{#x+a#})^2 - #k#^2 = #x+a# - #k**2#$."),
         S("Coret faktor bersama", l=_cj + " =", a="1/(sqrt(x+a)+k)", skill="b_rat_simp", ask=r"Penyebutnya sekarang $(#x-c#)(\sqrt{#x+a#} + #k#)$. Apa yang tersisa setelah dicoret?", why=r"$#x-c#$ ada di pembilang dan penyebut. Pembilangnya tinggal $1$."),
         S("Masukkan $x = #c#$ lagi", l=lim("#c#", _cj + " ="), a="Rational(1,2*k)", skill="l_subst", ask=r"Berapa nilainya di $x = #c#$?", why=r"$\sqrt{#k**2#} + #k# = #2*k#$.")],
  k="2..7", a=[0, 1, 2, 3, 5, 6, 7, 10], where="k*k!=a")
_cr = r"\dfrac{#x-c#}{\sqrt{#p*x+a#} - #k#}"
q(r"Hitung $" + lim("#c#", _cr) + "$.", "Rational(2*k,p)",
  {"0": ("l_form", ZZ + r"Kalikan pembilang dan penyebut dengan $\sqrt{#p*x+a#} + #k#$."),
   "Rational(p,2*k)": ("l_conj", r"Terbalik. Akarnya ada di penyebut, jadi setelah dikali sekawan, $\sqrt{#p*x+a#} + #k#$ berada di pembilang."),
   "2*k": ("b_fac_gcf", r"Penyebutnya menjadi $#p*x-p*c# = #p#(#x-c#)$. Bilangan $#p#$ masih tersisa setelah dicoret.")},
  work=work(limit=("(x-c)/(sqrt(p*x+a)-k)", "x", "c")), let={"a": "k**2-p*c"},
  steps=[S("Masukkan $x = #c#$", r"\dfrac{0}{\sqrt{#k**2#} - #k#} = \dfrac{0}{0}", "l_form", ask=r"Apa yang keluar kalau $x = #c#$ langsung dimasukkan?", why=r"Bentuknya $\dfrac00$ dan akarnya ada di penyebut."),
         S("Kalikan dengan sekawan", l=r"(\sqrt{#p*x+a#} - #k#)(\sqrt{#p*x+a#} + #k#) =", a="p*x-p*c", skill="b_conj", ask=r"Penyebutnya dikali $\sqrt{#p*x+a#} + #k#$. Hasilnya apa?", why=r"$#p*x+a# - #k**2#$."),
         S("Keluarkan faktornya", r"#p*x-p*c# = #p#(#x-c#)", "b_fac_gcf", ask=r"Tulis penyebut itu supaya $#x-c#$ terlihat.", why=r"Pembilangnya memuat $#x-c#$, jadi faktor inilah yang dicari."),
         S("Coret faktor bersama", l=_cr + " =", a="(sqrt(p*x+a)+k)/p", skill="b_rat_simp", ask="Apa yang tersisa?", why=r"$#x-c#$ hilang dari pembilang dan penyebut."),
         S("Masukkan $x = #c#$ lagi", l=lim("#c#", _cr + " ="), a="Rational(2*k,p)", skill="l_subst", ask=r"Berapa nilainya di $x = #c#$?", why=r"$\sqrt{#k**2#} + #k# = #2*k#$.")],
  k="2..6", p=[2, 3, 5], c=[-2, -1, 1, 2, 3, 4], where="k*k!=p*c")
mc(r"Untuk menghitung $" + lim("#k*k-a#", r"\dfrac{\sqrt{x + #a#} - #k#}{x - #k*k-a#}") + "$, pembilang dan penyebut dikalikan dengan", r"$\sqrt{x + #a#} + #k#$",
   [(r"$\sqrt{x + #a#} - #k#$", "b_conj", r"Pembilangnya menjadi $(\sqrt{x + #a#} - #k#)^2$. Setelah dijabarkan, apakah akarnya hilang?"),
    (r"$\sqrt{x - #a#} + #k#$", "b_conj", r"Yang diubah adalah tanda di antara kedua suku, bukan tanda di dalam akar."),
    (r"$x + #k*k-a#$", "b_conj", r"Akarnya ada di pembilang. Mengalikannya dengan $x + #k*k-a#$ tidak menghilangkan akar.")],
   msg=r"Dengan tanda di tengah dibalik, hasil kalinya $x + #a# - #k**2#$: tanpa akar, dan sama dengan $x - #k*k-a#$.", k="2..7", a="1..7", where="k*k>a+1")
order(r"Susun langkah menghitung $" + lim("0", r"\dfrac{\sqrt{x + #k*k#} - #k#}{x}") + "$.",
      ["$" + lim("0", r"\dfrac{\sqrt{x + #k*k#} - #k#}{x} \cdot \dfrac{\sqrt{x + #k*k#} + #k#}{\sqrt{x + #k*k#} + #k#}") + "$", "$" + lim("0", r"\dfrac{(x + #k*k#) - #k*k#}{x(\sqrt{x + #k*k#} + #k#)}") + "$",
       "$" + lim("0", r"\dfrac{x}{x(\sqrt{x + #k*k#} + #k#)}") + "$", "$" + lim("0", r"\dfrac{1}{\sqrt{x + #k*k#} + #k#}") + "$", r"$\dfrac{1}{#2*k#}$"],
      extra=["$" + lim("0", r"\dfrac{\sqrt{x}}{x}") + "$"],
      msg=r"$\sqrt{x + #k*k#} - #k#$ tidak sama dengan $\sqrt{x}$. Akar tidak bisa dibagi ke penjumlahan, karena itu dipakai bentuk sekawan.", k="2..12")

node("l_frac", "Limit 0/0 dengan pecahan bertingkat", "0/0 limits with complex fractions", "l_form b_rat_complex", 5.5, topic="limit")
lesson(r"Kalau pembilangnya selisih dua pecahan, satukan dulu dengan penyebut bersama. Setelah itu faktor yang membuat $\dfrac00$ muncul di pembilang dan bisa dicoret.",
       r"\frac{\frac1x - \frac1c}{x - c} = \frac{c - x}{cx} \cdot \frac{1}{x - c} = -\frac{1}{cx}", ex=1,
       trap=r"$c - x$ dan $x - c$ berlawanan tanda, jadi $\dfrac{c - x}{x - c} = -1$, bukan $1$.")
_cf = r"\dfrac{\frac{1}{#x+a#} - \frac{1}{#k#}}{#x-c#}"
q(r"Hitung $" + lim("#c#", _cf) + "$.", "-Rational(1,k**2)",
  {"Rational(1,k**2)": ("b_rat_opp", r"Besarnya benar. Periksa tandanya: apakah $#c-x#$ dan $#x-c#$ sama?"),
   "0": ("l_form", ZZ + r"Satukan dulu kedua pecahan di pembilang."),
   "-Rational(1,k)": ("b_rat_add", r"Penyebut bersamanya $#k#(#x+a#)$. Kedua faktor itu masih ada setelah $#x-c#$ dicoret."),
   "-1": ("b_rat_add", r"Setelah kedua pecahan disatukan, penyebutnya $#k#(#x+a#)$. Penyebut itu tidak hilang.")},
  work=work(limit=("(1/(x+a)-1/k)/(x-c)", "x", "c")), let={"c": "k-a"},
  steps=[S("Masukkan $x = #c#$", r"\dfrac{\frac{1}{#k#} - \frac{1}{#k#}}{0} = \dfrac{0}{0}", "l_form", ask=r"Apa yang keluar kalau $x = #c#$ langsung dimasukkan?", why=r"Bentuknya $\dfrac00$ dan pembilangnya selisih dua pecahan."),
         S("Samakan penyebut", r"\dfrac{1}{#x+a#} - \dfrac{1}{#k#} = \dfrac{#k# - (#x+a#)}{#k#(#x+a#)} = \dfrac{#c-x#}{#k#(#x+a#)}", l=r"\dfrac{1}{#x+a#} - \dfrac{1}{#k#} =", a="(c-x)/(k*(x+a))", skill="b_rat_add", ask="Jadikan pembilangnya satu pecahan.", why=r"Penyebut bersamanya $#k#(#x+a#)$. Beri kurung pada $#x+a#$ saat dikurangkan."),
         S("Bagi dengan $#x-c#$", _cf + r" = \dfrac{#c-x#}{#k#(#x+a#)(#x-c#)} = -\dfrac{1}{#k#(#x+a#)}", l=_cf + " =", a="-1/(k*(x+a))", skill="b_rat_opp", ask=r"Bagi dengan $#x-c#$, lalu coret. Hati-hati dengan tandanya.", why=r"$#c-x# = -(#x-c#)$, jadi yang tersisa di pembilang $-1$."),
         S("Masukkan $x = #c#$ lagi", l=lim("#c#", _cf + " ="), a="-Rational(1,k**2)", skill="l_subst", ask=r"Berapa nilainya di $x = #c#$?", why=r"$#x+a#$ bernilai $#k#$, jadi penyebutnya $#k# \cdot #k#$.")],
  k="2..8", a="1..6", where="k!=a")
_cg = r"\dfrac{\frac{#m*c#}{x} - #m#}{x - #c#}"
q(r"Hitung $" + lim("#c#", _cg) + "$.", "-Rational(m,c)",
  {"Rational(m,c)": ("b_rat_opp", r"Besarnya benar. Pembilangnya $#m*c# - #m#x = #m#(#c# - x)$. Apa hubungan $#c# - x$ dengan $x - #c#$?"),
   "-m": ("b_rat_complex", r"Setelah disatukan, pembilangnya $\dfrac{#m*c# - #m#x}{x}$. Penyebut $x$ itu masih ada setelah dicoret."),
   "0": ("l_form", ZZ + r"Satukan $\dfrac{#m*c#}{x} - #m#$ menjadi satu pecahan.")},
  work=work(limit=("(m*c/x-m)/(x-c)", "x", "c")),
  steps=[S("Samakan penyebut", l=r"\dfrac{#m*c#}{x} - #m# =", a="(m*c-m*x)/x", skill="b_rat_add", ask=r"Tulis $\dfrac{#m*c#}{x} - #m#$ sebagai satu pecahan.", why=r"$#m# = \dfrac{#m#x}{x}$."),
         S("Faktorkan", r"#m*c# - #m#x = -#m#(x - #c#)", l=r"#m*c# - #m#x =", a="-m*(x-c)", skill="b_fac_gcf", ask=r"Tulis pembilangnya sebagai bilangan kali $(x - #c#)$.", why=r"Keluarkan $-#m#$ supaya faktornya sama persis dengan penyebut $x - #c#$."),
         S("Coret faktor bersama", l=_cg + " =", a="-m/x", skill="b_rat_complex", ask=r"Bagi dengan $x - #c#$. Apa yang tersisa?", why=r"Penyebut $x$ dari pecahan kecil tetap ada."),
         S("Masukkan $x = #c#$", l=lim("#c#", _cg + " ="), a="-Rational(m,c)", skill="l_subst", ask=r"Berapa nilainya di $x = #c#$?", why=r"Sekarang penyebutnya $#c#$, bukan $0$.")],
  m="2..7", c="2..7", where="m!=c")
flaw(r"Baris mana yang pertama salah?",
     [lim("#c#", r"\dfrac{\frac{1}{x} - \frac{1}{#c#}}{x - #c#}"), "= " + lim("#c#", r"\dfrac{\frac{#c# - x}{#c#x}}{x - #c#}"), "= " + lim("#c#", r"\dfrac{#c# - x}{#c#x(x - #c#)}"), "= " + lim("#c#", r"\dfrac{1}{#c#x}"), r"= \dfrac{1}{#c*c#}"],
     3, "= " + lim("#c#", r"\left(-\dfrac{1}{#c#x}\right)"), tag="b_rat_opp",
     msg=r"$#c# - x = -(x - #c#)$, jadi mencoretnya menyisakan $-1$. Limitnya $-\dfrac{1}{#c*c#}$.", c="2..12")

node("l_pw", "Limit fungsi sepotong-sepotong", "Limits of piecewise functions", "l_onesided l_subst", 5.3, topic="limit")
lesson(r"Di titik pergantian rumus, hitung limit kiri dengan rumus yang berlaku di kiri dan limit kanan dengan rumus yang berlaku di kanan. Kalau sama, itulah limitnya. Kalau berbeda, limitnya tidak ada.",
       r"f(x) = \begin{cases} g(x) & x < c \\ h(x) & x \geq c \end{cases} \quad\Rightarrow\quad \lim_{x\to c^-} f(x) = \lim_{x\to c^-} g(x),\quad \lim_{x\to c^+} f(x) = \lim_{x\to c^+} h(x)", ex=1,
       trap=r"Memakai rumus yang memuat $\leq$ atau $\geq$ untuk kedua sisi. Tanda sama dengan hanya menentukan $f(c)$.")
q(r"Diketahui $f(x) = \begin{cases} #x**2+a# & x < #c# \\ #b*x+d# & x \geq #c# \end{cases}$. Berapa $" + lim("#c#^{#s:s[0]#}", "f(x)") + "$?", "(c**2+a)*s[3]+(b*c+d)*(1-s[3])",
  {"(c**2+a)*(1-s[3])+(b*c+d)*s[3]": ("l_onesided", r"Itu memakai rumus untuk sisi #s:s[2]#. $x \to #c#^{#s:s[0]#}$ berarti $x$ mendekat dari #s:s[1]#. Rumus mana yang berlaku di sana?")},
  steps=[S("Pilih rumusnya", l="f(x) =", a="(x**2+a)*s[3]+(b*x+d)*(1-s[3])", skill="c_pw", ask=r"Rumus mana yang berlaku di sebelah #s:s[1]# $x = #c#$?", why=r"$x \to #c#^{#s:s[0]#}$ berarti $x$ mendekat dari #s:s[1]#."),
         S("Masukkan $x = #c#$", l=lim("#c#^{#s:s[0]#}", "f(x) ="), a="(c**2+a)*s[3]+(b*c+d)*(1-s[3])", skill="l_subst", ask=r"Berapa nilai rumus itu di $x = #c#$?", why="Rumusnya polinom, jadi limitnya didapat dengan substitusi.")],
  c=[-2, -1, 1, 2, 3], a=[-3, -1, 1, 2, 4], b=[-2, 2, 3], d=[-1, 1, 3, 5], s=_side, where="c*c+a!=b*c+d")
q(r"Diketahui $f(x) = \begin{cases} #a*x+b# & x < #c# \\ #V# & x = #c# \\ #x**2+a*c+b-c**2# & x > #c# \end{cases}$. Berapa $" + lim("#c#", "f(x)") + "$?", "a*c+b",
  {"V": ("l_idea", r"Itu $f(#c#)$. Limit melihat $x$ di sekitar $#c#$. Rumus mana yang berlaku di kiri dan di kanan?")},
  work=work(vals={"L_-": "a*c+b", "L_+": "a*c+b", "L": "a*c+b"}),
  steps=[S("Limit kiri", l=lim("#c#^-", "f(x) ="), a="a*c+b", skill="l_onesided", ask=r"Untuk $x < #c#$ rumusnya apa, dan menuju berapa?", why=r"Untuk $x < #c#$, $f(x) = #a*x+b#$. Masukkan $x = #c#$."),
         S("Limit kanan", l=lim("#c#^+", "f(x) ="), a="a*c+b", skill="l_onesided", ask=r"Untuk $x > #c#$ rumusnya apa, dan menuju berapa?", why=r"Untuk $x > #c#$, $f(x) = #x**2+a*c+b-c**2#$. Masukkan $x = #c#$."),
         S("Bandingkan", l=lim("#c#", "f(x) ="), a="a*c+b", ask=r"Apakah kedua sisi sama? Apakah $f(#c#) = #V#$ berpengaruh?", why=r"Kedua sisi sama, jadi limitnya ada. Nilai $f(#c#)$ tidak ikut menentukan.")],
  c=[-2, -1, 1, 2, 3], a=[-3, -2, 2, 3, 4], b=[-3, -1, 1, 2, 5], V=[-4, 0, 4, 6, 9], where="a*c+b!=V")
graph(r"Ketuk semua $x$ tempat $\lim f(x)$ tidak ada.",
      dict(x=(-5, 5), y=(-5, 5), fns=[dict(e="x-p+k", lo=-5, hi="p"), dict(e="k-(x-p)/2", lo="p", hi="r"), dict(e="g-(x-r)/2", lo="r", hi=5)], pts=[("r", "g"), ("r", "k-(r-p)/2", "open")]),
      dict(t="x", ok=["r"], tol=0.35),
      msg=r"Di $x = #r#$ limit kiri dan kanan berbeda. Di $x = #p#$ grafiknya hanya bersudut: kedua sisi menuju tinggi yang sama, jadi limitnya ada.", p=[-3, -2, -1], r=[1, 2, 3], k=[-1, 0, 1], g=[2, 3, 4])

node("l_abs", "Limit dengan nilai mutlak", "Limits with absolute values", "l_pw l_factor c_abs_pw", 5.5, topic="limit")
lesson(r"Nilai mutlak menyimpan dua rumus: di kanan $c$, $|x - c| = x - c$, dan di kiri $c$, $|x - c| = -(x - c)$. Tulis dulu sesuai sisinya, baru sederhanakan.",
       r"\lim_{x\to c^+} \frac{|x - c|}{x - c} = 1, \qquad \lim_{x\to c^-} \frac{|x - c|}{x - c} = -1", ex=1,
       viz=dict(x=(-2, 6), y=(-3, 3), fns=[dict(e="-1", hi=2), dict(e="1", lo=2)], pts=[(2, -1, "open"), (2, 1, "open"), ("t", "abs(t-2)/(t-2)")], sliders=[("t", 0.05, 3.95, 0.1, 0.55)]),
       trap=r"Mencoret $|x - c|$ dengan $x - c$ dan selalu mendapat $1$.")
_sd = ints([("-", "kiri", -1, "negatif"), ("+", "kanan", 1, "positif")])
_ab = r"\dfrac{#expand((x-c)*(x+b))#}{|x - #c#|}"
q(r"Hitung $" + lim("#c#^{#s:s[0]#}", _ab) + "$.", "s[2]*(c+b)",
  {"-s[2]*(c+b)": ("c_abs_pw", r"Besarnya benar. Ambil $x = #d:c+s[2]*Rational(1,10)#$: apakah $x - #c#$ positif atau negatif di sana, dan $|x - #c#|$ menjadi apa?"),
   "0": ("l_form", ZZ + r"Tulis $|x - #c#|$ tanpa tanda mutlak untuk sisi #s:s[1]#, lalu coret.")},
  work=work(limit=("expand((x-c)*(x+b))/Abs(x-c)", "x", "c", "#s:s[0]#")),
  steps=[S("Buka tanda mutlak", l="|x - #c#| =", a="s[2]*(x-c)", skill="c_abs_pw", ask=r"Di sebelah #s:s[1]# $#c#$, $|x - #c#|$ sama dengan apa?", why=r"Di sebelah #s:s[1]#, $x - #c#$ bernilai #s:s[3]#. Nilai mutlak tidak pernah negatif."),
         S("Faktorkan pembilang", l="#expand((x-c)*(x+b))# =", a="(x-c)*(x+b)", skill="b_fac_tri", ask=r"Satu faktornya $x - #c#$. Yang lain apa?", why=r"Pembilangnya $0$ di $x = #c#$."),
         S("Coret faktor bersama", r"#s[2]*(x+b)#", "b_rat_simp", ask=r"Apa yang tersisa setelah $x - #c#$ dicoret?", why=r"Tanda dari langkah pertama ikut terbawa."),
         S("Masukkan $x = #c#$", l=lim("#c#^{#s:s[0]#}", _ab + " ="), a="s[2]*(c+b)", skill="l_subst", ask=r"Berapa nilainya di $x = #c#$?", why=r"Yang tersisa polinom, jadi langsung dimasukkan.")],
  c="1..5", b="1..6", s=_sd)
mc(r"Berapa $" + lim("#c#", r"\dfrac{#k#|x - #c#|}{x - #c#}") + "$?", "Tidak ada",
   [(r"$#k#$", "c_abs_pw", r"Itu limit dari kanan. Coba $x = #d:c-Rational(1,10)#$: berapa nilainya di kiri $#c#$?"),
    (r"$-#k#$", "c_abs_pw", r"Itu limit dari kiri. Coba $x = #d:c+Rational(1,10)#$: berapa nilainya di kanan $#c#$?"),
    (r"$0$", "l_form", r"Pembilangnya memang menuju $0$, tetapi penyebutnya juga. Coba hitung di $x = #d:c+Rational(1,10)#$.")],
   steps=[S("Limit kanan", l=lim("#c#^+", r"\dfrac{#k#|x - #c#|}{x - #c#} ="), a="k", skill="c_abs_pw", ask=r"Untuk $x > #c#$, $|x - #c#|$ sama dengan apa?", why=r"Untuk $x > #c#$, $|x - #c#| = x - #c#$, jadi hasil baginya $#k#$."),
          S("Limit kiri", l=lim("#c#^-", r"\dfrac{#k#|x - #c#|}{x - #c#} ="), a="-k", skill="c_abs_pw", ask=r"Untuk $x < #c#$, $|x - #c#|$ sama dengan apa?", why=r"Untuk $x < #c#$, $|x - #c#| = -(x - #c#)$, jadi hasil baginya $-#k#$."),
          S("Bandingkan", r"#k# \neq -#k#", "l_onesided", ask="Apakah kedua sisi sama?", why="Limit kiri dan kanan berbeda, jadi limitnya tidak ada.")],
   k="2..6", c="1..6")
q(r"Hitung $" + lim("0", r"\dfrac{|#k#x - #m#| - #m#}{x}") + "$.", "-k",
  {"k": ("c_abs_pw", r"Ambil $x = 0{,}01$. Apakah $#k#x - #m#$ positif atau negatif? Jadi $|#k#x - #m#|$ sama dengan apa?"),
   "0": ("l_form", ZZ + r"Tentukan dulu tanda $#k#x - #m#$ untuk $x$ di dekat $0$.")},
  work=work(limit=("(Abs(k*x-m)-m)/x", "x", "0")),
  steps=[S("Tentukan tandanya", "#k#x - #m# < 0", "b_abs_def", ask=r"Untuk $x$ yang sangat dekat ke $0$, apakah $#k#x - #m#$ positif atau negatif?", why=r"$#k#x$ hampir $0$, jadi $#k#x - #m#$ dekat ke $-#m#$, di kedua sisi $0$."),
         S("Buka tanda mutlak", l="|#k#x - #m#| =", a="m-k*x", skill="c_abs_pw", ask=r"Tulis $|#k#x - #m#|$ tanpa tanda mutlak.", why=r"Karena isinya negatif, tandanya dibalik."),
         S("Sederhanakan", l=r"\dfrac{|#k#x - #m#| - #m#}{x} =", a="-k", skill="b_rat_simp", ask=r"Kurangi $#m#$, lalu bagi dengan $x$.", why=r"$#m# - #k#x - #m# = -#k#x$."),
         S("Ambil limitnya", l=lim("0", r"\dfrac{|#k#x - #m#| - #m#}{x} ="), a="-k", skill="l_laws", ask="Berapa limit dari konstanta?", why=r"Di dekat $0$ nilainya selalu $-#k#$, dari kiri maupun kanan. Limitnya ada walaupun rumusnya memuat nilai mutlak.")],
  k="2..7", m="1..8")

# ================================================== limit_def ==================================================
node("l_def", "Definisi limit dengan ε dan δ", "The ε–δ definition of a limit", "l_idea b_abs_ineq f_quant", 5.8, topic="limit_def")
lesson(r"$\varepsilon$ adalah toleransi keluaran yang diminta, $\delta$ jarak masukan yang kita cari untuk memenuhinya. Limitnya $L$ kalau untuk $\varepsilon$ sekecil apa pun selalu ada $\delta$. Pada gambar, $e$ adalah $\varepsilon$ dan $d$ adalah $\delta$: kecilkan $d$ sampai kurva di antara kedua garis tegak seluruhnya masuk ke pita.",
       r"\text{Untuk setiap } \varepsilon > 0 \text{ ada } \delta > 0: \quad 0 < |x - c| < \delta \ \Rightarrow\ |f(x) - L| < \varepsilon", ex=2,
       viz=dict(x=(0, 4), y=(0, 5), fns=["x**2/2", dict(e="2+e", dash=1, c=2), dict(e="2-e", dash=1, c=2)], pts=[(2, 2, "open")], sliders=[("e", 0.2, 1.5, 0.1, 0.8), ("d", 0.05, 1.2, 0.05, 0.8)], fill_=dict(fn=1, g=2, lo="0", hi="4"), vlines=["2-d", "2+d"]),
       trap=r"Membalik urutannya. $\varepsilon$ diberikan dulu, lalu $\delta$ menyesuaikan. $\delta$ boleh bergantung pada $\varepsilon$, tidak sebaliknya.")
numline(r"Tandai semua $x$ yang memenuhi $0 < |#x-c#| < #d#$.", [("c-d", "c", "()"), ("c", "c+d", "()")],
        msg=r"$|#x-c#| < #d#$ berarti jarak $x$ ke $#c#$ kurang dari $#d#$: dari $#c-d#$ sampai $#c+d#$ tanpa ujungnya. $0 < |#x-c#|$ membuang $x = #c#$ sendiri.", c=[-3, -2, -1, 1, 2, 3], d=[1, 2, 3], where="abs(c)+d<6")
q(r"Untuk suatu $\varepsilon$, $|f(x) - L| < \varepsilon$ berlaku tepat pada $#d:c-Rational(u,100)# < x < #d:c+Rational(v,100)#$. Berapa $\delta$ terbesar yang bisa dipakai untuk $x \to #c#$?", "Rational(min(u,v),100)",
  {"Rational(max(u,v),100)": ("l_def", r"Dengan $\delta$ sebesar itu, sisi yang lebih sempit terlewati. $\delta$ harus aman di kiri dan di kanan $#c#$."),
   "Rational(u+v,100)": ("l_def", r"Itu lebar seluruh selangnya. $\delta$ adalah jarak dari $#c#$ ke satu sisi."),
   "Rational(u+v,200)": ("l_def", r"Itu setengah lebar selang, tetapi $#c#$ tidak berada tepat di tengahnya. Ukur jarak dari $#c#$ ke tiap ujung.")},
  labels=[r"$\delta =$"],
  work=work(vals={r"\delta_-": "u/100", r"\delta_+": "v/100", r"\delta": "Min(u,v)/100"}),
  steps=[S("Jarak ke ujung kiri", r"#c# - #d:c-Rational(u,100)# = #d:Rational(u,100)#", l=r"#c# - #d:c-Rational(u,100)# =", a="Rational(u,100)", skill="a_dec_add", ask=r"Seberapa jauh ujung kiri dari $#c#$?", why=r"Ke kiri, $x$ boleh bergerak paling jauh $#d:Rational(u,100)#$."),
         S("Jarak ke ujung kanan", r"#d:c+Rational(v,100)# - #c# = #d:Rational(v,100)#", l=r"#d:c+Rational(v,100)# - #c# =", a="Rational(v,100)", skill="a_dec_add", ask=r"Seberapa jauh ujung kanan dari $#c#$?", why=r"Ke kanan, $x$ boleh bergerak paling jauh $#d:Rational(v,100)#$."),
         S("Ambil yang lebih kecil", r"\delta = #d:Rational(min(u,v),100)#", l=r"\delta =", a="Rational(min(u,v),100)", ask=r"Mana yang aman untuk kedua sisi sekaligus?", why=r"Selang $0 < |x - #c#| < \delta$ simetris, jadi harus muat di sisi yang lebih sempit.")],
  c="1..5", u=[2, 3, 4, 5, 6, 8], v=[2, 3, 4, 5, 6, 7], where="u!=v")
order(r"Susun definisi $" + lim("#c#", "f(x) = #L#") + "$.",
      [r"Untuk setiap $\varepsilon > 0$", r"ada $\delta > 0$", r"sehingga untuk semua $x$ dengan $0 < |x - #c#| < \delta$", r"berlaku $|f(x) - #L#| < \varepsilon$"],
      extra=[r"ada $\varepsilon > 0$", r"berlaku $|f(x) - #c#| < \varepsilon$"],
      msg=r"$\varepsilon$ datang lebih dulu dan berlaku untuk setiap nilai positif. $\delta$ dicari setelahnya.", c="1..6", L="2..9", where="c!=L")
mc(r"Untuk suatu $\varepsilon$, $\delta = #d:Rational(d,100)#$ sudah memenuhi definisi limit. $\delta$ mana yang pasti juga memenuhi, untuk $\varepsilon$ yang sama?", r"$\delta = #d:Rational(d,200)#$",
   [(r"$\delta = #d:Rational(2*d,100)#$", "l_def", r"$\delta$ yang lebih besar mengizinkan $x$ lebih jauh dari $c$. Belum tentu $f(x)$ di sana masih dalam toleransi."),
    (r"Tidak ada, hanya $\delta = #d:Rational(d,100)#$", "l_def", r"Kalau semua $x$ berjarak kurang dari $#d:Rational(d,100)#$ sudah aman, bagaimana dengan $x$ yang jaraknya kurang dari separuhnya?"),
    (r"Semua $\delta > 0$", "l_def", r"$\delta$ yang sangat besar mengizinkan $x$ jauh dari $c$. Untuk $f(x) = x^2$ di $c = 0$ dan $\varepsilon = 1$, apakah $\delta = 100$ cukup?")],
   msg=r"Memperkecil $\delta$ hanya mengurangi $x$ yang harus diperiksa, jadi selalu tetap aman. Karena itu $\delta$ tidak tunggal.", d=[2, 4, 6, 8, 10, 12, 14, 16, 20, 30, 40, 60])

node("l_def_lin", "Bukti ε–δ untuk fungsi linear", "ε–δ proofs for linear functions", "l_def", 6.0, topic="limit_def")
lesson(r"Untuk $f(x) = mx + b$ dengan $m \ne 0$, jarak keluaran selalu $|m|$ kali jarak masukan. Jadi $\delta = \dfrac{\varepsilon}{|m|}$ cukup. Pada gambar kemiringannya $2$: lebar $\delta$ selalu separuh tinggi $\varepsilon$.",
       r"|(mx + b) - (mc + b)| = |m|\,|x - c| < |m|\,\delta = \varepsilon", ex=1,
       viz=dict(x=(0, 4), y=(-1, 7), fns=["2*x-1", dict(e="3+e", dash=1, c=2), dict(e="3-e", dash=1, c=2)], pts=[(2, 3)], sliders=[("e", 0.2, 3, 0.1, 1.6)], fill_=dict(fn=1, g=2, lo="0", hi="4"), vlines=["2-e/2", "2+e/2"]),
       trap=r"Memulai bukti dari $|f(x) - L| < \varepsilon$. Itu coret-coretan untuk mencari $\delta$. Buktinya berjalan dari $0 < |x - c| < \delta$ menuju $|f(x) - L| < \varepsilon$.")
q(r"$" + lim("#c#", r"\left(#m*x+b#\right) = #m*c+b#") + r"$. Untuk $\varepsilon = #d:abs(m)*Rational(j,100)#$, berapa $\delta$ terbesar yang memenuhi definisi limit?", "Rational(j,100)",
  {"abs(m)**2*Rational(j,100)": ("l_def_lin", r"Cek dengan $\delta$ itu: kalau $x$ berjarak hampir $\delta$ dari $#c#$, keluarannya meleset $#abs(m)#$ kali lipatnya. Apakah masih kurang dari $\varepsilon$?"),
   "abs(m)*Rational(j,100)": ("l_def_lin", r"Itu sama dengan $\varepsilon$. Garis ini kemiringannya $#m#$, jadi keluaran bergerak $#abs(m)#$ kali lebih jauh daripada masukan."),
   "Piecewise((-Rational(j,100),m<0),(nan,True))": ("a_abs", r"$\delta$ adalah jarak, jadi harus positif. Pakai $|#m#|$.")},
  labels=[r"$\delta =$"],
  work=work(vals={"f(x)-L": "m*(x-c)", r"\delta": "j/100"}),
  steps=[S("Hitung selisihnya", l="(#m*x+b#) - (#m*c+b#) =", a="m*x-m*c", skill="b_poly_add", ask=r"Sederhanakan $f(x) - L$.", why=r"Konstantanya bergabung menjadi $#-m*c#$."),
         S("Keluarkan kemiringannya", r"|#m*x-m*c#| = #abs(m)#\,|#x-c#|", "b_fac_gcf", ask=r"Tulis $|f(x) - L|$ sebagai bilangan kali $|#x-c#|$.", why=r"$|ab| = |a||b|$, dan $|#m#| = #abs(m)#$."),
         S("Batasi", r"#abs(m)#\,|#x-c#| < #d:abs(m)*Rational(j,100)#", "b_ineq", ask=r"Syarat apa yang harus dipenuhi $|#x-c#|$?", why=r"Kita ingin $|f(x) - L| < \varepsilon$."),
         S("Bagi", r"\delta = #d:Rational(j,100)#", l=r"\delta =", a="Rational(j,100)", skill="a_dec_div", ask=r"Bagi $\varepsilon$ dengan $#abs(m)#$.", why=r"$\delta = \dfrac{\varepsilon}{#abs(m)#}$. Kalau lebih besar, ada $x$ yang keluarannya melewati toleransi.")],
  m=[-5, -4, -3, -2, 2, 3, 4, 5], b=[-7, -4, -1, 1, 2, 5], c=[-1, 1, 2, 3], j=[1, 2, 3, 5])
order(r"Susun bukti bahwa $" + lim("#c#", "(#m#x + #b#) = #m*c+b#") + "$.",
      [r"Ambil sembarang $\varepsilon > 0$.", r"Pilih $\delta = \dfrac{\varepsilon}{#m#}$.", r"Misalkan $0 < |x - #c#| < \delta$.", r"Maka $|(#m#x + #b#) - #m*c+b#| = |#m#x - #m*c#| = #m#|x - #c#|$.", r"Karena $|x - #c#| < \delta$, nilai itu kurang dari $#m#\delta = \varepsilon$.", r"Jadi $|(#m#x + #b#) - #m*c+b#| < \varepsilon$. Terbukti."],
      extra=[r"Pilih $\varepsilon = #m#\delta$.", r"Misalkan $|(#m#x + #b#) - #m*c+b#| < \varepsilon$."],
      msg=r"$\delta$ dipilih setelah $\varepsilon$ diketahui. Kesimpulan $|f(x) - L| < \varepsilon$ muncul di akhir, tidak dianggap benar di awal.", m="2..6", b="1..5", c="1..4")
mc(r"Untuk membuktikan $" + lim("#c#", r"\dfrac{#expand((x-c)*(p*x+r))#}{x - #c#} = #p*c+r#") + r"$ dengan definisi, $\delta$ mana yang bisa dipakai?", r"$\delta = \dfrac{\varepsilon}{#p#}$",
   [(r"$\delta = \varepsilon$", "l_def_lin", r"Untuk $x \neq #c#$, $|f(x) - L| = #p#|x - #c#|$. Kalau $|x - #c#|$ hampir $\varepsilon$, selisih ini hampir $#p#\varepsilon$. Terlalu besar."),
    (r"$\delta = #p#\varepsilon$", "l_def_lin", r"Arahnya terbalik. Karena keluaran meleset $#p#$ kali lebih jauh, $x$ harus lebih dekat, bukan lebih longgar."),
    (r"$\delta = \dfrac{\varepsilon}{#p-1#}$", "l_def_lin", r"Coretannya: $|(#p#x + #r#) - #p*c+r#| = #p#|x - #c#|$. Bilangan yang mengalikan $|x - #c#|$ berapa?")],
   steps=[S("Sederhanakan fungsinya", l=r"\dfrac{#expand((x-c)*(p*x+r))#}{x - #c#} =", a="p*x+r", skill="l_factor", ask=r"Coret faktor $x - #c#$.", why=r"Boleh, karena $0 < |x - #c#|$ berarti $x \neq #c#$."),
          S("Hitung selisihnya", r"|(#p#x + #r#) - #p*c+r#| = #p#|x - #c#|", "b_fac_gcf", ask=r"Tulis $|f(x) - L|$ sebagai bilangan kali $|x - #c#|$.", why=r"$#p#x + #r# - #p*c+r# = #p#(x - #c#)$."),
          S("Pilih $\\delta$", r"#p#|x - #c#| < #p#\delta = \varepsilon", ask=r"$\delta$ berapa yang membuat $#p#\delta = \varepsilon$?", why=r"$\delta = \dfrac{\varepsilon}{#p#}$, atau yang lebih kecil.")],
   p="3..5", c="1..4", r="1..5")

node("l_def_quad", "Bukti ε–δ untuk fungsi kuadrat", "ε–δ proofs for quadratics", "l_def_lin b_fac_ds b_ineq_comp", 6.4, topic="limit_def")
lesson(r"Untuk $x^2$, selisihnya $|x + c|\,|x - c|$, dan $|x + c|$ ikut berubah dengan $x$. Batasi dulu: kalau $\delta \leq 1$, maka $|x + c|$ kurang dari suatu bilangan $K$. Setelah itu caranya sama seperti fungsi linear dengan kemiringan $K$.",
       r"|x^2 - c^2| = |x + c|\,|x - c| < K\,|x - c|, \qquad \delta = \min\left\{1, \frac{\varepsilon}{K}\right\}", ex=1,
       trap=r"Memilih $\delta = \dfrac{\varepsilon}{|x + c|}$. $\delta$ harus dipilih sebelum $x$, jadi tidak boleh memuat $x$.")
q(r"Jika $|x - #c#| < 1$, maka $|x + #a#| < K$. Berapa nilai terkecil $K$ agar ketaksamaan ini selalu berlaku?", "c+a+1",
  {"c+a": ("b_abs_ineq", r"Itu nilai $x + #a#$ tepat di $x = #c#$. Karena $|x - #c#| < 1$, $x$ bisa sampai mendekati berapa?"),
   "c+a-1": ("b_abs_ineq", r"Itu batas bawahnya. Untuk $K$ kita perlu nilai $x + #a#$ yang paling besar."),
   "a+1": ("b_abs_ineq", r"$|x - #c#| < 1$ tidak berarti $x < 1$. Uraikan menjadi pertidaksamaan ganda.")},
  labels=["$K =$"],
  steps=[S("Buka nilai mutlaknya", r"#c-1# < x < #c+1#", "b_abs_ineq", ask=r"Di antara bilangan apa $x$ berada?", why=r"Jarak $x$ ke $#c#$ kurang dari $1$."),
         S("Tambahkan $#a#$", r"#c+a-1# < x + #a# < #c+a+1#", "b_ineq_comp", ask=r"Sekarang $x + #a#$ berada di antara bilangan apa?", why="Tambahkan bilangan yang sama di ketiga ruas."),
         S("Ambil batasnya", l="K =", a="c+a+1", skill="a_abs", ask=r"Berapa batas atas untuk $|x + #a#|$?", why=r"Semua nilainya positif, jadi nilai mutlaknya sama dengan $x + #a#$ sendiri.")],
  c="1..6", a="1..7")
q(r"Untuk membuktikan $" + lim("#c#", r"\left(#x**2+a*x#\right) = #c*c+a*c#") + r"$, selisih $|f(x) - L|$ difaktorkan menjadi $|x - #c#|$ dikali satu faktor lain. Kalau $|x - #c#| < 1$, faktor lain itu selalu kurang dari $K$. Berapa $K$ terkecil?", "2*c+a+1",
  {"2*c+a": ("l_def_quad", r"Itu nilai $|x + #c+a#|$ tepat di $x = #c#$. Dengan $|x - #c#| < 1$, $x$ bisa mendekati $#c+1#$."),
   "c+a+1": ("b_fac_tri", r"Periksa pemfaktoranmu: $#x**2+a*x# - #c*c+a*c# = (x - #c#)(x + \ldots)$. Kalikan lagi untuk memeriksanya.")},
  labels=["$K =$"],
  work=work(vals={"f(x)-L": "(x-c)*(x+c+a)", "K": "2*c+a+1"}),
  steps=[S("Tulis selisihnya", r"|#x**2+a*x# - #c*c+a*c#|", "b_poly_add", ask=r"Apa yang harus dibuat lebih kecil dari $\varepsilon$?", why=r"Ini $|f(x) - L|$."),
         S("Faktorkan", l="#x**2+a*x# - #c*c+a*c# =", a="(x-c)*(x+c+a)", skill="b_fac_tri", ask=r"Satu faktornya pasti $x - #c#$. Yang lain apa?", why=r"Selisihnya $0$ di $x = #c#$. Faktor lainnya $x + #c+a#$."),
         S("Batasi faktor lainnya", r"#c-1# < x < #c+1# \ \Rightarrow\ |x + #c+a#| < #2*c+a+1#", "b_ineq_comp", ask=r"Kalau $|x - #c#| < 1$, seberapa besar $|x + #c+a#|$?", why=r"$x$ kurang dari $#c+1#$, jadi $x + #c+a#$ kurang dari $#2*c+a+1#$."),
         S("Tentukan $K$", l="K =", a="2*c+a+1", ask=r"Bilangan mana yang mengalikan $|x - #c#|$?", why=r"$|f(x) - L| < #2*c+a+1#\,|x - #c#|$, jadi $\delta \leq \dfrac{\varepsilon}{#2*c+a+1#}$ cukup.")],
  c="1..5", a="1..6")
q(r"Dalam sebuah bukti, $\delta = \min\left\{1, \dfrac{\varepsilon}{#K#}\right\}$. Berapa $\delta$ untuk $\varepsilon = #d:K*Rational(u,10)#$?", "Min(1,Rational(u,10))",
  {"Max(1,Rational(u,10))": ("l_def_quad", r"Itu yang lebih besar. $\min$ mengambil yang lebih kecil, supaya kedua syarat terpenuhi sekaligus.")},
  labels=[r"$\delta =$"],
  steps=[S(r"Hitung $\varepsilon$ dibagi $#K#$", r"\dfrac{\varepsilon}{#K#} = #d:Rational(u,10)#", l=r"\dfrac{\varepsilon}{#K#} =", a="Rational(u,10)", skill="a_dec_div", ask=r"Berapa $#d:K*Rational(u,10)#$ dibagi $#K#$?", why="Ini calon kedua."),
         S("Ambil yang lebih kecil", r"\delta = #d:Min(1,Rational(u,10))#", l=r"\delta =", a="Min(1,Rational(u,10))", skill="a_dec_place", ask=r"Mana yang lebih kecil, $1$ atau $#d:Rational(u,10)#$?", why=r"$\delta \leq 1$ menjaga batas $#K#$ tetap berlaku, dan $\delta \leq \dfrac{\varepsilon}{#K#}$ menjaga hasilnya di bawah $\varepsilon$.")],
  K=[5, 7, 9, 11], u=[1, 2, 5, 20, 30])
order(r"Susun bukti bahwa $" + lim("#c#", "x^2 = #c*c#") + "$.",
      [r"Ambil sembarang $\varepsilon > 0$.", r"Pilih $\delta = \min\left\{1, \dfrac{\varepsilon}{#2*c+1#}\right\}$.", r"Misalkan $0 < |x - #c#| < \delta$.", r"Karena $\delta \leq 1$, berlaku $#c-1# < x < #c+1#$, sehingga $|x + #c#| < #2*c+1#$.",
       r"Maka $|x^2 - #c*c#| = |x + #c#|\,|x - #c#| < #2*c+1#\,\delta \leq \varepsilon$."],
      extra=[r"Pilih $\delta = \dfrac{\varepsilon}{|x + #c#|}$."],
      msg=r"$|x + #c#|$ baru bisa dibatasi setelah diketahui $|x - #c#| < 1$. $\delta$ tidak boleh memuat $x$.", c="1..12")

# ================================================== limit_trig ==================================================
mc(r"Untuk membuktikan $\lim_{x\to #c#}x^2=#c**2#$, Rani memilih $\delta=\dfrac{\varepsilon}{|x+#c#|}$ setelah melihat nilai $x$. Mengapa pilihan ini tidak sah?",
   r"Satu $\delta$ harus berlaku untuk semua $x$ yang memenuhi $0<|x-#c#|<\delta$.",
   [(r"$\delta$ tidak boleh bergantung pada $\varepsilon$.", "l_def", r"Toleransi $\varepsilon$ diberikan lebih dahulu. Kita boleh menyesuaikan $\delta$ dengannya."),
    (r"$\delta$ harus selalu sama dengan $\varepsilon$.", "l_def_lin", r"Untuk $f(x)=2x$, jarak keluaran dua kali jarak masukan. Apakah $\delta=\varepsilon$ cukup?"),
    (r"Faktorisasi $x^2-#c**2#=(x-#c#)(x+#c#)$ hanya berlaku untuk $x>0$.", "l_factor", r"Kalikan kedua faktor. Identitas ini berlaku untuk semua bilangan real.")],
   msg=r"Batasi dulu $|x-#c#|<1$ sehingga $|x+#c#|<#2*c+1#$. Pilihan $\delta=\min\{1,\varepsilon/#2*c+1#\}$ kini berlaku serentak untuk semua $x$ dalam lingkungan itu.", c="1..9")

node("l_squeeze", "Teorema apit", "The squeeze theorem", "l_laws b_ineq_comp d_trig_fn", 5.7, topic="limit_trig")
lesson(r"Kalau $g(x)$ selalu berada di antara $f(x)$ dan $h(x)$ di sekitar $c$, dan keduanya menuju $L$ yang sama, $g(x)$ ikut menuju $L$. Pada gambar, $x \sin\dfrac1x$ terus berayun, tetapi terjepit di antara $-|x|$ dan $|x|$.",
       r"f(x) \leq g(x) \leq h(x),\ \ \lim_{x\to c} f(x) = \lim_{x\to c} h(x) = L \ \Rightarrow\ \lim_{x\to c} g(x) = L", ex=1,
       viz=dict(x=(-1, 1), y=(-1, 1), fns=["x*sin(1/x)", dict(e="abs(x)", dash=1, c=2), dict(e="-abs(x)", dash=1, c=2)]),
       trap=r"Memakai pengapit yang limitnya berbeda. Dari $-1 \leq g(x) \leq 1$ saja tidak bisa disimpulkan apa pun tentang limitnya.")
q(r"Diketahui $#2*c*x+r-c**2# \leq f(x) \leq #x**2+r#$ untuk semua $x$. Berapa $" + lim("#c#", "f(x)") + "$?", "c**2+r",
  {"r": ("l_subst", r"Itu nilai pengapit atas di $x = 0$. Di sini $x \to #c#$."),
   "r-c**2": ("l_subst", r"Itu nilai pengapit bawah di $x = 0$. Di sini $x \to #c#$.")},
  work=work(vals={"L_1": "c**2+r", "L_2": "c**2+r", "L": "c**2+r"}),
  steps=[S("Limit pengapit bawah", l=lim("#c#", r"\left(#2*c*x+r-c**2#\right) ="), a="c**2+r", skill="l_subst", ask=r"Menuju berapa pengapit bawah jika $x \to #c#$?", why=r"Ini polinom, jadi masukkan $x = #c#$."),
         S("Limit pengapit atas", l=lim("#c#", r"\left(#x**2+r#\right) ="), a="c**2+r", skill="l_subst", ask=r"Menuju berapa pengapit atas?", why=r"Masukkan $x = #c#$."),
         S("Simpulkan", l=lim("#c#", "f(x) ="), a="c**2+r", ask=r"Kedua pengapit menuju bilangan yang sama. Bagaimana dengan $f(x)$?", why=r"$f(x)$ terjepit di antara keduanya, jadi ikut menuju $#c**2+r#$, walaupun rumus $f$ tidak diketahui.")],
  c=[-4, -3, -2, -1, 1, 2, 3, 4, 5], r=[-6, -3, -2, 1, 2, 3, 5, 7])
mc(r"Berapa $" + lim("0", r"x^{#n#} \sin\dfrac{#k#}{x}") + "$?", "$0$",
   [("Tidak ada", "l_squeeze", r"$\sin\dfrac{#k#}{x}$ sendiri memang tidak punya limit. Tetapi nilainya dikali $x^{#n#}$ yang menuju $0$, jadi ayunannya ikut mengecil."),
    (r"$#k#$", "l_sinx", r"$\dfrac{\sin u}{u} \to 1$ hanya berlaku kalau $u \to 0$. Di sini $\dfrac{#k#}{x}$ justru membesar."),
    (r"$1$", "d_trig_fn", r"Nilai $\sin$ paling besar memang $1$, tetapi masih dikali $x^{#n#}$. Coba bayangkan $x = 0{,}01$.")],
   steps=[S("Batasi sinusnya", r"-1 \leq \sin\dfrac{#k#}{x} \leq 1", "d_trig_fn", ask=r"Di antara bilangan apa nilai $\sin$ selalu berada?", why="Berlaku untuk masukan apa pun."),
          S("Kalikan dengan $x^{#n#}$", r"-x^{#n#} \leq x^{#n#} \sin\dfrac{#k#}{x} \leq x^{#n#}", "b_ineq_comp", ask=r"Kalikan semua ruas dengan $x^{#n#}$. Apakah tandanya berubah?", why=r"$x^{#n#} > 0$ untuk $x \neq 0$, jadi arahnya tetap."),
          S("Apit", lim("0", r"(-x^{#n#})") + " = " + lim("0", r"x^{#n#}") + " = 0", ask="Menuju berapa kedua pengapitnya?", why=r"Keduanya menuju $0$, jadi yang di tengah juga.")],
   n=[2, 4, 6], k="2..6")
mc(r"Pengapit mana yang bisa dipakai untuk menghitung $" + lim("0", r"x^2 \cos\dfrac{#k#}{x}") + "$?", r"$-x^2 \leq x^2 \cos\dfrac{#k#}{x} \leq x^2$",
   [(r"$-1 \leq x^2 \cos\dfrac{#k#}{x} \leq 1$", "l_squeeze", r"Di dekat $0$ ini benar, tetapi pengapitnya menuju $-1$ dan $1$. Apakah itu cukup untuk menentukan limitnya?"),
    (r"$0 \leq x^2 \cos\dfrac{#k#}{x} \leq x^2$", "d_trig_fn", r"$\cos$ juga bisa bernilai negatif, jadi batas bawah $0$ tidak selalu benar."),
    (r"$-x \leq x^2 \cos\dfrac{#k#}{x} \leq x$", "b_ineq_flip", r"Coba $x = -0{,}1$. Apakah $-x \leq x$ masih benar?")],
   msg=r"$-1 \leq \cos\dfrac{#k#}{x} \leq 1$ dikali $x^2 > 0$. Kedua pengapitnya menuju $0$, jadi limitnya $0$.", k="1..9")
mc(r"Diketahui $f(x) \leq g(x) \leq h(x)$ di sekitar $x = #c#$, $" + lim("#c#", "f(x) = #A#") + "$, dan $" + lim("#c#", "h(x) = #B#") + "$. Apa yang bisa disimpulkan tentang $" + lim("#c#", "g(x)") + "$?", r"Belum bisa disimpulkan",
   [(r"Limitnya $#Rational(A+B,2)#$", "l_squeeze", r"Berada di antara $#A#$ dan $#B#$ tidak berarti tepat di tengah."),
    (r"Limitnya ada, di antara $#A#$ dan $#B#$", "l_squeeze", r"Kalau limitnya ada, memang di antara $#A#$ dan $#B#$. Tetapi $g$ masih punya ruang untuk terus berayun, seperti $\sin\dfrac1x$."),
    (r"Limitnya tidak ada", "l_squeeze", r"Bisa saja ada. Fungsi konstan di antara $#A#$ dan $#B#$ juga memenuhi syarat ini.")],
   msg=r"Teorema apit hanya bekerja kalau kedua pengapit menuju bilangan yang sama.", c="1..4", A="1..5", B="3..9", where="B-A>1")

node("l_sinx", "Limit sin x / x", "The limit of sin x / x", "l_form d_trig_fn d_axis", 5.7, topic="limit_trig")
lesson(r"Untuk sudut kecil dalam radian, $\sin u$ hampir sama dengan $u$, jadi $\dfrac{\sin u}{u} \to 1$. Syaratnya: isi sinus dan penyebutnya sama persis, dan isinya menuju $0$.",
       r"\lim_{u\to 0} \frac{\sin u}{u} = 1", ex=1,
       viz=dict(x=(-8, 8), y=(-0.5, 1.5), fns=["sin(x)/x"], pts=[(0, 1, "open"), ("t", "sin(t)/t")], sliders=[("t", -6.05, 5.95, 0.1, 4.05)]),
       trap=r"Mengeluarkan bilangan dari sinus: $\sin 5x$ bukan $5 \sin x$. Yang disesuaikan adalah penyebutnya.")
_sx = r"\dfrac{\sin #a*x#}{#b*x#}"
q(r"Hitung $" + lim("0", _sx) + "$.", "Rational(a,b)",
  {"1": ("l_sinx", r"Hasil $1$ hanya untuk isi sinus yang sama dengan penyebutnya. Di sini isinya $#a*x#$ dan penyebutnya $#b*x#$."),
   "Rational(1,b)": ("l_sinx", r"$\dfrac{\sin #a*x#}{x}$ tidak menuju $1$. Penyebut yang cocok untuk $\sin #a*x#$ adalah $#a*x#$."),
   "Rational(b,a)": ("l_sinx", r"Terbalik. Untuk $x$ kecil, $\sin #a*x#$ hampir sama dengan $#a*x#$. Berapa $#a*x#$ dibagi $#b*x#$?"),
   "0": ("l_form", ZZ + r"Bandingkan seberapa cepat $\sin #a*x#$ dan $#b*x#$ mengecil.")},
  work=work(limit=("sin(a*x)/(b*x)", "x", "0")),
  steps=[S("Tentukan isi sinus", l="u =", a="a*x", skill="d_trig_fn", ask=r"Supaya muncul $\dfrac{\sin u}{u}$, penyebutnya harus apa?", why=r"Penyebutnya harus sama dengan isi sinus, yaitu $#a*x#$."),
         S("Sesuaikan penyebut", _sx + r" = \dfrac{#a#}{#b#} \cdot \dfrac{\sin #a*x#}{#a*x#}", "a_fr_mul", ask=r"Dikali bilangan apa supaya nilainya tetap sama?", why=r"$\dfrac{1}{#b*x#} = \dfrac{#a#}{#b#} \cdot \dfrac{1}{#a*x#}$."),
         S("Pakai limit dasar", l=lim("0", r"\dfrac{\sin #a*x#}{#a*x#} ="), a="1", ask=r"Menuju berapa $\dfrac{\sin #a*x#}{#a*x#}$?", why=r"Kalau $x \to 0$, $#a*x# \to 0$ juga."),
         S("Kalikan", l=lim("0", _sx + " ="), a="Rational(a,b)", skill="l_laws", ask="Berapa hasil akhirnya?", why="Konstanta boleh dikeluarkan dari limit.")],
  a="2..9", b="2..7", where="a!=b and gcd(a,b)==1")
_sb = r"\dfrac{#b*x# + \sin #a*x#}{x}"
q(r"Hitung $" + lim("0", _sb) + "$.", "a+b",
  {"b+1": ("l_sinx", r"$\dfrac{\sin #a*x#}{x}$ tidak menuju $1$, karena penyebutnya bukan $#a*x#$."),
   "b": ("l_sinx", r"$\sin #a*x#$ memang menuju $0$, tetapi masih dibagi $x$ yang juga menuju $0$."),
   "0": ("l_form", ZZ + r"Pecah dulu pembilangnya menjadi dua pecahan.")},
  work=work(limit=("(b*x+sin(a*x))/x", "x", "0")),
  steps=[S("Pecah pecahannya", _sb + r" = #b# + \dfrac{\sin #a*x#}{x}", "b_rat_split", ask=r"Bagi tiap suku pembilang dengan $x$.", why="Pembilang boleh dipecah kalau penyebutnya satu suku."),
         S("Limit suku sinus", l=lim("0", r"\dfrac{\sin #a*x#}{x} ="), a="a", ask=r"Menuju berapa $\dfrac{\sin #a*x#}{x}$?", why=r"$\dfrac{\sin #a*x#}{x} = #a# \cdot \dfrac{\sin #a*x#}{#a*x#}$."),
         S("Jumlahkan", l=lim("0", _sb + " ="), a="a+b", skill="l_laws", ask="Gabungkan kedua limitnya.", why="Limit dari jumlah adalah jumlah limit.")],
  a="2..7", b="2..7")
_sc = r"\dfrac{\sin(#x-c#)}{#expand((x-c)*(x+b))#}"
q(r"Hitung $" + lim("#c#", _sc) + "$.", "Rational(1,c+b)",
  {"1": ("l_sinx", r"$\dfrac{\sin(#x-c#)}{#x-c#}$ memang menuju $1$. Tetapi penyebutnya masih punya faktor lain. Faktor apa?"),
   "0": ("l_form", ZZ + r"Penyebutnya juga $0$ di $x = #c#$. Faktorkan dulu.")},
  work=work(limit=("sin(x-c)/expand((x-c)*(x+b))", "x", "c")),
  steps=[S("Faktorkan penyebut", l="#expand((x-c)*(x+b))# =", a="(x-c)*(x+b)", skill="b_fac_tri", ask=r"Faktorkan penyebutnya. Faktor mana yang sama dengan isi sinus?", why=r"Penyebutnya $0$ di $x = #c#$, jadi $#x-c#$ adalah faktornya."),
         S("Pisahkan", _sc + r" = \dfrac{\sin(#x-c#)}{#x-c#} \cdot \dfrac{1}{#x+b#}", "b_rat_mul", ask=r"Tulis sebagai $\dfrac{\sin u}{u}$ kali sesuatu.", why=r"$u = #x-c#$, dan $u \to 0$ ketika $x \to #c#$."),
         S("Limit faktor sinus", l=lim("#c#", r"\dfrac{\sin(#x-c#)}{#x-c#} ="), a="1", ask="Menuju berapa faktor pertama?", why=r"Isi sinus sama dengan penyebutnya, dan keduanya menuju $0$."),
         S("Masukkan $x = #c#$", l=lim("#c#", _sc + " ="), a="Rational(1,c+b)", skill="l_subst", ask=r"Berapa $\dfrac{1}{#x+b#}$ di $x = #c#$?", why=r"Faktor kedua tidak lagi bermasalah di $x = #c#$.")],
  c=[-2, 1, 2, 3, 4], b=[-1, 1, 2, 3, 4, 5], where="c+b>1")
q(r"Hitung $" + lim("#pi*Rational(n,d)#", r"\dfrac{\sin x}{x}") + "$.", "sin(pi*Rational(n,d))/(pi*Rational(n,d))",
  {"1": ("l_sinx", r"$\dfrac{\sin x}{x} \to 1$ hanya untuk $x \to 0$. Di sini $x \to #pi*Rational(n,d)#$. Apakah penyebutnya $0$?")},
  let={"n": "t[0]", "d": "t[1]"},
  work=work(limit=("sin(x)/x", "x", "pi*n/d")),
  steps=[S("Periksa penyebutnya", r"x \to #pi*Rational(n,d)# \neq 0", "l_form", ask=r"Apakah penyebutnya menuju $0$?", why=r"Tidak, jadi ini bukan bentuk $\dfrac00$ dan boleh langsung dimasukkan."),
         S("Hitung sinusnya", l=r"\sin #pi*Rational(n,d)# =", a="sin(pi*Rational(n,d))", skill="d_ref", ask=r"Berapa $\sin #pi*Rational(n,d)#$?", why="Ini sudut istimewa."),
         S("Bagi", l=lim("#pi*Rational(n,d)#", r"\dfrac{\sin x}{x} ="), a="sin(pi*Rational(n,d))/(pi*Rational(n,d))", skill="a_fr_div", ask=r"Bagi dengan $#pi*Rational(n,d)#$.", why="Membagi dengan pecahan sama dengan mengalikan kebalikannya.")],
  t=ints([(1, 2), (1, 6), (1, 3), (1, 4), (1, 1), (3, 2), (5, 6), (2, 3), (3, 4), (7, 6), (5, 2), (2, 1)]))

node("l_trig2", "Limit dengan beberapa faktor sin dan tan", "Limits with several sines and tangents", "l_sinx d_tan b_rat_mul", 5.9, topic="limit_trig")
lesson(r"Beri setiap sinus pasangannya: bagi pembilang dan penyebut dengan $x$, lalu pakai $\dfrac{\sin ax}{x} \to a$. Tangen juga begitu, karena $\tan u = \dfrac{\sin u}{\cos u}$ dan $\cos u \to 1$.",
       r"\lim_{x\to 0} \frac{\sin ax}{x} = a, \qquad \lim_{x\to 0} \frac{\tan ax}{x} = a", ex=1,
       trap=r"Tidak menghitung berapa banyak faktor sinus dan $x$. Tiap faktor sinus hanya berpasangan dengan satu $x$.")
_ts = r"\dfrac{#s:g# #a*x#}{\sin #b*x#}"
q(r"Hitung $" + lim("0", _ts) + "$.", "Rational(a,b)",
  {"1": ("l_trig2", r"Kedua sudutnya berbeda. Untuk $x$ kecil, pembilangnya hampir $#a*x#$ dan penyebutnya hampir $#b*x#$."),
   "Rational(b,a)": ("l_trig2", r"Terbalik. $#a#$ berasal dari pembilang."),
   "0": ("l_form", ZZ + r"Bagi pembilang dan penyebut dengan $x$.")},
  work=work(vals={"L_1": "a", "L_2": "b", "L": "a/b"}),
  steps=[S("Bagi dengan $x$", _ts + r" = \dfrac{\frac{#s:g# #a*x#}{x}}{\frac{\sin #b*x#}{x}}", "b_rat_complex", ask=r"Supaya tiap fungsi punya pasangan, pembilang dan penyebut dibagi apa?", why=r"Membagi keduanya dengan $x$ tidak mengubah nilainya."),
         S("Limit pembilang", l=lim("0", r"\dfrac{#s:g# #a*x#}{x} ="), a="a", skill="l_sinx", ask="Menuju berapa pembilangnya?", why=r"$\dfrac{\sin #a*x#}{x} \to #a#$. Untuk tangen, faktor $\dfrac{1}{\cos #a*x#} \to 1$ tidak mengubahnya."),
         S("Limit penyebut", l=lim("0", r"\dfrac{\sin #b*x#}{x} ="), a="b", skill="l_sinx", ask="Menuju berapa penyebutnya?", why="Cara yang sama."),
         S("Bagi limitnya", l=lim("0", _ts + " ="), a="Rational(a,b)", skill="l_laws", ask="Berapa hasil baginya?", why=r"Limit penyebutnya $#b#$, bukan $0$, jadi aturan hasil bagi berlaku.")],
  a="2..8", b="2..7", g=[r"\sin", r"\tan"], where="gcd(a,b)==1 and a!=b")
_s2 = r"\dfrac{\sin^2 #a*x#}{#b*x**2#}"
q(r"Hitung $" + lim("0", _s2) + "$.", "Rational(a**2,b)",
  {"Rational(a,b)": ("l_trig2", r"$\sin^2 #a*x#$ berarti $\sin #a*x# \cdot \sin #a*x#$. Tiap faktor menyumbang berapa?"),
   "Rational(1,b)": ("l_sinx", r"$\dfrac{\sin #a*x#}{x}$ menuju $#a#$, bukan $1$."),
   "0": ("l_form", ZZ + r"Ada dua faktor sinus dan dua faktor $x$. Pasangkan.")},
  work=work(limit=("sin(a*x)**2/(b*x**2)", "x", "0")),
  steps=[S("Pisahkan faktornya", _s2 + r" = \dfrac{1}{#b#} \cdot \dfrac{\sin #a*x#}{x} \cdot \dfrac{\sin #a*x#}{x}", "d_trig_pow", ask=r"Tulis $\sin^2 #a*x#$ dan $x^2$ sebagai perkalian, lalu pasangkan.", why=r"Dua sinus, dua $x$."),
         S("Limit tiap pasangan", l=lim("0", r"\dfrac{\sin #a*x#}{x} ="), a="a", skill="l_sinx", ask="Menuju berapa tiap pasangan?", why=r"$\dfrac{\sin #a*x#}{x} = #a# \cdot \dfrac{\sin #a*x#}{#a*x#}$."),
         S("Kalikan", l=lim("0", _s2 + " ="), a="Rational(a**2,b)", skill="l_laws", ask="Gabungkan semuanya.", why=r"$\dfrac{1}{#b#} \cdot #a# \cdot #a#$.")],
  a="2..6", b="2..5", where="a!=b")
_s1 = r"\dfrac{\sin^2 #a*x#}{#b*x#}"
q(r"Hitung $" + lim("0", _s1) + "$.", "0",
  {"Rational(a**2,b)": ("l_trig2", r"Itu untuk penyebut $x^2$. Di sini hanya ada satu $x$, jadi satu faktor sinus tidak punya pasangan. Faktor itu menuju berapa?"),
   "Rational(a,b)": ("l_trig2", r"Satu pasangan memang memberi $#Rational(a,b)#$. Masih ada satu faktor $\sin #a*x#$ yang tersisa.")},
  work=work(limit=("sin(a*x)**2/(b*x)", "x", "0")),
  steps=[S("Pisahkan faktornya", _s1 + r" = \dfrac{\sin #a*x#}{#b*x#} \cdot \sin #a*x#", "d_trig_pow", ask=r"Pasangkan satu sinus dengan $x$. Apa yang tersisa?", why=r"Dua sinus, tetapi hanya satu $x$."),
         S("Limit pasangannya", l=lim("0", r"\dfrac{\sin #a*x#}{#b*x#} ="), a="Rational(a,b)", skill="l_sinx", ask="Menuju berapa faktor pertama?", why=r"Koefisien di dalam sinus dibagi koefisien di penyebut."),
         S("Limit sisanya", l=lim("0", r"\sin #a*x# ="), a="0", skill="d_axis", ask=r"Menuju berapa $\sin #a*x#$?", why=r"$\sin 0 = 0$."),
         S("Kalikan", l=lim("0", _s1 + " ="), a="0", skill="l_laws", ask="Berapa hasil kalinya?", why=r"Kali ini $0$ memang jawabannya: hasil kali suatu bilangan dengan $0$, bukan $\dfrac00$.")],
  a="2..6", b="2..6")
_sm = r"\dfrac{\sin #a*x#}{#b*x# + \tan #d*x#}"
q(r"Hitung $" + lim("0", _sm) + "$.", "Rational(a,b+d)",
  {"Rational(a,b)+Rational(a,d)": ("b_rat_split", r"Penyebut tidak bisa dipecah: $\dfrac{1}{1 + 1}$ bukan $\dfrac11 + \dfrac11$. Bagi setiap suku dengan $x$."),
   "Rational(a,b)": ("l_trig2", r"$\tan #d*x#$ memang menuju $0$, tetapi secepat $#d*x#$, jadi tidak boleh diabaikan di samping $#b*x#$."),
   "Rational(a,b+1)": ("l_sinx", r"$\dfrac{\tan #d*x#}{x}$ tidak menuju $1$. Penyebut yang cocok adalah $#d*x#$.")},
  work=work(limit=("sin(a*x)/(b*x+tan(d*x))", "x", "0")),
  steps=[S("Bagi dengan $x$", _sm + r" = \dfrac{\frac{\sin #a*x#}{x}}{#b# + \frac{\tan #d*x#}{x}}", "b_rat_complex", ask=r"Bagi pembilang dan tiap suku penyebut dengan $x$.", why="Setiap suku dibagi dengan bilangan yang sama."),
         S("Limit pembilang", l=lim("0", r"\dfrac{\sin #a*x#}{x} ="), a="a", skill="l_sinx", ask="Menuju berapa pembilangnya?", why=r"$\dfrac{\sin ax}{x} \to a$."),
         S("Limit penyebut", l=lim("0", r"\left(#b# + \dfrac{\tan #d*x#}{x}\right) ="), a="b+d", skill="l_laws", ask="Menuju berapa penyebutnya?", why=r"$\dfrac{\tan #d*x#}{x} \to #d#$, lalu dijumlahkan."),
         S("Bagi limitnya", l=lim("0", _sm + " ="), a="Rational(a,b+d)", skill="a_fr_simp", ask="Berapa hasil baginya?", why=r"Limit penyebutnya bukan $0$.")],
  a="2..7", b="2..5", d="2..5")

node("l_cos1", "Limit dengan 1 − cos x", "Limits with 1 − cos x", "l_sinx d_pyid b_conj", 6.0, topic="limit_trig")
lesson(r"Kalikan pembilang dan penyebut dengan $1 + \cos x$, sehingga $1 - \cos^2 x = \sin^2 x$ dan limit sinus bisa dipakai. Pada gambar, $1 - \cos x$ hampir menempel pada $\dfrac{x^2}{2}$ di dekat $0$.",
       r"\lim_{x\to 0} \frac{1 - \cos x}{x} = 0, \qquad \lim_{x\to 0} \frac{1 - \cos x}{x^2} = \frac12", ex=1,
       viz=dict(x=(-4, 4), y=(-1, 4), fns=["1-cos(x)", dict(e="x**2/2", dash=1, c=2)]),
       trap=r"Tidak melihat pangkat penyebutnya. Dengan $x$ limitnya $0$, dengan $x^2$ limitnya $\dfrac12$.")
_c2 = r"\dfrac{1 - \cos #a*x#}{#b*x**2#}"
q(r"Hitung $" + lim("0", _c2) + "$.", "Rational(a**2,2*b)",
  {"0": ("l_cos1", r"$0$ adalah limitnya kalau penyebutnya $x$. Di sini $x^2$. Kalikan dengan $1 + \cos #a*x#$ dan lihat apa yang tersisa."),
   "Rational(a**2,b)": ("l_cos1", r"Bagian sinusnya benar. Masih ada $1 + \cos #a*x#$ di penyebut. Menuju berapa?"),
   "Rational(a,2*b)": ("l_trig2", r"Ada dua faktor $\sin #a*x#$, jadi $#a#$ muncul dua kali."),
   "Rational(1,2*b)": ("l_cos1", r"$\dfrac12$ berlaku untuk $\dfrac{1 - \cos u}{u^2}$. Di sini $u = #a*x#$, jadi $u^2 = #a**2#x^2$.")},
  work=work(limit=("(1-cos(a*x))/(b*x**2)", "x", "0")),
  steps=[S("Kalikan dengan sekawan", l=r"(1 - \cos #a*x#)(1 + \cos #a*x#) =", a="sin(a*x)**2", skill="d_pyid", ask=r"Kalikan pembilang dengan $1 + \cos #a*x#$. Hasilnya apa?", why=r"$1 - \cos^2 u = \sin^2 u$."),
         S("Pisahkan", _c2 + r" = \dfrac{1}{#b#} \cdot \dfrac{\sin^2 #a*x#}{x^2} \cdot \dfrac{1}{1 + \cos #a*x#}", "b_rat_mul", ask="Pisahkan bagian sinus dari sisanya.", why=r"Penyebutnya sekarang $#b*x**2#(1 + \cos #a*x#)$."),
         S("Limit bagian sinus", l=lim("0", r"\dfrac{\sin^2 #a*x#}{x^2} ="), a="a**2", skill="l_trig2", ask=r"Menuju berapa $\left(\dfrac{\sin #a*x#}{x}\right)^2$?", why=r"$\dfrac{\sin #a*x#}{x} \to #a#$, lalu dikuadratkan."),
         S("Limit sisanya", l=lim("0", r"\dfrac{1}{1 + \cos #a*x#} ="), a="Rational(1,2)", skill="d_axis", ask=r"Menuju berapa $1 + \cos #a*x#$?", why=r"$\cos 0 = 1$, jadi $1 + 1 = 2$."),
         S("Kalikan", l=lim("0", _c2 + " ="), a="Rational(a**2,2*b)", skill="l_laws", ask="Gabungkan ketiganya.", why=r"$\dfrac{1}{#b#} \cdot #a**2# \cdot \dfrac12$.")],
  a="2..6", b="2..5", where="b!=a")
_c1 = r"\dfrac{1 - \cos #a*x#}{#s:g# #b*x#}"
q(r"Hitung $" + lim("0", _c1) + "$.", "0",
  {"Rational(a,b)": ("l_cos1", r"$1 - \cos u$ tidak bersifat seperti $\sin u$. Untuk $u$ kecil, $1 - \cos u$ jauh lebih kecil daripada $u$."),
   "Rational(a**2,2*b)": ("l_cos1", r"Itu untuk penyebut yang menuju $0$ secepat $x^2$. Di sini penyebutnya hanya secepat $x$."),
   "1": ("l_cos1", r"$\dfrac{\sin u}{u} \to 1$ adalah limit sinus. Untuk $\dfrac{1 - \cos u}{u}$ hasilnya lain.")},
  work=work(vals={r"\lim_{x\to0}\frac{\sin(#a#x)}{#s:g#(#b#x)}": "a/b", "L": "0"}),
  steps=[S("Kalikan dengan sekawan", _c1 + r" = \dfrac{\sin^2 #a*x#}{(#s:g# #b*x#)(1 + \cos #a*x#)}", "d_pyid", ask=r"Kalikan pembilang dan penyebut dengan $1 + \cos #a*x#$.", why=r"$1 - \cos^2 #a*x# = \sin^2 #a*x#$."),
         S("Pasangkan satu sinus", l=lim("0", r"\dfrac{\sin #a*x#}{#s:g# #b*x#} ="), a="Rational(a,b)", skill="l_trig2", ask=r"Pasangkan satu $\sin #a*x#$ dengan $#s:g# #b*x#$. Menuju berapa?", why="Keduanya mengecil sebanding, jadi hasil baginya bilangan."),
         S("Limit sisanya", l=lim("0", r"\dfrac{\sin #a*x#}{1 + \cos #a*x#} ="), a="0", skill="l_subst", ask=r"Menuju berapa faktor yang tersisa?", why=r"$\dfrac{0}{1 + 1} = 0$."),
         S("Kalikan", l=lim("0", _c1 + " ="), a="0", skill="l_laws", ask="Berapa hasil kalinya?", why=r"$#Rational(a,b)# \cdot 0 = 0$.")],
  a="2..6", b="2..5", g=[" ", r"\sin"], where="a!=b")
order(r"Susun langkah menghitung $" + lim("0", r"\dfrac{1 - \cos #a#x}{x^2}") + "$.",
      ["$" + lim("0", r"\dfrac{(1 - \cos #a#x)(1 + \cos #a#x)}{x^2(1 + \cos #a#x)}") + "$", "$" + lim("0", r"\dfrac{1 - \cos^2 #a#x}{x^2(1 + \cos #a#x)}") + "$", "$" + lim("0", r"\dfrac{\sin^2 #a#x}{x^2(1 + \cos #a#x)}") + "$",
       "$" + lim("0", r"\left(\dfrac{\sin #a#x}{x}\right)^2 \cdot \dfrac{1}{1 + \cos #a#x}") + "$", r"$#a**2# \cdot \dfrac12$"],
      extra=["$" + lim("0", r"\dfrac{(1 - \cos #a#x)^2}{x^2(1 + \cos #a#x)}") + "$"],
      msg=r"$(1 - \cos u)(1 + \cos u) = 1 - \cos^2 u = \sin^2 u$, bukan $(1 - \cos u)^2$.", a="2..12")

# ================================================== limit_inf ==================================================
node("l_atinf", "Limit untuk x menuju tak hingga", "Limits as x goes to infinity", "l_laws c_ha", 5.6, topic="limit_inf")
lesson(r"$x \to \infty$ berarti $x$ membesar tanpa batas, bukan mendekati suatu bilangan. Bagi pembilang dan penyebut dengan pangkat tertinggi $x$ di penyebut. Setelah itu semua suku seperti $\dfrac{3}{x}$ atau $\dfrac{5}{x^2}$ menuju $0$.",
       r"\lim_{x\to\pm\infty} \frac{1}{x^k} = 0 \qquad (k = 1, 2, 3, \ldots)", ex=1,
       viz=dict(x=(-2, 40), y=(-1, 5), fns=["(2*x**2+6*x)/(x**2+4)"], pts=[("t", "(2*t**2+6*t)/(t**2+4)")], sliders=[("t", 0, 40, 1, 3)], hlines=[2]),
       trap=r"Menghitung dengan $\infty$ seperti bilangan. $\dfrac{\infty}{\infty}$ bukan $1$: hasilnya bergantung pada seberapa cepat masing-masing membesar.")
_i1 = r"\dfrac{#a*x**2+b*x+c#}{#d*x**2-e#}"
q(r"Hitung $" + lim("#g1*oo#", _i1) + "$.", "Rational(a,d)",
  {"-Rational(c,e)": ("l_atinf", r"Itu nilainya di $x = 0$. Untuk $x$ yang sangat besar, suku mana yang paling menentukan?"),
   "1": ("l_atinf", r"$\dfrac{\infty}{\infty}$ bukan $1$. Bagi pembilang dan penyebut dengan $x^2$."),
   "0": ("l_atinf", r"Pangkat tertinggi di pembilang dan penyebut sama-sama $2$, jadi keduanya membesar sebanding. Apa yang tersisa setelah dibagi $x^2$?")},
  work=work(limit=("(a*x**2+b*x+c)/(d*x**2-e)", "x", "g1*oo")),
  steps=[S("Bagi dengan $x^2$", _i1 + r" = \dfrac{#a# #+b/x# + \frac{#c#}{x^2}}{#d# - \frac{#e#}{x^2}}", "b_rat_split", ask=r"Pangkat tertinggi di penyebut berapa? Bagi setiap suku dengannya.", why=r"Pembilang dan penyebut dibagi bilangan yang sama, jadi nilainya tetap."),
         S("Limit pembilang", l=lim("#g1*oo#", r"\left(#a# #+b/x# + \dfrac{#c#}{x^2}\right) ="), a="a", skill="l_laws", ask=r"Suku mana yang menuju $0$?", why=r"$\dfrac1x$ dan $\dfrac{1}{x^2}$ menuju $0$, jadi yang tersisa hanya $#a#$."),
         S("Limit penyebut", l=lim("#g1*oo#", r"\left(#d# - \dfrac{#e#}{x^2}\right) ="), a="d", skill="l_laws", ask="Menuju berapa penyebutnya?", why=r"$\dfrac{#e#}{x^2} \to 0$."),
         S("Bagi", l=lim("#g1*oo#", _i1 + " ="), a="Rational(a,d)", skill="a_fr_simp", ask="Berapa hasil baginya?", why=r"Untuk $x$ yang sangat besar atau sangat negatif, hanya koefisien $x^2$ yang berpengaruh.")],
  a="2..7", b=[-5, -3, -2, 2, 4], c="1..5", d="2..7", e="1..6", g1=[1, -1], where="gcd(a,d)==1 and a!=d")
match(r"Bandingkan pangkat tertinggi pembilang dan penyebut. Pasangkan tiap fungsi dengan limitnya untuk $x \to \infty$.",
      [(r"$\dfrac{#a#x + #c#}{x^2 + 1}$", "$0$"), (r"$\dfrac{#a#x^2 + #c#}{#b#x^2 - 1}$", r"$#Rational(a,b)#$"), (r"$\dfrac{#a#x^3 - #c#}{x^2 + #b#}$", r"$\infty$"), (r"$\dfrac{#c# - x^3}{#a#x^2 + 1}$", r"$-\infty$")],
      extra=[r"$#a#$"],
      msg=r"Penyebut berpangkat lebih tinggi: $0$. Pangkat sama: hasil bagi koefisiennya. Pembilang berpangkat lebih tinggi: $\infty$ atau $-\infty$, sesuai tanda koefisiennya.", a="2..7", b="2..5", c="1..6", where="a!=b and a%b!=0")
_i3 = r"\dfrac{(#a#x + #b#)(#e# - x)}{#d*x**2+b*x#}"
q(r"Hitung $" + lim(r"\infty", _i3) + "$.", "-Rational(a,d)",
  {"Rational(a,d)": ("b_foil", r"Besarnya benar. Kalau pembilangnya dijabarkan, suku $x^2$-nya berasal dari $#a#x \cdot (-x)$. Tandanya apa?"),
   "Rational(a*e,d)": ("b_foil", r"$#e#$ adalah konstanta, bukan koefisien $x$. Suku $x^2$ pada pembilang berasal dari mana?")},
  work=work(limit=("(a*x+b)*(e-x)/(d*x**2+b*x)", "x", "oo")),
  steps=[S("Jabarkan pembilang", l="(#a#x + #b#)(#e# - x) =", a="expand((a*x+b)*(e-x))", skill="b_foil", ask="Jabarkan pembilangnya. Suku pangkat dua-nya apa?", why=r"$#a#x \cdot (-x) = -#a#x^2$."),
         S("Bagi dengan $x^2$", r"\dfrac{-#a# + \ldots}{#d# + \frac{#b#}{x}}", "b_rat_split", ask=r"Bagi semua suku dengan $x^2$. Suku mana yang tidak menuju $0$?", why=r"Semua suku yang masih memuat $\dfrac1x$ atau $\dfrac{1}{x^2}$ menuju $0$."),
         S("Ambil limitnya", l=lim(r"\infty", _i3 + " ="), a="-Rational(a,d)", skill="l_laws", ask="Apa yang tersisa?", why=r"Koefisien $x^2$ di pembilang dibagi koefisien $x^2$ di penyebut.")],
  a="2..5", b="1..5", d="2..7", e="2..6", where="gcd(a,d)==1")
_i4 = r"\left(\dfrac{#a#n + #b#}{#d#n - #e#}\right)^{#k#}"
q(r"Hitung $\lim\limits_{n\to\infty} " + _i4 + "$.", "Rational(a,d)**k",
  {"Rational(a,d)": ("l_laws", r"Itu limit isi kurungnya. Pangkat $#k#$-nya belum dihitung."),
   "Rational(a,d)*k": ("a_pow_frac", r"Pangkat $#k#$ berarti dikali dirinya sendiri, bukan dikali $#k#$."),
   "1": ("l_atinf", r"$\dfrac{\infty}{\infty}$ bukan $1$. Bagi pembilang dan penyebut dengan $n$.")},
  work=work(limit=("((a*n+b)/(d*n-e))**k", "n", "oo")),
  steps=[S("Bagi dengan $n$", r"\dfrac{#a#n + #b#}{#d#n - #e#} = \dfrac{#a# + \frac{#b#}{n}}{#d# - \frac{#e#}{n}}", "b_rat_split", ask=r"Kerjakan dulu isi kurungnya. Dibagi apa?", why=r"Pangkat tertinggi di penyebut adalah $n$."),
         S("Limit isi kurung", l=r"\lim\limits_{n\to\infty} \dfrac{#a#n + #b#}{#d#n - #e#} =", a="Rational(a,d)", ask="Menuju berapa isi kurungnya?", why=r"$\dfrac{#b#}{n}$ dan $\dfrac{#e#}{n}$ menuju $0$. Barisan mengikuti aturan yang sama dengan fungsi."),
         S("Pangkatkan", l=r"\lim\limits_{n\to\infty} " + _i4 + " =", a="Rational(a,d)**k", skill="a_pow_frac", ask=r"Pangkatkan hasilnya dengan $#k#$.", why="Limit dari pangkat adalah pangkat dari limit.")],
  a="2..5", b="1..5", d="2..5", e="1..4", k=[2, 3], where="gcd(a,d)==1 and a!=d")

node("l_atinf_rt", "Limit di tak hingga dengan akar", "Limits at infinity with roots", "l_atinf b_rad_var", 5.9, topic="limit_inf")
lesson(r"$\sqrt{x^2} = |x|$: untuk $x \to \infty$ sama dengan $x$, tetapi untuk $x \to -\infty$ sama dengan $-x$. Karena itu limit di kedua arah bisa berbeda tanda, seperti pada grafik $\dfrac{2x}{\sqrt{x^2 + 1}}$.",
       r"\sqrt{a x^2 + b} = |x| \sqrt{a + \frac{b}{x^2}}", ex=1,
       viz=dict(x=(-10, 10), y=(-3, 3), fns=["2*x/sqrt(x**2+1)"], pts=[("t", "2*t/sqrt(t**2+1)")], sliders=[("t", -10, 10, 0.5, 1)], hlines=[-2, 2]),
       trap=r"Menulis $\sqrt{x^2} = x$ juga untuk $x$ negatif. Coba $x = -3$: $\sqrt{9} = 3$, bukan $-3$.")
_sg = ints([(1, "x > 0", "x", ""), (-1, "x < 0", "-x", "-")])
_r1 = r"\dfrac{#a*x+b#}{\sqrt{#k**2*x**2+c#}}"
q(r"Hitung $" + lim("#s[0]*oo#", _r1) + "$.", "s[0]*Rational(a,k)",
  {"-s[0]*Rational(a,k)": ("b_rad_var", r"Besarnya benar. Untuk $#s:s[1]#$, $\sqrt{x^2}$ sama dengan $x$ atau $-x$? Periksa juga tanda pembilang dan penyebutnya."),
   "s[0]*Rational(a,k**2)": ("b_rad_mul", r"$\sqrt{#k**2#x^2}$ memuat $\sqrt{#k**2#} = #k#$, bukan $#k**2#$."),
   "1": ("l_atinf", r"$\dfrac{\infty}{\infty}$ bukan $1$. Keluarkan dulu $|x|$ dari akar.")},
  work=work(limit=("(a*x+b)/sqrt(k**2*x**2+c)", "x", "s[0]*oo")),
  steps=[S("Keluarkan $|x|$ dari akar", r"\sqrt{#k**2*x**2+c#} = |x|\sqrt{#k**2# + \frac{#c#}{x^2}}", "b_rad_var", ask=r"Keluarkan $x^2$ dari dalam akar. Yang keluar $x$ atau $|x|$?", why=r"$\sqrt{x^2} = |x|$ untuk semua $x$."),
         S("Tentukan tandanya", l="|x| =", a="s[0]*x", skill="b_abs_def", ask=r"Untuk $x \to #s[0]*oo#$, $|x|$ sama dengan apa?", why=r"Di sini $#s:s[1]#$, jadi $|x| = #s:s[2]#$."),
         S("Bagi dengan $x$", _r1 + r" = \dfrac{#a# + \frac{#b#}{x}}{#s:s[3]#\sqrt{#k**2# + \frac{#c#}{x^2}}}", "l_atinf", ask=r"Bagi pembilang dan penyebut dengan $x$.", why="Tanda dari langkah sebelumnya ikut di penyebut."),
         S("Ambil limitnya", l=lim("#s[0]*oo#", _r1 + " ="), a="s[0]*Rational(a,k)", skill="l_laws", ask=r"Suku mana yang menuju $0$? Apa yang tersisa?", why=r"$\sqrt{#k**2#} = #k#$.")],
  a="2..7", b="1..4", k="2..5", c="1..6", s=_sg, where="gcd(a,k)==1 and a!=k")
_r2 = r"\dfrac{\sqrt{#k**2*x**2+b*x#}}{#a*x-c#}"
q(r"Hitung $" + lim("#s[0]*oo#", _r2) + "$.", "s[0]*Rational(k,a)",
  {"-s[0]*Rational(k,a)": ("b_rad_var", r"Besarnya benar. Pembilangnya akar, jadi selalu positif. Bagaimana tanda penyebutnya untuk $#s:s[1]#$ yang jauh dari $0$?"),
   "s[0]*Rational(k**2,a)": ("b_rad_mul", r"$\sqrt{#k**2#x^2}$ memuat $\sqrt{#k**2#} = #k#$.")},
  work=work(limit=("sqrt(k**2*x**2+b*x)/(a*x-c)", "x", "s[0]*oo")),
  steps=[S("Keluarkan $|x|$ dari akar", r"\sqrt{#k**2*x**2+b*x#} = |x|\sqrt{#k**2# + \frac{#b#}{x}}", "b_rad_var", ask=r"Keluarkan $x^2$ dari dalam akar.", why=r"$\dfrac{#b*x#}{x^2} = \dfrac{#b#}{x}$, dan $\sqrt{x^2} = |x|$."),
         S("Bagi $|x|$ dengan $x$", l=r"\dfrac{|x|}{x} =", a="s[0]", skill="c_abs_pw", ask=r"Berapa $\dfrac{|x|}{x}$ untuk $#s:s[1]#$?", why=r"Di sini $|x| = #s:s[2]#$."),
         S("Limit akarnya", l=lim("#s[0]*oo#", r"\sqrt{#k**2# + \dfrac{#b#}{x}} ="), a="k", skill="a_sqrt", ask="Menuju berapa akar yang tersisa?", why=r"$\dfrac{#b#}{x} \to 0$."),
         S("Limit penyebutnya", l=lim("#s[0]*oo#", r"\dfrac{#a*x-c#}{x} ="), a="a", skill="l_atinf", ask=r"Penyebutnya juga dibagi $x$. Menuju berapa?", why=r"$\dfrac{#c#}{x} \to 0$."),
         S("Gabungkan", l=lim("#s[0]*oo#", _r2 + " ="), a="s[0]*Rational(k,a)", skill="l_laws", ask="Berapa hasil akhirnya?", why="Tanda dari langkah kedua ikut dikalikan.")],
  a="2..7", b="1..5", k="2..5", c="1..6", s=_sg, where="gcd(a,k)==1 and a!=k")
mc(r"Untuk $x < 0$, bentuk $\dfrac{\sqrt{x^2 + #a#}}{x}$ bisa ditulis sebagai", r"$-\sqrt{1 + \dfrac{#a#}{x^2}}$",
   [(r"$\sqrt{1 + \dfrac{#a#}{x^2}}$", "b_rad_var", r"Coba tandanya: akarnya positif, $x$ negatif. Hasil baginya positif atau negatif?"),
    (r"$-\sqrt{x + \dfrac{#a#}{x}}$", "b_rad_mul", r"$x$ masuk ke dalam akar sebagai $x^2$, bukan $x$. Lagi pula, untuk $x < 0$ isi akar ini negatif."),
    (r"$1 + \dfrac{\sqrt{#a#}}{x}$", "b_rad_sum", r"Akar tidak bisa dibagi ke penjumlahan.")],
   msg=r"Untuk $x < 0$, $x = -\sqrt{x^2}$. Jadi membagi dengan $x$ memberi tanda minus di depan akar.", a=[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15])

node("l_atinf_conj", "Bentuk ∞ − ∞ dengan akar", "∞ − ∞ with roots", "l_atinf_rt l_conj", 6.1, topic="limit_inf")
lesson(r"$\infty - \infty$ belum memberi jawaban: dua besaran yang sama-sama membesar bisa berselisih berapa saja. Kalikan dengan bentuk sekawan supaya menjadi pecahan, lalu bagi dengan $x$. Pada grafik, $\sqrt{x^2 + 4x} - x$ menuju $2$.",
       r"\sqrt{A} - B = \frac{A - B^2}{\sqrt{A} + B}", ex=1,
       viz=dict(x=(0, 30), y=(-1, 4), fns=["sqrt(x**2+4*x)-x"], pts=[("t", "sqrt(t**2+4*t)-t")], sliders=[("t", 0, 30, 1, 2)], hlines=[2]),
       trap=r"Langsung menjawab $0$ karena kedua suku “sama-sama tak hingga”.")
_j1 = r"\left(\sqrt{#x**2+a*x+b#} - x\right)"
q(r"Hitung $" + lim(r"\infty", _j1) + "$.", "Rational(a,2)",
  {"0": ("l_atinf_conj", r"$\infty - \infty$ tidak otomatis $0$. Coba $x = 100$: berapa kira-kira selisih $\sqrt{#10000+100*a+b#}$ dengan $100$?"),
   "a": ("l_atinf_conj", r"Pembilangnya benar. Penyebutnya $\sqrt{\ldots} + x$. Setelah dibagi $x$, penyebutnya menuju berapa?")},
  work=work(limit=("sqrt(x**2+a*x+b)-x", "x", "oo")),
  steps=[S("Kalikan dengan sekawan", l=r"(\sqrt{#x**2+a*x+b#} - x)(\sqrt{#x**2+a*x+b#} + x) =", a="a*x+b", skill="b_conj", ask=r"Kalikan dengan $\sqrt{#x**2+a*x+b#} + x$. Pembilangnya menjadi apa?", why=r"$(\sqrt{A})^2 - x^2$, dan $x^2$ saling menghapus."),
         S("Tulis pecahannya", r"\dfrac{#a*x+b#}{\sqrt{#x**2+a*x+b#} + x}", "l_conj", ask="Apa penyebutnya?", why="Yang dikalikan di pembilang juga muncul di penyebut."),
         S("Bagi dengan $x$", r"\dfrac{#a# + \frac{#b#}{x}}{\sqrt{1 #+a/x# + \frac{#b#}{x^2}} + 1}", "l_atinf_rt", ask=r"Bagi pembilang dan penyebut dengan $x$. Di dalam akar, dibagi apa?", why=r"$x > 0$, jadi membagi akar dengan $x$ sama dengan membagi isinya dengan $x^2$."),
         S("Ambil limitnya", l=lim(r"\infty", _j1 + " ="), a="Rational(a,2)", skill="l_laws", ask="Menuju berapa pembilang dan penyebutnya?", why=r"Pembilang menuju $#a#$, penyebut menuju $\sqrt{1} + 1 = 2$.")],
  a=[-8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 10], b=[1, 2, 3, 5])
_j2 = r"\left(\sqrt{#k**2*x**2+a*x#} - #k*x#\right)"
q(r"Hitung $" + lim(r"\infty", _j2) + "$.", "Rational(a,2*k)",
  {"0": ("l_atinf_conj", r"$\infty - \infty$ tidak otomatis $0$. Kalikan dengan $\sqrt{#k**2*x**2+a*x#} + #k*x#$."),
   "Rational(a,2)": ("l_atinf_conj", r"Penyebutnya $\sqrt{#k**2*x**2+a*x#} + #k*x#$. Setelah dibagi $x$, akarnya menuju $\sqrt{#k**2#}$, bukan $1$."),
   "Rational(a,k)": ("l_atinf_conj", r"Penyebutnya punya dua suku, akar dan $#k*x#$. Setelah dibagi $x$, masing-masing menuju $#k#$.")},
  work=work(limit=("sqrt(k**2*x**2+a*x)-k*x", "x", "oo")),
  steps=[S("Kalikan dengan sekawan", l=r"(\sqrt{#k**2*x**2+a*x#} - #k*x#)(\sqrt{#k**2*x**2+a*x#} + #k*x#) =", a="a*x", skill="b_conj", ask="Pembilangnya menjadi apa?", why=r"$(#k*x#)^2 = #k**2*x**2#$, jadi suku kuadratnya saling menghapus."),
         S("Tulis pecahannya", r"\dfrac{#a*x#}{\sqrt{#k**2*x**2+a*x#} + #k*x#}", "l_conj", ask="Apa penyebutnya?", why="Bentuk sekawannya pindah ke penyebut."),
         S("Bagi dengan $x$", r"\dfrac{#a#}{\sqrt{#k**2# + \frac{#a#}{x}} + #k#}", "l_atinf_rt", ask=r"Bagi pembilang dan penyebut dengan $x$.", why=r"Isi akar dibagi $x^2$."),
         S("Ambil limitnya", l=lim(r"\infty", _j2 + " ="), a="Rational(a,2*k)", skill="l_laws", ask="Menuju berapa penyebutnya?", why=r"$\sqrt{#k**2#} + #k# = #2*k#$.")],
  k="2..5", a=[1, 2, 3, 5, 6, 7, 8, 9, 12])
_j3 = r"\left(\sqrt{#k*x**2+a#} - \sqrt{#k*x**2-b#}\right)"
q(r"Hitung $" + lim(r"\infty", _j3) + "$.", "0",
  {"a+b": ("l_atinf_conj", r"Itu pembilangnya setelah dikali sekawan. Penyebutnya, $\sqrt{\ldots} + \sqrt{\ldots}$, menuju berapa?"),
   "Rational(a+b,2)": ("l_atinf_conj", r"Pembilangnya kali ini konstanta, tanpa $x$. Setelah dikali sekawan, penyebutnya membesar tanpa batas.")},
  work=work(limit=("sqrt(k*x**2+a)-sqrt(k*x**2-b)", "x", "oo")),
  steps=[S("Kalikan dengan sekawan", l=r"(#k*x**2+a#) - (#k*x**2-b#) =", a="a+b", skill="b_dist_sub", ask="Pembilangnya menjadi selisih isi kedua akar. Berapa?", why=r"$#k*x**2#$ saling menghapus, dan mengurangi $-#b#$ berarti menambah."),
         S("Tulis pecahannya", r"\dfrac{#a+b#}{\sqrt{#k*x**2+a#} + \sqrt{#k*x**2-b#}}", "l_conj", ask="Apa penyebutnya?", why="Jumlah kedua akarnya."),
         S("Ambil limitnya", l=lim(r"\infty", _j3 + " ="), a="0", skill="l_atinf", ask="Pembilangnya tetap, penyebutnya membesar. Hasil baginya menuju berapa?", why=r"Bilangan tetap dibagi bilangan yang makin besar menuju $0$. Kali ini $0$ memang jawabannya, tetapi alasannya bukan $\infty - \infty$.")],
  k=[1, 2, 3, 4], a="1..5", b="1..4")

node("l_infinite", "Limit tak hingga", "Infinite limits", "l_form l_onesided b_sign", 5.7, topic="limit_inf")
lesson(r"Kalau pembilang menuju bilangan bukan $0$ dan penyebut menuju $0$, hasil baginya membesar tanpa batas. Yang tinggal ditentukan adalah tandanya. Periksa tanda pembilang dan penyebut pada sisi yang diminta.",
       r"\lim_{x\to c^+} \frac{1}{x - c} = \infty, \qquad \lim_{x\to c^-} \frac{1}{x - c} = -\infty", ex=1,
       viz=dict(x=(-2, 6), y=(-6, 6), fns=["1/(x-2)"], pts=[("t", "1/(t-2)")], sliders=[("t", 0.25, 3.75, 0.1, 0.75)], vlines=[2]),
       trap=r"Menulis $\infty$ tanpa memeriksa tanda. $\infty$ juga bukan bilangan: tulisan $\lim f(x) = \infty$ menjelaskan bagaimana limitnya tidak ada.")
_ss = ints([(1, "+", "kanan", "positif"), (-1, "-", "kiri", "negatif")])
mc(r"Berapa $" + lim("#c#^{#s:s[1]#}", r"\dfrac{#x+a#}{x - #c#}") + "$?", "$#r*oo#$",
   [("$#-r*oo#$", "b_sign", r"Memang tak hingga, tetapi periksa tandanya. Ambil $x = #d:c+s[0]*Rational(1,10)#$: tanda pembilang apa, tanda penyebut apa?"),
    ("$0$", "l_form", r"Yang menuju $0$ adalah penyebutnya. Berapa $#c+a#$ dibagi $0{,}01$? Dibagi $0{,}0001$?"),
    ("$#c+a#$", "l_form", r"Itu limit pembilangnya saja. Penyebutnya menuju $0$, jadi hasil baginya tidak menetap di satu bilangan.")],
   let={"r": "sign(c+a)*s[0]"},
   steps=[S("Limit pembilang", l=lim("#c#^{#s:s[1]#}", r"(#x+a#) ="), a="c+a", skill="l_subst", ask="Menuju berapa pembilangnya?", why=r"Bukan $0$, sedangkan penyebutnya menuju $0$. Jadi hasil baginya membesar tanpa batas."),
          S("Tanda penyebut", r"x - #c# \text{ #s:s[3]#}", "b_sign", ask=r"Di sebelah #s:s[2]# $#c#$, $x - #c#$ positif atau negatif?", why=r"Coba $x = #d:c+s[0]*Rational(1,10)#$: $x - #c# = #d:s[0]*Rational(1,10)#$."),
          S("Tentukan tandanya", lim("#c#^{#s:s[1]#}", r"\dfrac{#x+a#}{x - #c#} = #r*oo#"), "a_neg_div", ask="Gabungkan tanda pembilang dan penyebut.", why="Tanda sama memberi positif, tanda berbeda memberi negatif.")],
   c="1..5", a=[-8, -7, -6, 1, 2, 3, 4], s=_ss)
signs(r"Lengkapi tabel tanda untuk $f(x) = \dfrac{x #+-a#}{x #+-c#}$. (u = tidak terdefinisi)", ["a", "c"], [("$#x-a#$", "-++", "0+"), ("$#x-c#$", "--+", "-0"), ("$f(x)$", "+-+", "0u")],
      msg=r"Di kiri $#c#$ tandanya negatif dan di kanan positif. Karena penyebutnya menuju $0$ di sana, $" + lim("#c#^-", r"f(x) = -\infty") + "$ dan $" + lim("#c#^+", r"f(x) = \infty") + "$.", a=[-5, -4, -3, -2, -1, 1, 2], c=[-1, 1, 2, 3, 4, 5], where="a<c")
mc(r"Berapa $" + lim("#c#", r"\dfrac{#x+a#}{(x - #c#)^2}") + "$?", "$#r*oo#$",
   [("$#-r*oo#$", "b_sign", r"Penyebutnya kuadrat, jadi selalu positif. Tandanya ditentukan pembilang. Berapa $#c# #+a#$?"),
    (r"Tidak ada, karena kiri $#-r*oo#$ dan kanan $#r*oo#$", "a_pow_neg", r"Itu terjadi untuk $x - #c#$ tanpa kuadrat. Apa tanda $(x - #c#)^2$ di kiri $#c#$?"),
    ("$#c+a#$", "l_form", r"Itu limit pembilangnya saja. Penyebutnya menuju $0$.")],
   let={"r": "sign(c+a)"},
   steps=[S("Limit pembilang", l=lim("#c#", r"(#x+a#) ="), a="c+a", skill="l_subst", ask="Menuju berapa pembilangnya?", why=r"Bukan $0$, jadi bentuknya $\dfrac{k}{0}$."),
          S("Tanda penyebut", r"(x - #c#)^2 > 0", "a_pow_neg", ask=r"Tanda $(x - #c#)^2$ di kiri dan kanan $#c#$?", why="Kuadrat bilangan bukan nol selalu positif, dari sisi mana pun."),
          S("Simpulkan", lim("#c#", r"\dfrac{#x+a#}{(x - #c#)^2} = #r*oo#"), "l_onesided", ask="Apakah kedua sisi memberi hasil yang sama?", why="Ya, tandanya sama di kiri dan kanan, jadi boleh ditulis sebagai satu limit.")],
   c="1..5", a=[-9, -8, -7, -6, 1, 2, 3])
_q3 = r"\dfrac{#x+a#}{#expand((x-c)*(x-b))#}"
mc(r"Berapa $" + lim("#c#^{#s:s[1]#}", _q3) + "$?", "$#r*oo#$",
   [("$#-r*oo#$", "b_sign", r"Faktorkan penyebutnya, lalu periksa tanda tiap faktor di $x = #d:c+s[0]*Rational(1,10)#$. Ada berapa yang negatif?"),
    ("$0$", "l_form", r"Pembilangnya menuju $#c+a#$, bukan $0$. Yang menuju $0$ adalah penyebutnya."),
    ("$#c+a#$", "l_form", r"Itu limit pembilangnya saja. Berapa nilai penyebutnya di $x = #c#$?")],
   let={"r": "sign(c+a)*s[0]*sign(c-b)"},
   steps=[S("Faktorkan penyebut", l="#expand((x-c)*(x-b))# =", a="(x-c)*(x-b)", skill="b_fac_tri", ask="Faktorkan penyebutnya.", why=r"Faktor $x - #c#$ yang menuju $0$."),
          S("Tanda faktor lain", l=lim("#c#^{#s:s[1]#}", r"\dfrac{#x+a#}{#x-b#} ="), a="Rational(c+a,c-b)", skill="l_subst", ask=r"Tanpa faktor $x - #c#$, sisanya menuju berapa?", why=r"Bagian ini punya tanda yang tetap di dekat $x = #c#$."),
          S("Tanda faktor yang menuju 0", r"x - #c# \to 0,\ \text{#s:s[3]#}", "b_sign", ask=r"Di sebelah #s:s[2]# $#c#$, tanda $x - #c#$ apa?", why=r"Coba $x = #d:c+s[0]*Rational(1,10)#$."),
          S("Gabungkan", lim("#c#^{#s:s[1]#}", _q3 + " = #r*oo#"), "a_neg_div", ask="Tanda akhirnya apa?", why="Bilangan bukan nol dibagi bilangan yang mendekati nol: besarnya tak terbatas, tandanya dari kedua bagian itu.")],
   c="1..5", b=[-2, 1, 2, 3, 4, 6, 7], a=[1, 2, 3], s=_ss, where="b!=c")

node("l_asym", "Asimtot dari limit", "Asymptotes from limits", "l_infinite l_atinf l_factor", 5.9, topic="limit_inf")
lesson(r"Garis $y = b$ adalah asimtot datar kalau $f(x) \to b$ untuk $x \to \infty$ atau $x \to -\infty$. Garis $x = c$ adalah asimtot tegak kalau salah satu limit sepihaknya di $c$ adalah $\infty$ atau $-\infty$. Pada gambar, penyebutnya $0$ di $x = 1$ dan $x = 2$, tetapi hanya $x = 1$ yang menjadi asimtot.",
       r"\lim_{x\to\pm\infty} f(x) = b \Rightarrow y = b, \qquad \lim_{x\to c^{\pm}} f(x) = \pm\infty \Rightarrow x = c", ex=1,
       viz=dict(x=(-5, 7), y=(-5, 7), fns=["(x+1)/(x-1)"], pts=[(2, 3, "open")], vlines=[1], hlines=[1]),
       trap=r"Menganggap setiap nol penyebut adalah asimtot tegak. Kalau pembilangnya juga $0$ di sana, sederhanakan dulu: bisa jadi hanya lubang.")
q(r"Tentukan asimtot tegak dan asimtot datar $f(x) = \dfrac{#a#x #+b#}{#x-c#}$.", ["c", "a"],
  {"-c": ("b_eq1", r"Cari $x$ yang membuat $#x-c#$ sama dengan $0$. Periksa tandanya."),
   "Rational(-b,a)": ("l_asym", r"Itu nol pembilang, tempat grafik memotong sumbu-$x$. Asimtot tegak dicari dari penyebut.")},
  labels=["$x =$", "$y =$"],
  work=work(vals={"x": "c", "y": "a"}),
  steps=[S("Nol penyebut", l="x =", a="c", skill="b_rat_undef", ask=r"Untuk $x$ berapa penyebutnya $0$?", why=r"$#x-c# = 0$."),
         S("Periksa pembilangnya", l=lim("#c#", r"(#a#x #+b#) ="), a="a*c+b", skill="l_infinite", ask=r"Apakah pembilangnya juga $0$ di $x = #c#$?", why=r"Bukan $0$, jadi nilainya membesar tanpa batas di dekat $x = #c#$: asimtot tegak."),
         S("Limit di tak hingga", l="y =", a="a", skill="l_atinf", ask=r"Menuju berapa $f(x)$ jika $x \to \pm\infty$?", why=r"Setelah dibagi $x$: $\dfrac{#a# + \ldots}{1 + \ldots} \to #a#$.")],
  a="2..6", b=[-7, -5, -3, 1, 3, 5, 7], c=[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], where="a*c+b!=0 and a!=c and a!=-c and -b!=a*a and gcd(a,b)==1")
q(r"Di $x$ berapa grafik $f(x) = \dfrac{#expand((x-c)*(x+a))#}{#expand((x-c)*(x-b))#}$ punya asimtot tegak? Hanya ada satu.", "b",
  {"c": ("l_asym", r"Di $x = #c#$ pembilangnya juga $0$. Sederhanakan dulu: apakah $f(x)$ membesar tanpa batas di sana, atau hanya berlubang?"),
   "-b": ("b_eq1", r"Penyebutnya punya faktor $#x-b#$. Untuk $x$ berapa faktor itu $0$?"),
   "-a": ("l_asym", r"Itu nol pembilang. Di sana $f(x) = 0$, bukan membesar tanpa batas.")},
  labels=["$x =$"],
  work=work(vals={"f(x)": "(x+a)/(x-b)", "x": "b"}),
  steps=[S("Faktorkan penyebut", l="#expand((x-c)*(x-b))# =", a="(x-c)*(x-b)", skill="b_fac_tri", ask="Faktorkan penyebutnya.", why=r"Calonnya $x = #c#$ dan $x = #b#$."),
         S("Faktorkan pembilang", l="#expand((x-c)*(x+a))# =", a="(x-c)*(x+a)", skill="b_fac_tri", ask="Faktorkan pembilangnya. Adakah faktor yang sama?", why=r"Faktor $#x-c#$ muncul di keduanya."),
         S(r"Periksa $x = #c#$", l=lim("#c#", "f(x) ="), a="Rational(c+a,c-b)", skill="l_factor", ask=r"Berapa limit $f$ di $x = #c#$?", why=r"Limitnya berupa bilangan, jadi di sana hanya ada lubang."),
         S(r"Periksa $x = #b#$", r"x = #b# \text{ asimtot tegak}", l="x =", a="b", skill="l_infinite", ask=r"Setelah dicoret, di mana penyebutnya masih $0$?", why=r"Setelah dicoret, pembilangnya menuju $#a+b#$, bukan $0$, jadi nilainya membesar tanpa batas.")],
  c=[-3, -2, 1, 2, 3, 4], a=[1, 2, 4, 5], b=[-3, -1, 1, 2, 3, 5], where="b!=c and a+c!=0 and a+b!=0 and a!=b")
_as = lambda f, w=150: (lambda p: plot([f(p)], w=w, vlines=[i(p, "c")], hlines=[i(p, "b")]))
mc(r"Grafik mana yang memenuhi $" + lim("#c#^-", r"f(x) = -\infty") + "$, $" + lim("#c#^+", r"f(x) = \infty") + "$, dan $" + lim(r"\pm\infty", "f(x) = #b#") + "$?", _as(lambda p: lambda x: i(p, "b") + 1 / (x - i(p, "c"))),
   [(_as(lambda p: lambda x: i(p, "b") - 1 / (x - i(p, "c"))), "l_onesided", r"Asimtotnya benar, tetapi periksa arahnya. Di sebelah kiri $x = #c#$ grafik ini naik atau turun tanpa batas?"),
    (_as(lambda p: lambda x: i(p, "b") + 1 / (x - i(p, "c")) ** 2), "l_infinite", r"Di grafik ini kedua sisi $x = #c#$ sama-sama naik."),
    (lambda p: plot([lambda x: i(p, "c") + 1 / (x - i(p, "b"))], w=150, vlines=[i(p, "b")], hlines=[i(p, "c")]), "l_asym", r"Tertukar. $x \to #c#$ menunjuk garis tegak, dan $f(x) \to #b#$ garis datar.")],
   msg=r"Asimtot tegaknya $x = #c#$: turun di kiri, naik di kanan. Asimtot datarnya $y = #b#$.", c=[-2, -1, 1, 2], b=[-2, -1, 0, 1, 2], where="b!=c")

# ================================================== cont ==================================================
node("l_cont", "Kekontinuan di satu titik", "Continuity at a point", "l_pw l_factor", 5.6, topic="cont")
lesson(r"$f$ kontinu di $c$ kalau tiga hal terpenuhi: $f(c)$ ada, limitnya di $c$ ada, dan keduanya sama. Kalau satu saja gagal, grafiknya terputus di sana: berlubang, melompat, atau punya titik yang terlepas.",
       r"\lim_{x\to c} f(x) = f(c)", ex=2,
       trap=r"Berhenti setelah menemukan limitnya. Limit yang ada belum cukup, nilainya harus sama dengan $f(c)$.")
_h = lambda p, x: i(p, "k") + (x - i(p, "c")) / 2
match(r"Mengapa $f$ tidak kontinu di $x = #c#$? Pasangkan grafik dengan alasannya.",
      [(lambda p: plot([lambda x: _h(p, x)], w=150, pts=[(i(p, "c"), i(p, "k"), False)]), r"$f(#c#)$ tidak ada"),
       (lambda p: one(plot([(lambda x: _h(p, x) - 1, -5, i(p, "c")), (lambda x: _h(p, x) + 2, i(p, "c"), 5)], w=150, pts=[(i(p, "c"), i(p, "k") - 1, True), (i(p, "c"), i(p, "k") + 2, False)])), r"Limitnya di $#c#$ tidak ada"),
       (lambda p: plot([lambda x: _h(p, x)], w=150, pts=[(i(p, "c"), i(p, "k"), False), (i(p, "c"), i(p, "k") + 2, True)]), r"Limit dan $f(#c#)$ ada, tetapi berbeda")],
      msg=r"Tiga syarat, tiga cara gagal: nilai fungsinya tidak ada, limitnya tidak ada, atau keduanya ada tetapi tidak sama.", c=[-2, -1, 1, 2], k=[-1, 0, 1])
mc(r"Diketahui $f(x) = \begin{cases} \dfrac{x^2 - #c*c#}{x - #c#} & x \neq #c# \\ #k# & x = #c# \end{cases}$. Apakah $f$ kontinu di $x = #c#$?", r"Tidak, karena limitnya $#2*c#$ sedangkan $f(#c#) = #k#$",
   [(r"Ya, karena $f(#c#)$ ada", "l_cont", r"$f(#c#)$ memang ada, yaitu $#k#$. Apakah nilai itu sama dengan limitnya?"),
    (r"Ya, karena limitnya ada", "l_cont", r"Limitnya memang ada. Hitung nilainya, lalu bandingkan dengan $f(#c#)$."),
    (r"Tidak, karena $f(#c#)$ tidak ada", "c_pw", r"Rumus pecahannya tidak dipakai di $x = #c#$. Baris kedua memberi $f(#c#) = #k#$.")],
   steps=[S("Nilai di titik itu", l="f(#c#) =", a="k", skill="c_pw", ask=r"Rumus mana yang berlaku di $x = #c#$?", why="Baris kedua."),
          S("Limitnya", l=lim("#c#", "f(x) ="), a="2*c", skill="l_factor", ask=r"Berapa limit $\dfrac{x^2 - #c*c#}{x - #c#}$?", why=r"$\dfrac{(x - #c#)(x + #c#)}{x - #c#} = x + #c#$, yang menuju $#2*c#$."),
          S("Bandingkan", r"#2*c# \neq #k#", ask="Apakah limit dan nilainya sama?", why=r"Berbeda, jadi $f$ tidak kontinu di $x = #c#$.")],
   c="2..6", k="1..9", where="k!=2*c")
graph(r"Ketuk semua $x$ tempat $f$ tidak kontinu.",
      dict(x=(-5, 5), y=(-5, 5), fns=[dict(e="x-p+k", lo=-5, hi="p"), dict(e="k-(x-p)/2", lo="p", hi="r"), dict(e="g+(x-r)/2", lo="r", hi=5)], pts=[("r", "g", "open"), ("r", "k-(r-p)/2"), ("p-2", "k-2", "open"), ("p-2", "k")]),
      dict(t="x", ok=["p-2", "r"], tol=0.35),
      msg=r"Di $x = #p-2#$ titik penuhnya terlepas dari kurva, dan di $x = #r#$ ada lompatan. Di $x = #p#$ grafiknya bersudut tetapi tersambung, jadi tetap kontinu.", p=[-2, -1, 0], r=[2, 3], k=[-1, 0, 1], g=[2, 3])
q(r"$f$ kontinu di $x = #c#$ dan $" + lim("#c#", r"\left[#p#f(x) #+m#\right] = #p*v+m#") + "$. Berapa $f(#c#)$?", "v",
  {"p*v+m": ("l_cont", r"Itu limit seluruh bentuk $#p#f(x) #+m#$. Yang ditanyakan $f(#c#)$ saja."),
   "Rational(p*v+m,p)": ("b_eq2", r"Pindahkan dulu $#m#$, baru bagi dengan $#p#$.")},
  labels=["$f(#c#) =$"], work=work(vals={"L": "v", "f(#c#)": "v"}),
  steps=[S("Pakai sifat limit", r"#p# \cdot " + lim("#c#", "f(x)") + " #+m# = #p*v+m#", "l_laws", ask=r"Tulis limit itu dengan $\lim f(x)$.", why=r"Konstanta boleh dikeluarkan dari limit."),
         S("Selesaikan", l=lim("#c#", "f(x) ="), a="v", skill="b_eq2", ask=r"Berapa $\lim f(x)$?", why=r"$\dfrac{#p*v+m# - (#m#)}{#p#}$."),
         S("Pakai kekontinuan", l="f(#c#) =", a="v", ask=r"Apa hubungan $f(#c#)$ dengan limitnya?", why=r"$f$ kontinu di $#c#$ berarti limitnya sama dengan $f(#c#)$. Tanpa itu, $f(#c#)$ tidak bisa ditentukan.")],
  c="1..5", p="2..5", m=[-7, -5, -3, -1, 1, 2, 4, 6], v=[-4, -3, -2, 2, 3, 4, 5, 6])

node("l_cont_fix", "Ketakkontinuan yang dapat dihapus", "Removable discontinuities", "l_cont l_conj b_rat_opp", 5.8, topic="cont")
lesson(r"Kalau limitnya ada, tetapi $f(c)$ tidak ada atau berbeda, cukup satu titik yang diperbaiki: tetapkan $f(c)$ sama dengan limitnya. Ketakkontinuan seperti ini disebut dapat dihapus. Kalau limitnya tidak ada, nilai $f(c)$ apa pun tidak menolong.",
       r"\text{Tetapkan } f(c) = \lim_{x\to c} f(x)", ex=1,
       viz=dict(x=(-1, 5), y=(-1, 7), fns=["x+2"], pts=[(2, 4, "open"), ("2", "k")], sliders=[("k", 0, 6, 0.5, 1)]),
       trap=r"Mengisi $f(c)$ dengan $0$ karena penyebutnya $0$ di sana.")
_f1 = r"\dfrac{#a*x**2-a*c**2#}{#c# - x}"
q(r"$f(x) = " + _f1 + r"$ belum terdefinisi di $x = #c#$. Berapa seharusnya $f(#c#)$ supaya $f$ kontinu di sana?", "-2*a*c",
  {"2*a*c": ("b_rat_opp", r"Besarnya benar. Bandingkan $#c# - x$ dengan $x - #c#$: apakah tandanya sama?"),
   "0": ("l_cont_fix", r"Nilai yang dicari adalah limitnya. " + ZZ + "Faktorkan pembilangnya."),
   "-2*c": ("b_fac_gcf", r"Pembilangnya $#a#(x^2 - #c*c#)$. Faktor $#a#$ masih ada setelah dicoret.")},
  labels=["$f(#c#) =$"], work=work(limit=("(a*x**2-a*c**2)/(c-x)", "x", "c")),
  steps=[S("Tentukan yang dicari", "f(#c#) = " + lim("#c#", "f(x)"), "l_cont", ask=r"Supaya kontinu, $f(#c#)$ harus sama dengan apa?", why=r"Kontinu di $#c#$ berarti nilai dan limitnya sama."),
         S("Faktorkan pembilang", "#a*x**2-a*c**2# = #a#(x - #c#)(x + #c#)", l="#a*x**2-a*c**2# =", a="a*(x-c)*(x+c)", skill="b_fac_ds", ask=r"Keluarkan $#a#$, lalu faktorkan selisih kuadratnya.", why=r"$x^2 - #c*c# = (x - #c#)(x + #c#)$."),
         S("Coret faktor berlawanan", l=_f1 + " =", a="-a*(x+c)", skill="b_rat_opp", ask=r"Coret dengan penyebut $#c# - x$. Tandanya bagaimana?", why=r"$#c# - x = -(x - #c#)$, jadi muncul tanda minus."),
         S("Masukkan $x = #c#$", l="f(#c#) =", a="-2*a*c", skill="l_subst", ask=r"Berapa nilainya di $x = #c#$?", why=r"$-#a# \cdot #2*c#$.")],
  a="2..5", c="1..6")
_f2 = r"\dfrac{\sqrt{x} - #k#}{x - #k*k#}"
q(r"$f(x) = " + _f2 + r"$ untuk $x \geq 0$, $x \neq #k*k#$. Berapa seharusnya $f(#k*k#)$ supaya $f$ kontinu di sana?", "Rational(1,2*k)",
  {"0": ("l_cont_fix", r"Nilai yang dicari adalah limitnya. " + ZZ + "Hilangkan dulu akarnya."),
   "2*k": ("l_conj", r"$\sqrt{x} + #k#$ memang menuju $#2*k#$. Letaknya di pembilang atau penyebut?"),
   "Rational(1,k)": ("l_conj", r"Yang tersisa di penyebut $\sqrt{x} + #k#$. Berapa $\sqrt{#k*k#} + #k#$?")},
  labels=["$f(#k*k#) =$"], work=work(limit=("(sqrt(x)-k)/(x-k**2)", "x", "k**2")),
  steps=[S("Tentukan yang dicari", "f(#k*k#) = " + lim("#k*k#", "f(x)"), "l_cont", ask=r"Supaya kontinu, $f(#k*k#)$ harus sama dengan apa?", why="Nilai dan limitnya harus sama."),
         S("Faktorkan penyebut", l="x - #k*k# =", a="(sqrt(x)-k)*(sqrt(x)+k)", skill="b_diffsq", ask=r"Tulis $x - #k*k#$ sebagai hasil kali dua bentuk akar.", why=r"$x = (\sqrt{x})^2$ dan $#k*k# = #k#^2$. Mengalikan dengan sekawan juga boleh, hasilnya sama."),
         S("Coret faktor bersama", l=_f2 + " =", a="1/(sqrt(x)+k)", skill="b_rat_simp", ask="Apa yang tersisa?", why=r"$\sqrt{x} - #k#$ ada di pembilang dan penyebut."),
         S("Masukkan $x = #k*k#$", l="f(#k*k#) =", a="Rational(1,2*k)", skill="l_subst", ask=r"Berapa nilainya di $x = #k*k#$?", why=r"$\sqrt{#k*k#} = #k#$.")],
  k="2..13")
mc(r"$f(x) = \dfrac{x - #c#}{#expand((x-c)*(x-b))#}$ tidak kontinu di $x = #c#$ dan $x = #b#$. Mana yang dapat dihapus?", r"Hanya $x = #c#$",
   [(r"Hanya $x = #b#$", "l_cont_fix", r"Sederhanakan $f(x)$. Di titik mana penyebutnya masih $0$ setelah dicoret?"),
    (r"Keduanya", "l_cont_fix", r"Hitung limit di masing-masing titik. Di $x = #b#$, apakah limitnya berupa bilangan?"),
    (r"Tidak satu pun", "l_factor", r"Di $x = #c#$ bentuknya $\dfrac00$. Coret faktor bersama: apakah limitnya ada?")],
   steps=[S("Faktorkan penyebut", l="#expand((x-c)*(x-b))# =", a="(x-c)*(x-b)", skill="b_fac_tri", ask="Faktorkan penyebutnya.", why=r"Kedua nolnya adalah titik ketakkontinuan."),
          S(r"Limit di $#c#$", l=lim("#c#", "f(x) ="), a="Rational(1,c-b)", skill="l_factor", ask=r"Berapa limitnya di $x = #c#$?", why=r"$f(x) = \dfrac{1}{#x-b#}$ untuk $x \neq #c#$. Limitnya ada, jadi dapat dihapus."),
          S(r"Limit di $#b#$", lim("#b#^{\\pm}", r"\dfrac{1}{#x-b#} = \pm\infty"), "l_infinite", ask=r"Bagaimana di $x = #b#$?", why="Nilainya membesar tanpa batas, jadi tidak ada nilai yang bisa menyambungnya.")],
   c=[1, 2, 3, 4, 5], b=[-3, -2, -1, 1, 2, 4, 6], where="b!=c")

node("l_cont_dom", "Di mana suatu fungsi kontinu", "Where a function is continuous", "l_cont c_dom_mix", 5.8, topic="cont")
lesson(r"Polinom, $\sin x$, $\cos x$, dan $|x|$ kontinu di semua bilangan real. Fungsi rasional, akar, dan $\tan x$ kontinu di daerah asalnya. Jumlah, hasil kali, hasil bagi, dan komposisinya juga kontinu di mana pun semuanya terdefinisi.",
       r"f, g \text{ kontinu di } c \ \Rightarrow\ f \pm g,\ f g,\ \frac{f}{g}\ (g(c) \neq 0) \text{ kontinu di } c", ex=1,
       trap=r"Mencoret faktor lalu lupa titik aslinya. $\dfrac{x^2 - 4}{x - 2}$ tetap tidak kontinu di $x = 2$, karena $f(2)$ tidak ada.")
numline(r"Tandai semua $x$ tempat $f(x) = \dfrac{#x+k#}{#expand((x-a)*(x-b))#}$ kontinu.", [(None, "a", "()"), ("a", "b", "()"), ("b", None, "()")],
        steps=[S("Cari nol penyebut", r"#expand((x-a)*(x-b))# = (#x-a#)(#x-b#) = 0", "b_q_fac", ask="Di mana fungsi rasional bisa tidak kontinu?", why="Fungsi rasional kontinu di mana pun penyebutnya bukan $0$."),
               S("Buang titiknya", r"x = #a#,\ x = #b#", "b_zero", ask=r"$x$ berapa saja yang membuat penyebutnya $0$?", why="Di kedua titik ini fungsinya tidak terdefinisi."),
               S("Tandai sisanya", r"(-\infty, #a#) \cup (#a#, #b#) \cup (#b#, \infty)", "b_ineq_not", ask="Selang apa saja yang tersisa?", why="Di setiap titik lain, fungsinya kontinu.")],
        a=[-4, -3, -2, -1, 1], b=[2, 3, 4, 5], k=[1, 2, 5, 6, 7], where="k!=-a and a+b!=0")
numline(r"Tandai semua $x$ tempat $f(x) = \dfrac{\sqrt{#b-x#}}{#x-a#}$ kontinu. Di ujung daerah asal, cukup kontinu dari satu sisi.", [(None, "a", "()"), ("a", "b", "(]")],
        steps=[S("Syarat akar", r"#b-x# \geq 0 \Rightarrow x \leq #b#", "c_dom_rt", ask="Kapan akarnya terdefinisi?", why=r"Isi akar tidak boleh negatif. Nol boleh."),
               S("Syarat penyebut", r"x \neq #a#", "b_rat_undef", ask=r"Kapan penyebutnya $0$?", why="Di sana fungsinya tidak terdefinisi."),
               S("Gabungkan", r"(-\infty, #a#) \cup (#a#, #b#]", "c_dom_mix", ask="Tulis syaratnya sebagai selang.", why=r"Di $x = #b#$, $f$ kontinu dari kiri: limit kirinya $0 = f(#b#)$.")],
        a=[-4, -3, -2, -1, 1], b=[1, 2, 3, 4, 5], where="a<b-1")
mc(r"Fungsi mana yang kontinu di semua bilangan real?", r"$\dfrac{x - #a#}{x^2 + #a*a#}$",
   [(r"$\dfrac{x^2 - #a*a#}{x - #a#}$", "l_cont_dom", r"Setelah dicoret memang tersisa $x + #a#$, tetapi rumus aslinya tidak terdefinisi di $x = #a#$."),
    (r"$\dfrac{|x - #a#|}{x - #a#}$", "l_abs", r"Di $x = #a#$ penyebutnya $0$, dan nilainya melompat dari $-1$ ke $1$."),
    (r"$\tan #b#x$", "d_tan", r"$\tan u = \dfrac{\sin u}{\cos u}$, dan $\cos u$ bernilai $0$ di beberapa titik, misalnya $u = \dfrac{\pi}{2}$.")],
   msg=r"$x^2 + #a*a#$ paling kecil $#a*a#$, jadi penyebutnya tidak pernah $0$.", a="2..7", b="2..5")

node("l_cont_pw", "Mencari konstanta supaya kontinu", "Choosing a constant for continuity", "l_cont b_eq2", 5.9, topic="cont")
lesson(r"Tiap potongan sudah kontinu, jadi yang perlu diperiksa hanya titik sambungnya. Samakan nilai potongan kiri dan kanan di titik itu, lalu cari konstantanya. Geser $k$ sampai kedua potongan bertemu.",
       r"\lim_{x\to c^-} f(x) = \lim_{x\to c^+} f(x) = f(c)", ex=1,
       viz=dict(x=(-3, 5), y=(-3, 6), fns=[dict(e="x+1", hi=1), dict(e="k-x", lo=1)], pts=[(1, 2, "open"), ("1", "k-1")], sliders=[("k", 0, 6, 0.5, 1)]),
       trap=r"Menyamakan kedua rumus untuk semua $x$. Kesamaan itu hanya perlu berlaku di titik sambung.")
q(r"Berapa $k$ supaya $f(x) = \begin{cases} #x**2+b# & x < #c# \\ kx - #d# & x \geq #c# \end{cases}$ kontinu di $x = #c#$?", "v",
  {"c*v": ("b_eq1", r"$#c#k$ memang sama dengan $#c*v#$. Bagi lagi untuk mendapat $k$."),
   "Rational(c*v-2*d,c)": ("b_eq2", r"Persamaannya sudah benar. Saat memindahkan $-#d#$ ke ruas lain, tandanya berubah."),
   "c*v-d": ("l_cont_pw", r"Itu limit kirinya. Sekarang samakan dengan $#c#k - #d#$, lalu cari $k$.")},
  labels=["$k =$"], work=work(solve=("k", ["v"])), let={"b": "c*v-d-c**2"},
  steps=[S("Limit kiri", l=lim("#c#^-", "f(x) ="), a="c*v-d", skill="l_pw", ask=r"Rumus mana yang berlaku di kiri $#c#$, dan menuju berapa?", why=r"Masukkan $x = #c#$ ke $#x**2+b#$."),
         S("Limit kanan", lim("#c#^+", "f(x) = #c#k - #d# = f(#c#)"), "l_pw", ask=r"Menuju berapa rumus kanannya? Jawabannya memuat $k$.", why=r"Masukkan $x = #c#$ ke $kx - #d#$. Ini juga $f(#c#)$."),
         S("Samakan", "#c#k - #d# = #c*v-d#", "l_cont", ask="Apa syaratnya supaya kontinu?", why="Limit kiri, limit kanan, dan nilainya harus sama."),
         S("Selesaikan", l="k =", a="v", skill="b_eq2", ask=r"Berapa $k$?", why=r"Tambahkan $#d#$, lalu bagi dengan $#c#$.")],
  c="2..5", v="2..6", d="1..7", where="c*v-d!=c*c")
q(r"Tentukan $a$ dan $b$ supaya $f(x) = \begin{cases} #x+m# & x \leq #p# \\ ax + b & #p# < x < #r# \\ #n-x# & x \geq #r# \end{cases}$ kontinu di semua bilangan real.", ["A", "Y-A*p"],
  {"-A": ("c_slope", r"Potongan tengah harus menghubungkan $(#p#, #p+m#)$ dan $(#r#, #n-r#)$. Hitung lagi kemiringannya, perhatikan urutan pengurangannya.")},
  labels=["$a =$", "$b =$"], work=work(vals={"a":"A", "b":"Y-A*p"}), let={"Y": "p+m", "n": "Y+A*(r-p)+r"},
  steps=[S(r"Syarat di $x = #p#$", "#p*Symbol('a')# + b = #p+m#", "l_pw", ask=r"Berapa nilai potongan kiri di $x = #p#$? Samakan dengan $ax + b$ di titik itu.", why=r"$#x+m#$ bernilai $#p+m#$ di $x = #p#$."),
         S(r"Syarat di $x = #r#$", "#r*Symbol('a')# + b = #n-r#", "l_pw", ask=r"Lakukan hal yang sama di $x = #r#$.", why=r"$#n-x#$ bernilai $#n-r#$ di $x = #r#$."),
         S("Kurangkan", l="a =", a="A", skill="b_sys", ask=r"Kurangkan kedua persamaan supaya $b$ hilang.", why=r"$#(r-p)*Symbol('a')# = #n-r-Y#$. Ini sama dengan kemiringan garis yang menghubungkan kedua ujung."),
         S("Cari $b$", l="b =", a="Y-A*p", skill="b_eq2", ask=r"Masukkan $a$ ke salah satu persamaan.", why=r"Dengan $a = #A#$, persamaan pertama menjadi $#A*p# + b = #p+m#$.")],
  p=[-1, 1, 2], r=[3, 4, 5], m=[-3, 1, 2, 3], A=[-3, -2, 2, 3], where="p+m-A*p!=-A and p+m!=0 and p+m-A*p!=0")
q(r"Tentukan semua $k$ yang membuat $f(x) = \begin{cases} k^2 x & x < 1 \\ #p+r#kx #+-p*r# & x \geq 1 \end{cases}$ kontinu di $x = 1$.", ["p", "r"],
  {"-p": ("b_q_fac", r"Masukkan kembali $k$-mu ke $k^2$ dan $#p+r#k #+-p*r#$. Apakah sama?"),
   "-r": ("b_q_fac", r"Masukkan kembali $k$-mu ke $k^2$ dan $#p+r#k #+-p*r#$. Apakah sama?")},
  un=True, labels=["$k =$", "$k =$"], work=work(solve=("k", ["p", "r"])),
  steps=[S("Samakan kedua sisi", "k^2 = #p+r#k #+-p*r#", "l_pw", ask=r"Masukkan $x = 1$ ke kedua rumus. Persamaannya apa?", why="Limit kiri harus sama dengan limit kanan dan nilainya."),
         S("Jadikan nol", "k^2 - #p+r#k #+p*r# = 0", "b_eq_both", ask="Pindahkan semua ke satu ruas.", why=r"Ini persamaan kuadrat dalam $k$."),
         S("Faktorkan", r"(k #+-p#)(k #+-r#) = 0", "b_q_fac", ask="Faktorkan.", why=r"Dua bilangan yang hasil kalinya $#p*r#$ dan jumlahnya $#p+r#$."),
         S("Baca penyelesaiannya", r"k = #p# \text{ atau } k = #r#", "b_zero", ask=r"$k$ berapa saja?", why="Kedua nilai itu sama-sama menyambungkan grafiknya.")],
  p="2..7", r=[-4, -3, -2, -1, 1, 2, 3, 4], where="p>r and p+r>1")

node("l_ivt", "Teorema nilai antara", "The intermediate value theorem", "l_cont c_fn_eval", 6.0, topic="cont")
lesson(r"Fungsi yang kontinu pada $[a, b]$ tidak bisa melompati nilai: setiap bilangan $W$ di antara $f(a)$ dan $f(b)$ pasti dicapai di suatu $c$ di antara $a$ dan $b$. Geser $W$: garis datarnya selalu memotong kurva, tetapi teorema ini tidak memberi tahu di mana atau berapa kali.",
       r"f \text{ kontinu pada } [a, b],\ W \text{ di antara } f(a) \text{ dan } f(b) \ \Rightarrow\ f(c) = W \text{ untuk suatu } c \in (a, b)", ex=1,
       viz=dict(x=(-1, 5), y=(-1, 6), fns=[dict(e="1+x**3/16", lo=0, hi=4), dict(e="W", dash=1, c=2)], pts=[(0, 1), (4, 5)], sliders=[("W", 1.1, 4.9, 0.1, 3)]),
       trap=r"Lupa memeriksa kekontinuan. $\dfrac1x$ bernilai $-1$ di $x = -1$ dan $1$ di $x = 1$, tetapi tidak pernah $0$.")
mc(r"Pada selang mana persamaan $x^3 + #p*x# = #r#$ pasti punya penyelesaian, menurut teorema nilai antara?", "$[#n#, #n+1#]$",
   [("$[#n-1#, #n#]$", "l_ivt", r"Hitung $f(x) = x^3 + #p*x# - #r#$ di kedua ujungnya. Apakah tandanya berbeda?"),
    ("$[#n+1#, #n+2#]$", "l_ivt", r"Di $x = #n+1#$, $x^3 + #p*x#$ sudah lebih besar dari $#r#$. Apakah di ujung lainnya menjadi lebih kecil?"),
    ("$[#n+2#, #n+3#]$", "l_ivt", r"Di kedua ujungnya $x^3 + #p*x#$ jauh di atas $#r#$. Cari selang yang nilainya melewati $#r#$.")],
   let={"r": "n**3+p*n+u"},
   steps=[S("Jadikan nol", r"f(x) = x^3 + #p*x# - #r#", "b_eq1", ask=r"Fungsi mana yang nolnya kita cari?", why=r"Penyelesaian persamaan itu adalah $x$ dengan $f(x) = 0$. $f$ polinom, jadi kontinu."),
          S("Hitung ujung kiri", l="f(#n#) =", a="n**3+p*n-r", skill="c_fn_eval", ask=r"Berapa $f(#n#)$? Tandanya apa?", why="Negatif."),
          S("Hitung ujung kanan", l="f(#n+1#) =", a="(n+1)**3+p*(n+1)-r", skill="c_fn_eval", ask=r"Berapa $f(#n+1#)$? Tandanya apa?", why="Positif."),
          S("Simpulkan", r"f(#n#) < 0 < f(#n+1#)", ask=r"Apa yang dijamin teorema nilai antara?", why=r"$0$ berada di antara kedua nilai itu, jadi ada $c$ di antara $#n#$ dan $#n+1#$ dengan $f(c) = 0$.")],
   n=[0, 1, 2], p="1..5", u=[1, 2, 3, 4], where="u<3*n*n+3*n+1+p")
mc(r"$f(x) = \dfrac{1}{x - #c#}$ punya $f(#c-d#) = -#Rational(1,d)#$ dan $f(#c+e#) = #Rational(1,e)#$. Apakah teorema nilai antara menjamin ada $x$ di antara $#c-d#$ dan $#c+e#$ dengan $f(x) = 0$?", r"Tidak, karena $f$ tidak kontinu di $x = #c#$",
   [(r"Ya, karena $0$ di antara $-#Rational(1,d)#$ dan $#Rational(1,e)#$", "l_ivt", r"Syarat tentang nilainya terpenuhi. Syarat yang satu lagi, apakah $f$ kontinu pada seluruh selang?"),
    (r"Ya, yaitu di $x = #c#$", "b_rat_undef", r"Coba hitung $f(#c#)$. Penyebutnya berapa?"),
    (r"Tidak, karena $0$ tidak di antara kedua nilai itu", "a_neg_order", r"$-#Rational(1,d)#$ negatif dan $#Rational(1,e)#$ positif. Di mana letak $0$?")],
   msg=r"Di $x = #c#$ grafiknya melompat dari $-\infty$ ke $\infty$ tanpa melewati $0$. Memang $\dfrac{1}{x - #c#}$ tidak pernah $0$.", c="1..5", d=[2, 3, 4], e=[2, 3, 5])
mc(r"$f$ kontinu pada $[#a#, #b#]$, $f(#a#) = #u#$, dan $f(#b#) = #v#$. Mana yang pasti benar?", r"Ada $c$ di antara $#a#$ dan $#b#$ dengan $f(c) = #w#$",
   [(r"Tepat satu $c$ di antara $#a#$ dan $#b#$ dengan $f(c) = #w#$", "l_ivt", r"Teoremanya menjamin paling sedikit satu. Grafiknya boleh naik turun dan melewati $#w#$ beberapa kali."),
    (r"$f$ naik pada $[#a#, #b#]$", "l_ivt", r"Kita hanya tahu nilai di kedua ujungnya. Di tengah, $f$ boleh turun dulu."),
    (r"$f(x) \leq #v#$ untuk semua $x$ di $[#a#, #b#]$", "l_ivt", r"Di tengah selang, $f$ boleh melewati $#v#$ lalu kembali.")],
   msg=r"$#w#$ berada di antara $#u#$ dan $#v#$, dan $f$ kontinu. Hanya keberadaannya yang dijamin.", a="0..3", b="4..7", u=[-3, -1, 1, 2], v=[6, 8, 9], w=[3, 4, 5])
order(r"Susun bukti bahwa $x^3 + #p#x = #r#$ punya penyelesaian di antara $#n#$ dan $#n+1#$.",
      [r"Misalkan $f(x) = x^3 + #p#x - #r#$. Kita mencari $x$ dengan $f(x) = 0$.", r"Hitung $f(#n#) = #n**3+p*n-r#$ dan $f(#n+1#) = #(n+1)**3+p*(n+1)-r#$.", r"Jadi $0$ berada di antara $f(#n#)$ dan $f(#n+1#)$.", r"$f$ polinom, jadi kontinu pada $[#n#, #n+1#]$. Menurut teorema nilai antara, ada $c$ di antara $#n#$ dan $#n+1#$ dengan $f(c) = 0$.", r"$c$ itulah penyelesaian persamaannya."],
      extra=[r"Jadi $c$ tepat di tengah selang."],
      msg=r"Hitung kedua ujungnya dulu, lalu pastikan $0$ di antaranya dan fungsinya kontinu. Teorema ini tidak memberi tahu letak $c$.", let={"r": "n**3+p*n+u"}, n=[1, 2], p="2..5", u=[1, 2, 3, 4])
