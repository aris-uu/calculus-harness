"""Build the public curriculum and deterministic practice variants from JSON.

VARIANTS=5 python content/build.py --only t_pow,a_add --sample out.txt
CONTENT_LANG=en python content/build.py --missing out.json
"""
import argparse
import json
import os
import sys
import time
from collections import Counter
from pathlib import Path

import dsl
import schema
from compiler import compile_all

PUBLIC = dsl.ROOT.parent / "web" / "public"


def compile_sources(source, selected=None):
    if source.errors:
        return {}
    jobs = [(k, q, source.lessons.get(k)) for k, q in source.questions.items()
            if not selected or k in selected]
    compiled = {}
    for (owner, _, _), result in zip(jobs, compile_all(jobs)):
        for path, message in result["errors"]:
            directory = "lessons" if path == "lesson" else "questions"
            source.issue(f"{directory}/{owner}.json", owner, path, message)
        compiled[owner] = result
    return compiled


def summary(q):
    row = [q["id"], q["kind"], len(q["v"]), max(len(v.get("o", ())) for v in q["v"])]
    if "st" in q or "st" in q["v"][0]:
        row.append(1)
    return row


def graph(source, compiled, previous=None):
    c = source.curriculum
    previous = {n["id"]: n["qs"] for g in schema.GROUPS for n in (previous or {}).get(g, [])}

    def questions(k):
        if k in compiled:
            return [summary(q) for q in compiled[k]["qs"]]
        return previous[k]

    # Stable depth-first order, pruning direct edges implied by another prerequisite.
    nodes = {n["id"]: n for n in c["nodes"]}
    macro_skills = {k for k, settings in source.auto.items() if not settings.get("group")}
    ordered, ancestors = [], {}

    def visit(k):
        if k in ancestors:
            return
        node = nodes[k]
        req = node["req"]
        for r in req:
            visit(r)
        # Only a hard path implies another hard prerequisite.
        hard = [r for r in req if r not in node.get("soft", [])]
        indirect = set().union(*(ancestors[r] for r in hard))
        ancestors[k] = indirect.union(hard)
        n = {key: node[key] for key in ("id", "kind", "strand", "title", "en", "req", "lv", "conf")}
        if node.get("description"):
            n["description"] = node["description"]
        if node.get("soft"):
            n["soft"] = node["soft"]
        n["req"] = [r for r in req if r not in indirect or r not in hard]
        n.update(qs=questions(k), topic=node["topic"])
        inside = {}
        used = Counter()
        for i, q in enumerate(source.questions[k], 1):
            demand = list(dict.fromkeys(s["skill"] for s in q.get("steps", [])
                                        if s.get("skill") in nodes and s["skill"] != k))
            if k in compiled and demand:
                n["qs"][i - 1].append(demand)  # steps already set the fifth field
            skills = set(demand) & macro_skills
            used.update(skills)
            if skills and k in source.auto and f"{k}.{i}" in source.auto[k]["q"]:
                inside[f"{k}.{i}"] = sorted(skills)
        if k in source.auto:
            n["auto"] = dict(source.auto[k])
            if inside:
                n["auto"]["u"] = inside
        if used:
            n["drill"] = sorted(used, key=lambda r: (-used[r], r))
        if k in source.lessons:
            n["les"] = 1
        ordered.append(n)

    for k in nodes:
        visit(k)

    def metadata(group):
        return [dict(n, qs=questions(n["id"])) for n in c[group]]
    return dict(strands=c["strands"], nodes=ordered, combos=metadata("combos"), gates=c["gates"],
                exams=metadata("exams"), quizzes=c["quizzes"])


