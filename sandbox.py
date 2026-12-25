import base64
import gzip
import json
import os
import re
import resource
import shlex
import shutil
import subprocess
import sys
import tempfile
import time
from itertools import count
from pathlib import Path

ENV = {"PATH": "/usr/local/bin:/usr/bin:/bin", "LANG": "C.UTF-8", "HOME": "/tmp"}
MIB = 1024 * 1024
BUILDER, RUNNER, TOOL = 65533, 65534, 65532
ROOT = os.getuid() == 0
MAX_TEST = 8 * MIB
MAX_ALL = 24 * MIB

LAUNCHER = r"""
#define _GNU_SOURCE
#include <fcntl.h>
#include <grp.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/resource.h>
#include <sys/time.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>
static pid_t kid;
static volatile sig_atomic_t late;
static void stop(int s) { late = 1; kill(-kid, SIGKILL); kill(kid, SIGKILL); }
static void cap(int kind, rlim_t v) { struct rlimit r = {v, v}; setrlimit(kind, &r); }
static long now(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1000 + t.tv_nsec / 1000000; }
int main(int c, char **v) {
  int uid = atoi(v[1]);
  long cpu = atol(v[2]), wall = atol(v[3]), mem = atol(v[4]), size = atol(v[5]);
  int in = open(v[6], O_RDONLY), out = open(v[7], O_WRONLY | O_CREAT | O_TRUNC, 0600), err = open(v[8], O_WRONLY | O_CREAT | O_TRUNC, 0600);
  if (in < 0 || out < 0 || err < 0 || chdir(v[9])) return 9;
  long start = now();
  kid = fork();
  if (!kid) {
    setsid();
    dup2(in, 0); dup2(out, 1); dup2(err, 2);
    close(in); close(out); close(err);
    cap(RLIMIT_CORE, 0);
    cap(RLIMIT_NOFILE, 32);
    cap(RLIMIT_FSIZE, size);
    cap(RLIMIT_CPU, cpu / 1000 + 1);
    cap(RLIMIT_STACK, mem);
    cap(RLIMIT_AS, mem + (64L << 20));
    if (uid) { setgroups(0, 0); if (setgid(uid) || setuid(uid)) _exit(126); }
    cap(RLIMIT_NPROC, 1);
    execv(v[10], v + 10);
    _exit(127);
  }
  signal(SIGALRM, stop);
  struct itimerval t = {{0, 0}, {wall / 1000, wall % 1000 * 1000}};
  setitimer(ITIMER_REAL, &t, 0);
  int st; struct rusage u;
  while (wait4(kid, &st, 0, &u) < 0);
  kill(-kid, SIGKILL);
  long ms = (u.ru_utime.tv_sec + u.ru_stime.tv_sec) * 1000 + (u.ru_utime.tv_usec + u.ru_stime.tv_usec) / 1000;
  printf("%d %d %ld %ld %ld %d\n", WIFEXITED(st) ? WEXITSTATUS(st) : 0, WIFSIGNALED(st) ? WTERMSIG(st) : 0, ms, now() - start, u.ru_maxrss, (int)late);
}
"""


def clip(data, size=500):
    text = data.decode("utf-8", "replace") if isinstance(data, bytes) else data
    text = text.replace("\0", "?")
    return text if len(text) <= size else text[:size] + "..."


def build_limits():
    def cap(kind, value):
        resource.setrlimit(kind, (value, value))

    cap(resource.RLIMIT_CORE, 0)
    cap(resource.RLIMIT_AS, 1024 * MIB)
    cap(resource.RLIMIT_FSIZE, 64 * MIB)
    cap(resource.RLIMIT_NOFILE, 64)
    if ROOT:
        os.setgroups([])
        os.setgid(BUILDER)
        os.setuid(BUILDER)


