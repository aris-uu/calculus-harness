"""Builds web/public/graph.json (the graph) and web/public/q/<node>.json (question versions).

python content/build.py [--sample out.txt]     VARIANTS=5 for a quick build while writing content
  --only i_deriv,j_apps    builds and checks just these files, writes no public files
CONTENT_LANG=en python content/build.py [--missing out.json]     the English texts, into web/public/en
"""
import collections, hashlib, importlib, json, os, pickle, re, shutil, sys, time
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
import dsl
MODS = [m for m in ("a_arith", "b_algebra", "c_functions", "d_trig", "e_explog", "f_more", "g_combo", "gates", "h_limit", "i_deriv", "j_apps", "k_integral", "l_transc", "n_techint", "o_series", "p_space", "r_partial", "s_double", "t_ode", "x_exams", "x_exams2") if os.path.exists(os.path.join(os.path.dirname(__file__), m + ".py"))]


PARTS = 3


def load(mod, part):
    """One share of one content file. Kept in .cache until that file or the tools change."""
    here = os.path.dirname(os.path.abspath(__file__))
    en = b"" if dsl.LANG == "id" else b"".join(open(os.path.join(here, "en", f), "rb").read() for f in sorted(os.listdir(os.path.join(here, "en"))))
    source = open(os.path.join(here, mod + ".py"), encoding="utf-8").read()
    mine = [(at, es) for at, es in sorted(dsl.EDITS.items()) if '"%s"' % re.sub(r"^(x_|m_|[gsz]:)|\.\d+$", "", at) in source]   # edits from the app touch only their own file
    key = hashlib.sha1(repr((PARTS, mine) if mine else (PARTS,)).encode() + repr((dsl.VARIANTS, dsl.LANG)).encode() + en + b"".join(open(os.path.join(here, f + ".py"), "rb").read() for f in ("dsl", "figs", mod))).hexdigest()
    path = os.path.join(here, ".cache", f"{mod}.{part}{'' if dsl.LANG == 'id' else '.' + dsl.LANG}.pickle")
    if os.path.exists(path):
        old, data = pickle.load(open(path, "rb"))
        if old == key:
            return data
    dsl.PART = (part, PARTS)
    importlib.import_module(mod)
    data = dsl.NODES, dsl.STRANDS, dsl.GATES, dsl.COMBOS, dsl.EXAMS, dsl.QUIZZES, dsl.MISSING, dsl.TOPICS, dsl.BASICS, dsl.SOURCES, dsl.USED
    os.makedirs(os.path.dirname(path), exist_ok=True)
    pickle.dump((key, data), open(path, "wb"))
    return data


