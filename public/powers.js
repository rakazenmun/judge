import { box, mix, text } from './tasks.js'
import { names } from './world.js'

// Powers
export const powers = [
  { id: 'jump', name: 'Air jump', color: '#7dffb2', note: 'Jump again in the air' },
  { id: 'dash', name: 'Long dash', color: '#37e0ff', note: 'Dash farther' },
  { id: 'speed', name: 'Speed', color: '#ffe14d', note: 'Run faster' },
  { id: 'climb', name: 'Wall run', color: '#ff9d4d', note: 'Push into a wall to run up it' },
  { id: 'slow', name: 'Slow time', color: '#b79bff', note: 'Saws, lasers and lifts slow down' },
  { id: 'bomb', name: 'Bombs', color: '#ff5f6d', note: 'Press X to blow holes in walls' },
  { id: 'magnet', name: 'Magnet', color: '#ff66f0', note: 'Gems fly to you. Each one adds a second' },
  { id: 'shield', name: 'Shield', color: '#a9c4ff', note: 'Take a hit in every room' },
]
export const power = (id) => powers.find((x) => x.id === id)
export const reach = (n) => 42 + n * 75
export const blast = (n) => 78 + n * 34
export const wait = (n) => 4 / n

// Rooms
const tricks = ['ice', 'moon', 'tiny', 'dark', 'flip']
export function deep(at, before, kit, give) {
  const old = before?.parts || []
  const bag = mix(names.filter((x) => !old.includes(x)))
  const have = mix(powers.filter((x) => kit[x.id]))
  const three = [...have.slice(0, 1), ...mix(powers.filter((x) => x !== have[0]))].slice(0, 3)
  const ids = []
  const jobs = mix(three).map((x, i) => {
    const big = i === 2
    ids.push(give(big, Math.min(2, Math.floor(at / 4)), ids))
    return { task: ids.at(-1), tier: 0, hall: 0, gift: x.id, plus: big ? 2 : 1 }
  })
  const looks = [0, 1, 2, 3, 4, 5].filter((x) => x !== before?.look)
  return {
    look: mix(looks)[0],
    rule: at > 2 && at % 3 === 2 ? mix(tricks.filter((x) => x !== before?.rule))[0] : undefined,
    parts: ['start', 'hall', ...bag.slice(0, at < 5 ? 2 : at < 10 ? 3 : 4), 'exit'],
    jobs,
  }
}
export const rush = (at, kit) => (1 + Math.min(0.6, at * 0.04)) * 0.72 ** (kit.slow || 0)

// Icons
const line = (g, width, ...dots) => {
  g.lineWidth = width
  g.beginPath()
  for (const [x, y] of dots) g.lineTo(x, y)
  g.stroke()
}
const ring = (g, x, y, r, from = 0, to = 7) => {
  g.beginPath()
  g.arc(x, y, r, from, to)
}
const icons = {
  jump(g) {
    line(g, 5, [-11, 2], [0, -10], [11, 2])
    line(g, 5, [-11, 13], [0, 1], [11, 13])
  },
  dash(g) {
    line(g, 5, [2, -10], [13, 0], [2, 10])
    line(g, 4, [-13, -6], [-2, -6])
    line(g, 4, [-9, 0], [6, 0])
    line(g, 4, [-13, 6], [-2, 6])
  },
  speed(g) {
    g.beginPath()
    for (const [x, y] of [[4, -15], [-9, 3], [-1, 3], [-4, 15], [10, -4], [2, -4]]) g.lineTo(x, y)
    g.fill()
  },
  climb(g) {
    line(g, 6, [11, -14], [11, 14])
    line(g, 4, [-3, 13], [-3, -10])
    line(g, 4, [-10, -3], [-3, -11], [4, -3])
  },
  slow(g) {
    g.lineWidth = 4
    ring(g, 0, 0, 12)
    g.stroke()
    line(g, 4, [0, -7], [0, 0], [6, 3])
  },
  bomb(g) {
    ring(g, -2, 3, 10)
    g.fill()
    line(g, 4, [5, -5], [10, -11])
    ring(g, 12, -13, 3)
    g.fill()
  },
  magnet(g) {
    g.lineWidth = 7
    ring(g, 0, 0, 9, 0, Math.PI)
    g.stroke()
    line(g, 7, [-9, 0], [-9, -11])
    line(g, 7, [9, 0], [9, -11])
  },
  shield(g) {
    g.beginPath()
    for (const [x, y] of [[0, -14], [12, -9], [10, 5], [0, 14], [-10, 5], [-12, -9]]) g.lineTo(x, y)
    g.fill()
  },
}
export function icon(g, id, x, y, size = 1) {
  g.save()
  g.translate(x, y)
  g.scale(size, size)
  g.fillStyle = g.strokeStyle = power(id).color
  g.lineCap = g.lineJoin = 'round'
  icons[id](g)
  g.restore()
}

// Screen
export function meters(g, { kit, left, at, best, ready, shields, wide }) {
  let x = 14
  for (const { id, color } of powers.filter((x) => kit[x.id])) {
    const cold = id === 'bomb' && ready < 1
    box(g, x, 52, 53, 34, 9, 'rgba(6, 10, 24, 0.82)')
    if (cold) box(g, x, 82, 53 * ready, 4, 2, color)
    g.globalAlpha = cold || (id === 'shield' && !shields) ? 0.35 : 1
    icon(g, id, x + 17, 69, 0.72)
    text(g, id === 'shield' ? shields : kit[id], x + 40, 70, 17, '#ffffff')
    g.globalAlpha = 1
    x += 58
  }
  const late = left < 30000
  const beat = late ? 1 + 0.12 * Math.max(0, Math.sin((left / 1000) * Math.PI * 2)) : 1
  const s = Math.ceil(left / 1000)
  box(g, wide / 2 - 78, 8, 156, 58, 12, 'rgba(6, 10, 24, 0.82)')
  text(g, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, wide / 2, 32, 30 * beat, late ? '#ff5f6d' : '#ffffff')
  text(g, `Room ${at + 1}${best ? `, best ${best}` : ''}`, wide / 2, 55, 13, best && at + 1 > best ? '#5dff8f' : '#c7d3f2')
}
