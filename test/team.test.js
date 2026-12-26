import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { after, before, test } from 'node:test'
import { WebSocket } from 'ws'
import { attach } from '../team.js'

let server, wss, port
before(async () => {
  server = createServer()
  wss = attach(server)
  await once(server.listen(0, '127.0.0.1'), 'listening')
  port = server.address().port
})
after(() => {
  for (const s of wss.clients) s.terminate()
  server.close()
})

const player = async (first) => {
  const socket = new WebSocket(`ws://127.0.0.1:${port}/team`, { origin: `http://127.0.0.1:${port}` })
  const seen = []
  let wake = () => {}
  socket.on('message', (d) => {
    seen.push(JSON.parse(d))
    wake()
  })
  await once(socket, 'open')
  const send = (m) => socket.send(JSON.stringify(m))
  const get = async (t) => {
    for (;;) {
      const i = seen.findIndex((m) => m.t === t)
      if (i >= 0) return seen.splice(i, 1)[0]
      await new Promise((r) => (wake = r))
    }
  }
  send(first)
  return { socket, send, get, seen }
}
const calm = () => new Promise((r) => setTimeout(r, 120))
const level = (n) => ({ parts: ['start', 'exit'], jobs: [{ task: 'a' + n, tier: n, hall: 0 }] })
const run = { level: 'easy', rooms: [0, 1, 2].map(level) }

test('a team plays three rooms together', async () => {
  const a = await player({ t: 'make', level: 'easy', name: '<b>Ann</b>' })
  const { code } = await a.get('in')
  assert.match(code, /^[A-Z]{4}$/)
  const b = await player({ t: 'join', code: code.toLowerCase(), name: 'Bo' })
  await b.get('in')
  assert.deepEqual((await b.get('team')).players.map((p) => p.name), ['bAnnb', 'Bo'])

  b.send({ t: 'start', run })
  await calm()
  assert.ok(!b.seen.some((m) => m.t === 'run'))
  a.send({ t: 'start', run })
  assert.equal((await b.get('run')).run.rooms.length, 3)

  a.send({ t: 'move', x: 100, y: 200, f: 1, s: 1, n: 2 })
  assert.deepEqual(Object.values((await b.get('pos')).p), [[100, 200, 1, 1, 2, 0]])

  a.send({ t: 'hold', i: 0 })
  assert.deepEqual(await b.get('crate'), { t: 'crate', i: 0, by: 1, from: 1 })
  b.send({ t: 'crate', i: 0, x: 5, y: 5 })
  a.send({ t: 'crate', i: 0, x: 50, y: 60, vx: 5, vy: 0 })
  assert.equal((await b.get('crate')).x, 50)
  a.send({ t: 'pull', x: 7, on: true })
  assert.equal((await b.get('pull')).on, true)

  b.send({ t: 'exit', at: 0 })
  b.send({ t: 'done', task: 'a2' })
  await calm()
  assert.ok(!a.seen.some((m) => ['room', 'done'].includes(m.t)))

  for (const at of [0, 1, 2]) {
    b.send({ t: 'done', task: 'a' + at })
    assert.equal((await a.get('done')).name, 'Bo')
    a.send({ t: 'exit', at })
    b.send({ t: 'exit', at })
    if (at < 2) assert.equal((await b.get('room')).at, at + 1)
  }
  assert.ok((await b.get('end')).ms > 0)
  a.socket.close()
  let list
  do list = await b.get('team')
  while (list.players.length > 1)
  assert.equal(list.host, list.players[0].id)
})

test('a team holds eight players', async () => {
  const a = await player({ t: 'make', level: 'easy', name: 'A' })
  const { code } = await a.get('in')
  for (let i = 0; i < 7; i++) await (await player({ t: 'join', code, name: 'P' + i })).get('in')
  assert.match((await (await player({ t: 'join', code, name: 'Nine' })).get('no')).text, /full/)
  assert.match((await (await player({ t: 'join', code: 'IIII' })).get('no')).text, /no team/)
})

