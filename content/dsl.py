"""Compile JSON lessons and question templates into deterministic variants.

#expr# inserts LaTeX, #+expr# a signed value, #d:expr# a decimal with a
comma and #s:expr# plain text. See expressions.py for the allowed grammar.
"""
import itertools
import json
import math
import os
import random
import re
from pathlib import Path

import sympy as sp
from expressions import FUNCTIONS, SYM, ev, safe_where
from generators import resolve_figure, resolve_helper

ROOT = Path(__file__).resolve().parent
VARIANTS = int(os.environ.get("VARIANTS", 40))
LANG = os.environ.get("CONTENT_LANG", "id")
_en = None
MISSING = set()


class Content(ValueError):
    pass


def translations():
    return [ROOT / "translations/en.json", *sorted((ROOT / "en").glob("*.json"))]


def tr(text):
    """Fall back to Indonesian, recording untranslated text for --missing."""
    global _en
    if LANG == "id" or not text or not re.search(r"[A-Za-z]{2}", re.sub(r"\$[^$]*\$|#[^#]*#", "", text)):
        return text
    if _en is None:
        _en = {}
        for path in translations():
            _en.update(json.loads(path.read_text("utf-8")))
    if text not in _en:
        MISSING.add(text)
    return _en.get(text) or text


def compile_lesson(source):
    d = dict(idea=fill(source["idea"], {}), ex=f"{source['skill']}.{source.get('ex', 1)}")
    if source.get("rule"):
        d["rule"] = source["rule"]
    if source.get("fig"):
        d["f"] = resolve_figure(source["fig"], {})
    if source.get("viz"):
        d["g"] = plotspec({}, **resolve_helper(source["viz"], {}))
    if source.get("trap"):
        d["trap"] = fill(source["trap"], {})
    return d


PARAM_HELPERS = {"degrees"}


def decode(value):
    """Keep native tuple members native. Explicit $expr numbers are already symbolic."""
    if isinstance(value, list):
        return tuple(map(decode, value))
    if isinstance(value, dict):
        if set(value) == {"$expr"}:
            return ev(value["$expr"], {})
        if set(value) == {"$fn"}:
            return FUNCTIONS[value["$fn"]]
        if "$gen" in value:
            if value["$gen"] not in PARAM_HELPERS:
                raise Content(f"helper {value['$gen']} is not allowed in params")
            return resolve_helper(value, {})
        raise Content("unknown parameter tag")
    return value


def _params(params, let, where, seed, first=None):
    pools = []
    for v in params.values():
        if isinstance(v, str):
            lo, hi = v.split("..")
            v = range(int(lo), int(hi) + 1)
        else:
            v = decode(v)
        if not v or len(v) > 100000:
            raise Content("empty or oversized parameter pool")
        pools.append(v)
    if math.prod(map(len, pools)) > 100000:
        raise Content("parameter space exceeds 100000 combinations")
    combos = [c for c in itertools.product(*pools)
              if not where or safe_where(where, dict(zip(params, c)))]
    random.Random(seed).shuffle(combos)
    if first:
        f = tuple(decode(first[k]) for k in params)
        combos = [f] + [c for c in combos if c != f]
    yield len(combos)
    for c in combos:
        env = {k: (sp.Integer(v) if isinstance(v, int) else v) for k, v in zip(params, c)}
        for k, e in (let or {}).items():
            env[k] = ev(e, env)
        yield env


def same(a, b):
    """Equal as functions? Compared at a few points: simplify can take minutes on trig and roots."""
    if a == b:
        return True
    d = a - b
    vs = sorted(d.free_symbols, key=str)
    if not vs:
        return abs(complex(d)) < 1e-9
    f = sp.lambdify(vs, d, [{"Abs": abs}, "cmath"], dummify=True)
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
    if isinstance(v, bool) or not isinstance(v, (int, float, sp.Basic)):
        raise Content("decimal value must be numeric")
    f = sp.nsimplify(v)
    return ("%.10f" % float(f)).rstrip("0").rstrip(".").replace(".", "{,}")


def _is_terminating(q):
    q = abs(int(q))
    if q == 0:
        return False
    for p in (2, 5):
        while q % p == 0:
            q //= p
    return q == 1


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
    return re.sub(r"#([^#]+)#", sub, tr(text))


# ---------- worked solutions ----------
BOX = re.compile(r"\[\[(.+?)\]\]")


def _boxes(text, env):
    """"([[c]]-[[d]])^2" as (shape with \\square for each box, values of the boxes, the line filled in)."""
    values = [tex(ev(e, env)) for e in BOX.findall(text)]
    if not values:
        raise Content(f"no [[box]] in {text}")
    left = iter(values)
    return fill(BOX.sub(lambda m: r"\square ", text), env), values, fill(BOX.sub(lambda m: next(left), text), env)


