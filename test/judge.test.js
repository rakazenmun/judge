import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { blank, build, clean, judge, small } from '../judge.js'
import { pack, unpack } from '../modal-runner.js'

const linux = process.platform === 'linux' && !spawnSync('g++', ['--version']).error
const run = (job) => {
  const p = spawnSync('python3', ['-I', 'sandbox.py'], {
    input: pack(job),
    encoding: 'utf8',
    maxBuffer: 1e9,
  })
  assert.equal(p.status, 0, p.stderr)
  return unpack(p.stdout)
}
const head = '#include <bits/stdc++.h>\nusing namespace std;\n'
const limits = { time: 1000, memory: 64, checker: { kind: 'tokens', source: '' } }
const tests = [
  { input: '1 2\n', answer: '3\n' },
  { input: '5 5\n', answer: '10\n' },
]

test('verdicts', { skip: !linux }, async () => {
  const cases = {
    AC: 'int main(){int a,b;cin>>a>>b;cout<<a+b;}',
    WA: 'int main(){int a,b;cin>>a>>b;cout<<a+b+(a==5);}',
    CE: 'int main(){return x;}',
    TLE: 'int main(){while(true);}',
    MLE: 'int main(){vector<int> v(100000000,1);cout<<v[1];}',
    RTE: 'int main(){return 3;}',
  }
  for (const [want, source] of Object.entries(cases)) {
    const r = await judge(limits, tests, head + source, run)
    assert.equal(r.verdict, want)
    if (want === 'AC') assert.deepEqual([r.passed, r.first], [2, null])
    if (want === 'WA') assert.deepEqual([r.passed, r.first, r.tests[1].out], [1, 2, '11'])
    if (want === 'CE') assert.match(r.log, /x. was not declared/)
  }
})

test('a solution cannot read the answers or start other programs', { skip: !linux }, async () => {
  const source = `int main(){
    int bad = 0;
    for (auto &p : filesystem::directory_iterator("/tmp", filesystem::directory_options::skip_permission_denied)) {
      error_code e;
      for (auto &q : filesystem::directory_iterator(p, filesystem::directory_options::skip_permission_denied, e)) bad += q.path().string().find("answer") != string::npos;
    }
    if (fork() >= 0) bad++;
    int a, b; cin >> a >> b; cout << a + b + bad;
  }`
  const r = await judge(limits, tests, head + '#include <unistd.h>\n' + source, run)
  if (process.getuid() === 0) assert.equal(r.verdict, 'AC')
})

test('a build makes tests and checks every part', { skip: !linux }, async () => {
  const lib = '#include "testlib.h"\n' + head
  const p = clean({
    ...blank(),
    tests: [{ input: '3', sample: true, explain: 'Three.' }],
    generators: [
      {
        name: 'gen',
        source: lib + 'int main(int c,char**v){registerGen(c,v,1);cout<<rnd.next(1,atoi(v[1]))<<endl;}',
      },
    ],
    script: 'gen 10\ngen 100\n',
    validator:
      lib + 'int main(int c,char**v){registerValidation(c,v);inf.readInt(1,100);inf.readEoln();inf.readEof();}',
    checker: {
      kind: 'custom',
      source:
        lib +
        'int main(int c,char**v){registerTestlibCmd(c,v);int n=inf.readInt(),x=ouf.readInt();if(x%n)quitf(_wa,"no");quitf(_ok,"yes");}',
    },
    solutions: [
      { name: 'main.cpp', source: head + 'int main(){int n;cin>>n;cout<<n;}', expect: 'main' },
      { name: 'twice.cpp', source: head + 'int main(){int n;cin>>n;cout<<2*n;}', expect: 'AC' },
      { name: 'one.cpp', source: head + 'int main(){cout<<1;}', expect: 'WA' },
    ],
  })
  const good = await build(p, run)
  assert.deepEqual(good.report.errors, [])
  assert.equal(good.tests.length, 3)
  assert.equal(good.tests[0].answer, '3')
  p.tests.push({ input: '101', sample: false, explain: '' })
  const bad = await build(p, run)
  assert.equal(bad.report.ok, false)
  assert.match(bad.report.errors[0], /Test 2 is not valid/)
})

