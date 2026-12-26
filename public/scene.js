import { aura, auraColor } from './aura.js'
import { egg, furnish } from './home.js'
import { items, wear } from './loot.js'
import { icon, power } from './powers.js'
import { box, text } from './tasks.js'
import { H, T, bubbleAt, facing, lit, needed, sawAt, tallest } from './world.js'

export const wide = 24 * T
export const tall = H * T
export const themes = [
  { name: 'Cryo lab', neon: '#37e0ff', dark: '#0a1128', deep: '#16315c', base: '#1f2f4f', edge: '#5d83b5', light: '#7f97cc', far: '#132447', mid: '#0e1a36' },
  { name: 'Greenhouse', neon: '#62ff9b', dark: '#061a1c', deep: '#15504a', base: '#1d3a38', edge: '#5fa583', light: '#7fb8a0', far: '#0e3331', mid: '#0a2527' },
  { name: 'Reactor', neon: '#ff8b3d', dark: '#1c0a16', deep: '#5a1c2a', base: '#3b2430', edge: '#b0705c', light: '#c99484', far: '#3a1424', mid: '#280e1b' },
  { name: 'Space station', neon: '#a9c4ff', dark: '#04050f', deep: '#121a3a', base: '#39415c', edge: '#c3cde6', light: '#a2acc9', far: '#1a2140', mid: '#141a30' },
  { name: 'Sewer', neon: '#c8e85a', dark: '#0a120c', deep: '#2b3d22', base: '#33382a', edge: '#8d9a5c', light: '#98a27c', far: '#1f2c1b', mid: '#151d13' },
  { name: 'Candy factory', neon: '#ff8fd0', dark: '#2a0f2e', deep: '#7a3a78', base: '#5c2f5e', edge: '#ffc4e4', light: '#d6a6cf', far: '#53265a', mid: '#3d1b44' },
]
export const tones = { hot: ['#ff6a2b', '#ffd98a', '#b3230f'], cold: ['#2fb4ff', '#d3f6ff', '#0f4fb8'], goo: ['#a6ff3d', '#efffb8', '#3f8a10'] }
export const poolTone = { '~': tones.hot, '-': tones.cold, '%': tones.goo }
const wires = ['#ffd23f', '#ff5fc8', '#8f7bff']
export const coats = ['#f4f7ff', '#ffe08a', '#a9f0c0', '#d9b8ff', '#ffb3c7', '#9fe8e4', '#ffc79a', '#c9d3e6']

// Helpers
const noise = (n) => Math.abs(Math.sin(n * 127.1 + 11.7) * 43758.5453) % 1
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) })
const glows = {}
function glow(color) {
  if (glows[color]) return glows[color]
  const c = canvas(128, 128)
  const p = c.getContext('2d')
  const fade = p.createRadialGradient(64, 64, 0, 64, 64, 64)
  fade.addColorStop(0, color)
  fade.addColorStop(0.35, color + '88')
  fade.addColorStop(0.7, color + '22')
  fade.addColorStop(1, color + '00')
  p.fillStyle = fade
  p.fillRect(0, 0, 128, 128)
  return (glows[color] = c)
}
function lamp(g, color, x, y, r, a = 1) {
  g.globalAlpha = a
  g.drawImage(glow(color), x - r, y - r, r * 2, r * 2)
  g.globalAlpha = 1
}
let beam
function cone() {
  if (beam) return beam
  beam = canvas(130, 165)
  const p = beam.getContext('2d')
  const ray = p.createLinearGradient(0, 0, 0, 165)
  ray.addColorStop(0, 'rgba(255, 244, 216, 0.2)')
  ray.addColorStop(1, 'rgba(255, 244, 216, 0)')
  shape(p, ray, [55, 0], [75, 0], [130, 165], [0, 165])
  return beam
}
function shape(g, fill, ...dots) {
  g.fillStyle = fill
  g.beginPath()
  for (const [x, y] of dots) g.lineTo(x, y)
  g.closePath()
  g.fill()
}
function line(g, color, width, ...dots) {
  g.strokeStyle = color
  g.lineWidth = width
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (const [x, y] of dots) g.lineTo(x, y)
  g.stroke()
}
function ball(g, color, x, y, r) {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
}

// Backdrop
function gear(g, color, x, y, r, turn, teeth = 10) {
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.fillStyle = color
  for (let i = 0; i < teeth; i++) {
    g.rotate((Math.PI * 2) / teeth)
    g.fillRect(-r * 0.14, -r * 1.18, r * 0.28, r * 0.4)
  }
  g.beginPath()
  g.arc(0, 0, r, 0, Math.PI * 2)
  g.closePath()
  g.moveTo(r * 0.45, 0)
  g.arc(0, 0, r * 0.45, 0, Math.PI * 2, true)
  g.fill()
  g.restore()
}
function pipe(g, color, shine, width, ...dots) {
  line(g, color, width, ...dots)
  g.save()
  g.translate(-width * 0.18, -width * 0.18)
  line(g, shine, width * 0.16, ...dots)
  g.restore()
}
function farLayer(at, scale) {
  const t = themes[at]
  const c = canvas(1536 * scale, tall * scale)
  const g = c.getContext('2d')
  g.scale(scale, scale)
  if (at === 0)
    for (let i = 0; i < 4; i++) {
      const x = 40 + i * 384
      box(g, x, 90, 250, 330, 125, t.far)
      const sky = g.createLinearGradient(0, 100, 0, 410)
      sky.addColorStop(0, '#1d4f8c')
      sky.addColorStop(1, '#0c1d42')
      box(g, x + 14, 104, 222, 302, 111, sky)
      for (let k = 0; k < 26; k++) ball(g, 'rgba(210, 240, 255, 0.7)', x + 50 + noise(k + i * 40) * 150, 150 + noise(k * 3 + i) * 200, noise(k * 7) * 1.7 + 0.4)
      shape(g, '#17386b', [x + 16, 380], [x + 70, 290], [x + 110, 340], [x + 160, 250], [x + 234, 370], [x + 200, 404], [x + 50, 404])
      shape(g, '#5f97d6', [x + 160, 250], [x + 143, 280], [x + 152, 276], [x + 160, 286], [x + 167, 276], [x + 176, 276])
      g.fillStyle = t.far
      g.fillRect(x + 119, 100, 12, 310)
      g.fillRect(x + 12, 250, 226, 10)
    }
  if (at === 1)
    for (let i = 0; i < 8; i++) {
      const x = i * 192
      g.fillStyle = 'rgba(98, 255, 190, 0.07)'
      g.fillRect(x + 12, 40, 168, 470)
      g.fillStyle = t.far
      g.fillRect(x, 0, 12, tall)
      g.fillRect(x, 200 + (i % 2) * 60, 192, 8)
      for (let k = 0; k < 7; k++) {
        const [a, b] = [x + 20 + noise(i * 9 + k) * 150, 400 + noise(i * 5 + k) * 130]
        const lean = (noise(i + k * 3) - 0.5) * 90
        g.fillStyle = k % 2 ? '#0f4039' : '#125045'
        g.beginPath()
        g.moveTo(a - 9, 576)
        g.quadraticCurveTo(a - 20 + lean * 0.2, b, a + lean, b - 180)
        g.quadraticCurveTo(a + 26 + lean * 0.4, b, a + 12, 576)
        g.fill()
      }
    }
  if (at === 2)
    for (let i = 0; i < 3; i++) {
      const x = i * 512 + 40
      box(g, x, 60, 300, 520, 40, t.far)
      const core = g.createLinearGradient(0, 100, 0, 520)
      core.addColorStop(0, '#5e1a22')
      core.addColorStop(0.55, '#ff7b32')
      core.addColorStop(1, '#6b1c22')
      box(g, x + 90, 100, 120, 420, 60, core)
      for (let k = 0; k < 9; k++) box(g, x + 70, 120 + k * 46, 160, 12, 5, t.far)
      pipe(g, '#4a1a28', '#74323a', 30, [x + 330, 0], [x + 330, 300], [x + 420, 300], [x + 420, 576])
    }
  if (at === 3) {
    for (let i = 0; i < 170; i++) ball(g, i % 7 ? '#ffffffaa' : '#a9c4ff', noise(i) * 1536, noise(i * 3) * 560, noise(i * 7) * 1.8 + 0.3)
    for (const [x, y, r, a, b] of [
      [330, 230, 120, '#4a6bd8', '#1a2560'],
      [1120, 330, 74, '#e08a5a', '#5a2438'],
    ]) {
      const ball_ = g.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r)
      ball_.addColorStop(0, a)
      ball_.addColorStop(1, b)
      ball(g, ball_, x, y, r)
    }
    g.strokeStyle = 'rgba(224, 180, 150, 0.6)'
    g.lineWidth = 9
    g.beginPath()
    g.ellipse(1120, 330, 122, 24, -0.3, 0, 7)
    g.stroke()
    for (let i = 0; i < 6; i++) box(g, i * 256, 0, 22, tall, 0, t.far)
    box(g, 0, 58, 1536, 14, 0, t.far)
    box(g, 0, 440, 1536, 22, 0, t.far)
  }
  if (at === 4)
    for (let i = 0; i < 5; i++) {
      const x = i * 307 + 30
      for (let y = 40; y < 560; y += 26) for (let k = 0; k < 6; k++) box(g, x - 30 + k * 51 + ((y / 26) % 2) * 25, y, 47, 22, 2, noise(i * 40 + y + k) < 0.5 ? '#1a2617' : '#202e1c')
      ball(g, t.far, x + 130, 300, 116)
      ball(g, '#070c08', x + 130, 300, 94)
      box(g, x + 82, 340, 96, 236, 8, '#5a7a1c')
      box(g, x + 90, 346, 14, 230, 6, '#8fb53a')
      box(g, x + 128, 352, 9, 224, 4, '#a9cf4f')
    }
  if (at === 5)
    for (let i = 0; i < 6; i++) {
      const x = i * 256 + 60
      box(g, x + 66, 250, 14, 330, 6, '#ffe9f6')
      ball(g, '#ff6fb8', x + 73, 210, 74)
      g.strokeStyle = '#ffe9f6'
      g.lineWidth = 13
      g.beginPath()
      for (let a = 0; a < 17; a += 0.2) g.lineTo(x + 73 + Math.cos(a + i) * a * 4, 210 + Math.sin(a + i) * a * 4)
      g.stroke()
      ball(g, i % 2 ? '#7a3f86' : '#8a4a94', x + 190, 520, 120)
      for (let k = 0; k < 12; k++) box(g, x + 110 + noise(k + i * 20) * 150, 420 + noise(k * 5 + i) * 90, 14, 5, 2, ['#ffe14d', '#5dffc8', '#ff6fb8', '#8fd8ff'][k % 4])
    }
  return c
}
function midLayer(at, scale) {
  const t = themes[at]
  const c = canvas(1536 * scale, tall * scale)
  const g = c.getContext('2d')
  g.scale(scale, scale)
  const shine = t.deep
  pipe(g, t.mid, shine, 34, [-40, 92], [420, 92], [420, 170], [900, 170], [900, 92], [1580, 92])
  pipe(g, t.mid, shine, 18, [-40, 130], [380, 130], [380, 208], [940, 208], [940, 130], [1580, 130])
  for (let i = 0; i < 6; i++) {
    const x = 90 + i * 256
    if (i % 3 === 0) {
      box(g, x, 230, 120, 280, 20, t.mid)
      const liquid = g.createLinearGradient(0, 260, 0, 480)
      liquid.addColorStop(0, t.neon + '22')
      liquid.addColorStop(1, t.neon + '77')
      box(g, x + 14, 256, 92, 220, 14, liquid)
      g.fillStyle = t.dark + 'aa'
      g.beginPath()
      g.ellipse(x + 60, 350, 24, 32, 0, 0, 7)
      g.ellipse(x + 60, 408, 17, 34, 0, 0, 7)
      g.fill()
      ball(g, t.neon, x + 53, 346, 3)
      ball(g, t.neon, x + 68, 346, 3)
      box(g, x + 22, 262, 10, 200, 5, 'rgba(255, 255, 255, 0.18)')
    } else if (i % 3 === 1) {
      box(g, x, 270, 150, 240, 8, t.mid)
      for (let k = 0; k < 6; k++) {
        box(g, x + 14, 286 + k * 36, 122, 26, 4, t.dark)
        for (let n = 0; n < 7; n++) box(g, x + 22 + n * 15, 295 + k * 36, 8, 8, 2, noise(i * 50 + k * 9 + n) < 0.45 ? t.neon + 'aa' : t.deep)
      }
    } else {
      g.fillStyle = t.mid
      g.fillRect(x + 56, 0, 14, 260)
      gear(g, t.mid, x + 63, 330, 70, i, 12)
    }
  }
  if (at === 1)
    for (let i = 0; i < 22; i++) {
      const x = noise(i * 3) * 1536
      const long = 60 + noise(i) * 190
      line(g, '#0f4a38', 4, [x, 0], [x + 6, long * 0.5], [x - 3, long])
      for (let k = 1; k < 6; k++) shape(g, k % 2 ? '#1a6a4c' : '#135540', [x, (long * k) / 6], [x + (k % 2 ? 20 : -20), (long * k) / 6 + 8], [x + (k % 2 ? 6 : -6), (long * k) / 6 + 16])
    }
  return c
}