def write_public(source, compiled, owner=None, public=PUBLIC):
    """A single-owner build uses the last published question counts for all other owners."""
    if dsl.LANG not in ("id", "en"):
        raise ValueError("unsupported language")
    if dsl.LANG == "en":
        public = public / "en"
    outputs = {}
    combos = source.ids["combos"]
    for k, result in compiled.items():
        if k not in combos and (owner is None or k == owner):
            outputs[f"q/{k}.json"] = result["qs"]
            if "lesson" in result:
                outputs[f"l/{k}.json"] = result["lesson"]
    if owner is None or owner in combos:
        outputs["q/_combo.json"] = [q for c in source.curriculum["combos"] for q in compiled[c["id"]]["qs"]]
    if dsl.LANG == "id":
        previous = schema.read(public / "graph.json") if owner and (public / "graph.json").exists() else {}
        outputs["graph.json"] = graph(source, compiled, previous)
    written = []
    for rel, obj in outputs.items():
        path = public / rel
        path.parent.mkdir(exist_ok=True, parents=True)
        data = json.dumps(obj, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode()
        if not path.exists() or path.read_bytes() != data:
            temp = path.with_suffix(f".{os.getpid()}.tmp")
            temp.write_bytes(data)
            temp.replace(path)
        written.append(rel)
    if owner is None:
        for folder in ("q", "l"):
            for path in (public / folder).glob("*.json"):
                if path.relative_to(public).as_posix() not in outputs:
                    path.unlink()
    elif owner in source.ids["nodes"] and owner not in source.lessons:
        (public / "l" / f"{owner}.json").unlink(missing_ok=True)
    return written


def build_skill(owner, public=PUBLIC):
    source = schema.Sources()
    if source.errors:
        raise ValueError(source.errors)
    if owner not in source.questions:
        raise ValueError(f"unknown owner {owner}")
    selected = {owner}
    if owner in source.ids["combos"]:
        selected.update(source.ids["combos"])
    path = public / "graph.json"
    known = schema.read(path) if path.exists() else {}
    published = {n["id"] for g in schema.GROUPS for n in known.get(g, [])}
    selected.update(source.questions.keys() - published)
    compiled = compile_sources(source, selected)
    if source.errors:
        raise ValueError(source.errors)
    return write_public(source, compiled, owner, public)


def sample(path, source, compiled):
    with path.open("w", encoding="utf-8") as f:
        for group in schema.GROUPS:
            for n in source.curriculum[group]:
                if n["id"] not in compiled:
                    continue
                result = compiled[n["id"]]
                f.write(f"\n[{n['id']}] {n.get('title', '')} | {n.get('en', '')}\n")
                if "lesson" in result:
                    lesson = result["lesson"]
                    f.write(f"  LESSON {lesson['idea']} | {lesson.get('rule', '')} | {lesson.get('trap', '')}\n")
                for q in result["qs"]:
                    v = q["v"][0]
                    answer = {k: x for k, x in v.items() if k not in ("p", "f", "st", "msg", "g")}
                    f.write(f"  {len(q['v'])}x {v['p']} => {json.dumps(answer, ensure_ascii=False)}\n")
                    for i, step in enumerate(v.get("st", [])):
                        s = {**q["st"][i], **step} if "st" in q else step
                        f.write(f"      {i+1}. {s['d']}: {s['x']}  [{s.get('k', '')}] {s.get('w', '')}\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--only", help="comma-separated owner ids, no public writes")
    parser.add_argument("--sample", type=Path)
    parser.add_argument("--missing", type=Path)
    args = parser.parse_args()
    start = time.monotonic()
    source = schema.Sources(only=args.only.split(",") if args.only else None)
    compiled = compile_sources(source)
    if source.errors:
        for error in source.errors:
            print("ERROR", error, file=sys.stderr)
        return 1
    missing = sorted({text for result in compiled.values() for text in result["missing"]})
    if args.missing:
        args.missing.write_text(json.dumps(missing, ensure_ascii=False, indent=2), encoding="utf-8")
    if args.sample:
        sample(args.sample, source, compiled)
    if not args.only:
        write_public(source, compiled)
    stats = source.report(compiled)["stats"]
    print(f"{len(compiled)} owners, {stats['templates']} templates, {stats['variants']} variants, "
          f"{stats['lessons']} lessons, {len(missing)} untranslated, {time.monotonic()-start:.1f}s")
    return 0


if __name__ == "__main__":
    sys.exit(main())
