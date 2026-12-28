"""Small language for writing the graph and its questions.

node(id, judul, title, "prasyarat ...", level)   starts a node; q()/mc() attach questions to it.
Text may contain #expr#: evaluated by SymPy with the question's parameters, shown as LaTeX.
  #+expr#  always shows a sign      #d:expr#  decimal with a comma      #s:expr#  plain text

lesson(...) and steps=[S(...)] give a skill its explanation and a question its worked solution. See docs/CONTENT.md.
"""
import itertools, json, math, os, random, re
import sympy as sp
from sympy.parsing.sympy_parser import parse_expr, standard_transformations

NODES, STRANDS, GATES, COMBOS, EXAMS, QUIZZES = {}, [], [], {}, {}, []
TOPICS = []   # (skill, topic) from gate()
BASICS = []   # (skill, question ids, seconds) from basic()
_cur = None
_strand = None
SYM = {c: sp.Symbol(c) for c in "xyztuhknrspqmvwPVAL"}
SYM["th"] = sp.Symbol("theta")
SYM["C"] = sp.Symbol("C")
VARIANTS = int(os.environ.get('VARIANTS', 40))   # versions baked per template
PART = (0, 1)                                     # (i, n): build only every n-th template; build.py runs the parts in parallel
_count = 0
STEP_VARIANTS = min(24, VARIANTS)                 # so are worked solutions
FIG_VARIANTS = 12                                 # figures are bigger


LANG = os.environ.get("CONTENT_LANG", "id")       # "en": every text is looked up in content/en/*.json, see tr()
_en = None
MISSING = set()


class Content(Exception):
    pass


def tr(text):
    """The text in the language being built. Untranslated text stays Indonesian and is listed by build.py."""
    global _en
    if LANG == "id" or not text or not re.search(r"[A-Za-z]{2}", re.sub(r"\$[^$]*\$|#[^#]*#", "", text)):
        return text
    if _en is None:
        _en, d = {}, os.path.join(os.path.dirname(os.path.abspath(__file__)), "en")
        for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            if f.endswith(".json"):
                _en.update(json.load(open(os.path.join(d, f), encoding="utf-8")))
    if text not in _en:
        MISSING.add(text)
    return _en.get(text) or text


# ---------- texts edited in the app ----------
# The editor on the admin page (web/src/editor.ts) shows the templates written here and saves changes as {at, was, now}: at is the
# question ("t_pow.1"), the skill for its title and lesson, or "g:<topic>", "s:<area>", "z:<paper>" for titles. The app shows them at once;
# `npm run copy` in web/ brings them into edits.json, and from the next build on they are part of the content.
_here = os.path.dirname(os.path.abspath(__file__))
EDITS = {}
if os.path.exists(os.path.join(_here, "edits.json")):
    for _e in json.load(open(os.path.join(_here, "edits.json"), encoding="utf-8")):
        EDITS.setdefault(_e["at"], []).append((_e["was"], _e["now"]))
USED = set()      # (at, was) of the edits that found their text
SOURCES = {}      # at -> [[question number or 0, role, template], ...] for the editor


_question = None  # id of the question being filled in


def edited(text, at=None):
    at = at or _question or (_cur["id"] if _cur else "")
    for was, now in EDITS.get(at, ()):
        if text == was:
            USED.add((at, was))
            text = now
    return text


def note(role, *texts, at=None, n=None):
    """Lists texts for the editor, in the order they are read. Left out: figures, and formulas that are only made of numbers put in
    (nothing to reword, and in the app they could not be told apart)."""
    at, n = at or _cur["id"], len(_cur["qs"]) + 1 if n is None else n
    out = SOURCES.setdefault(at, [])
    for t in texts:
        if isinstance(t, str) and t and ("#" not in t or re.search(r"[A-Za-z]{2}", re.sub(r"\$[^$]*\$|#[^#]*#", "", t))):
            e = [n, role, edited(t, f"{at}.{n}" if n else at)]
            if e not in out: out.append(e)


