import { test } from 'node:test'
import assert from 'node:assert/strict'

const kept = {}
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = v) }
globalThis.addEventListener = () => {}
const bank = await import('../public/bank.js')
const plain = (id) => id.replace(/^(bug|line)_/, 'fix_').replace(/^(ask_[^_]+)_\d+$/, '$1')

test('every problem opens and its name fits a team message', () => {
  const all = bank.all()
  assert.ok(all.length > 1000)
  for (const id of all) {
    assert.match(id, /^[\w-]{1,60}$/)
    const t = bank.get(id)
    assert.equal(t.id, id)
    assert.ok(t.name && t.goal && t.rating)
  }
})

test('problems do not repeat until the pool runs out', () => {
  for (const level of ['easy', 'medium', 'hard', 'mixed']) {
    delete kept['wn.met']
    kept['wn.seen'] = '{"4A":"solution"}'
    const met = new Set()
    let again = 0
    for (let room = 0; room < 30; room++) {
      const now = []
      for (let i = 0; i < 2; i++) now.push(bank.small(level, room, now), bank.code(level, room, now))
      bank.saw(now)
      for (const id of now.map(plain).filter((x) => /^(ask|new|fix)_/.test(x))) {
        if (met.has(id)) again++
        met.add(id)
      }
    }
    assert.equal(again, 0, level)
    assert.ok([...met].filter((x) => x.startsWith('ask_')).length > 45, level)
  }
})
