import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { boot, until } from '../fixtures/server.js'

const linux = process.platform === 'linux' && !spawnSync('g++', ['--version']).error

test('API keys write, check and publish problems', { skip: !linux, timeout: 180000 }, async (t) => {
  const { call } = await boot(t, 34563)
  const made = await call('boss', 'keys', 'POST', { name: 'agent' })
  assert.equal(made.status, 201)
  const { key } = made.data
  assert.match(key, /^wnj_[\w-]{32}$/)
  const bot = async (path, method = 'GET', body, text = key) => {
    const res = await fetch('http://127.0.0.1:34563/api/' + path, {
      method,
      headers: { Authorization: 'Bearer ' + text, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    })
    return { status: res.status, data: await res.json().catch(() => null) }
  }

  const page = readFileSync('public/polygon-api.md', 'utf8')
  const example = JSON.parse(page.match(/```json\n([\s\S]*?)```/)[1])
  assert.equal((await bot('polygon', 'POST', { draft: { name: '' } })).data.error, 'Add a name.')
  const { status, data } = await bot('polygon', 'POST', example)
  assert.equal(status, 201)
  const desk = 'polygon/' + data.id
  const check = async () => {
    assert.equal((await bot(desk + '/build', 'POST')).status, 200)
    return until(async () => {
      const p = (await bot(desk)).data
      return ['ok', 'failed'].includes(p.build) && p
    })
  }
  const good = await check()
  assert.deepEqual([good.build, good.report.errors], ['ok', []])
  const live = await bot(desk + '/review', 'POST')
  assert.deepEqual([live.status, live.data.state], [200, 'published'])
  const { problems } = (await call('', 'problems')).data
  assert.equal(problems.find((p) => p.code === live.data.code).name, 'Largest Number')
  assert.equal((await bot(desk, 'PUT', { draft: { validator: 'int main(){return 1;}' } })).status, 200)
  const bad = await check()
  assert.equal(bad.build, 'failed')
  assert.match(bad.report.errors[0], /not valid/)
  assert.equal(bad.draft.name, 'Largest Number')
  assert.equal((await bot(desk + '/review', 'POST')).status, 409)

  const hers = (await call('amy', 'keys', 'POST', { name: 'hers' })).data.key
  const other = (await bot('polygon', 'POST', example, hers)).data.id
  assert.equal((await bot(desk, 'GET', undefined, hers)).status, 404)
  await bot(`polygon/${other}/build`, 'POST', undefined, hers)
  await until(async () => (await bot('polygon/' + other, 'GET', undefined, hers)).data.build === 'ok')
  assert.equal((await bot(`polygon/${other}/review`, 'POST', undefined, hers)).data.state, 'pending')
  assert.equal((await bot('polygon/' + other)).status, 404)

  for (const [path, method] of [
    [desk, 'DELETE'], [desk + '/decide', 'POST'], ['settings', 'PUT'], ['keys', 'GET'],
    ['keys', 'POST'], ['me', 'GET'], ['submissions', 'POST'], ['contests', 'POST'],
  ])
    assert.equal((await bot(path, method)).status, 403, method + ' ' + path)
  const all = (await bot('polygon')).data
  assert.deepEqual(all.map((p) => p.name), ['Largest Number'])
  const built = (await call('boss', 'polygon')).data.find((p) => p.code === '003')
  assert.equal((await bot('polygon/' + built.id)).status, 404)
  assert.equal((await bot('polygon', 'GET', undefined, 'wnj_wrong')).status, 401)

  const [row] = (await call('boss', 'keys')).data
  assert.deepEqual([row.name, JSON.stringify(row).includes(key)], ['agent', false])
  assert.deepEqual((await call('ben', 'keys')).data, [])
  assert.equal((await call('amy', 'keys/' + row.id, 'DELETE')).status, 404)
  assert.equal((await call('boss', 'keys/' + row.id, 'DELETE')).status, 200)
  assert.equal((await bot('polygon')).status, 401)
})
