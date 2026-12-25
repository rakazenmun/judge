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
        if (c === 'C') w.crates.push({ x: (at.x + 0.5) * T, y: (y + 1) * T, vx: 0, vy: 0, home: [(at.x + 0.5) * T, (y + 1) * T], part: n })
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
  for (const b of w.beams) for (b.end = b.y + 1; !hard(w, b.x, b.end); ) b.end++
  for (const f of w.fans) for (f.top = f.y; f.top > f.y - 9 && !hard(w, f.x, f.top - 1); ) f.top--
  for (const l of w.lifts) spot(w, l)
  return w
}

// Tiles
const pool = '~-%'
export function hard(w, x, y) {
  if (y < 0 || x < 0 || x >= w.wide) return true
  const c = w.grid[y]?.[x]
  if (!c) return false
  if (c.c === 'U') return !w.on[c.wire]
  if (c.c === 'X') return !!w.on[c.wire]
  if (c.c === 'D') return !w.open[c.wire]
  return '#i<>!^f~-%'.includes(c)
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
  for (const c of w.crates) if (!c.held && !c.far) fall(w, c, dt)
  for (const p of w.pads) {
    const on = (b) => Math.abs(b.x - (p.x + 0.5) * T) < 32 && Math.abs(b.y - (p.y + 1) * T) < 12
    const now = bodies.some(on) || w.crates.some((c) => !c.held && on(c))
    p.down = now ? 0.15 : p.down - dt
  }
  w.on = []
  for (const p of w.pads) w.on[p.wire] ||= p.down > 0
  for (const l of w.levers) w.on[l.wire] ||= !!w.pulled[l.x]
  w.open = w.parts.filter((p) => p.name === 'lock').map((p) => w.jobs.every((j) => j.hall !== p.id || w.done[j.task] !== undefined))
}
function top(w, b, from, to, thin) {
  let best
  const test = (y, on) => {
    if (y >= from - 1 && y <= to && !(y >= best?.y)) best = { y, on }
  }
  for (const x of [cell(b.x - b.half + 1), cell(b.x + b.half - 1)])
    for (let y = cell(from); y <= cell(to); y++) {
      const c = w.grid[y]?.[x]
      if (pool.includes(c) && typeof c === 'string') test(y * T + 12, c)
      else if (hard(w, x, y)) test(y * T, c)
      else if (c === '=' && !thin) test(y * T, c)
    }
  if (!thin) {
    for (const l of w.lifts) if (b.x + b.half > l.px && b.x - b.half < l.px + l.w * T) test(l.py, l)
    for (const c of w.crates) if (c !== b && !c.held && b.half < 20 && Math.abs(c.x - b.x) < b.half + 21) test(c.y - 42, c)
  }
  return best
}
function side(w, b, dx, step) {
  const x = b.x + dx
  const edge = cell(x + Math.sign(dx) * b.half)
  for (let y = cell(b.y - b.high + 1); y <= cell(b.y - step - 1); y++) if (hard(w, edge, y)) return edge
}
function slide(w, b, dx, step) {
  if (!dx) return
  const edge = side(w, b, dx, step)
  if (edge === undefined) return void (b.x += dx)
  b.x = dx > 0 ? edge * T - b.half - 0.01 : (edge + 1) * T + b.half + 0.01
  return true
}
const cap = (w, b) => [cell(b.x - b.half + 1), cell(b.x + b.half - 1)].some((x) => hard(w, x, cell(b.y - b.high)))
export function reset(c) {
  Object.assign(c, { x: c.home[0], y: c.home[1], vx: 0, vy: 0, held: 0, far: false, born: 0 })
}
function fall(w, c, dt) {
  Object.assign(c, { half: 20, high: 40 })
  c.vy = Math.min(900, c.vy + 1900 * dt)
  if (slide(w, c, c.vx * dt, 14)) c.vx *= -0.3
  const from = c.y
  c.y += c.vy * dt
  const land = c.vy >= 0 && top(w, c, from, c.y)
  c.rest = !!land
  if (land) {
    if (pool.includes(land.on) && typeof land.on === 'string') return reset(c)
    c.y = land.y
    c.vy = 0
    c.vx *= 0.7
    if (Math.abs(c.vx) < 8) c.vx = 0
    if (land.on?.mx) c.x += land.on.mx
    if (land.on?.my > 0) c.y += land.on.my
  } else if (c.vy < 0 && cap(w, c)) c.vy = 0
  if (c.y > H * T + 60) reset(c)
}

