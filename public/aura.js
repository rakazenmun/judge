export const auras = [
  { id: '1', need: 200, fire: 'Ember', water: 'Drops' },
  { id: '2', need: 600, fire: 'Flame', water: 'Tide' },
  { id: '3', need: 1500, fire: 'Inferno', water: 'Frost' },
  { id: '4', need: 3000, fire: 'Phoenix', water: 'Tempest' },
  { id: '5', need: 6000, fire: 'Solar', water: 'Abyss' },
  { id: '6', need: 10000, fire: 'God', water: 'God' },
]
export const auraName = (id, hot) => auras.find((a) => a.id === id)?.[hot ? 'fire' : 'water']
export const auraColor = (id, hot) => (id === '6' ? '#ffd75e' : hot ? '#ff6a2b' : '#2fb4ff')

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

function fire(g, now, grow, colors) {
  for (const [size, color] of [
    [1, colors[0]],
    [0.76, colors[1]],
    [0.5, colors[2]],
  ])
    for (let i = -3; i <= 3; i++) {
      const high = (78 - Math.abs(i) * 14 + Math.sin(now / 90 + i * 2.1) * 9) * size * grow
      const lean = Math.sin(now / 160 + i) * 6
      const x = i * 9 * size * (0.7 + grow * 0.3)
      g.fillStyle = color
      g.beginPath()
      g.moveTo(x - 12, 14)
      g.bezierCurveTo(x - 18, 14 - high * 0.45, x + lean - 3, 14 - high * 0.5, x + lean * 1.8, 14 - high * 1.25)
      g.bezierCurveTo(x + lean + 5, 14 - high * 0.5, x + 18, 14 - high * 0.45, x + 12, 14)
      g.fill()
    }
}
function wings(g, now, colors, wide = 1) {
  const flap = Math.sin(now / 210) * 0.16
  for (const side of [-1, 1]) {
    g.save()
    g.translate(side * 7, -16)
    g.scale(side * wide, 1)
    g.rotate(-0.25 + flap)
    for (let i = 0; i < 6; i++) {
      const long = 74 - i * 9
      const a = -0.95 + i * 0.27
      g.save()
      g.rotate(a)
      g.fillStyle = colors[i % colors.length]
      g.beginPath()
      g.moveTo(0, -5)
      g.quadraticCurveTo(long * 0.6, -15, long, 2)
      g.quadraticCurveTo(long * 0.5, 9, 0, 6)
      g.fill()
      g.restore()
    }
    g.restore()
  }
}
function rays(g, now, colors, long, count = 12) {
  g.save()
  g.translate(0, -16)
  g.rotate(now / 2600)
  for (let i = 0; i < count; i++) {
    g.rotate((Math.PI * 2) / count)
    const l = long + Math.sin(now / 200 + i * 1.7) * 9
    shape(g, colors[i % colors.length], [
      [-6, 0],
      [0, -l],
      [6, 0],
    ])
  }
  g.restore()
}
function around(g, now, front, count, draw, size = 34) {
  for (let i = 0; i < count; i++) {
    const a = now / 620 + (i / count) * Math.PI * 2
    if (Math.sin(a) > 0 === front) draw(Math.cos(a) * size, -14 + Math.sin(a) * size * 0.34 + Math.sin(now / 400 + i) * 12, i)
  }
}
function flake(g, x, y, r, turn) {
  g.strokeStyle = '#e6fbff'
  g.lineWidth = 2
  g.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = turn + (i * Math.PI) / 3
    g.moveTo(x, y)
    g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  g.stroke()
}
function swirl(g, now, color, high, r, part) {
  g.strokeStyle = color
  g.lineWidth = 5
  g.lineCap = 'round'
  g.beginPath()
  for (let i = 0; i <= 14; i++) {
    const a = now / 260 + part + i * 0.17
    g.lineTo(Math.cos(a) * r, high + Math.sin(a) * r * 0.32 - i * 0.9)
  }
  g.stroke()
}

