import { WebSocketServer } from 'ws'
import { randomInt } from 'node:crypto'

const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ'
const most = 8
const teams = new Map()

// Checks
const word = (x, size) => String(x ?? '').replace(/[^\w-]/g, '').slice(0, size)
const whole = (x, top) => Math.max(0, Math.min(top, Math.floor(Number(x) || 0)))
const look = (x) => Object.fromEntries(['hat', 'pet', 'aura', 'suit', 'trail', 'door'].map((k) => [k, word(x?.[k], 20)]))
const title = (x) =>
  String(x ?? '')
    .replace(/[^\p{L}\p{N} ._-]/gu, '')
    .trim()
    .slice(0, 16) || 'Player'
const place = (r) => ({
  look: whole(r.look, 5),
  parts: (Array.isArray(r.parts) ? r.parts : []).slice(0, 15).map((x) => word(x, 12)),
  jobs: (Array.isArray(r.jobs) ? r.jobs : [])
    .slice(0, 16)
    .map((j) => ({ task: word(j.task, 60), tier: whole(j.tier, 2), hall: whole(j.hall, 3), part: whole(j.part, 14), pair: whole(j.pair, 9), extra: !!j.extra })),
})
const speed = (x) => Math.max(-900, Math.min(900, Number(x) || 0))
const missing = (room, done) =>
  room.jobs.some((j) => !j.extra && !(j.task in done) && !(j.pair && room.jobs.some((k) => k.pair === j.pair && k.task in done)))
const jobs = (team) => team.run.rooms[team.at].jobs.map((j) => j.task)
const clean = (team) => Object.assign(team, { pulled: {}, got: {}, crates: {} })

// Send
const everyone = (team) => [...team.players.values(), ...team.watchers]
const send = (p, m) => p.socket.readyState === 1 && p.socket.send(JSON.stringify(m))
function tell(team, m) {
  for (const p of everyone(team)) send(p, m)
}
const list = (team) =>
  tell(team, {
    t: 'team',
    host: team.host,
    level: team.level,
    mode: team.mode,
    watching: team.watchers.size,
    players: [...team.players.values()].map(({ id, name, look, color, hot }) => ({ id, name, look, color, hot })),
  })
const scene = (team, p) => ({
  t: 'run',
  mode: team.mode,
  run: team.run,
  at: team.mode === 'race' ? p.race.at : team.at,
  ms: team.over || p.race.over || Date.now() - team.start,
  done: team.mode === 'race' ? p.race.done : team.done,
  by: team.by,
  over: !!(team.over || p.race.over),
  place: p.race.place,
  pulled: team.pulled,
  got: team.got,
  crates: team.crates,
  turn: team.turn,
  part: team.mode === 'race' || team.mode === 'hide' ? 0 : Math.max(0, ...[...team.players.values()].map((x) => x.at?.[4] || 0)),
})
const rotate = (team) => {
  const ids = [...team.players.keys()]
  team.turn = ids[(ids.indexOf(team.turn) + 1) % ids.length]
  tell(team, { t: 'turn', id: team.turn })
}
const hunt = (team) => tell(team, { t: 'hunt', seekers: team.seekers, ready: team.ready - Date.now(), end: team.stop - Date.now() })
function finish(team) {
  clearTimeout(team.clock)
  if (!team.run || team.over) return
  team.over = Date.now() - team.start
  tell(team, { t: 'end', ms: team.over })
}
const fresh = () => ({ at: 0, done: {}, over: 0, place: 0 })
const standing = (team) =>
  tell(team, {
    t: 'race',
    list: [...team.players.values()].map(({ id, name, race }) => ({ id, name, at: race.at, n: Object.keys(race.done).length, over: race.over, place: race.place })),
  })

function crate(team, i, c, from) {
  team.crates[i] = c
  tell(team, { t: 'crate', i: Number(i), ...c, from })
}

function release(team, p) {
  for (const x of team.players.values()) if (x.by === p.id || x === p) x.by = 0
}