// Player
export function body(w, x, y, hot) {
  return { x, y, vx: 0, vy: 0, half: 13, high: 44, face: 1, step: 0, air: 0, want: 9, hot, part: 0, dead: 0, safe: 0.5 }
}
export function check(w, p) {
  const at = w.parts[p.part]
  Object.assign(p, { x: (at.x + 1) * T, y: 10 * T, vx: 0, vy: 0, dead: 0, safe: 0.8, ground: true, born: w.time })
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
  const on = p.on
  const slick = p.ground && on === 'i'
  const belt = p.ground ? (on === '<' ? -140 : on === '>' ? 140 : 0) : 0
  const pull = (slick ? 420 : p.ground ? 3200 : 2100) * dt
  const goal = dx * 290
  p.vx += Math.max(-pull, Math.min(pull, goal - p.vx))
  p.want = keys.jump && !p.was ? 0 : p.want + dt
  p.was = keys.jump
  p.air = p.ground ? 0 : p.air + dt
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
  p.vy = Math.min(860, p.vy + 1900 * dt)
  if (p.ground && on?.mx !== undefined && p.vy > 0) {
    slide(w, p, on.mx, 14)
    p.y += on.my
  }
  if (slide(w, p, (p.vx + belt) * dt, p.ground ? 14 : 0)) p.vx = 0
  const from = p.ground ? p.y - 15 : p.y
  p.y += p.vy * dt
  const was = p.ground
  const land = p.vy >= 0 && top(w, p, from, p.y + (p.ground ? 4 : 0), keys.down)
  p.ground = !!land
  p.on = land?.on
  if (land) {
    if (!was && p.vy > 200) say('land', p.vy)
    p.y = land.y
    p.vy = 0
    if (typeof land.on === 'string' && pool.includes(land.on)) {
      if (land.on !== (p.hot ? '~' : '-')) return die(w, p, say, land.on)
      if (Math.abs(p.vx) > 60) say('wade')
    }
    const now = w.parts.findIndex((a) => p.x < (a.x + a.w) * T)
    if (now > p.part) {
      p.part = now
      say('part')
    }
  } else if (p.vy < 0 && cap(w, p)) {
    p.y = (cell(p.y - p.high) + 1) * T + p.high
    p.vy = 0
  }
  const s = p.vy >= 0 && w.springs.find((s) => Math.abs(p.x - (s.x + 0.5) * T) < 30 && Math.abs(p.y - (s.y + 1) * T) < 14)
  if (s) {
    p.vy = -1060
    p.ground = p.rise = false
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
export function grab(w, p) {
  const c = w.crates.filter((c) => !c.held && Math.hypot(c.x - p.x, c.y - p.y) < 62).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]
  if (c) Object.assign(c, { held: 1, far: false })
  return c
}
export function carry(p, c) {
  Object.assign(c, { x: p.x, y: p.y - p.high - 4, vx: 0, vy: 0 })
}
export function toss(w, p, c) {
  const fast = Math.abs(p.vx) > 90 || !p.ground
  Object.assign(c, { held: 0, half: 20, high: 40 })
  if (fast) return Object.assign(c, { vx: p.vx * 0.5 + p.face * 330, vy: -330 })
  c.y = p.y - 2
  slide(w, c, p.face * 36, 0)
}