def _note_question(prompt, steps, msg, *more):
    note("p", prompt)
    for role, texts in more: note(role, *texts)
    note("msg", msg)
    for s in steps or ():
        note("d", s["do"]); note("q", s["ask"]); note("x", s["line"] if s["line"] and "#" not in s["line"] else None); note("w", s["why"])


def strand(id, title, en):
    global _strand
    _strand = id
    note("title", title, at="s:" + id, n=0)
    title = edited(title, "s:" + id)
    STRANDS.append(dict(id=id, title=title, en=en))


def node(id, title, en, req="", lv=1.0, conf="", topic=""):
    """topic: id of the topic (gate) this skill belongs to; gates.py lists the skills that do not name theirs."""
    global _cur
    if id in NODES:
        raise Content(f"duplicate node {id}")
    _cur = dict(id=id, strand=_strand, title=title, en=en, req=req.split(), lv=float(lv), conf=conf.split(), qs=[])
    if topic:
        _cur["topic"] = topic
    note("title", title, n=0)
    _cur["title"] = edited(title)
    NODES[id] = _cur


def lesson(idea, rule=None, *, ex=1, fig=None, viz=None, trap=None):
    """Explanation of the current skill. idea: at most three short sentences. rule: LaTeX without $. ex: number of the question
    whose steps are the worked example. fig: SVG (see figs.py). viz: interactive plot (see plotspec). trap: the usual mistake."""
    if "lesson" in _cur:
        raise Content(f"{_cur['id']}: two lessons")
    d = dict(idea=fill(idea, {}), ex=f"{_cur['id']}.{ex}")
    note("idea", idea, n=0); note("rule", rule, n=0); note("trap", trap, n=0)
    if rule:
        d["rule"] = edited(rule)
    if fig:
        d["f"] = fig({}) if callable(fig) else fig
    if viz:
        d["g"] = plotspec({}, **viz)
    if trap:
        d["trap"] = fill(trap, {})
    _cur["lesson"] = d


def exam(id, topics, uses, pts=3):
    """An exam-style problem over several skills; q() after it gives its versions (first=... : the numbers of the original)."""
    global _cur
    id = "x_" + id
    if id in EXAMS:
        raise Content(f"duplicate exam {id}")
    _cur = dict(id=id, topics=topics.split(), uses=uses.split(), pts=pts, qs=[])
    EXAMS[id] = _cur


def quiz(id, title, en, minutes, items, topics, kind="kuis"):
    """A whole paper: items are exam ids."""
    note("title", title, at="z:" + id, n=0)
    QUIZZES.append(dict(id=id, title=edited(title, "z:" + id), en=en, min=minutes, items=["x_" + i for i in items.split()], topics=topics.split(), kind=kind))


def combo(id, uses):
    """A compound question: needs every skill in `uses` at once. One right answer clears them all;
    a known wrong answer points to the one that failed."""
    global _cur
    if id in COMBOS:
        raise Content(f"duplicate combo {id}")
    _cur = dict(id=id, uses=uses.split(), qs=[])
    COMBOS[id] = _cur


def gate(id, title, en, skills=""):
    """A topic: a group of skills on the topics page. Its skills are the ones listed in `skills`, or the nodes with topic=id."""
    for k in skills.split(): TOPICS.append((k, id))
    note("title", title, at="g:" + id, n=0)
    GATES.append(dict(id=id, title=edited(title, "g:" + id), en=en))


def basic(skills, secs):
    """Skills that should become automatic; they get warm-ups. secs: how long a fluent student thinks at most.
    "t_pow:1" takes only that question of a skill, else all its typed and choice questions."""
    for x in skills.split():
        k, _, qs = x.partition(":")
        BASICS.append((k, [f"{k}.{n}" for n in qs.split(",")] if qs else None, secs))


