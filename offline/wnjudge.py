"""WNBase practice runner. No network. Only run trusted code you wrote."""
import base64, gzip, json, os, shutil, signal, subprocess, sys, tempfile
from pathlib import Path

PACK = "WN_PACK"
VERSION = "WN_VERSION"

def run(exe, folder, data):
    with tempfile.TemporaryFile() as output:
        proc = subprocess.Popen([exe], cwd=folder, stdin=subprocess.PIPE,
            stdout=output, stderr=subprocess.DEVNULL, start_new_session=os.name != 'nt')
        try:
            proc.communicate((data + '\n').encode(), timeout=2)
        except subprocess.TimeoutExpired:
            if os.name == 'nt':
                proc.kill()
            else:
                try:
                    os.killpg(proc.pid, signal.SIGKILL)
                except ProcessLookupError:
                    pass
            proc.wait()
            return 'TLE'
        if proc.returncode:
            return 'RTE'
        output.seek(0)
        raw = output.read(4097)
        if len(raw) > 4096:
            return 'WA'
        text = raw.strip()
        return int(text) if text.isdigit() and len(text) <= 10 and str(int(text)).encode() == text else 'WA'

def main():
    if len(sys.argv) not in (2,3):
        sys.exit('Usage: python3 wnjudge.py main.cpp 003')
    src = Path(sys.argv[1]).resolve()
    if not src.is_file() or src.suffix not in ('.cpp','.cc','.cxx'):
        sys.exit('Choose your own C++ source file.')
    os.environ['PATH'] += os.pathsep + '/opt/homebrew/bin' + os.pathsep + '/usr/local/bin'
    compiler = os.environ.get('CXX') or next((shutil.which('g++-'+str(i)) for i in range(20,10,-1) if shutil.which('g++-'+str(i))), None) or shutil.which('g++')
    if not compiler:
        sys.exit('Install GNU g++ or set CXX to your compiler.')
    pack = json.loads(gzip.decompress(base64.b64decode(PACK)))
    problem = sys.argv[2].zfill(3) if len(sys.argv)==3 else None
    if problem and problem not in pack['types'] and problem not in ['000','001','002']:
        sys.exit('Unknown problem number')
    inputs = pack[pack['types'].get(problem,'cows')]
    with tempfile.TemporaryDirectory() as folder:
        exe = str(Path(folder) / ('solution.exe' if os.name == 'nt' else 'solution'))
        try:
            build = subprocess.run([compiler,'-std=gnu++23','-O2',str(src),'-o',exe],cwd=folder,timeout=45)
            compiled = build.returncode == 0
        except subprocess.TimeoutExpired:
            compiled = False
        results = [run(exe,folder,s) for s in inputs] if compiled else ['CE']
    target = src.with_suffix(src.suffix+'.wnresult')
    target.write_text(json.dumps(dict(version=VERSION,results=results,problem=problem)),encoding='utf8')
    print('Open Submit code → Check offline result and choose',target)

if __name__ == '__main__':
    main()
