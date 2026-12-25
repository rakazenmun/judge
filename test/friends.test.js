import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { boot, until } from '../fixtures/server.js'

const linux = process.platform === 'linux' && !spawnSync('g++', ['--version']).error

test('contests with friends', { skip: !linux, timeout: 180000 }, async (t) => {
  const { call, skip } = await boot(t, 34562)
  const write = async (who, name) => {
    const { id } = (await call(who, 'polygon', 'POST')).data
    const desk = 'polygon/' + id
    const { draft } = (await call(who, desk)).data
    Object.assign(draft, {
      name,
      hint: 'Read it.',
      editorial: 'Print it.',
      tests: [{ input: '7', sample: true, explain: '' }, ...['8', '9'].map((input) => ({ input, sample: false, explain: '' }))],
      solutions: [
        { name: 'main.cpp', source: '#include <cstdio>\nint main(){int n;scanf("%d",&n);printf("%d",n);}', expect: 'main' },
      ],
      scoring: 'parts',
      parts: [
        { points: 10, text: '', tests: '2', own: {} },
        { points: 30, text: '', tests: '3', own: {} },
      ],
    })
    delete draft.blocks
    assert.equal((await call(who, desk, 'PUT', { draft, rev: 1 })).status, 200)
    return { id, desk }
  }
  const build = async (who, desk) => {
    await call(who, desk + '/build', 'POST')
    const p = await until(async () => {
      const { data } = await call(who, desk)
      return ['ok', 'failed'].includes(data.build) && data
    })
    assert.deepEqual(p.report.errors, [])
  }
  const find = async (code) => (await call('', 'problems')).data.problems.find((p) => p.code === code)

  const hers = await write('amy', 'Hers')
  const plan = { name: 'Friday', start: Date.now() + 6000, hours: 0.5, problems: [{ id: hers.id }] }
  const no = await call('amy', 'contests', 'POST', plan)
  assert.deepEqual([no.status, no.data.error], [403, 'An admin must publish "Hers" first.'])
  for (const bad of [{ problems: [] }, { hours: 100 }, { name: ' ' }, { start: 5 }, { problems: [{ code: 'nope' }] }])
    assert.equal((await call('amy', 'contests', 'POST', { ...plan, problems: [{ code: '000' }], ...bad })).status, 400)

  const echo = await write('boss', 'Echo')
  const body = { ...plan, problems: [{ id: echo.id }, { code: '000' }] }
  const early = await call('boss', 'contests', 'POST', body)
  assert.deepEqual([early.status, early.data.error], [409, 'Check "Echo" in Polygon first.'])
  await build('boss', echo.desk)
  body.start = Date.now() + 5000
  const made = await call('boss', 'contests', 'POST', body)
  assert.equal(made.status, 201)
  const home = 'contests/' + made.data.id

  const secret = (await call('boss', echo.desk)).data.code
  assert.match(secret, /^\d{3}$/)
  assert.equal(await find(secret), undefined)
  assert.equal((await call('', 'tests/' + secret)).status, 404)
  const source = '#include <cstdio>\nint main(){int n;scanf("%d",&n);printf("%d",n==9?0:n);}'
  assert.equal((await call('amy', 'submissions', 'POST', { problem: secret, source })).status, 400)
  assert.equal((await call('amy', 'contests', 'POST', { ...body, problems: [{ code: secret }] })).status, 400)
  assert.ok((await call('boss', 'polygon')).data.find((p) => p.code === secret).opens > 0)
  const soon = (await call('amy', home)).data
  assert.deepEqual([soon.name, soon.problems, soon.codes, soon.mine, soon.players], ['Friday', 2, undefined, false, []])

  assert.equal((await call('amy', home, 'PUT', body)).status, 403)
  const turned = { ...body, name: 'Saturday', start: Date.now() + 4000, problems: [{ code: '000' }, { code: secret }] }
  assert.equal((await call('boss', home, 'PUT', turned)).status, 200)
  assert.equal(await find(secret), undefined)
  assert.deepEqual((await call('boss', home)).data.codes, ['000', secret])
  await Promise.all(['amy', 'ben'].map((who) => call(who, home + '/join', 'POST', { name: who + '!' })))
  assert.deepEqual((await call('amy', 'me')).data.contests.map((c) => [c.name, c.codes]), [['Saturday', undefined]])
  assert.equal((await call('boss', 'contests')).data[0].players, 2)

  const live = await until(() => find(secret))
  assert.deepEqual([live.name, live.hint, live.editorial, live.held], ['Echo', '', '', true])
  assert.equal((await call('', 'tests/' + secret)).status, 404)
  assert.equal((await call('boss', home, 'PUT', turned)).status, 409)
  const { id } = (await call('amy', 'submissions', 'POST', { problem: secret, source })).data
  const row = await until(async () => {
    const { data } = await call('amy', 'submissions/' + id)
    return !['Queued', 'Running'].includes(data.verdict) && data
  })
  assert.deepEqual([row.verdict, row.score], ['PC', 10])
  assert.deepEqual(row.tests.map((t) => t.input?.trim()), ['7', undefined, undefined])
  assert.equal((await call('amy', `submissions/${id}/small`, 'POST')).status, 409)
  const first = await until(async () => {
    const { data } = await call('ben', home)
    return data.players.find((p) => p.name === 'amy!').done[secret].tries && data
  })
  assert.deepEqual(first.players.map((p) => [p.name, p.me, p.done[secret].best]), [['amy!', false, 25], ['ben!', true, 0]])
  assert.deepEqual([first.codes, first.final], [['000', secret], false])
  assert.equal(JSON.stringify(first).includes('"id":"amy"'), false)

  skip()
  const last = await until(async () => {
    const { data } = await call('amy', home)
    return data.final && data
  })
  assert.equal(last.players[0].done[secret].best, 25)
  assert.deepEqual([(await find(secret)).hint, (await call('', 'tests/' + secret)).status], ['Read it.', 200])
  assert.deepEqual((await call('amy', 'submissions/' + id)).data.tests.map((t) => t.input.trim()), ['7', '8', '9'])
  assert.equal((await call('boss', home + '/join', 'POST', { name: 'late' })).status, 409)
  assert.deepEqual((await call('amy', 'me')).data.contests, [])
  assert.equal((await call('amy', home, 'DELETE')).status, 403)
  assert.equal((await call('boss', home, 'DELETE')).status, 200)
  assert.equal((await call('amy', home)).status, 404)
})
