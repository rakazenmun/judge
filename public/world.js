export const T = 48
export const H = 12

// Sections
export const parts = {
  pools: {
    map: ['', '', '', '...........o', '..........===', '.....o..........o', '....===........===', '', '............o', '###~~~##---###~~~##---##'],
  },
  weight: {
    map: [
      '....................#...',
      '....................#...',
      '....................#...',
      '....................#...',
      '..C.................#...',
      '.====...o...........#...',
      '.......==...........#...',
      '.....==.............U...',
      '.........o..1.......U...',
      '########%%%###%%%#######',
    ],
  },
  climb: {
    map: [
      '...................#....',
      '...................#....',
      '..........u........#....',
      '.........===...o...#....',
      '...................#....',
      '.....===......===..#....',
      '...................#....',
      '..===......===.....U....',
      '...................U....',
      '######%%%%%%%%%#########',
    ],
  },
  ferry: {
    map: ['', '', '', '', '..............o', '', '.......o', '', '', '#####%%%%%%%%%%%%%%#####'],
    lifts: [
      { x: 5, y: 9, w: 3, dx: 4, dy: 0, t: 4 },
      { x: 13, y: 8, w: 3, dx: 3, dy: -1, t: 5 },
    ],
  },
  bounce: {
    map: [
      '',
      '.......o........o',
      '',
      '',
      '..........##......##....',
      '..........##......##....',
      '..........##......##....',
      '..........##......##....',
      '.......s..##....s.##....',
      '####~~####%%##--########',
    ],
  },
  beams: {
    map: [
      '..####################..',
      '..####################..',
      '..####################..',
      '..###!###^###!###^####..',
      '',
      '',
      '',
      '',
      '.......o...o...o........',
      '######~~##--##~~########',
    ],
  },
  updraft: {
    map: [
      '',
      '.......oo',
      '',
      '...........##...o.......',
      '...........##...........',
      '...........##...........',
      '...........##...........',
      '...........##...........',
      '...........##...........',
      '#######ff####%%%ff%%%###',
    ],
  },
  split: {
    map: ['', '', '', '', '........o..o', '.....#---------#........', '.....###########........', '..==..............==....', '........o..o............', '######~~~~~~~~~#########'],
  },
  bridge: {
    map: ['', '', '', '', '..C', '.====.......o....o......', '', '.....==.................', '........1...............', '#########XXXXXXXXXX#####', '#########%%%%%%%%%%#####'],
  },
  belts: {
    map: ['', '', '', '', '', '.........o......o', '', '', '', '####<<<<<<<<##>>>>>%%###'],
    saws: [{ x: 6, y: 9.3, dx: 5, dy: 0, t: 3 }],
  },
  ice: {
    map: ['', '', '', '', '', '..........o......o', '', '.......................', '', '###iiiiii%%iiiii%%%iiii#'],
  },
  keys: {
    map: [
      '...........#........#...',
      '...........#........#...',
      '...........#........#...',
      '.......o...#........#...',
      '..u........#......v.#...',
      '.===..==...#.....===#...',
      '...........#........#...',
      '....==.....U..==....V...',
      '...........U........V...',
      '######%%%####~~##--#####',
    ],
  },
  boost: {
    map: ['', '', '', '.............o', '', '', '............###.........', '............###.........', '....C...o...###...o.....', '######%%########~~~#####'],
  },
  elevator: {
    map: [
      '',
      '........o...............',
      '',
      '............###.........',
      '............###.........',
      '............###.........',
      '............###..==.....',
      '............###.........',
      '.....u......###.........',
      '###############%%%%#####',
    ],
    lifts: [{ x: 8, y: 9.75, w: 3, dx: 0, dy: -6, t: 3.4, on: 1 }],
  },
  shaft: {
    map: ['', '..........o', '', '........=====...........', '', '...====.......====......', '', '.===.............====...', '', '#####%%%%%%%%%%%%%######'],
    saws: [{ x: 8.5, y: 3.6, dx: 4, dy: 0, t: 2.6 }],
  },
  saws: {
    map: ['', '', '', '', '.......o....o', '', '......==...==...........', '', '...............o........', '#########~~~#########--#'],
    saws: [
      { x: 5.5, y: 9.2, dx: 0, dy: -5, t: 2.2 },
      { x: 10.5, y: 4.5, dx: 0, dy: 4.7, t: 2.4 },
      { x: 16.5, y: 9.2, dx: 0, dy: -4, t: 1.9 },
    ],
  },
  tower: {
    map: [
      '',
      '........o...............',
      '..............##........',
      '......=====...##........',
      '..............##........',
      '..===.........##...o....',
      '..............##........',
      '......===.....##........',
      '..............##........',
      '######~~~---############',
    ],
  },
  pads: {
    map: ['', '', '.......o.....o', '', '', '', '', '', '.......s.....s..........', '#####%%##%%%%##%%%%%####'],
  },
  relay: {
    map: [
      '',
      '.........u..............',
      '........===.............',
      '',
      '...............o........',
      '',
      '',
      '',
      '',
      '####ff####XXXXXXXXXX####',
      '##########%%%%%%%%%%####',
    ],
  },
  tram: {
    map: ['########################', '########################', '#########!####^#########', '', '', '', '...........oo', '', '', '#####%%%%%%%%%%%%%%#####'],
    lifts: [{ x: 5, y: 9, w: 3, dx: 11, dy: 0, t: 7 }],
  },
  wind: {
    map: ['', '', '......o.....o.....o', '', '', '', '', '', '', '#####%ff%%%%ff%%%%ff%###'],
  },
  press: {
    map: ['', '..####################..', '..####################..', '..####!######^#####!##..', '', '', '', '', '........o......o........', '###>>>>>>><<<<<<>>>>>###'],
  },
  haul: {
    map: [
      '.......#...........#....',
      '.......#...........#....',
      '.......#...........#....',
      '.......#...........#....',
      '...u...#...........#....',
      '..===..#...o.......#....',
      '.......#...==......#....',
      '....==.U...........V....',
      '.......U.C......2..V....',
      '###########%%%%#########',
    ],
  },
  frost: {
    map: ['', '', '', '', '', '........o......o........', '', '.......##......##.......', '......###......###......', '##iiiiiiii%%%iiiiii--iii'],
    saws: [{ x: 11.5, y: 6, dx: 0, dy: 3.4, t: 2.4 }],
  },
  steps: {
    map: ['', '', '', '', '..........oo', '..........##............', '.......##.##.##.........', '....##.##.##.##.##......', '....##.##.##.##.##......', '######~##-##~##-########'],
  },
}
const plain = (wide) => ({ map: Array(9).fill('.'.repeat(wide)).concat('#'.repeat(wide)) })
const extra = {
  start: () => plain(9),
  exit: () => plain(12),
  hall: (count) => plain(4 + count * 4),
  lock: () => ({ map: [...Array(7).fill('.##.'), '.DD.', '.DD.', '####'] }),
}
export const names = Object.keys(parts)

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
    jobs: room.jobs,
    on: [],
    pulled: {},
    got: {},
    open: [],
    slide: [],
    time: 0,
  }
  let halls = 0
  let locks = 0
  let left = 0
  room.parts.forEach((name, n) => {
    const mine = room.jobs.filter((j) => name === 'hall' && j.hall === halls)
    const part = parts[name] || extra[name](mine.length)
    const wide = part.map.at(-1).length
    const id = name === 'lock' ? locks++ : name === 'hall' ? halls++ : 0
    w.parts.push({ name, x: left, w: wide, id })
    mine.forEach((j, i) => Object.assign(j, { x: left + 3 + i * 4, y: 9 }))
    for (let y = 0; y < H; y++)
      for (let x = 0; x < wide; x++) {
        let c = y === 0 ? '#' : part.map[y - 1]?.[x] || (y > 9 ? '#' : '.')
        const at = { x: left + x, y }
        const wire = n * 3 + letters[c]
        if ('123'.includes(c)) w.pads.push({ ...at, wire, down: 0 })
        if ('uvw'.includes(c)) w.levers.push({ ...at, wire })
        if (c === 'C') w.crates.push({ x: (at.x + 0.5) * T, y: (y + 1) * T, vx: 0, vy: 0, half: 20, high: 42, home: [(at.x + 0.5) * T, (y + 1) * T], part: n })
        if (c === 'o') w.gems.push(at)
        if (c === 's') w.springs.push({ ...at, hit: -9 })
        if ('!^'.includes(c)) w.beams.push({ ...at, late: c === '^' ? 1.3 : 0 })
        if (c === 'f') w.fans.push(at)
        if ('123uvwCos.'.includes(c)) c = '.'
        w.grid[y][left + x] = 'UVWXYZ'.includes(c) ? { c: c < 'X' ? 'U' : 'X', wire } : c === 'D' ? { c, wire: id } : c
      }
    for (const l of part.lifts || []) w.lifts.push({ ...l, x: l.x + left, wire: l.on && n * 3 + l.on - 1, at: 0, px: 0, py: 0 })
    for (const s of part.saws || []) w.saws.push({ ...s, x: s.x + left })
    left += wide
  })
  w.wide = left
  w.locks = w.parts.filter((p) => p.name === 'lock').map((p) => p.id)
  for (const b of w.beams) for (b.end = b.y + 1; !hard(w, b.x, b.end) && !liquid(w, b.x, b.end); ) b.end++
  for (const f of w.fans) for (f.top = f.y; f.top > f.y - 9 && !hard(w, f.x, f.top - 1); ) f.top--
  for (const l of w.lifts) spot(w, l)
  return w
}