// Tiles
const metal = '#i<>f{}'
function drawPart(w, part, at, scale) {
  const t = themes[at]
  const pad = 1
  const c = canvas((part.w + pad * 2) * T * scale, tall * scale)
  const g = c.getContext('2d')
  g.scale(scale, scale)
  g.translate((pad - part.x) * T, 0)
  const is = (x, y) => y < 0 || y >= H || x < 0 || x >= w.wide || (typeof w.grid[y][x] === 'string' && (metal + '~-%!^').includes(w.grid[y][x]))
  for (let y = 0; y < H; y++)
    for (let x = part.x; x < part.x + part.w; x++) {
      const c = w.grid[y][x]
      const [a, b] = [x * T, y * T]
      if (c === '=') {
        box(g, a, b, T, 13, 3, t.edge)
        box(g, a, b + 5, T, 8, 3, t.base)
        shape(g, t.base, [a + 6, b + 13], [a + 14, b + 13], [a + 10, b + 21])
        shape(g, t.base, [a + 34, b + 13], [a + 42, b + 13], [a + 38, b + 21])
        continue
      }
      if (c === 'h') {
        box(g, a + 8, b, 5, T, 0, t.edge)
        box(g, a + 35, b, 5, T, 0, t.edge)
        for (let i = 0; i < 4; i++) box(g, a + 8, b + 3 + i * 12, 32, 4, 1, '#c9d3e8')
        continue
      }
      if (typeof c !== 'string' || !(metal + '!^').includes(c)) {
        if (typeof c === 'string' && '~-%'.includes(c)) {
          box(g, a, b + 10, T, T - 10, 0, t.dark)
          if (!'~-%'.includes(w.grid[y][x - 1])) box(g, a - 5, b, 9, T, 3, t.edge)
          if (!'~-%'.includes(w.grid[y][x + 1])) box(g, a + T - 4, b, 9, T, 3, t.edge)
        }
        continue
      }
      const open = { up: !is(x, y - 1), down: !is(x, y + 1), left: !is(x - 1, y), right: !is(x + 1, y) }
      const n = noise(x * 13 + y * 71 + at * 7)
      const fade = g.createLinearGradient(0, b, 0, b + T)
      fade.addColorStop(0, t.base)
      fade.addColorStop(1, open.down ? t.dark : t.base)
      g.fillStyle = fade
      g.fillRect(a, b, T + 0.5, T + 0.5)
      g.fillStyle = n < 0.5 ? 'rgba(255, 255, 255, 0.035)' : 'rgba(0, 0, 0, 0.1)'
      g.fillRect(a + 2, b + 2, T - 4, T - 4)
      g.fillStyle = 'rgba(0, 0, 0, 0.32)'
      g.fillRect(a, b, 1.5, T)
      g.fillRect(a, b, T, 1.5)
      if (n > 0.86) for (let i = 0; i < 4; i++) box(g, a + 10, b + 12 + i * 8, 28, 4, 2, 'rgba(0, 0, 0, 0.45)')
      else if (n > 0.74) {
        box(g, a + 8, b + 8, 32, 32, 4, 'rgba(0, 0, 0, 0.25)')
        for (const [i, j] of [[12, 12], [34, 12], [12, 34], [34, 34]]) ball(g, t.edge + '99', a + i + 1, b + j + 1, 2)
      } else if (n < 0.08) {
        g.save()
        g.beginPath()
        g.rect(a + 4, b + 17, 40, 14)
        g.clip()
        g.fillStyle = '#d8a628'
        g.fillRect(a, b + 17, T, 14)
        for (let i = -1; i < 4; i++) shape(g, '#1a1a22', [a + i * 16, b + 31], [a + i * 16 + 8, b + 31], [a + i * 16 + 20, b + 17], [a + i * 16 + 12, b + 17])
        g.restore()
      }
      if (open.left) {
        g.fillStyle = t.edge
        g.fillRect(a, b, 4, T)
      }
      if (open.right) {
        g.fillStyle = 'rgba(0, 0, 0, 0.4)'
        g.fillRect(a + T - 5, b, 5, T)
      }
      if (open.down) {
        g.fillStyle = 'rgba(0, 0, 0, 0.55)'
        g.fillRect(a, b + T - 7, T, 7)
        if (n > 0.6 && y < 9) line(g, t.mid, 4, [a + 6, b + T], [a + 24, b + T + 14 + n * 14], [a + 44, b + T])
      }
      if (open.up && c !== 'i' && c !== '<' && c !== '>') {
        g.fillStyle = t.edge
        g.fillRect(a, b, T, 8)
        g.fillStyle = 'rgba(255, 255, 255, 0.4)'
        g.fillRect(a, b, T, 2)
        g.fillStyle = 'rgba(0, 0, 0, 0.35)'
        g.fillRect(a, b + 8, T, 4)
        if (at === 5)
          for (let i = 0; i < 4; i++) box(g, a + i * 12, b - 3, 12.5, 12 + noise(x * 17 + i) * 15, 6, '#fff0fa')
        if (at === 4 && n > 0.4) for (let i = 0; i < 3; i++) box(g, a + 4 + i * 15, b + 2, 7, 10 + noise(x * 7 + i) * 24, 4, '#a9cf4f')
        if (at === 3) box(g, a + 4, b + 10, T - 8, 3, 1, '#a9c4ff88')
        if (at === 1)
          for (let i = 0; i < 6; i++) {
            const k = noise(x * 31 + i)
            shape(g, k > 0.5 ? '#4fc476' : '#2f8f5a', [a + i * 8, b + 3], [a + i * 8 + 4 + (k - 0.5) * 10, b - 5 - k * 8], [a + i * 8 + 8, b + 3])
            if (k > 0.6) line(g, '#2f8f5a', 3, [a + i * 8 + 4, b + 4], [a + i * 8 + 4, b + 10 + k * 14])
          }
      }
      if (c === 'i') {
        const ice = g.createLinearGradient(0, b, 0, b + T)
        ice.addColorStop(0, '#dff8ff')
        ice.addColorStop(0.3, '#7fd0f5')
        ice.addColorStop(1, '#2c6fa8')
        g.fillStyle = ice
        g.fillRect(a, b, T + 0.5, T)
        line(g, 'rgba(255, 255, 255, 0.75)', 2, [a + 8, b + 30], [a + 22, b + 12])
        line(g, 'rgba(255, 255, 255, 0.4)', 2, [a + 20, b + 38], [a + 38, b + 14])
      }
      if (c === 'f') {
        box(g, a + 3, b, T - 6, 16, 3, t.dark)
        for (let i = 0; i < 5; i++) box(g, a + 7 + i * 7.5, b + 2, 4, 12, 1, t.edge)
      }
      if ('!^'.includes(c)) {
        box(g, a + 10, b + 20, 28, 28, 5, '#11131f')
        box(g, a + 14, b + 24, 20, 20, 4, '#5a2030')
      }
    }
  for (let x = part.x + 3; x < part.x + part.w - 1; x += 8) {
    let y = 1
    while (y < H && is(x, y)) y++
    if (y > 5) continue
    box(g, x * T - 2, y * T, 52, 7, 3, '#11131f')
    box(g, x * T + 4, y * T + 5, 40, 5, 2, '#fff')
    part.lamps.push([x * T + 24, y * T + 8])
  }
  return c
}
let kept
let backs = {}
export function prepare(w, at, scale) {
  if (kept?.w === w && kept.scale === scale) return kept
  for (const p of w.parts) p.lamps = []
  const edge = canvas(192, 96)
  const e = edge.getContext('2d')
  e.scale(1 / 6, 1 / 6)
  const ring = e.createRadialGradient(wide / 2, tall / 2, 330, wide / 2, tall / 2, 760)
  ring.addColorStop(0, 'rgba(2, 4, 14, 0)')
  ring.addColorStop(1, 'rgba(2, 4, 14, 0.7)')
  e.fillStyle = ring
  e.fillRect(0, 0, wide, tall)
  kept = { w, at, scale, edge, far: (backs[at + ' ' + scale] ||= [farLayer(at, Math.min(1, scale)), midLayer(at, Math.min(1, scale))])[0], mid: backs[at + ' ' + scale][1], parts: [] }
  return kept
}

