"""Compile each question owner independently. Cache only JSON data."""
import hashlib
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache

import dsl

ROOT = dsl.ROOT


@lru_cache(maxsize=1)
def engine_key():
    paths = [ROOT / name for name in ("compiler.py", "expressions.py", "dsl.py", "figs.py")]
    paths += sorted((ROOT / "generators").glob("*.py"))
    if dsl.LANG != "id":
        paths += dsl.translations()
    version = (dsl.LANG, dsl.VARIANTS, dsl.sp.__version__, sys.version_info[:2])
    return hashlib.sha256(repr(version).encode() + b"\0".join(p.read_bytes() for p in paths))


def cache_key(job):
    key = engine_key().copy()
    key.update(json.dumps(job, ensure_ascii=False).encode())
    return key.hexdigest()


def cache_path(owner):
    if dsl.LANG not in ("id", "en"):
        raise ValueError("unsupported language")
    return ROOT / ".cache" / f"{owner}.{dsl.LANG}.{dsl.VARIANTS}.json"


def compile_owner(job):
    owner, questions, lesson = job
    dsl.MISSING.clear()
    result = {"qs": [], "errors": []}
    for i, template in enumerate(questions, 1):
        try:
            result["qs"].append(dsl.compile_question(owner, template, i))
        except Exception as exc:
            result["errors"].append([f"questions[{i - 1}]", f"{type(exc).__name__}: {exc}"])
    if lesson:
        try:
            result["lesson"] = dsl.compile_lesson(lesson)
        except Exception as exc:
            result["errors"].append(["lesson", f"{type(exc).__name__}: {exc}"])
    result["missing"] = sorted(dsl.MISSING)
    if not result["errors"]:
        path = cache_path(owner)
        path.parent.mkdir(exist_ok=True)
        tmp = path.with_suffix(f".{os.getpid()}.tmp")
        tmp.write_text(json.dumps({"key": cache_key(job), "result": result},
                                  ensure_ascii=False, allow_nan=False), encoding="utf-8")
        tmp.replace(path)
    return result


def compile_all(jobs):
    # Avoid starting workers for a warm build or a small set of edits.
    results, pending = {}, []
    for job in jobs:
        owner = job[0]
        try:
            cached = json.loads(cache_path(owner).read_bytes())
            if cached["key"] == cache_key(job):
                results[owner] = cached["result"]
                continue
        except (FileNotFoundError, ValueError, TypeError, KeyError):
            pass
        pending.append(job)
    if len(pending) <= 4:
        for job in pending:
            results[job[0]] = compile_owner(job)
    else:
        with ProcessPoolExecutor(max_workers=min(6, os.cpu_count() or 2)) as pool:
            for job, result in zip(pending, pool.map(compile_owner, pending)):
                results[job[0]] = result
    return [results[job[0]] for job in jobs]