def _steps(steps, env, answers, un):
    """Fills the steps in and checks them: equal left sides must have equal values, and the last value must be the answer."""
    out, seen = [], {}
    last = None
    for step in steps:
        s = dict.fromkeys(("skill", "why", "ask", "l", "a", "line", "boxes", "mental"))
        s.update(step)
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
                    raise Content(f"step '{s['do']}' {l} {v} does not equal the earlier {seen[l]}")
                seen[l] = v
            last = v
        done = ""
        if s["boxes"]:
            r["b"], r["ba"], done = _boxes(s["boxes"], env)
        if s["mental"]:
            r["m"] = 1
        r["x"] = fill(s["line"], env) if s["line"] else done or (l + " " + r["a"]).strip()
        out.append(r)
    if answers and last is not None and steps[-1].get("a") is not None and not any(same(last, a) for a in answers):
        raise Content(f"the last step gives {last}, the answer is {answers}")
    return out


def _work(w, env):
    w = {**dict.fromkeys(("vals", "solve", "curve", "integral", "limit")), **w}
    E = lambda e: tex(ev(e, env))
    r = {}
    if w["vals"]:
        r["vals"] = [[fill(l, env), E(e)] for l, e in w["vals"].items()]
    if w["solve"]:
        r["solve"] = [w["solve"][0], [E(e) for e in w["solve"][1]]]
    if w["curve"]:
        F, x, y = ev(w["curve"], env), SYM["x"], SYM["y"]
        if isinstance(F, bool) or not isinstance(F, (int, float, sp.Basic)):
            raise Content("work.curve must evaluate to a mathematical expression")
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
        for k in ("d", "k", "w", "q", "l", "x", "a", "b", "ba", "m"):
            vals = [v["st"][i].get(k) for v in out]
            if vals[0] is not None and all(x == vals[0] for x in vals):
                c[k] = vals[0]
                for v in out: del v["st"][i][k]
        base.append(c)
    return base



def compile_question(owner, template, index=1, variants=VARIANTS):
    qid = f"{owner}.{index}"
    kind = template["kind"]
    gen = _params(template.get("params", {}), template.get("let"), template.get("where"),
                  qid, template.get("first"))
    space = next(gen)
    out, seen = [], set()
    for env in gen:
        v = _variant(template, env)
        if v is None:
            continue
        key = v["p"] + str(v.get("a", v.get("o", [None])[0])) + str(v.get("f", ""))
        if key in seen:
            continue
        seen.add(key)
        if kind not in ("input", "mc"):
            v.pop("a")
        out.append(v)
        has_svg = any("<svg" in str(x) and "fig solid" not in str(x) for x in (v.get("f", ""), v.get("o", "")))
        if len(out) >= min(variants, 12 if has_svg else 24 if "st" in v else variants):
            break
    if not out:
        raise Content(f"{qid}: no valid variants")
    st = _hoist(out)
    return dict(id=qid, kind=kind, space=space, v=out, **({"st": st} if st else {}))


def _bad(t):
    return t if isinstance(t, list) else (t, None)


def _variant(q, env):
    kind = q["kind"]
    r = dict(p=fill(q["prompt"], env))
    vals = []
    if kind == "input":
        answers = q["ans"] if isinstance(q["ans"], list) else [q["ans"]]
        un, pos, labels, form, bad = (q.get(k) for k in ("un", "pos", "labels", "form", "bad"))
        vals = [ev(a, env) for a in answers]
        for v in vals:
            if isinstance(v, bool) or not isinstance(v, sp.Basic):
                raise Content("answer must be mathematical")
            if v.has(sp.nan, sp.zoo, sp.oo):
                return None
        if un and len(set(vals)) < len(vals):
            return None
        # a decimal question shows a decimal key
        as_dec = form == "decimal" or (not form and "{,}" in r["p"])
        r["a"] = [dec(v) if as_dec and v.is_Rational and not v.is_Integer and _is_terminating(v.q) else tex(v) for v in vals]
        if form == "primes":  # the key is the product itself
            if not all(v.is_Integer and 1 < v <= 10000 for v in vals):
                raise Content("form primes needs a whole number from 2 to 10000")
            r["a"] = [r" \times ".join(f"{p}^{{{k}}}" if k > 1 else str(p) for p, k in sorted(sp.factorint(int(v)).items())) for v in vals]
        if labels:
            r["l"] = [fill(s, env) for s in labels]
        if un:
            r["un"] = 1
        if form:
            r["form"] = form
        if pos:
            r["pos"] = 1
        if q.get("fig"):
            r["f"] = resolve_figure(q["fig"], env)
        bads = []
        for e, tag in (bad or {}).items():
            tag, msg, *passed = _bad(tag)
            try:
                w = ev(e, env)
            except ZeroDivisionError:
                continue
            if isinstance(w, bool) or not isinstance(w, sp.Basic):
                raise Content("bad answer must be mathematical")
            if w.has(sp.nan, sp.zoo, sp.oo):
                continue
            if same(w, vals[0]):
                return None  # unlucky numbers: the mistake would look right
            bads.append([tex(w), tag] + ([fill(msg, env) if msg else ""] if msg or passed else []) + passed)
        if bads:
            r["bad"] = bads

    elif kind == "mc":
        opts = [_side(q["right"], env)]
        tags, says = [""], [""]
        for w in q["wrongs"]:
            option, tag, msg = (w + ["", ""])[:3] if isinstance(w, list) else (w, "", "")
            opts.append(_side(option, env))
            tags.append(tag)
            says.append(fill(msg, env) if msg else "")
        if len(set(opts)) < len(opts):
            return None
        r["o"] = opts
        if any(tags):
            r["t"] = tags
        if any(says):
            r["m"] = says
    else:
        x = _simple(q, env)
        if x is None:
            return None
        r.update(x)
        r["a"] = [json.dumps(x, sort_keys=True)]
    if kind != "input" and q.get("fig"):
        r["f"] = resolve_figure(q["fig"], env)
    if q.get("steps"):
        r["st"] = _steps(q["steps"], env, vals, q.get("un"))
    if q.get("work"):
        r["w"] = _work(q["work"], env)
    if q.get("viz"):
        r["g"] = plotspec(env, **resolve_helper(q["viz"], env))
    if q.get("msg"):
        r["msg"] = fill(q["msg"], env)
    if q.get("hints"):
        r["hints"] = [fill(h, env) for h in q["hints"]]
    return r


