import { test } from 'node:test'
import assert from 'node:assert/strict'
import { levels } from '../levels.js'
import { blank, clean, pack, unpack } from '../public/level.js'
import { boot } from '../fixtures/server.js'
import { build } from '../public/world.js'

test('levels survive a link and drop bad data', async () => {
  const level = clean({ ...blank(), name: '<b>Hi</b>', saws: [{ x: 1e9, y: 'x' }], desks: Array(9).fill({ x: 3, y: 9 }), map: ['?#'] })
  assert.equal(level.name, 'bHib')
  assert.equal(level.desks.length, 3)
  assert.equal(level.map[0].slice(0, 3), '.#.')
  assert.ok(level.saws[0].x <= level.wide)
  assert.deepEqual(await unpack(await pack(level)), level)
  assert.deepEqual(clean(level), level)
})

test('an empty level builds with a start and an exit', () => {
  const own = blank()
  const w = build({ parts: ['own'], own, jobs: [] })
  assert.deepEqual(w.spot, [2.5 * 48, 480])
  assert.ok(w.exit[0] > w.spot[0])
})

test('level codes belong to their maker', async () => {
  const kept = {}
  const store = levels(async (_, { key, value }) => (kept[key] = value))
  const { code } = await store.create('ann', 'Ann', blank())
  assert.match(code, /^[A-Z2-9]{6}$/)
  assert.equal(store.get(code.toLowerCase()).by, 'Ann')
  assert.ok(kept['level:' + code])
  await assert.rejects(store.remove('bob', code, false), { status: 404 })
  await store.remove('ann', code, false)
  assert.throws(() => store.get(code), { status: 404 })
  assert.equal(kept['level:' + code], null)
  for (let i = 0; i < 30; i++) await store.create('ann', 'Ann', blank())
  await assert.rejects(store.create('ann', 'Ann', blank()), { status: 409 })
})

test('the site saves a level and anyone can open it', { timeout: 60000 }, async (t) => {
  const { call } = await boot(t, 34571)
  const made = await call('ann', 'levels', 'POST', { by: 'Ann', level: { ...blank(), name: 'Pit' } })
  assert.equal(made.status, 201)
  const res = await fetch('http://127.0.0.1:34571/api/levels/' + made.data.code)
  const data = await res.json()
  assert.deepEqual([data.by, data.level.name], ['Ann', 'Pit'])
  assert.deepEqual((await call('ann', 'levels')).data, [{ code: made.data.code, name: 'Pit' }])
  assert.equal((await call('bob', 'levels/' + made.data.code, 'DELETE')).status, 404)
  assert.equal((await fetch('http://127.0.0.1:34571/api/levels/AAAAAA')).status, 404)
})