// Sparks
let bits = []
export function redraw(w, from, to) {
  w.parts.forEach((p, i) => {
    if (p.x > to + 1 || p.x + p.w < from - 1) return
    p.lamps = []
    delete kept?.parts[i]
  })
}
export function burst(x, y, colors, count, o = {}) {
  const { speed = 260, up = 120, life = 0.9, size = 5, drop = 700, spread = 0 } = o
  for (let i = 0; i < count; i++) {
    const a = Math.random() * 7
    const s = speed * (0.25 + Math.random() * 0.75)
    const long = life * (0.5 + Math.random() * 0.5)
    bits.push({ x: x + (Math.random() - 0.5) * spread, y, dx: Math.cos(a) * s, dy: Math.sin(a) * s - up, life: long, all: long, size: size * (0.5 + Math.random()), drop, color: colors[i % colors.length] })
  }
}
function sparks(g, dt) {
  bits = bits.filter((b) => (b.life -= dt) > 0).slice(-700)
  g.globalCompositeOperation = 'lighter'
  for (const b of bits) {
    b.dy += b.drop * dt
    b.dx *= 1 - dt * 1.5
    b.x += b.dx * dt
    b.y += b.dy * dt
    const k = b.life / b.all
    lamp(g, b.color, b.x, b.y, b.size * 2.6 * k, 0.55)
    g.globalAlpha = k
    ball(g, b.color, b.x, b.y, b.size * k * 0.7)
  }
  g.globalAlpha = 1
  g.globalCompositeOperation = 'source-over'
}

