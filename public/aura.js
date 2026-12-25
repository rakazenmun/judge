import { box } from './tasks.js'

export const auras = [
  { id: 'spark', name: 'Spark', need: 200, color: '#2f8be0' },
  { id: 'flame', name: 'Flame', need: 600, color: '#ee6a1f' },
  { id: 'storm', name: 'Storm', need: 1500, color: '#8b3fe0' },
  { id: 'void', name: 'Void', need: 3000, color: '#2a1140' },
  { id: 'galaxy', name: 'Galaxy', need: 6000, color: '#3b3fc4' },
  { id: 'golden', name: 'Golden', need: 10000, color: '#e0a200' },
]

const noise = (n) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1
function shape(g, fill, dots) {
  g.fillStyle = fill
  g.beginPath()
  for (const [x, y] of dots) g.lineTo(x, y)
  g.closePath()
  g.fill()
}
function ring(g, color, r, width, alpha) {
  g.globalAlpha = alpha
  g.strokeStyle = color
  g.lineWidth = width
  g.beginPath()
  g.ellipse(0, 15, r, r * 0.36, 0, 0, 7)
  g.stroke()
  g.globalAlpha = 1
}
const gem = (g, x, y, r, fill) =>
  shape(g, fill, [
    [x, y - r],
    [x + r * 0.55, y],
    [x, y + r],
    [x - r * 0.55, y],
  ])
function pulse(g, color, now, speed = 1100) {
  const t = (now / speed) % 1
  ring(g, color, 18 + t * 30, 4 * (1 - t) + 1, 1 - t)
  ring(g, color, 24, 3, 0.7)
}
function rise(g, colors, now, count, front, wide = 30, high = 78) {
  for (let i = 0; i < count; i++) {
    if (i % 2 === (front ? 0 : 1)) continue
    const t = (now / 1300 + i / count) % 1
    const x = Math.sin(i * 2.4 + now / 700) * wide * (0.55 + 0.45 * noise(i))
    g.globalAlpha = Math.sin(t * Math.PI)
    gem(g, x, 14 - t * high, 6 * (1 - t * 0.6), colors[i % colors.length])
  }
  g.globalAlpha = 1
}
function bolt(g, seed, color) {
  const side = noise(seed) < 0.5 ? -1 : 1
  let x = side * (12 + noise(seed + 1) * 12)
  let y = -58
  g.strokeStyle = color
  g.lineJoin = 'miter'
  g.beginPath()
  g.moveTo(x, y)
  for (let i = 0; i < 5; i++) {
    x += (noise(seed + i * 3) - 0.5) * 30 + side * 3
    y += 15
    g.lineTo(x, y)
  }
  g.lineWidth = 6
  g.stroke()
  g.strokeStyle = '#fff'
  g.lineWidth = 2
  g.stroke()
}

const looks = {
  spark(g, now, front) {
    if (!front) pulse(g, '#2f8be0', now)
    rise(g, ['#2f8be0', '#67c4ff'], now, 12, front)
  },
  flame(g, now, front) {
    if (!front) {
      pulse(g, '#ee6a1f', now, 900)
      for (const [size, color] of [
        [1, '#d7382a'],
        [0.76, '#f58a1f'],
        [0.5, '#ffd23f'],
      ])
        for (let i = -3; i <= 3; i++) {
          const high = (78 - Math.abs(i) * 14 + Math.sin(now / 90 + i * 2.1) * 9) * size
          const lean = Math.sin(now / 160 + i) * 6
          const x = i * 9 * size
          g.fillStyle = color
          g.beginPath()
          g.moveTo(x - 12, 14)
          g.bezierCurveTo(x - 18, 14 - high * 0.45, x + lean - 3, 14 - high * 0.5, x + lean * 1.8, 14 - high * 1.25)
          g.bezierCurveTo(x + lean + 5, 14 - high * 0.5, x + 18, 14 - high * 0.45, x + 12, 14)
          g.fill()
        }
    }
    rise(g, ['#ffd23f', '#f58a1f'], now * 1.3, 10, front, 32, 96)
  },
  storm(g, now, front) {
    if (!front) pulse(g, '#8b3fe0', now, 700)
    const beat = Math.floor(now / 90)
    if (beat % 9 < 5) bolt(g, beat + (front ? 50 : 0), front ? '#b06bff' : '#7a2fd0')
    rise(g, ['#b06bff', '#ffe14d'], now, 8, front, 34)
  },
  void(g, now, front) {
    if (!front) {
      g.globalAlpha = 0.85
      g.fillStyle = '#1a0a2b'
      g.beginPath()
      g.ellipse(0, -16, 34 + Math.sin(now / 260) * 3, 44 + Math.cos(now / 310) * 3, 0, 0, 7)
      g.fill()
      g.globalAlpha = 1
      pulse(g, '#5b1f8f', now)
    }
    for (let i = 0; i < 14; i++) {
      if (i % 2 === (front ? 0 : 1)) continue
      const t = 1 - ((now / 1500 + i / 14) % 1)
      const a = i * 2.1 + t * 5
      g.globalAlpha = 1 - t
      box(g, Math.cos(a) * 58 * t - 3, -16 + Math.sin(a) * 46 * t - 3, 7, 7, 4, i % 3 ? '#a24df0' : '#1a0a2b')
    }
    g.globalAlpha = 1
  },
  galaxy(g, now, front) {
    if (!front) {
      pulse(g, '#3b3fc4', now, 1400)
      ring(g, '#7a5cf0', 34, 10, 0.35)
    }
    const colors = ['#3b3fc4', '#e04fb0', '#2fb6d8', '#fac736']
    for (let i = 0; i < 18; i++) {
      const a = now / (500 + (i % 3) * 160) + i * 0.9
      if (Math.sin(a) > 0 !== front) continue
      const r = 28 + (i % 3) * 9
      gem(g, Math.cos(a) * r, -14 + Math.sin(a) * r * 0.36 + (i % 3) * 13 - 13, 5 + (i % 2) * 2, colors[i % 4])
    }
  },
  golden(g, now, front) {
    if (!front) {
      g.save()
      g.translate(0, -16)
      g.rotate(now / 2600)
      for (let i = 0; i < 12; i++) {
        g.rotate(Math.PI / 6)
        const long = 62 + Math.sin(now / 200 + i * 1.7) * 9
        shape(g, i % 2 ? '#fac736' : '#ffe48a', [
          [-6, 0],
          [0, -long],
          [6, 0],
        ])
      }
      g.restore()
      pulse(g, '#e0a200', now, 800)
    }
    rise(g, ['#e0a200', '#fff1b0', '#fac736'], now, 16, front, 38, 100)
  },
}
export function aura(g, id, x, y, now, front) {
  if (!Object.hasOwn(looks, id || '')) return
  g.save()
  g.translate(x, y)
  looks[id](g, now, front)
  g.restore()
}
