import { parts, special } from './sections.js'

export { parts, special }
export const T = 48
export const H = 12
export const tallest = 52

const plain = (wide) => ({ map: Array(9).fill('.'.repeat(wide)).concat('#'.repeat(wide)) })
const extra = {
  start: () => plain(9),
  exit: () => plain(12),
  home: () => ({ map: ['', '', '', '', '....=====..........=====', '', '...........====', '', '', '#'.repeat(24)] }),
  hall: (count) => plain(4 + count * 4),
  lock: () => ({ map: [...Array(7).fill('.##.'), '.DD.', '.DD.', '####'] }),
}
export const names = Object.keys(parts)
export const needed = (jobs, done) => jobs.filter((j) => !j.extra && done[j.task] === undefined && !(j.pair && jobs.some((k) => k.pair === j.pair && done[k.task] !== undefined)))

// Build
const letters = { '1': 0, '2': 1, '3': 2, u: 0, v: 1, w: 2, U: 0, V: 1, W: 2, X: 0, Y: 1, Z: 2 }
export function build(room) {
  const w = {
    grid: Array.from({ length: H }, () => []),
    parts: [],
    pads: [],
    levers: [],
    crates: [],
    gems: [],
    beams: [],
    fans: [],
    springs: [],
    lifts: [],
    saws: [],
    portals: [],
    flips: [],
    shows: [],
    lows: [],
    hooks: [],
    ropes: [],
    zips: [],
    cannons: [],
    orbs: [],
    bubbles: [],
    lasers: [],
    mirrors: [],
    eyes: [],
    curtains: [],
    rays: [],
    tips: [],
    jobs: room.jobs,
    rule: room.rule,
    on: [],
    pulled: {},
    got: {},
    open: [],
    slide: [],
    gates: new Set(),
    time: 0,
    flags: [],
    exit: null,
  }
  let halls = 0
  let locks = 0
  let left = 0
  room.parts.forEach((name, n) => {
    const mine = room.jobs.filter((j) => name === 'hall' && j.hall === halls && !j.part)
    const part = parts[name] || special[name] || (name === 'own' ? room.own : extra[name](mine.length))
    const own = room.jobs.filter((j) => special[name] && j.part === n)
    const wide = part.map.at(-1).length
    const id = name === 'lock' ? locks++ : name === 'hall' ? halls++ : 0
    w.parts.push({ name, x: left, w: wide, id })
    mine.forEach((j, i) => Object.assign(j, { x: left + 3 + i * 4, y: 9 }))
    own.forEach((j, i) => Object.assign(j, { x: left + part.desks[i], y: 9, sign: part.signs?.[i] }))
    if (name === 'own') part.desks.forEach((d, i) => room.jobs[i] && Object.assign(room.jobs[i], { x: d.x, y: d.y, sign: 'Terminal ' + 'ABC'[i] }))
    if (special[name] && !part.signs) w.shows.push({ job: own[0], left, name })
    for (let y = 0; y < H; y++)
      for (let x = 0; x < wide; x++) {
        let c = y === 0 ? '#' : part.map[y - 1]?.[x] || (y > 9 ? '#' : '.')
        const at = { x: left + x, y }
        const wire = n * 3 + letters[c]
        if ('123'.includes(c)) w.pads.push({ ...at, wire, down: 0 })
        if ('uvw'.includes(c)) w.levers.push({ ...at, wire })
        if (c === 'C') w.crates.push({ x: (at.x + 0.5) * T, y: (y + 1) * T, vx: 0, vy: 0, half: 20, high: 42, home: [(at.x + 0.5) * T, (y + 1) * T], part: n })
        if (c === 'o' || c === 'O') w.gems.push({ ...at, big: c === 'O' })
        if (c === 'O') c = '.'
        if (c === 's') w.springs.push({ ...at, hit: -9 })
        if ('!^'.includes(c)) w.beams.push({ ...at, late: c === '^' ? 1.3 : 0 })
        if (c === 'f') w.fans.push(at)
        if ('123uvwCos.'.includes(c)) c = '.'
        if ('UVWXYZ'.includes(c)) w.gates.add(wire)
        w.grid[y][left + x] = 'UVWXYZ'.includes(c) ? { c: c < 'X' ? 'U' : 'X', wire } : c === 'D' ? { c, wire: id } : '456'.includes(c) ? { c: 'J', job: room.jobs[c - 4] } : 'AB'.includes(c) ? { c: 'J', job: own['AB'.indexOf(c)] } : c === 'J' ? { c, job: own[0] } : 'PKQ'.includes(c) ? { c, x, y, show: w.shows.at(-1) } : c
      }
    for (const l of part.lifts || []) w.lifts.push({ ...l, x: l.x + left, ride: l.ride || l.mode === 'ride', t: l.t || Math.max(1.5, Math.hypot(l.dx, l.dy) / (l.mode === 'go' ? 1.6 : 3)), wire: l.on ? n * 3 + l.on - 1 : +l.mode ? n * 3 + +l.mode - 1 : undefined, at: 0, px: 0, py: 0 })
    for (const s of part.saws || []) w.saws.push({ ...s, t: s.t || Math.max(1.6, Math.hypot(s.dx, s.dy) / 1.7), x: s.x + left })
    for (const [x, y, face, x2, y2, face2] of part.portals || []) {
      const i = w.portals.length
      for (const [a, b, f, to] of [
        [x, y, face, i + 1],
        [x2, y2, face2, i],
      ])
        w.portals.push({ face: f, to, wall: (left + a + (f < 0 ? 1 : 0)) * T, low: (b + 1) * T, pair: (i / 2) % 3 })
    }
    for (const [a, b] of part.flips || []) w.flips.push([(left + a) * T, (left + b) * T])
    for (const [a, b] of part.lows || []) w.lows.push([(left + a) * T, (left + b) * T])
    for (const [x, y] of part.hooks || []) w.hooks.push({ x: (left + x) * T, y: y * T })
    for (const [x, y, long] of part.ropes || []) w.ropes.push({ x: (left + x + 0.5) * T, y: y * T, long: long * T })
    for (const [a, b, c, d] of part.zips || []) w.zips.push({ a: [(left + a) * T, b * T], b: [(left + c) * T, d * T] })
    for (const [x, y, vx, vy] of part.cannons || []) w.cannons.push({ x: (left + x) * T, y: y * T, vx, vy, hit: -9 })
    for (const [x, y] of part.orbs || []) w.orbs.push({ x: (left + x) * T, y: y * T, hit: -9 })
    for (const [x, low, high] of part.bubbles || []) w.bubbles.push({ x: (left + x) * T, low: low * T, high: high * T })
    for (const [x, y, dx, dy] of part.lasers || []) w.lasers.push({ x: left + x, y, dx, dy })
    for (const [x, y] of part.mirrors || []) w.mirrors.push({ x: left + x, y, key: 1000 + w.mirrors.length })
    for (const [x, y, wire] of part.eyes || []) w.eyes.push({ x: left + x, y, wire: n * 3 + wire - 1 })
    for (const [x, small] of part.curtains || []) w.curtains.push({ x: (left + x) * T, small: !!small })
    if (part.tip) w.tips.push({ x: (left + 1.5) * T, text: part.tip })
    left += wide
  })
  w.wide = left
  const last = w.parts.at(-1)
  if (last.name === 'exit') w.exit = [(last.x + 7) * T, 10 * T]
  if (room.own) {
    w.own = true
    w.spot = [(room.own.spot[0] + 0.5) * T, (room.own.spot[1] + 1) * T]
    w.exit = [(room.own.exit[0] + 0.5) * T, (room.own.exit[1] + 1) * T]
    w.flags = room.own.flags.map(([x, y]) => [(x + 0.5) * T, (y + 1) * T])
    w.parts = Array.from({ length: Math.ceil(left / 24) }, (_, i) => ({ name: 'own', x: i * 24, w: Math.min(24, left - i * 24), id: 0 }))
  }
  w.locks = w.parts.filter((p) => p.name === 'lock').map((p) => p.id)
  aimAll(w)
  for (const l of w.lifts) spot(w, l)
  return w
}

