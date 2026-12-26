"""MA1101, minggu 6–8. Penggunaan turunan (3.1–3.6, 3.8–3.9)."""
from dsl import S, flaw, graph, lesson, match, mc, node, order, q, signs, strand, work
from figs import plot

strand("P", "Penggunaan turunan", "Applications of derivatives")


# 3.1–3.3
node("p_crit", "Mencari titik kritis", "Finding critical points", "t_diffable t_lin b_poly_roots", 5.9, topic="extrema")
lesson(r"Nilai ekstrem hanya bisa terjadi di titik kritis. Ada tiga jenisnya, yaitu ujung selang yang termasuk daerah asal, titik stasioner, dan titik tempat $f$ ada tetapi turunannya tidak ada.",
       r"c\in D_f:\quad c\text{ ujung}\ \text{atau}\ f'(c)=0\ \text{atau}\ f'(c)\text{ tidak ada}",
       trap=r"Kalau $f(c)$ sendiri tidak ada, grafik tidak punya titik di sana.")
q(r"Di mana saja $f(x)=#x**3-3*a*a*x+b#$ stasioner?", ["-a", "a"],
  {"a**2": ("b_q_fac", r"Kamu sudah mendapat $x^2$. Nilai $x$ mana saja yang kuadratnya sebesar itu?"),
   "0": ("t_at", r"Masukkan $0$ ke $f'$. Berapa nilai suku konstanta yang tersisa?")},
  labels=["$x_1=$", "$x_2=$"], un=True, a="2..5", b="2..7",
  work=work({"f(x)": "x**3-3*a*a*x+b", "f'(x)": "3*x**2-3*a*a"}, solve=("x", ["-a", "a"])),
  steps=[S("Turunkan", l="f'(x)=", a="3*x**2-3*a*a", skill="t_lin", ask="Apa rumus kemiringannya?", why="Turunan suku linear sama dengan koefisiennya. Konstanta hilang."),
         S("Nolkan turunan", l="x^2=", a="a*a", skill="b_eq2", ask=r"Jika $f'(x)=0$, berapa $x^2$?", why=r"Pindahkan konstanta ke kanan lalu bagi dengan $3$."),
         S("Ambil kedua akar", r"x=-#a#\ \text{atau}\ x=#a#", "b_q_fac", ask="Bilangan mana saja yang memenuhi?", why="Dua bilangan yang berlawanan tandanya punya kuadrat yang sama.")])
mc(r"Untuk $f(x)=|x-#a#|$ pada $[0, #b#]$, mana daftar lengkap absis titik kritisnya?", r"$0, #a#, #b#$",
   [(r"$#a#$ saja", "", "Sudutnya sudah ketemu. Kedua ujung selang juga termasuk daerah asal."),
    (r"$0, #b#$ saja", "t_diffable", r"Di $x=#a#$, kemiringan dari kiri dan kanan berbeda. Apakah turunannya ada?")],
   a="1..4", b="5..8", steps=[
       S("Catat ujung", r"0,\ #b#", ask="Ujung mana yang termasuk?", why="Kedua kurung siku berarti kedua ujung ikut."),
       S("Periksa sudut", r"f'_-(#a#)=-1,\quad f'_+(#a#)=1", "t_diffable", ask="Di mana grafik berganti arah?", why=r"Pada tiap sisi grafik berupa garis. Di titik pertemuannya $f$ ada tetapi $f'$ tidak ada."),
       S("Gabungkan", r"0,\ #a#,\ #b#", ask="Adakah titik stasioner lain?", why="Kedua garis miring sehingga tidak ada lagi yang perlu ditambahkan.")])
mc(r"Apakah $x=#a#$ titik kritis $f(x)=\dfrac{1}{x-#a#}$?", "Tidak, fungsi tidak terdefinisi di sana.",
   [(r"Ya, karena $f'(#a#)$ tidak ada.", "c_dom_fr", r"Cek dahulu apakah $f(#a#)$ ada."),
    (r"Ya, karena $f'(#a#)=0$.", "t_pow", r"Turunannya $-1/(x-#a#)^2$. Apa yang terjadi pada penyebutnya?")],
   msg=r"Penyebut nol di $x=#a#$ sehingga tidak ada titik pada grafik yang bisa diuji.", a="1..9")
q(r"Cari kedua titik kritis $f(x)=\sqrt[3]{x}\,(x-#4*a#)$ pada seluruh garis real.", ["a", "0"],
  {"4*a": ("t_notation", r"Di sana $f(x)=0$. Untuk titik stasioner, yang nol $f$ atau $f'$?"),
   "-a": ("b_eq1", r"Pembilang turunannya sebanding dengan $x-#a#$. Untuk $x$ berapa pembilang itu nol?")},
  labels=["$x_1=$", "$x_2=$"], un=True, a="1..12",
  work=work({"f(x)": "x**Rational(1,3)*(x-4*a)", "f'(x)": "4*(x-a)/(3*x**Rational(2,3))"}),
  steps=[S("Jabarkan", l="f(x)=", a="x**Rational(4,3)-4*a*x**Rational(1,3)", skill="b_exp_radx", ask="Bagaimana menulisnya sebagai jumlah pangkat?", why=r"$\sqrt[3]{x}=x^{1/3}$, lalu jumlahkan pangkatnya saat dikalikan $x$."),
         S("Turunkan", l="f'(x)=", a="4*x**Rational(1,3)/3-4*a*x**Rational(-2,3)/3", skill="t_pow", ask="Berapa turunan tiap suku?", why=r"Pangkat $4/3$ menjadi $1/3$, pangkat $1/3$ menjadi $-2/3$."),
         S("Satukan", r"f'(x)=\frac{4(x-#a#)}{3x^{2/3}}", "b_fac_exp", ask="Bagaimana agar pembilang dan penyebutnya terlihat?", why=r"Keluarkan $\tfrac43x^{-2/3}$. Pembilang menunjukkan kapan turunan nol, penyebut menunjukkan kapan turunan tidak ada."),
         S("Baca titik kritis", r"x=#a#\ (f'=0),\quad x=0\ (f'\text{ tidak ada})", ask="Kapan pembilang nol dan kapan penyebut nol?", why=r"$f(0)=0$ ada, jadi $x=0$ ikut meski turunannya tidak ada di sana.")])

node("p_absmax", "Ekstrem mutlak pada selang tertutup", "Absolute extrema on closed intervals",
     "p_crit c_fn_eval l_cont", 6.0, topic="extrema")
lesson(r"Fungsi kontinu pada $[a,b]$ pasti mencapai maksimum dan minimum. Bandingkan tinggi grafik di semua titik kritis, termasuk kedua ujung.",
       r"f_{\max}=\max\{f(a),\,f(b),\,f(c_1),\,f(c_2),\dots\}\quad(c_i\text{ titik kritis di dalam})",
       trap=r"Titik kritis $c$ adalah letaknya. Nilai ekstremnya $f(c)$.")
q(r"Berapa nilai maksimum mutlak $f(x)=#x*x-2*a*x+b#$ pada $[0, #2*a+1#]$?", "2*a+1+b",
  {"b-a*a": ("", r"Itu nilai di titik stasioner. Bagaimana tingginya dibandingkan dengan kedua ujung?"),
   "b": ("", r"Itu nilai di ujung kiri. Hitung juga $f(#2*a+1#)$."),
   "2*a+1": ("", r"Itu absis ujung kanan. Berapa tinggi grafik di sana?")},
  a="2..5", b="2..6", where="b!=a*a and b!=2*a+1", labels=[r"$f_{\max}=$"],
  work=work({"f(x)": "x*x-2*a*x+b", "f'(x)": "2*x-2*a", "f(0)": "b", "f(#a#)": "b-a*a", "f(#2*a+1#)": "2*a+1+b", r"f_{\max}": "2*a+1+b"}, solve=("x", ["a"])),
  steps=[S("Turunkan", l="f'(x)=", a="2*x-2*a", skill="t_lin", ask="Bagaimana mencari titik stasioner?", why="Polinom punya turunan di seluruh bagian dalam selang."),
         S("Nolkan turunan", l="x=", a="a", skill="p_crit", ask=r"Di mana $f'(x)=0$?", why=r"Nilai ini ada di antara $0$ dan $#2*a+1#$."),
         S("Periksa bagian dalam", l="f(#a#)=", a="b-a*a", skill="c_fn_eval", ask="Berapa tinggi di titik stasioner?", why=r"Masukkan $#a#$ ke fungsi semula."),
         S("Periksa kedua ujung", r"f(0)=#b#,\quad f(#2*a+1#)=#2*a+1+b#", "c_fn_eval", ask="Berapa tinggi kedua ujung?", why=r"Tulis $f(x)=x(x-#2*a#)+#b#$. Di ujung kanan, isi kurung bernilai $1$."),
         S("Bandingkan", l=r"f_{\max}=", a="2*a+1+b", ask="Mana nilai terbesar?", why="Nilai di ujung kanan mengalahkan dua nilai lainnya.")])
graph(r"Ketuk semua titik tempat $f$ mencapai minimum mutlak pada $[-3,3]$.",
      dict(x=(-4, 4), y=(-4, 6), fns=[dict(e="(x*x-4)**2/4+b", lo=-3, hi=3)],
           pts=[(-3, "25/4+b"), (3, "25/4+b")]), dict(t="x", ok=[-2, 2], tol=.28), b=[-3, -2, -1],
      msg=r"Kedua lembah sama rendahnya, yaitu $f(-2)=f(2)=#b#$.")
mc("Pada selang mana teorema maksimum–minimum langsung menjamin kedua ekstrem untuk $f(x)=1/(x-#a#)$?",
   r"$[0, #a-1#]$", [(r"$[0, #a+1#]$", "l_cont", r"Selangnya tertutup, tetapi bagaimana dengan $x=#a#$?"),
                      (r"$(0, #a-1#)$", "", "Fungsinya kontinu di situ. Apakah kedua ujung ikut?")],
   msg=r"Pada $[0, #a-1#]$ kedua ujung ikut dan penyebut tidak pernah nol.", a="3..9")
q(r"Tentukan nilai maksimum dan minimum mutlak $f(x)=#x**3-3*a*a*x+b#$ pada $[0, #k#]$.", ["Max(b,E)", "b-2*a**3"],
  {"b+2*a**3": ("p_crit", r"Itu $f(-#a#)$. Apakah $-#a#$ ada di dalam selang?"),
   "Min(b,E)": ("", r"Itu nilai di salah satu ujung. Bandingkan $f(0)$ dengan $f(#k#)$.")},
  a="1..3", k="3..5", b="1..6", where="k>a", let={"E": "k**3-3*a*a*k+b"}, labels=[r"$f_{\max}=$", r"$f_{\min}=$"],
  work=work({"f(x)": "x**3-3*a*a*x+b", "f'(x)": "3*x**2-3*a*a", "f(0)": "b", "f(#a#)": "b-2*a**3", "f(#k#)": "E", r"f_{\max}": "Max(b,E)", r"f_{\min}": "b-2*a**3"}, solve=("x", ["-a", "a"])),
  steps=[S("Turunkan", l="f'(x)=", a="3*x**2-3*a*a", skill="t_lin", ask="Berapa turunannya?", why="Konstanta hilang."),
         S("Saring titik stasioner", r"x=\pm #a#,\quad 0<x<#k#\Rightarrow x=#a#", "p_crit", ask="Akar mana yang ada di dalam selang?", why=r"$-#a#$ di luar $[0,#k#]$, jadi nilainya tidak ikut dibandingkan."),
         S("Hitung ketiga nilai", r"f(0)=#b#,\quad f(#a#)=#b-2*a**3#,\quad f(#k#)=#E#", "c_fn_eval", ask="Berapa tinggi di kedua ujung dan di titik stasioner?", why=r"Semua dimasukkan ke $f$, bukan ke $f'$."),
         S("Pilih yang terbesar", l=r"f_{\max}=", a="Max(b,E)", ask="Mana yang terbesar?", why="Salah satu dari ketiga nilai itu pasti maksimum mutlak karena selangnya tertutup dan polinom kontinu."),
         S("Pilih yang terkecil", l=r"f_{\min}=", a="b-2*a**3", ask="Mana yang terkecil?", why=r"Dari tiga nilai tadi, yang terendah ada di $x=#a#$.")])

node("p_mono", "Selang naik dan turun", "Intervals of increase and decrease", "p_crit b_ineq_poly c_read_inc", 6.0, topic="extrema")
lesson(r"Geser $a$ dan lihat kemiringan garis singgung. Tanda turunan di sepanjang selang menentukan arah gerak grafik dari kiri ke kanan.",
       r"f'>0\Rightarrow f\text{ naik},\qquad f'<0\Rightarrow f\text{ turun}",
       viz=dict(x=(-3, 3), y=(-4, 4), fns=["x**3-3*x"], sliders=[("a", -2, 2, .1, 0)], tangent=dict(fn=0, at="a")),
       trap=r"Grafik yang berada di bawah sumbu-$x$ pun bisa naik.")
def _outer_signs(p):
    return "+-+" if p["k"] > 0 else "-+-"


_two_roots = r"#s:left#\quad 0\quad #s:middle#\quad 0\quad #s:left#"
_signs = dict(k=[-1, 1], let={"left": "'+' if k>0 else '-'", "middle": "'-' if k>0 else '+'"})


signs(r"Untuk menentukan selang naik dan turun $f(x)=#k*(x**3-3*a*a*x)+b#$, lengkapi tabel tanda turunannya.",
      ["-a", "a"], [("$f'(x)$", _outer_signs, "00")], **_signs, a="1..5", b="2..5",
      steps=[S("Turunkan", l="f'(x)=", a="3*k*(x*x-a*a)", skill="t_lin", ask="Fungsi mana yang tandanya perlu diperiksa?", why="Arah grafik ditentukan oleh kemiringan."),
             S("Faktorkan", r"f'(x)=#3*k#(x-#a#)(x+#a#)", l="f'(x)=", a="3*k*(x-a)*(x+a)", skill="b_fac_ds", ask="Di mana turunan bisa berganti tanda?", why=r"Faktor linear nol di $-#a#$ dan $#a#$."),
             S("Uji tanda", _two_roots, "b_ineq_poly", ask="Kapan kedua faktor berlainan tanda?", why="Di antara akar, tanda hasil kali kedua faktor linear berlawanan dengan tanda di luar. Setelah dikali $#3*k#$, tanda $+$ berarti naik dan $-$ berarti turun.")])
