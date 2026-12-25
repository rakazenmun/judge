import { WebSocketServer } from 'ws'
import { randomInt } from 'node:crypto'

const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ'
const most = 8
const teams = new Map()

// Checks
const word = (x, size) => String(x ?? '').replace(/[^\w-]/g, '').slice(0, size)
const whole = (x, top) => Math.max(0, Math.min(top, Math.floor(Number(x) || 0)))
const look = (x) => ({ hat: word(x?.hat, 20), pet: word(x?.pet, 20), aura: word(x?.aura, 20) })
const title = (x) =>
  String(x ?? '')
    .replace(/[^\p{L}\p{N} ._-]/gu, '')
    .trim()
    .slice(0, 16) || 'Player'
const place = (r) => ({
  parts: (Array.isArray(r.parts) ? r.parts : []).slice(0, 14).map((x) => word(x, 12)),
  jobs: (Array.isArray(r.jobs) ? r.jobs : [])
    .slice(0, 12)
    .map((j) => ({ task: word(j.task, 60), tier: whole(j.tier, 2), hall: whole(j.hall, 3) })),
})
const speed = (x) => Math.max(-900, Math.min(900, Number(x) || 0))
const jobs = (team) => team.run.rooms[team.at].jobs.map((j) => j.task)
const clean = (team) => Object.assign(team, { pulled: {}, got: {}, crates: {} })

// Send
const send = (p, m) => p.socket.readyState === 1 && p.socket.send(JSON.stringify(m))
function tell(team, m) {
  for (const p of team.players.values()) send(p, m)
}
const list = (team) =>
  tell(team, {
    t: 'team',
    host: team.host,
    level: team.level,
    players: [...team.players.values()].map(({ id, name, look, color }) => ({ id, name, look, color })),
  })
const scene = (team) => ({
  t: 'run',
  run: team.run,
  at: team.at,
  ms: team.over || Date.now() - team.start,
  done: team.done,
  by: team.by,
  over: !!team.over,
  pulled: team.pulled,
  got: team.got,
  crates: team.crates,
  part: Math.max(0, ...[...team.players.values()].map((p) => p.at?.[4] || 0)),
})

function crate(team, i, c) {
  team.crates[i] = c
  tell(team, { t: 'crate', i: Number(i), ...c })
}

// Join
function enter(socket, team, m) {
  const used = [...team.players.values()].map((p) => p.color)
  const p = {
    id: ++team.count,
    socket,
    name: title(m.name),
    look: look(m.look),
    color: [0, 1, 2, 3, 4, 5, 6, 7].find((c) => !used.includes(c)),
    at: null,
  }
  clearTimeout(team.timer)
  team.players.set(p.id, p)
  team.host ||= p.id
  send(p, { t: 'in', code: team.code, id: p.id })
  list(team)
  if (team.run) send(p, scene(team))
  return p
}
function create(level) {
  let code
  do code = Array.from({ length: 4 }, () => letters[randomInt(letters.length)]).join('')
  while (teams.has(code))
  const team = { code, level: word(level, 10), players: new Map(), count: 0, host: 0, run: null, crates: {} }
  teams.set(code, team)
  return team
}
function leave(team, p) {
  team.players.delete(p.id)
  for (const i in team.crates) if (team.crates[i].by === p.id) crate(team, i, {})
  if (team.host === p.id) team.host = [...team.players.keys()][0] || 0
  if (team.players.size) return list(team)
  team.timer = setTimeout(() => teams.delete(team.code), 120000)
  team.timer.unref()
}

