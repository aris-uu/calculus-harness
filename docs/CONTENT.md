# Writing content

Read `content/dsl.py` (docstrings) and a neighbouring content file first. `D:/projects/learning/calc-course-plan.md` §5, §7, §9, §15 explain why it is built like this. `docs/SYLLABUS.md` says where to look in the reference book; the app does not use it.

Every skill belongs to one topic: `topic=`, or a line in `gates.py` (`gate(id, title, en, skills)`). The build stops if one has none. Mark a skill that must become automatic with `basic("ids", seconds)`.

Everything a student sees is written and checked beforehand. No AI runs live, so **what you write is what they get**: it must be right, short and specific.

## What each skill (node) needs

1. `lesson(...)`: idea in at most three short sentences, the rule as a formula, the usual trap. Add `viz=` (interactive plot) or `fig=` where a picture carries the idea; leave it out where it would only decorate.
2. Two or three question types: direct, varied (other shape or direction), and for course skills one that cannot be solved by pushing symbols (meaning, choose the method, find the flaw, read a graph). Foundation skills already have their questions: add steps and lessons, add questions only where something important is missing.
3. `steps=[S(...), ...]` on **every typed question** and on choice questions where there is something to work out. `msg=` on the other choice questions: one sentence on why the right one is right.
4. 2 to 5 known mistakes per skill in `bad=`, each with a response: `{"wrong": ("skill it reveals or ''", "response")}`. For `mc`, `(text, skill, response)`.
5. The skill is the right size when one worked example teaches it, 3 to 5 problems show whether someone has it, and failing it has one repair. If two students could fail it for unrelated reasons, split it.

```python
node("t_chain", "Aturan rantai", "Chain rule", "t_pow c_decomp", 5.4, topic="chain", conf="t_prod")
lesson(r"Turunkan luarnya, biarkan dalamnya, lalu kalikan dengan turunan dalamnya.",
       r"\frac{d}{dx}f(g(x)) = f'(g(x))\cdot g'(x)", ex=1,
       trap=r"Lupa mengalikan dengan turunan dalamnya: $\sin(3x)$ bukan menjadi $\cos(3x)$.")
q(r"Turunkan $y = \sin(#a#x^#n#)$.", "a*n*x**(n-1)*cos(a*x**n)",
  {"cos(a*x**n)": ("t_chain", r"Luarnya sudah benar. Bagaimana dengan $#a#x^#n#$ di dalamnya?"),
   "cos(a*n*x**(n-1))": ("t_chain", r"$#a*n#x^{#n-1}$ memang turunan dalamnya. Apakah ia mengganti isi, atau mengalikan?")},
  labels=["$y' =$"], work=work(vals={"y": "sin(a*x**n)", "y'": "a*n*x**(n-1)*cos(a*x**n)"}),
  steps=[S("Fungsi dalam", l="u =", a="a*x**n", skill="c_decomp", ask=r"Apa yang dimasukkan ke dalam $\sin$?", why=r"$\sin$ menerima satu masukan. Masukannya di sini $#a#x^#n#$."),
         S("Turunan dalam", l="u' =", a="a*n*x**(n-1)", skill="t_pow", ask=r"Berapa turunan $#a#x^#n#$?", why="Aturan pangkat."),
         S("Turunan luar", r"\cos(#a#x^#n#)", "t_sin", ask=r"Turunan $\sin u$ terhadap $u$?", why=r"Isinya tidak berubah saat luarnya diturunkan."),
         S("Kalikan", l="y' =", a="a*n*x**(n-1)*cos(a*x**n)", skill="t_chain", ask="Bagaimana kedua turunan digabung?", why="Laju luar dikali laju dalam.")],
  a="2..9", n="2..4")
```

### Steps

How steps and texts should read, with examples: [STYLE.md](STYLE.md).