graph(r"Grafik ini menunjukkan $f'$. Ketuk semua bagian tempat $f$ naik.", dict(x=(-4, 4), y=(-5, 5), fns=["(x+a)*(b-x)/2"]),
      dict(t="region", cuts=["-a", "b"], ok=[1]), a="1..3", b="1..3",
      msg=r"Grafik $f'$ berada di atas sumbu-$x$ tepat saat $-#a#<x<#b#$.")
mc(r"Jika $f'(x)=-(x-#a#)^2$ untuk semua $x$, bagaimana perilaku $f$?", "Turun di seluruh garis real",
   [(r"Turun lalu naik di $x=#a#$", "b_sign", r"Coba $x=#a-1#$ dan $x=#a+1#$. Apakah tandanya berubah?"),
    ("Naik di seluruh garis real", "b_sign", "Kuadratnya memang tak negatif. Perhatikan tanda di depannya.")],
   a="1..9", msg=r"Turunan negatif pada kedua sisi $#a#$ dan $f$ kontinu di sana. Satu garis singgung mendatar tidak memutus penurunan.")
def _double_root(p):
    row = "--+" if p["a"] < p["b"] else "-++"
    return row if p["k"] > 0 else row.translate(str.maketrans("+-", "-+"))


signs(r"Diketahui $f'(x)=(#x-a#)^2(#k*(x-b)#)$. Lengkapi tabel tandanya untuk menentukan di mana $f$ naik dan turun.",
      ["lo", "hi"], [("$f'(x)$", _double_root, "00")], k=[-1, 1], a=[-3, -2, -1, 1, 2, 3], b=[-3, -2, -1, 1, 2, 3], where="a!=b",
      let={"lo": "Min(a,b)", "hi": "Max(a,b)", "kiri": "'-' if k>0 else '+'", "kanan": "'+' if k>0 else '-'"},
      steps=[S("Cari nol", r"x=#lo#,\quad x=#hi#", "p_crit", ask="Kapan salah satu faktor nol?", why="Tanda turunan hanya mungkin berganti di titik-titik ini."),
             S("Periksa kuadrat", r"(#x-a#)^2>0\quad(x\ne #a#)", "b_sign", ask=r"Apakah $(#x-a#)^2$ bisa negatif?", why=r"Kuadrat tak negatif, jadi tanda tidak berganti saat melewati $x=#a#$."),
             S("Baca faktor lainnya", r"x<#b#:\ #s:kiri#\qquad x>#b#:\ #s:kanan#", "b_ineq_poly", ask=r"Di mana tanda $f'$ berganti?", why=r"Tanda $f'$ mengikuti $(#k*(x-b)#)$ kecuali di $x=#a#$, tempat turunannya nol. Tanda $+$ berarti $f$ naik, $-$ berarti turun.")])

node("p_concave", "Kecekungan grafik", "Concavity", "p_mono t_high", 6.2, topic="extrema", conf="p_mono")
lesson(r"Geser $a$ ke kanan. Kalau kemiringan bertambah, grafik cekung ke atas. Kalau kemiringan berkurang, grafik cekung ke bawah.",
       r"f''>0\Rightarrow\cup,\qquad f''<0\Rightarrow\cap",
       viz=dict(x=(-3, 3), y=(-4, 4), fns=["x**3/3-x"], sliders=[("a", -2, 2, .1, -1)], tangent=dict(fn=0, at="a")),
       trap=r"Grafik bisa turun sambil cekung ke atas, misalnya $y=x^2$ untuk $x<0$.")
signs(r"Lengkapi tabel tanda untuk menentukan kecekungan $f(x)=#k*(x**4-6*a*a*x*x)+b*x#$.",
      ["-a", "a"], [("$f''(x)$", _outer_signs, "00")], **_signs, a="1..4", b="2..6",
      steps=[S("Cari kemiringan", l="f'(x)=", a="k*(4*x**3-12*a*a*x)+b", skill="t_lin", ask="Berapa turunan pertama?", why="Turunkan tiap suku terhadap $x$."),
             S("Turunkan lagi", r"f''(x)=#12*k#(x-#a#)(x+#a#)", l="f''(x)=", a="12*k*(x-a)*(x+a)", skill="t_high", ask="Bagaimana kemiringannya berubah?", why=r"Hasilnya $#12*k#(x^2-#a*a#)$. Faktorkan selisih kuadrat."),
             S("Baca tanda", _two_roots, ask="Di mana kemiringan berkurang?", why=r"Untuk $-#a#<x<#a#$ kedua faktor berlainan tanda. Kalikan tandanya dengan tanda $#12*k#$. Hasil positif berarti cekung ke atas, negatif berarti cekung ke bawah.")])
mc(r"Pada suatu selang, $f'$ naik dari $-#a#$ ke $-#b#$. Seperti apa grafik $f$ di situ?", "Turun dan cekung ke atas",
   [("Naik dan cekung ke atas", "p_mono", r"$f'$ memang naik. Apakah nilainya sudah positif?"),
    ("Turun dan cekung ke bawah", "", r"Bandingkan $-#a#$ dan $-#b#$. Apakah kemiringannya berkurang?")],
   msg=r"Kemiringannya negatif, tetapi makin mendekati nol. Jadi grafik turun makin landai.", a="5..9", b="1..4")
graph(r"Grafik ini menunjukkan $f'$. Ketuk bagian tempat grafik $f$ cekung ke bawah.",
      dict(x=(-4, 4), y=(-4, 5), fns=["b-(x-a)**2/3"]), dict(t="region", cuts=["a"], ok=[1]),
      msg=r"Di kanan $x=#a#$ grafik $f'$ turun, jadi kemiringan grafik $f$ berkurang.", a="-1..1", b="1..3")

node("p_inflect", "Mengenali titik belok", "Identifying inflection points", "p_concave l_cont", 6.3, topic="extrema")
lesson(r"Di titik belok, grafik kontinu dan kecekungannya berubah. Periksa kedua sisi setiap calon, termasuk saat turunan kedua tidak ada.",
       r"f''\colon\ -\to+\quad\text{atau}\quad +\to-",
       trap=r"$y=x^4$ punya $y''(0)=0$, tetapi tetap cekung ke atas di kedua sisi.")
q(r"Tentukan ordinat titik belok $f(x)=#x**3-3*a*x*x+b#$.", "b-2*a**3",
  {"a": ("", r"Itu absisnya. Untuk memperoleh ordinat, masukkan absis ke $f$."),
   "-3*a*a": ("t_notation", r"Itu kemiringan di titik belok. Fungsi mana yang memberikan tinggi?")},
  labels=["$y=$"], a="1..3", b="3..9", where="b!=2*a**3",
  work=work({"f(x)": "x**3-3*a*x*x+b", "f'(x)": "3*x*x-6*a*x", "f''(x)": "6*(x-a)", "f(#a#)": "b-2*a**3", "y": "b-2*a**3"}, solve=("x", ["a"])),
  steps=[S("Turunkan", l="f'(x)=", a="3*x*x-6*a*x", skill="t_lin", ask="Berapa turunan pertama?", why="Suku konstan hilang."),
         S("Turunkan lagi", r"f''(x)=6(x-#a#)", l="f''(x)=", a="6*(x-a)", skill="t_high", ask="Turunan mana yang menguji kecekungan?", why=r"Keluarkan faktor $6$ agar tandanya mudah dibaca."),
         S("Uji perubahan tanda", r"x<#a#:\ f''<0,\quad x>#a#:\ f''>0", "p_concave", ask="Apakah kecekungannya berubah?", why=r"Polinom kontinu dan grafik berubah dari cekung ke bawah menjadi cekung ke atas di $x=#a#$."),
         S("Cari ordinat", l="f(#a#)=", a="b-2*a**3", skill="c_fn_eval", ask="Berapa tinggi titik itu?", why=r"Dua suku pertama memberi $#a**3#-#3*a**3#$, lalu tambahkan $#b#$.")])
graph(r"Ketuk titik belok grafik $f$.", dict(x=(-4, 4), y=(-5, 5), fns=["(x-a)**3-3*(x-a)+b"]),
      dict(t="x", ok=["a"], tol=.3), a="-1..1", b="-2..2",
      msg=r"Di $(#a#, #b#)$ kemiringan berhenti berkurang lalu mulai bertambah. Di sana grafik paling curam saat turun.")
mc(r"Jika $f''(x)=#b#(x-#a#)^2$ di seluruh garis real, apakah $(#a#, f(#a#))$ titik belok?",
   "Tidak, kecekungannya tetap.",
   [(r"Ya, karena $f''(#a#)=0$.", "", r"Nol memberi calon. Bandingkan tanda $f''$ di $#a-1#$ dan $#a+1#$."),
    (r"Belum bisa diputuskan tanpa $f'(#a#)$.", "p_concave", r"Untuk menguji perubahan kecekungan, cukup cek tanda $f''$ di kedua sisi.")],
   msg=r"Di kedua sisi $#a#$, kuadratnya positif sehingga grafik tetap cekung ke atas.", a="1..5", b="2..6")


node("p_first", "Uji turunan pertama", "First derivative test", "p_mono c_read_ext", 6.1, topic="extrema")
lesson(r"Ambil titik kritis di bagian dalam selang. Jika $f$ kontinu di sana, baca tanda $f'$ di kedua sisinya. Untuk ekstrem lokal, cukup bandingkan nilai di sekitar titik itu.",
       r"+\to-:\ \text{maksimum lokal}\qquad -\to+:\ \text{minimum lokal}",
       trap=r"Kalau tanda tetap positif di kedua sisi, grafik terus naik meski sesaat mendatar.")
q(r"Jika $f'(x)=#k#(x+#a#)(x-#b#)$, di mana $f$ mencapai maksimum lokal?", "m",
  {"n": ("", r"Di sana $f'$ berubah dari negatif menjadi positif. Puncak atau lembah?"),
   "-m": ("b_eq1", r"Masukkan ke kedua faktor $f'$. Adakah yang menjadi nol? Cek tandanya.")},
  k=[-3, -2, 2, 3], a="1..5", b="1..6", where="a!=b", labels=["$x=$"],
  let={"m": "-a if k>0 else b", "n": "b if k>0 else -a", "left": "'+' if k>0 else '-'", "middle": "'-' if k>0 else '+'"},
  work=work({"f'(x)": "k*(x+a)*(x-b)", "x": "m"}, solve=("x", ["-a", "b"])),
  steps=[S("Cari kedua nol", r"x=-#a#,\quad x=#b#", "p_crit", ask="Kapan salah satu faktor nol?", why="Perkalian nol jika sedikitnya satu faktor nol."),
         S("Periksa tanda", r"f':\quad #s:left#\quad 0\quad #s:middle#\quad 0\quad #s:left#", "b_ineq_poly", ask=r"Apa tanda $f'$ di kiri, di antara, dan di kanan kedua nol?", why=r"Hasil kali kedua faktor $x$ negatif di antara kedua nol dan positif di luarnya. Kalikan dengan tanda $#k#$."),
         S("Pilih puncak", l="x=", a="m", ask="Di mana grafik beralih dari naik ke turun?", why=r"Di sana $f'$ berubah dari positif menjadi negatif.")])
graph(r"Ini grafik $f'$. Ketuk absis tempat $f$ mencapai minimum lokal.",
      dict(x=(-4, 4), y=(-4, 5), fns=["(x+a)*(x-b)/2"]), dict(t="x", ok=["b"], tol=.27),
      a="1..3", b="1..3", where="a+b<=5",
      msg=r"Di $x=#b#$ grafik $f'$ memotong sumbu dari bawah ke atas. Di $x=-#a#$ justru terjadi maksimum lokal.")
flaw(r"Temukan baris pertama yang keliru dalam uji ekstrem lokal ini.",
     [r"f(x)=(x-#a#)^3", r"f'(x)=3(x-#a#)^2", r"f'(#a#)=0", r"f(#a#)\text{ adalah minimum lokal}", r"\text{Nilai minimum lokalnya }0"],
     3, r"f'>0\ \text{di kedua sisi }#a#\Rightarrow\text{tidak ada ekstrem lokal di sana}",
     msg=r"Coba bandingkan $f(#a-1#)$, $f(#a#)$, dan $f(#a+1#)$. Grafik terus naik.", a="1..8")

node("p_second", "Uji turunan kedua", "Second derivative test", "p_first p_concave t_at", 6.3, topic="extrema")
lesson(r"Di titik stasioner, kecekungan bisa membedakan lembah dan puncak. Jika turunan kedua nol, kembali ke uji turunan pertama.",
       r"f'(c)=0:\quad f''(c)>0\Rightarrow\min,\quad f''(c)<0\Rightarrow\max\ \text{(lokal)}",
       trap=r"Kecekungan saja belum cukup. Cek dulu apakah garis singgungnya mendatar.")
mc(r"Gunakan uji turunan kedua untuk $f(x)=#x**3-3*a*a*x+b#$ di $x=#c#$.", "#s:jenis#",
   [("#s:lawan#", "t_at", r"Masukkan $#c#$ beserta tandanya ke $6x$. Positif atau negatif?"),
    ("Uji tidak memberi kesimpulan", "", r"Yang nol di sini $f'$ atau $f''$?")],
   s=[-1, 1], a="1..5", b="1..6", let={"c": "s*a", "jenis": "'Maksimum lokal' if s<0 else 'Minimum lokal'", "lawan": "'Minimum lokal' if s<0 else 'Maksimum lokal'",
       "op": "'<' if s<0 else '>'", "kata": "'Grafik cekung ke bawah di sekitar titik itu, jadi titiknya puncak.' if s<0 else 'Grafik cekung ke atas di sekitar titik itu, jadi titiknya lembah.'"},
   steps=[
       S("Pastikan stasioner", r"f'(x)=#3*x*x-3*a*a#,\quad f'(#c#)=0", "t_at", ask="Apakah syarat pertama terpenuhi?", why=r"Kuadrat $#c#$ sama dengan $#a*a#$."),
       S("Hitung turunan kedua", l="f''(#c#)=", a="6*c", skill="t_high", ask="Berapa turunan kedua di titik itu?", why=r"Turunkan sekali lagi sehingga $f''(x)=6x$."),
       S("Tentukan jenisnya", r"f''(#c#)#s:op#0", ask="Bagaimana arah lengkung di titik mendatar itu?", why="#s:kata#")])
mc(r"Diketahui $f'(#a#)=f''(#a#)=0$. Apa yang pasti benar?", "Uji turunan kedua belum menentukan jenis titiknya.",
   [("Tidak ada ekstrem lokal di sana.", "", r"Coba $f(x)=(x-#a#)^4$. Adakah nilai yang lebih kecil dari $f(#a#)$?"),
    ("Ada titik belok di sana.", "p_inflect", r"Untuk $(x-#a#)^4$, cek apakah kecekungannya berubah.")],
   msg=r"Pangkat empat memberi minimum, sedangkan pangkat tiga memberi titik belok. Keduanya memenuhi data itu.", a="1..7")