def _params(params, let, where, seed, first=None):
    names = list(params)
    pools = []
    for v in params.values():
        if isinstance(v, str) and ".." in v:
            lo, hi = v.split("..")
            v = range(int(lo), int(hi) + 1)
        pools.append(list(v))
    rnd = random.Random(seed)
    combos = [c for c in itertools.product(*pools)
              if not where or eval(where, {"gcd": math.gcd, "len": len, "Rational": sp.Rational}, dict(zip(names, c)))]
    rnd.shuffle(combos)
    if first:
        f = tuple(first[k] for k in names)
        combos = [f] + [c for c in combos if c != f]
    yield len(combos)
    for c in combos:
        env = {k: (sp.Integer(v) if isinstance(v, int) else v) for k, v in zip(names, c)}
        for k, e in (let or {}).items():
            env[k] = ev(e, env)
        yield env


def ev(e, env):
    if not isinstance(e, str):
        return sp.sympify(e)
    v = parse_expr(e, local_dict={**SYM, **env}, transformations=standard_transformations)
    return sp.Integer(v) if type(v) is int else v   # "r[1]" of a list parameter


def same(a, b):
    """Equal as functions? Compared at a few points: simplify can take minutes on trig and roots."""
    if a == b:
        return True
    d = a - b
    vs = sorted(d.free_symbols, key=str)
    if not vs:
        return abs(complex(d)) < 1e-9
    f = sp.lambdify(vs, d, [{"Abs": abs}, "cmath"])   # cmath has no Abs, which ln|x| needs
    n = 0
    for pt in (0.37, 1.63, 2.71, 3.19, 5.47, 7.13):
        try:
            v = f(*[pt * (1 + 0.31 * i) for i in range(len(vs))])
        except (ZeroDivisionError, ValueError, OverflowError):
            continue
        if abs(v) > 1e-7 * (1 + abs(pt) ** 4):
            return False
        n += 1
    return n > 2


def tex(v):
    return sp.latex(v, ln_notation=True, fold_short_frac=False, inv_trig_style="full")


def dec(v):
    f = sp.nsimplify(v)
    s = format(sp.Float(f, 12), "f") if False else ("%.10f" % float(f)).rstrip("0").rstrip(".")
    return s.replace("-0", "-0") .replace(".", "{,}")


def fill(text, env):
    def sub(m):
        b = m.group(1)
        if b.startswith("d:"):
            return dec(ev(b[2:], env))
        if b.startswith("s:"):
            return tr(str(ev(b[2:], env)))
        if b.startswith("+"):
            v = tex(ev(b[1:], env))
            return v if v.startswith("-") else "+" + v
        return tex(ev(b, env))
    return re.sub(r"#([^#]+)#", sub, tr(edited(text)))


# ---------- worked solutions ----------
def S(do, line=None, skill=None, why=None, *, ask=None, a=None, l=None):
    """One step of a solution.
    do: what is done, a few words. line: the result as LaTeX without $ (default: l followed by a).
    skill: the skill this step uses (default: the question's own). why: the reason, one or two sentences.
    ask: question that leads to this step (hint level 2). a: the result as an expression, so that it can be asked and checked. l: its left side, e.g. "y' ="."""
    if line is None and a is None:
        raise Content(f"step '{do}': give line or a")
    return dict(do=do, line=line, skill=skill, why=why, ask=ask, a=a, l=l)


def _steps(steps, env, answers, labels, un):
    """Fills the steps in and checks them: equal left sides must have equal values, and the last value must be the answer."""
    out, seen = [], {}
    last = None
    for s in steps:
        r = dict(d=fill(s["do"], env))
        if s["skill"]:
            r["k"] = s["skill"]
        if s["why"]:
            r["w"] = fill(s["why"], env)
        if s["ask"]:
            r["q"] = fill(s["ask"], env)
        l = fill(s["l"], env) if s["l"] else ""
        if l:
            r["l"] = l
        if s["a"] is not None:
            v = ev(s["a"], env)
            r["a"] = tex(v)
            if l and not un:
                if l in seen and not same(seen[l], v):
                    raise Content(f"{_cur['id']}: step '{s['do']}' {l} {v} does not equal the earlier {seen[l]}")
                seen[l] = v
            last = v
        r["x"] = fill(s["line"], env) if s["line"] else (l + " " + r["a"]).strip()
        out.append(r)
    if answers and last is not None and steps[-1]["a"] is not None and not any(same(last, a) for a in answers):
        raise Content(f"{_cur['id']}: the last step gives {last}, the answer is {answers}")
    return out