const looks = {
  Ember(g, now, front) {
    if (!front) pulse(g, '#ff7a2e', now)
    rise(g, ['#ff7a2e', '#ffd23f'], now, 12, front)
  },
  Drops(g, now, front) {
    if (!front) pulse(g, '#2f9be0', now)
    rise(g, ['#2f9be0', '#a5e6ff'], now, 12, front)
  },
  Flame(g, now, front) {
    if (!front) {
      pulse(g, '#ee6a1f', now, 900)
      fire(g, now, 1, ['#d7382a', '#f58a1f', '#ffd23f'])
    }
    rise(g, ['#ffd23f', '#f58a1f'], now * 1.3, 10, front, 32, 96)
  },
  Tide(g, now, front) {
    if (!front) pulse(g, '#2fa8ff', now, 900)
    for (let i = 0; i < 6; i++) if (i % 2 === (front ? 1 : 0)) swirl(g, now * (i % 3 ? 1 : 1.3), i % 3 ? '#4fc3ff' : '#d3f6ff', 8 - i * 11, 34 - i * 2, i * 1.9)
    rise(g, ['#8fe0ff', '#e8fbff'], now, 8, front, 34, 84)
  },
  Inferno(g, now, front) {
    if (!front) {
      pulse(g, '#ff3b1f', now, 600)
      fire(g, now * 1.4, 1.5, ['#8f1420', '#ff3b1f', '#ffb02e'])
    }
    rise(g, ['#ff3b1f', '#ffd23f', '#fff3b0'], now * 1.7, 20, front, 46, 130)
  },
  Frost(g, now, front) {
    if (!front) {
      pulse(g, '#a8ecff', now, 1300)
      for (let i = -3; i <= 3; i++)
        shape(g, i % 2 ? '#8fdcff' : '#d9f7ff', [
          [i * 11 - 7, 15],
          [i * 13, -26 + Math.abs(i) * 10],
          [i * 11 + 7, 15],
        ])
    }
    around(g, now, front, 8, (x, y, i) => flake(g, x, y, 6 + (i % 3) * 2, now / 500 + i), 40)
  },
  Phoenix(g, now, front) {
    if (!front) {
      pulse(g, '#ff8b2e', now, 800)
      wings(g, now, ['#d7382a', '#ff7a2e', '#ffc23f'])
    }
    rise(g, ['#ffd23f', '#ff7a2e'], now * 1.3, 14, front, 52, 110)
  },
  Tempest(g, now, front) {
    if (!front) pulse(g, '#4f8bff', now, 700)
    const beat = Math.floor(now / 90)
    if (beat % 9 < 5) bolt(g, beat + (front ? 50 : 0), front ? '#7fd8ff' : '#3a6bff')
    if (!front) for (let i = 0; i < 3; i++) swirl(g, now * 1.5, '#7fd8ff', 6 - i * 24, 38, i * 2.1)
    rise(g, ['#7fd8ff', '#ffffff'], now, 10, front, 36)
  },
  Solar(g, now, front) {
    if (!front) {
      rays(g, now, ['#ff8b2e', '#ffd23f'], 66)
      pulse(g, '#ff8b2e', now, 800)
    }
    around(g, now, front, 5, (x, y, i) => gem(g, x, y, 8, i % 2 ? '#ffd23f' : '#ff5a1f'), 46)
    rise(g, ['#ff8b2e', '#fff1b0'], now, 14, front, 38, 100)
  },
  Abyss(g, now, front) {
    if (!front) {
      g.globalAlpha = 0.85
      g.fillStyle = '#04122e'
      g.beginPath()
      g.ellipse(0, -16, 36 + Math.sin(now / 260) * 3, 48 + Math.cos(now / 310) * 3, 0, 0, 7)
      g.fill()
      g.globalAlpha = 1
      pulse(g, '#1f5fd0', now)
      for (let i = 0; i < 5; i++) {
        const a = i * 1.26 + Math.sin(now / 700 + i) * 0.3
        g.strokeStyle = i % 2 ? '#1f5fd0' : '#1fc8d8'
        g.lineWidth = 5
        g.beginPath()
        g.moveTo(Math.cos(a) * 20, -14 + Math.sin(a) * 20)
        g.quadraticCurveTo(Math.cos(a + 0.5) * 52, -14 + Math.sin(a + 0.5) * 52, Math.cos(a + Math.sin(now / 300 + i) * 0.6) * 68, -14 + Math.sin(a) * 60)
        g.stroke()
      }
    }
    rise(g, ['#1fc8d8', '#a5f4ff'], now * 0.8, 12, front, 40, 96)
  },
  God(g, now, front) {
    if (!front) {
      rays(g, now, ['#ffd75e', '#ffffff', '#ff8b3d', '#5cc8ff'], 92, 16)
      wings(g, now, ['#ffffff', '#fff1b8', '#ffd75e'], 1.15)
      pulse(g, '#ffd75e', now, 700)
      ring(g, '#ffffff', 40, 4, 0.8)
    } else {
      g.strokeStyle = '#fff1b8'
      g.lineWidth = 4
      g.beginPath()
      g.ellipse(0, -66 + Math.sin(now / 300) * 2, 21, 6, 0, 0, 7)
      g.stroke()
    }
    around(g, now, front, 6, (x, y, i) => gem(g, x, y, 9, i % 2 ? '#ff8b3d' : '#5cc8ff'), 50)
    rise(g, ['#ffd75e', '#ffffff'], now * 1.2, 20, front, 48, 124)
  },
}
export function aura(g, id, hot, x, y, now, front) {
  const name = auraName(id, hot)
  if (!name) return
  g.save()
  g.translate(x, y)
  looks[name](g, now, front)
  g.restore()
}