flaw("Di baris mana kesimpulannya mulai keliru?",
     [r"f(x)=#x*x+a*x#", r"f'(x)=#2*x+a#", r"f''(0)=2>0", r"f(0)\text{ adalah minimum lokal}", r"\text{Nilai minimum lokalnya }0"],
     3, r"f'(0)=#a#\ne 0\Rightarrow 0\text{ bukan titik stasioner}",
     msg=r"Garis singgung di $0$ masih miring naik. Uji turunan kedua mensyaratkan $f'(0)=0$.", a="2..9")
q(r"Di mana $f(x)=#k*(2*x**3-3*(a+b)*x**2+6*a*b*x)#$ mencapai minimum lokal?", "m",
  {"n": ("", r"Titik itu memang stasioner. Apa tanda $f''$ di sana?"),
   "(a+b)/2": ("p_concave", r"Di sana $f''=0$. Yang harus nol lebih dulu $f'$ atau $f''$?")},
  k=[-1, 1], a="1..4", b="2..6", where="a<b", labels=["$x=$"], let={"m": "b if k>0 else a", "n": "a if k>0 else b"},
  work=work({"f(x)": "k*(2*x**3-3*(a+b)*x**2+6*a*b*x)", "f'(x)": "6*k*(x-a)*(x-b)", "f''(x)": "6*k*(2*x-a-b)", "x": "m"}, solve=("x", ["a", "b"])),
  steps=[S("Turunkan", l="f'(x)=", a="k*(6*x**2-6*(a+b)*x+6*a*b)", skill="t_lin", ask="Berapa turunan pertama?", why="Turunkan tiap suku."),
         S("Faktorkan", r"f'(x)=#6*k#(x-#a#)(x-#b#)", "b_fac_tri", ask="Untuk $x$ berapa saja turunannya nol?", why=r"Keluarkan $#6*k#$. Cari dua bilangan yang jumlahnya $#a+b#$ dan hasil kalinya $#a*b#$."),
         S("Turunkan lagi", l="f''(x)=", a="k*(12*x-6*(a+b))", skill="t_high", ask="Berapa turunan kedua?", why="Turunkan bentuk yang belum difaktorkan."),
         S("Uji kedua titik", r"f''(#a#)=#6*k*(a-b)#,\quad f''(#b#)=#6*k*(b-a)#", "t_at", ask=r"Apa tanda $f''$ di tiap titik stasioner?", why="Yang diperlukan hanya tandanya."),
         S("Pilih lembah", l="x=", a="m", ask="Di titik mana grafik mendatar dan cekung ke atas?", why=r"$f''$ positif di $x=#m#$.")])

node("p_open", "Ekstrem pada selang terbuka", "Extrema on open intervals", "p_first l_onesided l_atinf", 6.3, topic="extrema")
lesson(r"Di selang terbuka, ekstrem mutlak belum tentu ada. Suatu nilai bisa didekati di ujung tanpa pernah dicapai. Bandingkan nilai di titik kritis dengan limit di kedua ujung.",
       r"f(c)\text{ minimum mutlak}\iff f(c)\le f(x)\ \text{untuk setiap }x\in D_f", ex=2,
       viz=dict(x=(-1, 5), y=(-1, 5), fns=[dict(e="(x-2)**2", lo=0, hi=4)], pts=[(0, 4, "open"), (4, 4, "open"), ("a", "(a-2)**2")],
                sliders=[("a", .1, 3.9, .1, 2)]),
       trap=r"Geser $a$ mendekati ujung. Grafik mendekati tinggi $4$, tetapi tidak pernah mencapainya.")
mc(r"Untuk $f(x)=(x-#a#)^2$ pada $(0, #2*a#)$, ekstrem mutlak apa yang ada?", "Hanya minimum",
   [(r"Minimum $0$ dan maksimum $#a*a#$", "", r"Agar kuadratnya $#a*a#$, nilai $x$ mana yang diperlukan? Apakah ikut?"),
    ("Tidak ada keduanya", "p_crit", r"Selang terbuka masih memuat $#a#$. Berapa kuadrat terkecil yang mungkin?")],
   a="2..8", steps=[
       S("Cari nilai terendah", l="f(#a#)=", a="0", ask="Kapan kuadratnya nol?", why=r"$#a#$ termasuk selang dan kuadrat tak mungkin negatif."),
       S("Periksa dekat ujung", r"|x-#a#|<#a#\Rightarrow f(x)<#a*a#", ask="Seberapa jauh masukan bisa dari pusat selang?", why=r"Ketika $x$ mendekati ujung, nilai fungsi bisa sedekat yang kita mau dengan $#a*a#$ tanpa mencapainya. Jadi tak ada maksimum.")])
q(r"Tentukan nilai minimum mutlak $f(x)=x+\dfrac{#a*a#}{x}+#b#$ untuk $x>0$.", "2*a+b",
  {"a": ("", r"Itu lokasi minimum. Masukkan ke $f$ untuk memperoleh nilainya."),
   "b": ("l_onesided", r"Saat $x$ mendekati nol dari kanan, apa yang terjadi dengan $#a*a#/x$?")},
  a="2..6", b="1..6", where="a!=b", labels=[r"$f_{\min}=$"],
  work=work({"f(x)": "x+a*a/x+b", "f'(x)": "1-a*a/x**2", "f(#a#)": "2*a+b", r"f_{\min}": "2*a+b"}, solve=("x", ["a"])), pos=True,
  steps=[S("Turunkan", l="f'(x)=", a="1-a*a/x**2", skill="t_pow", ask=r"Bagaimana menurunkan suku pecahan?", why=r"Tulis $#a*a#/x$ sebagai $#a*a#x^{-1}$."),
         S("Pilih akar positif", r"x^2=#a*a#,\quad x>0\Rightarrow x=#a#", "p_crit", ask=r"Akar mana dari $f'(x)=0$ yang masuk daerah asal?", why="Akar negatif di luar selang."),
         S("Uji seluruh selang", r"f'<0\ (0<x<#a#),\quad f'>0\ (x>#a#)", "p_first", ask="Apa tanda turunan di kedua sisi?", why=r"Bandingkan $x^2$ dengan $#a*a#$. Grafik turun sampai $#a#$ lalu naik terus, jadi minimumnya berlaku untuk semua $x>0$."),
         S("Hitung minimum", l="f(#a#)=", a="2*a+b", ask="Berapa nilai terkecilnya?", why=r"Kedua suku yang memuat $x$ masing-masing bernilai $#a#$.")])
q(r"Tentukan nilai maksimum mutlak $f(x)=\dfrac{#2*a*m#x}{x^2+#a*a#}$ untuk $x>0$.", "m",
  {"a": ("", r"Itu letak maksimumnya. Berapa $f(#a#)$?"),
   "2*m/a": ("c_fn_eval", r"Di $x=#a#$, penyebutnya $#a*a#+#a*a#$. Periksa lagi hasil baginya.")},
  a="1..5", m="2..7", where="a!=m", labels=[r"$f_{\max}=$"], pos=True,
  work=work({"f(x)": "2*a*m*x/(x**2+a*a)", "f'(x)": "2*a*m*(a*a-x**2)/(x**2+a*a)**2", "f(#a#)": "m", r"f_{\max}": "m"}, solve=("x", ["a"])),
  steps=[S("Turunkan", l="f'(x)=", a="2*a*m*(a*a-x**2)/(x**2+a*a)**2", skill="t_quot", ask="Aturan mana yang cocok untuk hasil bagi ini?", why=r"Pembilangnya $#2*a*m#(x^2+#a*a#)-#2*a*m#x\cdot2x$, lalu sederhanakan."),
         S("Cari titik kritis", r"x^2=#a*a#,\quad x>0\Rightarrow x=#a#", "p_crit", ask="Kapan pembilang turunan nol?", why="Penyebutnya selalu positif. Akar negatif di luar daerah asal."),
         S("Uji seluruh selang", r"f'>0\ (0<x<#a#),\quad f'<0\ (x>#a#)", "p_first", ask="Apa tanda turunan di kedua sisi?", why=r"$f$ naik sampai $#a#$ lalu turun terus. Jadi tidak ada nilai yang lebih besar untuk $x>0$."),
         S("Hitung maksimum", l="f(#a#)=", a="m", skill="c_fn_eval", ask="Berapa nilai terbesarnya?", why=r"$\frac{#2*a*a*m#}{#2*a*a#}=#m#$. Minimum mutlak tidak ada karena $f(x)$ mendekati $0$ di kedua ujung tanpa mencapainya.")])

# 3.4
node("p_opt_vars", "Memilih variabel optimasi", "Choosing optimisation variables", "c_model d_vol", 5.7, topic="optim")
lesson(r"Beri nama dan satuan pada ukuran yang bisa berubah. Coba bayangkan dua rancangan berbeda yang tetap memenuhi permintaan.",
       r"\text{Alas persegi}:\quad x=\text{sisi alas},\quad h=\text{tinggi}",
       trap=r"Dua rusuk alas persegi selalu sama panjang. Tinggi kotak masih bisa berbeda dari keduanya.")
mc(r"Kotak beralas persegi harus memuat tepat $#v#$ liter. Pasangan ukuran rusuk mana yang cukup untuk menggambarkan bentuknya sebelum memakai syarat volume?",
   "Sisi alas dan tinggi",
   [("Panjang dan lebar alas", "", "Keduanya sama panjang. Ukuran tegak mana yang belum tercatat?"),
    ("Tinggi dan volume", "", "Volume sudah ditetapkan dan bukan ukuran rusuk.")],
   v="3..12", steps=[
       S("Baca bentuk alas", r"\text{panjang}=\text{lebar}=x\ \text{dm}", ask="Rusuk mana yang pasti sama?", why="Satu ukuran cukup untuk alas persegi. Desimeter memudahkan karena satu liter sama dengan satu desimeter kubik."),
       S("Lengkapi ukuran", r"x,\ x,\ h\quad(\text{dm})", ask="Apa yang belum diketahui dari alas?", why="Alas persegi tidak mengharuskan tinggi sama dengan sisi alas.")])
mc(r"Dari tiap sudut karton $#a#\times #b#$ cm dipotong persegi yang sama, lalu sisi karton dilipat ke atas. Besaran mana yang berubah dan langsung menjadi tinggi kotak?",
   "Sisi persegi yang dipotong",
   [("Luas satu potongan", "a_units2", "Luas diukur dalam sentimeter persegi. Satuan tinggi apa?"),
    ("Lebar karton semula", "", "Lebar awal sudah diketahui. Bagian mana yang terangkat saat dilipat?")],
   msg=r"Lipatan berjarak satu sisi potongan dari tepi. Jarak itulah tinggi setelah dilipat.", a=[20, 24, 28], b=[30, 32, 36])

node("p_opt_constraint", "Menulis kendala", "Writing the constraint", "p_opt_vars b_formula d_perim", 5.8, topic="optim")
lesson(r"Kendala menyatakan syarat yang harus dipenuhi setiap rancangan. Tulis hubungan antarukuran, lalu nyatakan satu ukuran lewat yang lain.",
       r"x^2h=V\quad\Rightarrow\quad h=\frac{V}{x^2}\quad(x>0)",
       trap=r"Menghemat bahan dengan memperkecil volume melanggar syarat jika kapasitas sudah ditetapkan.")
q(r"Bak beralas persegi dengan sisi $x$ dm harus berkapasitas tepat $#v#$ liter. Nyatakan tinggi $h$ dalam dm sebagai fungsi $x$.", "v/x**2",
  {"v/x": ("d_vol", "Kamu baru membagi dengan satu panjang. Berapa luas alasnya?"),
   "v/(4*x)": ("d_vol", r"$4x$ adalah keliling alas. Untuk volume, tinggi dikalikan dengan apa?")},
  v="4..24", labels=["$h=$"], work=work({"V": "x**2*h", "h": "v/x**2"}),
  steps=[S("Tulis volume", r"x^2h=#v#", "d_vol", ask="Apa hasil kali luas alas dengan tinggi?", why=r"Alasnya persegi dan $#v#$ liter sama dengan $#v#$ dm$^3$."),
         S("Pisahkan tinggi", l="h=", a="v/x**2", skill="b_formula", ask=r"Bagaimana menyisakan $h$ di kiri?", why=r"Bagi kedua ruas dengan luas alas $x^2$.")])
mc(r"Pagar sepanjang $#n#$ m dipakai seluruhnya untuk tiga sisi kebun persegi panjang di tepi tembok. Lebar tegak lurus tembok $x$ m dan panjang sejajar tembok $y$ m. Apa kendalanya?",
   r"$2x+y=#n#$", [(r"$2x+2y=#n#$", "d_perim", "Sisi yang menempel pada tembok tidak perlu pagar."),
                   (r"$xy=#n#$", "d_area", r"$xy$ bersatuan m$^2$. Berapa satuan panjang pagar?"),
                   (r"$x+2y=#n#$", "", "Coba telusuri pagar dari tembok sampai kembali ke tembok. Sisi mana yang dilalui dua kali?")],
   msg=r"Pagar terdiri dari dua sisi tegak lurus tembok dan satu sisi sejajar tembok.", n="12..32")
flaw(r"Bak beralas persegi harus menampung tepat $#2*v#$ dm$^3$. Temukan baris pertama yang melanggar syarat.",
     [r"V=x^2h=#2*v#", r"A=x^2+4xh\quad\text{(tanpa tutup)}", r"V=#v#\quad\text{agar bahan lebih hemat}", r"h=\frac{#v#}{x^2}"],
     2, r"V=#2*v#\Rightarrow h=\frac{#2*v#}{x^2}", msg=r"Yang boleh diubah adalah ukuran alas dan tinggi. Kapasitasnya tetap $#2*v#$ dm$^3$.", v="3..10")

node("p_opt_objective", "Memilih fungsi tujuan", "Identifying the objective", "p_opt_constraint c_model_c", 5.9, topic="optim")
lesson(r"Cari besaran yang ingin dibuat sekecil atau sebesar mungkin. Periksa satuannya dan hitung bagian yang benar-benar dipakai.",
       r"A_{\text{tanpa tutup}}=x^2+4xh",
       trap=r"Jika bahan alas lebih mahal, luas terkecil belum tentu memberi biaya terendah.")