// Props
function pools(g, w, cam, now, people) {
  for (let y = 0; y < H; y++)
    for (let x = Math.max(0, Math.floor(cam / T) - 1); x < Math.min(w.wide, cam / T + 25); x++) {
      const c = w.grid[y][x]
      if (typeof c !== 'string' || !'~-%'.includes(c) || w.grid[y][x - 1] === c) continue
      let n = 1
      while (w.grid[y][x + n] === c) n++
      const [main, bright, deep] = poolTone[c]
      const over = y < 9 && w.grid[y + 1][x] === '.'
      const [a, b, long] = [x * T + 3, y * T + 10, n * T - 6]
      if (people && !people.some((p) => p.x > a - 30 && p.x < a + long + 30 && p.y > b && p.y < b + 60)) continue
      g.save()
      if (over) {
        g.translate(0, (2 * y + 1) * T)
        g.scale(1, -1)
      }
      const high = (i) => Math.sin(i / 17 + now / 420) * 2.4 + Math.sin(i / 7 - now / 260) * 1.3
      const fade = g.createLinearGradient(0, b - 4, 0, b + 38)
      fade.addColorStop(0, bright)
      fade.addColorStop(0.16, main)
      fade.addColorStop(1, deep)
      g.fillStyle = fade
      g.globalAlpha = people ? 0.55 : 1
      g.beginPath()
      g.moveTo(a, b + 38)
      for (let i = 0; i <= long; i += 6) g.lineTo(a + i, b + high(i + a))
      g.lineTo(a + long, b + 38)
      g.fill()
      g.strokeStyle = '#ffffffcc'
      g.lineWidth = 2
      g.beginPath()
      for (let i = 0; i <= long; i += 6) g.lineTo(a + i, b + high(i + a))
      g.stroke()
      g.globalAlpha = 1
      if (people) {
        g.restore()
        continue
      }
      lamp(g, main, a + long / 2, b + 6, long * 0.5 + 40, 0.25)
      for (let i = 0; i < n * 3; i++) {
        const t = (now / (1300 + noise(i + x) * 1500) + noise(i * 7 + x)) % 1
        const px = a + noise(i * 3 + x * 5) * long
        g.globalAlpha = 1 - t
        if (c === '~') ball(g, i % 2 ? '#ffb347' : '#ff7a2e', px + Math.sin(now / 300 + i) * 8, b - t * 62, 3 * (1 - t) + 0.6)
        if (c === '-') ball(g, '#e8fbff', px + Math.sin(now / 500 + i) * 5, b - t * 34, 1.8)
        if (c === '%') {
          g.strokeStyle = bright
          g.lineWidth = 1.6
          g.beginPath()
          g.arc(px, b + 24 - t * 26, 2 + t * 4, 0, 7)
          g.stroke()
        }
      }
      g.globalAlpha = 1
      g.restore()
    }
}
const nearby = (cam, x, gap = 300) => x > cam - gap && x < cam + wide + gap
function gate(g, x, y, open, color, now) {
  const shift = open * 44
  g.save()
  g.beginPath()
  g.rect(x, y - 2, T, T + 4)
  g.clip()
  const fade = g.createLinearGradient(x, 0, x + T, 0)
  fade.addColorStop(0, '#2b3350')
  fade.addColorStop(0.5, '#76839f')
  fade.addColorStop(1, '#2b3350')
  for (const [a, b] of [[x - shift / 2, 0], [x + T / 2 + shift / 2, 1]]) {
    box(g, a + (b ? 0 : 4), y, T / 2 - 4, T, 0, fade)
    box(g, a + (b ? 2 : T / 2 - 6), y + 6, 4, T - 12, 2, color)
  }
  g.restore()
  if (open < 0.5) lamp(g, color, x + T / 2, y + T / 2, 34, 0.35 + Math.sin(now / 300) * 0.08)
}
function solids(g, w, cam, now, t) {
  for (let y = 0; y < H; y++)
    for (let x = Math.max(0, Math.floor(cam / T) - 15); x < Math.min(w.wide, cam / T + 25); x++) {
      const c = w.grid[y][x]
      const [a, b] = [x * T, y * T]
      if (c.c === 'U') gate(g, a, b, (w.slide[x * 99 + y] = Math.max(0, Math.min(1, (w.slide[x * 99 + y] || 0) + (w.on[c.wire] ? 0.09 : -0.09)))), wires[c.wire % 3], now)
      if (c.c === 'J') gate(g, a, b, (w.slide[x * 99 + y] = Math.max(0, Math.min(1, (w.slide[x * 99 + y] || 0) + (w.done[c.job?.task] !== undefined ? 0.06 : -0.06)))), w.done[c.job?.task] !== undefined ? '#5dff8f' : c.job?.extra ? '#c45cff' : '#ff4d5e', now)
      if (c.c === 'P' && y === 9 && !(c.x % 2)) {
        const i = (c.x - 8) >> 1
        const s = c.show
        s.now ||= [...(s.tall || [])]
        s.now[i] += ((s.tall?.[i] || 0) - s.now[i]) * 0.09
        const high = s.now[i] * T
        const color = ['#37e0ff', '#5dff8f', '#ffd23f', '#ff5fc8'][i]
        const body = g.createLinearGradient(a, 0, a + 96, 0)
        body.addColorStop(0, '#46527a')
        body.addColorStop(0.5, '#8b99bd')
        body.addColorStop(1, '#2f395c')
        box(g, a + 2, 10 * T - high, 92, high, 6, body)
        box(g, a + 2, 10 * T - high, 92, 9, 4, color)
        lamp(g, color, a + 48, 10 * T - high, 70, 0.35)
        text(g, (s.tall?.[i] || 0) + '', a + 48, 10 * T - high + 32, 26, '#ffffff')
      }
      if (c.c === 'K') {
        const on = c.x - 6 < (c.show.built || 0)
        c.grow = (c.grow || 0) + ((on ? 1 : 0) - (c.grow || 0)) * (0.05 + 0.02 * (20 - c.x))
        if (c.grow > 0.02) {
          box(g, a + 1, b - (1 - c.grow) * 60, T - 2, 14, 3, '#d9a05b')
          box(g, a + 1, b - (1 - c.grow) * 60, T - 2, 4, 2, '#ffe0a0')
        }
        if (!on) box(g, a + 8, b + 5, 32, 2, 1, 'rgba(255, 224, 160, 0.35)')
      }
      if (c.c === 'Q' && c.x === 6) {
        const s = c.show
        s.low = (s.low || 0) + ((s.drained || 0) - (s.low || 0)) * 0.03
        const top = b + 10 + s.low * 38
        box(g, a, b, 14 * T, T, 0, t.dark)
        if (s.low < 0.98) {
          const goo = g.createLinearGradient(0, top, 0, b + T)
          goo.addColorStop(0, '#efffb8')
          goo.addColorStop(0.2, '#a6ff3d')
          goo.addColorStop(1, '#3f8a10')
          g.fillStyle = goo
          g.beginPath()
          g.moveTo(a, b + T)
          for (let i = 0; i <= 14 * T; i += 8) g.lineTo(a + i, top + Math.sin(i / 17 + now / 420) * 2.4)
          g.lineTo(a + 14 * T, b + T)
          g.fill()
          lamp(g, '#a6ff3d', a + 7 * T, b, 300, 0.25 * (1 - s.low))
        }
      }
      if (c.c === 'D') gate(g, a, b, (w.slide[x * 99 + y] = Math.max(0, Math.min(1, (w.slide[x * 99 + y] || 0) + (w.open[c.wire] ? 0.06 : -0.06)))), w.open[c.wire] ? '#5dff8f' : '#ff4d5e', now)
      if (c.c === 'X') {
        const color = wires[c.wire % 3]
        if (w.on[c.wire]) {
          box(g, a, b, T + 0.5, 12, 0, color)
          box(g, a, b + 2, T + 0.5, 4, 0, '#fff')
          lamp(g, color, a + 24, b + 8, 42, 0.3)
        } else {
          g.globalAlpha = 0.4
          box(g, a + 5, b + 4, 14, 3, 1, color)
          box(g, a + 29, b + 4, 14, 3, 1, color)
          g.globalAlpha = 1
        }
      }
      if (c === '{' || c === '}') {
        const way = c === '}' ? 1 : -1
        box(g, a, b, T + 0.5, 12, 0, '#3a0f33')
        for (let i = 0; i < 2; i++) {
          const k = (now / 160 + i) % 2
          g.globalAlpha = 1 - Math.abs(k - 1) * 0.6
          line(g, '#ff5fc8', 5, [a + 12 + i * 24 - 5 * way, b + 1], [a + 12 + i * 24 + 5 * way, b + 6], [a + 12 + i * 24 - 5 * way, b + 11])
        }
        g.globalAlpha = 1
        lamp(g, '#ff5fc8', a + 24, b, 40, 0.3)
      }
      if (c === '<' || c === '>') {
        const way = c === '>' ? 1 : -1
        box(g, a, b, T + 0.5, 16, 0, '#171a2b')
        g.save()
        g.beginPath()
        g.rect(a, b, T + 0.5, 16)
        g.clip()
        for (let i = -1; i < 3; i++) {
          const k = a + i * 24 + (((now / 7) * way) % 24)
          line(g, '#ffd23f', 4, [k + 8 - 4 * way, b + 3], [k + 8 + 4 * way, b + 8], [k + 8 - 4 * way, b + 13])
        }
        g.restore()
      }
    }
}
function saw(g, x, y, now) {
  g.save()
  g.translate(x, y)
  g.rotate(now / 90)
  g.fillStyle = '#c9d3e8'
  g.beginPath()
  for (let i = 0; i < 24; i++) {
    const r = i % 2 ? 21 : 30
    g.lineTo(Math.cos((i / 24) * Math.PI * 2) * r, Math.sin(((i + (i % 2 ? 0 : 0.5)) / 24) * Math.PI * 2) * r)
  }
  g.fill()
  ball(g, '#8a96b3', 0, 0, 17)
  ball(g, '#ff4d5e', 0, 0, 8)
  line(g, '#5c6785', 3, [-13, 0], [-9, 0])
  line(g, '#5c6785', 3, [9, 0], [13, 0])
  g.restore()
}
function gem(g, x, y, now, seed) {
  const up = Math.sin(now / 380 + seed) * 5
  const turn = Math.cos(now / 520 + seed)
  const r = 11 * Math.max(0.25, Math.abs(turn))
  lamp(g, '#ff66f0', x, y + up, 34, 0.5)
  shape(g, '#ff66f0', [x - r, y - 3 + up], [x - r * 0.5, y - 11 + up], [x + r * 0.5, y - 11 + up], [x + r, y - 3 + up], [x, y + 13 + up])
  shape(g, '#ffd0fb', [x - r, y - 3 + up], [x - r * 0.5, y - 11 + up], [x, y - 3 + up])
  shape(g, '#ffffff', [x - r * 0.5, y - 11 + up], [x + r * 0.5, y - 11 + up], [x, y - 3 + up])
  shape(g, '#c42fd0', [x + r, y - 3 + up], [x, y - 3 + up], [x, y + 13 + up])
}
function prize(g, x, y, now) {
  lamp(g, '#ffd23f', x, y, 110, 0.7)
  g.save()
  g.translate(x, y + Math.sin(now / 400) * 5)
  for (let i = 0; i < 10; i++) {
    g.rotate((Math.PI * 2) / 10)
    shape(g, i % 2 ? '#ffe48a55' : '#ffffff44', [-5, 0], [0, -58 - Math.sin(now / 200 + i) * 8], [5, 0])
  }
  g.scale(1.9, 1.9)
  shape(g, '#ffd23f', [-11, -3], [-5.5, -11], [5.5, -11], [11, -3], [0, 13])
  shape(g, '#fff6c8', [-11, -3], [-5.5, -11], [0, -3])
  shape(g, '#ffffff', [-5.5, -11], [5.5, -11], [0, -3])
  shape(g, '#d99a00', [11, -3], [0, -3], [0, 13])
  g.restore()
}
function crate(g, c, now) {
  const [x, y] = [c.x, c.y]
  const fade = g.createLinearGradient(0, y - 42, 0, y)
  fade.addColorStop(0, '#e8b064')
  fade.addColorStop(1, '#8f5a2a')
  box(g, x - 21, y - 42, 42, 42, 5, '#5a3517')
  box(g, x - 18, y - 39, 36, 36, 3, fade)
  line(g, '#5a3517', 5, [x - 14, y - 35], [x + 14, y - 7])
  line(g, '#5a3517', 5, [x + 14, y - 35], [x - 14, y - 7])
  for (const [a, b] of [[-17, -38], [17, -38], [-17, -4], [17, -4]]) ball(g, '#ffe0a0', x + a, y + b, 2.6)
  g.globalAlpha = 0.5 + Math.sin(now / 250) * 0.3
  box(g, x - 21, y - 42, 42, 3, 2, '#ffe9b8')
  g.globalAlpha = 1
}
function lift(g, l, t, now) {
  const long = l.w * T
  box(g, l.px, l.py, long, 16, 6, t.edge)
  box(g, l.px, l.py, long, 3, 2, '#ffffffaa')
  box(g, l.px + 5, l.py + 8, long - 10, 6, 3, t.dark)
  if (l.ride) {
    const way = l.idle ? '#8a96b3' : '#5dff8f'
    for (let i = 0; i < 3; i++) line(g, way, 3, [l.px + long / 2 - 18 + i * 14, l.py + 8], [l.px + long / 2 - 13 + i * 14, l.py + 11], [l.px + long / 2 - 18 + i * 14, l.py + 14])
  }
  for (const x of [l.px + 26, l.px + long - 26]) {
    box(g, x - 9, l.py + 14, 18, 8, 3, '#2b3350')
    const long = 14 + Math.sin(now / 40 + x) * 5
    shape(g, t.neon, [x - 7, l.py + 22], [x + 7, l.py + 22], [x, l.py + 22 + long])
    shape(g, '#fff', [x - 3, l.py + 22], [x + 3, l.py + 22], [x, l.py + 22 + long * 0.5])
    lamp(g, t.neon, x, l.py + 26, 30, 0.45)
  }
}
function terminal(g, j, done, near, name, now, t) {
  const x = (j.x + 1) * T
  const y = (j.y + 1) * T
  const gift = j.gift && power(j.gift)
  const color = j.shut ? '#56607f' : done ? '#5dff8f' : gift ? gift.color : t.neon
  box(g, x - 34, y - 12, 68, 12, 4, '#2b3350')
  shape(g, '#3d486b', [x - 26, y - 12], [x + 26, y - 12], [x + 20, y - 44], [x - 20, y - 44])
  box(g, x - 24, y - 48, 48, 8, 3, '#76839f')
  box(g, x - 14, y - 46, 28, 3, 1, color)
  const up = Math.sin(now / 600 + j.x) * 3
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = 0.16
  shape(g, color, [x - 12, y - 46], [x + 12, y - 46], [x + 62, y - 74 + up], [x - 62, y - 74 + up])
  g.globalAlpha = 0.24
  box(g, x - 62, y - 158 + up, 124, 84, 7, color)
  g.globalAlpha = 1
  g.globalCompositeOperation = 'source-over'
  g.strokeStyle = color
  g.lineWidth = near ? 3 : 1.6
  g.strokeRect(x - 62, y - 158 + up, 124, 84)
  if (done) {
    line(g, color, 8, [x - 20, y - 116 + up], [x - 5, y - 101 + up], [x + 24, y - 134 + up])
  } else if (gift) {
    g.globalAlpha = j.shut ? 0.25 : 1
    icon(g, j.gift, x - 18, y - 117 + up, near ? 1.7 : 1.5)
    text(g, '+' + j.plus, x + 34, y - 115 + up, 30, '#ffffff')
    g.globalAlpha = 1
  } else {
    g.save()
    g.beginPath()
    g.rect(x - 58, y - 154 + up, 116, 76)
    g.clip()
    const roll = now / 70
    for (let i = 0; i < 9; i++) {
      const row = i + Math.floor(roll / 11)
      const at = noise(row * 5) * 26
      g.globalAlpha = 0.85
      box(g, x - 52 + at, y - 154 + up + i * 11 - (roll % 11), 18 + noise(row) * 40, 4, 2, row % 3 ? color : '#fff')
    }
    g.restore()
    g.globalAlpha = 1
  }
  lamp(g, color, x, y - 110 + up, 110, near ? 0.4 : 0.22)
  if (j.shut) return
  const sign = gift ? (near ? gift.note : j.plus > 1 ? 'Code' : 'Puzzle') : j.sign
  if (sign) text(g, sign, x, y - 206 + up, 13, j.extra ? '#e0b0ff' : '#ffd23f')
  const label = gift ? gift.name : name
  const s = done ? name : near ? 'E   ' + label : label
  g.font = 'bold 15px Arial, sans-serif'
  const long = g.measureText(s).width + 22
  box(g, x - long / 2, y - 192 + up, long, 25, 7, near ? color : 'rgba(6, 10, 24, 0.85)')
  text(g, s, x, y - 179 + up, 15, near ? '#071018' : '#fff')
}
function portal(g, x, y, now, open, t) {
  const color = open ? '#5dff8f' : t.neon
  box(g, x - 62, y - 150, 124, 150, 20, '#2b3350')
  box(g, x - 52, y - 140, 104, 140, 16, '#090c1c')
  g.save()
  g.beginPath()
  g.rect(x - 50, y - 138, 100, 138)
  g.clip()
  for (let i = 0; i < 9; i++) {
    const k = (now / 1500 + i / 9) % 1
    g.globalAlpha = Math.sin(k * Math.PI)
    g.strokeStyle = i % 2 ? color : '#ffffff'
    g.lineWidth = 5 * (1 - k) + 1
    g.beginPath()
    g.ellipse(x, y - 68, 74 * (1 - k), 92 * (1 - k), now / 900 + i, 0, 5)
    g.stroke()
  }
  g.restore()
  g.globalAlpha = 1
  lamp(g, color, x, y - 70, 170, 0.55)
  box(g, x - 34, y - 180, 68, 22, 5, color)
  text(g, 'EXIT', x, y - 168, 14, '#071018')
}

