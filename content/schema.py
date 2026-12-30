"""Structural and cross-reference checks shared by the build and Content Studio."""
import inspect
import json
import math
import re
from graphlib import CycleError, TopologicalSorter

import dsl
from expressions import parse
from generators import FIGURES, HELPERS

OWNER = re.compile(r"[a-z][a-z0-9_]{1,60}")
RESERVED_OWNER = re.compile(r"(?:con|prn|aux|nul|com[1-9]|lpt[1-9])", re.I)
NAME = re.compile(r"[A-Za-z][A-Za-z0-9_]*")
_BAD_SVG = re.compile(
    r"<(?:script|foreignObject|iframe|object|embed|style|link|meta|form|base|a|input|button|textarea|select|animate[a-z]*|set|use)\b"
    r"|\bon[a-z]+\s*=|\bstyle\s*=|javascript:|data:|xlink:href|\bhref\s*=",
    re.I,
)


def valid_owner(k):
    return isinstance(k, str) and bool(OWNER.fullmatch(k)) and not RESERVED_OWNER.fullmatch(k)


def is_safe_svg(s):
    if not isinstance(s, str):
        return False
    t = s.strip()
    if not (bool(re.match(r"^<svg(?=[\s>])", t)) and t.endswith("</svg>")):
        return False
    if _BAD_SVG.search(t):
        return False
    if re.search(r"<svg(?=$|[\s>/])", t[4:], re.I) or re.search(r"</svg(?=$|[\s>/])", t[:-6], re.I):
        return False
    return True
GROUPS = ("nodes", "combos", "exams")
REQUIRED = {
    "input": "ans", "mc": "right wrongs", "tap": "expr right", "flaw": "lines wrong fix",
    "order": "items", "match": "pairs", "signs": "points rows", "numline": "sets lo hi",
    "graph": "plot task",
}
OPTIONAL = {"input": "bad labels form un pos work", "tap": "wrong", "flaw": "tag",
            "order": "extra", "match": "extra"}
COMMON = "fig viz steps hints msg params let where first"


class Invalid(ValueError):
    def __init__(self, path, message):
        self.path = path
        self.message = message
        super().__init__(f"{path}: {message}")


def require(test, path, message):
    if not test:
        raise Invalid(path, message)


def string(value):
    return isinstance(value, str) and bool(value.strip())


def positive(n):
    return type(n) in (float, int) and math.isfinite(n) and n > 0


def array(value, path, minimum=0):
    require(isinstance(value, list) and len(value) >= minimum, path, f"expected at least {minimum} array entries")
    return value


def strings(value, path, minimum=0):
    require(all(isinstance(v, str) for v in array(value, path, minimum)), path, "expected strings")


def fields(obj, path, required, optional=""):
    require(isinstance(obj, dict), path, "expected object")
    for k in required.split():
        require(k in obj, f"{path}.{k}", "missing field")
    for k in obj.keys() - set(required.split()) - set(optional.split()):
        raise Invalid(f"{path}.{k}", "unknown field")


def refs(entries, known, path, minimum=0):
    strings(entries, path, minimum)
    require(len(set(entries)) == len(entries), path, "duplicate reference")
    for i, entry in enumerate(entries):
        require(entry in known, f"{path}[{i}]", f"unknown reference {entry}")