mc(r"Kotak tanpa tutup beralas persegi sisi $x$ dan tinggi $h$ harus bervolume $#v#$ dm$^3$. Ukuran dalam dm. Untuk menghemat luas bahan, apa yang diminimumkan?",
   r"$x^2+4xh$", [(r"$x^2h$", "p_opt_constraint", r"Itu volume yang sudah ditetapkan. Satuan luas bahan apa?"),
                   (r"$2x^2+4xh$", "d_surf", "Empat dindingnya sudah terhitung. Berapa persegi yang dipakai untuk alas dan tutup?")],
   v="4..18", steps=[
       S("Hitung dinding", l=r"A_{\text{dinding}}=", a="4*x*h", skill="d_surf", ask="Berapa luas keempat sisi tegak?", why=r"Tiap sisi tegak berupa persegi panjang $x$ kali $h$."),
       S("Tambahkan alas", r"A=x^2+4xh", ask="Bagian mana lagi yang perlu bahan?", why="Hanya ada satu persegi untuk alas karena kotak terbuka di atas.")])
mc(r"Bak tanpa tutup beralas persegi sisi $x$ m dan tinggi $h$ m. Harga per m$^2$ untuk alas $#a#$ kali harga untuk dinding. Dalam satuan harga satu m$^2$ dinding, berapa biaya bahan?",
   r"$#a#x^2+4xh$", [(r"$x^2+#4*a#xh$", "", "Harga yang lebih tinggi berlaku untuk alas. Suku mana yang menyatakan luas alas?"),
                      (r"$#a#(x^2+4xh)$", "", "Dinding tetap memakai harga biasa. Bagian mana saja yang harus dikalikan?")],
   a="2..7", steps=[
       S("Hitung biaya alas", l=r"B_{\text{alas}}=", a="a*x*x", ask="Berapa biaya untuk bagian persegi?", why=r"Setiap meter persegi alas harganya $#a#$ satuan."),
       S("Tambahkan biaya dinding", r"B=#a#x^2+4xh", ask="Berapa tambahan untuk keempat sisi tegak?", why=r"Setiap sisi luasnya $xh$ dan harganya satu satuan per meter persegi.")])
match(r"Lahan persegi panjang $x$ m kali $y$ m akan dipagari di keempat sisi. Semua $#n#$ m pagar dipakai agar luasnya sebesar mungkin. Pasangkan peran dan rumusnya.",
      [("Kendala", r"$2x+2y=#n#$"), ("Fungsi tujuan", r"$A=xy$"), ("Syarat ukuran", r"$x>0,\ y>0$")],
      msg="Panjang pagar tetap, luas yang dimaksimumkan, dan kedua ukuran harus positif.", n=[16, 24, 32, 40])


node("p_opt_model", "Menyusun model satu variabel", "Building a one-variable model",
     "p_opt_objective b_exp_negx", 6.0, topic="optim")
lesson(r"Gunakan kendala untuk mengganti satu variabel dalam fungsi tujuan. Setelah diganti, tiap pilihan $x$ menentukan satu nilai yang bisa dibandingkan.",
       r"A(x,h)=x^2+4xh,\quad h=\frac{V}{x^2}\Rightarrow A(x)=x^2+\frac{4V}{x}",
       trap=r"Setelah substitusi, cek apakah masih ada ukuran lain yang belum diketahui.")
q(r"Kebun persegi panjang menempel pada tembok. Pagar $#n#$ m menutup tepat tiga sisi, dua sisi masing-masing $x$ m dan satu sisi $y$ m. Nyatakan luas dalam m$^2$ sebagai fungsi $x$ saja.",
  "x*(n-2*x)", {"x*(n-x)": ("p_opt_constraint", r"Setelah menyisihkan $x$ meter untuk satu sisi, masih ada satu sisi lagi sepanjang $x$."),
                "n-2*x": ("p_opt_objective", "Itu panjang sisi ketiga. Berapa luas kebunnya?")},
  n="12..32", labels=["$A(x)=$"], work=work({"y": "n-2*x", "A(x)": "x*(n-2*x)"}),
  steps=[S("Pakai kendala", l="y=", a="n-2*x", skill="p_opt_constraint", ask="Berapa sisa pagar untuk sisi ketiga?", why=r"Dari $#n#$ meter, dua sisi memakai $2x$ meter."),
         S("Ganti panjang", l="A(x)=", a="x*(n-2*x)", ask=r"Bagaimana menulis $xy$ tanpa $y$?", why=r"Kalikan panjang yang tersisa dengan lebar $x$.")])
order(r"Susun langkah dari kendala volume sampai rumus luas bahan satu variabel untuk kotak tanpa tutup. Sisi alas persegi $x$ dm, tinggi $h$ dm, volume $#v#$ liter.",
      [r"$x^2h=#v#$", r"$h=\dfrac{#v#}{x^2}$", r"$A=x^2+4x\left(\dfrac{#v#}{x^2}\right)$", r"$A=x^2+\dfrac{#4*v#}{x}$"],
      extra=[r"$A=2x^2+\dfrac{#4*v#}{x}$"], v="3..16",
      steps=[S("Pisahkan tinggi", r"x^2h=#v#\Rightarrow h=\frac{#v#}{x^2}", "p_opt_constraint", ask="Bagaimana menghilangkan tinggi dari rumus luas?", why="Volume dibagi luas alas menghasilkan tinggi."),
             S("Ganti tinggi", r"A=x^2+4x\left(\frac{#v#}{x^2}\right)", "p_opt_objective", ask="Di bagian mana tinggi dipakai?", why=r"Hanya keempat dinding yang luasnya memuat $h$."),
             S("Sederhanakan", r"A=x^2+\frac{#4*v#}{x}", "b_rat_simp", ask=r"Berapa sisa faktor $x$ di penyebut?", why=r"Satu faktor $x$ pada pembilang dan penyebut bisa dicoret karena $x>0$.")])
mc(r"Titik $(x,y)$ pada garis $y=#a#x-#b#$ dicari agar jaraknya ke titik asal minimum. Mana rumus kuadrat jaraknya dalam $x$ saja?",
   r"$x^2+(#a#x-#b#)^2$", [(r"$x^2+#a#x-#b#$", "c_dist", r"Setelah mengganti $y$, apakah seluruh penggantinya sudah dikuadratkan?"),
                           (r"$(#a#x-#b#)^2$", "c_dist", "Itu baru kuadrat jarak vertikal. Berapa sumbangan arah mendatar?")],
   a="2..5", b="2..7", msg=r"Dari $D^2=x^2+y^2$, ganti $y$ dengan persamaan garis. Karena $D\ge0$, meminimumkan $D^2$ juga meminimumkan $D$.")

node("p_opt_domain", "Menentukan batas ukuran", "Finding the feasible domain", "p_opt_model b_ineq_comp", 6.1, topic="optim")
lesson(r"Terjemahkan semua syarat ukuran ke pertaksamaan untuk variabel yang sama. Ambil irisannya.",
       r"x>0,\ L-2x>0\quad\Rightarrow\quad 0<x<\frac L2",
       trap=r"Jika kotak harus punya ruang di dalamnya, ukuran nol tidak boleh ikut meski rumus volumenya masih bisa dihitung.")
mc(r"Setiap sudut karton $#2*a#\times #2*b#$ cm dipotong persegi sisi $x$ cm. Setelah dilipat, kotak harus bervolume positif. Apa selang semua ukuran potongan yang mungkin?",
   r"$(0, #a#)$", [(r"$[0, #a#]$", "", "Periksa tinggi saat $x=0$ dan lebar alas di ujung kanan."),
                   (r"$(0, #b#)$", "", r"Bagaimana dengan sisi karton yang lebih pendek saat $x=#a#$?"),
                   (r"$(0, #2*a#)$", "p_opt_constraint", "Sepanjang sisi pendek ada potongan di kedua ujung. Berapa total yang hilang?")],
   a="4..7", b="9..13", where="b!=2*a", steps=[
       S("Tulis ukuran alas", r"#2*a#-2x,\quad #2*b#-2x", "p_opt_model", ask="Berapa sisa panjang tiap sisi?", why=r"Dua potongan mengurangi tiap ukuran sebesar $2x$."),
       S("Batasi tiap ukuran", r"x>0,\quad x<#a#,\quad x<#b#", "b_ineq_comp", ask="Kapan tinggi dan kedua sisi alas positif?", why="Tinggi sama dengan sisi potongan. Kedua ukuran alas juga harus positif."),
       S("Ambil irisan", r"0<x<#a#", ask="Batas atas mana yang lebih ketat?", why="Sisi pendek habis lebih dulu.")])
mc(r"Bak berkapasitas $#k*a*a#$ dm$^3$ punya alas persegi sisi $x$ dm. Tingginya paling banyak $#k#$ dm. Nilai $x$ mana saja yang mungkin?",
   r"$x\ge #a#$", [(r"$0<x\le #a#$", "", "Jika alas diperkecil dengan volume tetap, tinggi bertambah atau berkurang?"),
                   (r"$x>#a#$", "b_ineq_not", r"Jika tingginya tepat $#k#$ dm, apakah batas tinggi dilanggar?")],
   a="2..5", k="2..4", steps=[
       S("Gunakan batas tinggi", r"\frac{#k*a*a#}{x^2}\le #k#", "p_opt_constraint", ask=r"Bagaimana menulis tinggi dalam $x$?", why="Tinggi sama dengan volume dibagi luas alas."),
       S("Kalikan dan bagi", r"x^2\ge #a*a#", "b_ineq_flip", ask="Apakah arah pertaksamaan berubah?", why=r"Kalikan dengan $x^2>0$, lalu bagi dengan $#k#>0$."),
       S("Batasi sisi alas", r"x\ge #a#", ask="Akar mana yang sesuai?", why="Ukuran panjang positif dan batas tinggi boleh dicapai.")])

node("p_opt_check", "Membuktikan minimum atau maksimum mutlak", "Justifying a global optimum",
     "p_opt_domain p_open p_absmax p_second", 6.4, topic="optim")
lesson(r"Minimum mutlak harus mengalahkan semua ukuran yang diizinkan, bukan hanya yang di dekatnya. Jika fungsi turun terus sampai $c$ lalu naik terus, $F(c)$ pasti yang terkecil.",
       r"F'<0\ \text{di }(a,c),\quad F'>0\ \text{di }(c,b)\Rightarrow F(c)=\min_{(a,b)}F\quad(F\text{ kontinu})",
       trap=r"Jika $F'(c)=0$ dan $F''(c)>0$, uji ini hanya menjamin minimum lokal.")
mc(r"Luas bahan $A$ terdiferensialkan untuk $x>0$. Diketahui $A'(#a#)=0$. Informasi tambahan mana yang menjamin minimum mutlak di $#a#$?",
   r"$A'<0$ untuk $0<x<#a#$ dan $A'>0$ untuk $x>#a#$",
   [(r"$A''(#a#)>0$", "p_second", "Itu menjamin minimum lokal. Bagaimana dengan rancangan yang ukurannya jauh berbeda?"),
    (r"$A'>0$ untuk $0<x<#a#$ dan $A'<0$ untuk $x>#a#$", "p_first", "Kalau awalnya naik lalu turun, di mana nilai yang lebih kecil?")],
   a="2..8", steps=[
       S("Bandingkan sisi kiri", r"A'<0\Rightarrow A(x)>A(#a#)\quad(0<x<#a#)", "p_mono", ask="Bagaimana agar semua ukuran lebih kecil memberi luas lebih besar?", why="Jika luas terus turun sampai $#a#$, semua rancangan di sebelah kiri memakai lebih banyak bahan."),
       S("Bandingkan sisi kanan", r"A'>0\Rightarrow A(x)>A(#a#)\quad(x>#a#)", "p_mono", ask="Setelah melewati titik itu, arah mana yang cukup?", why="Jika luas terus naik, semua ukuran lebih besar juga memberi luas lebih besar.")])
mc(r"Biaya kontinu $B$ pada $[1, #b#]$ hanya punya satu titik kritis di bagian dalam, yaitu $#a#$. Diketahui $B(1)=#k#$, $B(#a#)=#k+5#$, dan $B(#b#)=#k+2#$. Ukuran mana yang paling murah?",
   r"$x=1$", [(r"$x=#a#$", "p_absmax", "Titik kritis di bagian dalam juga bisa menjadi tempat biaya terbesar."),
               (r"$x=#b#$", "", "Bandingkan biaya di kedua ujung. Mana yang lebih kecil?")],
   a="2..4", b="5..8", k="10..16", msg=r"Dari tiga calon, biaya terkecil adalah $#k#$ di ujung kiri. Kekontinuan pada selang tertutup menjamin minimum tercapai.")

node("p_opt", "Menyelesaikan masalah optimasi", "Solving optimisation problems",
     "p_opt_check a_cbrt b_rat_eq", 6.5, topic="optim")
lesson(r"Tulis fungsi tujuan satu variabel beserta batasnya. Cari titik kritis, buktikan mana yang optimal, lalu kembalikan hasilnya ke ukuran yang diminta.",
       r"x_*\longmapsto \bigl(x_*,h(x_*)\bigr)\longmapsto A(x_*)",
       trap=r"Jika yang diminta tinggi kotak, nilai luas minimum belum menjawab pertanyaan.")
q(r"Kebun persegi panjang berbatasan dengan tembok. Seluruh $#4*a#$ m pagar dipakai untuk tiga sisi lainnya. Berapa lebar tegak lurus tembok agar luas maksimum, dalam meter?",
  "a", {"2*a": ("p_opt_model", "Itu panjang sisi sejajar tembok pada rancangan terbaik. Ada berapa sisi yang tegak lurus tembok?"),
        "2*a*a": ("", "Itu luas maksimum dalam meter persegi. Ukuran panjang mana yang ditanyakan?")},
  labels=["$x=$"], a="3..16", work=work({"y": "4*a-2*x", "A(x)": "x*(4*a-2*x)", "A'(x)": "4*a-4*x"}, solve=("x", ["a"])),
  steps=[S("Tentukan sisi ketiga", l="y=", a="4*a-2*x", skill="p_opt_constraint", ask=r"Jika lebar $x$, berapa sisa pagar?", why="Ada dua sisi selebar kebun."),
         S("Tulis luas", l="A(x)=", a="x*(4*a-2*x)", skill="p_opt_model", ask="Apa yang perlu dimaksimumkan?", why=r"Luas sama dengan lebar kali panjang. Keduanya positif jika $0<x<#2*a#$."),
         S("Turunkan luas", l="A'(x)=", a="4*a-4*x", skill="t_lin", ask="Berapa laju perubahan luas terhadap lebar?", why=r"Jabarkan dahulu menjadi $#4*a#x-2x^2$."),
         S("Uji maksimum", l="x=", a="a", skill="p_opt_check", ask="Di mana tanda turunan beralih dari positif ke negatif?", why=r"Turunan nol di $#a#$, positif di seluruh sisi kiri dan negatif di seluruh sisi kanan. Jadi $#a#$ m memberi luas terbesar di antara semua lebar yang mungkin.")])