- One idea per step. Every step names the skill it uses: that is what sends a student to the right repair. A step whose skill is the question's own can leave `skill` out.
- `do`: 1 to 4 words, no full stop. `ask`: a question whose answer is this step, without giving it away (hint level 2). `why`: the reason, one or two sentences. Never restate the step.
- Give `a=` wherever the result is an expression, so that the step can be asked and checked; `l=` is its left side. Steps with the same `l` must have equal values (the build checks this) and the last `a` must be the answer. When two states are not equal (before and after differentiating), use different left sides: that is the point.
- `boxes` instead of `a` when the student writes a whole line: `"boxes": "([[c]]-[[d]])([[c]]+[[d]])"` gives one box per `[[…]]`, and the line follows from it. `ask` may then be a hint for finding the numbers, since `do` already says what to write.
- `"mental": true` on a step of a mental-math trick: something to do in the head once the trick is known. It is not asked in the second guided question. At least two steps must be left, the last one with `a`.
- A trick is a skill with `auto.trick` in `curriculum.json`: `set` (`add`, `mul`, `pow`, `num`, `frac`, `alg`, `geo`) and `ex`, the formula shown in lists.
- A standalone memorized fact is a skill with `auto.fact` in `curriculum.json`: `set` (`num`, `pow`, `frac`, `alg`, `geo`, `trig`) and `ex`. `auto.trick` and `auto.fact` are mutually exclusive. Atomic grid facts continue to use `auto.group` and `auto.grid`.
- Go down to the arithmetic when that is where students at this level slip. Don't skip lines a first-year student would need.
- Another common route: mention it in `why`, or write a second question type.

### Responses to mistakes

- Name what they did or give a check they can do: "Coba $x = 4$. Apakah kedua ruas sama?". A counterexample they compute beats a rule restated.
- Say what was right first if something was. No "Oops", "Salah!", praise, or exclamation marks. Never mention a school level.
- Only write mistakes students really make. If you can't say what was thought to get that answer, leave it out.

### Line checking

`work=work(...)` lets students write their working line by line (see its docstring): `vals` for left sides they can choose from, `solve` for equations, `curve` for implicit differentiation, `integral`, `limit`. Give it for every multi-step course question, and for foundation questions where working takes more than two lines. In `vals`, include the function itself and its derivative as separate left sides.

### Question kinds without typing

Use them when typing isn't the skill. All are in dsl.py: `mc`, `tap` (parts of an expression, `<<name:...>>`, may nest), `flaw` (first wrong line), `order`, `match`, `signs` (sign chart), `numline`, `graph` (drag a point, set a tangent, tap x-values or regions). They take `steps`/`msg` too.

### Language

- Indonesian first, the everyday Indonesian of first-year ITB students: natural, short, "kamu" where a pronoun is needed. Standard course terms: turunan, limit, kekontinuan, titik kritis, teorema dasar kalkulus, luas daerah, benda putar. Decimal comma (`#d:..#` or `{,}`), coordinates with `,` as in existing files, `\ln`, `\dfrac` in prompts.
- `title` in Indonesian, `en` in English. All other English comes later from `content/en/*.json`; don't write English texts now.
- No filler: no introductions, no "Pada soal ini kita akan…".

### Numbers

- Parameters must keep the numbers reasonable by hand (no calculator at ITB). Exclude cases where the trick disappears, coefficients become 0 or 1 by accident, or something is undefined. Aim for at least 12 different versions of typed questions.
- Order of the versions is random but fixed. `first=dict(...)` forces the first one.

## Checking

```
VARIANTS=5 python content/build.py --only i_deriv --sample out.txt   # your file only; writes no public files
python content/build.py --sample out.txt                             # everything, writes web/public
cd web && npm test                                                   # every question through the real answer checker
```

Read the whole sample file as a strict reader: is each number right, each step true, each response fitting the mistake? Solve a few yourself without looking at the key. Never commit `web/public/**`: the integrator rebuilds it.