test('partial credit', { skip: !linux }, async () => {
  const tests = [1, 2, 3, 4, 5].map((n) => ({ input: n + '\n', answer: n + '\n', sample: n === 1 }))
  const say = (list) => head + `int main(){int n;cin>>n;set<int> bad{${list}};cout<<(bad.count(n)?0:n);}`
  const go = (scoring, list) => judge({ ...limits, scoring }, tests, say(list), run)
  const each = { kind: 'tests', parts: [] }
  const parts = {
    kind: 'parts',
    parts: [
      { points: 30, tests: [2, 3] },
      { points: 70, tests: [4, 5] },
    ],
  }
  const brief = (r) => [r.verdict, r.score, r.first, r.tests.map((t) => t.v).join(' ')]
  assert.deepEqual(brief(await go(each, '')), ['AC', 100, null, 'AC AC AC AC AC'])
  assert.deepEqual(brief(await go(each, '3')), ['PC', 75, 3, 'AC AC WA AC AC'])
  assert.deepEqual(brief(await go(parts, '4')), ['PC', 30, 4, 'AC AC AC WA SKIP'])
  assert.deepEqual(brief(await go(parts, '2,5')), ['WA', 0, 2, 'AC WA SKIP AC WA'])
  assert.deepEqual(brief(await go(undefined, '3')), ['WA', null, 3, 'AC AC WA'])
  assert.deepEqual((await go(parts, '4')).parts, [
    { points: 30, got: 30, first: null, v: 'AC' },
    { points: 70, got: 0, first: 4, v: 'WA' },
  ])
})

test('the smallest failing test', { skip: !linux }, async () => {
  const lib = '#include "testlib.h"\n' + head + 'int main(int argc,char**argv){'
  const sum = 'int main(){int n;cin>>n;long long s=0;while(n--){long long x;cin>>x;s+=x;}cout<<s;}'
  const p = clean({
    ...blank(),
    tests: [{ input: '2\n1 2', sample: true, explain: '' }],
    generators: [
      {
        name: 'gen',
        source: lib + 'registerGen(argc,argv,1);int n=rnd.next(1,atoi(argv[1]));vector<long long>a(n);for(auto&x:a)x=rnd.next(1LL,atoll(argv[2]));println(n);println(a);}',
      },
    ],
    script: 'gen 6 9\ngen 6 9 1\ngen 1000 1000000000000',
    validator: lib + 'registerValidation(argc,argv);int n=inf.readInt(1,1000);inf.readEoln();inf.readLongs(n,1,1000000000000LL);inf.readEoln();inf.readEof();}',
    solutions: [{ name: 'main.cpp', source: head + sum, expect: 'main' }],
  })
  const { report, tests } = await build(p, run)
  assert.deepEqual(report.errors, [])
  const find = (source) => small(p, p, tests, head + source, run)
  const seven = await find(sum.replace('s+=x;', 's+=x==7?0:x;'))
  assert.deepEqual([seven.best.v, seven.best.input, seven.best.out, seven.best.answer], ['WA', '1\n7\n', '0', '7'])
  assert.equal((await find('int main(){int n;cin>>n;return n>1;}')).best.input.split('\n')[0], '1')
  assert.equal((await find(sum.replaceAll('long long', 'int'))).best.v, 'WA')
  const big = await find('int main(){int n;cin>>n;long long s=0;for(int i=0;i<n;i++){long long x;cin>>x;s+=i>500?0:x;}cout<<s;}')
  assert.equal(big.best, null)
  assert.ok(big.tried > 50, 'tried ' + big.tried)
})
