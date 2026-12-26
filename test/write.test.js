import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { frame } from '../public/bank/frame.js'
import { fixes, writes } from '../public/bank/write.js'

const linux = process.platform === 'linux' && !spawnSync('g++', ['--version']).error
const all = [...fixes, ...writes]
const topics = ['Loops', 'Math', 'Strings', 'Sorting', 'Prefix sums', 'Two pointers', 'Binary search', 'Stacks and queues', 'Sets and maps', 'Recursion', 'Graphs', 'Grids', 'Greedy', 'Bits', 'Dynamic programming', 'Intervals', 'Simulation', 'Time complexity', 'Edge cases']
const types = ['int', 'long long', 'bool', 'char', 'string', 'vector<int>', 'vector<long long>', 'vector<string>', 'vector<vector<int>>']

// Limits
const roll = (seed) => {
  let s = (seed * 7919 + 13) % 2147483647
  return (a, b) => a + Math.floor(((s = (s * 16807) % 2147483647) / 2147483647) * (b - a + 1))
}
const abc = 'abcdefghijklmnopqrstuvwxyz'
const sets = { 'small letters': abc, 'big letters': abc.toUpperCase(), letters: abc + abc.toUpperCase(), digits: '0123456789', 'small letters and spaces': abc + '   ' }
const signs = (s) => sets[s] || s.replace(/^characters, each /, '').split(/, | or /).join('')
const num = '(-?\\d+)'
const rules = [
  [`^(\\w+) is from ${num} to ${num}$`, (a, b) => ({ low: +a, high: +b })],
  ['^(\\w+) is true or false$', () => ({ low: 0, high: 1, flag: true })],
  ['^(\\w+) is a (small|big) letter$', (s) => ({ least: 1, most: 1, from: sets[s + ' letters'] })],
  ['^(\\w+) is (\\S(?:, \\S)* or \\S)$', (s) => ({ least: 1, most: 1, from: signs(s) })],
  [`^(\\w+) has exactly (\\d+) numbers, each from ${num} to ${num}$`, (n, a, b) => ({ least: +n, most: +n, of: { low: +a, high: +b } })],
  [`^(\\w+) has (\\d+) to (\\d+) numbers, each from ${num} to ${num}$`, (n, m, a, b) => ({ least: +n, most: +m, of: { low: +a, high: +b } })],
  ['^(\\w+) has exactly (\\d+) (small letters|big letters|letters|digits|characters, each .+)$', (n, s) => ({ least: +n, most: +n, from: signs(s) })],
  ['^(\\w+) has (\\d+) to (\\d+) (small letters|big letters|letters|digits|small letters and spaces|characters, each .+)$', (n, m, s) => ({ least: +n, most: +m, from: signs(s) })],
  ['^(\\w+) has (\\d+) to (\\d+) words, each with (\\d+) to (\\d+) (.+)$', (n, m, a, b, s) => ({ least: +n, most: +m, of: { least: +a, most: +b, from: signs(s) } })],
  [`^(\\w+) has (\\d+) to (\\d+) rows and (\\d+) to (\\d+) columns, each number is from ${num} to ${num}$`, (n, m, a, b, c, d) => ({ least: +n, most: +m, box: true, of: { least: +a, most: +b, of: { low: +c, high: +d } } })],
  ['^(\\w+) has (\\d+) to (\\d+) rows and (\\d+) to (\\d+) columns, each cell is (.+)$', (n, m, a, b, s) => ({ least: +n, most: +m, box: true, of: { least: +a, most: +b, from: signs(s) } })],
  ['^(\\w+) has exactly (\\d+) rows and (\\d+) columns, each cell is (.+)$', (n, m, s) => ({ least: +n, most: +n, box: true, of: { least: +m, most: +m, from: signs(s) } })],
  [`^(\\w+) has (\\d+) to (\\d+) rows of (\\d+) numbers?, each from ${num} to ${num}$`, (n, m, k, c, d) => ({ least: +n, most: +m, of: { least: +k, most: +k, of: { low: +c, high: +d } } })],
]
function bounds(task) {
  const found = {}
  for (const text of task.limits)
    for (const [re, make] of rules) {
      const m = text.match(re)
      if (m && !found[m[1]] && task.args.some((a) => a[1] === m[1])) found[m[1]] = make(...m.slice(2))
    }
  return task.args.map((a) => found[a[1]])
}
const fits = (b, x) => {
  if (b.low !== undefined) return b.flag ? typeof x === 'boolean' : Number.isInteger(x) && x >= b.low && x <= b.high
  if (x.length < b.least || x.length > b.most || (b.box && x.some((y) => y.length !== x[0].length))) return false
  return b.from ? [...x].every((c) => b.from.includes(c)) : x.every((y) => fits(b.of, y))
}
const close = (r, a, b) => {
  const from = Math.max(a, Math.min(b, r(0, 3) ? 0 : a))
  return r(from, Math.min(b, from + 6))
}
function some(r, b, mode = r(0, 5), size) {
  if (b.flag) return !!r(0, 1)
  if (b.low !== undefined) return mode < 3 ? close(r, b.low, b.high) : mode === 3 ? r(b.low, b.high) : mode === 4 ? b.high - r(0, Math.min(2, b.high - b.low)) : [b.low, b.high][r(0, 1)]
  const n = size ?? r(b.least, Math.min(b.most, b.least + 6))
  if (b.from) {
    const few = r(0, 2) ? Array.from({ length: 3 }, () => b.from[r(0, b.from.length - 1)]).join('') : b.from
    return Array.from({ length: n }, () => few[r(0, few.length - 1)]).join('')
  }
  const wide = b.box ? r(b.of.least, Math.min(b.of.most, b.of.least + 5)) : undefined
  return Array.from({ length: n }, () => some(r, b.of, mode, wide))
}
function random(task, count) {
  const list = []
  const rule = bounds(task)
  for (let seed = 1; list.length < count && seed < count * 40; seed++) {
    const r = roll(seed)
    const d = rule.map((b) => some(r, b))
    task.mend(d)
    if (rule.every((b, i) => fits(b, d[i])) && task.ok(d)) list.push(d)
  }
  return list
}