function aimAll(w) {
  for (const b of w.beams) for (b.end = b.y + 1; b.end < H && !hard(w, b.x, b.end) && !liquid(w, b.x, b.end); ) b.end++
  for (const f of w.fans) for (f.top = f.y; f.top > f.y - 9 && !hard(w, f.x, f.top - 1); ) f.top--
}

// Bombs
export function throwBomb(p) {
  return { x: p.x + p.face * 10, y: p.y - 26, vx: p.vx * 0.5 + p.face * 470, vy: p.up ? 230 : -230, life: 1.4 }
}
export function flyBomb(w, b, dt) {
  b.life -= dt
  b.vy += 1300 * (upside(w, b.x) ? -1 : 1) * dt
  b.x += b.vx * dt
  b.y += b.vy * dt
  return b.life <= 0 || hard(w, cell(b.x), cell(b.y)) || w.saws.some((s) => Math.hypot(sawAt(w, s)[0] - b.x, sawAt(w, s)[1] - b.y) < 34)
}
export function explode(w, x, y, r) {
  const gone = []
  const near = (a, b) => Math.hypot((a + 0.5) * T - x, (b + 0.5) * T - y) < r
  for (let b = Math.max(1, cell(y - r)); b <= Math.min(9, cell(y + r)); b++)
    for (let a = Math.max(1, cell(x - r)); a <= Math.min(w.wide - 2, cell(x + r)); a++) {
      const c = w.grid[b][a]
      if (!near(a, b) || !(c?.c === 'U' || (typeof c === 'string' && '#i<>!^{}'.includes(c)))) continue
      w.grid[b][a] = '.'
      gone.push([a, b])
    }
  w.beams = w.beams.filter((b) => w.grid[b.y][b.x] !== '.')
  w.saws = w.saws.filter((s) => Math.hypot(sawAt(w, s)[0] - x, sawAt(w, s)[1] - y) > r + 14)
  aimAll(w)
  return gone
}