q(r"Kotak tanpa tutup dengan alas persegi harus bervolume $#v#$ dm$^3$. Berapa tingginya dalam dm jika luas bahan sekecil mungkin?",
  "a/2", {"a": ("p_opt_constraint", r"Itu sisi alas $x$. Bagaimana mencari $h$ dari $x^2h=#v#$?"),
          "a**2": ("d_vol", r"Itu luas alas. Berapa hasil bagi volume dengan luas alas?")},
  labels=["$h=$"], a="3..14", let={"v": "a**3/2"},
  pos=True,
  work=work({"h(x)": "v/x**2", "A(x)": "x**2+4*v/x", "A'(x)": "2*x-4*v/x**2", "x": "a", "h": "a/2"}, solve=("x", ["a"])),
  steps=[S("Gunakan volume", l="h(x)=", a="v/x**2", skill="p_opt_constraint", ask=r"Jika sisi alas $x>0$, berapa tingginya?", why=r"Bagi volume dengan $x^2$."),
         S("Hitung luas bahan", l="A(x)=", a="x**2+4*v/x", skill="p_opt_model", ask="Berapa luas alas dan keempat dinding?", why=r"Ganti $h$ dalam $x^2+4xh$ dengan tinggi dari kendala."),
         S("Turunkan luas", l="A'(x)=", a="2*x-4*v/x**2", skill="t_pow", ask=r"Apa turunan suku yang memuat $1/x$?", why=r"Turunan $x^{-1}$ adalah $-x^{-2}$."),
         S("Nolkan turunan", l="x^3=", a="a**3", skill="b_rat_eq", ask=r"Apa hasilnya jika $A'=0$ dikalikan $x^2$?", why=r"Diperoleh $2x^3=#4*v#$. Bagi dengan dua."),
         S("Uji minimum", l="x=", a="a", skill="p_opt_check", ask="Di akar mana luas beralih dari turun ke naik?", why=r"Tanda $A'$ sama dengan tanda $x^3-#a**3#$ untuk $x>0$. Luas turun sampai $x=#a#$ lalu naik terus, jadi ini minimum mutlak untuk $x>0$."),
         S("Kembali ke tinggi", l="h=", a="a/2", skill="p_opt_constraint", ask="Berapa tinggi untuk sisi alas ini?", why=r"Volume $#v#$ dm$^3$ dibagi luas alas $#a*a#$ dm$^2$ menghasilkan tinggi dalam dm.")])
flaw(r"Sebuah bengkel ingin meminimumkan biaya $B(x)$ pada $[0,#a#]$. Temukan baris pertama yang keliru.",
     [r"B(x)=(x-#a+2#)^2+#b#", r"B'(x)=2(x-#a+2#)", r"B'(x)=0\iff x=#a+2#", r"B_{\min}=B(#a+2#)", r"B_{\min}=#b#"],
     3, r"B_{\min}=B(#a#)=#b+4#", tag="p_opt_domain", a="3..9", b="2..8",
     msg=r"Ukuran $#a+2#$ di luar batas. Biaya terus turun sampai ukuran terbesar yang diizinkan, yaitu $#a#$.")
q(r"Dari tiap sudut karton persegi bersisi $#6*a#$ cm dipotong persegi bersisi $x$ cm, lalu keempat sisinya dilipat menjadi kotak tanpa tutup. Berapa $x$ agar volume kotak sebesar mungkin?", "a",
  {"3*a": ("p_opt_domain", r"Turunannya memang nol di sana. Berapa sisi alas kotak jika $x=#3*a#$?"),
   "4*a": ("", r"Itu sisi alas kotak terbaik. Yang ditanyakan sisi potongan."),
   "3*a/2": ("p_opt_model", r"Turunkan $x(#6*a#-2x)^2$, dengan kuadrat. Alasnya persegi, bukan ruas garis.")},
  labels=["$x=$"], a="1..15", where="a!=1",
  work=work({"V(x)": "x*(6*a-2*x)**2", "V'(x)": "12*(x-a)*(x-3*a)", "x": "a"}, solve=("x", ["a", "3*a"])),
  steps=[S("Tulis volume", l="V(x)=", a="x*(6*a-2*x)**2", skill="p_opt_model", ask="Berapa tinggi dan sisi alasnya?", why=r"Tingginya $x$. Tiap sisi alas berkurang $2x$."),
         S("Batasi ukuran", r"0<x<#3*a#", "p_opt_domain", ask=r"Nilai $x$ mana yang memberi kotak sungguhan?", why=r"Tinggi $x$ dan sisi alas $#6*a#-2x$ harus positif."),
         S("Turunkan", l="V'(x)=", a="12*x**2-48*a*x+36*a*a", skill="t_lin", ask="Berapa turunan volumenya?", why=r"Jabarkan dulu menjadi $4x^3-#24*a#x^2+#36*a*a#x$."),
         S("Faktorkan", r"V'(x)=12(x-#a#)(x-#3*a#)", "b_fac_tri", ask="Kapan turunannya nol?", why=r"Keluarkan $12$, lalu cari dua bilangan yang jumlahnya $#4*a#$ dan hasil kalinya $#3*a*a#$."),
         S("Uji maksimum", l="x=", a="a", skill="p_opt_check", ask="Akar mana yang masuk batas, dan apa tanda turunan di kedua sisinya?", why=r"$V'>0$ untuk $0<x<#a#$ dan $V'<0$ untuk $#a#<x<#3*a#$. Jadi $V$ terbesar di $x=#a#$.")])


q(r"Pagar sepanjang $#4*a#$ m dipakai seluruhnya untuk tiga sisi kebun persegi panjang di tepi tembok. Dua sisi tegak lurus tembok masing-masing panjangnya $x$ m. Karena ada jalan, $x$ paling besar $#b#$ m. Berapa luas maksimum kebun dalam m$^2$?",
  "b*(4*a-2*b)",
  {"2*a*a": ("p_opt_domain", r"Luas itu dicapai saat $x=#a#$. Apakah kebun selebar itu muat sebelum jalan?"),
   "b": ("p_opt_objective", r"Itu lebar kebun. Kalikan dengan panjang sisi sejajar tembok untuk memperoleh luas."),
   "b*(4*a-b)": ("p_opt_constraint", r"Ada dua sisi selebar $x$ yang menghabiskan pagar. Berapa sisa pagar untuk sisi ketiga?")},
  a="4..9", b="2..7", where="b<a", labels=[r"$A_{\max}=$"],
  work=work(vals={"y": "4*a-2*x", "A(x)": "x*(4*a-2*x)", "A'(x)": "4*a-4*x", "A(#b#)": "b*(4*a-2*b)"}),
  steps=[S("Tentukan batas", r"0<x\le #b#", "p_opt_domain", ask="Apakah lebar terbesar yang diizinkan boleh dipakai?", why=r"Jalan membatasi lebar, dan pada batas itu sisa pagar masih positif."),
         S("Susun luas", l="A(x)=", a="x*(4*a-2*x)", skill="p_opt_model", ask="Berapa panjang pagar yang tersisa setelah kedua sisi dipasang?", why=r"Sisi sejajar tembok panjangnya $#4*a#-2x$ meter."),
         S("Periksa arah", l="A'(x)=", a="4*a-4*x", skill="p_mono", ask="Apakah turunan bisa nol sebelum mencapai jalan?", why=r"Turunan baru nol di $x=#a#$, di luar selang yang diizinkan. Pada seluruh selang itu turunan positif."),
         S("Hitung luas maksimum", l="A(#b#)=", a="b*(4*a-2*b)", skill="p_opt_check", ask="Di ujung mana luas terbesar tercapai?", why=r"Luas terus naik sampai batas kanan. Ukuran kebun terbaik adalah $#b#$ m kali $#4*a-2*b#$ m.")])

# 3.5
node("p_sketch", "Sketsa grafik dengan turunan", "Curve sketching with derivatives",
     "p_inflect p_first l_asym c_intercept", 6.5, topic="sketch")
lesson(r"Tandai daerah asal, titik potong, dan asimtot. Gunakan tanda $f'$ untuk arah grafik dan tanda $f''$ untuk kecekungannya. Letakkan titik ekstrem dan titik belok pada ketinggian yang diberikan oleh $f$.",
       r"(x,f(x)),\qquad f'\ \text{menentukan arah},\quad f''\ \text{menentukan kecekungan}",
       viz=dict(x=(-5,5), y=(-6,6), fns=["x+4/x", dict(e="x", dash=1)], vlines=[0], pts=[(-2,-4),(2,4)]),
       trap=r"Jangan sambungkan cabang grafik melintasi asimtot tegak.")
def _flip(row):
    return lambda p: row if p["k"] > 0 else row.translate(str.maketrans("+-", "-+"))


signs(r"Lengkapi tabel untuk membuat sketsa $f(x)=#expand(k*((x-a)**3-3*(x-a))+b)#$.",
      ["a-1", "a", "a+1"], [("$f'(x)$", _flip("+--+"), _flip("0-0")), ("$f''(x)$", _flip("--++"), _flip("-0+"))],
      k=[-1, 1], a=[-3, -2, 2, 3], b=[-2, -1, 1, 2],
      let={"s": "'+' if k>0 else '-'", "t": "'-' if k>0 else '+'"},
      steps=[S("Cari titik stasioner", r"f'(x)=#3*k#(#x-(a-1)#)(#x-(a+1)#)", "p_crit", a="3*k*(x-a+1)*(x-a-1)", l="f'(x)=",
               ask="Di mana grafik mendatar?", why=r"Setelah diturunkan dan difaktorkan, akarnya $#a-1#$ dan $#a+1#$."),
             S("Cari perubahan kecekungan", r"f''(x)=#6*k#(#x-a#)", "p_concave", a="6*k*(x-a)", l="f''(x)=",
               ask="Di mana turunan kedua berganti tanda?", why=r"Hanya ada satu faktor linear, yang nol di $x=#a#$."),
             S("Baca arah", r"f':\quad #s:s#\ 0\ #s:t#\ #s:t#\ #s:t#\ 0\ #s:s#", "p_first", ask="Di mana letak puncak dan lembah?", why=r"Tanda $f'$ tidak berganti di $x=#a#$. Maksimum lokal di $(#a-k#, #b+2#)$ dan minimum lokal di $(#a+k#, #b-2#)$."),
             S("Baca lengkungan", r"f'':\quad #s:t#\ #s:t#\ #s:t#\ 0\ #s:s#\ #s:s#\ #s:s#", "p_inflect", ask="Bagaimana kedua bagian kurva bertemu?", why=r"Tanda $-$ berarti cekung ke bawah, $+$ berarti cekung ke atas. Titik beloknya $(#a#, #b#)$.")])

def _mini(fn):
    return lambda p: plot([lambda x: fn(x - int(p["a"]))], xr=(-4, 4), yr=(-4, 4), w=144)


match(r"Pasangkan setiap grafik $f$ di kiri dengan grafik $f'$ di kanan.",
      [(_mini(lambda u: u*u/2 - 2), _mini(lambda u: u)),
       (_mini(lambda u: 2 - u*u/2), _mini(lambda u: -u)),
       (_mini(lambda u: u**3/6), _mini(lambda u: u*u/2))],
      a=[-1, 0, 1], msg=r"Di $x=#a#$ ketiganya mendatar. Di lembah tanda $f'$ berubah dari negatif ke positif, di puncak sebaliknya. Pada kurva yang terus naik, $f'$ tetap positif di kedua sisi.")
mc(r"Sketsa $f(x)=x+\dfrac{#a*a#}{x}$ punya asimtot tegak $x=0$. Bagaimana bentuk cabang untuk $x>0$?",
   r"Turun lalu naik dengan lembah di $(#a#, #2*a#)$",
   [(r"Naik lalu turun dengan puncak di $(#a#, #2*a#)$", "p_first", r"Cek tanda $1-#a*a#/x^2$ saat $x$ positif dan mendekati nol."),
    (r"Turun lalu naik dengan lembah di $(#a#, 0)$", "c_fn_eval", r"Yang nol di $#a#$ adalah $f'$ atau $f$?"),
    ("Terus naik dari titik asal", "l_asym", r"Adakah titik pada grafik saat $x=0$?")],
   a="2..7", steps=[
       S("Periksa kedua ujung", r"\lim_{x\to0^+}f(x)=+\infty,\quad\lim_{x\to\infty}(f(x)-x)=0", "l_asym", ask="Dari mana cabang ini datang dan garis apa yang didekatinya?", why=r"Suku pecahan membesar tanpa batas di dekat nol dari kanan, lalu mendekati nol saat $x$ membesar."),
       S("Baca arah", r"f'(x)=1-\frac{#a*a#}{x^2}:\quad -\ 0\ +", "p_mono", ask="Di mana arah grafik berubah?", why=r"Untuk $x>0$, turunan berganti tanda di $#a#$."),
       S("Letakkan lembah", r"(#a#,f(#a#))=(#a#,#2*a#)", "p_first", ask="Berapa tinggi saat kemiringan nol?", why=r"Grafik turun lalu naik. Kedua suku $f$ memberi nilai $#a#$ di sana.")])
graph(r"Ini grafik $f'$. Ketuk semua absis titik belok grafik $f$.", dict(x=(-4, 4), y=(-5, 5), fns=["(x-a)**3-3*(x-a)+b"]),
      dict(t="x", ok=["a-1", "a+1"], tol=.28), a="-1..1", b="-2..2",
      msg=r"Kecekungan $f$ berganti ketika $f'$ beralih dari naik ke turun atau sebaliknya. Cari puncak dan lembah $f'$ di $#a-1#$ dan $#a+1#$.")
