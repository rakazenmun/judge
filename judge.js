import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { numbers } from './public/blocks.js'

const testlib = readFileSync(new URL('./lib/testlib.h', import.meta.url), 'utf8')
const kinds = ['tokens', 'lines', 'nocase', 'float', 'custom']
const expects = ['main', 'AC', 'WA', 'TLE', 'MLE', 'RTE', 'fail']
const long = ['legend', 'input', 'output', 'hint', 'editorial']

export const blank = () => ({
  name: 'New problem',
  rating: 800,
  time: 2000,
  memory: 256,
  legend: '',
  input: '',
  output: '',
  hint: '',
  editorial: '',
  tests: [],
  generators: [],
  script: '',
  validator: '',
  checker: { kind: 'tokens', source: '' },
  solutions: [],
  scoring: 'all',
  parts: [],
})

export function clean(raw, old = {}) {
  const text = (x, size) => {
    if (typeof x !== 'string' || x.length > size) throw Error('A field is missing or too long.')
    return x.replaceAll('\r\n', '\n').replaceAll('\0', '')
  }
  const whole = (x, lo, hi, label) => {
    if (!Number.isInteger(x) || x < lo || x > hi)
      throw Error(label + ' must be from ' + lo + ' to ' + hi + '.')
    return x
  }
  const rows = (x, size) => {
    if (!Array.isArray(x) || x.length > size) throw Error('Too many items.')
    return x
  }
  const named = (x) => {
    if (!/^[A-Za-z0-9_.-]{1,40}$/.test(x)) throw Error('Use letters, digits, _ . and - in file names.')
    return x
  }
  const p = { name: text(raw.name, 80).trim() }
  if (!p.name) throw Error('Add a name.')
  p.rating = raw.rating === null ? null : whole(raw.rating, 800, 3500, 'Rating')
  p.time = whole(raw.time, 250, 10000, 'Time limit')
  p.memory = whole(raw.memory, 16, 512, 'Memory limit')
  for (const key of long) p[key] = text(raw[key], 50000)
  p.tests = rows(raw.tests, 100).map((t) => ({
    input: text(t.input, 4000000),
    sample: !!t.sample,
    explain: text(t.explain || '', 5000),
    part: whole(t.part || 0, 0, 20, 'Subtask'),
  }))
  p.generators = rows(raw.generators, 20).map((g) => ({
    name: named(g.name),
    source: text(g.source, 65536),
  }))
  p.script = text(raw.script, 20000)
  p.validator = text(raw.validator, 65536)
  if (!kinds.includes(raw.checker?.kind)) throw Error('Choose a checker.')
  p.checker = { kind: raw.checker.kind, source: text(raw.checker.source || '', 65536) }
  p.solutions = rows(raw.solutions, 20).map((s) => {
    if (!expects.includes(s.expect)) throw Error('Choose an expected verdict.')
    return { name: named(s.name), source: text(s.source, 65536), expect: s.expect }
  })
  if (p.solutions.filter((s) => s.expect === 'main').length > 1)
    throw Error('Only one solution can be the main one.')
  p.scoring = raw.scoring || 'all'
  if (!['all', 'tests', 'parts'].includes(p.scoring)) throw Error('Choose how to score.')
  p.parts = rows(raw.parts || [], 20).map((part) => ({
    points: whole(part.points, 1, 1000, 'Points'),
    text: text(part.text || '', 500),
    tests: text(part.tests || '', 1000),
    own: Object.fromEntries(
      Object.entries(part.own || {}).map(([name, ends]) => [named(name), rows(ends, 2).map((x) => text(x, 60))]),
    ),
  }))
  for (const key of ['blocks', 'spare']) {
    if (!raw[key]) continue
    if (JSON.stringify(raw[key]).length > 50000) throw Error('There are too many blocks.')
    p[key] = raw[key]
  }
  for (const key of ['set', 'guide', 'cows']) if (old[key]) p[key] = old[key]
  return p
}

const scoring = (p) => ({
  kind: p.scoring || 'all',
  parts: (p.parts || []).map(({ points, text, tests }) => ({ points, text, tests: numbers(tests) })),
})

export function open(p, tests) {
  const live = {}
  for (const key of ['name', 'rating', 'time', 'memory', ...long, 'checker', 'set', 'guide', 'cows'])
    if (p[key] !== undefined) live[key] = p[key]
  live.samples = tests
    .filter((t) => t.sample)
    .map(({ input, answer, shown, explain }) => ({ input, answer: shown ?? answer, explain }))
  live.count = tests.length
  if (p.scoring && p.scoring !== 'all') live.scoring = scoring(p)
  live.v = createHash('sha256').update(JSON.stringify([live, tests])).digest('hex').slice(0, 12)
  return live
}

const lib = (...sources) => (sources.some((s) => s.includes('testlib.h')) ? testlib : '')

export async function judge(p, tests, source, run) {
  const job = {
    op: 'judge',
    source,
    time: p.time,
    memory: p.memory,
    checker: p.checker,
    scoring: p.scoring?.kind,
    parts: p.scoring?.parts,
    tests: tests.map(({ input, answer, sample }) => ({ input, answer, sample })),
    testlib: lib(p.checker.source),
  }
  const seconds = Math.min(900, 150 + Math.ceil((tests.length * (p.time * 2 + 1500)) / 1000))
  const r = await run(job, seconds)
  const total = tests.length
  if (r.verdict === 'CE') return { verdict: 'CE', passed: 0, total, first: null, log: r.log }
  if (!['AC', 'PC', 'WA', 'TLE', 'MLE', 'RTE'].includes(r.verdict) || !r.tests?.length)
    throw Error('Invalid sandbox response')
  const ran = r.tests.filter((t) => t.v !== 'SKIP')
  const passed = ran.filter((t) => t.v === 'AC').length
  if (r.verdict === 'AC' && passed !== total) throw Error('Incomplete sandbox response')
  return {
    verdict: r.verdict,
    passed,
    total,
    first: r.first,
    score: r.score,
    parts: r.parts,
    ms: Math.max(...ran.map((t) => t.ms)),
    kb: Math.max(...ran.map((t) => t.kb)),
    log: r.log,
    tests: r.tests,
  }
}

export function small(p, draft, tests, source, run) {
  const { generators, validator, script } = draft
  const size = (t) => t.input.length
  const made = tests.slice(draft.tests.length)
  const lines = script
    .split('\n')
    .filter((line) => line.trim())
    .map((line, i) => [size(made[i]), line])
    .sort((a, b) => a[0] - b[0])
    .filter(([chars], i) => i < 12 && (i < 3 || chars < 600))
    .map(([, line]) => line)
  const job = {
    op: 'small',
    seconds: 15,
    source,
    main: draft.solutions.find((s) => s.expect === 'main').source,
    lines,
    generators,
    validator,
    checker: p.checker,
    tests: tests.filter((t) => size(t) < 600).sort((a, b) => size(a) - size(b)).slice(0, 40),
    time: p.time,
    memory: p.memory,
    testlib: lib(validator, p.checker.source, ...generators.map((g) => g.source)),
  }
  return run(job, 80)
}

export const buildJob = (p) => ({
  op: 'build',
  ...p,
  parts: scoring(p).parts,
  testlib: lib(p.validator, p.checker.source, ...p.generators.map((g) => g.source)),
})

export async function build(p, run) {
  const r = await run(buildJob(p), 900)
  if (typeof r.report?.ok !== 'boolean') throw Error('Invalid sandbox response')
  return r
}