// Play
const acts = {
  level(team, p, m) {
    if (p.id !== team.host) return
    team.level = word(m.level, 10)
    list(team)
  },
  look(team, p, m) {
    p.look = look(m.look)
    list(team)
  },
  start(team, p, m) {
    if (p.id !== team.host || !Array.isArray(m.run?.rooms) || m.run.rooms.length !== 3) return
    team.run = { level: word(m.run.level, 10), rooms: m.run.rooms.map(place) }
    Object.assign(clean(team), { at: 0, start: Date.now(), done: {}, by: {}, over: 0 })
    for (const p of team.players.values()) p.at = null
    tell(team, scene(team))
  },
  move(team, p, m) {
    p.at = [whole(m.x, 20000), whole(m.y, 900), m.f < 0 ? -1 : 1, whole(m.s, 15), whole(m.n, 14)]
    team.moved = true
  },
  pull(team, p, m) {
    if (!team.run) return
    const x = whole(m.x, 400)
    team.pulled[x] = !!m.on
    tell(team, { t: 'pull', x, on: !!m.on })
  },
  gem(team, p, m) {
    if (!team.run) return
    const i = whole(m.i, 200)
    team.got[i] = true
    tell(team, { t: 'gem', i })
  },
  hold(team, p, m) {
    if (!team.run) return
    const i = whole(m.i, 20)
    if (team.crates[i]?.by) return send(p, { t: 'crate', i, by: team.crates[i].by })
    crate(team, i, { by: p.id })
  },
  crate(team, p, m) {
    const i = whole(m.i, 20)
    if (!team.run || (team.crates[i]?.by || p.id) !== p.id) return
    crate(team, i, 'x' in m ? { x: whole(m.x, 20000), y: whole(m.y, 900), vx: speed(m.vx), vy: speed(m.vy) } : {})
  },
  done(team, p, m) {
    if (!team.run || team.over || !jobs(team).includes(m.task) || m.task in team.done) return
    team.done[m.task] = Date.now() - team.start
    team.by[m.task] = p.name
    tell(team, { t: 'done', task: m.task, ms: team.done[m.task], id: p.id, name: p.name })
  },
  exit(team, p, m) {
    if (!team.run || team.over || m.at !== team.at || jobs(team).some((x) => !(x in team.done))) return
    if (team.at < 2) {
      clean(team)
      for (const x of team.players.values()) x.at = null
      return tell(team, { t: 'room', at: ++team.at, name: p.name })
    }
    team.over = Date.now() - team.start
    tell(team, { t: 'end', ms: team.over })
  },
  lobby(team, p) {
    if (p.id !== team.host) return
    team.run = null
    tell(team, { t: 'lobby' })
  },
}
setInterval(() => {
  for (const team of teams.values()) {
    if (!team.moved) continue
    team.moved = false
    tell(team, {
      t: 'pos',
      p: Object.fromEntries([...team.players.values()].filter((p) => p.at).map((p) => [p.id, p.at])),
    })
  }
}, 66).unref()

export function attach(server) {
  const wss = new WebSocketServer({
    server,
    path: '/team',
    maxPayload: 65536,
    verifyClient: ({ origin, req }) =>
      wss.clients.size < 800 && URL.canParse(origin || '') && new URL(origin).host === req.headers.host,
  })
  wss.on('connection', (socket) => {
    let team, p
    let left = 60
    const refill = setInterval(() => (left = 60), 1000)
    socket.alive = true
    socket.on('pong', () => (socket.alive = true))
    socket.on('error', () => {})
    socket.on('close', () => {
      clearInterval(refill)
      if (p) leave(team, p)
    })
    socket.on('message', (data) => {
      if (--left < 0) return
      let m
      try {
        m = JSON.parse(data)
      } catch {
        return socket.close()
      }
      if (p) return Object.hasOwn(acts, m?.t) && acts[m.t](team, p, m)
      const no = (text) => socket.send(JSON.stringify({ t: 'no', text }))
      if (m?.t === 'make') {
        if (teams.size >= 300) return no('There are too many teams right now. Try again later.')
        team = create(m.level)
      } else if (m?.t === 'join') {
        team = teams.get(String(m.code).toUpperCase())
        if (!team) return no('There is no team with this code.')
        if (team.players.size >= most) return no('This team is full.')
      } else return
      p = enter(socket, team, m)
    })
  })
  const beat = setInterval(() => {
    for (const socket of wss.clients) {
      if (!socket.alive) {
        socket.terminate()
        continue
      }
      socket.alive = false
      socket.ping()
    }
  }, 25000)
  beat.unref()
  return wss
}