def validate_curriculum(c):
    fields(c, "$", "version strands gates nodes combos exams quizzes")
    require(type(c["version"]) is int and c["version"] == 2, "version", "expected version 2")
    ids, owners = {}, set()
    for group in ("strands", "gates", *GROUPS, "quizzes"):
        ids[group] = set()
        for i, row in enumerate(array(c[group], group, int(group in ("strands", "gates", "nodes")))):
            path = f"{group}[{i}]"
            require(isinstance(row, dict) and string(row.get("id")), path, "expected id")
            k = row["id"]
            require(k not in ids[group], path, f"duplicate {k}")
            ids[group].add(k)
            if group in GROUPS:
                require(valid_owner(k) and k not in owners, path, f"invalid or duplicate owner {k}")
                owners.add(k)
            if group in ("nodes", "strands", "gates", "quizzes"):
                for key in ("title", "en"):
                    require(string(row.get(key)), f"{path}.{key}", "expected nonempty title")
            if group in ("strands", "gates"):
                fields(row, path, "id title en")
    levels, groups = {}, {}
    for i, n in enumerate(c["nodes"]):
        path = f"nodes[{i}]"
        fields(n, path, "id strand title en req lv conf topic kind", "description auto soft")
        require(n["kind"] in ("concept", "skill"), path + ".kind", "expected concept or skill")
        if n["kind"] == "concept":
            require("auto" not in n, path + ".auto", "concepts cannot have automaticity settings")
        else:
            auto = n.get("auto")
            fields(auto, path + ".auto", "secs", "qs group grid probe trick fact")
            require(positive(auto["secs"]), path + ".auto.secs", "expected positive seconds")
            if auto.get("qs") is not None:
                strings(auto["qs"], path + ".auto.qs", 1)
            if "group" in auto:
                require(string(auto["group"]) and auto["group"] in ids["nodes"],
                        path + ".auto.group", f"unknown reference {auto['group']}")
                groups[n["id"]] = [auto["group"]]
            if "grid" in auto:
                grid = array(auto["grid"], path + ".auto.grid")
                require(len(grid) == 2 and all(type(v) is int and v >= 1 for v in grid),
                        path + ".auto.grid", "expected two positive integers")
            require(type(auto.get("probe", True)) is bool, path + ".auto.probe", "expected boolean")
            if "trick" in auto:
                fields(auto["trick"], path + ".auto.trick", "set ex")
                require(auto["trick"]["set"] in ("add", "mul", "pow", "num", "frac", "alg", "geo") and string(auto["trick"]["ex"]),
                        path + ".auto.trick", "expected a set and an example")
            if "fact" in auto:
                fields(auto["fact"], path + ".auto.fact", "set ex")
                require(auto["fact"]["set"] in ("num", "pow", "frac", "alg", "geo", "trig") and string(auto["fact"]["ex"]),
                        path + ".auto.fact", "expected a set and an example")
            require(not ("trick" in auto and "fact" in auto), path + ".auto", "cannot be both a trick and a fact")
        require(isinstance(n.get("description", ""), str), path + ".description", "expected text")
        require(positive(n["lv"]), path + ".lv", "invalid level")
        levels[n["id"]] = n["lv"]
        refs([n["strand"]], ids["strands"], path + ".strand")
        refs([n["topic"]], ids["gates"], path + ".topic")
        for key in ("req", "conf"):
            refs(n[key], ids["nodes"], f"{path}.{key}")
        refs(n.get("soft", []), n["req"], path + ".soft")
    unused = ids["gates"] - {n["topic"] for n in c["nodes"]}
    require(not unused, "gates", f"topics without skills: {sorted(unused)}")
    try:
        TopologicalSorter({n["id"]: n["req"] for n in c["nodes"]}).prepare()
    except CycleError as exc:
        raise Invalid("nodes", "cycle: " + " > ".join(exc.args[1])) from exc
    for i, n in enumerate(c["nodes"]):
        for other in n["req"]:
            require(levels[other] <= n["lv"], f"nodes[{i}].req", f"{n['id']} requires harder skill {other}")
    try:
        TopologicalSorter(groups).prepare()
    except CycleError as exc:
        raise Invalid("nodes", "auto.group cycle: " + " > ".join(exc.args[1])) from exc
    for group in ("combos", "exams"):
        for i, row in enumerate(c[group]):
            path = f"{group}[{i}]"
            fields(row, path, "id uses" + (" topics pts" if group == "exams" else ""))
            refs(row["uses"], ids["nodes"], path + ".uses", 1)
            if group == "exams":
                refs(row["topics"], ids["gates"], path + ".topics", 1)
                require(positive(row["pts"]), path + ".pts", "expected positive points")
    for i, row in enumerate(c["quizzes"]):
        path = f"quizzes[{i}]"
        fields(row, path, "id title en min items topics kind")
        refs(row["items"], ids["exams"], path + ".items", 1)
        refs(row["topics"], ids["gates"], path + ".topics", 1)
        require(positive(row["min"]) and string(row["kind"]), path, "invalid time or kind")
    return ids


def generator(spec, registry, path):
    fields(spec, path, "$gen", "args")
    name, args = spec["$gen"], spec.get("args", {})
    require(string(name) and name in registry, path, f"unknown generator {name}")
    require(isinstance(args, dict), path + ".args", "expected object")
    try:
        inspect.signature(registry[name]).bind({}, **args)
    except TypeError as exc:
        raise Invalid(path + ".args", str(exc)) from exc