class Box:
    def __init__(self, root, testlib):
        self.root = Path(root)
        self.root.chmod(0o711)
        self.testlib = testlib
        self.count = 0
        self.launcher = str(self.root / "launch")
        src = self.root / "launch.c"
        src.write_text(LAUNCHER)
        subprocess.run(["gcc", "-O1", "-w", str(src), "-o", self.launcher], check=True)
        self.io = self.root / "io"
        self.io.mkdir(mode=0o700)

    def compile(self, source, uid):
        self.count += 1
        work = self.root / f"build{self.count}"
        work.mkdir()
        (work / "main.cpp").write_text(source, encoding="utf-8")
        if "testlib.h" in source and self.testlib:
            (work / "testlib.h").write_text(self.testlib, encoding="utf-8")
        if ROOT:
            for item in [work, *work.iterdir()]:
                os.chown(item, BUILDER, BUILDER)
        log = work / "log"
        with open(log, "wb") as err:
            try:
                done = subprocess.run(
                    ["g++", "-std=gnu++23", "-O2", "-DONLINE_JUDGE", "-fdiagnostics-color=never", "main.cpp", "-o", "main"],
                    cwd=work, env=ENV, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=err,
                    preexec_fn=build_limits, timeout=60)
                ok = done.returncode == 0
                late = False
            except subprocess.TimeoutExpired:
                ok, late = False, True
        text = clip(log.read_bytes()[:16384], 6000)
        exe = None
        if ok:
            home = self.root / f"bin{self.count}"
            home.mkdir(mode=0o700)
            shutil.copyfile(work / "main", home / "main")
            (home / "main").chmod(0o500)
            if ROOT:
                os.chown(home / "main", uid, uid)
                os.chown(home, uid, uid)
            exe = str(home / "main")
        shutil.rmtree(work)
        return exe, "Compilation took too long." if late else text

    def run(self, exe, args, uid, data, ms, mb, size=64 * MIB):
        given, out, err = (self.io / name for name in ("in", "out", "err"))
        given.write_bytes(data)
        with tempfile.TemporaryDirectory(dir=self.root) as cwd:
            os.chmod(cwd, 0o700)
            if ROOT:
                os.chown(cwd, uid, uid)
            done = subprocess.run(
                [self.launcher, str(uid if ROOT else 0), str(ms), str(ms * 2 + 1000), str(mb * MIB), str(size),
                 str(given), str(out), str(err), cwd, exe, *args],
                env=ENV, stdin=subprocess.DEVNULL, capture_output=True, text=True, check=True)
        code, sig, cpu, wall, kb, late = map(int, done.stdout.split())
        errors = err.read_bytes()[:4096]
        if late or sig == 24 or cpu > ms:
            state = "TLE"
        elif kb > mb * 1024 or b"bad_alloc" in errors or (sig == 9 and kb < 4096):
            state = "MLE"
        elif sig == 25 or out.stat().st_size >= size:
            state = "OLE"
        elif code or sig:
            state = "RTE"
        else:
            state = "OK"
        note = {"RTE": f"Killed by signal {sig}" if sig else f"Exit code {code}", "OLE": "Output limit exceeded"}.get(state, "")
        if state == "MLE":
            kb = mb * 1024
        return dict(state=state, code=code, ms=min(cpu, ms) if state == "TLE" else cpu, kb=kb,
                    out=out.read_bytes(), err=errors, note=note)


def number(text):
    if not re.fullmatch(rb"[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?", text):
        return None
    return float(text)


def compare(kind, out, answer):
    if kind == "lines":
        got = [x.rstrip() for x in out.rstrip().split(b"\n")]
        want = [x.rstrip() for x in answer.rstrip().split(b"\n")]
        word = "line"
    else:
        got, want, word = out.split(), answer.split(), "token"
    if kind == "nocase":
        got, want = [x.lower() for x in got], [x.lower() for x in want]
    for i, (a, b) in enumerate(zip(got, want), 1):
        if a == b:
            continue
        if kind == "float":
            x, y = number(a), number(b)
            if x is not None and y is not None and abs(x - y) <= 1e-6 * max(1, abs(y)):
                continue
        return False, f"{word} {i}: expected {clip(b, 60)}, found {clip(a, 60)}"
    if len(got) != len(want):
        return False, f"expected {len(want)} {word}s, found {len(got)}"
    return True, ""


class Checker:
    def __init__(self, box, spec):
        self.box, self.kind, self.exe, self.log = box, spec["kind"], None, ""
        if self.kind == "custom":
            self.exe, self.log = box.compile(spec["source"], TOOL)

    def __call__(self, data, out, answer):
        if self.kind != "custom":
            return compare(self.kind, out, answer)
        with tempfile.TemporaryDirectory(dir=self.box.root) as spot:
            names = []
            for name, value in (("input", data), ("output", out), ("answer", answer)):
                path = Path(spot) / name
                path.write_bytes(value)
                names.append(str(path))
            if ROOT:
                for path in (spot, *names):
                    os.chown(path, TOOL, TOOL)
            done = self.box.run(self.exe, names, TOOL, b"", 10000, 512)
        text = clip(done["err"].strip() or done["out"].strip(), 300)
        if done["state"] == "OK":
            return True, text
        if done["state"] == "RTE" and done["code"] in (1, 2):
            return False, text
        raise RuntimeError("Checker failed: " + (text or done["state"]))


def attempt(box, exe, check, data, answer, job):
    done = box.run(exe, [], RUNNER, data, job["time"], job["memory"])
    note = done["note"]
    if done["state"] == "OK":
        good, note = check(data, done["out"], answer)
        verdict = "AC" if good else "WA"
    else:
        verdict = "RTE" if done["state"] == "OLE" else done["state"]
    return dict(v=verdict, ms=done["ms"], kb=done["kb"], note=note, out=clip(done["out"][:2000]))