// Tiles
export const liquid = (w, x, y) => {
  const c = w.grid[y]?.[x]
  if (c?.c === 'Q') return c.show.drained >= 1 ? '' : '%'
  return typeof c === 'string' && '~-%'.includes(c) ? c : ''
}
export function hard(w, x, y) {
  if (y < 0 || x < 0 || x >= w.wide) return true
  const c = w.grid[y]?.[x]
  if (!c) return false
  if (c.c === 'U') return !w.on[c.wire]
  if (c.c === 'X') return !!w.on[c.wire]
  if (c.c === 'D') return !w.open[c.wire]
  if (c.c === 'J') return !c.job || w.done[c.job.task] === undefined
  if (c.c === 'P') return y >= 10 - (c.show.tall?.[(c.x - 8) >> 1] || 0)
  if (c.c === 'K') return c.x - 6 < (c.show.built || 0)
  if (c.c === 'Q') return false
  return '#i<>!^f{}'.includes(c)
}
const cell = (v) => Math.floor(v / T)
export const wave = (w, s) => (1 - Math.cos((w.time / s.t) * Math.PI * 2)) / 2
export const lit = (w, b) => (w.time + b.late) % 2.6
export const sawAt = (w, s) => [(s.x + s.dx * wave(w, s)) * T, (s.y + s.dy * wave(w, s)) * T]
function spot(w, l) {
  const k = l.ride ? l.at : l.wire === undefined ? wave(w, l) : l.at * l.at * (3 - 2 * l.at)
  l.px = (l.x + l.dx * k) * T
  l.py = (l.y + l.dy * k) * T
}

// Collide
const tiny = 0.001
const boxes = (w, b) => w.crates.filter((c) => c !== b && c !== b.box && !c.held)
const across = (b, c) => b.x + b.half > c.x - c.half + tiny && b.x - b.half < c.x + c.half - tiny
const level = (b, c) => b.y > c.y - c.high + tiny && b.y - b.high < c.y - tiny
export const touch = (b, c) => across(b, c) && level(b, c)
function shiftX(w, b, dx) {
  if (!dx) return
  const way = Math.sign(dx)
  const from = b.x + way * b.half
  let to = from + dx
  let hit
  const [high, low] = [cell(b.y - b.high + tiny), cell(b.y - tiny)]
  for (let x = cell(from - way * tiny) + way; way > 0 ? x * T < to : (x + 1) * T > to; x += way) {
    for (let y = high; y <= low; y++) if (hard(w, x, y)) hit = 'wall'
    if (!hit) continue
    to = (way > 0 ? x : x + 1) * T
    break
  }
  for (const c of boxes(w, b)) {
    const edge = c.x - way * c.half
    if (!level(b, c) || (from - edge) * way > tiny || (to - edge) * way <= 0) continue
    to = edge
    hit = c
  }
  b.x = to - way * b.half
  return hit
}
function shiftY(w, b, dy, thin) {
  if (!dy) return
  const way = Math.sign(dy)
  const from = way > 0 ? b.y : b.y - b.high
  let to = from + dy
  let hit
  const [left, right] = [cell(b.x - b.half + tiny), cell(b.x + b.half - tiny)]
  for (let y = cell(from - way * tiny) + way; way > 0 ? y * T < to : (y + 1) * T > to; y += way) {
    for (const x of [left, right, cell(b.x)]) {
      const c = w.grid[y]?.[x]
      if (hard(w, x, y)) hit = c?.c || c || '#'
      else if (way > 0 && !thin && (c === '=' || (c === 'h' && w.grid[y - 1][x] !== 'h'))) hit ||= '='
    }
    if (!hit) continue
    to = (way > 0 ? y : y + 1) * T
    break
  }
  for (const c of boxes(w, b)) {
    const edge = way > 0 ? c.y - c.high : c.y
    if (!across(b, c) || (from - edge) * way > tiny || (to - edge) * way <= 0) continue
    to = edge
    hit = c
  }
  if (way > 0 && !thin)
    for (const l of w.lifts) {
      if (b.x + b.half <= l.px || b.x - b.half >= l.px + l.w * T || from > l.py - (l.my || 0) + 1 || to < l.py) continue
      to = l.py
      hit = l
    }
  b.y = way > 0 ? to : to + b.high
  return hit
}
const heavy = (w, x) => (w.rule === 'moon' ? 0.6 : 1) * (w.lows.some(([a, b]) => x > a && x < b) ? 0.36 : 1)
const upside = (w, x) => w.flips.some(([a, b]) => x > a && x < b)
function warp(w, b, dx) {
  if (!dx || b.warp > w.time) return
  const way = Math.sign(dx)
  const at = w.portals.find((o) => o.face === -way && Math.abs(b.x + way * b.half - o.wall) < 3 && b.y <= o.low + 2 && b.y - b.high >= o.low - 98)
  if (!at) return
  const out = w.portals[at.to]
  const spot = { ...b, x: out.wall + out.face * (b.half + 1), y: out.low - (at.low - b.y) }
  if (!free(w, spot)) return
  Object.assign(b, { x: spot.x, y: spot.y, vx: out.face * Math.max(Math.abs(b.vx), 330), face: out.face, on: null, ground: false, warp: w.time + 0.25, lock: 0.25 })
  return out
}
export function free(w, b) {
  for (let y = cell(b.y - b.high + tiny); y <= cell(b.y - tiny); y++)
    for (let x = cell(b.x - b.half + tiny); x <= cell(b.x + b.half - tiny); x++) if (hard(w, x, y)) return false
  return !boxes(w, b).some((c) => touch(b, c))
}
function ride(w, b, thin) {
  const l = b.on
  if (!l?.w || thin) return
  if (l.mx) shiftX(w, b, l.mx)
  if (l.my) shiftY(w, b, l.my)
}