test('other sites cannot connect', async () => {
  const socket = new WebSocket(`ws://127.0.0.1:${port}/team`, { origin: 'https://example.com' })
  const [e] = await once(socket, 'error')
  assert.match(e.message, /401/)
})

test('a race keeps everyone apart and ranks them', async () => {
  const a = await player({ t: 'make', level: 'easy', name: 'A', hot: false })
  const { code } = await a.get('in')
  const b = await player({ t: 'join', code, name: 'B', hot: true })
  await b.get('in')
  assert.deepEqual((await b.get('team')).players.map((p) => p.hot), [false, true])
  a.send({ t: 'mode', mode: 'race' })
  assert.equal((await b.get('team')).mode, 'race')
  a.send({ t: 'start', run })
  await b.get('run')
  for (const at of [0, 1, 2]) {
    b.send({ t: 'done', task: 'a' + at })
    await b.get('done')
    b.send({ t: 'exit', at })
    if (at < 2) assert.equal((await b.get('room')).at, at + 1)
  }
  assert.equal((await b.get('end')).place, 1)
  await calm()
  assert.ok(!a.seen.some((m) => ['done', 'room', 'end'].includes(m.t)))
  assert.deepEqual(a.seen.findLast((m) => m.t === 'race').list.map((x) => [x.name, x.n, x.place]), [
    ['A', 0, 0],
    ['B', 3, 1],
  ])
  b.socket.close()
  const again = await player({ t: 'join', code, name: 'B' })
  assert.equal((await again.get('run')).place, 1)
})

test('friends can be lifted, thrown and can break free', async () => {
  const a = await player({ t: 'make', level: 'easy', name: 'A' })
  const { code } = await a.get('in')
  const b = await player({ t: 'join', code, name: 'B' })
  await b.get('in')
  a.send({ t: 'start', run })
  await b.get('run')
  a.send({ t: 'lift', id: 2 })
  assert.deepEqual(await b.get('lift'), { t: 'lift', id: 2, by: 1 })
  a.send({ t: 'fling', id: 2, x: 10, y: 20, vx: 300, vy: -300 })
  assert.equal((await b.get('fling')).vx, 300)
  a.send({ t: 'lift', id: 2 })
  await b.get('lift')
  b.send({ t: 'fling', id: 2, x: 10, y: 20, vx: 0, vy: -500 })
  assert.equal((await a.get('fling')).vx, 300)
  assert.equal((await a.get('fling')).vy, -500)
  a.send({ t: 'emote', n: 3 })
  assert.equal((await b.get('emote')).n, 3)
})

test('relay passes the turn and hide and seek finds people', async () => {
  const a = await player({ t: 'make', level: 'easy', name: 'A' })
  const { code } = await a.get('in')
  const b = await player({ t: 'join', code, name: 'B' })
  await b.get('in')
  a.send({ t: 'mode', mode: 'relay' })
  a.send({ t: 'start', run })
  assert.equal((await b.get('turn')).id, 1)
  b.send({ t: 'done', task: 'a0' })
  await calm()
  assert.ok(!a.seen.some((m) => m.t === 'done'))
  a.send({ t: 'done', task: 'a0' })
  assert.equal((await b.get('turn')).id, 2)
  a.send({ t: 'lobby' })
  await b.get('lobby')
  a.send({ t: 'mode', mode: 'hide' })
  a.send({ t: 'start', run })
  const h = await b.get('hunt')
  assert.equal(h.seekers.length, 1)
  assert.ok(h.ready > 20000 && h.end > 200000)
  const [seek, hide] = h.seekers[0] === 1 ? [a, b] : [b, a]
  seek.send({ t: 'mask', on: true })
  hide.send({ t: 'mask', on: true })
  assert.equal((await seek.get('mask')).id, hide === a ? 1 : 2)
  seek.send({ t: 'found', id: hide === a ? 1 : 2 })
  await calm()
  assert.ok(!seek.seen.some((m) => m.t === 'end'))
})