def work(vals=None, solve=None, curve=None, integral=None, limit=None):
    """What the line-by-line checker needs to know. All values are expressions.
    vals={"y'": "2*x"}: left sides the student can choose, with their value.
    solve=("x", ["2", "3"]): an equation in x with these solutions.
    curve="y**2+2*y-x**2": an implicit curve, = 0; y' and y'' follow from it.
    integral=("x*cos(x**2)", "x") or (f, "x", lo, hi).     limit=("sin(x)/x", "x", "0"[, "+" or "-"])."""
    return dict(vals=vals, solve=solve, curve=curve, integral=integral, limit=limit)


def _work(w, env):
    E = lambda e: tex(ev(e, env))
    r = {}
    if w["vals"]:
        r["vals"] = [[fill(l, env), E(e)] for l, e in w["vals"].items()]
    if w["solve"]:
        r["solve"] = [w["solve"][0], [E(e) for e in w["solve"][1]]]
    if w["curve"]:
        F, x, y = ev(w["curve"], env), SYM["x"], SYM["y"]
        d1 = -sp.diff(F, x) / sp.diff(F, y)
        d2 = sp.diff(d1, x) + sp.diff(d1, y) * d1
        r["curve"] = [tex(F), tex(d1), tex(d2)]
    if w["integral"]:
        f, v, *b = w["integral"]
        r["int"] = [E(f), v, *[E(e) for e in b]]
    if w["limit"]:
        f, v, to, *side = w["limit"]
        r["lim"] = [E(f), v, E(to), *[fill(x, env) for x in side]]
    return r


def plotspec(env, x=(-5, 5), y=(-5, 5), fns=(), pts=(), sliders=(), tangent=None, secant=None, fill_=None, rects=None, vlines=(), hlines=(), pi=False):
    """Interactive plot, drawn by web/src/plot.ts. Expressions are in x and the names of the sliders.
    fns: "x**2" or dict(e="x**2", lo=, hi=, dash=1, c=1|2|3).   pts: (x, y[, "open"][, label]).
    sliders: (name, min, max, step, start).   tangent: dict(fn=0, at="a").   secant: dict(fn=0, a="a", h="h").
    fill_: dict(fn=0, g=1 or None, lo=, hi=).   rects: dict(fn=0, lo=, hi=, n="n", at="l"|"r"|"m")."""
    names = {s[0]: sp.Symbol(s[0]) for s in sliders}
    E = lambda e: tex(ev(e, {**env, **names}))
    N = lambda e: float(ev(e, env))
    d = dict(x=[N(v) for v in x], y=[N(v) for v in y])
    if pi: d["pi"] = 1
    if fns: d["fns"] = [dict(e=E(f)) if isinstance(f, str) else {**f, "e": E(f["e"]), **{k: E(f[k]) for k in ("lo", "hi") if k in f}} for f in fns]
    if pts: d["pts"] = [dict(x=E(p[0]), y=E(p[1]), **({"open": 1} if "open" in p[2:] else {}), **{"l": fill(q, env) for q in p[2:] if q != "open"}) for p in pts]
    if sliders: d["sliders"] = [dict(n=n, min=N(a), max=N(b), step=N(st), v=N(v)) for n, a, b, st, v in sliders]
    for k, v in (("tangent", tangent), ("secant", secant), ("fill", fill_), ("rects", rects)):
        if v: d[k] = {q: (E(z) if isinstance(z, str) and q not in ("at",) or q == "at" and k == "tangent" else z) for q, z in v.items() if z is not None}
    if vlines: d["vlines"] = [E(v) for v in vlines]
    if hlines: d["hlines"] = [E(v) for v in hlines]
    return d


