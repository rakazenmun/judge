import { readFileSync } from 'node:fs'
import { check, generator, validator, describe, plan } from '../../public/blocks.js'
import { examples } from './examples.js'

const list = new Map(
  JSON.parse(readFileSync(new URL('./list.json', import.meta.url))).map((p) => [p.code, p]),
)
const groups = [
  { kind: 'small', count: 5 },
  { kind: 'random', count: 5 },
  { kind: 'big', count: 3 },
  { kind: 'max', count: 1 },
  { kind: 'min', count: 1 },
]

function item(text) {
  const [, name, rest] = text.match(/^(\w+)(.*)$/)
  let m = rest.match(/^<(.+?),(.+?)>:(.+)$/)
  if (m) return { kind: 'grid', name, rows: m[1], columns: m[2], letters: m[3] }
  m = rest.match(/^<(.+?)>:(.+)$/)
  if (m) return { kind: 'text', name, size: m[1], letters: m[2] }
  m = rest.match(/^\[(.+?)\]~shuffle$/)
  if (m) return { kind: 'list', name, size: m[1], from: '1', to: '1', order: 'shuffle' }
  m = rest.match(/^\[(.+?)\]:(.+?)\.\.(.+?)(?:~(\w+))?$/)
  if (m) return { kind: 'list', name, size: m[1], from: m[2], to: m[3], order: m[4] || 'any' }
  m = rest.match(/^:(.+?)\.\.(.+)$/)
  return { kind: 'number', name, from: m[1], to: m[2] }
}
function parse(text) {
  const lines = text.split('|').map((row) => {
    const items = row.trim().split(/\s+/)
    const times = items[0].endsWith('*') ? items.shift().slice(0, -1) : '1'
    const rules = items.filter((s) => s[0] === '?').map((s) => s.slice(1))
    return { times, rules, items: items.filter((s) => s[0] !== '?').map(item) }
  })
  const bad = check(lines).filter((x) => x.line !== null)
  if (bad.length) throw Error(text + ': ' + bad[0].text)
  return lines
}

const wide = (text) => text.trim().replace(/^ +/gm, (space) => space + space)
const inside = (text) => wide(text).replace(/^(?=.)/gm, '    ')
const program = (text) =>
  '#include <bits/stdc++.h>\nusing namespace std;\n\n' +
  (text.includes('main(') ? wide(text) : 'int main() {\n' + inside(text) + '\n}') +
  '\n'
const tool = (start, text, end = '') =>
  '#include "testlib.h"\n#include <bits/stdc++.h>\nusing namespace std;\n\nint main(int argc, char **argv) {\n' +
  `    ${start}\n${inside(text)}\n${end}}\n`

function checks(lines, extra) {
  let l = 0
  return validator(lines)
    .replace('int main(', 'set<vector<long long>> seen;\nlong long total = 0;\n\nint main(')
    .replace(/^( *)inf\.readEoln\(\);$/gm, (all, space) =>
      [all, ...lines[l++].rules.map((rule) => `${space}ensuref(${rule}, "not allowed");`)].join('\n'),
    )
    .replace('    inf.readEof();', (all) => (extra ? inside(extra) + '\n' : '') + all)
}

export function bronze(code, p) {
  const say = (text) => text?.trim().replaceAll('\\`', '`')
  const { name, rating } = list.get(code) || p
  const own = p.own || []
  const official = examples[code] || own
  const why = new Map(own.map(([input, , explain]) => [input, explain]))
  const lines = p.lines && parse(p.lines)
  const solution = program(p.solution)
  const generators = [],
    script = []
  if (p.gen) {
    const text = p.gen.replace(/\bint ([tq]) = (?=kind == \d \? \d)/, 'int $1 = argc > 3 ? 1 : ')
    generators.push({ name: 'gen', source: tool('registerGen(argc, argv, 1);\n    int kind = atoi(argv[1]);', text) })
    p.runs.forEach((count, kind) => {
      for (let i = 1; i <= count; i++) script.push(`gen ${kind} ${i}`)
    })
  }
  if (lines && (!p.gen || p.groups)) {
    generators.push({ name: 'blocks', source: generator(lines) })
    script.push(...plan({ blocks: { groups: p.groups || groups }, tests: [], parts: [] }).lines)
  }
  return {
    code,
    name,
    rating,
    set: list.has(code) ? 'bronze' : null,
    time: p.time || 2000,
    legend: say(p.legend),
    input: say(p.input ?? describe(lines)) + (p.note ? '\n\n' + say(p.note) : ''),
    output: say(p.output),
    hint: say(p.hint),
    editorial: say(p.how) + '\n\n```cpp\n' + solution.trim() + '\n```',
    samples: official.map(([input, answer, explain]) => ({ input, answer, explain: say(explain ?? why.get(input) ?? '') })),
    known: own.filter(([input]) => !official.some((s) => s[0] === input)).map(([input, answer]) => ({ input, answer })),
    small: p.small || [],
    generators,
    script: script.join('\n'),
    validator: p.valid ? tool('registerValidation(argc, argv);', p.valid, '    inf.readEof();\n') : checks(lines, p.extra),
    checker: p.checker ? { kind: 'custom', source: tool('registerTestlibCmd(argc, argv);', p.checker) } : p.compare && { kind: p.compare, source: '' },
    solution,
    brute: p.brute && program(p.brute),
    wrong: (p.wrong || []).map(program),
  }
}
