from dsl import *
from figs import *

strand("A", "Bilangan dan hitungan", "Numbers and arithmetic")

# ---------- bilangan bulat ----------
node("a_place", "Nilai tempat", "Place value", "", 0.3)
lesson("Nilai sebuah angka bergantung pada posisinya. Dari kanan, tempatnya berturut-turut satuan, puluhan, ratusan, lalu ribuan.",
       r"3\,452=3\,000+400+50+2",
       trap=r"Angka $4$ pada $3\,452$ bernilai $400$ karena ada dua angka di kanannya.")
q(r"Pada bilangan $#n#$, berapa nilai angka $#d#$?", "d*100",
  {"d": ("", "Itu angkanya. Berapa nilainya kalau ada dua angka di sebelah kanannya?"),
   "d*10": ("", "Puluhan ada di posisi kedua dari kanan. Di posisi keberapa angka $#d#$?"),
   "d*1000": ("", "Angka ribuan ada di ujung kiri. Cek lagi posisi $#d#$.")},
  steps=[S("Tentukan tempat", r"#n#=#1000*floor(n/1000)#+#d#\times100+#n%100#",
           ask="Ada berapa angka di kanan $#d#$?", why="Dua tempat di kanan $#d#$ sudah ditempati puluhan dan satuan."),
         S("Hitung nilainya", r"#d#\times100=#100*d#", a="d*100", l=r"#d#\times100 =",
           ask="Berapa nilai $#d#$ ratusan?", why="Setiap ratusan bernilai sepuluh puluhan.")],
  d="2..9", r=[1042, 2015, 5061, 8020, 1007, 3049, 6018, 4073, 9056], let={"n": "r + d*100"}, where="str(d) not in str(r)")
q(r"Berapa $#a# \times 100$?", "a*100",
  {"a*10": ("", "Itu hasil kali dengan $10$. Masih perlu dikali berapa lagi?"),
   "a*1000": ("", r"Ada tiga nol pada $1\,000$. Berapa nol pada pengalinya di sini?")},
  steps=[S("Kali sepuluh", r"#a#\times10=#a*10#", a="a*10", l=r"#a#\times10 =",
           ask="Berapa hasilnya jika dikali sepuluh dulu?", why="Setiap angka bergeser satu tempat ke kiri saat nilainya menjadi sepuluh kali lipat."),
         S("Ulangi sekali", r"#a*10#\times10=#a*100#", a="a*100", l=r"#a*10#\times10 =",
           ask="Masih perlu dikali berapa?", why="Dua kali mengalikan dengan $10$ sama dengan mengalikan dengan $100$.")],
  a="13..480")

node("a_compare", "Membandingkan dan mengurutkan bilangan", "Comparing whole numbers", "a_place", 0.4)
lesson("Sejajarkan satuannya. Baca dari kiri sampai menemukan angka pertama yang berbeda. Angka di tempat itu menentukan urutannya.",
       r"4\,102>4\,099",
       trap="Sembilan puluh sembilan satuan masih kurang dari satu ratusan.")
mc(r"Bilangan mana yang paling besar?", "$#a#$",
   [("$#b#$", "", "Coba bandingkan angka ratusannya dengan angka ratusan pada $#a#$."),
    ("$#c#$", "", "Ribuannya sama dengan $#a#$. Mana yang punya lebih banyak ratusan?"),
    ("$#d#$", "", "Berapa angka yang diperlukan untuk menulis bilangan ini? Bandingkan dengan tiga pilihan lain.")],
   steps=[S("Bandingkan ribuan", r"#d#<1\,000\le #k*1000#", skill="a_place",
            ask="Pilihan mana yang belum mencapai seribu?", why="Ketiga bilangan lain punya $#k#$ ribuan."),
          S("Bandingkan ratusan", "#m#>#m-1#>0", skill="a_place",
            ask="Di antara tiga sisanya, mana yang angka ratusannya terbesar?", why="Angka ratusan pada $#a#$, $#b#$, dan $#c#$ berturut-turut $#m#$, $#m-1#$, dan $0$."),
          S("Pilih yang terbesar", "#a#>#b#>#c#>#d#",
            ask="Bilangan mana yang paling besar?", why="Selisih satu ratusan pun tak bisa dikejar oleh puluhan dan satuan.")],
   k="1..9", m="2..8", let={"a": "k*1000+m*100+10", "b": "k*1000+m*100-1", "c": "k*1000+90+m", "d": "k*100+99"})

node("a_round", "Membulatkan bilangan", "Rounding", "a_place", 0.7)
lesson("Cari dua kelipatan seratus yang mengapit bilangan itu. Pilih yang jaraknya lebih pendek. Untuk bilangan positif tepat di tengah, bulatkan ke atas.",
       r"1\,249\approx1\,200,\quad1\,250\approx1\,300",
       trap="Untuk membulatkan ke ratusan, periksa dua angka terakhir bersama-sama.")
q(r"Bulatkan $#n#$ ke ratusan terdekat.", "r",
  {"r2": ("", "Itu pembulatan ke puluhan. Hasil pembulatan ke ratusan harus berakhir dengan dua nol."),
   "r3": ("", "Bandingkan jaraknya ke $#h*100#$ dan $#h*100+100#$. Mana yang lebih dekat?")},
  work=work(vals={"#n#-#h*100#": "t", "#h*100+100#-#n#": "100-t", r"\text{Ratusan terdekat}": "r"}),
  steps=[S("Cari batas", "#h*100#<#n#<#h*100+100#", skill="a_place",
           ask="Kelipatan seratus mana yang mengapit $#n#$?", why="Buang puluhan dan satuan untuk mendapat batas bawah. Batas berikutnya seratus lebih besar."),
         S("Ukur dari bawah", "#n#-#h*100#=#t#", a="t", l="#n#-#h*100# =",
           ask="Berapa jaraknya dari batas bawah?", why="Jarak ke titik tengah dari batas bawah adalah $50$."),
         S("Ukur dari atas", "#h*100+100#-#n#=#100-t#", a="100-t", l="#h*100+100#-#n# =",
           ask="Berapa jaraknya dari batas atas?", why="Kedua jarak itu jika dijumlahkan harus tepat $100$."),
         S("Pilih yang dekat", r"#n#\approx#r#", a="r", l=r"\text{Ratusan terdekat} =",
           ask="Batas mana yang jaraknya lebih pendek?", why="Jarak terpendek memberi galat pembulatan terkecil.")],
  h="8..95", t=[12, 27, 38, 49, 51, 63, 74, 86], let={"n": "h*100+t", "r": "floor((n+50)/100)*100", "r2": "floor(n/10+Rational(1,2))*10", "r3": "h*200+100-r"})

node("a_add", "Penjumlahan bilangan bulat", "Adding whole numbers", "a_place", 0.4)
lesson("Jumlahkan satuan dengan satuan dan puluhan dengan puluhan. Setiap terkumpul sepuluh satuan, tukar dengan satu puluhan.",
       "8+7=15=10+5",
       trap="Kalau sudah menulis $5$ di tempat satuan, masih ada satu puluhan yang harus ikut dihitung.")
q(r"Hitung $#a# + #b#$", "a+b",
  {"a+b-10": ("", "Cek jumlah satuannya. Sudahkah satu puluhan dari situ ikut dijumlahkan?"),
   "a+b+10": ("", "Coba hitung puluhannya lagi. Satu puluhan dari jumlah satuan cukup ditambahkan sekali.")},
  work=work(vals={"#a%10#+#b%10#": "a%10+b%10", "#floor(a/10)#+#floor(b/10)#+1": "floor((a+b)/10)", r"#floor((a+b)/10)#\times10+#(a+b)%10#": "a+b"}),
  steps=[S("Jumlahkan satuan", "#a%10#+#b%10#=#a%10+b%10#", skill="a_place", a="a%10+b%10", l="#a%10#+#b%10# =",
           ask="Berapa jumlah kedua angka satuan?", why="Jumlah ini terdiri dari satu puluhan dan $#(a+b)%10#$ satuan."),
         S("Gabungkan puluhan", "#floor(a/10)#+#floor(b/10)#+1=#floor((a+b)/10)#", a="floor((a+b)/10)", l="#floor(a/10)#+#floor(b/10)#+1 =",
           ask="Setelah pertukaran, berapa banyak puluhan seluruhnya?", why="Setiap ratusan sudah dihitung sebagai sepuluh puluhan. Angka $1$ berasal dari satuan tadi."),
         S("Susun hasil", r"#floor((a+b)/10)#\times10+#(a+b)%10#=#a+b#", skill="a_place", a="a+b", l=r"#floor((a+b)/10)#\times10+#(a+b)%10# =",
           ask="Berapa nilai semua puluhan dan sisa satuannya?", why="Satu puluhan bernilai sepuluh satuan.")],
  a="36..289", b="16..95", where="a%10+b%10>9")

node("a_sub", "Pengurangan bilangan bulat", "Subtracting whole numbers", "a_add", 0.5)
lesson("Kalau satuannya kurang, tukar satu puluhan menjadi sepuluh satuan. Nilai seluruh bilangan tetap.",
       r"42=4\times10+2=3\times10+12",
       trap="Sesudah ditukar, jumlah puluhan berkurang satu.")
q(r"Hitung $#a# - #b#$", "a-b",
  {"a-b+10": ("", "Satuannya sudah sesuai. Apakah satu puluhan yang ditukar masih ikut dihitung?"),
   "a-b+2*(b%10-a%10)": ("", "Urutan pengurangan satuan penting. Tukar satu puluhan dulu agar bisa mengurangi $#b%10#$ satuan.")},
  work=work(vals={r"\text{Satuan}": "10+a%10", "#10+a%10#-#b%10#": "(a-b)%10", "#floor(a/10)-1#-#floor(b/10)#": "floor((a-b)/10)", r"#floor((a-b)/10)#\times10+#(a-b)%10#": "a-b"}),
  steps=[S("Tukar satu puluhan", r"#a#=#floor(a/10)-1#\times10+#10+a%10#", skill="a_place", a="10+a%10", l=r"\text{Satuan} =",
           ask="Berapa satuan yang tersedia setelah menukar satu puluhan?", why="Semula ada $#floor(a/10)#$ puluhan dan $#a%10#$ satuan."),
         S("Kurangi satuan", "#10+a%10#-#b%10#=#(a-b)%10#", a="(a-b)%10", l="#10+a%10#-#b%10# =",
           ask="Berapa satuan yang tersisa?", why="Kedua bilangan sekarang punya cukup satuan untuk dikurangkan langsung."),
         S("Kurangi puluhan", "#floor(a/10)-1#-#floor(b/10)#=#floor((a-b)/10)#", a="floor((a-b)/10)", l="#floor(a/10)-1#-#floor(b/10)# =",
           ask="Berapa puluhan yang tersisa?", why="Puluhan yang sudah ditukar tidak bisa dipakai lagi."),
         S("Susun hasil", r"#floor((a-b)/10)#\times10+#(a-b)%10#=#a-b#", skill="a_add", a="a-b", l=r"#floor((a-b)/10)#\times10+#(a-b)%10# =",
           ask="Berapa nilai gabungan puluhan dan satuan itu?", why="Cek dengan menambahkan $#b#$ kembali. Hasilnya harus $#a#$.")],
  a="41..340", b="17..89", where="a-b>5 and 0<a%10<b%10")

node("a_mulfact", "Perkalian dasar 1 sampai 10", "Multiplication facts", "a_add", 0.6)
lesson("Perkalian menghitung isi beberapa kelompok yang sama besar. Kalau ingat hasil kali yang dekat, tambahkan atau kurangi satu kelompok.",
       r"7\times6=5\times6+2\times6",
       trap="Menambah satu kelompok berisi $6$ berarti menambah $6$, bukan $1$.")
q(r"Hitung $#a# \times #b#$", "a*b",
  {"a*b+a": ("", r"Itu hasil $#a#\times#b+1#$. Ada satu kelompok berlebih."),
   "a*b-b": ("", r"Itu hasil $#a-1#\times#b#$. Berapa isi satu kelompok lagi?"),
   "a+b": ("", "Jumlah dua bilangan berbeda dari jumlah $#a#$ kelompok yang masing-masing berisi $#b#$.")},
  work=work(vals={r"5\times#b#": "5*b", r"#a-5#\times#b#": "(a-5)*b", "#5*b#+#(a-5)*b#": "a*b"}),
  steps=[S("Mulai dari lima", r"5\times#b#=#5*b#", a="5*b", l=r"5\times#b# =",
           ask="Berapa isi lima kelompok?", why="Lima kelompok berisi separuh dari isi sepuluh kelompok."),
         S("Hitung sisanya", r"#a-5#\times#b#=#(a-5)*b#", a="(a-5)*b", l=r"#a-5#\times#b# =",
           ask="Berapa isi kelompok yang belum dihitung?", why="Dari $#a#$ kelompok, lima sudah dihitung."),
         S("Jumlahkan", "#5*b#+#(a-5)*b#=#a*b#", skill="a_add", a="a*b", l="#5*b#+#(a-5)*b# =",
           ask="Berapa isi semua kelompok?", why="Kedua bagian tadi mencakup tepat $#a#$ kelompok.")],
  a="6..9", b="4..9", where="a!=b")

node("a_divfact", "Pembagian dasar", "Division facts", "a_mulfact", 0.8)
lesson("Membagi berarti mencari faktor yang belum diketahui. Cek hasilnya dengan mengalikan kembali.",
       r"42\div7=6\iff6\times7=42",
       trap="Mengurangi $7$ sekali baru mengambil satu kelompok.")
q(r"Hitung $#a*b# \div #b#$", "a",
  {"a+1": ("", "Coba kalikan jawabanmu dengan $#b#$. Hasilnya kelebihan satu kelompok."),
   "a-1": ("", "Kalikan lagi dengan $#b#$. Masih kurang berapa dari $#a*b#$?")},
  steps=[S("Cari pasangan", r"#b#\times#a#=#a*b#", skill="a_mulfact", a="a", l=r"\text{Banyak kelompok} =",
           ask="Berapa kali $#b#$ menghasilkan $#a*b#$?", why="Setiap kelompok berisi $#b#$, jadi jumlah kelompok adalah faktor yang dicari."),
         S("Baca hasil bagi", r"#a*b#\div#b#=#a#", a="a", l=r"#a*b#\div#b# =",
           ask="Berapa kelompok yang bisa dibentuk?", why="Perkalian tadi memakai semua $#a*b#$ satuan tanpa sisa.")],
  a="4..9", b="6..9")

node("a_mulmulti", "Perkalian bersusun", "Multi-digit multiplication", "a_mulfact a_add", 1.0)
lesson("Pecah satu faktor menjadi puluhan dan satuan. Kalikan masing-masing dengan faktor yang lain, lalu jumlahkan hasilnya.",
       r"23\times6=20\times6+3\times6",
       trap="Angka $2$ pada $23$ menyumbang $20$ kali faktor kedua.")
q(r"Hitung $#a# \times #b#$", "a*b",
  {"(floor(a/10)+a%10)*b": ("a_place", "Angka $#floor(a/10)#$ menempati puluhan. Berapa nilainya sebelum dikalikan?"),
   "floor(a/10)*10*b": ("", "Bagian puluhan sudah dihitung. Berapa hasil kali untuk bagian satuannya?")},
  work=work(vals={r"#a%10#\times#b#": "(a%10)*b", r"#floor(a/10)*10#\times#b#": "floor(a/10)*10*b", "#floor(a/10)*10*b#+#(a%10)*b#": "a*b"}),
  steps=[S("Kalikan satuan", r"#a%10#\times#b#=#(a%10)*b#", a="(a%10)*b", l=r"#a%10#\times#b# =",
           ask="Berapa hasil kali angka satuan $#a#$ dengan $#b#$?", why="Ada $#a%10#$ kelompok di luar puluhan penuh."),
         S("Kalikan puluhan", r"#floor(a/10)*10#\times#b#=#floor(a/10)*b#\times10=#floor(a/10)*10*b#", a="floor(a/10)*10*b", l=r"#floor(a/10)*10#\times#b# =",
           ask="Berapa hasil kali bagian puluhan dengan $#b#$?", why=r"Hitung $#floor(a/10)#\times#b#$ dalam puluhan, lalu ubah ke satuan."),
         S("Jumlahkan", "#floor(a/10)*10*b#+#(a%10)*b#=#a*b#", skill="a_add", a="a*b", l="#floor(a/10)*10*b#+#(a%10)*b# =",
           ask="Berapa jumlah kedua hasil kali?", why="Kedua bagian bersama-sama mencakup semua $#a#$ kelompok.")],
  a="12..69", b=[6, 7, 8, 12, 13, 14, 15, 21], where="a%10>1")

node("a_divlong", "Pembagian bersusun dan sisa", "Long division and remainders", "a_divfact a_sub a_mulmulti", 1.2)
lesson("Ambil sebanyak mungkin kelompok utuh, mulai dari kelipatan besar. Bagi lagi sisanya sampai tak cukup untuk satu kelompok.",
       r"n=bq+r,\quad 0\le r<b",
       trap="Hasil bagi $q$ menghitung kelompok. Sisa $r$ menghitung yang belum masuk kelompok.")
q(r"Hitung $#a*b# \div #b#$", "a",
  {"10*a": ("", "Coba kalikan kembali dengan $#b#$. Apakah ada kelebihan satu nol?"),
   "floor(a/10)*10": ("", "Puluhannya sudah sesuai. Setelah dikalikan kembali, berapa yang masih tersisa untuk dibagi?")},
  work=work(vals={r"\text{Kelompok awal}": "floor(a/10)*10", "#a*b#-#floor(a/10)*10*b#": "(a%10)*b", r"#(a%10)*b#\div#b#": "a%10", "#floor(a/10)*10#+#a%10#": "a"}),
  steps=[S("Ambil puluhan", r"#floor(a/10)*10#\times#b#=#floor(a/10)*10*b#", a="floor(a/10)*10", l=r"\text{Kelompok awal} =",
           ask="Berapa puluhan kelompok penuh yang muat dalam $#a*b#$?", why="Setiap sepuluh kelompok memakai $#10*b#$ satuan. Ada $#floor(a/10)#$ puluhan kelompok."),
         S("Cari sisa", "#a*b#-#floor(a/10)*10*b#=#(a%10)*b#", skill="a_sub", a="(a%10)*b", l="#a*b#-#floor(a/10)*10*b# =",
           ask="Berapa yang belum terbagi?", why="Kurangi jumlah awal dengan isi kelompok yang sudah diambil."),
         S("Bagi sisa", r"#(a%10)*b#\div#b#=#a%10#", skill="a_divfact", a="a%10", l=r"#(a%10)*b#\div#b# =",
           ask="Masih bisa dibuat berapa kelompok?", why="Sisa sementara masih cukup untuk dibagi lagi."),
         S("Gabungkan", "#floor(a/10)*10#+#a%10#=#a#", skill="a_add", a="a", l="#floor(a/10)*10#+#a%10# =",
           ask="Berapa kelompok seluruhnya?", why="Kelompok awal dan tambahan sama-sama berisi $#b#$ satuan.")],
  a="13..125", b=[4, 6, 7, 8, 9, 12], where="a%10>0 and a*b<1000")
q(r"Berapa sisa pembagian $#n#$ oleh $#b#$?", "n - b*floor(n/b)",
  {"floor(n/b)": ("", "Itu banyak kelompok utuh. Berapa satuan yang tidak masuk kelompok?"),
   "n-n%b": ("", "Itu isi semua kelompok utuh. Berapa yang tersisa dari $#n#$?")},
  steps=[S("Cari kelipatan", r"#floor(n/b)#\times#b#=#n-n%b#", skill="a_mulmulti", a="n-n%b", l=r"#floor(n/b)#\times#b# =",
           ask="Berapa kelipatan terbesar dari $#b#$ yang tidak melebihi $#n#$?", why="Satu kelompok lagi perlu $#n-n%b+b#$ satuan seluruhnya."),
         S("Hitung sisa", "#n#-#n-n%b#=#n%b#", skill="a_sub", a="n - b*floor(n/b)", l="#n#-#n-n%b# =",
           ask="Berapa yang belum masuk kelompok?", why="Sisanya harus lebih kecil dari $#b#$ agar tak ada kelompok utuh yang terlewat.")],
  n="40..99", b=[6, 7, 8, 9], where="n%b!=0")

node("a_equals", "Arti tanda sama dengan", "What the equals sign means", "a_add", 0.8)
lesson("Tanda $=$ menyatakan bahwa kedua ruas bernilai sama. Kalau ada beberapa tanda $=$ berurutan, semua bentuk yang dihubungkan harus senilai.",
       "8+5=10+3=13",
       trap="Untuk memulai hitungan baru yang mengubah nilai, tulis di baris baru.")
