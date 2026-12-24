import test from 'node:test'
import assert from 'node:assert/strict'
import { judge, answer } from '../judge.js'
import { companion, problems } from '../public/problems.js'

function traffic(s) {
  let t = 0
  while (s.includes('RL')) {
    s = s.replaceAll('RL', 'LR')
    t++
  }
  return t
}
function lineup(s) {
  let best = 0
  for (let a = 0; a < s.length; a++)
    for (let b = a + 1; b <= s.length; b++) {
      const z = s.slice(0, a) + [...s.slice(a, b)].reverse().join('') + s.slice(b)
      let score = 0
      for (let i = 1; i < z.length; i++) score += Number(z[i] !== z[i - 1])
      best = Math.max(best, score)
    }
  return best
}
test('reference checks against brute force for every string of length 1 through 11', () => {
  for (let n = 1; n <= 11; n++)
    for (let mask = 0; mask < 2 ** n; mask++) {
      const s = mask.toString(2).padStart(n, '0').replaceAll('1', 'L').replaceAll('0', 'R')
      assert.equal(answer('001', s), lineup(s), s)
      assert.equal(answer('002', s), traffic(s), s)
    }
})
test('all published CPH samples', () => {
  for (const p of problems)
    for (const t of companion(p, 'https://judge.wnbase.com').tests)
      assert.equal(answer(p.id, t.input.trim()), Number(t.output))
})
test('verdict, passed count, first failure and compilation stop', async () => {
  const result = (values) => judge('002', 'fixture', async () => values, ['LR', 'RL', 'LL'])
  assert.deepEqual(await result(['0', '0', '0']), {
    first: 2,
    passed: 2,
    total: 3,
    done: 3,
    verdict: 'WA',
  })
  assert.equal((await result(['TLE', '0', '0'])).verdict, 'TLE')
  assert.equal((await result(['CE'])).first, null)
  assert.equal((await result(['RTE', '0', '0'])).verdict, 'RTE')
  await assert.rejects(result([]))
})