// Light
export const facing = (w, m) => (w.pulled[m.key] ? 1 : 0)
function shine(w) {
  w.rays = w.lasers.map((l) => {
    let { x, y, dx, dy } = l
    const dots = [[x, y]]
    for (let i = 0; i < 60; i++) {
      x += dx
      y += dy
      const eye = w.eyes.find((e) => e.x === x && e.y === y)
      if (eye) {
        w.on[eye.wire] = true
        eye.lit = w.time
        break
      }
      if (hard(w, x, y) || w.crates.some((c) => cell(c.x) === x && cell(c.y - 20) === y)) break
      const m = w.mirrors.find((m) => m.x === x && m.y === y)
      if (!m) continue
      dots.push([x, y])
      ;[dx, dy] = facing(w, m) ? [-dy, -dx] : [dy, dx]
    }
    dots.push([x, y])
    return dots
  })
}

// Step
export function step(w, dt, bodies) {
  w.time += dt * (w.pace || 1)
  for (const l of w.lifts) {
    const [x, y] = [l.px, l.py]
    if (l.wire !== undefined) l.at = Math.max(0, Math.min(1, l.at + (w.on[l.wire] ? dt : -dt) / l.t))
    if (l.ride) {
      const on = bodies.filter((b) => Math.abs(b.y - l.py) < 6 && b.x > l.px - 10 && b.x < l.px + l.w * T + 10)
      l.idle = on.length ? 0 : (l.idle || 0) + dt
      if (on.length && !on.some((b) => b.brake)) l.at = Math.min(1, l.at + dt / l.t)
      if (l.idle > 0.8) l.at = Math.max(0, l.at - dt / l.t)
    }
    spot(w, l)
    l.mx = l.px - x
    l.my = l.py - y
  }
  for (const c of w.crates) if (!c.held) fall(w, c, dt)
  for (const p of w.pads) {
    const on = (b) => Math.abs(b.x - (p.x + 0.5) * T) < 32 && Math.abs(b.y - (p.y + 1) * T) < 12
    const now = bodies.some(on) || w.crates.some((c) => !c.held && on(c))
    p.down = now ? 0.15 : p.down - dt
  }
  w.on = []
  for (const p of w.pads) w.on[p.wire] ||= p.down > 0
  for (const l of w.levers) w.on[l.wire] ||= !!w.pulled[l.x]
  if (w.lasers.length) shine(w)
  w.open = w.locks.map((id) => w.jobs.every((j) => j.part || j.hall !== id || w.done[j.task] !== undefined))
}
export function reset(c) {
  Object.assign(c, { x: c.home[0], y: c.home[1], vx: 0, vy: 0, held: 0, on: null })
}
function fall(w, c, dt) {
  const dir = upside(w, c.x) ? -1 : 1
  const wet = liquid(w, cell(c.x), cell(dir > 0 ? c.y - 12 : c.y - c.high + 12))
  ride(w, c)
  c.vy += 1900 * heavy(w, c.x) * dir * dt
  if (c.vy * dir > (wet ? 130 : 900)) c.vy = (wet ? 130 : 900) * dir
  const dx = c.vx * dt
  if (shiftX(w, c, dx) && !warp(w, c, dx)) c.vx *= -0.25
  const hit = shiftY(w, c, c.vy * dt)
  c.on = c.vy * dir > 0 ? hit : null
  if (hit) c.vy = 0
  if (c.on || wet) c.vx *= 1 - dt * 14
  if (Math.abs(c.vx) < 6) c.vx = 0
  if (c.on === '<' || c.on === '>') shiftX(w, c, (c.on === '<' ? -140 : 140) * dt)
  if (c.y > H * T + 60) reset(c)
}