def _side(option, env):
    return resolve_figure(option, env) if isinstance(option, dict) else fill(option, env)


def _simple(q, env):
    kind = q["kind"]
    if kind == "tap":
        expr, ok, wrong = q["expr"], q["right"].split(), q.get("wrong")
        t = fill(expr, env)
        while True:
            u = re.sub(r"<<(\w+):((?:(?!<<|>>).)*)>>", r"\\htmlData{tap=\1}{\2}", t, flags=re.S)
            if u == t: break
            t = u
        if "<<" in t or any("tap=%s}" % n not in t for n in ok): raise Content(f"tap parts in {expr}")
        r = dict(e=t, ok=ok)
        w = {n: _bad(x) for n, x in (wrong or {}).items()}
        if any(x[0] for x in w.values()): r["t"] = {n: x[0] for n, x in w.items() if x[0]}
        if any(x[1] for x in w.values()): r["m"] = {n: fill(x[1], env) for n, x in w.items() if x[1]}
        return r

    if kind == "flaw":
        return dict(lines=[fill(x, env) for x in q["lines"]], ok=q["wrong"], fix=fill(q["fix"], env),
                    **({"t": q["tag"]} if q.get("tag") else {}))
    if kind == "order":
        return {k: [fill(x, env) for x in q[k]] for k in ("items", "extra") if q.get(k)}
    if kind == "match":
        return dict(l=[_side(a, env) for a, _ in q["pairs"]],
                    r=[_side(b, env) for _, b in q["pairs"]] + [_side(x, env) for x in q.get("extra", [])])
    if kind == "signs":
        points, rows = q["points"], q["rows"]
        ps = [ev(p, env) for p in points]
        if any(not (a < b) for a, b in zip(ps, ps[1:])): return None
        rs = [(l, resolve_helper(s, env), resolve_helper(z, env)) for l, s, z in rows]
        if any(len(s) != len(ps) + 1 or len(z) != len(ps) for _, s, z in rs): raise Content(f"sign chart sizes")
        return dict(x=[tex(p) for p in ps], rows=[dict(l=fill(l, env), s=s, z=z) for l, s, z in rs])
    if kind == "numline":
        sets, lo, hi = q["sets"], q.get("lo", -6), q.get("hi", 6)
        E = lambda e: None if e is None else int(ev(e, env))
        ok = [[E(a), E(b), b_[0] == "[", b_[1] == "]"] for a, b, b_ in sets]
        ends = [e for a, b, *_ in ok for e in (a, b) if e is not None]
        if any(not lo < e < hi for e in ends) or any(a is not None and b is not None and a > b for a, b, *_ in ok): return None
        return dict(lo=lo, hi=hi, ok=ok)
    if kind == "graph":
        task, plot = q["task"], resolve_helper(q["plot"], env)
        N = lambda e: float(ev(e, env))
        t = {k: ([N(z) for z in v] if isinstance(v, (list, tuple)) and k != "ok" or k == "ok" and task["t"] == "x" else v if k == "t" or task["t"] == "region" and k == "ok" else N(v)) for k, v in task.items()}
        return dict(g=plotspec(env, **plot), task=t)
    raise Content(f"unknown question kind {kind}")
