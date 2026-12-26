import { box } from './tasks.js'

// Cards
export const cards = [
  {
    id: 'cut',
    name: 'Time cut',
    text: (t) => `Take ${t}% off your clock right now.`,
    take: (run, size, now) => (run.cut += (now * size) / 100),
  },
  {
    id: 'half',
    name: 'Half time',
    text: () => 'The next task you clear counts for half its time.',
    take: (run, size, now) => (run.bag.half = now),
  },
  {
    id: 'bet',
    name: 'Double or nothing',
    text: (t) => `Clear the next task on your first try to take ${t * 2}% off your clock. Miss once and you get nothing.`,
    take: (run, size) => (run.bag.bet = size * 2),
  },
  {
    id: 'hint',
    name: 'Hint',
    text: () => 'Open the hint of one problem in this run.',
    take: (run) => run.bag.hint++,
  },
  {
    id: 'swap',
    name: 'Swap',
    text: () => 'Trade one task for another of the same difficulty.',
    take: (run) => run.bag.swap++,
  },
]

// Items
export const items = [
  { id: 'duck', kind: 'pet', name: 'Duck' },
  { id: 'cat', kind: 'pet', name: 'Cat' },
  { id: 'slime', kind: 'pet', name: 'Slime' },
  { id: 'robot', kind: 'pet', name: 'Robot' },
  { id: 'cow', kind: 'pet', name: 'Cow' },
  { id: 'crown', kind: 'hat', name: 'Crown' },
  { id: 'cone', kind: 'hat', name: 'Traffic cone' },
  { id: 'party', kind: 'hat', name: 'Party hat' },
  { id: 'beanie', kind: 'hat', name: 'Beanie' },
  { id: 'halo', kind: 'hat', name: 'Halo' },
  { id: 'shadow', kind: 'suit', name: 'Shadow', colors: ['#2a2f4a', '#12152a'] },
  { id: 'gold', kind: 'suit', name: 'Gold', colors: ['#ffd34d', '#a86c0a'] },
  { id: 'royal', kind: 'suit', name: 'Royal', colors: ['#a06bff', '#46219a'] },
  { id: 'mint', kind: 'suit', name: 'Mint', colors: ['#8affc9', '#1f8a68'] },
  { id: 'candy', kind: 'suit', name: 'Candy', colors: ['#ff9ad5', '#b03a86'] },
  { id: 'rainbow', kind: 'trail', name: 'Rainbow' },
  { id: 'stars', kind: 'trail', name: 'Stars' },
  { id: 'code', kind: 'trail', name: 'Code' },
  { id: 'hearts', kind: 'trail', name: 'Hearts' },
  { id: 'ghosts', kind: 'trail', name: 'Afterimage' },
  { id: 'confetti', kind: 'door', name: 'Confetti' },
  { id: 'fireworks', kind: 'door', name: 'Fireworks' },
  { id: 'shock', kind: 'door', name: 'Shockwave' },
  { id: 'lightning', kind: 'door', name: 'Lightning' },
]
function shape(g, fill, ...dots) {
  g.fillStyle = fill
  g.beginPath()
  for (const [x, y] of dots) g.lineTo(x, y)
  g.fill()
}
const looks = {
  duck(g) {
    box(g, -13, -4, 24, 16, 8, '#fac736')
    box(g, -1, -16, 16, 16, 8, '#fac736')
    box(g, 13, -9, 8, 5, 2, '#f07c16')
    box(g, 7, -11, 3, 4, 1, '#22314a')
    box(g, -10, 0, 12, 7, 4, '#e0ab1c')
  },
  cat(g) {
    box(g, -20, -10, 5, 18, 2, '#5a6a80')
    box(g, -17, -3, 26, 15, 6, '#6f8099')
    box(g, 1, -16, 19, 16, 6, '#6f8099')
    shape(g, '#6f8099', [2, -12], [4, -22], [10, -15])
    shape(g, '#6f8099', [12, -15], [17, -22], [19, -12])
    box(g, 7, -10, 3, 4, 1, '#fff')
    box(g, 14, -10, 3, 4, 1, '#fff')
  },
  slime(g) {
    box(g, -14, -9, 28, 21, 11, '#58b368')
    box(g, -14, 3, 28, 10, 4, '#58b368')
    box(g, 0, -3, 4, 6, 2, '#1d4a2a')
    box(g, 8, -3, 4, 6, 2, '#1d4a2a')
    box(g, -8, -5, 5, 4, 2, '#a5e0b0')
  },
  robot(g) {
    box(g, -1, -22, 2, 8, 1, '#5a6a80')
    box(g, -3, -25, 6, 6, 3, '#d7463d')
    box(g, -13, -15, 26, 20, 5, '#c4cedb')
    box(g, -9, -11, 20, 10, 3, '#22314a')
    box(g, -4, -8, 4, 4, 2, '#7fd0e6')
    box(g, 5, -8, 4, 4, 2, '#7fd0e6')
    box(g, -11, 6, 22, 7, 3, '#39495f')
  },
  cow(g) {
    box(g, -16, 6, 5, 8, 1, '#39495f')
    box(g, 3, 6, 5, 8, 1, '#39495f')
    box(g, -19, -8, 30, 17, 6, '#fff')
    box(g, -14, -6, 9, 8, 4, '#22314a')
    box(g, -2, -1, 8, 7, 3, '#22314a')
    box(g, 5, -17, 16, 16, 5, '#fff')
    box(g, 9, -7, 14, 8, 4, '#f3b3b0')
    box(g, 11, -13, 3, 4, 1, '#22314a')
    box(g, 3, -18, 5, 6, 2, '#22314a')
  },
  crown(g) {
    shape(g, '#fac736', [-13, 1], [-15, -15], [-7, -7], [0, -18], [7, -7], [14, -15], [12, 1])
    box(g, -3, -5, 5, 5, 2, '#d7463d')
  },
  cone(g) {
    shape(g, '#f07c16', [-10, 0], [-3, -26], [3, -26], [10, 0])
    shape(g, '#fff', [-7, -9], [-5, -16], [5, -16], [7, -9])
    box(g, -15, -2, 30, 5, 2, '#d9660c')
  },
  party(g) {
    shape(g, '#8a5cc2', [-11, 1], [0, -26], [11, 1])
    shape(g, '#fac736', [-7, -7], [-4, -14], [8, -5], [10, 0])
    box(g, -4, -31, 8, 8, 4, '#d7463d')
  },
  beanie(g) {
    box(g, -13, -11, 26, 16, 9, '#d7463d')
    box(g, -15, -1, 30, 7, 3, '#b23329')
    box(g, -4, -17, 8, 8, 4, '#fff')
  },
  halo(g) {
    g.strokeStyle = '#fac736'
    g.lineWidth = 4
    g.beginPath()
    g.ellipse(0, -13, 14, 5, 0, 0, 7)
    g.stroke()
  },
}
export function wear(g, id, x, y, face) {
  g.save()
  g.translate(x, y)
  g.scale(face, 1)
  looks[id]?.(g)
  g.restore()
}
