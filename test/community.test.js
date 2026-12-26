import { test } from 'node:test'
import assert from 'node:assert/strict'
import { community } from '../community.js'
import { contests } from '../contests.js'
const find = async (code) => code === 'A' && { live: { name: 'One' } }
test('private assignments are limited to owners and ranked by AC', async () => {
  const settings = {}
  const rpc = async (op, b) =>
    op === 'settings'
      ? structuredClone(settings)
      : op === 'set'
        ? (settings[b.key] = structuredClone(b.value))
        : { solved: { A: b.owner === 'b' } }
  const clubs = community(rpc, {}, find)
  const [{ code }] = await clubs('a', { action: 'create', name: 'Team', alias: 'Leader' })
  assert.deepEqual(await clubs('b'), [])
  await clubs('b', { action: 'join', code, alias: 'Guest' })
  const task = { action: 'assign', code, problem: 'A' }
  await assert.rejects(clubs('b', task), /owner/)
  await clubs('a', task)
  assert.deepEqual((await clubs('b'))[0].members, [
    { name: 'Guest', done: 1 },
    { name: 'Leader', done: 0 },
  ])
})
test('duel cap, public visibility and rated results', async () => {
  const meet = contests(async () => {}, find)
  const body = { name: 'Round', start: Date.now() + 100000, hours: 1, problems: [{ code: 'A' }] }
  const req = { owner: 'a' }
  await assert.rejects(meet.create({ ...body, mode: 'rated' }, req), /admin/)
  const duel = await meet.create({ ...body, mode: 'duel' }, req)
  for (const owner of ['a', 'b']) await meet.join(duel.id, owner, { owner })
  await assert.rejects(meet.join(duel.id, 'c', { owner: 'c' }), /full/)
  assert.equal((await meet.league('a')).rounds.length, 0)
  const rated = await meet.create({ ...body, mode: 'rated' }, { ...req, admin: true })
  assert.equal((await meet.league('b')).rounds[0].codes, undefined)
  rated.start = Date.now() - 4000000
  rated.board = ['a', 'b'].map((id, i) => ({ id, name: id, done: { A: { tries: 1, best: 100, time: i + 1 } } }))
  assert.equal((await meet.league('a')).changes[0].delta, 32)
  assert.equal((await meet.league('b')).changes[0].delta, -32)
  await assert.rejects(meet.remove(rated.id, req), /locked/)
})