// Tiles
export const liquid = (w, x, y) => {
  const c = w.grid[y]?.[x]
  return typeof c === 'string' && '~-%'.includes(c) ? c : ''
}
export function hard(w, x, y) {
  if (y < 0 || x < 0 || x >= w.wide) return true
  const c = w.grid[y]?.[x]
  if (!c) return false
  if (c.c === 'U') return !w.on[c.wire]
  if (c.c === 'X') return !!w.on[c.wire]
  if (c.c === 'D') return !w.open[c.wire]
  return '#i<>!^f'.includes(c)
}
const cell = (v) => Math.floor(v / T)
export const wave = (w, s) => (1 - Math.cos((w.time / s.t) * Math.PI * 2)) / 2
export const lit = (w, b) => (w.time + b.late) % 2.6
export const sawAt = (w, s) => [(s.x + s.dx * wave(w, s)) * T, (s.y + s.dy * wave(w, s)) * T]
function spot(w, l) {
  const k = l.wire === undefined ? wave(w, l) : l.at * l.at * (3 - 2 * l.at)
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
  const way = Math.sign(dy)
  const from = way > 0 ? b.y : b.y - b.high
  let to = from + dy
  let hit
  const [left, right] = [cell(b.x - b.half + tiny), cell(b.x + b.half - tiny)]
  for (let y = cell(from - way * tiny) + way; way > 0 ? y * T < to : (y + 1) * T > to; y += way) {
    for (const x of [left, right, cell(b.x)]) {
      const c = w.grid[y]?.[x]
      if (hard(w, x, y)) hit = c?.c || c || '#'
      else if (way > 0 && c === '=' && !thin) hit ||= c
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

// Step
export function step(w, dt, bodies) {
  w.time += dt
  for (const l of w.lifts) {
    const [x, y] = [l.px, l.py]
    if (l.wire !== undefined) l.at = Math.max(0, Math.min(1, l.at + (w.on[l.wire] ? dt : -dt) / l.t))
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
  w.open = w.locks.map((id) => w.jobs.every((j) => j.hall !== id || w.done[j.task] !== undefined))
}
export function reset(c) {
  Object.assign(c, { x: c.home[0], y: c.home[1], vx: 0, vy: 0, held: 0, on: null })
}
function fall(w, c, dt) {
  const wet = liquid(w, cell(c.x), cell(c.y - 12))
  ride(w, c)
  c.vy = Math.min(wet ? 130 : 900, c.vy + 1900 * dt)
  if (shiftX(w, c, c.vx * dt)) c.vx *= -0.25
  const hit = shiftY(w, c, c.vy * dt)
  c.on = c.vy > 0 ? hit : null
  if (hit) c.vy = 0
  if (c.on || wet) c.vx *= 1 - dt * 14
  if (Math.abs(c.vx) < 6) c.vx = 0
  if (c.on === '<' || c.on === '>') shiftX(w, c, (c.on === '<' ? -140 : 140) * dt)
  if (c.y > H * T + 60) reset(c)
}

// Player
export function body(w, x, y, hot) {
  return { x, y, vx: 0, vy: 0, half: 13, high: 44, face: 1, step: 0, air: 0, want: 9, hot, part: 0, dead: 0, safe: 0.5 }
}
export function check(w, p) {
  const at = w.parts[p.part]
  Object.assign(p, { x: (at.x + 1) * T, y: 10 * T, vx: 0, vy: 0, dead: 0, safe: 0.8, ground: true, on: '#', wet: false, half: 13, high: 44, box: null })
}
export function move(w, p, keys, dt, say = () => {}) {
  if (p.dead) {
    p.dead -= dt
    if (p.dead > 0) return
    check(w, p)
    return say('born')
  }
  p.safe -= dt
  const dx = !!keys.right - !!keys.left
  if (dx) p.face = dx
  ride(w, p, keys.down)
  const slick = p.ground && p.on === 'i'
  const belt = p.ground ? (p.on === '<' ? -140 : p.on === '>' ? 140 : 0) : 0
  const pull = (slick ? 420 : p.ground ? 3200 : 2100) * dt
  const goal = dx * (p.wet ? 215 : 290)
  p.vx += Math.max(-pull, Math.min(pull, goal - p.vx))
  p.want = keys.jump && !p.was ? 0 : p.want + dt
  p.was = keys.jump
  p.air = p.ground || p.wet ? 0 : p.air + dt
  if (p.want < 0.11 && p.air < 0.09) {
    p.vy = -715
    p.air = p.want = 9
    p.ground = false
    p.rise = true
    say('jump')
  }
  if (p.rise && !keys.jump && p.vy < -260) p.vy = -260
  if (p.vy >= 0) p.rise = false
  const fan = w.fans.find((f) => Math.abs(p.x - (f.x + 0.5) * T) < 30 && p.y > f.top * T + 30 && p.y <= f.y * T + 2)
  if (fan) p.vy = Math.max(-430, p.vy - 3300 * dt)
  p.vy = Math.min(p.wet ? 170 : 860, p.vy + 1900 * dt)

  const go = (p.vx + belt) * dt
  const at = p.x
  const wall = shiftX(w, p, go)
  if (wall?.home && p.ground && dx) {
    const rest = Math.sign(go) * Math.min(Math.abs(at + go - p.x), 150 * dt)
    const was = wall.x
    shiftX(w, wall, rest)
    if (wall.x !== was) {
      wall.vx = 0
      shiftX(w, p, wall.x - was)
      say('push', wall)
    }
    p.vx = Math.sign(p.vx) * Math.min(Math.abs(p.vx), 150)
  } else if (wall) p.vx = 0

  const was = p.ground
  const speed = p.vy
  const hit = shiftY(w, p, p.vy * dt, keys.down)
  p.ground = speed > 0 && !!hit
  p.on = p.ground ? hit : null
  if (hit) p.vy = 0
  if (p.ground) {
    const under = w.grid[cell(p.y + 1)]?.[cell(p.x)]
    if (typeof hit === 'string' && hard(w, cell(p.x), cell(p.y + 1))) p.on = under.c || under
    if (!was && speed > 200) say('land', speed)
    const now = w.parts.findIndex((a) => p.x < (a.x + a.w) * T)
    if (now > p.part) {
      p.part = now
      say('part')
    }
  }
  const pool = liquid(w, cell(p.x), cell(p.y - 14))
  if (pool && !p.wet) say('splash', pool)
  p.wet = !!pool
  if (pool && pool !== (p.hot ? '~' : '-')) return die(w, p, say, pool)
  if (pool && Math.abs(p.vx) > 60) say('wade')
  const s = speed > 0 && w.springs.find((s) => Math.abs(p.x - (s.x + 0.5) * T) < 30 && Math.abs(p.y - (s.y + 1) * T) < 14)
  if (s) {
    p.vy = -1060
    p.ground = p.rise = false
    p.on = null
    p.air = 9
    s.hit = w.time
    say('spring')
  }
  p.moving = !!dx && p.ground
  if (p.ground) p.step += Math.abs(p.vx) * dt * 0.04
  if (p.y > H * T + 80) return die(w, p, say)
  if (p.safe > 0) return
  for (const b of w.beams)
    if (lit(w, b) < 1.3 && Math.abs(p.x - (b.x + 0.5) * T) < 15 && p.y > b.y * T && p.y - p.high < b.end * T) return die(w, p, say, 'beam')
  for (const s of w.saws) {
    const [x, y] = sawAt(w, s)
    if (Math.hypot(p.x - x, p.y - 22 - y) < 36) return die(w, p, say, 'saw')
  }
}
function die(w, p, say, why) {
  p.dead = 0.6
  say('die', why)
}

// Carry
export function grab(w, p) {
  const all = w.crates.filter((c) => !c.held && Math.hypot(c.x - p.x, c.y - p.y) < 66).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))
  for (const c of all)
    for (const dx of [0, 7, -7]) {
      const big = { ...p, x: p.x + dx, half: 20, high: 88, box: c }
      if (!free(w, big)) continue
      c.held = 1
      return Object.assign(p, { x: big.x, half: 20, high: 88, box: c }).box
    }
}
export function carry(p, c) {
  Object.assign(c, { x: p.x, y: p.y - 46, vx: 0, vy: 0, on: null })
}
export function toss(w, p, c) {
  const fast = Math.abs(p.vx) > 90 || !p.ground
  const drop = () => {
    Object.assign(p, { half: 13, high: 44, box: null })
    c.held = 0
    return true
  }
  carry(p, c)
  if (fast) return drop() && Object.assign(c, { vx: p.vx * 0.5 + p.face * 330, vy: -330 })
  for (const way of [p.face, -p.face]) {
    const spot = { ...c, x: p.x + way * 34, y: p.y - 1 }
    if (free(w, spot)) return drop() && Object.assign(c, { x: spot.x, y: spot.y })
  }
}