const rims = [
  ['#c45cff', '#f0d0ff'],
  ['#3dffb0', '#d6ffec'],
  ['#ffcf3d', '#fff3c8'],
]
function hole(g, o, now) {
  const [main, bright] = rims[o.pair]
  const [x, y] = [o.wall, o.low - 48]
  lamp(g, main, x, y, 92, 0.6)
  g.save()
  g.translate(x, y)
  g.fillStyle = '#0a0616'
  g.beginPath()
  g.ellipse(o.face * 3, 0, 15, 46, 0, 0, 7)
  g.fill()
  for (let i = 0; i < 4; i++) {
    const k = (now / 900 + i / 4) % 1
    g.globalAlpha = 1 - k
    g.strokeStyle = i % 2 ? main : bright
    g.lineWidth = 3
    g.beginPath()
    g.ellipse(o.face * 3, 0, 15 * (1 - k), 46 * (1 - k), 0, 0, 7)
    g.stroke()
  }
  g.globalAlpha = 1
  g.strokeStyle = main
  g.lineWidth = 5
  g.beginPath()
  g.ellipse(o.face * 3, 0, 15, 46, 0, 0, 7)
  g.stroke()
  g.restore()
}
function field(g, [a, b], now) {
  const fade = g.createLinearGradient(0, T, 0, 10 * T)
  fade.addColorStop(0, 'rgba(190, 120, 255, 0.3)')
  fade.addColorStop(1, 'rgba(190, 120, 255, 0.06)')
  g.fillStyle = fade
  g.fillRect(a, T, b - a, 9 * T)
  for (let x = a + 24; x < b; x += 48)
    for (let i = 0; i < 3; i++) {
      const k = (now / 1700 + i / 3 + noise(x)) % 1
      const y = 10 * T - k * 9 * T
      g.globalAlpha = Math.sin(k * Math.PI) * 0.5
      line(g, '#d9b0ff', 3, [x - 7, y + 7], [x, y], [x + 7, y + 7])
    }
  g.globalAlpha = 1
  for (const x of [a, b]) {
    box(g, x - 1.5, T, 3, 9 * T, 0, 'rgba(217, 176, 255, 0.55)')
    lamp(g, '#c45cff', x, 5 * T, 60, 0.3)
  }
}
function moon(g, [a, b], now) {
  const fade = g.createLinearGradient(0, T, 0, 10 * T)
  fade.addColorStop(0, 'rgba(120, 200, 255, 0.2)')
  fade.addColorStop(1, 'rgba(120, 200, 255, 0.05)')
  g.fillStyle = fade
  g.fillRect(a, T, b - a, 9 * T)
  for (let i = 0; i < 26; i++) {
    const x = a + noise(i * 3) * (b - a)
    const y = T + ((noise(i) * 400 + now / (60 + noise(i * 7) * 70)) % 420)
    g.globalAlpha = 0.35 + Math.sin(now / 500 + i) * 0.25
    ball(g, '#d3f0ff', x + Math.sin(now / 900 + i) * 14, 10 * T - y + T, 1.5 + noise(i * 5) * 3)
  }
  g.globalAlpha = 1
}
function toys(g, w, cam, now, me) {
  for (const z of w.zips) {
    line(g, '#11162c', 6, z.a, z.b)
    line(g, '#c9d3e8', 2.5, z.a, z.b)
    for (const [x, y] of [z.a, z.b]) {
      ball(g, '#3d486b', x, y, 9)
      ball(g, '#ffd23f', x, y, 4)
    }
  }
  for (const o of w.ropes) {
    const on = me?.tie && !me.tie.hook && me.tie.x === o.x && me.tie.y === o.y
    const sway = Math.sin(now / 700 + o.x) * 5
    const end = [o.x + sway, o.y + o.long]
    const dots = on ? [[o.x, o.y], [me.x, me.y - me.high + 6], [me.x - me.vx * 0.04, me.y - me.high + 6 + Math.max(0, o.long - me.tie.long)]] : [[o.x, o.y], [o.x + sway * 0.4, o.y + o.long * 0.5], end]
    line(g, '#5a3a1a', 8, ...dots)
    line(g, '#d9a05b', 4, ...dots)
    ball(g, '#d9a05b', ...dots.at(-1), 7)
    box(g, o.x - 12, o.y - 4, 24, 9, 3, '#3d486b')
  }
  for (const h of w.hooks) {
    if (!nearby(cam, h.x)) continue
    const near = me && Math.hypot(h.x - me.x, h.y - me.y + 46) < 280
    lamp(g, '#5dff8f', h.x, h.y, near ? 54 : 30, near ? 0.7 : 0.35)
    g.strokeStyle = near ? '#5dff8f' : '#8fb0a0'
    g.lineWidth = 5
    g.beginPath()
    g.arc(h.x, h.y, 12 + (near ? Math.sin(now / 140) * 2 : 0), 0, 7)
    g.stroke()
    box(g, h.x - 3, h.y - 34, 6, 22, 1, '#3d486b')
  }
  if (me?.tie?.hook) {
    line(g, '#5dff8f', 5, [me.tie.x, me.tie.y], [me.x, me.y - me.high + 6])
    line(g, '#ffffff', 1.8, [me.tie.x, me.tie.y], [me.x, me.y - me.high + 6])
  }
  for (const c of w.cannons) {
    if (!nearby(cam, c.x)) continue
    const kick = Math.max(0, 1 - (w.time - c.hit) * 4) * 14
    const load = me?.gun?.c === c ? Math.sin(now / 25) * 2 : 0
    g.save()
    g.translate(c.x + load, 10 * T - 26)
    g.rotate(Math.atan2(c.vy, c.vx))
    box(g, -26 - kick, -25, 74, 50, 14, '#3d486b')
    box(g, 38 - kick, -29, 14, 58, 5, '#76839f')
    box(g, -14 - kick, -25, 8, 50, 1, '#ff8b3d')
    g.restore()
    ball(g, '#2b3350', c.x, 10 * T - 14, 16)
    ball(g, '#ffb02e', c.x, 10 * T - 14, 6)
  }
  for (const o of w.orbs) {
    if (!nearby(cam, o.x)) continue
    const k = Math.min(1, (w.time - o.hit) / 1.2)
    const r = 15 * k + Math.sin(now / 200 + o.x) * 1.5
    lamp(g, '#ffe14d', o.x, o.y, 52 * k + 8, 0.6 * k + 0.1)
    g.globalAlpha = 0.3 + k * 0.7
    ball(g, '#ffe14d', o.x, o.y, Math.max(3, r))
    ball(g, '#fffbe0', o.x - 3, o.y - 3, Math.max(1, r * 0.5))
    g.globalAlpha = 1
    g.strokeStyle = '#ffe14d'
    g.lineWidth = 2
    g.beginPath()
    g.arc(o.x, o.y, 23, now / 300, now / 300 + 4.4 * k)
    g.stroke()
  }
  for (const b of w.bubbles)
    for (const i of [0, 1]) {
      const y = bubbleAt(w, b, i)
      const r = 31 + Math.sin(now / 260 + i * 2) * 2
      lamp(g, '#8feaff', b.x, y, 52, 0.3)
      g.fillStyle = 'rgba(160, 235, 255, 0.2)'
      g.strokeStyle = '#c8f6ff'
      g.lineWidth = 2.5
      g.beginPath()
      g.ellipse(b.x, y, r, r - Math.sin(now / 260 + i * 2) * 3, 0, 0, 7)
      g.fill()
      g.stroke()
      g.lineWidth = 4
      g.beginPath()
      g.arc(b.x, y, r - 8, 3.6, 4.5)
      g.stroke()
    }
  for (const c of w.curtains) {
    if (!nearby(cam, c.x)) continue
    const color = c.small ? '#5cc8ff' : '#ff9d2e'
    const glass = g.createLinearGradient(c.x - 13, 0, c.x + 13, 0)
    glass.addColorStop(0, color + '00')
    glass.addColorStop(0.5, color + '88')
    glass.addColorStop(1, color + '00')
    g.fillStyle = glass
    g.fillRect(c.x - 13, T, 26, 9 * T)
    for (let i = 0; i < 7; i++) {
      const k = (now / 1200 + i / 7) % 1
      const y = T + (c.small ? k : 1 - k) * 9 * T
      const wide = c.small ? 12 * (1 - k) + 3 : 12 * k + 3
      box(g, c.x - wide, y, wide * 2, 3, 1, '#ffffffaa')
    }
  }
}
function light(g, w, now) {
  for (const [i, dots] of w.rays.entries()) {
    const at = dots.map(([x, y]) => [(x + 0.5) * T, (y + 0.5) * T])
    const l = w.lasers[i]
    g.globalCompositeOperation = 'lighter'
    line(g, 'rgba(60, 255, 150, 0.22)', 17 + Math.sin(now / 60) * 2, ...at)
    line(g, 'rgba(90, 255, 170, 0.75)', 7, ...at)
    line(g, '#ffffff', 2.4, ...at)
    lamp(g, '#5dff9f', ...at.at(-1), 44, 0.8)
    g.globalCompositeOperation = 'source-over'
    box(g, l.x * T + 6, l.y * T + 9, 34, 30, 6, '#3d486b')
    box(g, l.x * T + 34, l.y * T + 16, 10, 16, 2, '#5dff9f')
  }
  for (const m of w.mirrors) {
    const [x, y] = [(m.x + 0.5) * T, (m.y + 0.5) * T]
    m.turn = (m.turn ?? facing(w, m)) + (facing(w, m) - (m.turn ?? facing(w, m))) * 0.25
    ball(g, '#22304f', x, y, 23)
    g.save()
    g.translate(x, y)
    g.rotate(Math.PI / 4 - (m.turn * Math.PI) / 2)
    box(g, -24, -4.5, 48, 9, 3, '#e8fbff')
    box(g, -24, 1, 48, 4, 2, '#7fb6dc')
    g.restore()
    lamp(g, '#c8f6ff', x, y, 40, 0.3)
  }
  for (const e of w.eyes) {
    const [x, y] = [(e.x + 0.5) * T, (e.y + 0.5) * T]
    const on = w.time - (e.lit ?? -9) < 0.1
    ball(g, '#11162c', x, y, 20)
    ball(g, on ? '#5dff9f' : '#5a2030', x, y, 13)
    ball(g, on ? '#ffffff' : '#ff4d5e', x, y, 5)
    lamp(g, on ? '#5dff9f' : '#ff4d5e', x, y, on ? 90 : 36, 0.6)
  }
}
function guide(g, m, now) {
  const { path, x, y, fast, size } = m
  const color = fast ? '#ffd23f' : '#5dff8f'
  const roll = (now / 60) % 6
  for (let i = 0; i < path.length; i++) {
    if ((i + 6 - Math.floor(roll)) % 3) continue
    g.globalAlpha = 0.9 - (i / path.length) * 0.5
    ball(g, color, path[i][0], path[i][1] - size[1] / 2, 3.4)
  }
  g.globalAlpha = 0.9
  g.strokeStyle = color
  g.lineWidth = 2.5
  g.setLineDash([7, 5])
  g.lineDashOffset = -now / 40
  g.strokeRect(x - size[0], y - size[1], size[0] * 2, size[1])
  g.setLineDash([])
  g.globalAlpha = 1
}
const faces = ['👋', '😂', '🔥', '💀', '❤️', 'GG']
function mood(g, p, now) {
  const t = (now - p.mood.at) / 2200
  if (t > 1) return (p.mood = null)
  const pop = Math.min(1, t * 9) * (t < 0.12 ? 1.25 : 1) * Math.min(1, (1 - t) * 6)
  g.save()
  g.translate(p.x, p.y - 122 + Math.sin(now / 160) * 3)
  g.scale(pop, pop)
  box(g, -25, -24, 50, 44, 14, 'rgba(255, 255, 255, 0.95)')
  shape(g, 'rgba(255, 255, 255, 0.95)', [-7, 19], [7, 19], [0, 28])
  text(g, faces[p.mood.n], 0, 0, p.mood.n === 5 ? 22 : 28, '#22314a')
  g.restore()
}