q(r"Isi titik-titik: $#a# + #b# = \ldots + #c#$", "a+b-c",
  {"a+b": ("", "Itu nilai ruas kiri. Kalau masih ditambah $#c#$, apakah nilainya tetap sama?"),
   "a+b+c": ("", "Coba masukkan jawabanmu ke ruas kanan. Apakah jumlahnya sama dengan $#a+b#$?")},
  steps=[S("Hitung ruas kiri", "#a#+#b#=#a+b#", skill="a_add", a="a+b", l="#a#+#b# =",
           ask="Berapa nilai yang harus dicapai ruas kanan?", why="Tanda sama dengan menetapkan nilai yang sama untuk kedua ruas."),
         S("Cari yang kurang", "#a+b#-#c#=#a+b-c#", skill="a_sub", a="a+b-c", l="#a+b#-#c# =",
           ask="Bilangan apa yang ditambah $#c#$ menghasilkan $#a+b#$?", why="Kurangi jumlah dengan bagian yang sudah diketahui. Cek dengan menjumlahkan keduanya kembali.")],
  a="6..9", b="4..8", c="2..5", where="c!=b and c!=a")
mc(r"Seseorang menulis $#a# + #b# = #a+b# \times 2 = #2*(a+b)#$. Apakah penulisan ini benar?",
   r"Salah, karena $#a# + #b#$ tidak sama dengan $#2*(a+b)#$",
   [(r"Benar, karena hasil akhirnya tepat", "", "Perkalian terakhir memang benar. Coba periksa tanda sama dengan yang pertama."),
    (r"Benar, karena $=$ berarti langkah berikutnya", "", "Kalau semua tanda $=$ benar, apakah bagian pertama dan terakhir senilai?"),
    (r"Salah, karena seharusnya $#a+b+2#$", "", "Mengalikan dengan $2$ berarti menggandakan nilai. Apakah itu sama dengan menambah $2$?")],
   steps=[S("Hitung bagian pertama", "#a#+#b#=#a+b#", skill="a_add", a="a+b", l="#a#+#b# =",
            ask="Berapa nilai sebelum tanda sama dengan pertama?", why="Nilai ini harus tetap sama di sepanjang rangkaian."),
          S("Periksa bagian tengah", r"#a+b#\times2=#2*(a+b)#", skill="a_mulfact", a="2*(a+b)", l=r"#a+b#\times2 =",
            ask="Berapa nilai di antara kedua tanda sama dengan?", why="Faktor $2$ membuat nilainya dua kali jumlah semula."),
          S("Bandingkan", r"#a+b#\ne#2*(a+b)#",
            ask="Apakah tanda sama dengan pertama berlaku?", why="Hitungan kedua bisa ditulis di baris tersendiri agar kedua nilai berbeda ini tidak dihubungkan dengan tanda $=$.")],
   a="3..7", b="4..8")

node("a_props", "Sifat komutatif, asosiatif, dan distributif", "Commutative, associative, distributive", "a_mulfact a_add a_sub", 1.2)
lesson("Pada penjumlahan atau perkalian, kamu boleh menukar urutan dan mengubah pengelompokan. Kalau satu faktor mengalikan jumlah, setiap suku mendapat faktor itu.",
       "a(b+c)=ab+ac",
       trap="Mengubah urutan atau letak kurung pada pengurangan dan pembagian bisa mengubah hasil.")
mc(r"Mana yang sama dengan $#a# \times (#b# + #c#)$?", r"$#a# \times #b# + #a# \times #c#$",
   [(r"$#a# \times #b# + #c#$", "", "Suku pertama sudah dikali $#a#$. Bagaimana dengan $#c#$?"),
    (r"$#a# + #b# \times #c#$", "", "Di dalam kurung, $#b#$ dan $#c#$ dijumlahkan. Dari mana perkalian keduanya?"),
    (r"$(#a# + #b#) \times (#a# + #c#)$", "", r"Coba hitung kedua kurung itu. Apakah hasil kalinya sama dengan $#a#\times#b+c#$?")],
   steps=[S("Pisahkan kelompok", r"#a#\times(#b#+#c#)",
            ask="Ada berapa kelompok yang masing-masing berisi $#b#$ dan $#c#$?", why="Setiap kelompok memuat dua bagian. Kita bisa menghitung tiap jenis bagian secara terpisah."),
          S("Hitung kedua bagian", r"#a#\times#b#+#a#\times#c#",
            ask="Berapa kali masing-masing bagian dihitung?", why="Ada $#a#$ salinan dari setiap bagian, sehingga kedua suku mendapat pengali yang sama.")],
   a="3..9", b="3..9", c="2..9", where="b!=c and a*b+c!=a*(b+c) and len({a*(b+c),a*b+c,a+b*c,(a+b)*(a+c)})==4")
mc(r"Mana yang benar?", r"$#a# \times #b# = #b# \times #a#$",
   [(r"$#a# - #b# = #b# - #a#$", "", "Yang pertama positif. Apa tanda hasilnya kalau urutan kedua bilangan dibalik?"),
    (r"$#a# \div #b# = #b# \div #a#$", "", "Bandingkan kedua hasil bagi dengan $1$. Apakah keduanya lebih besar dari $1$?"),
    (r"$#a# - (#b# - #c#) = (#a# - #b#) - #c#$", "", "Di kiri, yang dikurangkan hanya $#b-c#$. Di kanan, total yang dikurangkan $#b+c#$.")],
   msg="Susun benda dalam $#a#$ baris dan $#b#$ kolom, lalu putar susunannya seperempat putaran. Jumlah benda tetap sama.",
   a="6..12", b="3..5", c="1..2")

node("a_order", "Urutan operasi hitung", "Order of operations", "a_mulfact a_divfact a_sub", 1.2)
lesson("Kerjakan isi kurung lebih dulu, lalu pangkat. Kerjakan kali dan bagi dari kiri ke kanan, baru tambah dan kurang dari kiri ke kanan.",
       r"12\div3\times2=4\times2=8",
       trap="Kali dan bagi setara. Urutannya mengikuti letaknya.")
q(r"Hitung $#a# + #b# \times #c#$", "a+b*c",
  {"(a+b)*c": ("", "Kalau $#a#$ dan $#b#$ dijumlahkan dulu, di mana harus ada tanda kurung?")},
  steps=[S("Kalikan", r"#b#\times#c#=#b*c#", skill="a_mulfact", a="b*c", l=r"#b#\times#c# =",
           ask="Operasi mana yang membentuk suku kedua?", why="Tanpa kurung, perkalian mengikat $#b#$ dan $#c#$ menjadi satu suku."),
         S("Jumlahkan", "#a#+#b*c#=#a+b*c#", skill="a_add", a="a+b*c", l="#a#+#b*c# =",
           ask="Berapa jumlah kedua suku?", why="Hanya hasil kali tadi yang ditambahkan ke $#a#$.")],
  a="3..9", b="3..6", c="4..8")
q(r"Hitung $#a*b*c# \div #b# \times #c#$", "a*c*c",
  {"a": ("", r"Hasil itu cocok jika pembaginya $(#b#\times#c#)$. Apakah ada kurung seperti itu?")},
  steps=[S("Bagi dari kiri", r"#a*b*c#\div#b#=#a*c#", skill="a_divlong", a="a*c", l=r"#a*b*c#\div#b# =",
           ask="Operasi setara mana yang muncul lebih dulu?", why="Tanda bagi muncul sebelum tanda kali, jadi pembaginya hanya $#b#$."),
         S("Kalikan hasil", r"#a*c#\times#c#=#a*c*c#", skill="a_mulmulti", a="a*c*c", l=r"#a*c#\times#c# =",
           ask="Apa yang dikalikan dengan $#c#$?", why="Tanda kali berlaku pada hasil pembagian di sebelah kirinya.")],
  a="2..5", b="3..6", c="2..4")
q(r"Hitung $#a# - (#b# - #c#)$", "a-b+c",
  {"a-b-c": ("", "Cek isi kurung. Yang dikurangkan dari $#a#$ lebih kecil atau lebih besar dari $#b#$?")},
  steps=[S("Hitung isi kurung", "#b#-#c#=#b-c#", skill="a_sub", a="b-c", l="#b#-#c# =",
           ask="Berapa nilai yang akan dikurangkan?", why="Kurung menjadikan selisih ini satu bilangan."),
         S("Kurangkan", "#a#-#b-c#=#a-b+c#", skill="a_sub", a="a-b+c", l="#a#-#b-c# =",
           ask="Berapa hasilnya setelah isi kurung diganti nilainya?", why="Mengurangi $#b-c#$ sama dengan mengurangi $#b#$ lalu mengembalikan $#c#$.")],
  a="15..20", b="7..10", c="2..5")

node("a_zero", "Nol dalam perkalian dan pembagian", "Zero in multiplication and division", "a_divfact", 1.1)
lesson("Untuk mengecek pembagian, kalikan hasil bagi dengan pembaginya. Kalau pembaginya nol, hasil kali ini selalu nol, jadi tidak ada hasil bagi yang unik.",
       r"\frac0b=0\quad(b\ne0),\qquad\frac a0\ \text{tidak terdefinisi}",
       trap=r"Bahkan $0/0$ tidak punya satu jawaban tertentu. Semua bilangan memenuhi $0\times x=0$.")
mc(r"Berapa $\dfrac{#a#}{0}$?", "Tidak terdefinisi",
   [("$0$", "", r"Coba cek dengan perkalian. Apakah $0\times0=#a#$?"),
    ("$#a#$", "", r"Berapa hasil $#a#\times0$?"),
    ("$1$", "", "Hasil bagi $1$ cocok untuk dua bilangan sama yang bukan nol. Apakah itu terjadi di sini?")],
   steps=[S("Uji hasil bagi", r"0\times x=#a#", skill="a_divfact",
            ask="Persamaan apa yang harus dipenuhi hasil bagi $x$?", why="Pembagi dikali hasil bagi harus mengembalikan bilangan yang dibagi."),
          S("Periksa kemungkinan", r"0\times x=0\ne#a#",
            ask="Adakah nilai $x$ yang memenuhi persamaan itu?", why="Sebanyak apa pun kelompok berisi nol, totalnya tetap nol. Jadi pembagian ini tidak terdefinisi.")],
   a="2..20")
mc(r"Berapa $\dfrac{0}{#a#}$?", "$0$",
   [("Tidak terdefinisi", "", "Periksa letak nol. Bilangan mana yang menjadi pembagi?"),
    ("$#a#$", "", "Kalikan jawabanmu dengan $#a#$. Apakah hasilnya nol?"),
    ("$1$", "", "Kalau hasilnya $1$, pembilang dan penyebut harus sama. Cek keduanya.")],
   msg="Hanya $0$ yang jika dikalikan dengan $#a#$ menghasilkan $0$.",
   a="2..20")

node("a_estimate", "Memperkirakan hasil hitungan", "Estimating results", "a_round a_mulmulti", 1.4)
lesson("Ganti tiap faktor dengan bilangan dekat yang mudah dikalikan. Gunakan hasilnya untuk menaksir besar jawaban.",
       r"49\times21\approx50\times20=1\,000",
       trap="Kalau kedua faktor berupa puluhan, hasil kali angka puluhannya masih perlu dikali seratus.")
mc(r"Tanpa menghitung persis, $#a# \times #b#$ paling dekat dengan bilangan mana?", "$#r#$",
   [("$#r/10#$", "", "Cek jumlah nol. Dua faktor puluhan menyumbang berapa faktor $10$?"),
    ("$#r*10#$", "", "Ada berapa faktor $10$ dari kedua pembulatan ke puluhan?"),
    ("$#r*2#$", "", "Coba bulatkan masing-masing ke puluhan terdekat. Perlukah hasil kalinya digandakan?")],
   steps=[S("Bulatkan keduanya", r"#a#\approx#A#,\quad #b#\approx#B#", skill="a_round",
            ask="Puluhan mana yang paling dekat dengan masing-masing faktor?", why="Perubahan kecil pada kedua faktor ini cukup untuk memudahkan perkalian."),
          S("Kalikan puluhan", r"#A/10#\times#B/10#=#r/100#", skill="a_mulmulti", a="r/100", l=r"#A/10#\times#B/10# =",
            ask="Berapa hasil kali banyaknya puluhan?", why="Setiap pasangan puluhan menyumbang seratus satuan."),
          S("Kembalikan skalanya", r"#A#\times#B#=#r#",
            ask="Pilihan mana yang sesuai dengan taksiran itu?", why="Kedua faktor tadi masing-masing dibagi sepuluh, jadi hasil kalinya perlu dikali seratus.")],
   a=[49, 51, 61, 79, 98, 102, 198, 302, 397], b=[19, 21, 39, 41, 52, 68], let={"A": "10*floor((a+5)/10)", "B": "10*floor((b+5)/10)", "r": "floor(a/10+Rational(1,2))*10*floor(b/10+Rational(1,2))*10"})

# ---------- faktor ----------
node("a_factors", "Faktor dan kelipatan", "Factors and multiples", "a_divfact", 1.2)
lesson("Kalau dua bilangan bulat positif dikalikan, masing-masing adalah faktor dari hasilnya. Hasilnya adalah kelipatan keduanya.",
       r"4\times6=24,\qquad24\div4=6",
       trap="Kelipatan bisa lebih besar dari bilangan asal. Faktor positifnya paling besar sama dengan bilangan itu.")
mc(r"Mana yang merupakan faktor dari $#n#$?", "$#a#$",
   [("$#n*2#$", "", "Ini dua kali $#n#$. Kamu mencari bilangan yang membagi $#n#$ tanpa sisa."),
    ("$#a+1#$", "", "Coba bagi $#n#$ dengan $#a+1#$. Sisanya $#n%(a+1)#$."),
    ("$#n+a#$", "", "Bilangan ini sudah lebih besar dari $#n#$. Mungkinkah ini faktor positifnya?")],
   steps=[S("Cari pasangan", r"#a#\times#m#=#n#", skill="a_mulmulti", a="n", l=r"#a#\times#m# =",
            ask="Pasangan bilangan bulat mana yang hasil kalinya $#n#$?", why="Salah satu faktor bisa ditemukan dengan mencoba perkalian yang menghasilkan $#n#$."),
          S("Cek pembagian", r"#n#\div#a#=#m#",
            ask="Pilihan mana yang membagi $#n#$ tanpa sisa?", why="Hasil baginya bilangan bulat, jadi $#a#$ merupakan faktor $#n#$.")],
   a="4..9", m=[5, 6, 7, 8, 9, 11], let={"n": "a*m"}, where="(a*m)%(a+1)!=0")

node("a_divis", "Ciri habis dibagi 2, 3, 5, 9, 10", "Divisibility tests", "a_factors", 1.4)
lesson("Untuk $2$, $5$, atau $10$, cukup periksa satuannya. Untuk $3$ atau $9$, jumlahkan semua angka. Setiap puluhan, ratusan, dan seterusnya bersisa satu jika dibagi $3$ atau $9$.",
       r"342\to3+4+2=9",
       trap="Habis dibagi $3$ belum tentu habis dibagi $9$. Contohnya $12$.")
mc(r"Bilangan mana yang habis dibagi $3$?", "$#3*a#$",
   [("$#3*a+1#$", "", "Bilangan ini satu lebihnya dari $#3*a#$, kelipatan $3$."),
    ("$#3*a+2#$", "", "Tambahkan satu. Kalau hasilnya kelipatan $3$, apakah bilangan semula juga kelipatan $3$?"),
    ("$#3*a-2#$", "", "Coba jumlahkan angkanya. Jumlahnya bersisa satu saat dibagi $3$.")],
   steps=[S("Jumlahkan angka", "#floor(3*a/100)#+#floor(3*a/10)%10#+#3*a%10#=#D#", skill="a_add", a="D", l="#floor(3*a/100)#+#floor(3*a/10)%10#+#3*a%10# =",
            ask="Berapa jumlah angka pada $#3*a#$?", why="Mengganti setiap ratusan dan puluhan dengan satu satuan hanya membuang kelipatan $3$."),
          S("Uji jumlah", r"#D#=3\times#D/3#",
            ask="Apakah jumlahnya kelipatan $3$?", why="Jumlah angkanya habis dibagi $3$, jadi $#3*a#$ juga habis dibagi $3$.")],
   let={"D": "floor(3*a/100)+floor(3*a/10)%10+(3*a)%10"}, a="41..330")
mc(r"Bilangan mana yang habis dibagi $9$?", "$#9*a#$",
   [("$#9*a+3#$", "", "Kelipatan $3$ ini berjarak $3$ dari $#9*a#$. Kelipatan $9$ berikutnya berjarak berapa?"),
    ("$#9*a-3#$", "", "Kalau ditambah $3$ hasilnya kelipatan $9$. Mungkinkah keduanya kelipatan $9$?"),
    ("$#10*a+9#$", "", "Angka terakhir $9$ saja belum cukup. Jumlahkan semua angkanya.")],
   steps=[S("Jumlahkan angka", "#floor(9*a/100)#+#floor(9*a/10)%10#+#9*a%10#=#D#", skill="a_add", a="D", l="#floor(9*a/100)#+#floor(9*a/10)%10#+#9*a%10# =",
            ask="Berapa jumlah angka pada $#9*a#$?", why="Selisih antara bilangan dan jumlah angkanya selalu kelipatan $9$."),
          S("Uji jumlah", r"#D#=9\times#D/9#",
            ask="Apakah jumlah itu kelipatan $9$?", why="Jumlah angkanya habis dibagi $9$, jadi $#9*a#$ juga habis dibagi $9$.")],
   let={"D": "floor(9*a/100)+floor(9*a/10)%10+(9*a)%10"}, a="14..99", where="a%9!=0")

node("a_prime", "Bilangan prima", "Prime numbers", "a_factors", 1.3)
lesson("Bilangan prima punya tepat dua faktor positif, yaitu satu dan dirinya sendiri. Untuk menyingkirkan satu pilihan, cukup temukan satu faktor lain.",
       r"13=1\times13,\qquad15=3\times5",
       trap="Bilangan $1$ hanya punya satu faktor positif.")
mc(r"Mana yang merupakan bilangan prima?", "$#p#$",
   [("$#a#$", "", "Coba bagi $#a#$ dengan $3$. Hasilnya $#a/3#$."),
    ("$#b#$", "", r"Cek pasangan $#F#\times#b/F#$. Apakah ada faktor selain $1$ dan bilangan itu sendiri?"),
    ("$1$", "", "Pada $1$, satu dan bilangan itu sendiri adalah faktor yang sama.")],
   steps=[S("Cari faktor lain", r"#a#=3\times#a/3#,\quad#b#=#F#\times#b/F#", skill="a_factors",
            ask="Mana yang bisa ditulis sebagai hasil kali dua bilangan bulat lebih dari satu?", why="Setiap pasangan ini menunjukkan faktor tambahan, jadi kedua bilangan itu bukan prima."),
          S("Periksa kandidat", r"#p#=1\times#p#",
            ask="Selain $1$ dan $#p#$, adakah faktor positif lain?", why="Tak satu pun dari $2,3,5,7$ membagi $#p#$. Dua faktor yang keduanya minimal $9$ akan menghasilkan setidaknya $81$.")],
   let={"F": "3 if b%3==0 else 7"}, p=[13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73], a=[21, 27, 33, 39, 63, 69], b=[49, 51, 57, 77, 87, 91])

node("a_primefac", "Faktorisasi prima", "Prime factorisation", "a_prime a_divlong", 1.6)
lesson("Bagi berulang kali dengan faktor prima sampai yang tersisa juga prima. Pangkat mencatat berapa kali faktor yang sama muncul.",
       r"72=2\times2\times2\times3\times3=2^3\times3^2",
       trap="Hasil kali bisa tepat meski faktornya belum semua prima.")