def run_all(box, exe, check, job, tests):
    kind = job.get("scoring", "all")
    homes = [[k for k, part in enumerate(job.get("parts", [])) if n in part["tests"]] for n in range(1, len(tests) + 1)]
    rows, dead = [], set()
    for test, home in zip(tests, homes):
        if kind == "parts" and home and all(k in dead for k in home):
            rows.append(dict(v="SKIP"))
            continue
        row = attempt(box, exe, check, test["input"].encode(), test["answer"].encode(), job)
        rows.append(dict(row, input=clip(test["input"]), answer=clip(test["answer"])))
        if row["v"] != "AC":
            if kind == "all":
                break
            dead.update(home)
    return rows


def grade(job, tests, rows):
    kind = job.get("scoring", "all")
    good = [row["v"] == "AC" for row in rows]
    first = next((n for n, row in enumerate(rows, 1) if row["v"] not in ("AC", "SKIP")), None)
    score, parts = None, None
    if kind == "tests":
        count = [n for n, test in enumerate(tests) if not test.get("sample")] or range(len(tests))
        score = 100 * sum(good[n] for n in count) // len(count)
    elif kind == "parts":
        parts = []
        for part in job["parts"]:
            miss = next((n for n in part["tests"] if rows[n - 1]["v"] not in ("AC", "SKIP")), None)
            parts.append(dict(points=part["points"], got=0 if miss else part["points"], first=miss,
                              v=rows[miss - 1]["v"] if miss else "AC"))
        score = sum(part["got"] for part in parts)
    verdict = "AC" if first is None else "PC" if score else rows[first - 1]["v"]
    return dict(verdict=verdict, first=first, score=score, parts=parts)


def judge(box, job):
    exe, log = box.compile(job["source"], RUNNER)
    if not exe:
        return dict(verdict="CE", log=log, tests=[])
    check = Checker(box, job["checker"])
    if check.kind == "custom" and not check.exe:
        raise RuntimeError("Checker does not compile")
    rows = run_all(box, exe, check, job, job["tests"])
    return dict(grade(job, job["tests"], rows), log=log, tests=rows)


def build(box, job):
    errors, warnings, notes = [], [], []
    report = dict(ok=False, errors=errors, warnings=warnings, tests=[], solutions=[])

    def need(label, source, uid):
        exe, log = box.compile(source, uid)
        if not exe:
            errors.append(f"{label} does not compile.\n{log}")
        return exe

    gens = {g["name"]: need("Generator " + g["name"], g["source"], TOOL) for g in job["generators"]}
    valid = need("Validator", job["validator"], TOOL) if job["validator"].strip() else None
    if not job["validator"].strip():
        warnings.append("No validator. Test inputs are not checked against the limits.")
    check = Checker(box, job["checker"])
    if check.kind == "custom" and not check.exe:
        errors.append("Checker does not compile.\n" + check.log)
    sols = [(s, need("Solution " + s["name"], s["source"], RUNNER)) for s in job["solutions"]]
    main = next((exe for s, exe in sols if s["expect"] == "main"), None)
    if not any(s["expect"] == "main" for s, _ in sols):
        errors.append("Add a main correct solution.")
    if errors:
        return report, []

    tests = [dict(input=t["input"].replace("\r\n", "\n").rstrip("\n") + "\n", sample=t.get("sample", False),
                  explain=t.get("explain", ""), how="manual") for t in job["tests"]]
    for n, line in enumerate(job["script"].splitlines(), 1):
        if not line.strip():
            continue
        try:
            name, *args = shlex.split(line)
        except ValueError as e:
            errors.append(f"Script line {n}: {e}")
            continue
        if name not in gens:
            errors.append(f"Script line {n}: no generator named {name}.")
            continue
        done = box.run(gens[name], args, TOOL, b"", 10000, 512)
        if done["state"] != "OK":
            errors.append(f"Script line {n}: {done['state']} {done['note']} {clip(done['err'], 300)}")
            continue
        tests.append(dict(input=done["out"].decode("utf-8", "replace"), sample=False, explain="", how=line.strip()))
    if not tests:
        errors.append("Add at least one test.")
    if len(tests) > 100:
        errors.append("Use at most 100 tests.")
    if job.get("scoring") == "parts":
        used = set()
        for k, part in enumerate(job["parts"], 1):
            used.update(part["tests"])
            if not part["tests"]:
                errors.append(f"Subtask {k} has no tests.")
            elif max(part["tests"]) > len(tests):
                errors.append(f"Subtask {k} uses test {max(part['tests'])}, but there are only {len(tests)} tests.")
        left = [n for n, t in enumerate(tests, 1) if not t["sample"] and n not in used]
        if not job["parts"]:
            errors.append("Add at least one subtask.")
        elif left:
            errors.append(f"Test {left[0]} is not in a subtask.")
    if any(len(t["input"]) > MAX_TEST for t in tests) or sum(len(t["input"]) for t in tests) > MAX_ALL:
        errors.append("Tests are too large. The limits are 8 MB each and 24 MB in total.")
    if errors:
        return report, []

    for n, test in enumerate(tests, 1):
        data = test["input"].encode()
        if valid:
            done = box.run(valid, [], TOOL, data, 10000, 512)
            if done["state"] != "OK":
                errors.append(f"Test {n} is not valid. {clip(done['err'].strip(), 300) or done['state']}")
                continue
        done = box.run(main, [], RUNNER, data, job["time"], job["memory"])
        if done["state"] != "OK":
            errors.append(f"Main solution got {done['state']} on test {n}. {done['note']}")
            continue
        test["answer"] = done["out"].decode("utf-8", "replace")
        good, text = check(data, done["out"], done["out"])
        if not good:
            errors.append(f"Checker rejects the main answer on test {n}. {text}")
        report["tests"].append(dict(n=n, how=test["how"], bytes=len(data), ms=done["ms"], kb=done["kb"]))
        if len(errors) >= 5:
            break
    if errors:
        return report, []

    for sol, exe in sols:
        rows = run_all(box, exe, check, job, tests)
        result = grade(job, tests, rows)
        seen, expect = result["verdict"], sol["expect"]
        good = seen == "AC" if expect in ("main", "AC") else seen != "AC" if expect == "fail" else any(r["v"] == expect for r in rows)
        report["solutions"].append(dict(result, name=sol["name"], expect=expect, got=seen, ok=good,
                                        ms=max(r.get("ms", 0) for r in rows)))
        if not good:
            errors.append(f"Solution {sol['name']} got {seen}, expected {'AC' if expect == 'main' else expect}.")
    report["ok"] = not errors
    keep = ("input", "answer", "sample", "explain")
    return report, [{k: t[k] for k in keep} for t in tests] if report["ok"] else []