def _hoist(out):
    """Step texts that are the same in every version are stored once with the question."""
    if not all("st" in v for v in out) or len({len(v["st"]) for v in out}) > 1:
        return None
    n, base = len(out[0]["st"]), []
    for i in range(n):
        c = {}
        for k in "dkwqlxa":
            vals = {v["st"][i].get(k) for v in out}
            if len(vals) == 1 and None not in vals:
                c[k] = vals.pop()
                for v in out: del v["st"][i][k]
        base.append(c)
    return base


def _extra(r, env, steps, work, viz, msg, answers=(), labels=None, un=False):
    if steps: r["st"] = _steps(steps, env, answers, labels, un)
    if work: r["w"] = _work(work, env)
    if viz: r["g"] = plotspec(env, **viz)
    if msg: r["msg"] = fill(msg, env)
    return r


def _add(kind, build, params, let, where, first=None):
    n = _cur
    idx = len(n["qs"])
    qid = f"{n['id']}.{idx + 1}"
    global _count
    _count += 1
    if _count % PART[1] != PART[0]:
        n["qs"].append(None)
        return
    global _question
    _question = qid
    out, seen = [], set()
    gen = _params(params, let, where, qid, first)
    space = next(gen)
    for env in gen:
        v = build(env)
        if v is None:
            continue
        key = v["p"] + str(v.get("a", v.get("o", [None])[0])) + str(v.get("f", ""))
        if key in seen:
            continue
        seen.add(key)
        out.append(v)
        if len(out) >= (FIG_VARIANTS if any('<svg' in str(x) and 'fig solid' not in str(x) for x in (v.get('f', ''), v.get('o', ''))) else STEP_VARIANTS if 'st' in v else VARIANTS):
            break
    if not out:
        raise Content(f"{qid}: no valid variants")
    _question = None
    st = _hoist(out)
    n["qs"].append(dict(id=qid, kind=kind, space=space, v=out, **({"st": st} if st else {})))


def _bad(t):
    return t if isinstance(t, tuple) else (t, None)


def q(prompt, ans, bad=None, *, form=None, labels=None, un=False, pos=False, fig=None, let=None, where=None, steps=None, work=None, viz=None, first=None, **params):
    """Typed answer. ans: expression or list of expressions. bad: {wrong expression: node it points to or '', or (node, response)}."""
    answers = ans if isinstance(ans, list) else [ans]
    _note_question(prompt, steps, None, ("bad", [_bad(t)[1] for t in (bad or {}).values()]))

    def build(env):
        vals = [ev(a, env) for a in answers]
        for v in vals:
            if v.has(sp.nan, sp.zoo, sp.oo):
                return None
        if un and len(set(vals)) < len(vals):
            return None
        r = dict(p=fill(prompt, env))
        # a decimal question shows a decimal key
        as_dec = form == "decimal" or (not form and "{,}" in r["p"])
        r["a"] = [dec(v) if as_dec and v.is_Rational and not v.is_Integer and set(sp.factorint(v.q)) <= {2, 5} else tex(v) for v in vals]
        if labels:
            r["l"] = [fill(s, env) for s in labels]
        if un:
            r["un"] = 1
        if form:
            r["form"] = form
        if pos:
            r["pos"] = 1
        if fig:
            r["f"] = fig(env)
        bads = []
        for e, tag in (bad or {}).items():
            tag, msg = _bad(tag)
            try:
                w = ev(e, env)
            except ZeroDivisionError:
                continue
            if w.has(sp.nan, sp.zoo, sp.oo):
                continue
            if same(w, vals[0]):
                return None  # unlucky numbers: the mistake would look right
            bads.append([tex(w), tag] + ([fill(msg, env)] if msg else []))
        if bads:
            r["bad"] = bads
        return _extra(r, env, steps, work, viz, None, vals, labels, un)
    _add("input", build, params, let, where, first)


