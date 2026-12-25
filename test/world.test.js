import assert from 'node:assert/strict'
import { test } from 'node:test'
import { T, body, build, carry, grab, hard, move, names, parts, step, toss } from '../public/world.js'

const make = (name) => Object.assign(build({ parts: ['start', name, 'exit'], jobs: [] }), { done: {} })
const floor = (w, x, y) => (hard(w, x, y) && !'~-%'.includes(w.grid[y][x])) || w.grid[y][x] === '='

test('every section fits and stands on solid ground', () => {
  for (const name of names) {
    const w = make(name)
    for (const row of parts[name].map) assert.ok(row.length <= 24, name)
    assert.equal(parts[name].map[9].length, 24, name)
    for (const t of [...w.pads, ...w.levers, ...w.springs]) assert.ok(floor(w, t.x, t.y + 1), name)
    for (const c of w.crates) assert.ok(floor(w, Math.floor(c.x / T), Math.round(c.y / T)), name)
    for (const x of [9, 10, 32]) assert.ok(floor(w, x, 10) && !hard(w, x, 9), name)
  }
})

test('a crate on every button opens the way', () => {
  for (const name of names) {
    const w = make(name)
    if (!w.crates.length || !w.pads.length) continue
    const pad = w.pads.at(-1)
    const p = body(w, w.crates[0].x, w.crates[0].y, true)
    const c = grab(w, p)
    Object.assign(p, { x: (pad.x + 0.5) * T - 36, y: (pad.y + 1) * T, ground: true })
    carry(p, c)
    toss(w, p, c)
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