// Holds
const loose = { tie: null, zip: null, bub: null, gun: null, climb: false, low: false, small: false, fast: false, skid: 0, free: 0 }
const hand = (p) => p.y - p.high + 6
export function fit(w, p, half, high) {
  if (p.half === half && p.high === high) return true
  const next = { ...p, half, high, y: p.up ? p.y - p.high + high : p.y }
  if (!free(w, next)) {
    const side = [-6, 6].find((d) => free(w, { ...next, x: p.x + d }))
    if (side === undefined) return
    next.x += side
  }
  Object.assign(p, { half, high, x: next.x, y: next.y })
  return true
}
export function hook(w, p) {
  if (p.box || p.up) return
  const h = w.hooks.filter((h) => Math.hypot(h.x - p.x, h.y - hand(p)) < 280 && h.y < hand(p)).sort((a, b) => Math.abs(a.x - p.x - p.face * 90) - Math.abs(b.x - p.x - p.face * 90))[0]
  if (!h) return
  p.tie = { x: h.x, y: h.y, long: Math.hypot(h.x - p.x, h.y - hand(p)), hook: true }
  p.ground = p.dash = false
  p.on = null
  return true
}
function letGo(w, p, vy) {
  Object.assign(p, { tie: null, zip: null, bub: null, climb: false, free: w.time + 0.3, dashes: 1, rise: false, air: 9, want: 9, cling: 9 })
  if (vy !== undefined) p.vy = vy
}
function reach(w, p) {
  if (p.box || p.up || p.ground || w.time < p.free) return
  const y = hand(p)
  for (const o of w.ropes)
    if (Math.abs(o.x - p.x) < 16 && y > o.y + 20 && y < o.y + o.long) return (p.tie = { x: o.x, y: o.y, long: y - o.y, most: o.long })
  for (const z of w.zips) {
    const k = (p.x - z.a[0]) / (z.b[0] - z.a[0])
    if (k > 0 && k < 1 && p.vy > -200 && Math.abs(z.a[1] + (z.b[1] - z.a[1]) * k - y) < 16) return (p.zip = { z, k, pace: Math.max(220, p.vx) })
  }
  for (const b of w.bubbles)
    for (const i of [0, 1]) if (Math.abs(b.x - p.x) < 32 && Math.abs(bubbleAt(w, b, i) - p.y + 24) < 34) return (p.bub = { b, i })
}
export function bubbleAt(w, b, i) {
  const span = b.low - b.high
  return b.low - ((w.time * 105 + (i * span) / 2) % span)
}
function hold(w, p, keys, dt, tap, say) {
  const dx = !!keys.right - !!keys.left
  if (dx) p.face = dx
  if (p.gun) {
    const { c } = p.gun
    p.gun.t -= dt
    p.x = c.x
    p.y = c.y
    if (p.gun.t > 0) return true
    Object.assign(p, { gun: null, vx: c.vx, vy: c.vy, face: Math.sign(c.vx) || p.face, lock: 0.95, fast: true, free: w.time + 0.5, air: 9, ground: false, dashes: 1 })
    c.hit = w.time
    say('boom')
    return true
  }
  if (p.tie) {
    const o = p.tie
    if (tap.hop || (o.hook && tap.jump) || tap.dash) {
      p.vx *= 1.1
      p.lock = 0.3
      p.fast = true
      letGo(w, p, Math.min(p.vy, 0) - 400)
      say('jump')
      return true
    }
    if (o.most) o.long = Math.max(30, Math.min(o.most, o.long + (!!keys.down - !!keys.up) * 170 * dt))
    p.vx = (p.vx + dx * 620 * dt) * (1 - dt * 0.25)
    p.vy += 1900 * dt
    let [x, y] = [p.x + p.vx * dt, hand(p) + p.vy * dt]
    const far = Math.hypot(x - o.x, y - o.y)
    if (far > o.long) {
      x = o.x + ((x - o.x) * o.long) / far
      y = o.y + ((y - o.y) * o.long) / far
    }
    const [sx, sy] = [x - p.x, y - hand(p)]
    p.vx = Math.max(-640, Math.min(640, sx / dt))
    p.vy = Math.max(-640, Math.min(640, sy / dt))
    if (shiftX(w, p, p.vx * dt)) p.vx *= -0.4
    if (shiftY(w, p, p.vy * dt, true)) p.vy = 0
    return true
  }
  if (p.zip) {
    const { z } = p.zip
    const [a, b] = [z.b[0] - z.a[0], z.b[1] - z.a[1]]
    const long = Math.hypot(a, b)
    p.zip.pace = Math.min(580, p.zip.pace + 900 * (Math.abs(b) / long + 0.15) * dt)
    p.zip.k += (p.zip.pace * dt) / long
    p.vx = (p.zip.pace * a) / long
    p.vy = (p.zip.pace * b) / long
    const stop = shiftX(w, p, z.a[0] + a * p.zip.k - p.x) || shiftY(w, p, z.a[1] + b * p.zip.k - hand(p), true)
    if (tap.jump || p.zip.k >= 1 || stop) {
      p.lock = 0.2
      p.fast = true
      letGo(w, p, tap.jump ? -560 : 0)
      if (tap.jump) say('jump')
    }
    return true
  }
  if (p.bub) {
    const y = bubbleAt(w, p.bub.b, p.bub.i)
    const pop = tap.jump || Math.abs(y + 24 - p.y) > 50
    if (!pop) {
      shiftX(w, p, (p.bub.b.x - p.x) * Math.min(1, dt * 10))
      p.vx = 0
      p.vy = 0
      if (!shiftY(w, p, y + 24 - p.y, true)) return true
    }
    letGo(w, p, pop && tap.jump ? -640 : -460)
    say('bubble')
    return true
  }
  const over = (y) => w.grid[cell(y)]?.[cell(p.x)] === 'h'
  const on = over(p.y - 14) || over(p.y - p.high / 2)
  if (!p.climb && on && !p.box && !p.up && w.time > p.free && (keys.up || (keys.down && over(p.y + 2)))) p.climb = true
  if (!p.climb) return
  if (tap.hop || !on) {
    letGo(w, p, tap.hop ? -620 : keys.up ? -330 : 0)
    return true
  }
  p.want = 9
  p.vx = dx * 130
  p.vy = (!!keys.down - !!keys.up) * 210
  shiftX(w, p, p.vx * dt)
  if (shiftY(w, p, p.vy * dt, true) && keys.down) letGo(w, p, 0)
  p.step += Math.abs(p.vy) * dt * 0.04
  return true
}