def _validate_param_value(value, path):
    if isinstance(value, list):
        for i, item in enumerate(value):
            _validate_param_value(item, f"{path}[{i}]")
        return
    if isinstance(value, dict):
        if set(value) == {"$expr"} and isinstance(value["$expr"], str):
            parse(value["$expr"], True)
            return
        if set(value) == {"$fn"} and isinstance(value["$fn"], str) and value["$fn"] in dsl.FUNCTIONS:
            return
        if "$gen" in value:
            generator(value, {k: HELPERS[k] for k in dsl.PARAM_HELPERS}, path)
            return
        raise Invalid(path, "invalid parameter object")
    require(type(value) in (int, float, str, bool), path, "unsupported parameter value")


def side(value, path):
    if isinstance(value, str):
        if value.lstrip().lower().startswith("<svg"):
            require(is_safe_svg(value), path, "unsafe SVG")
    else:
        generator(value, FIGURES, path)


def visual(obj, path):
    if "fig" in obj:
        fig = obj["fig"]
        if isinstance(fig, str):
            require(is_safe_svg(fig), path + ".fig", "expected safe SVG")
        else:
            generator(fig, FIGURES, path + ".fig")
    for key in ("viz", "plot"):
        if key in obj:
            plot = obj[key]
            require(isinstance(plot, dict), f"{path}.{key}", "expected plot object")
            if "$gen" in plot:
                generator(plot, HELPERS, f"{path}.{key}")
            for slider in plot.get("sliders", []):
                require(isinstance(slider, list) and len(slider) == 5 and string(slider[0])
                        and NAME.fullmatch(slider[0]), f"{path}.{key}.sliders", "invalid slider")


def validate_lesson(lesson, owner, count=None):
    fields(lesson, "$", "skill idea ex", "rule trap fig viz")
    require(lesson["skill"] == owner, "skill", "lesson skill must match owner")
    require(string(lesson["idea"]), "idea", "expected explanation")
    for key in ("rule", "trap"):
        require(isinstance(lesson.get(key, ""), str), key, "expected text")
    ex = lesson["ex"]
    require(type(ex) is int and ex >= 1 and (count is None or ex <= count), "ex", "unknown example question")
    visual(lesson, "$")


def tag(value, skills, path):
    require(isinstance(value, str) and (not value or skills is None or value in skills),
            path, f"unknown skill {value}")