mc(r"Faktorisasi prima dari $#n#$ adalah", r"$2^{#a#} \times 3^{#b#} \times #c#$",
   [(r"$2^{#b+2#} \times 3^{#a#} \times #c#$", "", "Hitung berapa kali $#n#$ bisa dibagi $2$ berturut-turut sebelum hasilnya ganjil."),
    (r"$#2**a# \times #3**b*c#$", "", "Hasil kalinya sudah sesuai. Apakah $#2**a#$ sendiri prima?"),
    (r"$2 \times 3 \times #c#$", "", "Jenis faktor primanya sudah sesuai. Cek berapa kali setiap faktor muncul.")],
   steps=[S("Keluarkan faktor dua", r"#n#\div#2**a#=#3**b*c#", skill="a_divlong", a="3**b*c", l=r"#n#\div#2**a# =",
            ask="Berapa kali bisa dibagi dua berturut-turut?", why="Pembagian dengan $#2**a#=2^{#a#}$ mewakili $#a#$ kali pembagian dengan $2$. Sisanya berupa bilangan ganjil."),
          S("Keluarkan faktor tiga", r"#3**b*c#\div#3**b#=#c#", skill="a_divlong", a="c", l=r"#3**b*c#\div#3**b# =",
            ask="Berapa kali hasil tadi bisa dibagi tiga?", why="Membagi dengan $#3**b#=3^{#b#}$ menyisakan $#c#$, yang sudah prima."),
          S("Catat pengulangan", r"#n#=2^{#a#}\times3^{#b#}\times#c#",
            ask="Bagaimana menulis semua faktor beserta banyaknya?", why="Perkalian mengembalikan setiap faktor yang tadi dikeluarkan.")],
   a=[2, 3, 4], b=[2, 3], c=[5, 7, 11, 13], let={"n": "2**a*3**b*c"}, where="a!=b and 2**a*3**b*c<1200")

node("a_gcf", "Faktor persekutuan terbesar (FPB)", "Greatest common factor", "a_factors", 1.5, "a_lcm")
lesson("Cari bilangan terbesar yang membagi kedua bilangan tanpa sisa. Sesudah dibagi FPB, kedua hasil bagi hanya punya satu faktor bersama, yaitu $1$.",
       r"\operatorname{FPB}(12,18)=6",
       trap="Faktor bersama belum tentu yang terbesar. Cek apakah kedua hasil bagi masih bisa dibagi lagi dengan faktor yang sama.")
q(r"Tentukan FPB dari $#a*g#$ dan $#b*g#$.", "g",
  {"a*b*g": ("a_lcm", "Itu kelipatan bersama terkecil. Apakah bilangan itu bisa membagi $#a*g#$ tanpa sisa?"),
   "a*g": ("", "Bilangan yang lebih kecil hanya bisa menjadi FPB kalau membagi bilangan yang lebih besar tanpa sisa.")},
  steps=[S("Cari faktor bersama", r"#a*g#=#a#\times#g#,\quad#b*g#=#b#\times#g#", skill="a_factors",
           ask="Faktor apa yang muncul di kedua perkalian?", why="Cari pasangan faktor dari bilangan yang lebih kecil, lalu uji mana yang juga membagi bilangan kedua."),
         S("Cek hasil bagi", r"\operatorname{FPB}(#a*g#,#b*g#)=#g#", a="g", l=r"\operatorname{FPB}(#a*g#,#b*g#) =",
           ask="Apakah $#a#$ dan $#b#$ masih punya faktor bersama selain satu?", why="Sesudah faktor $#g#$ dikeluarkan, tak ada lagi faktor bersama selain satu.")],
  a="2..5", b="3..7", g="4..12", where="a<b and gcd(a,b)==1 and b*g<=70")

node("a_lcm", "Kelipatan persekutuan terkecil (KPK)", "Least common multiple", "a_factors", 1.5, "a_gcf")
lesson("Mulai dari kelipatan bilangan yang lebih besar. Berhenti pada kelipatan positif pertama yang juga habis dibagi bilangan satunya.",
       r"\operatorname{KPK}(6,8)=24",
       trap="Mengalikan kedua bilangan bisa menghitung faktor bersama dua kali.")
q(r"Tentukan KPK dari $#a*g#$ dan $#b*g#$.", "a*b*g",
  {"g": ("a_gcf", "Itu faktor bersama terbesar. KPK harus bisa dibagi oleh kedua bilangan."),
   "a*b*g*g": ("", "Hasil kali ini kelipatan bersama. Coba bagi dengan faktor bersama $#g#$. Apakah masih kelipatan keduanya?")},
  steps=[S("Keluarkan faktor bersama", r"#a*g#=#g#\times#a#,\quad#b*g#=#g#\times#b#", skill="a_factors",
           ask="Faktor apa yang sama pada kedua bilangan?", why="Setelah $#g#$ dikeluarkan, $#a#$ dan $#b#$ tidak punya faktor bersama selain satu."),
         S("Lengkapi faktor", r"#b*g#\times#a#=#a*b*g#", a="a*b*g", l=r"#b*g#\times#a# =",
           ask="Berapa pengali positif terkecil agar $#b*g#$ habis dibagi $#a*g#$?", why="Faktor $#g#$ sudah ada. Karena $#b#$ tidak berbagi faktor prima dengan $#a#$, seluruh faktor $#a#$ masih diperlukan.")],
  a="2..4", b="3..7", g="2..6", where="a<b and gcd(a,b)==1 and a*b*g<=100")

# ---------- bilangan negatif ----------
node("a_neg_order", "Bilangan negatif pada garis bilangan", "Negative numbers on the number line", "a_compare", 1.3)
lesson("Nilai bertambah ke kanan pada garis bilangan. Di sebelah kiri nol, makin jauh dari nol berarti makin kecil.",
       "-4<-1<0", fig=numline(lo=-5, hi=2, pts=[(-4, "A"), (-1, "B")]),
       trap="Jarak $-4$ dari nol lebih besar daripada jarak $-1$, tetapi letak $-4$ lebih ke kiri.")
mc(r"Mana yang paling kecil?", "$-#c#$",
   [("$-#a#$", "", "Mana yang lebih jauh ke kiri dari nol, $-#a#$ atau $-#c#$?"),
    ("$#c+a#$", "", "Bilangan ini di kanan nol. Adakah pilihan di kiri nol?"),
    ("$0$", "", "Periksa dua bilangan bertanda negatif. Di sisi mana letaknya terhadap nol?")],
   steps=[S("Pilih sisi kiri", r"-#a#<0,\quad-#c#<0",
            ask="Bilangan mana saja yang berada di kiri nol?", why="Bilangan negatif lebih kecil dari nol dan dari semua bilangan positif."),
          S("Bandingkan jarak", "-#c#<-#a#",
            ask="Mana yang lebih jauh ke kiri?", why="Karena $#c#>#a#$, titik $-#c#$ lebih jauh ke kiri.")],
   a="1..6", c="7..40")
mc(r"Titik $P$ berada di bilangan berapa?", "$#a#$",
   [("$#a+1#$", "", "Cek satu selang lagi ke kiri dari jawabanmu."),
    ("$#-a#$", "", "Titiknya di kiri nol. Apa tanda bilangannya?"),
    ("$#a-1#$", "", "Cek satu selang lagi ke kanan dari jawabanmu.")],
   steps=[S("Baca skala", "1-0=1", skill="a_sub", a="1", l="1-0 =",
            ask="Berapa nilai satu selang pada garis itu?", why="Tanda $0$ dan $1$ bersebelahan, jadi jarak antartanda mewakili satu satuan."),
          S("Hitung ke kiri", "0-#-a#=#a#",
            ask="Ada berapa selang dari nol ke $P$, dan ke arah mana?", why="Dari nol ke $P$ ada $#-a#$ selang ke kiri. Hitung selangnya tanpa menghitung titik awal.")],
   fig=lambda p: numline(pts=[(p["a"], "P")], labels=False, step=1, lo=int(p["l"]), hi=int(p["l"]) + 10).replace("</svg>", "".join(f'<text x="{16 + (k - int(p["l"])) * 24.8:.1f}" y="46" text-anchor="middle">{k}</text>' for k in (0, 1)) + "</svg>"), a="-7..-1", l=[-8, -7, -6, -5], where="a>=l")

node("a_neg_add", "Menjumlahkan bilangan negatif", "Adding negative numbers", "a_neg_order a_sub", 1.6)
lesson("Dari bilangan pertama, bergeraklah ke kanan saat menambah bilangan positif dan ke kiri saat menambah bilangan negatif. Dua langkah yang berlawanan arah saling meniadakan.",
       r"-5+3=-2,\quad-5+(-3)=-8", fig=numline(lo=-8, hi=0, pts=[(-8, "−3 ←"), (-5, "Awal"), (-2, "→ +3")]),
       trap="Tanda tambah memberi tahu operasinya. Tanda bilangan kedua menentukan arah geraknya.")
q(r"Hitung $-#a# + #b#$", "b-a",
  {"-(a+b)": ("", "Dari $-#a#$ kamu bergerak ke kiri. Ke arah mana kalau menambah bilangan positif?"),
   "a-b": ("", "Jarak dari nol sudah sesuai. Apakah $#b#$ langkah ke kanan cukup untuk melewati nol?"),
   "a+b": ("", "Coba mulai di $-#a#$, di sebelah kiri nol. Berapa langkah yang diperlukan untuk sampai ke nol?")},
  steps=[S("Cari sisa jarak", "#a#-#b#=#a-b#", skill="a_sub", a="a-b", l="#a#-#b# =",
           ask="Setelah bergerak $#b#$ satuan ke kanan, berapa jarak ke nol?", why="Setiap langkah ke kanan meniadakan satu langkah ke kiri sampai mencapai nol."),
         S("Tentukan sisi", "-#a#+#b#=-#a-b#", skill="a_neg_order", a="b-a", l="-#a#+#b# =",
           ask="Di sisi mana kamu berhenti?", why="Karena $#b#<#a#$, titik akhir masih di kiri nol.")],
  a="8..17", b="3..9", where="a!=b and a>b")
q(r"Hitung $-#a# + (-#b#)$", "-a-b",
  {"b-a": ("", "Itu hasil jika bergerak ke kanan. Periksa tanda bilangan di dalam kurung."),
   "a+b": ("", "Jaraknya sudah sesuai. Di sisi mana kedua gerakan berakhir?")},
  steps=[S("Gabungkan jarak", "#a#+#b#=#a+b#", skill="a_add", a="a+b", l="#a#+#b# =",
           ask="Berapa jarak total jika kedua gerakan ke kiri?", why="Gerakan searah membuat jaraknya dari nol bertambah."),
         S("Tentukan tanda", "-#a#+(-#b#)=-#a+b#", skill="a_neg_order", a="-a-b", l="-#a#+(-#b#) =",
           ask="Apa tanda posisi akhirnya?", why="Kedua gerakan membawa titik ke kiri dari nol.")],
  a="6..16", b="3..9", where="a!=b")

node("a_neg_sub", "Mengurangkan bilangan negatif", "Subtracting with negatives", "a_neg_add", 1.8)
lesson("Pengurangan membatalkan penjumlahan. Menambah $-3$ menggeser titik tiga satuan ke kiri, jadi mengurangi $-3$ menggesernya tiga satuan ke kanan.",
       "a-b=a+(-b)", ex=2, fig=numline(lo=-5, hi=1, ivs=[(-4, -1, True, True)], pts=[(-4, "Awal"), (-1, "→")]),
       trap="Pada $-16-9$, yang dikurangkan adalah $9$ positif. Dari $-16$ bergeraklah makin ke kiri.")
q(r"Hitung $-#a# - #b#$", "-a-b",
  {"b-a": ("a_neg_add", "Itu hasil menambah $#b#$. Kalau mengurangi $#b#$, apakah hasilnya bisa lebih dekat ke nol?"),
   "a+b": ("", "Jaraknya sudah sesuai. Mulai dari $-#a#$ lalu bergerak ke kiri, di sisi mana kamu berhenti?"),
   "a-b": ("a_neg_add", "Periksa tanda awal. Kamu mulai di $-#a#$ atau $#a#$?")},
  work=work(vals={r"\text{Perubahan}": "-b", "#a#+#b#": "a+b", "-#a#-#b#": "-a-b"}),
  steps=[S("Balik arah", "-#a#-#b#=-#a#+(-#b#)", a="-b", l=r"\text{Perubahan} =",
           ask="Bilangan apa yang bisa ditambahkan sebagai ganti mengurangi $#b#$?", why="Untuk membatalkan gerakan ke kanan sejauh $#b#$, bergeraklah sejauh itu ke kiri."),
         S("Jumlahkan jarak", "#a#+#b#=#a+b#", skill="a_add", a="a+b", l="#a#+#b# =",
           ask="Berapa jarak akhir dari nol?", why="Titik awal sudah di kiri nol dan gerakannya makin ke kiri."),
         S("Beri tanda", "-#a#-#b#=-#a+b#", skill="a_neg_add", a="-a-b", l="-#a#-#b# =",
           ask="Apa nilai titik akhirnya?", why="Semua titik di kiri nol bernilai negatif.")],
  a="11..18", b="4..9")
q(r"Hitung $#a# - (-#b#)$", "a+b",
  {"a-b": ("", "Itu hasil mengurangi $#b#$ positif. Gerakan apa yang membatalkan penambahan $-#b#$?"),
   "b-a": ("", "Coba tambahkan $-#b#$ ke jawabanmu. Apakah hasilnya kembali ke $#a#$?")},
  steps=[S("Cari lawan", "-(-#b#)=#b#", a="b", l="-(-#b#) =",
           ask="Bilangan apa yang jika ditambah $-#b#$ menghasilkan nol?", why="Gerakan ke kiri dibatalkan oleh gerakan sama jauh ke kanan."),
         S("Tambahkan", "#a#-(-#b#)=#a#+#b#=#a+b#", skill="a_add", a="a+b", l="#a#-(-#b#) =",
           ask="Di mana kamu berhenti setelah bergerak ke kanan?", why="Cek dengan mengurangi hasilnya sebesar $#b#$. Kamu harus kembali ke $#a#$.")],
  a="3..9", b="4..12", where="a!=b")

node("a_neg_mul", "Mengalikan bilangan negatif", "Multiplying negatives", "a_mulfact a_neg_order", 1.6)
lesson("Mengalikan dengan $-1$ membalik tanda. Dua pembalikan mengembalikan tanda semula, jadi dua faktor negatif menghasilkan perkalian positif.",
       "(-a)(-b)=ab",
       trap="Hitung semua faktor negatif, termasuk $-1$. Setiap pasangan menyisakan tanda positif.")
q(r"Hitung $(-#a#) \times (-#b#)$", "a*b",
  {"-a*b": ("", "Satu faktor negatif membalik tanda. Apa yang terjadi saat faktor kedua juga negatif?")},
  steps=[S("Kalikan besarnya", r"#a#\times#b#=#a*b#", skill="a_mulfact", a="a*b", l=r"#a#\times#b# =",
           ask="Berapa hasil kalinya tanpa tanda negatif?", why="Membalik tanda tidak mengubah jarak dari nol."),
         S("Pasangkan tanda", "(-#a#)(-#b#)=#a*b#", a="a*b", l="(-#a#)(-#b#) =",
           ask="Berapa kali tanda hasil kali berbalik?", why=r"Hasil $(-#a#)\times#b#$ negatif. Mengganti $#b#$ dengan lawannya membalik tanda sekali lagi.")],
  a="3..8", b="4..9")
q(r"Hitung $-#a# \times #b# \times (-1) \times (-#c#)$", "-a*b*c",
  {"a*b*c": ("", "Ada tiga faktor negatif. Setelah dua dipasangkan, apa yang tersisa?")},
  work=work(vals={r"(-#a#)\times#b#": "-a*b", r"(-#a*b#)\times(-1)": "a*b", r"#a*b#\times(-#c#)": "-a*b*c"}),
  steps=[S("Kalikan dua pertama", r"(-#a#)\times#b#=-#a*b#", a="-a*b", l=r"(-#a#)\times#b# =",
           ask="Apa hasil kali dua faktor pertama?", why="Hanya satu dari dua faktor ini yang negatif."),
         S("Balik tanda", r"(-#a*b#)\times(-1)=#a*b#", a="a*b", l=r"(-#a*b#)\times(-1) =",
           ask="Apa pengaruh faktor $-1$?", why="Lawan dari bilangan negatif ada di kanan nol."),
         S("Kalikan faktor terakhir", r"#a*b#\times(-#c#)=-#a*b*c#", a="-a*b*c", l=r"#a*b#\times(-#c#) =",
           ask="Apa tanda hasil setelah faktor terakhir ikut dikalikan?", why="Dua tanda negatif sudah berpasangan. Satu lagi membalik hasil menjadi negatif.")],
  a="2..4", b="3..5", c="2..3")

node("a_neg_div", "Membagi bilangan negatif", "Dividing negatives", "a_neg_mul a_divfact", 1.8)
lesson("Tentukan tanda hasil bagi dengan perkalian balik. Pembagi dikali hasil bagi harus punya tanda yang sama dengan bilangan yang dibagi.",
       r"\frac{-12}{-3}=4,\quad(-3)\times4=-12",
       trap="Satu tanda negatif membuat hasil bagi negatif. Dua tanda negatif saling meniadakan.")
q(r"Hitung $\dfrac{-#a*b#}{-#b#}$", "a",
  {"-a": ("", "Coba kalikan $-#a#$ dengan $-#b#$. Apakah tandanya sesuai dengan pembilang?")},
  steps=[S("Bagi besarnya", r"#a*b#\div#b#=#a#", skill="a_divfact", a="a", l=r"#a*b#\div#b# =",
           ask="Berapa hasil bagi tanpa tanda negatif?", why="Banyaknya kelompok tidak berubah saat kedua tanda dibalik."),
         S("Cek tanda", r"\frac{-#a*b#}{-#b#}=#a#", skill="a_neg_mul", a="a", l=r"\frac{-#a*b#}{-#b#} =",
           ask="Apa tanda pengali agar $-#b#$ menghasilkan $-#a*b#$?", why="Pengali positif mempertahankan tanda negatif pembagi.")],
  a="3..9", b="4..8")
q(r"Hitung $#a*b# \div (-#b#)$", "-a",
  {"a": ("", "Kalikan jawabanmu dengan $-#b#$. Hasilnya harus positif.")},
  steps=[S("Bagi besarnya", r"#a*b#\div#b#=#a#", skill="a_divfact", a="a", l=r"#a*b#\div#b# =",
           ask="Berapa kali $#b#$ termuat dalam $#a*b#$?", why="Hitung besarnya dulu, lalu cocokkan tandanya dengan perkalian balik."),
         S("Cek tanda", r"#a*b#\div(-#b#)=-#a#", skill="a_neg_mul", a="-a", l=r"#a*b#\div(-#b#) =",
           ask="Pengali bertanda apa yang diperlukan agar hasil kalinya positif?", why="Pembagi sudah negatif, jadi perlu satu faktor negatif lagi.")],
  a="3..9", b="4..8")

node("a_order_neg", "Urutan operasi dengan bilangan negatif", "Order of operations with negatives", "a_order a_neg_sub a_neg_mul", 2.0)
lesson("Hitung isi kurung dan perkalian sebelum pengurangan di luarnya. Tulis hasil negatif dalam kurung supaya tanda operasi dan tanda bilangan tetap terlihat.",
       "5-2(-3)=5-(-6)=11",
       trap="Tanda minus sebelum kurung berlaku untuk seluruh isi kurung.")
q(r"Hitung $#a# - #b# \times (-#c#)$", "a+b*c",
  {"a-b*c": ("a_neg_mul", "Cek tanda hasil kali dulu. Bilangan bertanda apa yang dikurangkan dari $#a#$?"),
   "(a-b)*(-c)": ("a_order", "Kalau pengurangan dikerjakan dulu, di mana seharusnya ada kurung?")},
  steps=[S("Kalikan", r"#b#\times(-#c#)=-#b*c#", skill="a_neg_mul", a="-b*c", l=r"#b#\times(-#c#) =",
           ask="Apa nilai seluruh suku setelah tanda kurang?", why="Perkalian didahulukan, dan hanya satu faktornya negatif."),
         S("Kurangi hasil kali", "#a#-(-#b*c#)=#a#+#b*c#=#a+b*c#", skill="a_neg_sub", a="a+b*c", l="#a#-(-#b*c#) =",
           ask="Ke arah mana kamu bergerak saat mengurangi hasil kali tadi?", why="Mengurangi bilangan negatif membatalkan gerakan ke kiri.")],
  a="4..9", b="2..5", c="3..6", where="a!=b")
q(r"Hitung $-#a# - (#b# - #c#)$", "-a-b+c",
  {"-a-b-c": ("", "Saat kurung dibuka, tanda kurang di luar juga berlaku pada $-#c#$."),
   "-a+b-c": ("", "Itu hasil menambahkan isi kurung. Periksa operasi di depannya.")},
  work=work(vals={"#b#-#c#": "b-c", "-(#b-c#)": "c-b", "-#a#+#c-b#": "-a-b+c"}),
  steps=[S("Hitung isi kurung", "#b#-#c#=#b-c#", skill="a_neg_sub", a="b-c", l="#b#-#c# =",
           ask="Apa tanda selisih di dalam kurung?", why="Yang dikurangkan lebih besar dari bilangan awal, jadi hasilnya di kiri nol."),
         S("Balik tanda", "-(#b-c#)=#c-b#", skill="a_neg_sub", a="c-b", l="-(#b-c#) =",
           ask="Apa lawan dari hasil tadi?", why="Mengurangi seluruh isi kurung sama dengan menambahkan lawannya."),
         S("Jumlahkan", "-#a#+#c-b#=#c-b-a#", skill="a_neg_add", a="-a-b+c", l="-#a#+#c-b# =",
           ask="Di mana posisi akhir setelah bergerak ke kanan?", why="Dari $-#a#$, maju $#c-b#$ satuan ke kanan. Berhenti di nol jika kedua jarak sama.")],
  a="3..8", b="2..5", c="6..9")