signs(r"Lengkapi tabel untuk membuat sketsa $f(x)=#k*x##s:s#\dfrac{#a*a#}{#x-b#}$.",
      ["b-a", "b", "b+a"], [("$f'(x)$", _flip("+--+"), "0u0"), ("$f''(x)$", _flip("--++"), _flip("-u+"))],
      k=[-1, 1], a="1..4", b=[-3, -2, -1, 1, 2, 3], let={"s": "'+' if k>0 else '-'", "t": "'-' if k>0 else '+'"},
      steps=[S("Catat daerah asal", r"x\ne #b#", "l_asym", ask=r"Di mana $f$ tidak terdefinisi?", why=r"Penyebut nol di $x=#b#$. Di sana ada asimtot tegak, jadi $f$, $f'$, dan $f''$ tidak ada."),
             S("Cari titik stasioner", l="f'(x)=", a="k-k*a*a/(x-b)**2", skill="t_pow", ask="Kapan turunannya nol?", why=r"Turunan $(#x-b#)^{-1}$ adalah $-(#x-b#)^{-2}$. Turunan $f'$ nol saat $(#x-b#)^2=#a*a#$, yaitu di $#b-a#$ dan $#b+a#$."),
             S("Baca arah", r"f':\quad #s:s#\ 0\ #s:t#\ \text{t.a.}\ #s:t#\ 0\ #s:s#", "p_first", ask=r"Apa tanda $f'$ di dekat dan jauh dari asimtot?", why=r"Di dekat $x=#b#$ suku pecahan lebih besar dari $1$. Jauh dari sana lebih kecil dari $1$. Singkatan t.a. berarti tidak ada."),
             S("Turunkan lagi", l="f''(x)=", a="2*k*a*a/(x-b)**3", skill="t_high", ask="Bagaimana tanda turunan kedua di kedua sisi asimtot?", why=r"Pangkat tiga mengikuti tanda $#x-b#$, jadi kecekungan berganti saat melewati $x=#b#$. Tidak ada titik belok karena $f(#b#)$ tidak ada."),
             S("Baca kecekungan", r"f'':\quad #s:t#\ #s:t#\ #s:t#\ \text{t.a.}\ #s:s#\ #s:s#\ #s:s#", "p_concave",
               ask=r"Apa pengaruh tanda pembilang terhadap kecekungan tiap cabang?",
               why=r"Di kanan asimtot penyebut positif, jadi tanda $f''$ sama dengan tanda $#2*k*a*a#$. Di kiri asimtot tandanya berlawanan.")])

# 3.6
node("p_rolle", "Teorema Rolle", "Rolle’s theorem", "l_cont t_diffable p_crit", 6.1, topic="mvt")
lesson(r"Misalkan $f$ kontinu pada $[a,b]$ dan terdiferensialkan pada $(a,b)$. Jika kedua ujung sama tinggi, di antaranya pasti ada garis singgung mendatar.",
       r"f(a)=f(b)\Rightarrow \exists c\in(a,b):\ f'(c)=0",
       viz=dict(x=(-3, 3), y=(-2, 5), fns=[dict(e="x*x-1", lo=-2, hi=2)], pts=[(-2, 3), (2, 3)],
                sliders=[("c", -1.9, 1.9, .1, 1)], tangent=dict(fn=0, at="c")),
       trap=r"Geser $c$ sampai garisnya mendatar. Teorema tidak menyatakan bahwa $c$ selalu di tengah atau hanya ada satu.")
q(r"Tentukan $c$ yang memenuhi kesimpulan teorema Rolle untuk $f(x)=#expand(x*x*(x-3*a))#$ pada $[0,#3*a#]$.", "2*a",
  {"0": ("", r"Turunan memang nol di $0$. Apakah $0$ berada di selang terbuka?"),
   "3*a/2": ("", r"Itu titik tengah. Coba masukkan ke $f'$ dan periksa apakah hasilnya nol.")},
  labels=["$c=$"], a="1..12", work=work({"f(x)": "x*x*(x-3*a)", "f'(x)": "3*x*(x-2*a)", "c": "2*a"}, solve=("x", ["0", "2*a"])),
  steps=[S("Periksa syarat", r"f(0)=f(#3*a#)=0", ask="Mengapa Rolle berlaku?", why=r"Polinom kontinu dan terdiferensialkan. Bentuk $x^2(x-#3*a#)$ memperlihatkan kedua nilai ujung."),
         S("Turunkan dan faktorkan", l="f'(x)=", a="3*x*(x-2*a)", skill="t_lin", ask="Kapan kemiringannya nol?", why=r"Turunkan tiap suku lalu keluarkan faktor $3x$."),
         S("Cari akar", r"x=0\ \text{atau}\ x=#2*a#", "b_q_fac", ask="Faktor mana saja yang bisa nol?", why="Masing-masing faktor memberi satu akar."),
         S("Saring akar", l="c=", a="2*a", ask="Akar mana yang terletak di bagian dalam?", why=r"Ujung kiri $0$ tidak ikut dalam $(0,#3*a#)$.")])
mc(r"Mengapa teorema Rolle tidak bisa dipakai untuk $f(x)=|x-#a#|$ pada $[0,#2*a#]$?",
   r"$f$ tidak terdiferensialkan di $#a#$.",
   [(r"$f$ tidak kontinu di $#a#$.", "l_cont", r"Nilai fungsi dan kedua limit satu sisinya sama-sama nol di sana."),
    (r"$f(0)\ne f(#2*a#)$.", "c_fn_eval", r"Kedua ujung sama jauh dari $#a#$. Hitung nilai mutlaknya.")],
   msg=r"Di sudut $x=#a#$ kemiringan dari kiri $-1$ dan dari kanan $1$, jadi tidak ada turunan di titik dalam itu.", a="1..9")
mc(r"Suatu polinom memiliki akar berbeda $-#a#$, $0$, dan $#b#$. Paling sedikit berapa akar berbeda yang dijamin untuk turunannya?", "Dua",
   [("Satu", "", "Coba pakai dua selang bertetangga dengan ujung bersama di nol."),
    ("Tiga", "p_crit", "Polinom kubik bisa punya tiga akar. Berapa derajat turunannya?")],
   a="1..6", b="1..5", steps=[
       S("Pilih dua selang", r"[-#a#,0],\quad[0,#b#]", ask="Ujung mana saja yang sama tinggi?", why="Nilai polinom di setiap akar adalah nol."),
       S("Terapkan Rolle", r"-#a#<c_1<0<c_2<#b#,\quad f'(c_1)=f'(c_2)=0", ask="Bisakah kedua titik yang dijamin berimpit?", why="Kedua bagian dalam selang tidak beririsan. Polinom kubik dengan ketiga akar itu menunjukkan bahwa dua sudah cukup.")])

node("p_mvt", "Teorema nilai rata-rata", "Mean value theorem", "p_rolle c_avg t_at", 6.3, topic="mvt")
lesson(r"Jika $f$ kontinu pada $[a,b]$ dan terdiferensialkan pada $(a,b)$, ada laju sesaat yang sama dengan laju rata-rata. Geser $c$ sampai garis singgung sejajar garis yang menghubungkan kedua ujung.",
       r"f'(c)=\frac{f(b)-f(a)}{b-a},\qquad a<c<b",
       viz=dict(x=(-2, 4), y=(-2, 6), fns=[dict(e="x*x/2", lo=-1, hi=3)], sliders=[("c", -.9, 2.9, .1, 2)],
                tangent=dict(fn=0, at="c"), secant=dict(fn=0, a="-1", h="4")),
       trap=r"Yang sama adalah kemiringannya. Untuk parabola $c$ selalu di tengah selang, untuk fungsi lain belum tentu.")
q(r"Cari $c$ dalam teorema nilai rata-rata untuk $f(x)=#x*x+b*x#$ pada $[#a#, #a+2*d#]$.", "a+d",
  {"2*a+2*d+b": ("c_avg", r"Itu kemiringan rata-rata. Di mana $f'$ sama dengan nilai itu?"),
   "2*d": ("", r"Itu lebar selang. Masukkan ke $f'$ dan bandingkan dengan kemiringan rata-rata.")},
  a="1..4", d="1..3", b="2..6", where="a!=d", labels=["$c=$"], let={"z": "a+2*d", "m": "a+z+b"},
  work=work({"f(x)": "x*x+b*x", "f'(x)": "2*x+b", "m": "m", "c": "a+d"}, solve=("c", ["a+d"])),
  steps=[S("Periksa fungsi", r"f\ \text{polinom pada }[#a#,#z#]", ask="Apakah teorema berlaku?", why="Polinom kontinu di seluruh selang dan punya turunan di bagian dalam."),
         S("Hitung laju rata-rata", r"m=\frac{#z*z+b*z#-#a*a+b*a#}{#z#-#a#}=#m#", "c_avg", l="m=", a="m", ask="Berapa perubahan nilai per satuan masukan?", why="Selisih nilai ujung dibagi lebar selang."),
         S("Hitung laju sesaat", l="f'(x)=", a="2*x+b", skill="t_lin", ask="Bagaimana mencari kemiringan garis singgung?", why="Turunkan kedua suku."),
         S("Samakan laju", l="c=", a="a+d", ask=r"Untuk $x$ mana kedua kemiringan sama?", why=r"Selesaikan $2c+#b#=#m#$. Hasilnya ada di antara $#a#$ dan $#z#$.")])
mc(r"Posisi kereta $s(t)$ kontinu pada $[0,#d#]$ dan terdiferensialkan di bagian dalam. Dalam $#d#$ detik posisinya berubah dari $#a#$ m menjadi $#a+d*v#$ m. Apa yang pasti terjadi?",
   r"Ada saat di antara kedua waktu itu dengan kecepatan $#v#$ m/s.",
   [(r"Kecepatan selalu $#v#$ m/s.", "", "Kereta bisa mempercepat lalu memperlambat geraknya dengan rata-rata yang sama."),
    (r"Kecepatan tepat $#v#$ m/s saat $t=#d/2#$.", "", "Teorema menjamin suatu saat di bagian dalam. Adakah syarat yang menentukan waktunya secara tepat?")],
   a="2..5", d=[4, 6, 8], v="3..9", steps=[
       S("Hitung kecepatan rata-rata", l=r"v_{\text{rata-rata}}=", a="v", skill="c_avg", ask="Berapa perpindahan per detik?", why=r"Bagi perpindahan $#d*v#$ m dengan waktu $#d#$ detik."),
       S("Tafsirkan teorema", r"\exists c\in(0,#d#):\ s'(c)=#v#", ask="Apa yang dijamin tentang kecepatan sesaat?", why="Karena kedua syarat terpenuhi, kecepatan sesaat mencapai nilai rata-rata setidaknya sekali di bagian dalam.")])
q(r"Fungsi $f$ terdiferensialkan di seluruh garis real, $f(1)=#a#$, dan $f'(x)\le #b#$. Berapa nilai terbesar yang mungkin untuk $f(#d+1#)$?",
  "a+b*d", {"b*d": ("", "Itu batas kenaikan. Berapa nilai awal yang harus ikut dihitung?"),
            "a+b*(d+1)": ("c_avg", r"Mulai dari $x=1$, berapa lebar selang sampai $x=#d+1#$?")},
  a="2..8", b="2..6", d="2..5", labels=[r"$f(#d+1#)_{\max}=$"], work=work({r"\Delta x": "d", r"\Delta f_{\max}": "b*d"}),
  steps=[S("Ukur selang", l=r"\Delta x=", a="d", skill="c_avg", ask="Berapa perubahan masukan?", why=r"Kurangi $#d+1#$ dengan $1$."),
         S("Batasi kenaikan", r"f(#d+1#)-#a#=#d# f'(c)\le #b*d#", ask="Apa akibat batas atas turunan?", why=r"Untuk suatu $c$ di dalam selang, kenaikan sama dengan lebar selang dikali $f'(c)$."),
         S("Uji ketercapaian", l=r"f(#d+1#)_{\max}=", a="a+b*d", ask="Dapatkah batas itu dicapai?", why=r"Tambahkan nilai awal. Garis $f(x)=#a#+#b#(x-1)$ mencapai batas itu.")])
q(r"Cari $c$ dalam teorema nilai rata-rata untuk $f(x)=\dfrac{#k#}{x}$ pada $[#m#, #n#]$.", "m*t",
  {"(m+n)/2": ("", r"Itu titik tengah selang. Bandingkan $f'$ di sana dengan kemiringan rata-rata."),
   "-k/(m*n)": ("c_avg", r"Itu kemiringan rata-rata. Di mana $f'$ sama dengan nilai itu?"),
   "m*n": ("a_sqrt", r"Itu $c^2$. Berapa $c$?")},
  m="1..4", t="2..3", k="1..6", let={"n": "m*t*t"}, labels=["$c=$"], pos=True,
  work=work({"f(x)": "k/x", "f'(x)": "-k/x**2", "m": "-k/(m*n)", "c": "m*t"}, solve=("c", ["m*t"])),
  steps=[S("Periksa syarat", r"0\notin[#m#,#n#]", ask="Apakah teorema berlaku?", why=r"$f$ hanya bermasalah di $x=0$, yang ada di luar selang. Jadi $f$ kontinu dan punya turunan."),
         S("Hitung laju rata-rata", l="m=", a="-k/(m*n)", skill="c_avg", ask=r"Berapa $\frac{f(#n#)-f(#m#)}{#n#-#m#}$?", why=r"$\frac{#k#}{#n#}-\frac{#k#}{#m#}=-\frac{#k*(n-m)#}{#m*n#}$, lalu bagi dengan $#n-m#$."),
         S("Hitung laju sesaat", l="f'(x)=", a="-k/x**2", skill="t_pow", ask=r"Berapa turunan $#k#x^{-1}$?", why="Pangkat turun ke depan, lalu berkurang satu."),
         S("Samakan laju", l="c^2=", a="m*n", ask=r"Berapa $c^2$ jika $f'(c)=#-k/(m*n)#$?", why=r"Dari $-\frac{#k#}{c^2}=-\frac{#k#}{#m*n#}$, kedua penyebut harus sama."),
         S("Pilih akar", l="c=", a="m*t", skill="a_sqrt", ask="Akar mana yang ada di dalam selang?", why=r"$-#m*t#$ di luar $(#m#,#n#)$. Titik $c=#m*t#$ bukan titik tengah selang.")])


# 3.8
node("p_anti", "Antiturunan dan aturan pangkat", "Antiderivatives and the power rule",
     "t_lin b_exp_fr_ops b_exp_radx", 6.0, topic="antideriv")
lesson(r"Antiturunan $f$ adalah fungsi $F$ dengan $F'=f$. Pada satu selang, semua antiturunan hanya berbeda sebesar konstanta. Geser $C$ dan perhatikan kemiringan di $x=1$.",
       r"\int x^n\,dx=\frac{x^{n+1}}{n+1}+C,\qquad n\ne-1",
       viz=dict(x=(-3, 3), y=(-5, 6), fns=["x*x+C"], sliders=[("C", -4, 3, .5, 0)], tangent=dict(fn=0, at="1")),
       trap=r"Untuk $n=-1$, pembagi pada rumus ini nol. Jangan pakai aturan pangkat untuk $1/x$.")