def check():
    errs, N = [], dsl.NODES
    for n in N.values():
        for r in n["req"] + n["conf"]:
            if r not in N:
                errs.append(f"{n['id']}: unknown node {r}")
        if not n["qs"]:
            errs.append(f"{n['id']}: no questions")
        for r in n["req"]:
            if r in N and N[r]["lv"] > n["lv"]:
                errs.append(f"{n['id']} (level {n['lv']}) requires harder {r} ({N[r]['lv']})")
    topics = {g["id"] for g in dsl.GATES}
    for n in [*N.values(), *dsl.EXAMS.values()]:
        for qq in n["qs"]:
            for v in qq["v"]:
                tags = v.get("t", [])
                tags = list(tags.values()) if isinstance(tags, dict) else [tags] if isinstance(tags, str) else tags
                for t in [b[1] for b in v.get("bad", [])] + tags + [s.get("k") for s in v.get("st", [])] + [s.get("k") for s in qq.get("st", [])]:
                    if t and t not in N:
                        errs.append(f"{qq['id']}: unknown skill {t}")
        if "lesson" in n and n["lesson"]["ex"] not in {q["id"] for q in n["qs"]}:
            errs.append(f"{n['id']}: lesson example {n['lesson']['ex']} does not exist")
        for t in ([n["topic"]] if "topic" in n else []) + n.get("topics", []):
            if t not in topics:
                errs.append(f"{n['id']}: unknown topic {t}")
        for u in n.get("uses", []):
            if u not in N: errs.append(f"{n['id']}: unknown skill {u}")
    for z in dsl.QUIZZES:
        errs += [f"paper {z['id']}: unknown problem {i}" for i in z["items"] if i not in dsl.EXAMS] + [f"paper {z['id']}: unknown topic {t}" for t in z["topics"] if t not in topics]
    if len(topics) < len(dsl.GATES): errs.append("two topics with one id")
    for k, t in dsl.TOPICS:   # every skill has exactly one topic
        if k not in N: errs.append(f"topic {t}: unknown skill {k}")
        elif "topic" in N[k]: errs.append(f"{k}: in topic {N[k]['topic']} and in {t}")
        else: N[k]["topic"] = t
    for k, qs, secs in dsl.BASICS:
        if k not in N: errs.append(f"basic: unknown skill {k}"); continue
        quick = [x["id"] for x in N[k]["qs"] if x["kind"] in ("input", "mc") and (qs is None or x["id"] in qs)]
        if len(quick) < len(qs or [0]): errs.append(f"basic {k}: no such typed or choice question")
        N[k]["basic"] = dict(q=quick, s=secs)
    for n in N.values():   # the basic skills its steps use, the most used first
        used = collections.Counter(k for qq in n["qs"] for k in {s.get("k") for v in [*qq["v"], qq] for s in v.get("st", [])} if k != n["id"] and "basic" in N.get(k, ()))
        if used: n["drill"] = sorted(used, key=lambda k: (-used[k], k))
        if "basic" in n:   # the other basic skills inside each of its short questions
            inside = {qq["id"]: sorted({s.get("k") for s in [*qq.get("st", []), *qq["v"][0].get("st", [])]} & {k for k in N if "basic" in N[k]} - {n["id"]}) for qq in n["qs"] if qq["id"] in n["basic"]["q"]}
            if any(inside.values()): n["basic"]["u"] = {q: ks for q, ks in inside.items() if ks}
    errs += [f"{n['id']}: no topic" for n in N.values() if "topic" not in n]
    errs += [f"topic {t}: no skills" for t in topics - {n.get("topic") for n in N.values()}]
    for c in dsl.COMBOS.values():
        for t in c["uses"] + [b[1] for qq in c["qs"] for v in qq["v"] for b in v.get("bad", [])] + [t for qq in c["qs"] for v in qq["v"] for t in v.get("t", [])]:
            if t and t not in N:
                errs.append(f"combo {c['id']}: unknown node {t}")
    # topological order, cycle check, redundant edges
    order, state = [], {}

    def visit(i, path):
        if state.get(i) == 2: return
        if state.get(i) == 1:
            errs.append("cycle: " + " > ".join(path + [i])); return
        state[i] = 1
        for r in N[i]["req"]:
            if r in N: visit(r, path + [i])
        state[i] = 2; order.append(i)
    for i in N: visit(i, [])
    anc = {}
    for i in order:
        anc[i] = set().union(*[{r} | anc.get(r, set()) for r in N[i]["req"] if r in N]) if N[i]["req"] else set()
    dropped = []
    for i in order:
        keep = []
        for r in N[i]["req"]:
            if any(r in anc.get(o, ()) for o in N[i]["req"] if o != r): dropped.append((i, r))
            else: keep.append(r)
        N[i]["req"] = keep
    return errs, order, anc, dropped


def merge(into, new, part):
    for k, n in new.items():
        if part == 0:
            if k in into: sys.exit(f"duplicate {k}")
            into[k] = n
        else:
            into[k]["qs"] = [x or y for x, y in zip(into[k]["qs"], n["qs"])]


