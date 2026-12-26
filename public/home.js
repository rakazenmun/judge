import { box, text } from './tasks.js'

// Shop
export const decor = [
  { id: 'sofa', name: 'Sofa', cost: 8 },
  { id: 'plant', name: 'Big plant', cost: 5 },
  { id: 'arcade', name: 'Arcade machine', cost: 20 },
  { id: 'fish', name: 'Fish tank', cost: 18 },
  { id: 'neon', name: 'AC sign', cost: 15 },
  { id: 'bed', name: 'Bed', cost: 10 },
  { id: 'books', name: 'Bookshelf', cost: 8 },
  { id: 'setup', name: 'Triple monitor setup', cost: 25 },
  { id: 'trophy', name: 'Trophy case', cost: 30 },
  { id: 'lava', name: 'Lava lamp', cost: 12 },
]
const ball = (g, c, x, y, r) => {
  g.fillStyle = c
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
}
const looks = {
  sofa(g) {
    box(g, -66, -52, 132, 40, 14, '#7a3fd0')
    box(g, -74, -40, 24, 34, 10, '#9a5cf0')
    box(g, 50, -40, 24, 34, 10, '#9a5cf0')
    box(g, -52, -28, 51, 18, 6, '#b685ff')
    box(g, 1, -28, 51, 18, 6, '#b685ff')
    box(g, -60, -8, 10, 8, 2, '#2b3350')
    box(g, 50, -8, 10, 8, 2, '#2b3350')
  },
  plant(g, now) {
    box(g, -18, -30, 36, 30, 6, '#d7743d')
    for (let i = -3; i <= 3; i++) {
      g.save()
      g.translate(0, -28)
      g.rotate(i * 0.33 + Math.sin(now / 900 + i) * 0.04)
      g.fillStyle = i % 2 ? '#3fae62' : '#2b8a4c'
      g.beginPath()
      g.ellipse(0, -40 + Math.abs(i) * 4, 10, 40 - Math.abs(i) * 3, 0, 0, 7)
      g.fill()
      g.restore()
    }
  },
  arcade(g, now) {
    box(g, -30, -124, 60, 124, 8, '#d72f7a')
    box(g, -26, -120, 52, 18, 4, '#ffd23f')
    text(g, 'JUMP', 0, -111, 12, '#22314a')
    box(g, -23, -96, 46, 40, 4, '#0a0e20')
    const y = -64 - Math.abs(Math.sin(now / 260)) * 18
    box(g, -4, y, 8, 8, 1, '#5dff8f')
    box(g, ((now / 14) % 54) - 27 > 15 ? 10 : ((now / 14) % 54) - 23, -61, 8, 5, 1, '#ff4d5e')
    box(g, -28, -52, 56, 12, 3, '#8f1f52')
    ball(g, '#ff4d5e', -14, -52, 5)
    ball(g, '#37e0ff', 8, -49, 3)
    ball(g, '#ffd23f', 17, -49, 3)
  },
  fish(g, now) {
    box(g, -54, -26, 108, 26, 4, '#3d486b')
    box(g, -50, -92, 100, 68, 6, 'rgba(60, 190, 255, 0.5)')
    for (let i = 0; i < 4; i++) {
      const x = Math.sin(now / (900 + i * 210) + i * 2) * 34
      const way = Math.cos(now / (900 + i * 210) + i * 2) > 0 ? 1 : -1
      const c = ['#ff8b3d', '#ffd23f', '#ff5fc8', '#5dff8f'][i]
      const y = -80 + i * 14
      g.fillStyle = c
      g.beginPath()
      g.ellipse(x, y, 8, 5, 0, 0, 7)
      g.moveTo(x - way * 6, y)
      g.lineTo(x - way * 13, y - 5)
      g.lineTo(x - way * 13, y + 5)
      g.fill()
    }
    box(g, -44, -88, 6, 50, 3, 'rgba(255, 255, 255, 0.4)')
  },
  neon(g, now) {
    const on = Math.sin(now / 90) > -0.96
    box(g, -62, -170, 124, 54, 12, '#0a0e20')
    g.strokeStyle = on ? '#5dff8f' : '#24553a'
    g.lineWidth = 4
    g.beginPath()
    g.roundRect(-57, -165, 114, 44, 9)
    g.stroke()
    text(g, 'AC', 0, -142, 34, on ? '#a9ffc6' : '#24553a')
  },
  bed(g) {
    box(g, -70, -56, 12, 56, 4, '#8a5a2b')
    box(g, -62, -30, 130, 22, 6, '#dfe6ff')
    box(g, -26, -34, 94, 24, 7, '#286cb6')
    box(g, -56, -42, 32, 15, 7, '#ffffff')
    box(g, 60, -30, 9, 30, 3, '#8a5a2b')
  },
  books(g) {
    box(g, -44, -118, 88, 118, 4, '#6b4320')
    for (let r = 0; r < 3; r++) {
      box(g, -38, -112 + r * 38, 76, 32, 2, '#2f1c0c')
      for (let i = 0; i < 9; i++) box(g, -36 + i * 8, -106 + r * 38 + ((i * 7 + r) % 3) * 2, 6, 26 - ((i * 7 + r) % 3) * 2, 1, ['#d7463d', '#286cb6', '#fac736', '#2f9e44', '#8a5cc2'][(i + r) % 5])
    }
  },
  setup(g, now) {
    box(g, -76, -42, 152, 8, 3, '#8a5a2b')
    box(g, -68, -34, 8, 34, 2, '#5a3517')
    box(g, 60, -34, 8, 34, 2, '#5a3517')
    for (const [i, x] of [-72, -23, 26].entries()) {
      box(g, x, -86, 46, 34, 4, '#11162c')
      box(g, x + 3, -83, 40, 28, 2, '#0d2137')
      for (let k = 0; k < 4; k++) box(g, x + 6, -79 + k * 6, 10 + ((k * 13 + i * 7 + Math.floor(now / 400)) % 24), 3, 1, ['#5dff8f', '#37e0ff', '#ffd23f'][(k + i) % 3])
      box(g, x + 19, -52, 8, 10, 1, '#3d486b')
    }
  },
  trophy(g) {
    box(g, -40, -100, 80, 100, 6, '#3d486b')
    box(g, -34, -94, 68, 84, 3, '#131a33')
    for (const [x, y, c] of [
      [-17, -62, '#ffd23f'],
      [17, -62, '#c9d3e8'],
      [0, -20, '#e08a4a'],
    ]) {
      box(g, x - 9, y - 22, 18, 16, 7, c)
      box(g, x - 2, y - 8, 4, 8, 1, c)
      box(g, x - 8, y - 2, 16, 5, 2, c)
    }
    box(g, -34, -54, 68, 4, 1, '#5a6a96')
  },
  lava(g, now) {
    box(g, -13, -14, 26, 14, 4, '#c9d3e8')
    box(g, -10, -72, 20, 60, 9, '#5a1c4a')
    for (let i = 0; i < 4; i++) ball(g, i % 2 ? '#ff5fc8' : '#ff8b3d', Math.sin(i * 2) * 3, -20 - ((now / (60 + i * 17) + i * 17) % 44), 6 - i * 0.7)
    box(g, -9, -80, 18, 10, 3, '#c9d3e8')
  },
}
export function furnish(g, list, now) {
  for (const x of list) {
    g.save()
    g.translate(x.x, 480)
    looks[x.id](g, now)
    g.restore()
  }
}