// Doors
let shows = []
export function celebrate(kind, x, y) {
  if (kind) shows.push({ kind, x, y, at: performance.now() })
}
function party(g, now, calm) {
  shows = shows.filter((s) => now - s.at < 1500)
  for (const s of shows) {
    const t = (now - s.at) / 1500
    if (s.kind === 'confetti' && t < 0.25 && !calm) burst(s.x, s.y, ['#ffd23f', '#ff5fc8', '#37e0ff', '#5dff8f'], 9, { speed: 520, up: 330, life: 1.5, size: 6 })
    if (s.kind === 'fireworks' && !calm && Math.floor(t * 9) !== s.last) {
      s.last = Math.floor(t * 9)
      const color = ['#ff5fc8', '#ffd23f', '#37e0ff'][s.last % 3]
      burst(s.x + (Math.random() - 0.5) * 380, 90 + Math.random() * 170, [color, '#ffffff'], 40, { speed: 330, up: 20, life: 0.9, drop: 260 })
    }
    if (s.kind === 'shock')
      for (let i = 0; i < 3; i++) {
        const k = t * 1.6 - i * 0.14
        if (k < 0 || k > 1) continue
        g.globalAlpha = 1 - k
        g.strokeStyle = i % 2 ? '#ffffff' : '#37e0ff'
        g.lineWidth = 16 * (1 - k) + 2
        g.beginPath()
        g.arc(s.x, s.y, k * 460, 0, 7)
        g.stroke()
      }
    if (s.kind === 'lightning' && t < 0.7 && Math.floor(now / 60) % 3)
      for (let i = 0; i < 3; i++) {
        let x = s.x + (Math.random() - 0.5) * 90
        const dots = [[x, 40]]
        for (let y = 90; y < 470; y += 48) dots.push([(x += (Math.random() - 0.5) * 60), y])
        line(g, '#5aa8ff', 9, ...dots)
        line(g, '#ffffff', 3, ...dots)
      }
    g.globalAlpha = 1
  }
}

// Trails
const bands = ['#ff4d5e', '#ff9d2e', '#ffe14d', '#5dff8f', '#4fa8ff', '#b06bff']
function trail(g, p, now) {
  const { path } = p
  if (!path || path.length < 2) return
  const [main, bright] = p.hot ? tones.hot : tones.cold
  if (p.dash > 0 || p.trail === 'ghosts')
    path.forEach((a, i) => {
      if (i % 3) return
      g.globalAlpha = (i / path.length) * 0.4
      box(g, a[0] - 12, a[1] - 34, 24, 34, 9, main)
      ball(g, bright, a[0], a[1] - 39, 13)
    })
  if (p.trail === 'rainbow')
    bands.forEach((color, n) => {
      g.globalAlpha = 0.85
      line(g, color, 5, ...path.map((a, i) => [a[0], a[1] - 42 + n * 5 + Math.sin(now / 90 + i / 2) * 2]))
    })
  if (['stars', 'code', 'hearts'].includes(p.trail))
    path.forEach((a, i) => {
      if (i % 3) return
      g.globalAlpha = i / path.length
      const mark = p.trail === 'stars' ? '★' : p.trail === 'hearts' ? '♥' : (a[2] & 1) + ''
      text(g, mark, a[0], a[1] - 12 - noise(a[2]) * 34, 11 + noise(a[2] * 3) * 9, p.trail === 'stars' ? '#ffe14d' : p.trail === 'hearts' ? '#ff6fae' : '#5dff8f')
    })
  g.globalAlpha = 1
}

