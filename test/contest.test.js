import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pick, tally, total, clock } from '../public/race.js'

test('a contest gets one easy, one medium and one hard problem', () => {
  const rows = [1500, 800, 1100, 900, 1200, 1300].map((rating) => ({ code: 'p' + rating, rating }))
  for (let i = 0; i < 50; i++) {
    const [easy, middle, hard] = pick(rows, 3)
    assert.ok(['p800', 'p900'].includes(easy))
    assert.ok(['p1100', 'p1200'].includes(middle))
    assert.ok(['p1300', 'p1500'].includes(hard))
  }
  assert.equal(new Set(pick(rows, 6)).size, 6)
})

test('contest points come from the best submission before the end', () => {
  const start = Date.parse('2026-12-24T12:00:00Z')
  const row = (problem, minutes, verdict, score) => ({
    problem,
    verdict,
    score,
    created: new Date(start + minutes * 60000).toISOString(),
  })
  const c = { start, hours: 4, codes: ['a', 'b', 'c'] }
  const rows = [
    row('a', 300, 'AC', 100),
    row('b', 90, 'AC', 100),
    row('a', 60, 'PC', 40),
    row('a', 30, 'PC', 70),
    row('a', 20, 'PC', 70),
    row('b', 10, 'CE', null),
    row('d', 10, 'AC', 100),
    row('c', -5, 'AC', 100),
  ]
  c.done = tally(c, rows)
  assert.deepEqual(c.done, {
    a: { tries: 3, best: 70, time: 1200000 },
    b: { tries: 2, best: 100, time: 5400000 },
    c: { tries: 0, best: 0 },
  })
  assert.equal(total(c), 567)
  assert.deepEqual(tally({ ...c, end: start + 1500000 }, rows).b, { tries: 1, best: 0 })
  c.done = tally(c, c.codes.map((code) => row(code, 100, 'AC', null)))
  assert.equal(total(c), 1000)
})

test('the contest clock counts down in hours, minutes and seconds', () => {
  assert.equal(clock(4 * 3600000), '4:00:00')
  assert.equal(clock(3599001), '1:00:00')
  assert.equal(clock(61000), '0:01:01')
  assert.equal(clock(-5), '0:00:00')
})