// Player
export function body(w, x, y, hot) {
  return { x, y, vx: 0, vy: 0, half: 13, high: tallest, face: 1, step: 0, air: 0, want: 9, hot, part: 0, dead: 0, safe: 0.5, dash: 0, wait: 0, lock: 0, dashes: 1, cling: 9, kit: {}, hops: 0, shields: 0, saved: -1, ...loose }
}
export function check(w, p) {
  const at = w.parts[p.part]
  const [x, y] = w.own ? p.flag || w.spot : [(at.x + 1) * T, 10 * T]
  Object.assign(p, { x, y, vx: 0, vy: 0, dead: 0, safe: 0.8, ground: true, on: '#', wet: false, half: 13, high: tallest, box: null, up: false, dash: 0, lock: 0, dashes: 1, cling: 9, by: null, ...loose })
}
export function move(w, p, keys, dt, say = () => {}) {
  if (p.dead) {
    p.dead -= dt
    if (p.dead > 0) return
    check(w, p)
    return say('born')
  }
  p.safe -= dt
  p.wait -= dt
  p.lock -= dt
  p.dash -= dt
  const up = upside(w, p.x)
  if (up !== !!p.up) {
    p.up = up
    p.ground = false
    p.on = null
    say('flip')
  }
  const dir = up ? -1 : 1
  const tap = { jump: keys.jump && !p.was, hop: keys.hop && !p.hopped, dash: keys.dash && !p.had }
  p.hopped = keys.hop
  for (const c of w.curtains) {
    if (!p.box && (p.x - c.x) * ((p.last ?? p.x) - c.x) < 0 && p.small !== c.small) {
      p.small = c.small
      say('size')
    }
  }
  p.last = p.x
  if (!p.tie && !p.zip && !p.bub && !p.gun) {
    reach(w, p)
    const c = !p.box && !p.small && w.time > p.free && w.cannons.find((c) => Math.abs(c.x - p.x) < 24 && Math.abs(c.y - p.y) < 40)
    if (c) p.gun = { c, t: 0.45 }
    if (p.tie || p.zip || p.bub || p.gun) {
      p.ground = p.dash = false
      say('catch')
    }
  }
  if (hold(w, p, keys, dt, tap, say)) {
    p.was = keys.jump
    p.had = keys.dash
    p.ground = p.moving = p.slide = p.wet = false
    p.on = null
    p.dash = 0
    return after(w, p, say)
  }
  const sink = keys.down && p.ground && !p.box && !p.small && p.on !== '=' && !p.on?.w
  if (sink && !p.low && Math.abs(p.vx) > 180) {
    p.vx = Math.sign(p.vx) * Math.max(470, Math.abs(p.vx))
    p.skid = 0.6
    say('slide')
  }
  p.skid -= dt
  if (p.box) p.low = false
  else if (p.small || w.rule === 'tiny') p.low = !fit(w, p, 7, 26)
  else p.low = sink ? !!fit(w, p, 13, 30) : !fit(w, p, 13, tallest)
  const dx = !!keys.right - !!keys.left
  if (dx && p.lock <= 0) p.face = dx
  p.brake = !!keys.down && !!p.on?.ride
  const thin = keys.down && !p.brake
  ride(w, p, thin)
  const slick = p.ground && (p.on === 'i' || w.rule === 'ice')
  const belt = p.ground ? (p.on === '<' ? -140 : p.on === '>' ? 140 : 0) : 0
  const pull = (slick ? 420 : p.ground ? 3200 : 2100) * (p.lock > 0 || p.skid > 0 ? 0.12 : 1) * dt
  const quick = 1 + (p.kit.speed || 0) * 0.16
  const goal = dx * (p.wet ? 215 : p.low && !p.small ? 130 : 290) * quick
  p.vx += Math.max(-pull, Math.min(pull, goal - p.vx))
  p.want = tap.jump ? 0 : p.want + dt
  p.was = keys.jump
  p.air = p.ground || p.wet ? 0 : p.air + dt
  const near = (way) => hard(w, cell(p.x + way * (p.half + 3)), cell(p.y - p.high / 2)) && hard(w, cell(p.x + way * (p.half + 3)), cell(p.y - p.high / 2 + dir * 14))
  const wall = p.ground || p.wet ? 0 : near(1) ? 1 : near(-1) ? -1 : 0
  p.cling = wall ? 0 : p.cling + dt
  if (wall) p.side = wall
  if (p.ground || p.wet || wall) {
    p.dashes = 1
    p.hops = 0
  }
  const orb = p.want < 0.11 && p.air >= 0.09 && w.orbs.find((o) => w.time > o.hit + 1.2 && Math.hypot(o.x - p.x, o.y - p.y + p.high / 2) < 50)
  const stuck = p.low && !p.small && !free(w, { ...p, high: tallest })
  if (orb) {
    p.vy = -700 * dir
    p.want = 9
    p.rise = true
    p.dash = 0
    p.dashes = 1
    orb.hit = w.time
    say('orb', orb)
  } else if (p.want < 0.11 && p.air < 0.09 && !stuck) {
    p.vy = (p.small ? -560 : -715) * dir
    p.air = p.want = 9
    p.ground = false
    p.rise = true
    p.dash = 0
    say('jump')
  } else if (p.want < 0.11 && p.cling < 0.08) {
    p.vy = -660 * dir
    p.vx = -p.side * 340
    p.face = -p.side
    p.want = p.cling = 9
    p.lock = 0.15
    p.rise = true
    p.dash = 0
    say('wall', p.side)
  } else if (tap.jump && p.hops < (p.kit.jump || 0) && !stuck) {
    p.vy = -680 * dir
    p.want = 9
    p.hops++
    p.rise = true
    p.dash = 0
    say('hop')
  }
  if (keys.dash && !p.had && p.dashes && p.wait <= 0) {
    if (dx) p.face = dx
    p.dash = 0.16 * (1 + (p.kit.dash || 0) * 0.4)
    p.wait = p.dash + 0.24
    p.dashes = 0
    p.rise = false
    say('dash')
  }
  p.had = keys.dash
  if (p.rise && !keys.jump && p.vy * dir < -260) p.vy = -260 * dir
  if (p.vy * dir >= 0) p.rise = false
  const fan = !up && w.fans.find((f) => Math.abs(p.x - (f.x + 0.5) * T) < 30 && p.y > f.top * T + 30 && p.y <= f.y * T + 2)
  if (fan) p.vy = Math.max(-430, p.vy - 3300 * dt)
  p.vy += 1900 * heavy(w, p.x) * dir * dt
  p.slide = !!wall && wall === dx && p.vy * dir > 0
  const run = p.kit.climb && !!wall && wall === dx && !keys.down && p.lock <= 0 && !p.box
  if (run) {
    p.vy = Math.min(p.vy * dir, -190 - p.kit.climb * 60) * dir
    p.rise = p.slide = false
    p.step += dt * 9
  } else if (p.run && !wall && p.vy * dir < 0) p.vy = -430 * dir
  p.run = run
  const most = p.wet ? 170 : p.slide ? 150 : 860
  if (p.vy * dir > most) p.vy = most * dir
  if (p.dash > 0) {
    p.vx = p.face * 680
    p.vy = dir
  } else if (Math.abs(p.vx) > 340 * quick && p.lock <= 0 && p.skid <= 0 && !p.fast) p.vx = Math.sign(p.vx) * 340 * quick

  const go = (p.vx + belt) * dt
  const at = p.x
  const block = shiftX(w, p, go)
  if (block?.home && p.ground && dx) {
    const rest = Math.sign(go) * Math.min(Math.abs(at + go - p.x), 150 * dt)
    const was = block.x
    if (shiftX(w, block, rest)) warp(w, block, rest)
    if (block.x !== was) {
      if (Math.abs(block.x - was) < 12) shiftX(w, p, block.x - was)
      say('push', block)
    }
    p.vx = Math.sign(p.vx) * Math.min(Math.abs(p.vx), 150)
  } else if (block) {
    if (warp(w, p, go)) say('warp')
    else p.vx = 0
  }

  const was = p.ground
  const speed = p.vy * dir
  const hit = shiftY(w, p, p.vy * dt, thin)
  p.ground = speed > 0 && !!hit
  p.on = p.ground ? hit : null
  if (hit) p.vy = 0
  if (p.ground) {
    const row = up ? cell(p.y - p.high - 1) : cell(p.y + 1)
    const under = w.grid[row]?.[cell(p.x)]
    if (typeof hit === 'string' && hard(w, cell(p.x), row)) p.on = under?.c || under || '#'
    p.fast = p.on === '{' || p.on === '}'
    if (p.fast) {
      const way = p.on === '}' ? 1 : -1
      if (p.vx * way < 600) say('boost')
      p.vx = way * 640
      p.lock = 0.3
    }
    if (!was && speed > 200) say('land', speed)
    const now = w.parts.findIndex((a) => p.x < (a.x + a.w) * T)
    if (now > p.part) {
      p.part = now
      say('part')
    }
  }
  const over = w.crates.find((c) => !c.held && c !== p.box && c.on && touch(p, c))
  if (over) {
    const near = p.x < over.x ? -1 : 1
    const way = [near, -near].find((k) => free(w, { ...p, x: over.x + k * (p.half + over.half + 0.1) }))
    if (way) {
      p.vx = way * 120
      shiftX(w, p, way * 330 * dt)
    } else shiftY(w, p, -260 * dt)
  }
  p.moving = !!dx && p.ground
  if (p.ground) p.step += Math.abs(p.vx) * dt * 0.04
  after(w, p, say, speed)
}
function after(w, p, say, speed = 0) {
  const flag = w.flags.find((f) => f !== p.flag && Math.abs(f[0] - p.x) < 30 && Math.abs(f[1] - p.y) < 60)
  if (flag) {
    p.flag = flag
    say('flag', flag)
  }
  const { up } = p
  const pool = liquid(w, cell(p.x), cell(up ? p.y - p.high + 14 : p.y - 14))
  if (pool && !p.wet) say('splash', pool)
  p.wet = !!pool
  if (pool && pool !== (p.hot ? '~' : '-') && w.time > p.saved) {
    if (!p.shields) return die(w, p, say, pool)
    save(w, p, say)
    p.vy = up ? 820 : -820
    p.ground = p.rise = false
    p.on = null
  }
  if (pool && Math.abs(p.vx) > 60) say('wade')
  const s = !up && speed > 0 && w.springs.find((s) => Math.abs(p.x - (s.x + 0.5) * T) < 30 && Math.abs(p.y - (s.y + 1) * T) < 14)
  if (s) {
    p.vy = -1060
    p.ground = p.rise = false
    p.on = null
    p.air = 9
    s.hit = w.time
    say('spring')
  }
  if (p.y > H * T + 80 || p.y < -80) return die(w, p, say)
  if (p.safe > 0 || w.time < p.saved) return
  for (const b of w.beams)
    if (lit(w, b) < 1.3 && Math.abs(p.x - (b.x + 0.5) * T) < 15 && p.y > b.y * T && p.y - p.high < b.end * T) return p.shields ? save(w, p, say) : die(w, p, say, 'beam')
  for (const s of w.saws) {
    const [x, y] = sawAt(w, s)
    if (Math.hypot(p.x - x, p.y - p.high / 2 - y) < 24 + p.half) return p.shields ? save(w, p, say) : die(w, p, say, 'saw')
  }
}
function save(w, p, say) {
  p.shields--
  p.saved = w.time + 1
  p.hops = 0
  p.dashes = 1
  say('save')
}
function die(w, p, say, why) {
  p.dead = 0.6
  say('die', why)
}