// Player
let steps = 0
export function tail(p, dt) {
  p.path ||= []
  const last = p.path.at(-1)
  if (last && Math.hypot(last[0] - p.x, last[1] - p.y) > 90) p.path = []
  if (!last || Math.hypot(last[0] - p.x, last[1] - p.y) > 4) p.path.push([p.x, p.y, steps++])
  else p.path.shift()
  if (p.path.length > 24) p.path.shift()
  const at = [p.x - p.face * 5, p.y - 27]
  p.tail ||= Array.from({ length: 9 }, () => [...at])
  if (Math.hypot(p.tail[0][0] - at[0], p.tail[0][1] - at[1]) > 200) p.tail = p.tail.map(() => [...at])
  p.tail[0] = at
  const time = performance.now()
  for (let i = 1; i < 9; i++) {
    const [a, b] = [p.tail[i - 1], p.tail[i]]
    b[0] -= p.face * 50 * dt
    b[1] += (35 + Math.sin(time / 110 - i * 0.9) * 70) * dt
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    if (long > 6) p.tail[i] = [a[0] + ((b[0] - a[0]) * 6) / long, a[1] + ((b[1] - a[1]) * 6) / long]
  }
}
export function person(g, p, now) {
  const [main, bright, deep] = p.hot ? tones.hot : tones.cold
  const { x, y, face } = p
  const run = p.moving ? Math.sin(p.step * 1.9) : 0
  const fly = p.ground === false
  const tall = p.squash || 0
  const suit = items.find((x) => x.id === p.suit)?.colors || [coats[p.color || 0], '#8f9cc4']
  const top = p.up ? y - tallest + 30 : y
  if (p.trail || p.dash > 0) trail(g, p, now)
  if (p.ghost) g.globalAlpha = 0.45
  if (p.aura) {
    g.globalCompositeOperation = 'lighter'
    lamp(g, auraColor(p.aura, p.hot), x, y - 30, p.aura === '6' ? 190 : 120, 0.4)
    g.globalCompositeOperation = 'source-over'
  }
  aura(g, p.aura, p.hot, x, top - 14, now, false)
  if (p.tail)
    for (let i = 1; i < p.tail.length; i++) {
      line(g, i % 3 ? main : bright, 10 - i * 0.9, p.tail[i - 1], p.tail[i])
    }
  g.save()
  g.translate(x, p.up ? y - (p.high || tallest) : y)
  const head = p.head ? 1.7 : 1
  const big = p.small || p.high === 26 ? 0.42 : 0.84
  g.scale(face * (1 + tall) * big * (p.low ? 1.15 : 1), (1 - tall) * (p.up ? -big : big) * (p.low ? 0.6 : 1))
  g.rotate(p.dash > 0 ? 0.4 : p.mood ? Math.sin(now / 110) * 0.16 : p.moving ? 0.1 : 0)
  if (p.mood) g.translate(0, -Math.abs(Math.sin(now / 130)) * 7)
  const hop = Math.abs(run) * 2.5
  const legs = fly ? [[-8, -4], [7, -9]] : [[-6 - run * 9, -Math.max(0, run) * 7], [6 + run * 9, -Math.max(0, -run) * 7]]
  for (const [i, [a, b]] of legs.entries()) {
    line(g, i ? '#46527a' : '#2f395c', 8, [i ? 4 : -4, -14 - hop], [a, b - 5])
    box(g, a - 5, b - 6, 13, 6, 3, deep)
  }
  box(g, -17, -33 - hop, 9, 19, 4, '#3a4570')
  box(g, -16, -29 - hop, 4, 9, 2, bright)
  const coat = g.createLinearGradient(-12, 0, 13, 0)
  coat.addColorStop(0, suit[1])
  coat.addColorStop(0.6, suit[0])
  box(g, -11, -35 - hop, 23, 24, 8, coat)
  box(g, -11, -18 - hop, 23, 4, 1, main)
  ball(g, main, 4, -26 - hop, 3.4)
  ball(g, '#fff', 4, -26 - hop, 1.6)
  if (p.holding || p.hang) {
    line(g, '#dfe6ff', 6, [-6, -30 - hop], [-13, -50])
    line(g, '#dfe6ff', 6, [8, -30 - hop], [14, -50])
  } else line(g, '#dfe6ff', 6, [0, -29 - hop], fly ? [11, -36] : [2 - run * 11, -17 - hop])
  g.save()
  g.translate(0, -36 - hop)
  g.scale(head, head)
  g.translate(0, 36 + hop)
  ball(g, suit[1], 0, -45 - hop, 15.5)
  ball(g, suit[0], 1.5, -46.5 - hop, 13.5)
  const glass = g.createLinearGradient(-6, -56, 14, -36)
  glass.addColorStop(0, deep)
  glass.addColorStop(0.5, '#120a1c')
  glass.addColorStop(1, '#070510')
  box(g, -8, -57 - hop, 25, 21, 10, main)
  box(g, -6, -55 - hop, 21, 17, 8, glass)
  if (Math.floor(now / 100) % 37) {
    box(g, 1, -51 - hop, 4, 8, 2, bright)
    box(g, 9, -51 - hop, 4, 8, 2, bright)
  }
  g.globalAlpha = p.ghost ? 0.4 : 0.75
  line(g, '#fff', 2.4, [-2, -49 - hop], [0, -52 - hop], [4, -53 - hop])
  g.globalAlpha = p.ghost ? 0.45 : 1
  if (p.hat) wear(g, p.hat, 0, -57 - hop, 1)
  else {
    line(g, '#aab6dc', 2.5, [-4, -60 - hop], [-7, -68 - hop])
    ball(g, main, -7, -69 - hop, 3.6)
  }
  g.restore()
  g.restore()
  g.save()
  aura(g, p.aura, p.hot, x, top - 14, now, true)
  g.globalCompositeOperation = 'lighter'
  lamp(g, main, x + face * 5, y - 40, 34, 0.16)
  g.restore()
  g.globalAlpha = 1
  if (p.mood) mood(g, p, now)
  if (p.busy) {
    box(g, x + 16, y - 88, 36, 21, 7, tones.cold[0])
    text(g, '</>', x + 34, y - 77, 12, '#fff')
  }
  if (!p.tag) return
  g.font = 'bold 12px Arial, sans-serif'
  const long = g.measureText(p.tag).width + 14
  box(g, x - long / 2, y - 90, long, 18, 6, 'rgba(6, 10, 24, 0.75)')
  text(g, p.tag, x, y - 80, 12, bright)
}

