"""Local, single-user WNBase Judge. Run only your own trusted C++ code."""
import os, sys, time, webbrowser, threading, tempfile, subprocess, gzip, json
import secrets, shutil, mimetypes, signal, platform
from pathlib import Path
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT/'public'
HISTORY = ROOT/'offline'/'history.json'
CASES = json.loads(gzip.decompress((ROOT/'offline'/'tests.gz').read_bytes()))
FLIGHT=json.loads((ASSETS/'flight.js').read_text().splitlines()[0].split('=',1)[1])
TASKS={p['id']:p for p in FLIGHT['tasks']}
TOKEN = secrets.token_hex(32)
LOCK = threading.Lock()
os.environ['PATH'] += os.pathsep + '/opt/homebrew/bin' + os.pathsep + '/usr/local/bin'
compiler = os.environ.get('CXX') or next((shutil.which('g++-'+str(i)) for i in range(20,10,-1) if shutil.which('g++-'+str(i))),None) or shutil.which('g++') or shutil.which('clang++')
rows = json.loads(HISTORY.read_text()) if HISTORY.exists() else []
for entry in rows:
    if entry['verdict']=='Running':
        entry['verdict']='Interrupted'

def save():
    tmp = HISTORY.with_suffix('.tmp')
    tmp.write_text(json.dumps(rows[:200]))
    tmp.replace(HISTORY)

def run_local(source, row):
    result = 'AC'
    try:
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            (path/'main.cpp').write_text(source,encoding='utf-8')
            exe = str(path/('answer.exe' if os.name=='nt' else 'answer'))
            try:
                cmd = [compiler, '-O2','-std=gnu++23','main.cpp','-o',exe]
                build = subprocess.run(cmd, cwd=path, stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=45)
                if build.returncode:
                    result='CE'
                    return
            except subprocess.TimeoutExpired:
                result='CE'
                return
            task=TASKS.get(row['problem'])
            tests=CASES
            if task:
                tests=[(str(len(a))+(' '+str(k) if task['k'] else '')+'\n'+' '.join(map(str,a)),v) for (a,k),v in zip(FLIGHT['tests'],task['answers'])]
            for idx,case in enumerate(tests,1):
                status='AC'
                with tempfile.TemporaryFile() as output:
                    proc=subprocess.Popen([exe],cwd=path,stdin=subprocess.PIPE,stdout=output,stderr=subprocess.DEVNULL,start_new_session=os.name!='nt')
                    try:
                        proc.communicate((case[0]+'\n').encode(),timeout=2)
                        output.seek(0)
                        if proc.returncode:
                            status='RTE'
                        elif output.read(4096).strip()!=str(case[1] if task else case[0].count('R') if row['problem']=='000' else case[int(row['problem'])]).encode() or output.read(1):
                            status='WA'
                    except subprocess.TimeoutExpired:
                        if os.name=='nt':
                            proc.kill()
                        else:
                            try: os.killpg(proc.pid,signal.SIGKILL)
                            except ProcessLookupError: pass
                        proc.wait()
                        status='TLE'
                with LOCK:
                    row['done']=idx
                    if status=='AC':
                        row['passed']+=1
                    elif row['first'] is None:
                        row['first']=idx
                        result=status
    except Exception as e:
        print('Local judge error:',e)
        result='Judge error'
    finally:
        with LOCK:
            row['verdict']=result
            save()

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def send(self,data,code=200,mime='application/json'):
        if not isinstance(data,bytes): data=json.dumps(data).encode()
        self.send_response(code)
        self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('X-Content-Type-Options','nosniff')
        self.end_headers()
        self.wfile.write(data)
    def valid(self):
        return (self.headers.get('Host')==address and self.headers.get('Origin',origin)==origin
            and self.headers.get('Sec-Fetch-Site','none') in ('same-origin','none'))
    def do_GET(self):
        if not self.valid():return self.send({},403)
        p=urlsplit(self.path).path
        if p=='/api/config':
            return self.send(dict(local=True,token=TOKEN,compiler=Path(compiler).name if compiler else None,ready=bool(compiler)))
        if p in ['/api/status','/api/submissions']:
            with LOCK: return self.send(rows[:100])
        if p in ['/api/problems/000','/api/problems/001','/api/problems/002']:
            return self.send((ROOT/'offline'/(p[-3:]+'.json')).read_bytes())
        if p in ['/problem/'+i for i in TASKS] or p in ['/','/problems','/profile','/status','/submit','/submissions','/vscode','/problem/000','/problem/001','/problem/002']:
            p='/index.html'
        if p[1:] not in ['index.html','flight.js','app.js','profile.js','problems.js','rating.json','style.css','mark.svg']:
            return self.send({},404)
        self.send((ASSETS/p[1:]).read_bytes(),mime='text/javascript' if p.endswith('.js') else mimetypes.guess_type(p)[0])
    def do_POST(self):
        if not self.valid() or self.path!='/api/submissions' or self.headers.get('Origin')!=origin or self.headers.get('Authorization')!='Bearer '+TOKEN:
            return self.send({},403)
        if not compiler:return self.send(dict(error='C++ compiler missing.'),503)
        size=int(self.headers.get('Content-Length',0))
        if not 0<size<=262144:return self.send({},400)
        try:
            job=json.loads(self.rfile.read(size))
            source=job['source']
            problem=job['problem']
            if problem not in TASKS and problem not in ['000','001','002'] or not isinstance(source,str) or not 0<len(source.encode())<=65536:raise ValueError()
        except (ValueError,TypeError,KeyError):
            return self.send({},400)
        with LOCK:
            if any(r['verdict']=='Running' for r in rows):return self.send(dict(error='Wait for your current submission.'),429)
            row=dict(id=rows[0]['id']+1 if rows else 1,problem=problem,verdict='Running',passed=0,done=0,total=len(CASES),first=None,created=datetime.now(timezone.utc).isoformat())
            rows.insert(0,row)
            save()
        threading.Thread(target=run_local,args=(source,row),daemon=True).start()
        self.send(dict(id=row['id']),202)

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    address='127.0.0.1:'+str(server.server_port)
    origin='http://'+address
    print('WNBase Judge offline — '+origin,flush=True)
    print('Compiler:',compiler or 'missing. Set CXX and restart to submit.')
    print('Only run trusted files. Leave this terminal open. Stop with Ctrl+C.')
    if '--no-browser' not in sys.argv:webbrowser.open(origin)
    try: server.serve_forever()
    except KeyboardInterrupt: server.server_close()