# ---------- pecahan ----------
node("a_fr_mean", "Arti pecahan", "Meaning of a fraction", "a_divfact", 1.2)
lesson("Penyebut menyatakan banyaknya bagian sama besar dalam satu utuh. Pembilang menghitung berapa bagian yang diambil. Garis pecahan juga berarti pembagian.",
       r"\frac35=3\div5", fig=frac_bar(3, 5),
       trap="Bagian yang diwarnai juga ikut dihitung saat menentukan penyebut.")
q(r"Berapa bagian yang diwarnai? Tulis sebagai pecahan.", "Rational(n,d)",
  {"Rational(n,d-n)": ("", "Pembilangnya sudah sesuai. Apakah penyebutmu mencakup bagian yang diwarnai juga?"),
   "Rational(d-n,d)": ("", "Penyebutnya sudah sesuai. Bagian mana yang kamu hitung di pembilang?")},
  work=work(vals={r"\text{Penyebut}": "d", r"\text{Pembilang}": "n", r"#n#\times\frac{1}{#d#}": "Rational(n,d)"}),
  steps=[S("Hitung semua bagian", r"\text{Penyebut}=#d#", a="d", l=r"\text{Penyebut} =",
           ask="Berapa bagian sama besar dalam satu batang penuh?", why="Setiap bagian mewakili satu dari $#d#$ bagian, apa pun warnanya."),
         S("Hitung bagian berwarna", r"\text{Pembilang}=#n#", a="n", l=r"\text{Pembilang} =",
           ask="Berapa bagian yang diwarnai?", why="Hanya bagian yang diwarnai yang diminta."),
         S("Tulis pecahan", r"#n#\times\frac{1}{#d#}=\frac{#n#}{#d#}", a="Rational(n,d)", l=r"#n#\times\frac{1}{#d#} =",
           ask="Berapa bagian dari satu batang yang diwarnai?", why="Ada $#n#$ potong dengan ukuran yang sama.")],
  fig=lambda p: frac_bar(int(p["n"]), int(p["d"])), n="1..7", d="3..9", where="n<d and 2*n!=d and gcd(n,d)==1")
mc(r"$\dfrac{#a#}{#b#}$ sama artinya dengan", r"$#a# \div #b#$",
   [(r"$#b# \div #a#$", "", "Urutannya terbalik. Bilangan mana yang berada di atas garis pecahan?"),
    (r"$#a# \times #b#$", "", "Kalau $#a#$ dibagi rata untuk $#b#$ orang, apakah tiap orang mendapat lebih dari satu?"),
    (r"$#b# - #a#$", "", "Garis di antara kedua angka menyatakan pembagian. Angka mana yang menjadi pembagi?")],
   msg=r"Membagi $#a#$ satuan rata ke dalam $#b#$ kelompok memberi $\frac{#a#}{#b#}$ satuan per kelompok.",
   a="2..5", b="6..9")

node("a_fr_line", "Pecahan pada garis bilangan", "Fractions on the number line", "a_fr_mean", 1.5)
lesson("Hitung selang dari $0$ ke $1$ untuk menentukan ukuran satu langkah. Lalu hitung langkah dari $0$ sampai titik tujuan.",
       r"3\times\frac14=\frac34", fig=numline(lo=0, hi=1, step=0.25, pts=[(0.75, "P")]),
       trap="Kalau garis berlanjut sampai $2$, tetap pakai panjang dari $0$ ke $1$ sebagai satu utuh.")
q(r"Titik $P$ berada di bilangan berapa? Tulis sebagai pecahan.", "Rational(n,d)",
  {"n": ("a_fr_mean", "Banyak langkahnya sudah sesuai. Apakah satu langkah bernilai satu satuan penuh?"),
   "Rational(n,2*d)": ("", "Penyebutmu menghitung selang sampai $2$. Ada berapa selang sampai $1$?")},
  steps=[S("Ukur satu langkah", r"1\div#d#=\frac{1}{#d#}", skill="a_fr_mean", a="1/d", l=r"1\div#d# =",
           ask="Ada berapa selang sama panjang dari $0$ ke $1$?", why="Satu satuan dibagi rata ke semua selang antara $0$ dan $1$."),
         S("Hitung dari nol", r"P=#n#\times\frac{1}{#d#}=\frac{#n#}{#d#}", a="Rational(n,d)", l="P =",
           ask="Berapa langkah dari $0$ ke $P$?", why="Setiap langkah menambah nilai yang sama, termasuk setelah melewati $1$.")],
  fig=lambda p: numline(pts=[(float(p["n"]) / float(p["d"]), "P")], lo=0, hi=2, step=1 / float(p["d"]), labels=False).replace("</svg>", '<text x="16" y="46" text-anchor="middle">0</text><text x="140" y="46" text-anchor="middle">1</text><text x="264" y="46" text-anchor="middle">2</text></svg>'), n="1..11", d="2..6", where="gcd(n,d)==1 and n<2*d")

node("a_fr_equiv", "Pecahan senilai", "Equivalent fractions", "a_fr_mean a_mulfact", 1.4)
lesson("Bagi setiap potongan menjadi beberapa bagian sama besar. Ukuran tiap bagian mengecil, tetapi banyaknya bagian bertambah dengan faktor yang sama.",
       r"\frac23=\frac{2\times3}{3\times3}=\frac69", fig=frac_bar(6, 9),
       trap="Menambah bilangan yang sama pada pembilang dan penyebut bisa mengubah nilai pecahan.")
q(r"Isi titik-titik: $\dfrac{#a#}{#b#} = \dfrac{\ldots}{#b*k#}$", "a*k",
  {"a+b*k-b": ("", "Penyebut bertambah $#b*k-b#$, tetapi ukuran potongannya berubah dengan faktor berapa?"),
   "a": ("", "Kalau tiap potongan dibagi lagi, apakah jumlah potongan yang diambil tetap sama?")},
  steps=[S("Cari faktor", r"#b*k#\div#b#=#k#", skill="a_divfact", a="k", l=r"#b*k#\div#b# =",
           ask="Setiap potongan lama dibagi menjadi berapa bagian?", why="Jumlah seluruh potongan berubah dari $#b#$ menjadi $#b*k#$."),
         S("Sesuaikan pembilang", r"#a#\times#k#=#a*k#", a="a*k", l=r"#a#\times#k# =",
           ask="Berapa bagian baru yang berasal dari $#a#$ potongan lama?", why="Setiap potongan yang diambil juga terbagi menjadi $#k#$ bagian, sehingga panjang totalnya tetap.")],
  a="2..5", b="3..7", k="3..6", where="a<b")

node("a_fr_simp", "Menyederhanakan pecahan", "Simplifying fractions", "a_fr_equiv a_gcf", 1.7)
lesson("Gabungkan potongan dalam kelompok sama besar. Bagi pembilang dan penyebut dengan FPB agar tak ada faktor bersama selain satu.",
       r"\frac{12}{18}=\frac{12\div6}{18\div6}=\frac23",
       trap="Membagi satu sisi saja mengubah perbandingan.")
q(r"Sederhanakan sampai paling sederhana: $\dfrac{#a*g#}{#b*g#}$", "Rational(a,b)",
  {"Rational(a,b*g)": ("a_fr_equiv", "Pembilang sudah dibagi $#g#$. Apa yang harus dilakukan pada penyebut?"),
   "Rational(a*g,b)": ("a_fr_equiv", "Penyebut sudah dibagi $#g#$. Periksa apakah pembilangnya juga sudah dibagi.")},
  steps=[S("Cari FPB", r"\operatorname{FPB}(#a*g#,#b*g#)=#g#", skill="a_gcf", a="g", l=r"\operatorname{FPB}(#a*g#,#b*g#) =",
           ask="Berapa faktor terbesar yang membagi keduanya?", why=r"Pasangan $#a#\times#g#$ dan $#b#\times#g#$ menunjukkan faktor yang sama. $#a#$ dan $#b#$ sudah relatif prima."),
         S("Bagi keduanya", r"\frac{#a*g#\div#g#}{#b*g#\div#g#}=\frac{#a#}{#b#}", skill="a_fr_equiv", a="Rational(a,b)", l=r"\frac{#a*g#\div#g#}{#b*g#\div#g#} =",
           ask="Berapa pembilang dan penyebut setelah dibagi FPB?", why="Setiap kelompok baru memuat $#g#$ potongan lama, jadi bagian dari keseluruhan tetap sama.")],
  form="lowest", a="2..5", b="5..9", g=[4, 6, 7, 9], where="gcd(a,b)==1 and a<b")

node("a_fr_mixed", "Pecahan campuran dan pecahan biasa", "Mixed numbers and improper fractions", "a_fr_mean a_divlong", 1.6)
lesson("Pecahan campuran menyatakan bilangan bulat ditambah pecahan. Ubah setiap satuan utuh menjadi bagian seukuran pecahannya.",
       r"2\tfrac35=\frac{2\times5+3}{5}",
       trap="Pada pecahan campuran, penulisan berdampingan berarti penjumlahan.")
q(r"Ubah $#w#\tfrac{#a#}{#b#}$ menjadi pecahan biasa.", "w+Rational(a,b)",
  {"Rational(w*a,b)": ("", "Itu hasil perkalian. Ada berapa satuan utuh sebelum bagian pecahannya ditambahkan?"),
   "Rational(w+a,b)": ("", "Sebelum dijumlahkan dengan $#a#$ potongan, $#w#$ satuan utuh perlu diubah menjadi berapa potongan?")},
  steps=[S("Ubah bagian utuh", r"#w#=\frac{#w*b#}{#b#}", a="w*b", l=r"\text{Potongan utuh} =",
           ask="Berapa potong ukuran $1/#b#$ dalam $#w#$ satuan?", why="Setiap satuan utuh terdiri dari $#b#$ potongan."),
         S("Gabungkan", r"#w#\tfrac{#a#}{#b#}=\frac{#w*b#+#a#}{#b#}=\frac{#w*b+a#}{#b#}", a="w+Rational(a,b)", l=r"#w#\tfrac{#a#}{#b#} =",
           ask="Berapa banyak potongan setelah bagian pecahannya ikut dihitung?", why="Semua potongan sudah berukuran sama, jadi cukup jumlahkan banyaknya.")],
  w="2..5", a="1..5", b="3..8", where="gcd(a,b)==1 and a<b", form="fraction")

node("a_fr_comp", "Membandingkan pecahan", "Comparing fractions", "a_fr_equiv a_fr_line", 1.7)
lesson("Jika penyebut sama, bandingkan banyaknya potongan. Jika pembilang sama dan positif, penyebut lebih kecil memberi potongan lebih besar. Kamu juga bisa membandingkan keduanya dengan setengah.",
       r"\frac ab>\frac12\iff 2a>b\quad(b>0)", ex=2,
       trap="Penyebut lebih besar berarti satu utuh dibagi menjadi lebih banyak potongan yang lebih kecil.")
mc(r"Mana yang paling besar?", r"$\dfrac{#a#}{#b#}$",
   [(r"$\dfrac{#a#}{#b+2#}$", "", "Sama-sama $#a#$ potongan. Mana yang lebih besar, satu dari $#b#$ atau satu dari $#b+2#$?"),
    (r"$\dfrac{#a-1#}{#b#}$", "", "Ukuran potongannya sama. Bandingkan banyaknya potongan."),
    (r"$\dfrac{1}{#b+4#}$", "", r"Ini hanya satu potongan dan ukurannya paling kecil. Bandingkan dengan $\frac1{#b#}$.")],
   steps=[S("Samakan pembilang", r"\frac{#a#}{#b#}>\frac{#a#}{#b+2#}",
            ask="Di antara dua pecahan berpembilang $#a#$, mana yang lebih besar?", why="Mengambil sama banyak potongan yang lebih besar memberi bagian lebih besar."),
          S("Bandingkan sisanya", r"\frac{#a#}{#b#}>\frac{#a-1#}{#b#}>\frac1{#b+4#}",
            ask="Apakah dua pecahan lain bisa mengalahkan pilihan tadi?", why="Pecahan tengah punya setidaknya satu potongan berukuran $1/#b#$, lebih besar dari $1/#b+4#$.")],
   a="2..7", b="4..11", where="a<b and b<=2*a")
mc(r"Mana yang lebih besar dari $\dfrac{1}{2}$?", r"$\dfrac{#a+1#}{#2*a+1#}$",
   [(r"$\dfrac{#a#}{#2*a+1#}$", "", "Gandakan pembilangnya. Apakah sudah melebihi $#2*a+1#$?"),
    (r"$\dfrac{#a#}{#2*a#}$", "", "Nilainya tepat setengah. Soal meminta lebih dari setengah."),
    (r"$\dfrac{#a-1#}{#2*a#}$", "", "Setengah dari $#2*a#$ adalah $#a#$. Apakah pembilangnya lebih besar?")],
   steps=[S("Gandakan pembilang", r"2\times#a+1#=#2*a+2#", skill="a_mulfact", a="2*(a+1)", l=r"2\times#a+1# =",
            ask=r"Berapa dua kali pembilang pada $\frac{#a+1#}{#2*a+1#}$?", why="Jika dua kali bagian yang diambil melebihi satu utuh, bagian itu melebihi setengah."),
          S("Bandingkan dengan penyebut", r"#2*a+2#>#2*a+1#\implies\frac{#a+1#}{#2*a+1#}>\frac12",
            ask="Apakah hasil tadi melebihi penyebut?", why="Pada tiga pilihan lain, dua kali pembilang paling besar sama dengan penyebut.")],
   a="3..12")

node("a_fr_int", "Bilangan bulat sebagai pecahan", "Whole numbers as fractions", "a_fr_mean", 1.5)
lesson("Satu utuh bisa ditulis sebagai pecahan dengan pembilang dan penyebut yang sama. Untuk beberapa satuan utuh, hitung semua potongannya.",
       r"3=3\times\frac55=\frac{15}{5}",
       trap="Mengganti penyebut $1$ dengan $5$ tanpa mengubah pembilang membuat nilainya tinggal seperlima.")
q(r"Isi titik-titik: $#a# = \dfrac{\ldots}{#b#}$", "a*b",
  {"a": ("", "Coba bagi $#a#$ dengan $#b#$. Apakah hasilnya masih $#a#$?"),
   "a+b": ("", "Setiap satuan menyumbang $#b#$ potongan. Apakah banyaknya potongan dijumlahkan sekali atau berulang?")},
  steps=[S("Tulis satu utuh", r"1=\frac{#b#}{#b#}", skill="a_fr_mean", a="b", l=r"\text{Potongan per satuan} =",
           ask="Berapa bagian berukuran $1/#b#$ yang membentuk satu utuh?", why="Mengambil seluruh bagian mengembalikan satu satuan."),
         S("Hitung potongan", r"#a#\times#b#=#a*b#", skill="a_mulfact", a="a*b", l=r"#a#\times#b# =",
           ask="Berapa bagian yang membentuk $#a#$ satuan utuh?", why="Ada $#a#$ kelompok, masing-masing berisi $#b#$ bagian.")],
  a="2..6", b="3..8", where="a!=b")

node("a_fr_add1", "Menjumlah pecahan berpenyebut sama", "Adding fractions, same denominator", "a_fr_mean a_add", 1.5)
lesson("Penyebut yang sama berarti ukuran potongannya sama. Jumlahkan banyaknya potongan, pertahankan ukurannya.",
       r"\frac27+\frac37=\frac{2+3}{7}=\frac57", fig=frac_bar(5, 7),
       trap="Menjumlahkan penyebut juga akan memperkecil ukuran setiap potongan.")
q(r"Hitung $\dfrac{#a#}{#d#} + \dfrac{#b#}{#d#}$", "Rational(a+b,d)",
  {"Rational(a+b,2*d)": ("", "Banyaknya potongan sudah sesuai. Apakah ukuran tiap potongan berubah setelah digabung?"),
   "Rational(a*b,d*d)": ("", "Itu hasil mengalikan pecahan. Coba hitung banyak potongan ukuran $1/#d#$ setelah digabung.")},
  steps=[S("Jumlahkan pembilang", "#a#+#b#=#a+b#", skill="a_add", a="a+b", l="#a#+#b# =",
           ask="Ada berapa potongan seluruhnya?", why="Keduanya menghitung potongan berukuran $1/#d#$."),
         S("Tulis nilainya", r"\frac{#a+b#}{#d#}=#(a+b)/d#", a="Rational(a+b,d)", l=r"\frac{#a+b#}{#d#} =",
           ask="Berapa nilai semua potongan jika satu utuh terdiri dari $#d#$ potongan?", why="Penyebut tetap menyatakan banyak potongan per satuan. Pecahan senilai boleh ditulis dalam bentuk paling sederhana.")],
  a="1..5", b="1..5", d=[5, 7, 8, 9, 11], where="a!=b and a<d and b<d")

node("a_fr_add", "Menjumlah dan mengurangkan pecahan berbeda penyebut", "Adding and subtracting unlike fractions", "a_fr_add1 a_fr_equiv a_lcm", 2.0)
lesson("Untuk menjumlahkan atau mengurangkan pecahan, ukur keduanya dengan satuan yang sama. Gunakan KPK penyebut atau hasil kali kedua penyebut. Mengalikan dengan pecahan senilai satu menjaga nilai tiap suku.",
       r"\frac12+\frac13=\frac36+\frac26=\frac56",
       trap="Hasil penjumlahan dua pecahan positif harus lebih besar dari masing-masing pecahan.")
q(r"Hitung $\dfrac{1}{#a#} + \dfrac{1}{#b#}$", "Rational(1,a)+Rational(1,b)",
  {"Rational(2,a+b)": ("", r"Bandingkan jawabanmu dengan $\frac1{#a#}$. Mungkinkah menambah pecahan positif membuat nilainya lebih kecil?"),
   "Rational(1,a+b)": ("", "Penyebut yang dijumlahkan membuat potongan makin kecil. Padahal kamu menambah bagian positif.")},
  work=work(vals={r"#a#\times#b#": "a*b", r"\text{Pembilang pertama}": "b", r"\text{Pembilang kedua}": "a", r"\frac{#b#+#a#}{#a*b#}": "Rational(1,a)+Rational(1,b)"}),
  steps=[S("Pilih penyebut", r"#a#\times#b#=#a*b#", skill="a_factors", a="a*b", l=r"#a#\times#b# =",
           ask="Bilangan apa yang bisa dibagi oleh kedua penyebut?", why="Hasil kali selalu kelipatan keduanya. KPK juga bisa dipakai dan kadang lebih kecil."),
         S("Ubah pecahan pertama", r"\frac1{#a#}\times\frac{#b#}{#b#}=\frac{#b#}{#a*b#}", skill="a_fr_equiv", a="b", l=r"\text{Pembilang pertama} =",
           ask="Berapa potongan baru yang setara dengan pecahan pertama?", why="Mengalikan dengan $#b#/#b#=1$ hanya mengubah cara menulis nilainya."),
         S("Ubah pecahan kedua", r"\frac1{#b#}\times\frac{#a#}{#a#}=\frac{#a#}{#a*b#}", skill="a_fr_equiv", a="a", l=r"\text{Pembilang kedua} =",
           ask="Berapa pembilang baru untuk pecahan kedua?", why="Setiap bagian lama dipecah menjadi $#a#$ bagian yang lebih kecil."),
         S("Gabungkan", r"\frac{#b#+#a#}{#a*b#}=#(b+a)/(a*b)#", skill="a_fr_add1", a="Rational(1,a)+Rational(1,b)", l=r"\frac{#b#+#a#}{#a*b#} =",
           ask="Berapa jumlah kedua pecahan sekarang?", why="Kedua pembilang menghitung potongan berukuran $1/#a*b#$, jadi bisa langsung dijumlahkan.")],
  a="2..6", b="3..9", where="a<b")