q(r"Tentukan $\int (#a*(n+1)*x**n-b#)\,dx$. Sertakan konstanta $C$.", "a*x**(n+1)-b*x+C",
  {"a*x**(n+1)-b*x": ("", r"Itu satu antiturunan. Bagaimana menuliskan semua pergeseran vertikalnya?"),
   "a*(n+1)*x**(n+1)-b*x+C": ("", r"Pangkatnya sudah naik. Saat diturunkan, faktor $#n+1#$ muncul lagi. Bagaimana mengimbanginya?"),
   "a*x**(n+1)-b+C": ("t_lin", r"Jika $-#b#$ tetap konstanta, apa turunannya?")},
  a="2..6", n="2..5", b="2..8", labels=["$F(x)=$"],
  work=work({"f(x)": "a*(n+1)*x**n-b", "F(x)": "a*x**(n+1)-b*x+C"}, integral=("a*(n+1)*x**n-b", "x")),
  steps=[S("Integralkan suku pangkat", l="F_1(x)=", a="a*x**(n+1)", ask="Pangkat mana yang turun menjadi $#n#$?", why=r"Naikkan pangkat menjadi $#n+1#$ dan bagi koefisien $#a*(n+1)#$ dengan $#n+1#$."),
         S("Integralkan konstanta", l="F_2(x)=", a="-b*x", ask=r"Fungsi linear mana yang turunannya $-#b#$?", why=r"Turunan $x$ adalah satu."),
         S("Gabungkan", l="F(x)=", a="a*x**(n+1)-b*x+C", ask="Bagaimana menyertakan semua antiturunan?", why=r"Tambahkan satu konstanta bebas karena jumlah beberapa konstanta juga konstanta.")])
q(r"Untuk $x>0$, hitung $\int \dfrac{#a#}{x^{#n#}}\,dx$ dengan konstanta $C$.", "a*x**(1-n)/(1-n)+C",
  {"a*x**(1-n)/(n-1)+C": ("b_exp_negx", r"Periksa tanda pangkat baru $-#n#+1$. Apa tandanya saat dipakai sebagai pembagi?"),
   "a*x**(n+1)/(n+1)+C": ("b_exp_negx", r"Pangkat $#n#$ ada di penyebut. Bagaimana tandanya jika dipindah ke pembilang?")},
  a="2..9", n="2..5", labels=["$F(x)=$"], pos=True,
  work=work({"f(x)": "a/x**n", "F(x)": "a*x**(1-n)/(1-n)+C"}, integral=("a/x**n", "x")),
  steps=[S("Ubah pangkat", r"#a#x^{-#n#}", "b_exp_negx", a="a/x**n", l="f(x)=", ask="Bagaimana menulisnya tanpa garis pecahan?", why="Pangkat pada penyebut berubah tanda saat dipindahkan ke pembilang."),
         S("Naikkan pangkat", l="-#n#+1=", a="1-n", skill="b_exp_fr_ops", ask="Berapa pangkat barunya?", why=r"Tambahkan satu pada $-#n#$."),
         S("Bagi dan lengkapi", l="F(x)=", a="a*x**(1-n)/(1-n)+C", ask="Apa pembagi koefisiennya?", why=r"Bagi dengan pangkat baru $#1-n#$ agar saat diturunkan koefisiennya kembali menjadi $#a#$.")])
mc(r"Di satu selang, $F'=G'$ dan $F(#a#)-G(#a#)=#b#$ dengan $#a#$ di selang itu. Berapa $F(x)-G(x)$ di seluruh selang?",
   r"$#b#$", [(r"$0$", "", r"Turunannya sama. Apakah nilai kedua fungsi di $#a#$ juga sama?"),
              (r"$#b#x$", "t_lin", r"Turunkan selisih itu. Seharusnya hasilnya $F'-G'=0$.")],
   a="2..5", b="2..8", where="a!=b", msg=r"Turunan selisihnya nol, jadi selisihnya konstan dan nilainya diketahui di $#a#$.")
flaw(r"Temukan baris pertama yang keliru saat mencari antiturunan untuk $x>0$.",
     [r"f(x)=#a#\sqrt{x}", r"f(x)=#a#x^{1/2}", r"F(x)=\frac{#a#}{1/2}x^{3/2}+C"],
     2, r"F(x)=\frac{#a#}{3/2}x^{3/2}+C", a="2..9", tag="p_anti",
     msg=r"Pangkatnya sudah benar. Turunan $x^{3/2}$ membawa faktor $3/2$, jadi bagi dengan pangkat baru itu.")

node("p_anti_trig", "Antiturunan trigonometri", "Trigonometric antiderivatives", "p_anti t_sincos t_trig4", 6.1, topic="antideriv")
lesson(r"Ingat pasangan fungsi dan turunannya. Turunkan kembali hasilmu untuk mengecek tanda.",
       r"\int\sin x\,dx=-\cos x+C,\quad \int\cos x\,dx=\sin x+C",
       trap=r"Karena $(\cos x)'=-\sin x$, tanda minus diperlukan untuk memperoleh $+\sin x$.")
q(r"Hitung $\int (#a#\sin x-#b#\cos x)\,dx$. Sertakan $C$.", "-a*cos(x)-b*sin(x)+C",
  {"a*cos(x)-b*sin(x)+C": ("t_sincos", r"Turunkan $#a#\cos x$. Apakah tanda suku sinusnya sesuai?"),
   "-a*cos(x)+b*sin(x)+C": ("t_sincos", r"Antiturunan kosinus memang sinus. Periksa lagi tanda koefisien kosinus pada soal.")},
  a="2..7", b="2..7", where="a!=b", labels=["$F(x)=$"],
  work=work({"f(x)": "a*sin(x)-b*cos(x)", "F(x)": "-a*cos(x)-b*sin(x)+C"}, integral=("a*sin(x)-b*cos(x)", "x")),
  steps=[S("Balik turunan kosinus", l="F_1(x)=", a="-a*cos(x)", ask="Fungsi mana yang turunannya sinus positif?", why=r"Dua tanda minus pada turunan $-\cos x$ saling meniadakan."),
         S("Balik turunan sinus", l="F_2(x)=", a="-b*sin(x)", ask="Dari mana suku kosinus negatif berasal?", why=r"Turunan sinus adalah kosinus. Pertahankan koefisien $-#b#$."),
         S("Jumlahkan", l="F(x)=", a="-a*cos(x)-b*sin(x)+C", skill="p_anti", ask="Apa yang masih bebas dipilih?", why="Semua nilai konstanta memberi turunan yang sama.")])
q(r"Hitung $\int #a#\cos(#b#x)\,dx$ dengan konstanta $C$.", "a*sin(b*x)/b+C",
  {"a*sin(b*x)+C": ("t_chain", r"Saat $\sin(#b#x)$ diturunkan, faktor apa yang muncul dari dalam?"),
   "a*b*sin(b*x)+C": ("t_chain", r"Perkalian dengan $#b#$ terjadi ketika menurunkan. Operasi apa yang membatalkannya?")},
  a="2..9", b="2..5", where="a!=b", labels=["$F(x)=$"],
  work=work({"f(x)": "a*cos(b*x)", "F(x)": "a*sin(b*x)/b+C"}, integral=("a*cos(b*x)", "x")),
  steps=[S("Uji bentuk sinus", l=r"\frac{d}{dx}\sin(#b#x)=", a="b*cos(b*x)", skill="t_chain", ask="Apa turunan sinus dengan sudut yang sama?", why=r"Turunan sudut mengalikan kosinus dengan $#b#$."),
         S("Sesuaikan koefisien", l="k=", a="a/b", skill="b_eq1", ask=r"Berapa $k$ jika $#b#k=#a#$?", why=r"Koefisien sinus harus mengimbangi faktor $#b#$."),
         S("Tulis hasil", l="F(x)=", a="a*sin(b*x)/b+C", ask="Bagaimana menuliskan seluruh keluarga fungsi?", why="Tambahkan konstanta bebas pada kelipatan sinus tadi.")])
match(r"Pasangkan integran dengan satu antiturunannya pada $(0,\pi/2)$.",
      [(r"$#a#\sec^2 x$", r"$#a#\tan x$"), (r"$#a#\csc^2 x$", r"$-#a#\cot x$"),
       (r"$#a#\sec x\tan x$", r"$#a#\sec x$"), (r"$#a#\csc x\cot x$", r"$-#a#\csc x$")],
      a="2..7", msg=r"Turunkan pilihan di kanan. Turunan $\cot$ dan $\csc$ bertanda negatif sehingga keduanya perlu tanda minus di depan.")

node("p_anti_gen", "Aturan pangkat umum untuk antiturunan", "Generalised power rule", "p_anti t_chain c_decomp", 6.3, topic="antideriv")
lesson(r"Cari bentuk berpangkat beserta turunan bagian dalamnya sebagai faktor. Jika hanya berbeda faktor konstan, sesuaikan koefisiennya.",
       r"\int u^n u'\,dx=\frac{u^{n+1}}{n+1}+C,\quad n\ne-1",
       trap=r"Jika $u=x^2+1$, faktor $x$ dalam $u'=2x$ tidak boleh diabaikan.")
q(r"Hitung $\int #2*a#x(x^2+#b#)^{#n#}\,dx$. Sertakan $C$.", "a*(x*x+b)**(n+1)/(n+1)+C",
  {"2*a*(x*x+b)**(n+1)/(n+1)+C": ("t_chain", r"Faktor $x$ sudah dipakai. Ingat bahwa turunan bagian dalam $2x$, bukan hanya $x$."),
   "a*(x*x+b)**(n+1)+C": ("p_anti", r"Bagian dalam sudah cocok. Setelah pangkat dinaikkan, koefisiennya perlu dibagi berapa?")},
  a="2..6", b="2..7", n="2..4", where="a!=n+1", labels=["$F(x)=$"],
  work=work({"u": "x*x+b", "u'": "2*x", "F(x)": "a*(x*x+b)**(n+1)/(n+1)+C"}, integral=("2*a*x*(x*x+b)**n", "x")),
  steps=[S("Pilih bagian dalam", l="u=", a="x*x+b", skill="c_decomp", ask="Bentuk apa yang dipangkatkan?", why="Seluruh isi kurung dapat diperlakukan sebagai satu variabel."),
         S("Turunkan bagian dalam", l="u'=", a="2*x", skill="t_lin", ask=r"Faktor apa yang menyertai $dx$ dalam $du$?", why="Konstanta hilang saat diturunkan."),
         S("Cocokkan faktor", r"#2*a#x\,dx=#a#\,du", ask=r"Berapa kali $du$ yang tersedia?", why=r"Tulis $#2*a#x$ sebagai $#a#\cdot 2x$."),
         S("Naikkan pangkat", l="F(x)=", a="a*(x*x+b)**(n+1)/(n+1)+C", ask=r"Apa hasil integral $#a#u^{#n#}$ setelah $u$ diganti kembali?", why=r"Bagi dengan pangkat baru $#n+1#$ dan kembalikan isi kurung.")])
q(r"Hitung $\int \sqrt{#a#x+#b#}\,dx$ untuk $#a#x+#b#>0$. Sertakan $C$.", "2*(a*x+b)**Rational(3,2)/(3*a)+C",
  {"2*(a*x+b)**Rational(3,2)/3+C": ("t_chain", r"Turunkan jawabanmu. Faktor tambahan apa yang berasal dari $#a#x+#b#$?"),
   "2*a*(a*x+b)**Rational(3,2)/3+C": ("", r"Jika $du=#a#\,dx$, berapa $dx$ dalam $du$?")},
  a="2..6", b="1..7", labels=["$F(x)=$"], work=work({"u": "a*x+b", "u'": "a", "F(x)": "2*(a*x+b)**Rational(3,2)/(3*a)+C"}, integral=("sqrt(a*x+b)", "x")),
  steps=[S("Pilih isi akar", l="u=", a="a*x+b", skill="c_decomp", ask="Bentuk apa yang berpangkat setengah?", why=r"Akar kuadrat dapat ditulis sebagai $u^{1/2}$."),
         S("Ganti diferensial", r"du=#a#\,dx\Rightarrow dx=\frac{du}{#a#}", "t_chain", ask=r"Bagaimana hubungan $du$ dengan $dx$?", why=r"Turunan bagian dalam konstan, yaitu $#a#$."),
         S("Terapkan aturan pangkat", r"\frac{1}{#a#}\int u^{1/2}\,du=\frac{1}{#a#}\frac{2}{3}u^{3/2}+C", "p_anti", ask="Berapa kebalikan pangkat baru?", why=r"Membagi dengan $3/2$ sama dengan mengalikan dengan $2/3$."),
         S("Kembalikan variabel", l="F(x)=", a="2*(a*x+b)**Rational(3,2)/(3*a)+C", ask=r"Apa hasilnya dalam $x$?", why=r"Ganti $u$ dengan isi akar semula.")])
mc(r"Untuk $u=x^3+#b#$, integral mana yang langsung berbentuk kelipatan konstan dari $\int u^4\,du$?",
   r"$\int x^2(x^3+#b#)^4\,dx$", [(r"$\int x(x^3+#b#)^4\,dx$", "t_pow", r"Turunan $x^3$ memuat $x$ berpangkat berapa?"),
                                  (r"$\int (x^3+#b#)^4\,dx$", "", r"Isi kurung sudah cocok. Di mana faktor turunan bagian dalamnya?")],
   b="1..9", msg=r"Karena $du=3x^2\,dx$, faktor $x^2\,dx$ berubah menjadi $du/3$.")


# 3.9
node("p_ivp", "Menentukan solusi dari syarat awal", "Initial value problems", "p_anti_trig b_param", 6.2, topic="ode")
lesson(r"Persamaan diferensial menghubungkan fungsi yang dicari dengan turunannya. Jika $y'=f(x)$, cari dulu semua antiturunan. Gunakan titik yang diberikan untuk menentukan konstanta.",
       r"y=F(x)+C,\quad y(a)=b\Rightarrow C=b-F(a)",
       viz=dict(x=(-3, 3), y=(-4, 6), fns=["x*x+C"], pts=[(1, 3)], sliders=[("C", -3, 4, .5, 0)]),
       trap=r"Geser $C$ sampai kurva melalui $(1,3)$. Nilai awal sama dengan $C$ hanya jika bagian lain bernilai nol di sana.")
