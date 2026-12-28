# Style of steps and texts

How a worked step and a student-facing text should read. `CONTENT.md` says what each skill needs; where the two differ on wording, this page wins.
The model skills are `i_ftc1_chain`, `i_sub_def`, `i_sym`, `i_area`, `i_slice`, `i_disk`, `i_washer` and `i_shell` in `content/k_integral.py`.

Write for a student who is behind, reads on a phone, and has seen the method once in class.

## Steps

1. **Use the method taught in class.** A clever route goes in a second question, never in the lesson's example.
2. **One move per step.** Finding an antiderivative and putting in the limits are two moves. Most solutions need 3 to 7 steps.
3. **The formulas alone must make sense.** Most students never open "Kenapa?". Each line must follow from the one before, with nothing done in between.
4. **Show the line where students slip:** the equation before its solution, the numbers going in before the result.
5. **End at the final answer,** simplified, not at a sum still to be worked out.
6. **Say what a letter means before using it.** A step can do it ("Cari jari-jarinya": $R=\dots$), and $V$ or $A$ may simply start the line where the integral is written. Otherwise write the whole expression.
7. **Write maths as a lecturer would:** $\sqrt{2x}$, $4\pi x$, $x^2+4x+C$. SymPy may print $\sqrt2\sqrt x$ or $C+x^2$; then give the step its own `line`.
8. **Fit a phone.** Keep each line short enough for 390 px, so that it does not break in the middle of an equation.

| Part | What it does | Test |
|---|---|---|
| `do` | Says what happens, in 1 to 5 words | "Suku ganjil jadi nol" tells more than "Pasangkan nilai" |
| `ask` | A question the student can answer | Someone who knows the skill gives this step's result, and nothing else. With `boxes` it may be a hint for finding the numbers |
| `why` | Gives the reason | It answers "kenapa boleh?" or "dari mana?" about this very line |

### Example

$\int_{-1}^{1}(x^5+7x^2)\,dx$

Before:

| Step | Line | Kenapa? |
|---|---|---|
| Pasangkan nilai | $f(x)+f(-x)=14x^2$ | Hanya suku berpangkat ganjil yang berubah tanda. |
| Integralkan sisanya | $I=\int_0^1 14x^2\,dx=\left[\frac{14x^3}{3}\right]_0^1$ | Setiap pasangan cukup dihitung sekali. |
| Masukkan batas | $I=\frac{14}{3}$ | Nilai di batas bawah nol. |

It uses a route nobody is taught, never defines $I$, does two things in step 2 and hides the substitution in step 3.

After:

| Step | Line | Kenapa? |
|---|---|---|
| Pisahkan kedua suku | $\int_{-1}^{1}x^5\,dx+\int_{-1}^{1}7x^2\,dx$ | $x^5$ fungsi ganjil dan $7x^2$ fungsi genap, jadi dihitung dengan cara berbeda. |
| Suku ganjil jadi nol | $\int_{-1}^{1}x^5\,dx=0$ | $(-x)^5=-x^5$. Luas di bawah sumbu-$x$ sama besar dengan luas di atasnya, jadi saling menghapus. |
| Suku genap: dua kali separuhnya | $\int_{-1}^{1}7x^2\,dx=2\int_0^1 7x^2\,dx$ | $(-x)^2=x^2$, jadi luas di kiri dan di kanan $0$ sama besar. |
| Cari antiturunannya | $2\left[\frac{7x^3}{3}\right]_0^1$ | Pangkatnya naik menjadi $3$, lalu dibagi $3$. |
| Masukkan batas | $2\left(\frac73-0\right)=\frac{14}{3}$ | Nilai di batas atas dikurangi nilai di batas bawah. |

## Questions

- **Describe a region in words:** "daerah di bawah garis $y=5x$, dari $x=0$ sampai $x=3$", not $0\le y\le 5x$, $0\le x\le 3$.
- **One fact per sentence,** in the order a student would draw it: the region, then what happens to it, then what to find.
- **End with a plain question:** "Berapa volumenya?" or "Tentukan volumenya dengan metode kulit tabung". Don't attach a letter to it ("Hitung volumenya, $V$").
- **Draw a solid.** Students should not have to picture it from text alone. `figs.py` has `slices` (cross-sections), `revolve` (disks and rings) and `shell`.

| Before | After |
|---|---|
| Alas benda adalah daerah $0\le y\le 5x$, $0\le x\le 3$. Penampang tegak lurus sumbu-$x$ berupa persegi dengan satu sisi pada alas. Berapa volumenya? | Alas sebuah benda adalah daerah di bawah garis $y=5x$, dari $x=0$ sampai $x=3$. Setiap irisan yang tegak lurus sumbu-$x$ berbentuk persegi yang berdiri di atas alas. Berapa volumenya? (with a picture) |

## Wording

Read each text aloud. If you would not say it to a friend while pointing at their paper, rewrite it.

- **Say the plain thing.** Name the number, the term or the rule.
- **No riddles.** A question must have one clear answer.
- **No decoration.** Numbers don't "mengalahkan" each other and factors don't "mengembalikan" anything.
- **Everyday words.** Course terms stay (turunan, batas, jari-jari). Bookish ones go:

| Avoid | Write |
|---|---|
| absis, ordinat | nilai $x$, nilai $y$, tinggi |
| integran (when you can point at it) | the expression itself |
| sumbangan, menyumbang | bagian, or the number |
| akumulasi, laju akumulasi | integral, turunan |
| keliru | salah |
| memperoleh, menyatakan | dapat, tulis |

- **Go easy on ", bukan …".** Fine when the wrong thing is a real mistake shown next to the right one. As a habit it sounds machine-made. At most one per skill.
- **Vary the feedback.** Not every reply is "X sudah benar. Bagaimana dengan Y?". Sometimes say what their number is, sometimes give them a value to try.

| Before | After |
|---|---|
| Dua hal menentukan laju akumulasi, yaitu tinggi di ujung dan kecepatan ujung itu bergerak. | Kalau batas atasnya $v(x)$, masukkan $v(x)$ ke $f$, lalu kalikan dengan $v'(x)$. |
| Berapa volume seluruh tumpukan? | Berapa hasilnya setelah $b$ dan $0$ dimasukkan? |
| Kuadrat akar mengembalikan isi akar. | $(\sqrt{2x})^2=2x$. |
| Kedua laju sudah benar. Ujung mana yang mengurangi akumulasi? | Kedua bagiannya benar. Yang dari batas bawah ditambah atau dikurangi? |

## Lesson

- `idea`: what to do and when, in at most three short sentences. Mention the graph's slider here if there is one.
- `rule`: the rule as it is used in class. Two cases go on two lines, so that they fit on a phone.
- `trap`: one mistake students really make, with an example. Never instructions for the graph.
- Every question must be answerable from the lesson or from its own text. If a question needs a new word, explain it in the question.