q(r"Hitung $\dfrac{#p#}{#a#} - \dfrac{#q#}{#b#}$", "Rational(p,a)-Rational(q,b)",
  {"Rational(p-q,a*b)": ("", "Penyebut bersama sudah bisa dipakai. Apakah kedua pembilang juga sudah disesuaikan?"),
   "Rational(p-q,a-b)": ("", "Kalau penyebutnya ikut dikurangkan, berapa ukuran satu potongan? Samakan ukurannya dulu.")},
  work=work(vals={r"#a#\times#b#": "a*b", r"\text{Pembilang pertama}": "p*b", r"\text{Pembilang kedua}": "q*a", "#p*b#-#q*a#": "p*b-q*a", r"\frac{#p*b-q*a#}{#a*b#}": "Rational(p,a)-Rational(q,b)"}),
  steps=[S("Pilih penyebut", r"#a#\times#b#=#a*b#", skill="a_factors", a="a*b", l=r"#a#\times#b# =",
           ask="Apa kelipatan bersama dari kedua penyebut?", why="Kedua penyebut membagi hasil kali ini tanpa sisa."),
         S("Ubah pecahan pertama", r"\frac{#p#}{#a#}=\frac{#p#\times#b#}{#a*b#}=\frac{#p*b#}{#a*b#}", skill="a_fr_equiv", a="p*b", l=r"\text{Pembilang pertama} =",
           ask="Dengan apa pembilang pertama harus dikalikan?", why="Mengalikan pembilang dan penyebut dengan $#b#$ mempertahankan nilai pecahan."),
         S("Ubah pecahan kedua", r"\frac{#q#}{#b#}=\frac{#q#\times#a#}{#a*b#}=\frac{#q*a#}{#a*b#}", skill="a_fr_equiv", a="q*a", l=r"\text{Pembilang kedua} =",
           ask="Berapa pembilang baru pecahan kedua?", why="Penyebut kedua dikali $#a#$, jadi pembilangnya juga dikali $#a#$."),
         S("Kurangi pembilang", "#p*b#-#q*a#=#p*b-q*a#", a="p*b-q*a", l="#p*b#-#q*a# =",
           ask="Berapa selisih pembilang sesuai urutan soal?", why="Ukuran bagian sudah sama. Pertahankan urutan pengurangan meski hasilnya negatif."),
         S("Tulis hasil", r"\frac{#p*b-q*a#}{#a*b#}=#(p*b-q*a)/(a*b)#", skill="a_fr_simp", a="Rational(p,a)-Rational(q,b)", l=r"\frac{#p*b-q*a#}{#a*b#} =",
           ask="Berapa nilai selisih dalam satuan semula?", why="Setiap bagian bernilai $1/#a*b#$. Membagi pembilang dan penyebut dengan faktor yang sama menjaga nilainya.")],
  p=[1, 3, 5, 7], a=[4, 6, 8, 9], q=[1, 2], b=[2, 3, 5, 6], where="gcd(p,a)==1 and gcd(q,b)==1 and p!=q and a>b and a*b<=45")

node("a_fr_addint", "Menjumlah pecahan dengan bilangan bulat", "Adding a fraction and an integer", "a_fr_int a_fr_add1 a_neg_add", 2.0)
lesson("Tulis bilangan bulat sebagai pecahan dengan penyebut yang sama. Dengan begitu semua suku menghitung potongan yang sama besar.",
       r"\frac35-1=\frac35-\frac55=-\frac25",
       trap="Mengurangi satu utuh berbeda dari mengurangi satu potong.")
q(r"Hitung $\dfrac{#a#}{#b#} - 1$", "Rational(a,b)-1",
  {"Rational(a-1,b)": ("", "Kamu baru mengurangi $1/#b#$. Ada berapa potong seperti itu dalam satu utuh?"),
   "Rational(b-a,b)": ("a_neg_add", "Besar selisihnya sudah sesuai. Kalau pecahan kurang dari satu dikurangi satu, apa tandanya?")},
  work=work(vals={r"\text{Pembilang pengurang}": "b", "#a#-#b#": "a-b", r"\frac{#a-b#}{#b#}": "Rational(a,b)-1"}),
  steps=[S("Ubah satu utuh", r"1=\frac{#b#}{#b#}", skill="a_fr_int", a="b", l=r"\text{Pembilang pengurang} =",
           ask="Berapa potongan ukuran $1/#b#$ dalam satu utuh?", why="Seluruh $#b#$ potongan membentuk tepat satu satuan."),
         S("Kurangi pembilang", "#a#-#b#=#a-b#", skill="a_neg_sub", a="a-b", l="#a#-#b# =",
           ask="Berapa selisih banyaknya potongan?", why="Karena $#a#<#b#$, kekurangannya ditulis dengan tanda negatif."),
         S("Tulis pecahan", r"\frac{#a-b#}{#b#}=#(a-b)/b#", a="Rational(a,b)-1", l=r"\frac{#a-b#}{#b#} =",
           ask="Apa nilai selisihnya sebagai pecahan?", why="Ukuran setiap potongan tetap $1/#b#$. Tanda negatif di pembilang berlaku untuk seluruh pecahan.")],
  a="1..7", b="2..9", where="a<b and gcd(a,b)==1", form="fraction")
q(r"Hitung $#n# + \dfrac{#a#}{#b#}$", "n+Rational(a,b)",
  {"Rational(n+a,b)": ("", "Itu menambahkan $#n#$ potongan. Berapa potongan yang ada dalam $#n#$ satuan utuh?")},
  steps=[S("Ubah bilangan bulat", r"#n#=\frac{#n*b#}{#b#}", skill="a_fr_int", a="n*b", l=r"\text{Pembilang baru} =",
           ask="Berapa potongan ukuran $1/#b#$ dalam $#n#$ satuan?", why="Tiap satuan terdiri dari $#b#$ potongan."),
         S("Jumlahkan", r"\frac{#n*b#+#a#}{#b#}=\frac{#n*b+a#}{#b#}", skill="a_fr_add1", a="n+Rational(a,b)", l=r"\frac{#n*b#+#a#}{#b#} =",
           ask="Berapa jumlahnya dalam bentuk pecahan?", why="Semua potongan sudah seukuran, jadi cukup jumlahkan pembilang.")],
  n="2..4", a="1..3", b="4..7", where="gcd(a,b)==1", form="fraction")

node("a_fr_mul", "Mengalikan pecahan", "Multiplying fractions", "a_fr_simp a_mulfact", 1.8)
lesson("Sepertiga dari seperempat berarti membagi satu perempat menjadi tiga bagian sama besar. Setiap bagian baru berukuran seperdua belas. Kalikan pembilang untuk menghitung banyaknya bagian baru.",
       r"\frac ab\times\frac cd=\frac{ac}{bd}\quad(b,d\ne0)",
       trap="Membalik pecahan kedua akan mengubah perkalian ini menjadi pembagian.")
q(r"Hitung $\dfrac{#a#}{#b#} \times \dfrac{#c#}{#d#}$", "Rational(a*c,b*d)",
  {"Rational(a*d,b*c)": ("a_fr_div", "Kamu memakai kebalikan pecahan kedua. Periksa apakah soal meminta kali atau bagi.")},
  work=work(vals={r"#b#\times#d#": "b*d", r"#a#\times#c#": "a*c", r"\frac{#a#\times#c#}{#b#\times#d#}": "Rational(a*c,b*d)"}),
  steps=[S("Kalikan penyebut", r"#b#\times#d#=#b*d#", skill="a_mulfact", a="b*d", l=r"#b#\times#d# =",
           ask="Berapa bagian per satuan jika tiap bagian berukuran $1/#d#$ dibagi $#b#$ lagi?", why=r"Setiap bagian baru bernilai $1/(#b#\times#d#)$ dari satu utuh."),
         S("Kalikan pembilang", r"#a#\times#c#=#a*c#", skill="a_mulfact", a="a*c", l=r"#a#\times#c# =",
           ask="Berapa bagian kecil jika diambil $#a#$ untuk tiap bagian dari $#c#$ bagian tadi?", why="Setiap kelompok menyumbang $#a#$ bagian baru."),
         S("Susun hasil", r"\frac{#a#\times#c#}{#b#\times#d#}=#a*c/(b*d)#", skill="a_fr_simp", a="Rational(a*c,b*d)", l=r"\frac{#a#\times#c#}{#b#\times#d#} =",
           ask="Berapa nilai semua bagian baru itu?", why="Banyaknya bagian menjadi pembilang. Jika ada faktor bersama, bagi pembilang dan penyebut dengannya.")],
  a="2..5", b="3..7", c="2..5", d="3..7", where="a!=b and c!=d and gcd(a,b)==1 and gcd(c,d)==1")
q(r"Hitung $#n# \times \dfrac{#a#}{#b#}$", "n*Rational(a,b)",
  {"Rational(n*a,n*b)": ("a_fr_int", "Mengalikan atas dan bawah dengan $#n#$ mempertahankan nilai semula. Bagaimana menulis $#n#$ sebagai pecahan berpenyebut satu?")},
  steps=[S("Tulis faktor bulat", r"#n#=\frac{#n#}{1}", skill="a_fr_int", a="1", l=r"\text{Penyebut} =",
           ask="Apa penyebutnya jika pembilangnya tetap $#n#$?", why="Pembagian dengan satu mempertahankan nilai bilangan."),
         S("Kalikan", r"\frac{#n#\times#a#}{1\times#b#}=#n*a/b#", a="n*Rational(a,b)", l=r"\frac{#n#\times#a#}{1\times#b#} =",
           ask="Berapa hasil perkalian kedua pecahan?", why="Ada $#n#$ kali lebih banyak potongan, masing-masing tetap berukuran $1/#b#$.")],
  n="3..6", a="2..4", b="5..9", where="gcd(a,b)==1")

node("a_fr_of", "Pecahan dari suatu jumlah", "Fraction of a quantity", "a_fr_mul", 1.8)
lesson("Untuk mencari sebagian dari suatu jumlah, cari dulu nilai satu bagian. Kalikan dengan banyaknya bagian yang diminta.",
       r"\frac ab\times N=a\times(N\div b)",
       trap="Membagi dengan penyebut baru memberi nilai satu bagian.")
q(r"Dari $#b*k#$ siswa, $\dfrac{#a#}{#b#}$ naik motor. Berapa siswa yang naik motor?", "a*k",
  {"k": ("", "Itu jumlah siswa dalam satu bagian. Ada berapa bagian yang naik motor?"),
   "b*k-a*k": ("", "Itu jumlah siswa yang tidak naik motor. Bagian mana yang diminta?")},
  steps=[S("Cari satu bagian", r"#b*k#\div#b#=#k#", skill="a_divlong", a="k", l=r"#b*k#\div#b# =",
           ask="Berapa siswa dalam satu dari $#b#$ bagian sama besar?", why="Penyebut menentukan banyaknya kelompok yang sama besar."),
         S("Ambil bagian motor", r"#a#\times#k#=#a*k#", skill="a_mulfact", a="a*k", l=r"#a#\times#k# =",
           ask="Berapa siswa dalam $#a#$ bagian?", why="Pembilang menghitung kelompok siswa yang naik motor.")],
  a="2..5", b="3..8", k="4..9", where="a<b and gcd(a,b)==1")

node("a_fr_div", "Membagi pecahan", "Dividing fractions", "a_fr_mul", 2.0, "a_fr_mul")
lesson("Pembagian menanyakan berapa kali pembagi termuat dalam bilangan pertama. Kalikan keduanya dengan kebalikan pembagi agar pembaginya menjadi satu. Perbandingannya tetap karena keduanya berubah dengan faktor yang sama.",
       r"x\div\frac cd=\frac{x(d/c)}{(c/d)(d/c)}=x\frac dc\quad(c,d\ne0)",
       trap="Yang dibalik hanya pembagi. Cek dengan mengalikan hasil bagi dengan pembagi semula.")
q(r"Hitung $\dfrac{#a#}{#b#} \div \dfrac{#c#}{#d#}$", "Rational(a*d,b*c)",
  {"Rational(a*c,b*d)": ("", "Itu hasil kali kedua pecahan semula. Pecahan apa yang jika dikalikan dengan pembagi menghasilkan satu?"),
   "Rational(b*c,a*d)": ("", "Kebalikan yang dipakai berasal dari pecahan pertama. Mana yang menjadi pembagi?")},
  work=work(vals={r"\text{Kebalikan}": "d/c", r"\frac{#a#}{#b#}\div\frac{#c#}{#d#}": "a*d/(b*c)", r"\frac{#a#\times#d#}{#b#\times#c#}": "Rational(a*d,b*c)"}),
  steps=[S("Cari kebalikan", r"\frac{#c#}{#d#}\times\frac{#d#}{#c#}=1", skill="a_fr_mul", a="d/c", l=r"\text{Kebalikan} =",
           ask="Dikalikan berapa agar pembagi menjadi satu?", why="Pembilang dan penyebut hasil kali sama-sama $#c*d#$, sehingga hasilnya satu."),
         S("Ubah pembagian", r"\frac{#a#}{#b#}\div\frac{#c#}{#d#}=\frac{#a#}{#b#}\times\frac{#d#}{#c#}", a="a*d/(b*c)", l=r"\frac{#a#}{#b#}\div\frac{#c#}{#d#} =",
           ask="Apa yang terjadi pada pecahan pertama jika pembaginya dijadikan satu?", why="Kalikan keduanya dengan $#d#/#c#$ agar hasil bagi tetap. Pembagian dengan satu tak mengubah nilai."),
         S("Kalikan", r"\frac{#a#\times#d#}{#b#\times#c#}=#a*d/(b*c)#", skill="a_fr_mul", a="Rational(a*d,b*c)", l=r"\frac{#a#\times#d#}{#b#\times#c#} =",
           ask="Berapa hasil kali setelah pembagi dibalik?", why="Pembilang menghitung banyak bagian baru dan penyebut menentukan ukurannya.")],
  a="2..5", b="3..7", c="2..5", d="3..7", where="a!=b and c!=d and gcd(a,b)==1 and gcd(c,d)==1")
q(r"Hitung $#n# \div \dfrac{1}{#b#}$", "n*b",
  {"Rational(n,b)": ("", "Itu nilai satu bagian dari $#n#$ jika dibagi rata menjadi $#b#$ bagian. Di sini yang dicari banyaknya potongan ukuran $1/#b#$.")},
  steps=[S("Hitung per satuan", r"1\div\frac1{#b#}=#b#", skill="a_fr_mean", a="b", l=r"1\div\frac1{#b#} =",
           ask="Berapa kali $1/#b#$ termuat dalam satu satuan?", why="Tepat $#b#$ potongan ukuran itu menyusun satu utuh."),
         S("Hitung semua", r"#n#\times#b#=#n*b#", skill="a_mulfact", a="n*b", l=r"#n#\times#b# =",
           ask="Ada berapa potongan dalam $#n#$ satuan?", why="Pembagian oleh bilangan antara nol dan satu menghasilkan lebih banyak potongan daripada banyaknya satuan awal.")],
  n="2..7", b="3..6")

node("a_fr_complex", "Pecahan bertingkat", "Complex fractions", "a_fr_div a_fr_add a_fr_addint", 2.4)
lesson("Garis pecahan utama membagi seluruh pembilang dengan seluruh penyebut. Selesaikan kedua bagian secara terpisah, lalu bagi.",
       r"\frac{1+\frac13}{1-\frac13}=\frac{4/3}{2/3}=2", ex=2,
       trap="Yang bisa dicoret hanya faktor yang sama dan tak nol. Suku yang dijumlahkan belum tentu faktor.")
q(r"Hitung $\dfrac{\frac{#a#}{#b#}}{#c#}$", "Rational(a,b*c)",
  {"Rational(a*c,b)": ("", "Hasil itu mengalikan dengan $#c#$. Garis utama meminta pembagian dengan bilangan berapa?")},
  steps=[S("Tentukan pembagi", r"\frac{\frac{#a#}{#b#}}{#c#}=\frac{#a#}{#b#}\div#c#", skill="a_fr_mean", a="c", l=r"\text{Pembagi} =",
           ask="Apa yang berada di bawah garis utama?", why="Garis yang lebih panjang membagi seluruh pecahan di atasnya dengan $#c#$."),
         S("Bagi rata", r"\frac{#a#}{#b#}\times\frac1{#c#}=\frac{#a#}{#b*c#}", skill="a_fr_div", a="Rational(a,b*c)", l=r"\frac{#a#}{#b#}\times\frac1{#c#} =",
           ask="Berapa hasil jika setiap bagian dibagi lagi menjadi $#c#$ bagian?", why="Membagi dengan $#c#$ sama dengan mengambil satu dari $#c#$ bagian sama besar.")],
  a="2..5", b="3..7", c="2..4", where="gcd(a,b)==1 and gcd(a,c)==1")
q(r"Hitung $\dfrac{1 + \frac{#c#}{#a#}}{1 - \frac{#c#}{#a#}}$", "Rational(a+c,a-c)",
  {"-1": ("", "Kedua bagian positif karena $#c#/#a#<1$. Mungkinkah hasil baginya negatif?"),
   "1": ("", "Bandingkan pembilang dan penyebut. Apakah menambah dan mengurangi pecahan yang sama memberi nilai yang sama?"),
   "Rational(a-c,a+c)": ("a_fr_div", "Nilainya terbalik. Bagian atas lebih besar dari bagian bawah, jadi hasilnya harus lebih dari satu.")},
  work=work(vals={r"1+\frac{#c#}{#a#}": "(a+c)/a", r"1-\frac{#c#}{#a#}": "(a-c)/a", r"\frac{#a+c#}{#a#}\times\frac{#a#}{#a-c#}": "Rational(a+c,a-c)"}),
  steps=[S("Hitung pembilang", r"1+\frac{#c#}{#a#}=\frac{#a#+#c#}{#a#}=\frac{#a+c#}{#a#}", skill="a_fr_addint", a="(a+c)/a", l=r"1+\frac{#c#}{#a#} =",
           ask="Berapa nilai bagian atas dengan penyebut $#a#$?", why="Ganti satu utuh dengan $#a#/#a#$ agar bagian-bagiannya seukuran."),
         S("Hitung penyebut", r"1-\frac{#c#}{#a#}=\frac{#a#-#c#}{#a#}=\frac{#a-c#}{#a#}", skill="a_fr_addint", a="(a-c)/a", l=r"1-\frac{#c#}{#a#} =",
           ask="Berapa nilai bagian bawah dengan penyebut $#a#$?", why="Di sini bagian sebesar $#c#/#a#$ diambil dari satu utuh."),
         S("Bagi keduanya", r"\frac{#a+c#}{#a#}\times\frac{#a#}{#a-c#}=#(a+c)/(a-c)#", skill="a_fr_div", a="Rational(a+c,a-c)", l=r"\frac{#a+c#}{#a#}\times\frac{#a#}{#a-c#} =",
           ask="Pecahan mana yang dibalik saat membagi?", why="Membagi dua jumlah dalam satuan yang sama cukup dengan membandingkan banyaknya bagian. Faktor $#a#$ saling meniadakan.")],
  a="3..12", c="1..4", where="c<a and gcd(a,c)==1")

node("a_fr_sign", "Letak tanda negatif pada pecahan", "Where the minus sign goes in a fraction", "a_neg_div a_fr_mean", 2.0)
lesson("Pecahan menyatakan pembagian. Satu tanda negatif bisa diletakkan di pembilang, di penyebut, atau di depan pecahan tanpa mengubah nilainya.",
       r"-\frac ab=\frac{-a}b=\frac a{-b}\quad(b\ne0)",
       trap="Memindahkan satu tanda berbeda dari memberi tanda negatif pada keduanya.")
mc(r"Mana yang TIDAK sama dengan $-\dfrac{#a#}{#b#}$?", r"$\dfrac{-#a#}{-#b#}$",
   [(r"$\dfrac{-#a#}{#b#}$", "", "Pembilang negatif dibagi penyebut positif masih negatif. Cari yang nilainya berbeda."),
    (r"$\dfrac{#a#}{-#b#}$", "", "Satu tanda negatif di penyebut juga membuat pecahan negatif. Cari yang positif."),
    (r"$-#a# \div #b#$", "", "Garis pecahan dan tanda bagi bermakna sama. Berapa tanda negatif yang ada?")],
   steps=[S("Hitung tanda", r"\frac{-#a#}{-#b#}=\frac{#a#}{#b#}", skill="a_neg_div", a="a/b", l=r"\frac{-#a#}{-#b#} =",
            ask="Pilihan mana yang memuat dua tanda negatif?", why="Hasil bagi dua bilangan negatif positif karena hasil positif dikali pembagi negatif mengembalikan pembilang negatif."),
          S("Bandingkan tanda", r"\frac{#a#}{#b#}>0>-\frac{#a#}{#b#}",
            ask="Apakah tandanya sama dengan pecahan pada soal?", why="Tiga pilihan lain masing-masing hanya memiliki satu tanda negatif.")],
   a="2..5", b="6..9")

