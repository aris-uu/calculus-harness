"""Small language for writing the graph and its questions.

node(id, judul, title, "prasyarat ...", level)   starts a node; q()/mc() attach questions to it.
Text may contain #expr#: evaluated by SymPy with the question's parameters, shown as LaTeX.
  #+expr#  always shows a sign      #d:expr#  decimal with a comma      #s:expr#  plain text
"""
import itertools, math, os, random, re
import sympy as sp
from sympy.parsing.sympy_parser import parse_expr, standard_transformations

NODES, STRANDS, GATES, COMBOS = {}, [], [], {}
_cur = None
_strand = None
SYM = {c: sp.Symbol(c) for c in "xyztuhknrspqmvwPVAL"}
SYM["th"] = sp.Symbol("theta")
VARIANTS = int(os.environ.get('VARIANTS', 40))   # versions baked per template
PART = (0, 1)                                     # (i, n): build only every n-th template; build.py runs the parts in parallel
_count = 0
FIG_VARIANTS = 12                                 # figures are bigger


class Content(Exception):
    pass


def strand(id, title, en):
    global _strand
    _strand = id
    STRANDS.append(dict(id=id, title=title, en=en))


def node(id, title, en, req="", lv=1.0, conf=""):
    global _cur
    if id in NODES:
        raise Content(f"duplicate node {id}")
    _cur = dict(id=id, strand=_strand, title=title, en=en, req=req.split(), lv=float(lv), conf=conf.split(), qs=[])
    NODES[id] = _cur


def combo(id, uses):
    """A compound question: needs every skill in `uses` at once. One right answer clears them all;
    a known wrong answer points to the one that failed."""
    global _cur
    if id in COMBOS:
        raise Content(f"duplicate combo {id}")
    _cur = dict(id=id, uses=uses.split(), qs=[])
    COMBOS[id] = _cur


def gate(id, title, en, req):
    """An MA1101 topic: not probed, only used to say what a gap blocks."""
    GATES.append(dict(id=id, title=title, en=en, req=req.split()))


def _params(params, let, where, seed):
    names = list(params)
    pools = []
    for v in params.values():
        if isinstance(v, str) and ".." in v:
            lo, hi = v.split("..")
            v = range(int(lo), int(hi) + 1)
        pools.append(list(v))
    rnd = random.Random(seed)
    combos = [c for c in itertools.product(*pools)
              if not where or eval(where, {"gcd": math.gcd, "len": len}, dict(zip(names, c)))]
    rnd.shuffle(combos)
    yield len(combos)
    for c in combos:
        env = {k: (sp.Integer(v) if isinstance(v, int) else v) for k, v in zip(names, c)}
        for k, e in (let or {}).items():
            env[k] = ev(e, env)
        yield env


def ev(e, env):
    if not isinstance(e, str):
        return sp.sympify(e)
    return parse_expr(e, local_dict={**SYM, **env}, transformations=standard_transformations)


def same(a, b):
    """Equal as functions? Compared at a few points: simplify can take minutes on trig and roots."""
    if a == b:
        return True
    d = a - b
    vs = sorted(d.free_symbols, key=str)
    if not vs:
        return abs(complex(d)) < 1e-9
    f = sp.lambdify(vs, d, "cmath")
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
    return sp.latex(v, ln_notation=True, fold_short_frac=False)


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
            return str(ev(b[2:], env))
        if b.startswith("+"):
            v = tex(ev(b[1:], env))
            return v if v.startswith("-") else "+" + v
        return tex(ev(b, env))
    return re.sub(r"#([^#]+)#", sub, text)


def _add(kind, build, params, let, where):
    n = _cur
    idx = len(n["qs"])
    qid = f"{n['id']}.{idx + 1}"
    global _count
    _count += 1
    if _count % PART[1] != PART[0]:
        n["qs"].append(None)
        return
    out, seen = [], set()
    gen = _params(params, let, where, qid)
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
        if len(out) >= (FIG_VARIANTS if any('<svg' in str(x) for x in (v.get('f', ''), v.get('o', ''))) else VARIANTS):
            break
    if not out:
        raise Content(f"{qid}: no valid variants")
    n["qs"].append(dict(id=qid, kind=kind, space=space, v=out))


def q(prompt, ans, bad=None, *, form=None, labels=None, un=False, pos=False, fig=None, let=None, where=None, **params):
    """Typed answer. ans: expression or list of expressions. bad: {wrong expression: node it points to or ''}."""
    answers = ans if isinstance(ans, list) else [ans]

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
            try:
                w = ev(e, env)
            except ZeroDivisionError:
                continue
            if w.has(sp.nan, sp.zoo, sp.oo):
                continue
            if same(w, vals[0]):
                return None  # unlucky numbers: the mistake would look right
            bads.append([tex(w), tag])
        if bads:
            r["bad"] = bads
        return r
    _add("input", build, params, let, where)


def mc(prompt, right, wrongs, *, fig=None, let=None, where=None, **params):
    """Choice. First option is right. wrongs: text, (text, node), or a function returning an SVG."""
    def build(env):
        def show(o):
            return o(env) if callable(o) else fill(o, env)
        opts = [show(right)]
        tags = [""]
        for w in wrongs:
            t = ""
            if isinstance(w, tuple):
                w, t = w
            opts.append(show(w))
            tags.append(t)
        if len(set(opts)) < len(opts):
            return None
        r = dict(p=fill(prompt, env), o=opts)
        if any(tags):
            r["t"] = tags
        if fig:
            r["f"] = fig(env)
        return r
    _add("mc", build, params, let, where)