def validate_question(q, skills=None):
    require(isinstance(q, dict) and string(q.get("kind")) and q["kind"] in REQUIRED, "kind", "unknown question kind")
    kind = q["kind"]
    fields(q, "$", "kind prompt " + REQUIRED[kind], COMMON + " " + OPTIONAL.get(kind, ""))
    require(string(q["prompt"]), "prompt", "expected prompt")
    visual(q, "$")
    strings(q.get("hints", []), "hints")
    for key in ("msg", "where", "form", "fix", "expr"):
        require(isinstance(q.get(key, ""), str), key, "expected text")
    for key in ("params", "let", "first"):
        obj = q.get(key, {})
        require(isinstance(obj, dict) and all(NAME.fullmatch(k) and "__" not in k for k in obj),
                key, "expected object with variable names")
    if "first" in q:
        require(q["first"].keys() == q.get("params", {}).keys(), "first", "must specify every parameter")
        for key, value in q["first"].items():
            _validate_param_value(value, "first." + key)
    for key, pool in q.get("params", {}).items():
        if isinstance(pool, str):
            require(re.fullmatch(r"-?\d+\.\.-?\d+", pool), "params." + key, "expected integer range")
        else:
            for i, item in enumerate(array(pool, "params." + key, 1)):
                _validate_param_value(item, f"params.{key}[{i}]")
    if "where" in q:
        parse(q["where"], False)
    for i, step in enumerate(array(q.get("steps", []), "steps")):
        path = f"steps[{i}]"
        fields(step, path, "do", "line skill why ask a l boxes mental")
        require(type(step.get("mental", False)) is bool, path + ".mental", "expected boolean")
        require(all(isinstance(v, str) for k, v in step.items() if k != "mental") and string(step["do"])
                and any(string(step.get(k)) for k in ("a", "line", "boxes")), path, "expected action and line, boxes or answer")
        require(not (step.get("a") and step.get("boxes")), path, "a step has boxes or one answer, not both")
        require("boxes" not in step or re.search(r"\[\[.+?\]\]", step["boxes"]), path + ".boxes", "expected at least one [[box]]")
        tag(step.get("skill", ""), skills, path + ".skill")
    if kind in ("input", "tap"):
        key = "bad" if kind == "input" else "wrong"
        require(isinstance(q.get(key, {}), dict), key, "expected object")
        for name, diagnosis in q.get(key, {}).items():
            if isinstance(diagnosis, list):
                sizes = (2, 3) if key == "bad" else (2,)
                require(len(diagnosis) in sizes and isinstance(diagnosis[1], (str, type(None))),
                        key, "expected [skill, message, passed?]" if key == "bad" else "expected [skill, message]")
                if len(diagnosis) == 3:
                    passed = diagnosis[2]
                    refs(passed, skills if skills is not None else passed, f"bad.{name}.passed")
                diagnosis = diagnosis[0]
            tag(diagnosis, skills, f"{key}.{name}")
    if kind == "input":
        answers = q["ans"] if isinstance(q["ans"], list) else [q["ans"]]
        strings(answers, "ans", 1)
        if "labels" in q:
            strings(q["labels"], "labels")
            require(len(q["labels"]) == len(answers), "labels", "expected one label per answer")
        for key in ("un", "pos"):
            require(isinstance(q.get(key, False), bool), key, "expected boolean")
        work = q.get("work", {})
        fields(work, "work", "", "vals solve curve integral limit")
        for k, sizes in (("solve", (2,)), ("integral", (2, 4)), ("limit", (3, 4))):
            if k in work:
                require(len(array(work[k], "work." + k)) in sizes, "work." + k, "invalid number of entries")
        if "solve" in work:
            array(work["solve"][1], "work.solve[1]", 1)
        require(isinstance(work.get("vals", {}), dict), "work.vals", "expected object")
    elif kind == "mc":
        side(q["right"], "right")
        for i, w in enumerate(array(q["wrongs"], "wrongs", 1)):
            path = f"wrongs[{i}]"
            if isinstance(w, list):
                require(1 <= len(w) <= 3, path, "expected [choice, skill?, message?]")
                if len(w) > 1:
                    tag(w[1], skills, path)
                if len(w) > 2:
                    require(isinstance(w[2], str), path, "invalid feedback")
                w = w[0]
            side(w, path)
    elif kind == "tap":
        require(string(q["right"]), "right", "expected part names")
    elif kind == "flaw":
        strings(q["lines"], "lines", 1)
        require(type(q["wrong"]) is int and 0 <= q["wrong"] < len(q["lines"]), "wrong", "invalid line number")
        tag(q.get("tag", ""), skills, "tag")
    elif kind == "order":
        strings(q["items"], "items", 2)
        strings(q.get("extra", []), "extra")
    elif kind == "match":
        for pair in array(q["pairs"], "pairs", 1):
            require(len(array(pair, "pairs")) == 2, "pairs", "expected two sides")
            for v in pair:
                side(v, "pairs")
        for v in array(q.get("extra", []), "extra"):
            side(v, "extra")
    elif kind == "signs":
        array(q["points"], "points", 1)
        for row in array(q["rows"], "rows", 1):
            require(len(array(row, "rows")) == 3 and isinstance(row[0], str), "rows", "invalid sign row")
            for v in row[1:]:
                if not isinstance(v, str):
                    generator(v, HELPERS, "rows")
    elif kind == "numline":
        require(type(q["lo"]) is int and type(q["hi"]) is int and q["lo"] < q["hi"], "lo", "invalid range")
        for interval in array(q["sets"], "sets", 1):
            require(len(array(interval, "sets")) == 3 and interval[2] in ("()", "[]", "(]", "[)"), "sets", "invalid interval")
    elif kind == "graph":
        task = q["task"]
        keys = {"point": "x y", "x": "ok", "slope": "at ok", "region": "cuts ok"}
        require(isinstance(task, dict) and string(task.get("t")) and task["t"] in keys, "task", "unknown task")
        fields(task, "task", "t " + keys[task["t"]], "tol")


