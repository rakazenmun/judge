import assert from 'node:assert/strict'
import { test } from 'node:test'
import { explode, T, aim, body, build, carry, check, grab, hard, hook, liquid, move, names, parts, step, toss, touch } from '../public/world.js'

const make = (name) => Object.assign(build({ parts: ['start', name, 'exit'], jobs: [] }), { done: {} })
const floor = (w, x, y) => (hard(w, x, y) && !'~-%'.includes(w.grid[y][x])) || w.grid[y][x] === '='

test('every section fits and stands on solid ground', () => {
  for (const name of names) {
    const w = make(name)
    for (const row of parts[name].map) assert.ok(row.length <= 24, name)
    assert.equal(parts[name].map[9].length, 24, name)
    for (const t of [...w.pads, ...w.levers, ...w.springs]) assert.ok(floor(w, t.x, t.y + 1), name)
    for (const c of w.crates) assert.ok(floor(w, Math.floor(c.x / T), Math.round(c.y / T)), name)
    for (const x of [9, 32]) assert.ok(floor(w, x, 10) && !hard(w, x, 9), name)
  }
})

test('a crate on every button opens the way', () => {
  for (const name of names) {
    const w = make(name)
    if (!w.crates.length || !w.pads.length) continue
    const pad = w.pads.at(-1)
    const p = body(w, w.crates[0].x, w.crates[0].y, true)
    const c = grab(w, p)
    Object.assign(p, { x: (pad.x + 0.5) * T - 34, y: (pad.y + 1) * T, ground: true })
    carry(p, c)
    toss(w, p, c, false)
    for (let i = 0; i < 120; i++) step(w, 1 / 120, [])
    assert.equal(w.on[pad.wire], true, name)
  }
})

test('liquid is only safe in your own color', () => {
  for (const [hot, dies] of [
    [true, '-'],
    [false, '~'],
  ]) {
    const w = make('pools')
    const seen = []
    for (const c of '~-') {
      const x = w.grid[10].indexOf(c) + 1
      const p = body(w, (x + 0.5) * T, 9.5 * T, hot)
      for (let i = 0; i < 60; i++) move(w, p, {}, 1 / 120, (what, why) => what === 'die' && seen.push(why))
    }
    assert.deepEqual(seen, [dies])
  }
})

const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
test('random play never ends up inside a block or a crate', () => {
  for (const name of names)
    for (let seed = 1; seed <= 6; seed++) {
      const roll = random(seed * 977 + name.length)
      const w = make(name)
      const p = body(w, 0, 0, seed % 2 === 0)
      p.part = 1
      check(w, p)
      let held
      let keys = {}
      let stuck = 0
      for (let i = 0; i < 120 * 60; i++) {
        if (i % 14 === 0) keys = { left: roll() < 0.3, right: roll() < 0.55, jump: roll() < 0.5, down: roll() < 0.08, dash: roll() < 0.2, up: roll() < 0.3, hop: roll() < 0.15 }
        if (i % 40 === 0 && !p.dead) {
          if (held) held = toss(w, p, held, roll() < 0.5) ? null : held
          else if (roll() < 0.5) held = grab(w, p)
          else hook(w, p)
          for (const m of w.mirrors) w.pulled[m.key] = roll() < 0.5
          for (const l of w.levers) if (Math.hypot((l.x + 0.5) * T - p.x, (l.y + 1) * T - p.y) < 60) w.pulled[l.x] = true
        }
        const old = { x: p.x, y: p.y, high: p.high, on: [...w.on] }
        step(w, 1 / 120, [p])
        let fresh = false
        move(w, p, keys, 1 / 120, (what) => {
          if (what === 'born' || what === 'warp') fresh = true
          if (what === 'die' && held) held = void (held.held = 0)
        })
        if (held) carry(p, held)
        if (fresh || p.dead || p.gun) continue
        const where = `${name} seed ${seed} step ${i} at ${p.x},${p.y}`
        const most = p.zip || p.bub || p.tie ? 36 : 12
        if (p.high === old.high) assert.ok(Math.abs(p.x - old.x) < most && Math.abs(p.y - old.y) < most, 'jumped ' + where)
        for (let y = Math.floor((p.y - p.high + 0.5) / T); y <= Math.floor((p.y - 0.5) / T); y++)
          for (let x = Math.floor((p.x - p.half + 0.5) / T); x <= Math.floor((p.x + p.half - 0.5) / T); x++) if (typeof w.grid[y]?.[x] === 'string') assert.ok(!hard(w, x, y), 'inside a block ' + where)
        for (const c of w.crates) {
          if (c === held) continue
          for (let y = Math.floor((c.y - c.high + 0.5) / T); y <= Math.floor((c.y - 0.5) / T); y++)
            for (let x = Math.floor((c.x - c.half + 0.5) / T); x <= Math.floor((c.x + c.half - 0.5) / T); x++) if (typeof w.grid[y]?.[x] === 'string') assert.ok(!hard(w, x, y), 'crate in a block ' + where)
stuck = c.on && touch({ ...p, half: p.half - 1, high: p.high - 1 }, c) ? stuck + 1 : 0
          assert.ok(stuck < 40, 'inside a crate ' + where)
        }
      }
    }
})