q(r"Tentukan $y(x)$ jika $y'=#2*a#x$ dan $y(#b#)=#k#$.", "a*x*x+k-a*b*b",
  {"a*x*x+k": ("", r"Coba masukkan $#b#$ ke jawabanmu. Apakah hasilnya tepat $#k#$?"),
   "a*x*x": ("", r"Turunannya sudah sesuai. Apakah kurvanya melalui $(#b#,#k#)$?")},
  labels=["$y(x)=$"], a="2..5", b="1..3", k="2..9", where="k!=a*b*b",
  work=work({"y'": "2*a*x", r"y_{\text{umum}}": "a*x*x+C", "C": "k-a*b*b", "y(x)": "a*x*x+k-a*b*b"}, integral=("2*a*x", "x")),
  steps=[S("Cari solusi umum", l="y_{\\text{umum}}=", a="a*x*x+C", skill="p_anti", ask="Keluarga fungsi mana yang turunannya sesuai?", why=r"Naikkan pangkat menjadi dua dan bagi koefisien dengan dua."),
         S("Masukkan titik", r"#k#=#a*b*b#+C", "c_fn_eval", ask="Persamaan apa yang harus dipenuhi konstanta?", why=r"Masukkan $x=#b#$ dan $y=#k#$ sekaligus."),
         S("Tentukan konstanta", l="C=", a="k-a*b*b", skill="b_eq1", ask="Berapa pergeseran yang diperlukan?", why=r"Kurangi kedua ruas dengan $#a*b*b#$."),
         S("Tulis solusi", l="y(x)=", a="a*x*x+k-a*b*b", ask="Kurva mana yang memenuhi kedua syarat?", why="Ganti konstanta bebas dengan nilai yang diperoleh.")])
mc(r"Kurva mana yang memenuhi $y'=#a#\cos x$ dan $y(\pi/2)=#b#$?",
   r"$y=#a*sin(x)+b-a#$", [(r"$y=#a*sin(x)+b#$", "", r"Turunannya sesuai. Berapa nilai sinus di $\pi/2$?"),
                            (r"$y=#a*cos(x)+b#$", "t_sincos", "Titiknya sesuai. Coba turunkan suku kosinus.")],
   a="2..7", b="2..9", where="a!=b", steps=[
       S("Integralkan", l="y=", a="a*sin(x)+C", skill="p_anti_trig", ask="Apa antiturunan kosinus?", why="Turunan sinus adalah kosinus."),
       S("Pakai syarat awal", r"#b#=#a#+C\Rightarrow C=#b-a#", ask=r"Berapa $\sin(\pi/2)$?", why=r"Nilai sinusnya satu. Selisih antara $#b#$ dan $#a#$ menentukan konstanta.")])
mc(r"Untuk memeriksa usulan solusi $y=g(x)$ dari $y'=x+y$ dengan $y(0)=#a#$, apa yang harus dicek?",
   r"$g'(x)=x+g(x)$ di seluruh selang solusi dan $g(0)=#a#$",
   [(r"$g'(0)=#a#$ saja", "", r"Nilai itu perlu, tetapi coba $g(x)=#a#x$. Apakah titik awalnya sesuai?"),
    (r"$g(0)=#a#$ saja", "", r"Fungsi konstan $g(x)=#a#$ melalui titik awal. Apakah turunannya sesuai?")],
   msg=r"Persamaan diferensial mengatur kemiringan di seluruh selang, sedangkan syarat awal menentukan titik yang harus dilalui.", a="2..8")

node("p_motion", "Dari percepatan ke posisi", "From acceleration to position", "p_ivp t_motion", 6.3, topic="ode")
lesson(r"Antiturunan percepatan memberi kecepatan, lalu antiturunan kecepatan memberi posisi. Pakai satu syarat awal di setiap tahap.",
       r"v'=a,\quad s'=v,\quad v(0)=v_0,\quad s(0)=s_0",
       trap=r"Kecepatan awal memberi suku $v_0t$ pada posisi. Posisi awal memberi suku konstan.")
q(r"Sebuah benda bergerak lurus dengan percepatan tetap $#2*a#$ m/s$^2$. Jika $v(0)=#b#$ m/s dan $s(0)=#k#$ m, tentukan posisi $s(t)$ dalam meter setelah $t$ detik.",
  "a*t*t+b*t+k", {"2*a*t*t+b*t+k": ("p_anti", r"Turunkan dua kali. Apakah percepatannya menjadi dua kali lipat?"),
                  "a*t*t+k": ("p_ivp", r"Cek $s'(0)$. Suku mana yang menyumbang kecepatan awal?"),
                  "2*a*t+b": ("t_motion", "Itu kecepatan. Fungsi apa yang turunannya sama dengan kecepatan?")},
  a="1..4", b="2..7", k="2..8", where="b!=k", labels=["$s(t)=$"],
  work=work({"a(t)": "2*a", "v(t)": "2*a*t+b", "s(t)": "a*t*t+b*t+k"}, integral=("2*a*t+b", "t")),
  steps=[S("Cari kecepatan", l="v(t)=", a="2*a*t+b", skill="p_ivp", ask="Apa antiturunan percepatan yang memenuhi data awal?", why=r"Percepatan konstan memberi kecepatan linear. Saat $t=0$, nilainya $#b#$."),
         S("Integralkan lagi", l="F(t)=", a="a*t*t+b*t+C", skill="p_anti", ask="Fungsi apa yang turunannya kecepatan tadi?", why=r"Suku linear menjadi kuadrat, sedangkan kecepatan awal memberi suku $#b#t$."),
         S("Tetapkan posisi awal", l="s(t)=", a="a*t*t+b*t+k", skill="p_ivp", ask="Berapa konstanta yang tersisa?", why=r"Kedua suku yang memuat $t$ nol saat $t=0$. Jadi konstanta posisi adalah $#k#$.")])
mc(r"Dua benda punya percepatan yang sama sepanjang waktu dan berangkat dari posisi yang sama. Kecepatan awal benda A lebih besar $#k#$ m/s daripada B. Berapa $s_A(t)-s_B(t)$ dalam meter untuk $t$ detik?",
   r"$#k#t$", [(r"$0$", "", "Percepatannya sama. Bagaimana dengan kecepatan awalnya?"),
              (r"$#k#$", "t_motion", r"Itu selisih kecepatan. Saat $t=0$, berapa selisih posisi?"),
              (r"$#k#t^2/2$", "t_motion", "Turunkan dua kali. Apakah selisih percepatannya nol?")],
   k="2..9", steps=[
       S("Bandingkan kecepatan", r"v_A(t)-v_B(t)=#k#", "p_anti", ask="Berapa turunan selisih kecepatan?", why="Selisih percepatan nol sehingga selisih kecepatan tetap sama dengan nilai awalnya."),
       S("Bandingkan posisi", r"s_A(t)-s_B(t)=#k#t", "p_ivp", ask="Bagaimana selisih posisi berubah tiap detik?", why=r"Selisih posisi mula-mula nol lalu bertambah $#k#$ meter tiap detik.")])
q(r"Dari balkon setinggi $#h#$ m, bola dilempar tegak ke atas dengan kecepatan awal $#10*k#$ m/s. Ambil percepatan $-10$ m/s$^2$ (arah ke atas positif) dan abaikan hambatan udara. Berapa tinggi maksimum bola dari tanah, dalam meter?",
  "h+5*k*k", {"5*k*k": ("p_ivp", r"Itu kenaikan dari balkon. Berapa $s(0)$ jika diukur dari tanah?"),
              "k": ("", r"Itu waktu (detik) saat bola berhenti naik. Berapa tingginya saat itu?"),
              "h+10*k*k": ("p_anti", r"Kecepatan bola berkurang selama naik. Suku mana dalam $s(t)$ yang berasal dari percepatan?")},
  k="1..4", h="2..9", work=work({"v(t)": "10*k-10*t", "s(t)": "10*k*t-5*t*t+h", "t": "k", "s(#k#)": "h+5*k*k"}),
  steps=[S("Cari kecepatan", l="v(t)=", a="10*k-10*t", skill="p_ivp", ask="Fungsi mana yang turunannya $-10$ dan nilai awalnya cocok?", why=r"Antiturunan $-10$ adalah $-10t+C$, dengan $C=v(0)=#10*k#$."),
         S("Cari saat di puncak", l="t=", a="k", skill="t_motion", ask="Berapa kecepatan bola tepat di titik tertinggi?", why=r"Bola naik selama $v>0$ dan turun setelah $v<0$. Jadi puncaknya saat $v=0$."),
         S("Cari posisi", l="s(t)=", a="10*k*t-5*t*t+h", skill="p_ivp", ask=r"Fungsi mana yang turunannya $v(t)$ dan nilai awalnya $#h#$?", why=r"Integralkan kecepatan. Konstantanya adalah tinggi balkon."),
         S("Hitung tinggi", l="s(#k#)=", a="h+5*k*k", skill="c_fn_eval", ask=r"Berapa $s$ saat $t=#k#$?", why=r"$#10*k*k#-#5*k*k#+#h#=#h+5*k*k#$.")])

node("p_sep", "Persamaan diferensial terpisahkan", "Separable differential equations",
     "p_ivp t_chain b_formula2", 6.5, topic="ode")
lesson(r"Kumpulkan faktor yang memuat $y$ bersama $dy$ dan faktor yang memuat $x$ bersama $dx$. Integralkan kedua ruas, lalu periksa syarat awal dan daerah berlakunya.",
       r"g(y)y'=f(x)\quad\Rightarrow\quad\int g(y)\,dy=\int f(x)\,dx",
       trap=r"Sebelum membagi dengan fungsi $y$, periksa apakah nilai yang membuat pembagi nol memberi solusi konstan.")
q(r"Tentukan solusi $y(x)$ untuk $\dfrac{dy}{dx}=\dfrac{#a#x}{y}$ dengan $y(0)=-#b#$.", "-sqrt(a*x*x+b*b)",
  {"sqrt(a*x*x+b*b)": ("p_ivp", r"Kuadratnya sudah sesuai. Cabang mana yang bernilai negatif di $x=0$?"),
   "-sqrt(a*x*x+b)": ("p_ivp", r"Jika $y(0)=-#b#$, berapa nilai $y(0)^2$?")},
  a="2..7", b="2..5", labels=["$y(x)=$"],
  work=work({"y'": "a*x/y", "y^2": "a*x*x+b*b", "y": "-sqrt(a*x*x+b*b)", "y(x)": "-sqrt(a*x*x+b*b)"}),
  steps=[S("Pisahkan variabel", r"y\,dy=#a#x\,dx", ask=r"Faktor apa yang harus pindah ke sisi $dy$?", why=r"Persamaan semula mensyaratkan $y\ne0$. Kalikan dengan $y$ untuk menyingkirkan penyebut."),
         S("Integralkan kedua ruas", r"\frac{y^2}{2}=\frac{#a#x^2}{2}+C", "p_anti", ask="Apa antiturunan tiap ruas terhadap variabelnya sendiri?", why="Dua konstanta bisa digabung dengan mengurangkannya."),
         S("Gunakan titik awal", r"C=\frac{#b*b#}{2}=#b*b/2#", "p_ivp", a="b*b/2", l="C=", ask=r"Berapa konstanta saat $x=0$?", why=r"Kuadrat $-#b#$ adalah $#b*b#$."),
         S("Hilangkan pecahan", l="y^2=", a="a*x*x+b*b", skill="b_eq1", ask="Apa hasil setelah kedua ruas dikalikan dua?", why="Langkah ini menyisakan kuadrat fungsi yang dicari."),
         S("Pilih cabang", l="y(x)=", a="-sqrt(a*x*x+b*b)", ask="Tanda akar mana yang sesuai?", why="Nilai awal negatif. Isi akar selalu positif sehingga solusi ini tidak pernah menyentuh nol.")])
mc(r"Untuk $y'=#a#xy^2$ dengan $y\ne0$, pemisahan variabel mana yang benar?",
   r"$\dfrac{dy}{y^2}=#a#x\,dx$", [(r"$y^2\,dy=#a#x\,dx$", "b_formula", r"Di ruas kanan $y^2$ mengalikan $x$. Bagaimana membatalkan perkalian itu?"),
                                 (r"$\dfrac{dy}{y}=#a#x\,dx$", "", r"Jika hanya dibagi $y$, faktor apa yang masih tersisa di kanan?")],
   a="2..9", msg=r"Bagi kedua ruas dengan $y^2$ sehingga koefisien $dx$ hanya memuat $x$.")
flaw(r"Temukan baris pertama yang keliru dalam pencarian semua solusi $y'=#a#xy^2$.",
     [r"y=0\Rightarrow #a#xy^2=0", r"y=0\ \text{boleh diabaikan karena konstan}", r"\frac{dy}{y^2}=#a#x\,dx"],
     1, r"y(x)\equiv0\ \text{adalah solusi juga}", a="2..8",
     msg=r"Fungsi nol memenuhi kedua ruas untuk setiap $x$. Catat solusi itu sebelum membagi dengan $y^2$.")
q(r"Tentukan solusi $y(x)$ untuk $\dfrac{dy}{dx}=#2*a#xy^2$ dengan $y(0)=\dfrac{1}{#b#}$.", "1/(b-a*x*x)",
  {"1/(b+a*x*x)": ("p_anti", r"Antiturunan $y^{-2}$ adalah $-y^{-1}$. Ke mana tanda minusnya?"),
   "1/b-1/(a*x*x)": ("b_rat_split", r"Coba hitung $y(0)$ dari jawabanmu. Kebalikan suatu jumlah bukan jumlah kebalikannya.")},
  a="1..5", b="2..6", labels=["$y(x)=$"], work=work({"y'": "2*a*x*y**2", "y": "1/(b-a*x*x)", "y(x)": "1/(b-a*x*x)"}),
  steps=[S("Pisahkan variabel", r"\frac{dy}{y^2}=#2*a#x\,dx", ask=r"Bagaimana memindahkan semua $y$ ke sisi $dy$?", why=r"Bagi dengan $y^2$. Ini boleh karena $y(0)\ne0$."),
         S("Integralkan kedua ruas", r"-\frac1y=#a*x**2#+C", "p_anti", ask=r"Apa antiturunan $y^{-2}$ dan $#2*a#x$?", why=r"$\int y^{-2}\,dy=\frac{y^{-1}}{-1}$."),
         S("Gunakan titik awal", l="C=", a="-b", skill="p_ivp", ask=r"Berapa $C$ jika $x=0$ dan $y=\frac{1}{#b#}$?", why=r"Kebalikan $\frac{1}{#b#}$ adalah $#b#$, dan tanda minusnya tetap."),
         S("Balik kedua ruas", l="y(x)=", a="1/(b-a*x*x)", skill="b_formula2", ask=r"Berapa $y$ jika $-\frac1y=#a*x**2-b#$?", why=r"Kalikan dengan $-1$, lalu ambil kebalikan seluruh ruas kanan. Solusi berlaku selama $#a*x**2#<#b#$.")])