// Join
function enter(socket, team, m) {
  if (m.watch) {
    const p = { id: 0, socket, race: fresh() }
    team.watchers.add(p)
    send(p, { t: 'in', code: team.code, id: 0 })
    list(team)
    if (team.run) send(p, scene(team, p))
    if (team.run && team.mode === 'race') standing(team)
    if (team.run && team.mode === 'hide') hunt(team)
    return p
  }
  const used = [...team.players.values()].map((p) => p.color)
  const p = {
    id: ++team.count,
    socket,
    name: title(m.name),
    look: look(m.look),
    color: [0, 1, 2, 3, 4, 5, 6, 7].find((c) => !used.includes(c)),
    at: null,
    by: 0,
    race: team.past[title(m.name)] || fresh(),
  }
  delete team.past[p.name]
  p.hot = 'hot' in m ? !!m.hot : p.color % 2 === 0
  clearTimeout(team.timer)
  team.players.set(p.id, p)
  team.host ||= p.id
  send(p, { t: 'in', code: team.code, id: p.id })
  list(team)
  if (team.run) send(p, scene(team, p))
  if (team.run && team.mode === 'race') standing(team)
  if (team.run && team.mode === 'hide') {
    team.seekers.push(p.id)
    hunt(team)
  }
  return p
}
function create(level) {
  let code
  do code = Array.from({ length: 4 }, () => letters[randomInt(letters.length)]).join('')
  while (teams.has(code))
  const team = { code, level: word(level, 10), players: new Map(), count: 0, host: 0, mode: 'coop', watchers: new Set(), placed: 0, past: {}, run: null, crates: {} }
  teams.set(code, team)
  return team
}
function leave(team, p) {
  if (!p.id) return void (team.watchers.delete(p), list(team))
  team.players.delete(p.id)
  team.past[p.name] = p.race
  release(team, p)
  for (const i in team.crates) if (team.crates[i].by === p.id) crate(team, i, {})
  if (team.host === p.id) team.host = [...team.players.keys()][0] || 0
  if (team.players.size) {
    list(team)
    if (team.run && team.mode === 'relay' && team.turn === p.id) rotate(team)
    if (team.run && team.mode === 'hide') {
      team.seekers = team.seekers.filter((id) => id !== p.id)
      if (!team.seekers.length || team.seekers.length === team.players.size) finish(team)
      else hunt(team)
    }
    return team.run && team.mode === 'race' && standing(team)
  }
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
  mode(team, p, m) {
    if (p.id !== team.host || team.run) return
    team.mode = ['race', 'relay', 'hide'].includes(m.mode) ? m.mode : 'coop'
    list(team)
  },
  hot(team, p, m) {
    p.hot = !!m.hot
    list(team)
  },
  emote(team, p, m) {
    tell(team, { t: 'emote', id: p.id, n: whole(m.n, 5) })
  },
  lift(team, p, m) {
    const x = team.players.get(m.id)
    if (!team.run || team.mode === 'race' || !x || x === p || x.by || p.by || [...team.players.values()].some((y) => y.by === p.id || y.by === x.id)) return
    x.by = p.id
    tell(team, { t: 'lift', id: x.id, by: p.id })
  },
  fling(team, p, m) {
    const x = team.players.get(m.id)
    if (!x?.by || (x.by !== p.id && x !== p)) return
    x.by = 0
    tell(team, { t: 'fling', id: x.id, x: whole(m.x, 20000), y: whole(m.y, 900), vx: speed(m.vx), vy: speed(m.vy) })
  },
  look(team, p, m) {
    p.look = look(m.look)
    list(team)
  },
  start(team, p, m) {
    if (p.id !== team.host || !Array.isArray(m.run?.rooms) || m.run.rooms.length !== 3) return
    team.run = { level: word(m.run.level, 10), rooms: m.run.rooms.map(place) }
    Object.assign(clean(team), { at: 0, start: Date.now(), done: {}, by: {}, over: 0, placed: 0, past: {} })
    for (const p of team.players.values()) Object.assign(p, { at: null, by: 0, race: fresh() })
    for (const p of everyone(team)) send(p, scene(team, p))
    if (team.mode === 'race') standing(team)
    if (team.mode === 'relay') {
      team.turn = p.id
      tell(team, { t: 'turn', id: p.id })
    }
    if (team.mode === 'hide') {
      const ids = [...team.players.keys()]
      Object.assign(team, { seekers: [ids[randomInt(ids.length)]], ready: Date.now() + 25000, stop: Date.now() + 205000 })
      clearTimeout(team.clock)
      team.clock = setTimeout(finish, 205000, team)
      team.clock.unref()
      hunt(team)
    }
  },
  mask(team, p, m) {
    if (team.mode !== 'hide' || !team.run || team.seekers.includes(p.id)) return
    tell(team, { t: 'mask', id: p.id, on: !!m.on })
  },
  found(team, p, m) {
    const x = team.players.get(m.id)
    if (team.mode !== 'hide' || !team.run || team.over || !x?.at || !p.at || Date.now() < team.ready) return
    if (!team.seekers.includes(p.id) || team.seekers.includes(x.id) || Math.hypot(x.at[0] - p.at[0], x.at[1] - p.at[1]) > 130) return
    team.seekers.push(x.id)
    tell(team, { t: 'mask', id: x.id, on: false })
    hunt(team)
    if ([...team.players.keys()].every((id) => team.seekers.includes(id))) finish(team)
  },
  move(team, p, m) {
    p.at = [whole(m.x, 20000), whole(m.y, 900), m.f < 0 ? -1 : 1, whole(m.s, 1023), whole(m.n, 14), team.mode === 'race' ? p.race.at : team.at || 0]
    team.moved = true
  },
  pull(team, p, m) {
    if (!team.run || team.mode === 'race') return
    const x = whole(m.x, 2000)
    team.pulled[x] = !!m.on
    tell(team, { t: 'pull', x, on: !!m.on, from: p.id })
  },
  gem(team, p, m) {
    if (!team.run || team.mode === 'race') return
    const i = whole(m.i, 200)
    team.got[i] = true
    tell(team, { t: 'gem', i })
  },
  hold(team, p, m) {
    if (!team.run || team.mode === 'race') return
    const i = whole(m.i, 20)
    if (team.crates[i]?.by) return send(p, { t: 'crate', i, by: team.crates[i].by })
    crate(team, i, { by: p.id }, p.id)
  },
  crate(team, p, m) {
    const i = whole(m.i, 20)
    if (!team.run || team.mode === 'race' || (team.crates[i]?.by || p.id) !== p.id) return
    crate(team, i, 'x' in m ? { x: whole(m.x, 20000), y: whole(m.y, 900), vx: speed(m.vx), vy: speed(m.vy) } : {}, p.id)
  },
  done(team, p, m) {
    if (team.run && team.mode === 'race') {
      const { race } = p
      if (race.over || m.task in race.done || !team.run.rooms[race.at].jobs.some((j) => j.task === m.task)) return
      race.done[m.task] = Date.now() - team.start
      send(p, { t: 'done', task: m.task, ms: race.done[m.task], id: p.id, name: p.name })
      return standing(team)
    }
    if (!team.run || team.over || !jobs(team).includes(m.task) || m.task in team.done) return
    if (team.mode === 'relay' && p.id !== team.turn) return
    team.done[m.task] = Date.now() - team.start
    team.by[m.task] = p.name
    tell(team, { t: 'done', task: m.task, ms: team.done[m.task], id: p.id, name: p.name })
    if (team.mode === 'relay') rotate(team)
  },
  exit(team, p, m) {
    if (team.run && team.mode === 'race') {
      const { race } = p
      if (race.over || m.at !== race.at || missing(team.run.rooms[race.at], race.done)) return
      p.at = null
      if (race.at < 2) send(p, { t: 'room', at: ++race.at })
      else {
        race.over = Date.now() - team.start
        race.place = ++team.placed
        send(p, { t: 'end', ms: race.over, place: race.place })
      }
      return standing(team)
    }
    if (!team.run || team.over || m.at !== team.at || missing(team.run.rooms[team.at], team.done)) return
    if (team.at < 2) {
      clean(team)
      for (const x of team.players.values()) Object.assign(x, { at: null, by: 0 })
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
      if (p && !p.id) return
      if (p) return Object.hasOwn(acts, m?.t) && acts[m.t](team, p, m)
      const no = (text) => socket.send(JSON.stringify({ t: 'no', text }))
      if (m?.t === 'make') {
        if (teams.size >= 300) return no('There are too many teams right now. Try again later.')
        team = create(m.level)
      } else if (m?.t === 'join') {
        team = teams.get(String(m.code).toUpperCase())
        if (!team) return no('There is no team with this code.')
        if (m.watch ? team.watchers.size >= 20 : team.players.size >= most) return no('This team is full.')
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