if __name__ == "__main__":
    t = time.time()
    only = next((sys.argv[i + 1].split(",") for i, a in enumerate(sys.argv) if a == "--only"), None)   # quick check of one's own files; writes nothing
    mods = [m for m in MODS if not only or m in only]
    jobs = [(m, i) for m in mods for i in range(1 if m.startswith("gates") else PARTS)]
    miss, used = set(), set()
    with ProcessPoolExecutor(min(4, (os.cpu_count() or 2) - 1), max_tasks_per_child=1) as ex:
        for (m, part), (ns, st, ga, co, xs, qz, mi, tp, ba, so, us) in zip(jobs, ex.map(load, *zip(*jobs))):
            merge(dsl.NODES, ns, part); merge(dsl.COMBOS, co, part); merge(dsl.EXAMS, xs, part)
            if part == 0:
                have = {s["id"] for s in dsl.STRANDS}
                dsl.STRANDS.extend(s for s in st if s["id"] not in have); dsl.GATES.extend(ga); dsl.TOPICS.extend(tp); dsl.BASICS.extend(ba); dsl.QUIZZES.extend(qz)
                for k, v in so.items(): dsl.SOURCES.setdefault(k, v)
            miss |= mi; used |= us
    N = dsl.NODES
    count = lambda ns: (len(ns), sum(len(n["qs"]) for n in ns), sum(1 for n in ns if "lesson" in n), sum(1 for n in ns for x in n["qs"] if "st" in x or any("st" in v for v in x["v"])))
    print("%d skills, %d question types, %d lessons, %d worked solutions" % count(N.values()), f"+ {len(dsl.EXAMS)} exam problems, {time.time()-t:.1f}s")
    if dsl.LANG != "id": print(f"{len(miss)} texts without translation")
    if "--missing" in sys.argv: json.dump(sorted(miss), open(sys.argv[sys.argv.index("--missing") + 1], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    if not only:
        errs, order, anc, dropped = check()
        for e in errs: print("ERROR", e)
        if errs: sys.exit(1)
        nodes = [N[i] for i in order]
        print(f"{sum(len(n['req']) for n in nodes)} edges ({len(dropped)} redundant removed), {len(dsl.GATES)} topics, {len(dsl.BASICS)} basic skills, {len(dsl.COMBOS)} compound, {len(dsl.QUIZZES)} papers")
        pub = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "web", "public")
        if dsl.LANG != "id": pub = os.path.join(pub, dsl.LANG)   # same questions, other texts
        put = lambda path, d: json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        for d in ("q", "l"):
            shutil.rmtree(os.path.join(pub, d), ignore_errors=True); os.makedirs(os.path.join(pub, d))
        for n in [*nodes, *dsl.EXAMS.values()]: put(os.path.join(pub, "q", n["id"] + ".json"), n["qs"])
        put(os.path.join(pub, "q", "_combo.json"), [x for c in dsl.COMBOS.values() for x in c["qs"]])
        for n in nodes:
            if "lesson" in n: put(os.path.join(pub, "l", n["id"] + ".json"), n["lesson"])
        short = lambda x: [x["id"], x["kind"], len(x["v"]), max(len(v.get("o", ())) for v in x["v"])] + ([1] if "st" in x or "st" in x["v"][0] else [])
        meta = lambda n: {**{k: v for k, v in n.items() if k != "lesson"}, "qs": [short(x) for x in n["qs"]], **({"les": 1} if "lesson" in n else {})}
        lost = [(at, was) for at, es in dsl.EDITS.items() for was, _ in es if (at, was) not in used]
        for at, was in lost: print(f"edits.json: the text of {at} was changed here since, edit not used: {was[:80]}")
        if dsl.LANG == "id":
            put(os.path.join(pub, "texts.json"), dsl.SOURCES)   # for the editor only
            put(os.path.join(pub, "graph.json"), dict(strands=dsl.STRANDS, nodes=[meta(n) for n in nodes], combos=[meta(c) for c in dsl.COMBOS.values()], gates=dsl.GATES, exams=[meta(x) for x in dsl.EXAMS.values()], quizzes=dsl.QUIZZES))
    if "--sample" in sys.argv:
        def key(v, kind):
            if kind == "input": return " ; ".join(v["a"])
            if kind == "mc": return "* " + " / ".join("<fig>" if o.startswith("<svg") else o for o in v["o"])
            return json.dumps({k: x for k, x in v.items() if k not in ("p", "f", "st", "msg")}, ensure_ascii=False)
        with open(sys.argv[sys.argv.index("--sample") + 1], "w", encoding="utf-8") as f:
            for n in [*N.values(), *dsl.EXAMS.values()]:
                f.write(f"\n[{n['id']}] {n.get('title', '')} | {n.get('en', '')} | lv {n.get('lv', '')} | {' '.join(n.get('req', n.get('uses', [])))}\n")
                if "lesson" in n: f.write(f"  LESSON {n['lesson']['idea']} | {n['lesson'].get('rule', '')} | {n['lesson'].get('trap', '')}\n")
                for x in n["qs"]:
                    v = x["v"][0]
                    f.write(f"  {len(x['v'])}x {v['p']}{' <fig>' if 'f' in v else ''}{' '+str(v['l']) if 'l' in v and x['kind'] == 'input' else ''} => {key(v, x['kind'])}{'  bad ' + ' ; '.join(b[0] + (' «' + b[2] + '»' if len(b) > 2 else '') for b in v['bad']) if 'bad' in v else ''}{'  form '+v['form'] if 'form' in v else ''}\n")
                    for i, s in enumerate(v.get("st", ())):
                        s = {**(x["st"][i] if "st" in x else {}), **s}
                        f.write(f"      {i+1}. {s['d']}: {s['x']}  [{s.get('k', '')}] {s.get('w', '')}\n")
