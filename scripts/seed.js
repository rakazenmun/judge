import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, rmSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { brotliCompressSync, constants } from 'node:zlib'
import { availableParallelism } from 'node:os'
import { cows } from '../data/cows.js'
import { blank, open, buildJob } from '../judge.js'
import { pack, unpack } from '../modal-runner.js'

const at = (path) => new URL('../' + path, import.meta.url)
const { arrays, tasks } = JSON.parse(readFileSync(at('data/practice.json')))
const code = (source) => '```cpp\n' + source.trim() + '\n```'

const arrayCheck = (k) => `#include "testlib.h"
int main(int argc, char **argv) {
    registerValidation(argc, argv);
    int n = inf.readInt(1, 10000, "n");
${k ? '    inf.readSpace();\n    inf.readInt(1, n, "k");\n' : ''}    inf.readEoln();
    inf.readInts(n, 1, 100, "a");
    inf.readEoln();
    inf.readEof();
}
`
const arrayGen = (k) => `#include "testlib.h"
#include <bits/stdc++.h>
using namespace std;

int main(int argc, char **argv) {
    registerGen(argc, argv, 1);
    int n = rnd.next(1, 8), top = rnd.any(vector<int>{3, 10, 100});
    vector<int> a(n);
    for (int &x : a) x = rnd.next(1, top);
    ${k ? 'println(n, rnd.next(1, n));' : 'println(n);'}
    println(a);
}
`
const practice = tasks.map((t) => ({
  ...t,
  generators: [{ name: 'gen', source: arrayGen(t.k) }],
  script: 'gen 1\ngen 2\ngen 3\ngen 4\ngen 5',
  input:
    (t.k
      ? 'The first line contains two integers $n$ and $k$ ($1 \\le k \\le n \\le 10^4$).'
      : 'The first line contains one integer $n$ ($1 \\le n \\le 10^4$).') +
    '\n\nThe second line contains $n$ integers $a_1, a_2, \\ldots, a_n$ ($1 \\le a_i \\le 100$).',
  output: 'Print one integer, the answer to the problem.',
  editorial: code(t.solution),
  small: arrays.map(([a, k]) => a.length + (t.k ? ' ' + k : '') + '\n' + a.join(' ')),
  validator: arrayCheck(t.k),
}))

const guide = []
for (const file of readdirSync(at('data/guide')).filter((f) => f.endsWith('.js') && !['lib.js', 'examples.js'].includes(f)).sort())
  guide.push(...(await import(at('data/guide/' + file))).default)
const lab = []
for (const file of ['quick.js', 'warmup.js', 'medium.js', 'hard.js']) lab.push(...(await import(at('data/lab/' + file))).default)

function draft(p) {
  const d = { ...blank(), name: p.name, rating: p.rating ?? null }
  for (const key of ['time', 'memory', 'legend', 'input', 'output', 'hint', 'editorial', 'generators', 'script', 'validator', 'checker', 'cows', 'set', 'guide'])
    if (p[key]) d[key] = p[key]
  if (p.code.startsWith('usaco-')) d.scoring = 'tests'
  d.tests = [
    ...p.samples.map((s) => ({ input: s.input, sample: true, explain: s.explain })),
    ...[...(p.known || []).map((s) => s.input), ...(p.small || [])]
      .filter((input) => !p.samples.some((s) => s.input === input))
      .map((input) => ({ input, sample: false, explain: '' })),
  ]
  d.solutions = [
    { name: 'main.cpp', source: p.solution, expect: 'main' },
    ...(p.brute ? [{ name: 'brute.cpp', source: p.brute, expect: 'AC' }] : []),
    ...(p.wrong || []).map((source, i) => ({ name: 'wrong' + (i + 1) + '.cpp', source, expect: 'fail' })),
  ]
  return d
}

const cache = at('.cache/')
mkdirSync(cache, { recursive: true })
const sandbox = readFileSync(at('sandbox.py'))

async function make(p) {
  const d = draft(p)
  const text = pack(buildJob(d))
  const { name, rating, legend, input, output, hint, editorial, tests: written, ...work } = d
  const key = JSON.stringify([work, written.map((t) => [t.input, t.sample])])
  const file = new URL(createHash('sha256').update(sandbox).update(key).digest('hex'), cache)
  let out
  if (existsSync(file)) out = readFileSync(file, 'utf8')
  else {
    const child = spawn('python3', ['-I', at('sandbox.py').pathname], { stdio: ['pipe', 'pipe', 'inherit'] })
    out = ''
    child.stdout.on('data', (x) => (out += x))
    child.stdin.end(text)
    const status = await new Promise((done) => child.on('close', done))
    if (status !== 0) throw Error(p.code + ' build crashed')
  }
  const { report, tests } = unpack(out)
  if (!report.ok) throw Error(p.code + ' ' + p.name + '\n' + report.errors.join('\n'))
  written.forEach((t, i) => (tests[i].explain = t.explain))
  for (const s of [...p.samples, ...(p.known || [])]) {
    const got = tests.find((t) => t.input.trim() === s.input.trim())
    if (s.answer === undefined || got.answer.trim() === s.answer.trim()) continue
    if (d.checker.kind !== 'custom') throw Error(p.code + ' sample expected ' + s.answer + ', got ' + got.answer)
    got.shown = s.answer
  }
  writeFileSync(file, out)
  return { code: p.code, draft: d, report, tests, live: open(d, tests) }
}

const only = process.argv.slice(2)
const all = [...cows, ...practice, ...guide, ...lab].filter((p) => !only.length || only.includes(p.code))
if (new Set(all.map((p) => p.code)).size !== all.length) throw Error('Duplicate code')
const done = [],
  bad = []
let next = 0
await Promise.all(
  Array.from({ length: availableParallelism() }, async () => {
    while (next < all.length) {
      const i = next++
      try {
        done[i] = await make(all[i])
        console.log('ok', all[i].code, all[i].name, done[i].tests.length, 'tests')
      } catch (e) {
        bad.push(e.message)
      }
    }
  }),
)
if (bad.length) {
  console.error('\n' + bad.join('\n\n'))
  process.exit(1)
}
const dir = at('data/seeds/')
const list = new URL('index.json', dir)
const kept = only.length ? JSON.parse(readFileSync(list)).filter((p) => !only.includes(p.code)) : []
if (!only.length) rmSync(dir, { recursive: true, force: true })
mkdirSync(dir, { recursive: true })
const params = { [constants.BROTLI_PARAM_QUALITY]: 9 }
for (const { code, ...rest } of done)
  writeFileSync(new URL(code + '.br', dir), brotliCompressSync(JSON.stringify(rest), { params }))
writeFileSync(list, JSON.stringify([...kept, ...done.map(({ code, live }) => ({ code, live, solved: 0 }))]))
console.log(done.length, 'problems saved')