// Eggs
const eggs = [
  (g, now) => (ball(g, '#fac736', 0, -9, 9), ball(g, '#fac736', 6, -20, 7), box(g, 11, -21, 8, 4, 2, '#f07c16'), ball(g, '#22314a', 8, -22, 1.4), now),
  (g, now) => {
    box(g, -4, -14, 8, 14, 3, '#f3e6d0')
    g.fillStyle = '#d7463d'
    g.beginPath()
    g.ellipse(0, -15, 14, 10 + Math.sin(now / 400), 0, Math.PI, 0)
    g.fill()
    for (const [x, y] of [[-6, -19], [3, -22], [7, -17]]) ball(g, '#fff', x, y, 2)
  },
  (g, now) => {
    for (let i = 0; i < 3; i++) {
      g.save()
      g.translate(0, -15)
      g.rotate(now / 700 + (i * Math.PI * 2) / 3)
      box(g, 4, -4, 12, 8, 2, '#ffd23f')
      g.restore()
    }
    ball(g, '#22314a', 0, -15, 4)
  },
  (g) => (box(g, -8, -20, 16, 14, 6, '#8affc9'), ball(g, '#0a0e20', -3, -14, 2.4), ball(g, '#0a0e20', 4, -14, 2.4), box(g, -5, -7, 10, 7, 3, '#5ccf9c')),
  (g, now) => {
    ball(g, '#2f9e44', 0, -8, 11)
    box(g, -11, -6, 22, 6, 2, '#1f7a34')
    ball(g, '#2f9e44', 12 + Math.sin(now / 500) * 2, -8, 5)
    ball(g, '#0a0e20', 14 + Math.sin(now / 500) * 2, -9, 1.3)
  },
  (g) => (box(g, -8, -26, 16, 14, 6, '#c47a3d'), box(g, -9, -14, 18, 12, 5, '#c47a3d'), ball(g, '#fff', -3, -20, 1.8), ball(g, '#fff', 3, -20, 1.8), ball(g, '#5dff8f', 0, -9, 1.8)),
]
export const eggNames = ['a rubber duck', 'a glowing mushroom', 'a tiny reactor', 'a small alien', 'a sewer turtle', 'a gingerbread man']
export function egg(g, at, x, now) {
  g.save()
  g.translate(x, 480)
  eggs[at](g, now)
  g.restore()
}
