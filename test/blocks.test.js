import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { blank, build, clean } from '../judge.js'
import { pack, unpack } from '../modal-runner.js'
import { numbers, check, describe, example, fill, parse, starter } from '../public/blocks.js'

const linux = process.platform === 'linux' && !spawnSync('g++', ['--version']).error
const run = async (job) => {
  const child = spawn('python3', ['-I', 'sandbox.py'], { stdio: ['pipe', 'pipe', 'inherit'] })
  let text = ''
  child.stdout.on('data', (part) => (text += part))
  child.stdin.end(pack(job))
  await new Promise((done) => child.on('close', done))
  return unpack(text)
}
const line = (times, ...items) => ({ times, items })
const number = (name, from, to) => ({ kind: 'number', name, from, to })
const list = (name, size, from, to, order = 'any') => ({ kind: 'list', name, size, from, to, order })
const text = (name, size, letters) => ({ kind: 'text', name, size, letters })
const grid = (name, rows, columns, letters) => ({ kind: 'grid', name, rows, columns, letters })

const sets = {
  starter: starter().lines,
  numbers: [line('1', number('n', '1', '2e5'), number('k', '1', 'n')), line('1', list('a', 'n', '-10^9', '10^9'))],
  pairs: [line('1', number('n', '2', '1000'), number('m', '0', '2n')), line('m', number('u', '1', 'n'), number('v', '1', 'n'))],
  text: [line('1', number('n', '1', '1000')), line('1', text('s', 'n', 'LR'), text('int', '2(n+1)', 'a-z'))],
  grid: [line('1', number('r', '1', '50'), number('c', '1', '50')), line('1', grid('g', 'r', 'c', '.#\\"'))],
  orders: [
    line('1', number('n', '1', '2000')),
    line('1', list('p', 'n', '1', 'n', 'shuffle')),
    line('1', list('d', 'n', '-10^18', '10^18', 'different')),
    line('1', list('max', 'n', '-3', '9', 'sorted')),
  ],
  rows: [line('3', number('x', '1', '5'), list('a', 'x', '0', 'x'), text('t', 'x', 'a-zA-Z'))],
}

test('every block builds valid tests', { skip: !linux, timeout: 300000 }, async () => {
  const names = Object.keys(sets)
  await Promise.all(
    [0, 1].map(async () => {
      for (let name; (name = names.shift()); ) {
        const lines = sets[name]
        assert.deepEqual(check(lines), [], name)
        const p = blank()
        p.blocks = { ...starter(), lines }
        if (name === 'numbers') p.blocks.groups.push({ kind: 'own', count: 2, own: { n: ['3', '4'], a: ['7', '7'] } })
        p.tests = Array.from({ length: 5 }, () => ({ input: example(lines), sample: false, explain: '' }))
        p.solutions = [
          {
            name: 'main.cpp',
            expect: 'main',
            source: '#include <iostream>\nint main(){long long n=0;std::string s;while(std::cin>>s)n+=s.size();std::cout<<n;}',
          },
        ]
        fill(p)
        const { report, tests } = await build(clean(p), run)
        assert.deepEqual(report.errors, [], name)
        assert.equal(tests.length, name === 'numbers' ? 24 : 22)
        const inputs = tests.map((t) => t.input)
        if (name === 'numbers') {
          assert.match(inputs[20], /^200000 200000\n1000000000 1000000000 /)
          assert.equal(inputs[21], '1 1\n-1000000000\n')
          assert.match(inputs[22], /^[34] \d\n7 7 7( 7)?\n$/)
          assert.match(inputs[15], /^200000 /)
        }
        if (name === 'orders') assert.match(inputs[21], /^1\n1\n-1000000000000000000\n-3\n$/)
      }
    }),
  )
})

test('subtasks get their own tests', { skip: !linux, timeout: 200000 }, async () => {
  const p = blank()
  p.blocks = { ...starter(), lines: sets.numbers }
  p.blocks.groups = [
    { kind: 'max', count: 1 },
    { kind: 'own', count: 1, own: { a: ['7', '7'] }, part: 1 },
  ]
  p.tests = [
    { input: '1 1\n5', sample: true, explain: '' },
    { input: '1 1\n6', sample: false, explain: '' },
  ]
  p.scoring = 'parts'
  p.parts = [
    { points: 40, own: { n: ['1', '100'] } },
    { points: 60, own: {} },
  ]
  p.solutions = [
    { name: 'main.cpp', expect: 'main', source: '#include <iostream>\nint main(){int n;std::cin>>n;std::cout<<n;}' },
    { name: 'small.cpp', expect: 'fail', source: '#include <iostream>\nint main(){int n;std::cin>>n;std::cout<<(n>100?0:n);}' },
  ]
  fill(p)
  assert.deepEqual(p.parts.map((x) => [x.tests, x.text]), [['3-4', '$n \\le 100$'], ['2, 5', '']])
  assert.deepEqual(numbers('0-3, 2, 7'), [1, 2, 3, 7])
  const { report, tests } = await build(clean(p), run)
  assert.deepEqual(report.errors, [])
  assert.match(tests[2].input, /^100 100\n/)
  assert.match(tests[4].input, /^200000 200000\n/)
  assert.deepEqual(report.solutions.map((s) => [s.got, s.score]), [['AC', 100], ['PC', 40]])
  p.parts[1].tests = '2'
  const bad = await build({ ...clean(p) }, run)
  assert.match(bad.report.errors[0], /Test 5 is not in a subtask/)
})

test('blocks explain mistakes', () => {
  const says = (...lines) => check(lines).map((x) => x.text)
  assert.match(says(line('1', number('n', '1', 'x')))[0], /no number called x/)
  assert.match(says(line('1', number('n', '5', '1')))[0], /bigger/)
  assert.match(says(line('1', number('n', '1', '10^9')), line('1', list('a', 'n', '1', '9')))[0], /2,000 MB/)
  assert.match(says(line('1', number('n', '1', '50')), line('1', list('a', 'n', '1', '9', 'different')))[0], /not enough/)
  assert.match(says(line('1', number('n', '1', '2'), number('n', '1', '2')))[0], /already/)
  assert.match(says(line('2', number('n', '1', '2')), line('1', list('a', 'n', '1', '2')))[0], /no number called n/)
  assert.throws(() => parse('n; system("rm")'))
})

test('the reader text follows the blocks', () => {
  assert.equal(
    describe(sets.pairs),
    'The first line contains two integers $n$ and $m$ ($2 \\le n \\le 1000$, $0 \\le m \\le 2n$).\n\n' +
      'Each of the next $m$ lines contains two integers $u_i$ and $v_i$ ($1 \\le u_i, v_i \\le n$).',
  )
})