def read(path):
    def unique(pairs):
        obj = dict(pairs)
        if len(obj) != len(pairs):
            raise ValueError("duplicate JSON key")
        return obj
    return json.loads(path.read_bytes(), object_pairs_hook=unique)


class Sources:
    """Read authored files in curriculum order and retain locations for the editor."""

    def __init__(self, root=dsl.ROOT, only=None):
        self.errors = []
        self.questions = {}
        self.lessons = {}
        self.auto = {}
        self.curriculum = {}
        self.ids = {}
        try:
            self.curriculum = read(root / "curriculum.json")
            self.ids = validate_curriculum(self.curriculum)
        except (ValueError, OSError, OverflowError) as exc:
            self.issue("curriculum.json", "", "", exc)
            return
        skills = self.ids["nodes"]
        owners = [n["id"] for group in GROUPS for n in self.curriculum[group]]
        if only:
            for k in set(only) - set(owners):
                self.issue("curriculum.json", k, "id", "unknown owner")
            owners = [o for o in owners if o in only]
        else:
            for directory, known in (("questions", set(owners)), ("lessons", skills)):
                for f in (root / directory).glob("*.json"):
                    if f.stem not in known:
                        self.issue(f"{directory}/{f.name}", f.stem, "$", "orphan file")
        for k in owners:
            file = f"questions/{k}.json"
            try:
                doc = read(root / file)
                fields(doc, "$", "owner questions")
                require(doc["owner"] == k, "owner", "owner does not match filename")
                self.questions[k] = array(doc["questions"], "questions", 1)
            except (ValueError, OSError) as exc:
                self.issue(file, k, "", exc)
                continue
            for i, q in enumerate(self.questions[k]):
                try:
                    validate_question(q, skills)
                except ValueError as exc:
                    self.issue(file, k, f"questions[{i}]", exc)
            file = f"lessons/{k}.json"
            if k in skills and (root / file).exists():
                try:
                    lesson = read(root / file)
                    validate_lesson(lesson, k, len(self.questions[k]))
                    self.lessons[k] = lesson
                except (ValueError, OSError) as exc:
                    self.issue(file, k, "", exc)
        if self.errors:
            return
        for i, node in enumerate(self.curriculum["nodes"]):
            k = node["id"]
            if node["kind"] != "skill" or k not in self.questions:
                continue
            auto = node["auto"]
            qs = auto.get("qs")
            quick = [f"{k}.{j}" for j, q in enumerate(self.questions[k], 1)
                     if q["kind"] in ("input", "mc") and (qs is None or f"{k}.{j}" in qs)]
            if not quick or (qs is not None and len(quick) != len(qs)):
                self.issue("curriculum.json", k, f"nodes[{i}].auto.qs", "expected input or choice questions")
            self.auto[k] = dict(q=quick, s=auto["secs"],
                                **{key: auto[key] for key in ("group", "grid", "probe", "trick", "fact") if key in auto})

    def issue(self, file, owner, path, exc):
        if isinstance(exc, Invalid):
            path = ".".join(filter(None, (path, exc.path.removeprefix("$.").strip("$"))))
            exc = exc.message
        self.errors.append(dict(file=file, owner=owner, path=path or "$", message=str(exc)))

    def report(self, compiled):
        c = self.curriculum if self.ids else {}
        nodes = c.get("nodes", [])
        targets = [n["id"] for n in nodes if not n.get("auto", {}).get("group")]
        missing = [k for k in targets if k not in self.lessons]
        variants = [v for owner in compiled.values() for q in owner["qs"] for v in q["v"]]
        stats = {k: len(c.get(k, [])) for k in ("strands", "combos", "exams", "quizzes")}
        skills = sum(n["kind"] == "skill" for n in nodes)
        stats.update(topics=len(c.get("gates", [])), concepts=len(nodes) - skills,
                     skills=skills, atomicSkills=len(nodes) - len(targets),
                     lessons=len(self.lessons), templates=sum(map(len, self.questions.values())), variants=len(variants))
        coverage = dict(lessons=stats["lessons"], skills=skills, lessonTargets=len(targets), missingLessons=missing,
                        variantsWithSteps=sum(bool(v.get("st")) for v in variants), totalVariants=len(variants))
        return dict(ok=not self.errors, errors=self.errors, warnings=[], stats=stats, coverage=coverage)