node("a_fr_neg", "Hitungan pecahan negatif", "Arithmetic with negative fractions", "a_fr_add a_fr_mul a_neg_sub a_neg_mul a_fr_sign", 2.3)
lesson("Untuk penjumlahan dan pengurangan, bawa tanda setiap suku saat menyamakan penyebut. Untuk perkalian, tentukan tanda dari banyaknya faktor negatif.",
       r"-\frac12-\frac13=\frac{-3-2}6=-\frac56",
       trap="Mengurangi pecahan positif dari bilangan negatif membuat nilainya makin kecil.")
q(r"Hitung $-\dfrac{1}{#a#} - \dfrac{1}{#b#}$", "-Rational(1,a)-Rational(1,b)",
  {"-Rational(1,a)+Rational(1,b)": ("a_neg_sub", "Itu hasil menambahkan pecahan kedua. Di sini kamu harus bergerak ke arah mana dari $-1/#a#$?"),
   "-Rational(2,a+b)": ("a_fr_add", "Tanda negatif sudah sesuai. Apakah ukuran potongannya sudah sama saat pembilang digabung?")},
  work=work(vals={r"\text{Penyebut bersama}": "a*b", "-#b#-#a#": "-b-a", r"\frac{-#b+a#}{#a*b#}": "-Rational(1,a)-Rational(1,b)"}),
  steps=[S("Samakan penyebut", r"-\frac1{#a#}-\frac1{#b#}=\frac{-#b#}{#a*b#}-\frac{#a#}{#a*b#}", skill="a_fr_add", a="a*b", l=r"\text{Penyebut bersama} =",
           ask="Apa penyebut yang bisa dipakai bersama?", why="Kalikan pecahan pertama dengan $#b#/#b#$ dan kedua dengan $#a#/#a#$. Keduanya bernilai satu."),
         S("Kurangi pembilang", "-#b#-#a#=-#b+a#", skill="a_neg_sub", a="-b-a", l="-#b#-#a# =",
           ask="Berapa hasil mengurangi $-#b#$ dengan $#a#$?", why="Mulai di kiri nol lalu bergerak makin ke kiri."),
         S("Tulis hasil", r"\frac{-#b+a#}{#a*b#}=#-(b+a)/(a*b)#", skill="a_fr_sign", a="-Rational(1,a)-Rational(1,b)", l=r"\frac{-#b+a#}{#a*b#} =",
           ask="Berapa nilai seluruh selisih?", why="Penyebut positif, jadi tanda negatif pembilang menjadi tanda pecahan.")],
  a="2..6", b="3..9", where="a<b")
q(r"Hitung $\left(-\dfrac{#a#}{#b#}\right) \times #b*k#$", "-a*k",
  {"a*k": ("a_neg_mul", "Besar hasilnya sudah sesuai. Ada berapa faktor negatif?")},
  steps=[S("Bagi dengan penyebut", r"#b*k#\div#b#=#k#", skill="a_divfact", a="k", l=r"#b*k#\div#b# =",
           ask="Berapa nilai satu bagian dari $#b*k#$?", why="Faktor $#b#$ pada bilangan bulat bisa dibagi habis oleh penyebut."),
         S("Kalikan dengan pembilang", r"(-#a#)\times#k#=-#a*k#", skill="a_neg_mul", a="-a*k", l=r"(-#a#)\times#k# =",
           ask="Apa hasil kali satu bagian dengan pembilang bertanda negatif?", why="Hanya satu faktor yang negatif, jadi hasilnya negatif.")],
  a="2..5", b="3..7", k="2..4", where="gcd(a,b)==1")

# ---------- desimal, persen ----------
node("a_dec_place", "Nilai tempat dan urutan desimal", "Decimal place value and order", "a_place a_fr_mean", 1.4)
lesson("Tempat pertama di kanan koma menyatakan persepuluhan, lalu perseratusan dan perseribuan. Sejajarkan koma dan bandingkan dari kiri. Nol di ujung kanan bagian desimal tidak mengubah nilai.",
       "0{,}7=0{,}700>0{,}689",
       trap="Lebih banyak angka di belakang koma belum tentu berarti nilainya lebih besar.")
mc(r"Mana yang paling besar?", "$#d:u+a/10#$",
   [("$#d:u+(a-1)/10+c/100#$", "", "Coba tulis $#d:u+a/10#$ dengan dua angka di belakang koma. Bandingkan persepuluhannya."),
    ("$#d:u+(a*10-5)/1000#$", "", "Perhatikan angka pertama setelah koma. Berapa persepuluhan penuh yang ada di sini?"),
    ("$#d:u+(a-1)/10+89/1000#$", "", "Angka terakhirnya besar, tetapi periksa dulu angka tepat setelah koma.")],
   steps=[S("Bandingkan satuan", r"\text{Satuan}=#u#", skill="a_place", a="u", l=r"\text{Satuan} =",
            ask="Berapa bagian bulat setiap pilihan?", why="Semua pilihan punya bagian bulat yang sama. Perbedaan pertama ada setelah koma."),
          S("Periksa persepuluhan", "#u#{,}#a#00>#u#{,}#a-1#89",
            ask="Mana yang paling banyak persepuluhan penuhnya?", why="Hanya $#d:u+a/10#$ yang punya $#a#$ persepuluhan setelah satuan. Pilihan lainnya punya paling banyak $#a-1#$.")],
   a="4..9", u="0..4", c=[6, 7])

node("a_dec_add", "Menjumlah dan mengurangkan desimal", "Adding and subtracting decimals", "a_dec_place a_sub", 1.6)
lesson("Sejajarkan koma agar nilai tempat yang sama bertemu. Kamu bisa mengubah semua suku menjadi perseratusan, lalu menghitung seperti pada bilangan bulat.",
       "0{,}7+0{,}08=0{,}70+0{,}08=0{,}78",
       trap="Sejajarkan koma meski jumlah angka di belakangnya berbeda.")
q(r"Hitung $#d:a/10# + #d:b/100#$", "Rational(a,10)+Rational(b,100)",
  {"Rational(a+b,100)": ("", "Bilangan pertama menyatakan $#a#$ persepuluhan. Berapa perseratusan nilainya?"),
   "Rational(a+b,10)": ("", "Bilangan kedua menyatakan $#b#$ perseratusan. Cek apakah kamu menghitungnya sebagai persepuluhan.")},
  work=work(vals={r"\text{Perseratusan pertama}": "10*a", "#10*a#+#b#": "10*a+b", r"\frac{#10*a+b#}{100}": "Rational(a,10)+Rational(b,100)"}),
  steps=[S("Samakan tempat", r"#d:a/10#=\frac{#10*a#}{100}", skill="a_dec_place", a="10*a", l=r"\text{Perseratusan pertama} =",
           ask="Ada berapa perseratusan dalam $#d:a/10#$?", why="Setiap persepuluhan memuat sepuluh perseratusan."),
         S("Jumlahkan", "#10*a#+#b#=#10*a+b#", skill="a_add", a="10*a+b", l="#10*a#+#b# =",
           ask="Berapa jumlah perseratusannya?", why="Sekarang kedua bilangan menghitung satuan yang sama."),
         S("Tulis desimal", r"\frac{#10*a+b#}{100}=#d:(10*a+b)/100#", skill="a_dec_place", a="Rational(a,10)+Rational(b,100)", l=r"\frac{#10*a+b#}{100} =",
           ask="Bagaimana menulis jumlah itu sebagai desimal?", why="Seratus perseratusan membentuk satu satuan penuh.")],
  a=[4, 7, 9, 12, 14, 16, 25, 32], b=[15, 28, 35, 48, 56, 125])
q(r"Hitung $#n# - #d:a/100#$", "n-Rational(a,100)",
  {"n+1-Rational(a,100)": ("a_sub", "Hasilmu lebih satu satuan. Saat satu satuan ditukar menjadi seratus perseratusan, apakah bagian bulatnya sudah berkurang?")},
  work=work(vals={r"\text{Perseratusan awal}": "100*n", "#100*n#-#a#": "100*n-a", r"\frac{#100*n-a#}{100}": "n-Rational(a,100)"}),
  steps=[S("Ubah ke perseratusan", r"#n#=\frac{#100*n#}{100}", skill="a_dec_place", a="100*n", l=r"\text{Perseratusan awal} =",
           ask="Ada berapa perseratusan dalam $#n#$ satuan?", why="Setiap satuan utuh sama dengan seratus perseratusan."),
         S("Kurangkan", "#100*n#-#a#=#100*n-a#", skill="a_sub", a="100*n-a", l="#100*n#-#a# =",
           ask="Berapa perseratusan yang tersisa?", why="Pengurangnya $#a#$ perseratusan, termasuk bagian bulat jika ada."),
         S("Tulis desimal", r"\frac{#100*n-a#}{100}=#d:n-a/100#", skill="a_dec_place", a="n-Rational(a,100)", l=r"\frac{#100*n-a#}{100} =",
           ask="Berapa nilai sisanya sebagai desimal?", why="Tempat kedua di belakang koma menyatakan perseratusan.")],
  n="2..6", a=[15, 24, 35, 48, 62, 107, 162])

node("a_dec_mul", "Mengalikan desimal", "Multiplying decimals", "a_dec_place a_mulmulti", 1.8)
lesson("Setiap persepuluhan bernilai sepersepuluh satuan. Mengalikan dua persepuluhan menghasilkan perseratusan. Banyak tempat desimal kedua faktor dijumlahkan.",
       r"\frac3{10}\times\frac4{10}=\frac{12}{100}=0{,}12",
       trap="Kalau hasil kali angkanya hanya satu digit, lengkapi tempat yang kosong dengan nol.")
q(r"Hitung $#d:a/10# \times #d:b/10#$", "Rational(a*b,100)",
  {"Rational(a*b,10)": ("", "Baru satu pembagian dengan sepuluh yang terhitung. Kedua faktor semula masing-masing punya satu tempat desimal."),
   "a*b": ("", "Hasil kali bilangan bulatnya sudah sesuai. Berapa kali kamu harus membaginya dengan sepuluh?")},
  steps=[S("Kalikan angka", r"#a#\times#b#=#a*b#", skill="a_mulmulti", a="a*b", l=r"#a#\times#b# =",
           ask="Berapa hasil kali jika kedua faktor dikali sepuluh dulu?", why="Kedua bilangan menyatakan banyaknya persepuluhan."),
         S("Sesuaikan tempat", r"\frac{#a*b#}{10\times10}=#d:a*b/100#", a="Rational(a*b,100)", l=r"\frac{#a*b#}{10\times10} =",
           ask="Hasil tadi harus dibagi berapa?", why="Masing-masing faktor diperbesar sepuluh kali. Akibatnya hasil kali sementara seratus kali nilai semula.")],
  a=[2, 3, 4, 5, 6, 11, 12], b=[3, 4, 6, 7, 8, 9])

node("a_dec_div", "Membagi desimal", "Dividing decimals", "a_dec_mul a_divlong", 2.0)
lesson("Kalikan kedua bilangan dengan faktor yang sama sampai pembaginya bulat. Hasil bagi tetap karena ukuran kelompok dan jumlah yang dibagi berubah sebanding.",
       r"1{,}2\div0{,}3=12\div3=4",
       trap="Kalau pembagi positif kurang dari satu, hasil bagi bilangan positif lebih besar dari bilangan awal.")
q(r"Hitung $#d:a*b/10# \div #d:b/10#$", "a",
  {"Rational(a,10)": ("", "Pembagi sudah dikali sepuluh. Apakah bilangan yang dibagi juga sudah dikali sepuluh?"),
   "a*10": ("", "Setelah kedua bilangan dikali sepuluh, hasil baginya tetap. Perlukah dikali sepuluh lagi?")},
  steps=[S("Hilangkan koma", r"#d:a*b/10#\div#d:b/10#=#a*b#\div#b#", a="10", l=r"\text{Faktor pengali} =",
           ask="Dengan faktor berapa pembaginya menjadi bilangan bulat satu digit?", why="Keduanya sekarang diukur dalam persepuluhan, sehingga banyak kelompok tetap."),
         S("Bagi", r"#a*b#\div#b#=#a#", skill="a_divlong", a="a", l=r"#a*b#\div#b# =",
           ask="Berapa kali $#b#$ termuat dalam $#a*b#$?", why="Cek dengan mengalikan hasilnya dengan $#d:b/10#$ agar kembali ke $#d:a*b/10#$.")],
  a=[6, 8, 12, 15], b=[2, 3, 4, 5])
q(r"Hitung $#n# \div #d:1/k#$", "n*k",
  {"Rational(n,k)": ("", "Itu hasil kali dengan $#d:1/k#$. Apakah potongan sekecil ini muat kurang dari satu kali dalam satu satuan?")},
  steps=[S("Cari isi satuan", r"#k#\times#d:1/k#=1", skill="a_dec_mul", a="k", l=r"\text{Potongan per satuan} =",
           ask="Berapa potongan ukuran $#d:1/k#$ yang membentuk satu utuh?", why="Pembagi menunjukkan ukuran tiap potongan, jadi cari berapa kali ukuran itu mencapai satu."),
         S("Hitung semua", r"#n#\times#k#=#n*k#", skill="a_fr_div", a="n*k", l=r"#n#\times#k# =",
           ask="Berapa potongan dalam $#n#$ satuan?", why="Setiap satuan memuat jumlah potongan yang sama.")],
  n="3..8", k=[2, 4, 5, 10])

node("a_dec_fr", "Mengubah desimal dan pecahan", "Converting decimals and fractions", "a_dec_place a_fr_simp a_divlong", 1.9)
lesson("Nilai tempat terakhir menentukan penyebut saat desimal diubah menjadi pecahan. Untuk arah sebaliknya, bagi pembilang dengan penyebut atau ubah penyebut menjadi pangkat sepuluh kalau bisa.",
       r"0{,}35=\frac{35}{100}=\frac7{20}",
       trap="Pada $0{,}05$, angka $5$ menempati perseratusan. Nol setelah koma ikut menentukan nilainya.")
q(r"Ubah $#d:a/b#$ menjadi pecahan paling sederhana.", "Rational(a,b)",
  {"10*a/b": ("a_dec_place", "Cek posisi angka terakhir. Penyebut mana yang membuat nilai pecahan sepuluh kali lebih kecil dari jawabanmu?"),
   "a/(10*b)": ("a_dec_place", "Coba ubah pecahanmu ke desimal. Apakah komanya bergeser satu tempat terlalu jauh?")},
  work=work(vals={r"\text{Penyebut awal}": "D", r"\operatorname{FPB}(#a*D/b#,#D#)": "D/b", r"\frac{#a*D/b#\div#D/b#}{#D#\div#D/b#}": "Rational(a,b)"}),
  steps=[S("Baca tempat terakhir", r"#d:a/b#=\frac{#a*D/b#}{#D#}", skill="a_dec_place", a="D", l=r"\text{Penyebut awal} =",
           ask="Berapa penyebut yang sesuai dengan tempat desimal terakhir?", why="Ada $#floor(log(D,10))#$ angka setelah koma, termasuk nol di depan angka pertama yang bukan nol."),
         S("Cari FPB", r"\operatorname{FPB}(#a*D/b#,#D#)=#D/b#", skill="a_gcf", a="D/b", l=r"\operatorname{FPB}(#a*D/b#,#D#) =",
           ask="Berapa faktor bersama terbesar pembilang dan penyebut?", why="Faktor ini bisa dikeluarkan dari keduanya tanpa mengubah nilai."),
         S("Sederhanakan", r"\frac{#a*D/b#\div#D/b#}{#D#\div#D/b#}=\frac{#a#}{#b#}", skill="a_fr_simp", a="Rational(a,b)", l=r"\frac{#a*D/b#\div#D/b#}{#D#\div#D/b#} =",
           ask="Berapa pecahan setelah keduanya dibagi FPB?", why="Sesudah dibagi FPB, satu-satunya faktor bersama adalah satu.")],
  let={"D": "10 if b==5 else 1000 if b==8 else 100"}, form="lowest", a=[1, 2, 3, 4, 7, 9, 11, 13], b=[4, 5, 8, 20, 25, 50], where="gcd(a,b)==1 and a<b")
q(r"Ubah $\dfrac{#a#}{#b#}$ menjadi desimal.", "Rational(a,b)",
  {"Rational(a,10)+Rational(b,100)": ("", "Garis pecahan menyatakan pembagian. Coba kalikan desimalmu dengan $#b#$. Apakah hasilnya $#a#$?"),
   "Rational(b,a)": ("", "Cek urutan pembagian. Pembilang lebih kecil, jadi desimalnya harus kurang dari satu.")},
  work=work(vals={r"#D#\div#b#": "D/b", r"\text{Pembilang baru}": "a*D/b", r"\frac{#a*D/b#}{#D#}": "Rational(a,b)"}),
  steps=[S("Cari pengali", r"#D#\div#b#=#D/b#", skill="a_divlong", a="D/b", l=r"#D#\div#b# =",
           ask="Dengan apa penyebut dikalikan agar menjadi $#D#$?", why="Penyebut $#D#$ membuat nilai setiap tempat desimal bisa dibaca langsung."),
         S("Sesuaikan pembilang", r"\frac{#a#}{#b#}=\frac{#a*D/b#}{#D#}", skill="a_fr_equiv", a="a*D/b", l=r"\text{Pembilang baru} =",
           ask="Berapa pembilang setelah dikalikan faktor yang sama?", why="Mengalikan pembilang dan penyebut dengan $#D/b#$ menjaga perbandingan."),
         S("Baca desimal", r"\frac{#a*D/b#}{#D#}=#d:a/b#", skill="a_dec_place", a="Rational(a,b)", l=r"\frac{#a*D/b#}{#D#} =",
           ask="Berapa nilai pecahan itu dalam desimal?", why="Penyebut $#D#$ menempatkan angka terakhir di posisi ke-$#floor(log(D,10))#$ setelah koma.")],
  let={"D": "10 if b==5 else 1000 if b==8 else 100"}, form="decimal", a=[1, 2, 3, 4, 7, 9, 11, 13], b=[4, 5, 8, 20, 25, 50], where="gcd(a,b)==1 and a<b")

node("a_pct", "Persen, desimal, dan pecahan", "Percent, decimal, fraction", "a_dec_fr", 1.9)
lesson("Persen berarti per seratus. Hilangkan tanda persen dengan membagi bilangannya dengan seratus.",
       r"8\%=\frac8{100}=0{,}08",
       trap=r"Persentase di atas $100\%$ bernilai lebih dari satu.")
q(r"Tulis $#p#\%$ sebagai desimal.", "Rational(p,100)",
  {"Rational(p,10)": ("", "Itu hasil bagi sepuluh. Berapa pembagi yang ditunjukkan oleh tanda persen?"),
   "p": ("", r"Bandingkan dengan $100\%=1$. Apakah tanda persen bisa langsung dihapus?")},
  steps=[S("Tulis pecahan", r"#p#\%=\frac{#p#}{100}", a="p/100", l=r"#p#\% =",
           ask="Apa penyebut yang dinyatakan oleh tanda persen?", why="Satu persen menyatakan satu dari seratus bagian."),
         S("Ubah ke desimal", r"\frac{#p#}{100}=#d:p/100#", skill="a_dec_fr", a="Rational(p,100)", l=r"\frac{#p#}{100} =",
           ask="Di mana letak koma setelah dibagi seratus?", why="Dua kali pembagian dengan sepuluh menggeser koma dua tempat ke kiri.")],
  form="decimal", p=[2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 18, 24, 35, 45, 60, 72, 80, 110, 125, 150, 175, 250])

node("a_pct_of", "Menghitung persen dari suatu nilai", "Percent of a quantity", "a_pct a_fr_of a_dec_mul", 2.0)
lesson("Tentukan dulu jumlah yang mewakili seratus persen. Satu persen adalah seperseratus jumlah itu. Kalikan dengan persen yang diminta.",
       r"p\%\text{ dari }N=\frac{pN}{100}",
       trap="Angka persen menyatakan bagian dari suatu nilai, jadi hasilnya bergantung pada nilai acuan.")
q(r"Berapa $#p#\%$ dari $#n#$?", "Rational(p*n,100)",
  {"Rational(n,p)": ("", "Membagi dengan $#p#$ memberi satu dari $#p#$ bagian. Persen memakai berapa bagian seluruhnya?"),
   "n-p": ("", "Itu mengurangi $#p#$ satuan. Yang dicari justru besar bagiannya.")},
  steps=[S("Cari satu persen", r"#n#\div100=#d:n/100#", skill="a_pct", a="n/100", l=r"#n#\div100 =",
           ask="Berapa nilai satu persen dari $#n#$?", why="Nilai acuan dibagi menjadi seratus bagian sama besar."),
         S("Ambil bagian", r"#p#\times#d:n/100#=#p*n/100#", skill="a_dec_mul", a="Rational(p*n,100)", l=r"#p#\times#d:n/100# =",
           ask="Berapa nilai $#p#$ bagian seperti itu?", why="Setiap satu persen menyumbang $#d:n/100#$ dari jumlah awal.")],
  p=[5, 10, 15, 20, 25, 30, 40, 60, 75], n=[40, 60, 80, 120, 200, 300], where="p*n%100==0")