// Shape
test('every function task has the right shape', () => {
  assert.equal(new Set(all.map((t) => t.id)).size, all.length)
  assert.equal(new Set(all.map((t) => t.name)).size, all.length)
  for (const t of all) {
    assert.match(t.id, /^[a-z]+(-[a-z]+)*$/, t.id)
    assert.match(t.name, /^[A-Z][^A-Z]*$/, t.id)
    assert.ok(topics.includes(t.topic) && [0, 1, 2].includes(t.tier), t.id)
    assert.ok(types.includes(t.ret) && t.args.every(([k]) => types.includes(k)), t.id)
    assert.ok(t.cases.length >= 4 && t.cases.length <= 8, t.id)
    const text = [t.goal, ...t.limits, ...t.cases.map((c) => c[0])].join(' ')
    assert.doesNotMatch(text, /—|–|\b(simply|just)\b|undefined|NaN/i, t.id)
    for (const x of t.goal.matchAll(/`(.+?)`/g)) assert.ok(t.args.some((a) => a[1] === x[1]), `${t.id} ${x[1]}`)
    assert.ok(t.args.every((a) => t.goal.includes('`' + a[1] + '`')), t.id + ' goal')
    for (const code of [t.bug, t.line, t.answer].filter(Boolean)) {
      assert.ok(code.split('\n').length <= 14 && code.split('\n').every((x) => x.replaceAll('\t', '  ').length <= 62), t.id + ' size')
      assert.doesNotMatch(code, /^ |@/m, t.id)
    }
    if (t.answer) assert.ok(t.answer.split('\n').length <= 12, t.id)
    else assert.equal(t.line.split('// your line').length, 2, t.id)
  }
})
test('the limits cover every argument and every case', () => {
  for (const t of all) {
    const rule = bounds(t)
    for (const [i, a] of t.args.entries()) assert.ok(rule[i], `${t.id} ${a[1]} has no limit`)
    for (const [note, d] of t.cases) {
      assert.equal(d.length, t.args.length, `${t.id} ${note}`)
      for (const [i, x] of d.entries()) assert.ok(fits(rule[i], x), `${t.id} ${note} ${t.args[i][1]}`)
      assert.ok(t.ok(d), `${t.id} ${note}`)
    }
    assert.ok(random(t, 30).length >= 8, t.id + ' random')
  }
})
test('the frame starts empty and shows values', () => {
  const t = { fn: 'f', ret: 'string', args: [['vector<int>', 'a'], ['int', 'k'], ['string', 's']], cases: [['x', [[1, 2], 3, '']]], solve: (a, k, s) => s }
  const f = frame(t)
  assert.equal(f.start, 'string f(vector<int> a, int k, string s) {\n\t\n}')
  assert.equal(f.show([[1, 2], 3, '']), 'a = {1, 2}, k = 3, s = ""')
  assert.equal(f.solve([[], 1, 'a b']), '"a b"')
  assert.ok(f.good([[], 1, ' ']  , f.read('" "\n')))
  assert.deepEqual(f.cases(), [{ note: 'x', data: [[1, 2], 3, ''] }])
})

