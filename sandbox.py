"""Executed inside one disposable Modal sandbox. No credentials or answer key."""
import base64, gzip
import json
import os
import resource
import signal
import subprocess
import sys
import tempfile
from pathlib import Path

ENV = {"PATH": "/usr/local/bin:/usr/bin:/bin", "LANG": "C.UTF-8", "HOME": "/tmp"}
MIB = 1024 * 1024


def limits(build):
    def apply():
        def cap(kind, value):
            resource.setrlimit(kind, (value, value))

        cap(resource.RLIMIT_CORE, 0)
        cap(resource.RLIMIT_AS, (1024 if build else 256) * MIB)
        cap(resource.RLIMIT_FSIZE, 32 * MIB if build else 65536)
        cap(resource.RLIMIT_NOFILE, 64)
        if not build:
            resource.setrlimit(resource.RLIMIT_CPU, (2, 3))
            cap(resource.RLIMIT_NPROC, 1)
        if os.getuid() == 0:
            uid = 65533 if build else 65534
            os.setgroups([])
            os.setgid(uid)
            os.setuid(uid)
    return apply


def run_case(executable, data):
    with tempfile.TemporaryDirectory() as cwd, tempfile.TemporaryFile() as out:
        os.chmod(cwd, 0o755)
        with subprocess.Popen([executable], cwd=cwd, env=ENV, stdin=subprocess.PIPE,
                              stdout=out, stderr=subprocess.DEVNULL, start_new_session=True,
                              preexec_fn=limits(False)) as proc:
            try:
                proc.communicate((data + "\n").encode(), timeout=5)
            except subprocess.TimeoutExpired:
                try:
                    os.killpg(proc.pid, signal.SIGKILL)
                except ProcessLookupError:
                    pass
                proc.wait()
                return "TLE"
            if proc.returncode == -signal.SIGXCPU:
                return "TLE"
            if proc.returncode:
                return "RTE"
            out.seek(0)
            raw = out.read(4097)
            text = raw.strip()
            if len(raw) > 4096 or not text.isdigit() or len(text) > 10:
                return "WA"
            return text.decode("ascii")


def main():
    job = json.loads(gzip.decompress(base64.b64decode(sys.stdin.buffer.read())))
    with tempfile.TemporaryDirectory() as folder:
        root = Path(folder)
        src = root / "main.cpp"
        exe = root / "answer"
        src.write_text(job["source"], encoding="utf-8")
        src.chmod(0o644)
        root.chmod(0o755)
        if os.getuid() == 0:
            os.chown(root, 65533, 65533)
        try:
            built = subprocess.run(["g++", "-std=gnu++23", "-O2", "main.cpp", "-o", str(exe)],
                                   cwd=root, env=ENV, stdin=subprocess.DEVNULL,
                                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                                   preexec_fn=limits(True), timeout=45)
        except subprocess.TimeoutExpired:
            return ["CE"]
        if built.returncode:
            return ["CE"]
        exe.chmod(0o755)
        return [run_case(str(exe), data) for data in job["inputs"]]


if __name__ == "__main__":
    print(json.dumps(main()))