node("a_pct_change", "Kenaikan dan penurunan persen", "Percent change", "a_pct_of", 2.3)
lesson("Selisih menyatakan besar perubahan. Untuk mencari persentasenya, bandingkan selisih dengan nilai awal. Untuk mencari nilai baru, tambahkan kenaikan atau kurangi penurunan.",
       r"p=\frac{\text{baru}-\text{awal}}{\text{awal}}\times100\%", ex=2,
       trap=r"Nilai awal menjadi acuan $100\%$, termasuk saat nilainya turun.")
q(r"Harga $#n#$ ribu rupiah naik $#p#\%$. Berapa harga barunya (dalam ribu rupiah)?", "n+Rational(p*n,100)",
  {"n+p": ("a_pct_of", r"Kamu menambahkan $#p#$ ribu. Berapa sebenarnya $#p#\%$ dari $#n#$ ribu?"),
   "Rational(p*n,100)": ("", "Besar kenaikannya sudah sesuai. Berapa harga setelah kenaikan itu ditambahkan?")},
  steps=[S("Hitung kenaikan", r"\frac{#p#}{100}\times#n#=#p*n/100#", skill="a_pct_of", a="p*n/100", l=r"\frac{#p#}{100}\times#n# =",
           ask="Berapa ribu rupiah kenaikannya?", why="Persentase dihitung terhadap harga sebelum naik."),
         S("Tambahkan", "#n#+#p*n/100#=#n+p*n/100#", skill="a_add", a="n+Rational(p*n,100)", l="#n#+#p*n/100# =",
           ask="Berapa harga baru dalam ribu rupiah?", why="Pembeli membayar harga awal ditambah kenaikannya.")],
  p=[5, 10, 15, 20, 25, 30], n=[40, 60, 80, 120, 140, 200, 300], where="p*n%100==0")
q(r"Nilai naik dari $#a#$ menjadi $#a+d#$. Berapa persen kenaikannya?", "Rational(100*d,a)",
  {"d": ("", "Itu selisih nilainya. Berapa persen selisih itu dari $#a#$?"),
   "Rational(100*(a+d),a)": ("", "Itu persentase nilai akhir terhadap nilai awal. Berapa bagian yang merupakan kenaikan saja?"),
   "100*d/(a+d)": ("", r"Selisihnya dibandingkan dengan nilai mana yang mewakili $100\%$?")},
  work=work(vals={"#a+d#-#a#": "d", r"\frac{#d#}{#a#}": "d/a", r"\text{Angka persen}": "100*d/a"}),
  steps=[S("Cari selisih", "#a+d#-#a#=#d#", skill="a_sub", a="d", l="#a+d#-#a# =",
           ask="Berapa besar kenaikannya?", why="Hanya tambahan di atas nilai semula yang dihitung sebagai kenaikan."),
         S("Bandingkan", r"\frac{#d#}{#a#}=#d:d/a#", skill="a_dec_fr", a="d/a", l=r"\frac{#d#}{#a#} =",
           ask="Berapa bagian dari nilai awal yang ditambahkan?", why="Nilai awal menjadi satu utuh karena kenaikan dihitung dari sana."),
         S("Ubah ke persen", r"#d:d/a#\times100\%=#100*d/a#\%", skill="a_pct", a="100*d/a", l=r"\text{Angka persen} =",
           ask="Berapa persen kenaikannya?", why="Satu utuh setara dengan seratus persen.")],
  a=[20, 25, 40, 50, 80, 200], d=[5, 10, 20, 30, 40], where="100*d%a==0")

node("a_pct_rev", "Mencari nilai awal dari persen", "Finding the original value", "a_pct_change a_dec_div", 2.6)
lesson("Harga setelah diskon hanya sebagian dari harga awal. Cari bagian yang masih dibayar, lalu bagi harga akhir dengan bagian itu agar kembali ke satu utuh.",
       r"\text{awal}=\frac{\text{akhir}}{1-p/100}\quad(0\le p<100)",
       trap="Menambah persentase yang sama ke harga diskon memakai acuan yang lebih kecil.")
q(r"Setelah diskon $#p#\%$, harga baju menjadi $#n*(100-p)/100#$ ribu rupiah. Berapa harga awalnya (dalam ribu rupiah)?", "n",
  {"n*(100-p)*(100+p)/10000": ("", r"Diskonnya dihitung dari harga awal. Kalau kamu menambah $#p#\%$ dari harga akhir, apakah nilai rupiahnya sama?"),
   "n*(100-p)**2/10000": ("", "Harga yang diketahui sudah dipotong. Apakah harga sebelum diskon lebih kecil lagi?")},
  work=work(vals={"100-#p#": "100-p", r"#100-p#\%": "(100-p)/100", r"#n*(100-p)/100#\div#d:(100-p)/100#": "n"}),
  steps=[S("Cari persen tersisa", "100-#p#=#100-p#", skill="a_sub", a="100-p", l="100-#p# =",
           ask="Berapa persen harga awal yang masih dibayar?", why=r"Harga awal mewakili $100\%$. Potongan mengurangi bagian yang dibayar."),
         S("Ubah ke desimal", r"#100-p#\%=#d:(100-p)/100#", skill="a_pct", a="(100-p)/100", l=r"#100-p#\% =",
           ask="Berapa bagian harga awal dalam desimal?", why="Persen menyatakan banyaknya perseratusan."),
         S("Pulihkan harga", r"#n*(100-p)/100#\div#d:(100-p)/100#=#n#", skill="a_dec_div", a="n", l=r"#n*(100-p)/100#\div#d:(100-p)/100# =",
           ask="Berapa harga yang jika dikali $#d:(100-p)/100#$ memberi harga akhir?", why="Pembagian membatalkan perkalian dengan bagian yang dibayar. Satuannya tetap ribu rupiah.")],
  p=[10, 20, 25, 40, 50], n=[40, 60, 80, 100, 120, 160, 200], where="n*(100-p)%100==0")

# ---------- rasio, satuan ----------
node("a_ratio", "Rasio", "Ratio", "a_fr_simp", 1.8)
lesson("Rasio menyatakan banyaknya bagian untuk masing-masing pihak. Jumlahkan kedua angka rasio untuk mengetahui banyak bagian dalam keseluruhan.",
       r"A:B=2:3\implies\frac{A}{A+B}=\frac25",
       trap="Angka kedua menyatakan bagian pihak kedua, bukan jumlah semua bagian.")
q(r"Uang $#(a+b)*k#$ ribu rupiah dibagi untuk Ani dan Budi dengan perbandingan $#a#:#b#$. Berapa bagian Ani (dalam ribu rupiah)?", "a*k",
  {"Rational((a+b)*k,a)": ("", "Uang seluruhnya untuk dua orang. Ada berapa bagian setelah jatah keduanya digabung?"),
   "b*k": ("", "Itu bagian Budi. Angka mana dalam rasio yang menyatakan bagian Ani?")},
  work=work(vals={"#a#+#b#": "a+b", r"#(a+b)*k#\div#a+b#": "k", r"#a#\times#k#": "a*k"}),
  steps=[S("Hitung semua bagian", "#a#+#b#=#a+b#", skill="a_add", a="a+b", l="#a#+#b# =",
           ask="Ada berapa bagian untuk Ani dan Budi bersama?", why="Ani mendapat $#a#$ bagian, sedangkan Budi mendapat $#b#$ bagian dengan nilai per bagian yang sama."),
         S("Cari satu bagian", r"#(a+b)*k#\div#a+b#=#k#", skill="a_divlong", a="k", l=r"#(a+b)*k#\div#a+b# =",
           ask="Berapa ribu rupiah nilai satu bagian?", why="Uang seluruhnya dibagi rata ke semua bagian."),
         S("Hitung bagian Ani", r"#a#\times#k#=#a*k#", skill="a_mulfact", a="a*k", l=r"#a#\times#k# =",
           ask="Berapa ribu rupiah yang diterima Ani?", why="Nama Ani disebut lebih dulu, jadi jatahnya mengikuti angka pertama dalam rasio.")],
  a="2..5", b="3..7", k="5..12", where="gcd(a,b)==1")

node("a_proportion", "Perbandingan senilai", "Direct proportion", "a_ratio a_fr_equiv a_divfact", 2.0)
lesson("Pada perbandingan senilai, kedua besaran berubah dengan faktor yang sama. Kalau nilai per satuan diketahui, kalikan dengan banyak satuan yang diminta.",
       r"\frac xa=\frac cd\implies x=a\times\frac cd\quad(a,d\ne0)",
       trap="Saat mengalikan kedua ruas, perhatikan pecahan mana yang menyatakan nilai per satuan.")
q(r"Jika $\dfrac{x}{#a#} = \dfrac{#c#}{#d#}$, berapa $x$?", "Rational(a*c,d)",
  {"Rational(a*d,c)": ("", "Periksa urutan rasio. Nilai per satuannya $#c#/#d#$ atau $#d#/#c#$?"),
   "a*c*d": ("", "Di ruas kanan, $#d#$ adalah pembagi. Apakah harus ikut dikalikan?")},
  work=work(vals={r"\text{Pengali}": "a", r"#a#\times#c#": "a*c", "x": "Rational(a*c,d)"}),
  steps=[S("Bebaskan pembilang", r"x=#a#\times\frac{#c#}{#d#}", a="a", l=r"\text{Pengali} =",
           ask="Dengan apa kedua ruas dikalikan agar ruas kiri menjadi $x$?", why="Mengalikan kedua ruas dengan $#a#$ membatalkan pembagian di kiri dan menjaga kesamaan."),
         S("Kalikan pembilang", r"#a#\times#c#=#a*c#", skill="a_fr_mul", a="a*c", l=r"#a#\times#c# =",
           ask="Berapa pembilang baru di ruas kanan?", why="Bilangan bulat mengalikan pembilang, sedangkan penyebut tetap."),
         S("Bagi", r"x=\frac{#a*c#}{#d#}=#a*c/d#", skill="a_divlong", a="Rational(a*c,d)", l="x =",
           ask="Berapa hasil pembagian dengan penyebut tadi?", why="Cek dengan membagi hasilnya dengan $#a#$. Nilainya harus $#c#/#d#$.")],
  a=[6, 8, 9, 12], c=[5, 7, 2], d=[3, 4], where="(a*c)%d==0")

node("a_rate", "Laju satuan dan kecepatan", "Unit rate and speed", "a_proportion", 2.1)
lesson("Laju satuan menyatakan perubahan untuk setiap satu satuan waktu. Pada kecepatan tetap, jarak yang ditempuh setiap jam sama.",
       r"v=\frac{s}{t},\qquad s=vt",
       trap="Bedakan jarak dalam beberapa jam dari jarak per jam.")
q(r"Mobil menempuh $#v*t#$ km dalam $#t#$ jam dengan kecepatan tetap. Berapa km yang ditempuh dalam $#s#$ jam?", "v*s",
  {"v": ("", "Itu jarak dalam satu jam. Berapa jam yang diminta?"),
   "v*t*s": ("", "Jarak $#v*t#$ km ditempuh dalam $#t#$ jam. Berapa jarak untuk satu jam saja?"),
   "v*t+s-t": ("a_proportion", "Selisih jam dan selisih kilometer punya satuan berbeda. Berapa kilometer perubahan jarak untuk tiap jam?")},
  steps=[S("Cari laju", r"#v*t#\div#t#=#v#", skill="a_divlong", a="v", l=r"#v*t#\div#t# =",
           ask="Berapa kilometer yang ditempuh tiap jam?", why="Karena kecepatannya tetap, jarak total terbagi rata ke dalam $#t#$ jam."),
         S("Hitung jarak", r"#v#\times#s#=#v*s#", skill="a_proportion", a="v*s", l=r"#v#\times#s# =",
           ask="Berapa jarak yang ditempuh dalam $#s#$ jam?", why="Setiap jam menyumbang $#v#$ km. Satuan jam pada waktu dan pada penyebut laju saling menghapus.")],
  v=[40, 45, 50, 60, 70, 80], t=[2, 3, 4], s=[3, 5, 6, 7], where="s!=t")

node("a_units", "Mengubah satuan panjang, waktu, dan massa", "Converting units", "a_dec_mul a_rate", 2.2)
lesson("Ubah satuan dengan mengalikan rasio dua ukuran yang sama nilainya. Pilih urutan rasio agar satuan lama saling menghapus.",
       r"1\,\text{jam}=60\,\text{menit}=3\,600\,\text{detik}", ex=2,
       trap="Pada km/jam, waktu ada di penyebut. Ubah satuan jarak dan waktu sekaligus.")
q(r"Ubah $#n#$ menit menjadi jam.", "Rational(n,60)",
  {"Rational(n,100)": ("", "Satu jam berisi berapa menit? Coba pakai patokan setengah jam sama dengan $30$ menit."),
   "n*60": ("", "Perkalian dengan $60$ mengubah jam ke menit. Ke arah mana konversi yang diminta?")},
  steps=[S("Tentukan pembagi", r"1\,\text{jam}=60\,\text{menit}", a="60", l=r"\text{Menit per jam} =",
           ask="Berapa menit dalam satu jam?", why="Banyak jam sama dengan banyak kelompok yang masing-masing berisi $60$ menit."),
         S("Bagi dengan enam puluh", r"#n#\div60=#n/60#", skill="a_fr_simp", a="Rational(n,60)", l=r"#n#\div60 =",
           ask="Berapa kelompok satu jam dalam $#n#$ menit?", why="Sisa menit menyatakan sebagian dari satu jam, sehingga hasilnya boleh berupa pecahan.")],
  n=[15, 24, 36, 40, 45, 50, 75, 80, 90, 100, 150, 210])
q(r"Ubah $#v#$ km/jam menjadi m/detik.", "Rational(v*1000,3600)",
  {"Rational(v*3600,1000)": ("", "Faktor itu mengubah m/detik ke km/jam. Periksa satuan mana yang harus hilang."),
   "Rational(v*1000,60)": ("", "Itu jarak per menit. Satu menit berisi berapa detik?")},
  work=work(vals={r"#v#\times1\,000": "v*1000", r"60\times60": "3600", r"#v*1000#\div3\,600": "Rational(v*1000,3600)"}),
  steps=[S("Ubah jarak", r"#v#\times1\,000=#v*1000#", skill="a_place", a="v*1000", l=r"#v#\times1\,000 =",
           ask="Berapa meter yang ditempuh dalam satu jam?", why="Setiap kilometer memuat seribu meter."),
         S("Ubah waktu", r"60\times60=3\,600", skill="a_mulmulti", a="3600", l=r"60\times60 =",
           ask="Berapa detik dalam satu jam?", why="Ada $60$ menit per jam dan $60$ detik per menit."),
         S("Cari laju", r"#v*1000#\div3\,600=#v*1000/3600#", skill="a_rate", a="Rational(v*1000,3600)", l=r"#v*1000#\div3\,600 =",
           ask="Berapa meter yang ditempuh per detik?", why="Jarak yang sama sekarang dinyatakan dalam meter dan waktunya dalam detik.")],
  v=[18, 36, 54, 72, 90, 108, 126, 144])

node("a_units2", "Mengubah satuan luas dan volume", "Converting area and volume units", "a_units a_pow", 2.5)
lesson("Luas memuat dua ukuran panjang, volume memuat tiga. Gunakan faktor konversi panjang untuk setiap ukuran.",
       r"(1\,\text{m})^2=(100\,\text{cm})^2=10\,000\,\text{cm}^2",
       trap="Faktor $100$ untuk meter ke sentimeter baru mengubah satu sisi.")
q(r"$#n#\ \text{m}^2$ sama dengan berapa $\text{cm}^2$?", "n*10000",
  {"n*100": ("", "Satu sisi sudah diubah ke sentimeter. Bagaimana dengan sisi kedua?")},
  steps=[S("Ubah kedua sisi", r"100\times100=10\,000", skill="a_pow", a="10000", l=r"100\times100 =",
           ask="Berapa sentimeter persegi luas persegi dengan sisi satu meter?", why="Satu meter persegi memuat seratus baris dengan seratus persegi satuan per baris."),
         S("Kalikan luas", r"#n#\times10\,000=#n*10000#", skill="a_place", a="n*10000", l=r"#n#\times10\,000 =",
           ask="Berapa sentimeter persegi yang mengisi $#n#$ meter persegi?", why="Setiap meter persegi memuat banyak persegi satuan yang sama.")],
  n="2..30")
q(r"$#n#$ liter sama dengan berapa $\text{cm}^3$?", "n*1000",
  {"n*100": ("", "Itu baru banyak persegi pada alas kubus bersisi $10$ cm. Ada berapa lapisan?"),
   "n*10": ("", "Faktor $10$ baru mengubah satu rusuk dari desimeter ke sentimeter. Volume memakai berapa ukuran panjang?")},
  work=work(vals={r"\text{Rusuk dalam cm}": "10", r"10\times10\times10": "1000", r"#n#\times1\,000": "n*1000"}),
  steps=[S("Ubah rusuk", r"1\,\text{dm}=10\,\text{cm}", skill="a_units", a="10", l=r"\text{Rusuk dalam cm} =",
           ask="Berapa sentimeter panjang rusuk kubus bervolume satu liter?", why="Satu liter sama dengan satu desimeter kubik, yaitu volume kubus dengan rusuk satu desimeter."),
         S("Hitung satu liter", r"10\times10\times10=1\,000", skill="a_pow", a="1000", l=r"10\times10\times10 =",
           ask="Berapa sentimeter kubik dalam kubus itu?", why="Setiap lapisan berisi seratus kubus satuan, dan ada sepuluh lapisan."),
         S("Kalikan volume", r"#n#\times1\,000=#n*1000#", skill="a_place", a="n*1000", l=r"#n#\times1\,000 =",
           ask="Berapa sentimeter kubik dalam $#n#$ liter?", why="Setiap liter menambah seribu sentimeter kubik.")],
  n="2..30")

# ---------- pangkat, akar, nilai mutlak ----------
node("a_pow", "Arti pangkat", "Meaning of powers", "a_mulmulti", 1.4)
lesson("Pangkat bulat positif menghitung berapa kali bilangan pokok muncul sebagai faktor. Mulai dengan satu salinan, lalu kalikan dengan bilangan yang sama sampai jumlah faktornya sesuai.",
       r"3^4=3\times3\times3\times3=81",
       trap="Empat faktor hanya membutuhkan tiga tanda kali.")
q(r"Hitung $#a#^{#n#}$", "a**n",
  {"a*n": ("", "Itu hasil mengalikan bilangan pokok dengan pangkatnya. Coba tulis $#n#$ faktor yang semuanya $#a#$."),
   "a**(n-1)": ("", "Cek banyak faktor $#a#$. Masih perlu satu faktor lagi.")},
  steps=[S("Tulis faktor", "#a#^{#n#}=#s:product_text#", a="n", l=r"\text{Banyak faktor} =",
           ask="Ada berapa faktor $#a#$ dalam perkalian ini?", why="Pangkat menghitung salinan bilangan pokok, termasuk salinan pertama."),
         S("Kalikan bertahap", r"#a**(n-1)#\times#a#=#a**n#", skill="a_mulmulti", a="a**n", l=r"#a**(n-1)#\times#a# =",
           ask="Berapa hasil setelah faktor terakhir ikut dikalikan?", why="Hasil dari $#n-1#$ faktor pertama adalah $#a**(n-1)#$. Kalikan sekali lagi dengan $#a#$.")],
  let={"product_text": "Symbol(r'\\times '.join([str(a)]*int(n)))"}, a="2..10", n="2..5", where="a**n!=a*n and (a**n<=130 or a==10 and n<5)")

node("a_pow_neg", "Pangkat bilangan negatif", "Powers of negative numbers", "a_pow a_neg_mul", 2.0)
lesson("Kurung menentukan apakah tanda negatif ikut dipangkatkan. Kalau ikut, tiap pasangan faktor negatif menghasilkan tanda positif. Pangkat ganjil menyisakan satu faktor negatif.",
       r"-3^2=-(3^2)=-9,\qquad(-3)^2=9", ex=2,
       trap="Saat memasukkan bilangan negatif ke $x^2$, gunakan kurung untuk seluruh nilai $x$.")