def mc(prompt, right, wrongs, *, fig=None, let=None, where=None, steps=None, viz=None, msg=None, first=None, **params):
    """Choice. First option is right. wrongs: text, (text, node), (text, node, response), or a function returning an SVG. msg: why the right one is right."""
    _note_question(prompt, steps, msg, ("o", [right, *[w[0] if isinstance(w, tuple) else w for w in wrongs]]), ("bad", [w[2] for w in wrongs if isinstance(w, tuple) and len(w) > 2]))

    def build(env):
        def show(o):
            return o(env) if callable(o) else fill(o, env)
        opts = [show(right)]
        tags, says = [""], [""]
        for w in wrongs:
            t = m = ""
            if isinstance(w, tuple):
                w, t, m = (*w, "")[:3]
            opts.append(show(w))
            tags.append(t)
            says.append(fill(m, env) if m else "")
        if len(set(opts)) < len(opts):
            return None
        r = dict(p=fill(prompt, env), o=opts)
        if any(tags):
            r["t"] = tags
        if any(says):
            r["m"] = says
        if fig:
            r["f"] = fig(env)
        return _extra(r, env, steps, None, viz, msg)
    _add("mc", build, params, let, where, first)


# ---------- questions without typing (docs/CONTENT.md has a picture of each) ----------
def _simple(kind, prompt, make, env_check=None, *, fig=None, let=None, where=None, steps=None, viz=None, msg=None, first=None, params, texts=()):
    _note_question(prompt, steps, msg, *texts)

    def build(env):
        r = dict(p=fill(prompt, env))
        x = make(env)
        if x is None: return None
        r.update(x)
        r["a"] = [json.dumps(x, sort_keys=True)]   # only to tell versions apart; removed below
        if fig: r["f"] = fig(env)
        return _extra(r, env, steps, None, viz, msg)
    _add(kind, build, params, let, where, first)
    if _cur["qs"][-1]:
        for v in _cur["qs"][-1]["v"]: v.pop("a", None)


def tap(prompt, expr, right, wrong=None, *, fig=None, let=None, where=None, steps=None, viz=None, msg=None, first=None, **params):
    """Tap a part of an expression. expr: LaTeX with parts marked <<name:...>> (may be nested). right: name, or names that must all be tapped.
    wrong: {name: node or (node, response)}."""
    ok = right.split()

    def make(env):
        t = fill(expr, env)
        while True:
            u = re.sub(r"<<(\w+):((?:(?!<<|>>).)*)>>", r"\\htmlData{tap=\1}{\2}", t, flags=re.S)
            if u == t: break
            t = u
        if "<<" in t or any("tap=%s}" % n not in t for n in ok): raise Content(f"{_cur['id']}: tap parts in {expr}")
        r = dict(e=t, ok=ok)
        w = {n: _bad(x) for n, x in (wrong or {}).items()}
        if any(x[0] for x in w.values()): r["t"] = {n: x[0] for n, x in w.items() if x[0]}
        if any(x[1] for x in w.values()): r["m"] = {n: fill(x[1], env) for n, x in w.items() if x[1]}
        return r
    _simple("tap", prompt, make, fig=fig, let=let, where=where, steps=steps, viz=viz, msg=msg, first=first, params=params, texts=[("bad", [_bad(x)[1] for x in (wrong or {}).values()])])


def flaw(prompt, lines, wrong, fix, *, tag="", let=None, where=None, steps=None, msg=None, first=None, **params):
    """Tap the first wrong line of a solution. lines: LaTeX. wrong: its number from 0. fix: that line put right."""
    _simple("flaw", prompt, lambda env: dict(lines=[fill(x, env) for x in lines], ok=wrong, fix=fill(fix, env), **({"t": tag} if tag else {})), let=let, where=where, steps=steps, msg=msg, first=first, params=params)