def small(box, job):
    exe, right = (box.compile(job[key], RUNNER)[0] for key in ("source", "main"))
    used = {line.split()[0] for line in job["lines"]}
    gens = {g["name"]: box.compile(g["source"], TOOL)[0] for g in job["generators"] if g["name"] in used}
    check, valid = Checker(box, job["checker"]), None
    best, tried = None, 0
    end = time.monotonic() + job["seconds"]
    last = end + job["seconds"]

    def inputs():
        yield from ((t["input"].encode(), t["answer"].encode()) for t in job["tests"])
        large = set()
        for turn in count(1) if job["lines"] else ():
            for line in job["lines"]:
                if line in large and turn % 8:
                    continue
                name, *args = shlex.split(line)
                made = box.run(gens[name], [*args, str(turn)], TOOL, b"", 10000, 512)
                data = made["out"] if made["state"] == "OK" else b""
                (large.discard if 0 < len(data) < 1000 else large.add)(line)
                yield data, None

    for data, answer in inputs():
        if time.monotonic() > end:
            break
        if not 0 < len(data) < (len(best["input"]) if best else 1000):
            continue
        tried += 1
        if answer is None:
            answer = box.run(right, [], RUNNER, data, job["time"], job["memory"])["out"]
        row = attempt(box, exe, check, data, answer, job)
        if row["v"] == "AC":
            continue
        if job["validator"].strip():
            valid = valid or box.compile(job["validator"], TOOL)[0]
            if box.run(valid, [], TOOL, data, 10000, 512)["state"] != "OK":
                continue
        best = dict(row, input=data.decode(), answer=clip(answer))
        end = min(last, time.monotonic() + 5)
    return dict(best=best, tried=tried)


def main():
    job = json.loads(gzip.decompress(base64.b64decode(sys.stdin.buffer.read())))
    with tempfile.TemporaryDirectory() as root:
        box = Box(root, job.get("testlib", ""))
        if job["op"] == "judge":
            result = judge(box, job)
        elif job["op"] == "small":
            result = small(box, job)
        else:
            try:
                report, tests = build(box, job)
            except RuntimeError as e:
                report, tests = dict(ok=False, errors=[str(e)], warnings=[], tests=[], solutions=[]), []
            result = dict(report=report, tests=tests)
    print(base64.b64encode(gzip.compress(json.dumps(result).encode(), 6)).decode())


if __name__ == "__main__":
    main()
