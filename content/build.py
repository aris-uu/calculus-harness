"""Builds web/public/graph.json (the graph) and web/public/q/<node>.json (question versions).

python content/build.py [--sample out.txt]     VARIANTS=5 for a quick build while writing content
"""
import hashlib, importlib, json, os, pickle, shutil, sys, time
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
import dsl
MODS = [m for m in ("a_arith", "b_algebra", "c_functions", "d_trig", "e_explog", "f_more", "g_combo", "gates") if os.path.exists(os.path.join(os.path.dirname(__file__), m + ".py"))]


PARTS = 3


def load(mod, part):
    """One share of one content file. Kept in .cache until that file or the tools change."""
    here = os.path.dirname(os.path.abspath(__file__))
    key = hashlib.sha1(repr((PARTS, dsl.VARIANTS)).encode() + b"".join(open(os.path.join(here, f + ".py"), "rb").read() for f in ("dsl", "figs", mod))).hexdigest()
    path = os.path.join(here, ".cache", f"{mod}.{part}.pickle")
    if os.path.exists(path):
        old, data = pickle.load(open(path, "rb"))
        if old == key:
            return data
    dsl.PART = (part, PARTS)
    importlib.import_module(mod)
    data = dsl.NODES, dsl.STRANDS, dsl.GATES, dsl.COMBOS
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
        for qq in n["qs"]:
            for v in qq["v"]:
                for t in [b[1] for b in v.get("bad", [])] + v.get("t", []):
                    if t and t not in N:
                        errs.append(f"{qq['id']}: unknown tag {t}")
    for c in dsl.COMBOS.values():
        for t in c["uses"] + [b[1] for qq in c["qs"] for v in qq["v"] for b in v.get("bad", [])] + [t for qq in c["qs"] for v in qq["v"] for t in v.get("t", [])]:
            if t and t not in N:
                errs.append(f"combo {c['id']}: unknown node {t}")
    for g in dsl.GATES:
        for r in g["req"]:
            if r not in N:
                errs.append(f"gate {g['id']}: unknown node {r}")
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


if __name__ == "__main__":
    t = time.time()
    jobs = [(m, i) for m in MODS for i in range(1 if m == "gates" else PARTS)]
    with ProcessPoolExecutor(min(4, (os.cpu_count() or 2) - 1), max_tasks_per_child=1) as ex:
        for (m, part), (ns, st, ga, co) in zip(jobs, ex.map(load, *zip(*jobs))):
            if part == 0:
                for k in ns:
                    if k in dsl.NODES: sys.exit(f"duplicate node {k}")
                dsl.NODES.update(ns); dsl.STRANDS.extend(st); dsl.GATES.extend(ga); dsl.COMBOS.update(co)
            else:
                for k, n in ns.items():
                    old = dsl.NODES[k]["qs"]
                    dsl.NODES[k]["qs"] = [x or y for x, y in zip(old, n["qs"])]
                for k, n in co.items():
                    old = dsl.COMBOS[k]["qs"]
                    dsl.COMBOS[k]["qs"] = [x or y for x, y in zip(old, n["qs"])]
    errs, order, anc, dropped = check()
    core = set()
    for g in dsl.GATES:
        for r in g["req"]:
            if r in anc: core |= {r} | anc[r]
    for i in order: dsl.NODES[i]["core"] = i in core
    nodes = [dsl.NODES[i] for i in order]
    qs = sum(len(n["qs"]) for n in nodes); vs = sum(len(x["v"]) for n in nodes for x in n["qs"])
    print(f"{len(nodes)} nodes, {qs} question types, {vs} versions baked (templates allow {sum(x['space'] for n in nodes for x in n['qs'])}), {sum(len(n['req']) for n in nodes)} edges ({len(dropped)} redundant removed), {len(core)} core, {len(dsl.GATES)} gates, {len(dsl.COMBOS)} compound, {time.time()-t:.1f}s")
    for e in errs: print("ERROR", e)
    if errs and "--partial" not in sys.argv: sys.exit(1)
    pub = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "web", "public")
    qd = os.path.join(pub, "q")
    shutil.rmtree(qd, ignore_errors=True); os.makedirs(qd)
    put = lambda path, d: json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    for n in nodes:
        put(os.path.join(qd, n["id"] + ".json"), n["qs"])
    put(os.path.join(qd, "_combo.json"), [x for c in dsl.COMBOS.values() for x in c["qs"]])
    short = lambda x: [x["id"], x["kind"], len(x["v"]), max(len(v.get("o", ())) for v in x["v"])]
    combos = [dict(id=c["id"], uses=c["uses"], qs=[short(x) for x in c["qs"]]) for c in dsl.COMBOS.values()]
    meta = [{**n, "qs": [short(x) for x in n["qs"]]} for n in nodes]
    put(os.path.join(pub, "graph.json"), dict(strands=dsl.STRANDS, nodes=meta, combos=combos, gates=dsl.GATES))
    if "--sample" in sys.argv:
        with open(sys.argv[sys.argv.index("--sample") + 1], "w", encoding="utf-8") as f:
            for n in nodes:
                f.write(f"\n[{n['id']}] {n['title']} | {n['en']} | lv {n['lv']} | {' '.join(n['req'])}\n")
                for x in n["qs"]:
                    v = x["v"][0]
                    a = " ; ".join(v["a"]) if "a" in v else "* " + " / ".join("<fig>" if o.startswith("<svg") else o for o in v["o"])
                    f.write(f"  {len(x['v'])}x {v['p']}{' <fig>' if 'f' in v else ''}{' '+str(v['l']) if 'l' in v else ''} => {a}{'  bad ' + ' ; '.join(b[0] for b in v['bad']) if 'bad' in v else ''}{'  form '+v['form'] if 'form' in v else ''}\n")
