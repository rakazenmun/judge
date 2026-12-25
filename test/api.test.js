import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { setTimeout as pause } from 'node:timers/promises'
import { env, token } from '../fixtures/keys.js'

const linux = process.platform === 'linux' && !spawnSync('g++', ['--version']).error
const port = 34561
const origin = 'https://judge.wnbase.com'

test('submissions, labels and Polygon', { skip: !linux, timeout: 180000 }, async (t) => {
  const server = spawn(process.execPath, ['--import', './fixtures/modal-mock.js', 'server.js'], {
    env: { PATH: process.env.PATH, PORT: port, NODE_ENV: 'test', ADMIN_USER_ID: 'boss', ...env },
    stdio: 'ignore',
  })
  t.after(() => server.kill())
  const call = async (who, path, method = 'GET', body) => {
    const headers = { 'Content-Type': 'application/json' }
    if (who) headers.Authorization = 'Bearer ' + token(who, origin)
    const res = await fetch(`http://127.0.0.1:${port}/api/${path}`, {
      method,
      headers,
      body: body && JSON.stringify(body),
    })
    return { status: res.status, data: await res.json().catch(() => null) }
  }
  const until = async (look) => {
    for (;;) {
      const found = await look()
      if (found) return found
      await pause(300)
    }
  }
  await until(() => call('', 'problems').then((r) => r.status === 200, () => false))

  assert.equal((await call('', 'submissions')).status, 401)
  const source = '#include <iostream>\nint main(){std::string s;std::cin>>s;std::cout<<std::count(s.begin(),s.end(),82);}'
  const sent = await call('amy', 'submissions', 'POST', { problem: '000', source: '#include <algorithm>\n' + source })
  assert.equal(sent.status, 202)
  const mine = 'submissions/' + sent.data.id
  const done = await until(async () => {
    const { data } = await call('amy', mine)
    return !['Queued', 'Running'].includes(data.verdict) && data
  })
  assert.equal(done.verdict, 'AC')
  assert.equal(done.passed, done.total)
  assert.ok(done.source.includes('std::count') && done.tests.length === done.total)
  assert.equal((await call('ben', mine)).status, 404)
  assert.deepEqual((await call('ben', 'submissions')).data, [])
  assert.equal((await call('ben', 'status')).data[0].source, undefined)

  await call('amy', 'marks/000', 'PUT', { color: 'green' })
  assert.equal((await call('amy', 'marks/000', 'PUT', { color: 'pink' })).status, 400)
  await call('amy', 'notes/000', 'PUT', { text: 'first' })
  await call('amy', 'notes/000', 'PUT', { text: 'use a map' })
  await call('amy', 'notes/gone', 'PUT', { text: 'no such problem' })
  await call('amy', 'notes/contest', 'PUT', { text: '[]' })
  await call('amy', 'notes/redo', 'PUT', { text: '{}' })
  assert.equal((await call('amy', 'notes/000', 'PUT', { text: 'x'.repeat(20001) })).status, 400)
  const me = (await call('amy', 'me')).data
  assert.deepEqual([me.solved, me.marks, me.total, me.admin], [{ '000': true }, { '000': 'green' }, 1, false])
  assert.deepEqual(me.notes, { '000': 'use a map', contest: '[]', redo: '{}' })

  const { id } = (await call('amy', 'polygon', 'POST')).data
  const desk = 'polygon/' + id
  assert.equal((await call('ben', desk)).status, 404)
  const { draft } = (await call('amy', desk)).data
  draft.name = 'Echo'
  draft.tests = [{ input: '7', sample: true, explain: '' }]
  draft.solutions = [
    { name: 'main.cpp', source: '#include <cstdio>\nint main(){int n;scanf("%d",&n);printf("%d",n);}', expect: 'main' },
  ]
  assert.equal((await call('amy', desk, 'PUT', { draft, rev: 1 })).status, 200)
  assert.equal((await call('amy', desk, 'PUT', { draft, rev: 1 })).status, 409)
  assert.equal((await call('amy', desk + '/review', 'POST')).status, 409)
  await call('amy', desk + '/build', 'POST')
  const built = await until(async () => {
    const { data } = await call('amy', desk)
    return ['ok', 'failed'].includes(data.build) && data
  })
  assert.equal(built.report.ok, true)
  assert.equal(built.samples[0].answer, '7')
  assert.equal((await call('amy', desk + '/review', 'POST')).data.state, 'pending')
  const yes = { approve: true, rev: built.rev }
  assert.equal((await call('amy', desk + '/decide', 'POST', yes)).status, 403)
  const live = (await call('boss', desk + '/decide', 'POST', yes)).data
  assert.equal(live.state, 'published')
  const shown = (await call('', 'problems')).data.problems.find((p) => p.code === live.code)
  assert.equal(shown.name, 'Echo')
  assert.equal(shown.solutions, undefined)

  assert.equal((await call('amy', 'settings', 'PUT', { auto: true })).status, 403)
  assert.deepEqual((await call('boss', 'settings', 'PUT', { auto: true })).data, { auto: true })
  assert.equal((await call('', 'config')).data.auto, true)
  draft.name = 'Echo 2'
  const saved = (await call('amy', desk, 'PUT', { draft, rev: built.rev })).data
  await call('amy', desk + '/build', 'POST')
  await until(async () => (await call('amy', desk)).data.built === saved.rev)
  assert.equal((await call('amy', desk + '/review', 'POST')).data.state, 'published')
  const find = async (code) => (await call('', 'problems')).data.problems.find((p) => p.code === code)
  assert.equal((await find(live.code)).name, 'Echo 2')

  assert.equal((await call('ben', desk, 'DELETE')).status, 404)
  assert.equal((await call('amy', desk, 'DELETE')).status, 200)
  assert.equal(await find(live.code), undefined)
  assert.equal((await call('amy', desk)).status, 404)
  const base = (await call('boss', 'polygon')).data.find((p) => p.code === '002')
  assert.equal((await call('amy', 'polygon/' + base.id, 'DELETE')).status, 404)
  assert.equal((await call('boss', 'polygon/' + base.id, 'DELETE')).status, 200)
  assert.equal(await find('002'), undefined)
  assert.ok(await find('003'))
})