def order(prompt, items, extra=(), *, let=None, where=None, steps=None, msg=None, first=None, **params):
    """Put items (text with $LaTeX$) in order; extra: items that do not belong."""
    _simple("order", prompt, lambda env: dict(items=[fill(x, env) for x in items], **({"extra": [fill(x, env) for x in extra]} if extra else {})), let=let, where=where, steps=steps, msg=msg, first=first, params=params, texts=[("o", [*items, *extra])])


def match(prompt, pairs, extra=(), *, let=None, where=None, steps=None, msg=None, first=None, **params):
    """Match left to right. pairs: [(left, right)]; each side is text or a function returning an SVG. extra: right sides without a partner."""
    show = lambda o, env: o(env) if callable(o) else fill(o, env)
    _simple("match", prompt, lambda env: dict(l=[show(a, env) for a, _ in pairs], r=[show(b, env) for _, b in pairs] + [show(x, env) for x in extra]), let=let, where=where, steps=steps, msg=msg, first=first, params=params, texts=[("o", [y for x in pairs for y in x] + list(extra))])


def signs(prompt, points, rows, *, fig=None, let=None, where=None, steps=None, viz=None, msg=None, first=None, **params):
    """Sign chart. points: expressions in rising order. rows: [(label, "+-+", "0u")]: sign on each interval, and at each point 0, u (undefined), + or -."""
    def make(env):
        ps = [ev(p, env) for p in points]
        if any(not (a < b) for a, b in zip(ps, ps[1:])): return None
        rs = [(l, s(env) if callable(s) else s, z(env) if callable(z) else z) for l, s, z in rows]
        if any(len(s) != len(ps) + 1 or len(z) != len(ps) for _, s, z in rs): raise Content(f"{_cur['id']}: sign chart sizes")
        return dict(x=[tex(p) for p in ps], rows=[dict(l=fill(l, env), s=s, z=z) for l, s, z in rs])
    _simple("signs", prompt, make, fig=fig, let=let, where=where, steps=steps, viz=viz, msg=msg, first=first, params=params)


def numline(prompt, sets, lo=-6, hi=6, *, let=None, where=None, steps=None, msg=None, first=None, **params):
    """Mark intervals or points on a number line. sets: [(from, to, "[)")]; None is infinity; a point is (a, a, "[]"). Ends must be whole numbers."""
    def make(env):
        E = lambda e: None if e is None else int(ev(e, env))
        ok = [[E(a), E(b), b_[0] == "[", b_[1] == "]"] for a, b, b_ in sets]
        ends = [e for a, b, *_ in ok for e in (a, b) if e is not None]
        if any(not lo < e < hi for e in ends) or any(a is not None and b is not None and a > b for a, b, *_ in ok): return None
        return dict(lo=lo, hi=hi, ok=ok)
    _simple("numline", prompt, make, let=let, where=where, steps=steps, msg=msg, first=first, params=params)


def graph(prompt, plot, task, *, let=None, where=None, steps=None, msg=None, first=None, **params):
    """Answer on a plot (plot: see plotspec). task: dict(t="point", x=, y=, tol=)  drag a point there;
    dict(t="x", ok=[...], tol=)  tap these x-values on the curve;  dict(t="slope", at=, ok=, tol=)  turn a line through the curve until it is the tangent;
    dict(t="region", cuts=[...], ok=[0, 2])  tap the x-intervals between the cuts, numbered from 0."""
    def make(env):
        N = lambda e: float(ev(e, env))
        t = {k: ([N(z) for z in v] if isinstance(v, (list, tuple)) and k != "ok" or k == "ok" and task["t"] == "x" else v if k == "t" or task["t"] == "region" and k == "ok" else N(v)) for k, v in task.items()}
        return dict(g=plotspec(env, **plot), task=t)
    _simple("graph", prompt, make, let=let, where=where, steps=steps, msg=msg, first=first, params=params)
