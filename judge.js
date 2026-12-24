import { flight, flightInputs } from './public/flight.js'
import { randomBytes } from 'node:crypto'

export function answer(id, s) {
  const task = flight.tasks.find((p) => p.id === id)
  if (task)
    return task.samples.find(([x]) => x === s)?.[1] ?? task.answers[flightInputs(task).indexOf(s)]
  if (id === '000') return s.split('R').length - 1
  if (id === '002') {
    let t = 0,
      l = 0
    for (let i = s.length - 1; i >= 0; i--)
      if (s[i] === 'L') l++
      else if (l) t = Math.max(t + 1, l)
    return t
  }
  let h = 0,
    best = 0
  const edges = new Set()
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1],
      b = s[i],
      old = +(a !== b)
    h += old
    best = Math.max(best, +(s[0] !== b) - old, +(a !== s.at(-1)) - old)
    for (const [c, d] of edges) best = Math.max(best, +(c !== a) + +(d !== b) - old - +(c !== d))
    edges.add(a + b)
  }
  return h + best
}

export function cases() {
  const random = (n) => Array.from(randomBytes(n), (x) => (x % 2 ? 'L' : 'R')).join('')
  return [
    'L',
    'RR',
    'LR',
    'RRL',
    'RLLLR',
    'LRRLLRL',
    'RLRLRLL',
    'LLLRRLLRRR',
    'RRRRLLLLR',
    'LRRRRLLLRLL',
    random(63),
    random(807),
    'R'.repeat(50000) + 'L'.repeat(50000),
    'LR'.repeat(500000),
    random(999983),
    'L'.repeat(999998) + 'RL',
  ]
}
export async function judge(id, source, run, inputs) {
  const task = flight.tasks.find((p) => p.id === id)
  inputs ??= task ? flightInputs(task) : cases()
  const results = await run(source, inputs)
  const total = inputs.length
  if (!Array.isArray(results)) throw Error('Invalid sandbox response')
  if (results.length === 1 && results[0] === 'CE')
    return { verdict: 'CE', passed: 0, total, first: null, done: 0 }
  if (results.length !== total) throw Error('Incomplete sandbox response')
  let passed = 0,
    first = null,
    verdict = 'AC'
  for (const [i, value] of results.entries()) {
    if (typeof value !== 'string' || !/^(?:[0-9]{1,10}|WA|TLE|RTE)$/.test(value))
      throw Error('Invalid sandbox output')
    if (value === String(task ? task.answers[i] : answer(id, inputs[i]))) passed++
    else if (first === null) {
      first = i + 1
      verdict = ['TLE', 'RTE'].includes(value) ? value : 'WA'
    }
  }
  return { passed, first, total, verdict, done: total }
}