// Carry
export function grab(w, p) {
  if (p.small || p.low || p.tie || p.zip || p.bub || p.gun) return
  const all = w.crates.filter((c) => !c.held && Math.hypot(c.x - p.x, c.y - p.y) < 66).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))
  for (const c of all)
    for (const dx of [0, 7, -7]) {
      const big = { ...p, x: p.x + dx, half: 20, high: tallest + 42, box: c }
      if (!free(w, big)) continue
      c.held = 1
      return Object.assign(p, { x: big.x, half: 20, high: tallest + 42, box: c }).box
    }
}
export function carry(p, c) {
  Object.assign(c, { x: p.x, y: p.y - tallest - 0.01, vx: 0, vy: 0, on: null })
}
const flight = (p) => ({ vx: p.vx * 0.5 + p.face * 330, vy: p.up ? 330 : -330 })
export function toss(w, p, c, fast) {
  const drop = () => {
    Object.assign(p, { half: 13, high: tallest, box: null })
    c.held = 0
    return true
  }
  carry(p, c)
  if (fast) return drop() && Object.assign(c, flight(p))
  for (const way of [p.face, -p.face]) {
    const spot = { ...c, x: p.x + way * 34, y: p.y - 1 }
    if (free(w, spot)) return drop() && Object.assign(c, { x: spot.x, y: spot.y })
  }
}
export function aim(w, p, c, fast) {
  const ghost = { half: c.half, high: c.high, vx: 0, vy: 0, x: p.x, y: p.y - tallest - 0.01, home: [p.x, p.y], on: null }
  if (!fast) {
    const way = [p.face, -p.face].find((k) => free(w, { ...ghost, x: p.x + k * 34, y: p.y - 1 }))
    if (!way) return
    Object.assign(ghost, { x: p.x + way * 34, y: p.y - 1, vx: 0, vy: 0 })
  } else Object.assign(ghost, flight(p))
  const path = [[ghost.x, ghost.y]]
  for (let i = 0; i < 90 && !(ghost.on && !ghost.vx); i++) {
    const x = ghost.x
    fall(w, ghost, 1 / 60)
    path.push([ghost.x, ghost.y, Math.abs(ghost.x - x) > 40])
  }
  return { path, x: ghost.x, y: ghost.y, fast }
}