// Run
const start = (cmd, args, input = '', timeout = 0) =>
  new Promise((done) => {
    const p = spawn(cmd, args, { timeout, killSignal: 'SIGKILL', stdio: ['pipe', 'pipe', 'pipe'] })
    let [out, err] = ['', '']
    p.stdout.on('data', (x) => (out += x))
    p.stderr.on('data', (x) => (err += x))
    p.stdin.on('error', () => {})
    p.on('close', (code) => done({ code, out, err }))
    p.stdin.end(input)
  })
const jobs = [
  ...fixes.flatMap((t) => [
    { t, code: t.line.replace('// your line', () => t.fix) },
    { t, code: t.bug, bad: true },
  ]),
  ...writes.map((t) => ({ t, code: t.answer })),
]
function unit(part) {
  const spaces = part.map(({ t, code }, i) => `namespace t${i} {\n${code}\n${frame(t, code).main.replace('int main()', 'void go()')}\n}`)
  return `#include <bits/stdc++.h>
using namespace std;
${spaces.join('\n')}
void (*all[])() = {${part.map((_, i) => `t${i}::go`)}};
int main() {
	int i;
	while (cin >> i) {
		all[i]();
		cout << endl << "##" << endl;
	}
}`
}
const input = (i, f, list) => list.map((d) => i + '\n' + f.input(d)).join('')
const outs = (out) => out.split('\n##\n').slice(0, -1).map((x) => x.split('@@\n').at(-1))
test('real C++ agrees with every answer and beats every bug', { skip: !linux, timeout: 90000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'write-'))
  const wrong = []
  const half = [0, 1].map((k) => jobs.filter((_, i) => i % 2 === k))
  await Promise.all(
    half.map(async (part, k) => {
      const file = join(dir, `part${k}`)
      writeFileSync(file + '.cpp', unit(part))
      const made = await start('g++', ['-std=c++20', '-O1', '-D_GLIBCXX_ASSERTIONS', file + '.cpp', '-o', file])
      assert.equal(made.code, 0, made.err.slice(0, 3000))
      for (const [i, { t, code, bad }] of part.entries()) {
        const f = frame(t, code)
        const list = [...t.cases.map((c) => c[1]), ...(bad ? [] : random(t, 30))]
        const r = await start(file, [], input(i, f, list), 2000)
        const got = outs(r.out)
        const miss = list.findIndex((d, j) => got[j] === undefined || !f.good(d, f.read(got[j])))
        if (bad && miss < 0) wrong.push(`${t.id}: the bug passes`)
        if (!bad && miss >= 0) wrong.push(`${t.id}: ${f.show(list[miss])} gives ${got[miss]}, solve says ${f.solve(list[miss])}`)
      }
    }),
  )
  rmSync(dir, { recursive: true })
  assert.deepEqual(wrong, [])
})