test('a crate stops you from the side and moves when pushed', () => {
  const w = make('boost')
  const c = w.crates[0]
  const p = body(w, c.x - 60, c.y, true)
  const x = c.x
  for (let i = 0; i < 60; i++) {
    step(w, 1 / 120, [p])
    move(w, p, { right: true }, 1 / 120)
    assert.ok(!touch(p, c))
  }
  assert.ok(c.x > x + 20)
})

test('you sink into liquid and can jump out', () => {
  const w = make('pools')
  const p = body(w, (w.grid[10].indexOf('~') + 1.5) * T, 9 * T, true)
  for (let i = 0; i < 90; i++) move(w, p, {}, 1 / 120)
  assert.equal(p.y, 11 * T)
  assert.ok(liquid(w, Math.floor(p.x / T), 10) && p.wet)
  for (let i = 0; i < 60; i++) move(w, p, { jump: true }, 1 / 120)
  assert.ok(p.y < 10 * T)
})

test('the preview shows where the crate really lands', () => {
  for (const fast of [true, false]) {
    const w = make('boost')
    const c = w.crates[0]
    const p = body(w, c.x, c.y, true)
    Object.assign(p, { ground: true, face: -1 })
    grab(w, p)
    carry(p, c)
    const { x, y } = aim(w, p, c, fast)
    toss(w, p, c, fast)
    for (let i = 0; i < 240; i++) step(w, 1 / 120, [])
    assert.ok(Math.abs(c.x - x) < 8 && Math.abs(c.y - y) < 3, `${fast} ${c.x},${c.y} not ${x},${y}`)
  }
})

test('zero speed does not freeze the game', () => {
  const w = make('flip')
  const p = body(w, 100, 300, true)
  p.vy = -1900 / 120
  move(w, p, {}, 1 / 120)
  assert.equal(p.vy, 0)
})

test('the tram waits, moves with you and brakes', () => {
  const w = make('tram')
  const [l] = w.lifts
  const from = l.px
  for (let i = 0; i < 240; i++) step(w, 1 / 120, [])
  assert.equal(l.px, from)
  const p = body(w, from + 60, l.py, true)
  Object.assign(p, { on: l, ground: true, safe: 9 })
  const go = (keys, n) => {
    for (let i = 0; i < n; i++) {
      step(w, 1 / 120, [p])
      move(w, p, keys, 1 / 120)
    }
  }
  go({}, 120)
  assert.ok(l.px > from + 100 && Math.abs(p.x - l.px - 60) < 4)
  go({ down: true }, 5)
  const at = l.px
  go({ down: true }, 120)
  assert.ok(Math.abs(l.px - at) < 1 && p.on === l)
})

test('powers change how the player moves', () => {
  const play = (kit, press, start = [200, 480], tune = () => {}) => {
    const w = build({ parts: ['home'], jobs: [] })
    tune(w)
    const p = body(w, ...start, true)
    p.kit = kit
    p.shields = kit.shield || 0
    const seen = []
    let top = p.y
    for (let i = 0; i < 240; i++) {
      step(w, 1 / 120, [p])
      move(w, p, press(i, p), 1 / 120, (x) => seen.push(x))
      top = Math.min(top, p.y)
    }
    return { p, w, top, seen }
  }
  const hops = (i) => ({ jump: i % 60 < 30 })
  assert.equal(play({}, hops).seen.filter((x) => x === 'hop').length, 0)
  assert.ok(play({ jump: 2 }, hops).seen.filter((x) => x === 'hop').length >= 2)
  const run = () => ({ right: true })
  assert.ok(play({ speed: 2 }, run).p.x > play({}, run).p.x + 100)
  const dash = (i) => ({ right: true, dash: i === 5 })
  assert.ok(play({ dash: 3 }, dash).p.x > play({}, dash).p.x + 60)
  const wall = (w) => {
    for (let y = 3; y < 10; y++) w.grid[y][8] = '#'
  }
  assert.ok(play({}, run, [300, 480], wall).p.x < 8 * 48)
  assert.ok(play({ climb: 1 }, (i) => ({ right: true, jump: i < 20 }), [300, 480], wall).p.x > 9 * 48)
  const saw = (w) => (w.saws = [{ x: 7, y: 9.4, dx: 0, dy: 0, t: 1 }])
  assert.ok(play({}, run, [200, 480], saw).seen.includes('die'))
  const saved = play({ shield: 1 }, run, [200, 480], saw)
  assert.ok(saved.seen.includes('save') && !saved.seen.includes('die'))
})

test('bombs break walls but never the ground', () => {
  const w = build({ parts: ['home'], jobs: [] })
  for (let y = 1; y < 10; y++) w.grid[y][8] = '#'
  const gone = explode(w, 8 * 48, 440, 120)
  assert.ok(gone.length > 2)
  assert.ok(gone.every(([, y]) => y > 0 && y < 10))
  assert.equal(w.grid[9][8], '.')
  assert.equal(w.grid[10][8], '#')
})