q(r"Hitung $-#a#^2$", "-a**2",
  {"a**2": ("", "Hasil itu sesuai untuk $(-#a#)^2$. Apakah ada kurung yang memasukkan tanda negatif ke dalam pangkat?"),
   "-2*a": ("a_pow", r"Pangkat dua meminta dua faktor yang sama. Apa bedanya $#a#^2$ dengan $2\times#a#$?")},
  steps=[S("Tentukan bilangan pokok", r"#a#^2=#a#\times#a#=#a*a#", skill="a_pow", a="a*a", l="#a#^2 =",
           ask="Bagian mana yang terkena pangkat dua?", why="Tanpa kurung, pangkat hanya berlaku pada $#a#$."),
         S("Terapkan tanda", "-#a#^2=-(#a*a#)=-#a*a#", a="-a**2", l="-#a#^2 =",
           ask="Apa pengaruh tanda di depan kuadrat?", why="Tanda di luar pangkat mengambil lawan dari hasil kuadrat.")],
  a="2..12")
q(r"Hitung $(-#a#)^{#n#}$", "(-a)**n",
  {"-(-a)**n": ("a_neg_mul", "Besar hasilnya sudah sesuai. Setelah tanda negatif dipasangkan, berapa yang tersisa?"),
   "-a*n": ("a_pow", "Tulis $-#a#$ sebagai faktor sebanyak $#n#$ kali. Apakah itu sama dengan mengalikannya dengan $#n#$?")},
  work=work(vals={r"\text{Faktor negatif}": "n", r"\text{Sisa tanda negatif}": "n%2", "(-#a#)^{#n#}": "(-a)**n"}),
  steps=[S("Tulis semua faktor", "(-#a#)^{#n#}=#s:product_text#", skill="a_pow", a="n", l=r"\text{Faktor negatif} =",
           ask="Apakah tanda negatif muncul pada setiap faktor?", why="Kurung memasukkan tanda negatif ke dalam bilangan pokok."),
         S("Pasangkan tanda", r"#n#=2\times#floor(n/2)#+#n%2#", skill="a_neg_mul", a="n%2", l=r"\text{Sisa tanda negatif} =",
           ask="Berapa tanda negatif tersisa setelah dipasangkan?", why="Setiap pasangan membalik tanda dua kali. Hanya tanda yang tidak berpasangan yang menentukan tanda akhir."),
         S("Hitung hasil", "(-#a#)^{#n#}=#(-a)**n#", a="(-a)**n", l="(-#a#)^{#n#} =",
           ask="Apa hasil setelah tanda dan besarnya digabung?", why="Besarnya $#a#^{#n#}=#a**n#$. Sisanya nol untuk hasil positif dan satu untuk hasil negatif.")],
  let={"product_text": "Symbol(r'\\times '.join(['(-'+str(a)+')']*int(n)))"}, a="2..6", n="2..4")

node("a_pow_frac", "Pangkat pecahan sebagai bilangan pokok", "Powers of fractions", "a_pow a_fr_mul", 2.0)
lesson("Kalau seluruh pecahan dipangkatkan, setiap faktor memuat pembilang dan penyebut. Keduanya muncul berulang sebanyak pangkatnya.",
       r"\left(\frac ab\right)^n=\frac{a^n}{b^n}\quad(b\ne0)",
       trap="Mengalikan pembilang dan penyebut dengan $n$ hanya menghasilkan pecahan senilai untuk $n$ positif.")
q(r"Hitung $\left(\dfrac{#a#}{#b#}\right)^{#n#}$", "Rational(a,b)**n",
  {"Rational(a**n,b)": ("", "Pangkat pada pembilang sudah sesuai. Berapa kali penyebut muncul dalam perkalian?"),
   "Rational(a*n,b*n)": ("a_pow", "Mengalikan atas dan bawah dengan $#n#$ menjaga nilai semula. Coba kalikan pecahannya dengan dirinya sendiri.")},
  work=work(vals={"#a#^{#n#}": "a**n", "#b#^{#n#}": "b**n", r"\frac{#a#^{#n#}}{#b#^{#n#}}": "Rational(a,b)**n"}),
  steps=[S("Pangkatkan pembilang", "#a#^{#n#}=#a**n#", skill="a_pow", a="a**n", l="#a#^{#n#} =",
           ask="Berapa hasil kali $#n#$ pembilang yang sama?", why="Setiap salinan pecahan menyumbang satu faktor $#a#$ di pembilang."),
         S("Pangkatkan penyebut", "#b#^{#n#}=#b**n#", skill="a_pow", a="b**n", l="#b#^{#n#} =",
           ask="Berapa hasil kali semua penyebut?", why="Aturan perkalian pecahan juga mengalikan semua penyebut."),
         S("Susun hasil", r"\frac{#a#^{#n#}}{#b#^{#n#}}=\frac{#a**n#}{#b**n#}", skill="a_fr_mul", a="Rational(a,b)**n", l=r"\frac{#a#^{#n#}}{#b#^{#n#}} =",
           ask="Berapa nilai pecahan dari kedua hasil tadi?", why="Perkalian berulang tidak mengubah posisi pembilang dan penyebut.")],
  a="1..5", b="2..7", n="2..3", where="gcd(a,b)==1 and a<b")

node("a_sqrt", "Akar kuadrat sempurna", "Perfect square roots", "a_pow", 1.7)
lesson("Akar kuadrat suatu bilangan tak negatif adalah bilangan tak negatif yang kuadratnya sama dengan bilangan semula. Menguadratkan hasil akar mengembalikan bilangan itu, meski akarnya bukan bilangan bulat.",
       r"(\sqrt a)^2=a\quad(a\ge0),\qquad \sqrt{x^2}=\lvert x\rvert", ex=2,
       trap=r"Pada $(\sqrt3)^2$, yang dikalikan dengan dirinya sendiri adalah $\sqrt3$. Hasilnya $3$, bukan $9$.")
q(r"Hitung $\sqrt{#a*a#}$", "a",
  {"Rational(a*a,2)": ("", "Membagi dua berbeda dari mencari akar. Kalau jawabanmu dikuadratkan, apakah hasilnya $#a*a#$?"),
   "-a": ("", "Kuadratnya memang sesuai. Tanda akar meminta hasil yang tidak negatif.")},
  steps=[S("Cari faktor kembar", r"#a#\times#a#=#a*a#", skill="a_pow", a="a", l=r"\text{Panjang sisi} =",
           ask="Bilangan positif apa yang jika dikalikan dengan dirinya menghasilkan $#a*a#$?", why="Luas persegi adalah panjang sisi dikali panjang sisi."),
         S("Pilih akar", r"\sqrt{#a*a#}=#a#", a="a", l=r"\sqrt{#a*a#} =",
           ask="Mana yang dipilih oleh tanda akar, sisi positif atau lawannya?", why="Kedua tanda memberi kuadrat yang sama, tetapi simbol akar kuadrat memilih nilai tak negatif.")],
  a="3..15")
q(r"Hitung $(\sqrt{#a#})^2$", "a",
  {"a**2": ("", r"Itu kuadrat dari $#a#$. Periksa apakah bilangan pokoknya $#a#$ atau $\sqrt{#a#}$."),
   "sqrt(a)": ("", "Itu baru satu faktor. Apa hasil jika dua faktor akar yang sama dikalikan?")},
  steps=[S("Tulis dua faktor", r"(\sqrt{#a#})^2=\sqrt{#a#}\times\sqrt{#a#}", skill="a_pow", a="sqrt(a)", l=r"\text{Satu faktor} =",
           ask="Bilangan mana yang muncul dua kali sebagai faktor?", why="Pangkat dua berlaku pada seluruh isi kurung, termasuk tanda akar."),
         S("Gunakan arti akar", r"\sqrt{#a#}\times\sqrt{#a#}=#a#", a="a", l=r"\sqrt{#a#}\times\sqrt{#a#} =",
           ask=r"Kuadrat dari bilangan $\sqrt{#a#}$ sama dengan apa?", why=r"Justru sifat inilah yang mendefinisikan $\sqrt{#a#}$. Nilai desimalnya tidak perlu dicari.")],
  a="2..30", where="a**0.5%1!=0")

node("a_sqrt_est", "Memperkirakan nilai akar", "Estimating roots", "a_sqrt a_compare", 2.0)
lesson("Cari dua kuadrat sempurna berurutan yang mengapit bilangan di dalam akar. Akar kuadratnya terletak di antara kedua bilangan yang dikuadratkan.",
       r"16<20<25\implies4<\sqrt{20}<5",
       trap="Bandingkan kuadrat kedua batas dengan bilangan di dalam akar, bukan dengan akarnya.")
mc(r"$\sqrt{#n#}$ terletak di antara", "$#a#$ dan $#a+1#$",
   [("$#a-1#$ dan $#a#$", "", "Kuadrat batas atasmu $#a*a#$. Apakah sudah melebihi $#n#$?"),
    ("$#a+1#$ dan $#a+2#$", "", "Kuadrat batas bawahmu $#(a+1)**2#$. Apakah masih lebih kecil dari $#n#$?"),
    (r"$#floor(n/2)-1#$ dan $#floor(n/2)#$", "", "Coba kuadratkan batas bawah pilihan ini. Apakah intervalnya masih mengapit akar?")],
   steps=[S("Cari batas bawah", "#a#^2=#a*a#<#n#", skill="a_pow", a="a*a", l="#a#^2 =",
            ask="Kuadrat sempurna mana yang tepat di bawah $#n#$?", why="Untuk bilangan positif, sisi persegi yang lebih pendek memberi luas lebih kecil."),
          S("Uji tetangganya", "#a+1#^2=#(a+1)**2#>#n#", skill="a_pow", a="(a+1)**2", l="#a+1#^2 =",
            ask="Berapa kuadrat bilangan bulat berikutnya?", why="Kuadrat ini sudah melampaui bilangan di dalam akar."),
          S("Apit akar", r"#a#<\sqrt{#n#}<#a+1#", skill="a_sqrt",
            ask="Di antara bilangan bulat mana akarnya berada?", why="Pada bilangan tak negatif, mengambil akar kuadrat mempertahankan urutan.")],
   n="12..140", let={"a": "floor(sqrt(n))"}, where="n**0.5%1!=0")

node("a_cbrt", "Akar pangkat tiga", "Cube roots", "a_sqrt a_pow_neg", 2.1)
lesson("Akar pangkat tiga mencari bilangan yang jika dipangkatkan tiga menghasilkan bilangan semula. Tiga faktor negatif menyisakan satu tanda negatif, jadi bilangan negatif juga punya akar pangkat tiga real.",
       r"\sqrt[3]{-8}=-2,\qquad(-2)^3=-8", ex=2,
       trap="Angka kecil $3$ menunjukkan banyaknya faktor yang sama, bukan pembagi.")
q(r"Hitung $\sqrt[3]{#a**3#}$", "a",
  {"Rational(a**3,3)": ("", "Coba pangkatkan tiga jawabanmu. Apakah hasilnya $#a**3#$?")},
  steps=[S("Cari tiga faktor", r"#a#\times#a#\times#a#=#a**3#", skill="a_pow", a="a", l=r"\text{Faktor} =",
           ask="Bilangan apa yang jika dipangkatkan tiga menghasilkan $#a**3#$?", why="Faktor yang dicari harus sama di ketiga posisi."),
         S("Baca akar", r"\sqrt[3]{#a**3#}=#a#", a="a", l=r"\sqrt[3]{#a**3#} =",
           ask="Apa akar pangkat tiganya?", why="Pangkat tiga mempertahankan tanda, sehingga akar dari bilangan positif juga positif.")],
  a=[1, 2, 3, 4, 5, 6, 8, 10])
q(r"Hitung $\sqrt[3]{-#a**3#}$", "-a",
  {"a": ("a_pow_neg", "Besarnya sesuai. Apakah tiga faktor positif bisa menghasilkan bilangan negatif?"),
   "-Rational(a**3,3)": ("", "Coba pangkatkan tiga jawabanmu. Apakah hasilnya $-#a**3#$?")},
  work=work(vals={r"\text{Besar akar}": "a", "(-#a#)^3": "-a**3", r"\sqrt[3]{-#a**3#}": "-a"}),
  steps=[S("Cari besarnya", "#a#^3=#a**3#", skill="a_pow", a="a", l=r"\text{Besar akar} =",
           ask="Berapa akar pangkat tiga dari bagian positifnya?", why="Tanda negatif mengubah tanda hasil kali tanpa mengubah besarnya."),
         S("Periksa tanda", "(-#a#)^3=-#a**3#", skill="a_pow_neg", a="-a**3", l="(-#a#)^3 =",
           ask="Tanda apa yang diperlukan pada ketiga faktor?", why="Dua faktor negatif pertama memberi hasil positif, lalu faktor ketiga membuatnya negatif."),
         S("Baca akar", r"\sqrt[3]{-#a**3#}=-#a#", a="-a", l=r"\sqrt[3]{-#a**3#} =",
           ask="Bilangan mana yang pangkat tiganya sesuai?", why="Hanya satu bilangan real yang pangkat tiganya $-#a**3#$.")],
  a=[1, 2, 3, 4, 5, 6, 8, 10])

node("a_sci", "Pangkat sepuluh dan notasi ilmiah", "Powers of ten and scientific notation", "a_pow a_dec_place", 2.1)
lesson("Dalam notasi ilmiah, satu angka bukan nol berada di depan koma pada faktor pertama. Setiap faktor $10$ menggeser koma satu tempat ke kanan. Setiap pembagian dengan $10$ menggesernya ke kiri.",
       r"3{,}2\times10^3=3\,200,\quad 3{,}2\times10^{-2}=0{,}032",
       trap="Hitung perpindahan koma, termasuk saat melewati angka pertama yang bukan nol.")
q(r"Tulis $#d:a/10# \times 10^{#n#}$ sebagai bilangan biasa.", "a*10**(n-1)",
  {"a*10**n": ("", "Mengubah $#d:a/10#$ menjadi $#a#$ sudah memakai satu faktor sepuluh. Berapa faktor yang tersisa?"),
   "a*10**(-n-1)": ("", "Periksa tanda pangkat. Nilai mana yang lebih besar, $10^{#n#}$ atau $1$?")},
  steps=[S("Geser sekali", r"#d:a/10#\times10=#a#", skill="a_dec_place", a="a", l=r"#d:a/10#\times10 =",
           ask="Berapa hasil setelah satu kali dikali sepuluh?", why="Menggeser koma sekali ke kanan mengubah persepuluhan menjadi satuan."),
         S("Gunakan sisanya", r"#a#\times10^{#n-1#}=#a*10**(n-1)#", skill="a_place", a="a*10**(n-1)", l=r"#a#\times10^{#n-1#} =",
           ask="Berapa tempat lagi koma harus bergeser?", why="Dari $#n#$ faktor sepuluh, satu sudah dipakai. Isi tempat kosong di kanan dengan nol.")],
  a=[12, 18, 27, 32, 45, 56, 64, 71, 83, 95], n="3..5")
q(r"Isi pangkatnya: $#d:a/10**n# = #a# \times 10^{\ldots}$", "-n",
  {"n": ("", "Besar pangkatnya sudah sesuai. Apakah $#a#$ harus diperbesar atau diperkecil?"),
   "-n+1": ("a_dec_place", "Hitung juga perpindahan koma dari tepat di kanan $#a#$ ke sebelah kirinya.")},
  steps=[S("Hitung perpindahan", r"#a#\div10^{#n#}=#d:a/10**n#", skill="a_dec_place", a="n", l=r"\text{Banyak tempat} =",
           ask="Berapa tempat koma harus bergeser dari $#a#$ agar nilainya sesuai?", why="Ada $#n-1#$ nol setelah koma sebelum angka $#a#$. Untuk melewati angka itu diperlukan satu perpindahan lagi."),
         S("Tentukan tanda", r"10^{-#n#}=\frac1{10^{#n#}}", a="-n", l=r"\text{Pangkat} =",
           ask="Apa tanda pangkat jika koma bergeser ke kiri?", why="Pangkat negatif menyatakan kebalikan. Mengalikan dengan kebalikan berarti membagi.")],
  a="2..9", n="2..5")

node("a_abs", "Nilai mutlak suatu bilangan", "Absolute value of a number", "a_neg_sub", 1.8)
lesson("Nilai mutlak menyatakan jarak dari nol. Selisih di dalam tanda mutlak memberi jarak antara dua bilangan.",
       r"\lvert-4\rvert=4,\qquad\lvert2-6\rvert=4", fig=numline(lo=-5, hi=2, ivs=[(-4, 0, True, True)]),
       trap="Tanda minus di luar nilai mutlak tetap berlaku sesudah jarak dihitung.")
q(r"Hitung $|#a# - #b#|$", "b-a",
  {"a-b": ("", "Selisih di dalam tanda mutlak sudah sesuai. Apakah jarak bisa bernilai negatif?")},
  steps=[S("Hitung selisih", "#a#-#b#=#a-b#", skill="a_neg_sub", a="a-b", l="#a#-#b# =",
           ask="Berapa nilai di dalam tanda mutlak?", why="Mengurangi bilangan yang lebih besar membawa titik ke kiri nol."),
         S("Ambil jarak", r"\lvert#a-b#\rvert=#b-a#", a="b-a", l=r"\lvert#a-b#\rvert =",
           ask="Berapa jarak titik itu dari nol?", why="Jarak menghitung banyaknya satuan tanpa memperhatikan arah.")],
  a="2..5", b="8..14")
q(r"Hitung $-|-#a#|$", "-a",
  {"a": ("", "Itu nilai bagian di dalam tanda mutlak. Masih ada operasi apa di luarnya?")},
  steps=[S("Ambil jarak", r"\lvert-#a#\rvert=#a#", a="a", l=r"\lvert-#a#\rvert =",
           ask="Berapa jarak $-#a#$ dari nol?", why="Titik di kiri dan kanan nol yang sama jauhnya punya nilai mutlak sama."),
         S("Terapkan tanda luar", r"-\lvert-#a#\rvert=-#a#", skill="a_neg_order", a="-a", l=r"-\lvert-#a#\rvert =",
           ask="Apa yang dilakukan tanda di depan nilai mutlak?", why="Tanda luar mengambil lawan dari jarak yang sudah dihitung.")],
  a="2..40")

node("a_realset", "Bilangan rasional dan irasional", "Rational and irrational numbers", "a_sqrt a_dec_fr", 2.4)
lesson("Bilangan rasional bisa ditulis sebagai hasil bagi dua bilangan bulat dengan penyebut tak nol. Desimalnya berhenti atau berulang mulai suatu tempat. Bilangan real lainnya disebut irasional.",
       r"\frac13=0{,}333\ldots,\qquad\sqrt2\notin\mathbb Q",
       trap="Akar kuadrat bilangan bulat positif bisa rasional jika bilangan di dalam akar adalah kuadrat sempurna.")
mc(r"Mana yang merupakan bilangan irasional?", r"$\sqrt{#p#}$",
   [(r"$\sqrt{#a*a#}$", "", "Coba kuadratkan $#a#$. Apakah akar ini menghasilkan bilangan bulat?"),
    (r"$\dfrac{#a#}{7}$", "", "Ini sudah berbentuk hasil bagi dua bilangan bulat dengan penyebut tak nol."),
    (r"$0{,}333\ldots$", "", "Desimal berulang ini sama dengan $1/3$. Desimal tak berujung masih bisa rasional.")],
   steps=[S("Periksa kuadrat", r"\sqrt{#a*a#}=#a#", skill="a_sqrt", a="a", l=r"\sqrt{#a*a#} =",
            ask="Akar mana yang menghasilkan bilangan bulat?", why="Kuadrat $#a#$ tepat $#a*a#$, sehingga akar ini rasional."),
          S("Kenali pengulangan", r"0{,}333\ldots=\frac13", skill="a_dec_fr", a="1/3", l=r"0{,}333\ldots =",
            ask="Pecahan apa yang menghasilkan desimal berulang ini?", why="Saat satu dibagi tiga, sisa satu muncul terus sehingga angka tiga berulang. Pecahan $#a#/7$ juga rasional."),
          S("Periksa akar lain", "#floor(sqrt(p))#^2<#p#<#floor(sqrt(p))+1#^2",
            ask="Apakah $#p#$ kuadrat sempurna?", why=r"Kuadrat pecahan paling sederhana dengan penyebut lebih dari satu tetap berpenyebut lebih dari satu. Jadi akar bilangan bulat yang bukan kuadrat sempurna, seperti $\sqrt{#p#}$, irasional.")],
   p="2..20", a=[3, 4, 5, 6, 8, 9], where="p**0.5%1!=0")