// Paint
let dim
export function paint(g, w, o) {
  const { cam, now, at, scale, dt, calm } = o
  const t = themes[at]
  const art = prepare(w, at, scale)
  const sky = g.createLinearGradient(0, 0, 0, tall)
  sky.addColorStop(0, t.dark)
  sky.addColorStop(1, t.deep)
  g.fillStyle = sky
  g.fillRect(0, 0, wide, tall)
  for (const [layer, part] of [[art.far, 0.18], [art.mid, 0.42]]) {
    const x = -((cam * part) % 1536)
    g.drawImage(layer, x, 0, 1536, tall)
    if (x < wide - 1536) g.drawImage(layer, x + 1536, 0, 1536, tall)
    if (layer === art.far) {
      g.globalAlpha = 0.8
      for (let i = 0; i < 3; i++) gear(g, t.mid, ((i * 620 + 300 - cam * 0.28) % 1860 + 1860) % 1860 - 200, 470, 130, (now / 5000) * (i % 2 ? 1 : -1), 14)
      g.globalAlpha = 0.35
      g.fillStyle = t.deep
      g.fillRect(0, 0, wide, tall)
      g.globalAlpha = 1
    }
  }
  g.save()
  g.translate(-cam, 0)
  const inView = (p, more = 0) => (p.x + p.w + 1) * T > cam - more && (p.x - 1) * T < cam + wide + more
  const next = w.parts.findIndex((p, i) => !art.parts[i] && inView(p, 1400))
  w.parts.forEach((p, i) => (i === next || inView(p)) && (art.parts[i] ||= drawPart(w, p, at, scale)))
  const seen = w.parts.map((p, i) => [p, art.parts[i]]).filter(([p]) => inView(p))
  const lamps = seen.flatMap(([p]) => p.lamps)
  for (const l of w.lifts) if (nearby(cam, l.px)) lift(g, l, t, now)
  if (w.exit) portal(g, ...w.exit, now, w.free || !needed(w.jobs, w.done).length, t)
  for (const [p, img] of seen) g.drawImage(img, (p.x - 1) * T, 0, (p.w + 2) * T, tall)
  g.restore()

  dim ||= canvas(wide / 8, tall / 8)
  const d = dim.getContext('2d')
  d.setTransform(1, 0, 0, 1, 0, 0)
  d.globalCompositeOperation = 'source-over'
  d.fillStyle = o.dark ? '#0d1226' : t.light
  d.globalAlpha = 1
  d.fillRect(0, 0, dim.width, dim.height)
  d.globalCompositeOperation = 'lighter'
  d.setTransform(0.125, 0, 0, 0.125, -cam / 8, 0)
  if (!o.dark) for (const [x, y] of lamps) lamp(d, '#fff4d8', x, y + 60, 300, 0.42)
  for (const p of o.people) p.mask || lamp(d, (p.hot ? tones.hot : tones.cold)[1], p.x, p.y - 30, o.dark ? 260 : 190, o.dark ? 0.9 : 0.45)
  for (const j of w.jobs) if (nearby(cam, j.x * T)) lamp(d, t.neon, (j.x + 1) * T, 370, 260, 0.6)
  for (let x = Math.max(0, Math.floor(cam / T) - 2); x < Math.min(w.wide, cam / T + 26); x++)
    for (const y of [6, 10, 11]) {
      const c = w.grid[y][x]
      if (typeof c === 'string' && '~-%'.includes(c)) lamp(d, poolTone[c][0], (x + 0.5) * T, y * T, 120, 0.42 + Math.sin(now / 300 + x) * 0.05)
    }
  g.globalCompositeOperation = 'multiply'
  g.drawImage(dim, 0, 0, wide, tall)
  g.globalCompositeOperation = 'source-over'

  g.save()
  g.translate(-cam, 0)
  g.globalCompositeOperation = 'lighter'
  for (const [x, y] of o.dark ? [] : lamps) {
    g.drawImage(cone(), x - 130, y, 260, 330)
    lamp(g, '#fff4d8', x, y, 46, 0.6)
  }
  for (const f of w.fans)
    if (nearby(cam, f.x * T))
      for (let i = 0; i < 9; i++) {
        const k = (now / 700 + noise(i + f.x)) % 1
        const y = f.y * T - k * (f.y - f.top) * T
        g.globalAlpha = Math.sin(k * Math.PI) * 0.6
        box(g, f.x * T + noise(i * 5 + f.x) * 46, y - 34, 2.4, 34, 1, '#c8f6ff')
      }
  g.globalAlpha = 1
  g.globalCompositeOperation = 'source-over'
  pools(g, w, cam, now)
  for (const f of w.flips) if (f[1] > cam && f[0] < cam + wide) field(g, f, now)
  for (const f of w.lows) if (f[1] > cam && f[0] < cam + wide) moon(g, f, now)
  solids(g, w, cam, now, t)
  toys(g, w, cam, now, o.me)
  light(g, w, now)
  for (const o of w.portals) if (nearby(cam, o.wall)) hole(g, o, now)
  for (const m of w.tips) {
    if (!nearby(cam, m.x)) continue
    g.font = 'bold 16px Arial, sans-serif'
    const long = g.measureText(m.text).width + 26
    const y = 268 + Math.sin(now / 500) * 3
    box(g, m.x - 14, y, long, 32, 8, 'rgba(6, 10, 24, 0.85)')
    box(g, m.x - 14, y, 4, 32, 2, t.neon)
    text(g, m.text, m.x - 12 + long / 2, y + 17, 16, '#ffffff')
  }
  for (const p of w.pads)
    if (nearby(cam, p.x * T)) {
      const color = wires[p.wire % 3]
      const low = p.down > 0 ? 5 : 0
      box(g, p.x * T - 4, p.y * T + 42, 56, 6, 2, '#2b3350')
      box(g, p.x * T + 2, p.y * T + 34 + low, 44, 9 - low, 4, color)
      lamp(g, color, (p.x + 0.5) * T, p.y * T + 38, 50, p.down > 0 ? 0.75 : 0.35)
    }
  for (const l of w.levers)
    if (nearby(cam, l.x * T)) {
      const color = wires[l.wire % 3]
      const [x, y] = [(l.x + 0.5) * T, (l.y + 1) * T]
      const lean = w.pulled[l.x] ? 0.7 : -0.7
      l.lean = (l.lean ?? lean) + (lean - (l.lean ?? lean)) * 0.2
      line(g, '#c9d3e8', 6, [x, y - 8], [x + Math.sin(l.lean) * 36, y - 8 - Math.cos(l.lean) * 36])
      ball(g, color, x + Math.sin(l.lean) * 38, y - 8 - Math.cos(l.lean) * 38, 8)
      lamp(g, color, x + Math.sin(l.lean) * 38, y - 8 - Math.cos(l.lean) * 38, 34, 0.6)
      box(g, x - 19, y - 12, 38, 12, 5, '#3d486b')
      box(g, x - 10, y - 8, 20, 3, 1, color)
    }
  for (const s of w.springs)
    if (nearby(cam, s.x * T)) {
      const k = Math.max(0, 1 - (w.time - s.hit) * 4)
      const [x, y] = [s.x * T, (s.y + 1) * T]
      line(g, '#c9d3e8', 4, [x + 10, y], [x + 38, y - 4 - k * 8], [x + 10, y - 8 - k * 16], [x + 38, y - 12 - k * 24])
      box(g, x + 2, y - 19 - k * 26, 44, 8, 4, '#ff5fc8')
      lamp(g, '#ff5fc8', x + 24, y - 14, 44, 0.35 + k * 0.6)
    }
  for (const [x, y] of w.flags) {
    const on = o.me?.flag?.[0] === x && o.me.flag[1] === y
    box(g, x - 2, y - 78, 5, 78, 2, '#c9d3e8')
    const wave = Math.sin(now / 200) * 4
    shape(g, on ? '#5dff8f' : '#ff4d5e', [x + 3, y - 76], [x + 40, y - 66 + wave], [x + 3, y - 50])
    lamp(g, on ? '#5dff8f' : '#ff4d5e', x + 14, y - 62, 44, 0.4)
  }
  for (const j of w.jobs) if (nearby(cam, j.x * T)) terminal(g, j, w.done[j.task] !== undefined, j === o.near, o.title(j.task), now, t)
  w.gems.forEach((m, i) => !w.got[i] && nearby(cam, m.x * T) && (m.big ? prize : gem)(g, (m.x + 0.5) * T, (m.y + 0.5) * T, now, i))
  for (const s of w.saws) {
    if (!nearby(cam, s.x * T, 600)) continue
    line(g, '#11162c', 5, [s.x * T, s.y * T], [(s.x + s.dx) * T, (s.y + s.dy) * T])
    const [x, y] = sawAt(w, s)
    lamp(g, '#ff4d5e', x, y, 54, 0.4)
    saw(g, x, y, now)
  }
  if (o.home) furnish(g, o.home, now)
  if (o.egg) egg(g, at, o.egg, now)
  for (const p of o.pets) wear(g, p.id, p.x, p.y - 12, p.face)
  for (const p of o.people) p.mask ? crate(g, p, now) : person(g, p, now)
  if (o.me?.shields && !o.me.dead) {
    const [x, y] = [o.me.x, o.me.y - 26]
    lamp(g, '#a9c4ff', x, y, 62, 0.35)
    g.globalAlpha = 0.6 + Math.sin(now / 240) * 0.2
    g.strokeStyle = '#d6e3ff'
    g.lineWidth = 2.5
    g.beginPath()
    g.arc(x, y, 37 + Math.sin(now / 240) * 2, 0, 7)
    g.stroke()
    g.globalAlpha = 1
  }
  for (const b of w.bombs || []) {
    lamp(g, '#ff5f6d', b.x, b.y, 48, 0.7)
    ball(g, '#1a2036', b.x, b.y, 11)
    ball(g, Math.floor(now / 90) % 2 ? '#ff5f6d' : '#ffffff', b.x + 3, b.y - 4, 4)
  }
  for (const c of w.crates) crate(g, c, now)
  pools(g, w, cam, now, [...o.people, ...w.crates.map((c) => ({ x: c.x, y: c.y }))])
  for (const b of w.beams) {
    if (!nearby(cam, b.x * T)) continue
    const k = lit(w, b)
    const x = (b.x + 0.5) * T
    const [y, long] = [(b.y + 1) * T - 4, (b.end - b.y - 1) * T + 4]
    if (k < 1.3) {
      g.globalCompositeOperation = 'lighter'
      const thick = 1 + Math.sin(now / 28) * 0.16
      for (const [size, color] of [[34, 'rgba(255, 40, 90, 0.22)'], [17, 'rgba(255, 60, 110, 0.6)'], [6, '#ffffff']]) box(g, x - (size * thick) / 2, y, size * thick, long, 2, color)
      lamp(g, '#ff3c6e', x, y + long, 70, 0.9)
      lamp(g, '#ff3c6e', x, y, 44, 0.8)
      g.globalCompositeOperation = 'source-over'
      if (!calm && Math.random() < 0.35) burst(x, y + long - 2, ['#ff3c6e', '#ffd0dc'], 1, { speed: 200, up: 90, life: 0.35, size: 3 })
    } else if (k > 2.15 && Math.floor(now / 50) % 2) box(g, x - 1, y, 2, long, 0, '#ff3c6e')
  }
  if (o.aim) guide(g, o.aim, now)
  party(g, now, calm)
  sparks(g, dt)
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 34; i++) {
    const x = (((noise(i) * 1400 + now * (0.006 + noise(i * 3) * 0.012) - cam * 0.9) % 1300) + 1300) % 1300
    g.globalAlpha = 0.2 + Math.sin(now / 700 + i) * 0.16
    ball(g, t.neon, cam + x - 70, noise(i * 9) * 480 + 40 + Math.sin(now / 1500 + i) * 20, 1 + noise(i * 5) * 1.6)
  }
  g.globalAlpha = 1
  g.globalCompositeOperation = 'source-over'
  g.restore()

  g.drawImage(art.edge, 0, 0, wide, tall)
}

// Badge
export function badge(g, hot, y) {
  const [main, bright] = hot ? tones.hot : tones.cold
  box(g, 14, y, 176, 40, 20, 'rgba(6, 10, 24, 0.82)')
  lamp(g, main, 35, y + 20, 30, 0.7)
  g.save()
  g.translate(35, y + 20)
  g.fillStyle = main
  g.beginPath()
  if (hot) {
    g.moveTo(1, -14)
    g.bezierCurveTo(3, -7, 11, -3, 10, 5)
    g.bezierCurveTo(9, 13, -9, 13, -10, 5)
    g.bezierCurveTo(-10, 0, -6, -2, -5, -6)
    g.bezierCurveTo(-3, -4, -1, -8, 1, -14)
  } else {
    g.moveTo(0, -14)
    g.bezierCurveTo(6, -4, 10, 0, 10, 4)
    g.bezierCurveTo(10, 13, -10, 13, -10, 4)
    g.bezierCurveTo(-10, 0, -6, -4, 0, -14)
  }
  g.fill()
  ball(g, bright, 0, 5, 4)
  g.restore()
  text(g, hot ? 'FIRE' : 'WATER', 78, y + 14, 15, bright)
  text(g, hot ? 'Lava is safe' : 'Water is safe', 103, y + 29, 11, '#c7d3f2')
}
export function standings(g, list) {
  const [x, y, long] = [270, 26, 612]
  box(g, x - 22, y - 20, long + 44, 48, 12, 'rgba(6, 10, 24, 0.82)')
  box(g, x, y, long, 6, 3, '#33426d')
  for (let i = 0; i < 4; i++) box(g, x + (long * i) / 3 - 2, y - 5, 4, 16, 2, i === 3 ? '#5dff8f' : '#5a6a96')
  for (const p of list) {
    const [main] = p.hot ? tones.hot : tones.cold
    const at = x + long * p.far
    if (p.me) lamp(g, '#ffffff', at, y + 3, 22, 0.6)
    ball(g, main, at, y + 3, p.me ? 9 : 7)
    text(g, p.name.slice(0, 7), at, y + (p.me ? -11 : 19), 11, p.me ? '#ffffff' : '#c7d3f2')
  }
}
