const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
const mix = (list) => list.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
const lerp = (a, b, t) => a + (b - a) * t
const ink = '#22314a'
const bad = '#d63333'

function box(g, x, y, w, h, r, fill) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fillStyle = fill
  g.fill()
}
function text(g, s, x, y, size, fill = ink) {
  g.fillStyle = fill
  g.font = `bold ${size}px Arial, sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(s, x, y)
}
function tiny(n) {
  if (Math.abs(n) >= 1e9) return n / 1e9 + 'B'
  if (Math.abs(n) >= 1e6) return Math.round(n / 1e6) + 'M'
  return String(n)
}

// Tubes
const paint = { A: '#d7463d', B: '#286cb6', C: '#fac736', D: '#2f9e44', E: '#8a5cc2', F: '#f07c16', G: '#22a6a6' }
const rack = (weights, names) => weights.map((weight, i) => ({ weight, name: names[i] }))
const tubes = {
  id: 'tubes',
  name: 'Sort the tubes',
  limits: ['1 to 7 tubes', 'Weights are from 1 to 10'],
  rating: 800,
  goal: 'Lightest tube goes first. If two weigh the same, the smaller name goes first. Return true if a goes before b.',
  start: 'bool before(Tube a, Tube b) {\n\t\n}',
  given: 'struct Tube { int weight; char name; };',
  main: `int main() {
  int n;
  cin >> n;
  vector<Tube> all(n);
  for (auto& t : all) cin >> t.weight >> t.name;
  stable_sort(all.begin(), all.end(), before);
  cout << "\\n@@\\n";
  for (auto& t : all) cout << t.name;
}`,
  cases() {
    const six = mix([...'ABCDEF'])
    return [
      { note: 'different weights', data: rack(mix([1, 2, 4, 6, 7, 9]), six) },
      { note: 'two tubes weigh the same', data: rack([7, 3, 5, 3, 8], [...'BECAD']) },
      { note: 'every tube weighs the same', data: rack([4, 4, 4, 4, 4], [...'DBEAC']) },
      { note: 'heaviest first', data: rack([9, 7, 5, 3, 1], [...'ABCDE']) },
      { note: 'only one tube', data: rack([5], ['A']) },
    ]
  },
  input: (d) => d.length + '\n' + d.map((t) => t.weight + ' ' + t.name).join('\n'),
  show: (d) => 'weights ' + d.map((t) => t.name + '=' + t.weight).join(', '),
  read: (out) => out.trim(),
  solve: (d) =>
    d
      .toSorted((a, b) => a.weight - b.weight || (a.name < b.name ? -1 : 1))
      .map((t) => t.name)
      .join(''),
  good(d, got) {
    return got === this.solve(d)
  },
  draw(g, w, h, d, got, part) {
    const gap = 62
    const left = w / 2 - ((d.length - 1) * gap) / 2
    const tall = h - 70
    const right = this.solve(d)
    box(g, left - 44, h - 38, (d.length - 1) * gap + 88, 12, 4, '#8b98aa')
    d.forEach((t, i) => {
      const to = got ? got.indexOf(t.name) : i
      const x = left + lerp(i, to, part) * gap
      const y = 18 - Math.sin(part * Math.PI) * (to === i ? 0 : 8)
      const full = (t.weight / 10) * (tall - 8)
      box(g, x - 17, y, 34, tall + 14, 17, '#dfe8f2')
      g.save()
      g.beginPath()
      g.roundRect(x - 13, y + 2, 26, tall + 8, 13)
      g.clip()
      g.fillStyle = paint[t.name]
      g.fillRect(x - 13, y + tall + 10 - full - 14, 26, full + 14)
      g.restore()
      box(g, x - 20, y - 4, 40, 8, 3, '#b8c6d6')
      text(g, t.weight, x, y + tall - 6, 16, '#fff')
      text(g, t.name, x, h - 14, 15, got && part === 1 && right[to] !== t.name ? bad : ink)
    })
  },
}

// Goo
const near = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]
function walk({ floor, r, c }) {
  const seen = { [r + ',' + c]: 0 }
  if (floor[r][c] !== '#') return {}
  const list = [[r, c]]
  for (const [a, b] of list)
    for (const [x, y] of near) {
      const key = a + x + ',' + (b + y)
      if (floor[a + x]?.[b + y] !== '#' || key in seen) continue
      seen[key] = seen[a + ',' + b] + 1
      list.push([a + x, b + y])
    }
  return seen
}
function spill() {
  for (;;) {
    const floor = Array.from({ length: 6 }, () => Array.from({ length: 9 }, () => (Math.random() < 0.5 ? '#' : '.')).join(''))
    const [r, c] = [rnd(1, 4), rnd(1, 7)]
    const size = Object.keys(walk({ floor, r, c })).length
    const all = floor.join('').split('#').length - 1
    if (size > 7 && all - size > 3) return { floor, r, c }
  }
}
const goo = {
  id: 'goo',
  name: 'Wipe the goo',
  limits: ['The floor has 1 to 6 rows and 1 to 9 columns', 'The mop can start on a clean tile. Then change nothing'],
  rating: 1200,
  goal: "Goo is '#'. The mop is at floor[r][c]. Turn its puddle into '.' and leave other puddles alone. Tiles touch up, down, left and right.",
  start: 'void wipe(vector<string>& floor, int r, int c) {\n\t\n}',
  given: '',
  main: `int main() {
  int n, r, c;
  cin >> n >> r >> c;
  vector<string> floor(n);
  for (auto& s : floor) cin >> s;
  wipe(floor, r, c);
  cout << "\\n@@\\n";
  for (auto& s : floor) cout << s << "\\n";
}`,
  cases: () => [
    { note: 'two puddles', data: spill() },
    { note: 'goo in every corner', data: { floor: ['#####', '#####', '#####', '#####'], r: 0, c: 0 } },
    { note: 'puddles that only touch at a corner', data: { floor: ['##...', '##...', '..##.', '..##.'], r: 1, c: 1 } },
    { note: 'the mop starts on a clean tile', data: { floor: ['.#.#.', '##.##', '.#.#.'], r: 1, c: 2 } },
    { note: 'a floor with one row', data: { floor: ['##.####'], r: 0, c: 5 } },
    { note: 'a floor with one tile', data: { floor: ['#'], r: 0, c: 0 } },
  ],
  input: (d) => `${d.floor.length} ${d.r} ${d.c}\n${d.floor.join('\n')}`,
  show: (d) => `r = ${d.r}, c = ${d.c}`,
  read: (out) => out.trim().split('\n'),
  solve(d) {
    const seen = walk(d)
    return d.floor.map((row, r) => [...row].map((x, c) => (r + ',' + c in seen ? '.' : x)).join(''))
  },
  good(d, got) {
    return got.join('\n') === this.solve(d).join('\n')
  },
  draw(g, w, h, d, got, part) {
    const wide = d.floor[0].length
    const high = d.floor.length
    const s = Math.min(44, (w - 40) / wide, (h - 20) / high)
    const left = (w - wide * s) / 2
    const top = (h - high * s) / 2
    const seen = walk(d)
    const far = Math.max(1, ...Object.values(seen))
    const right = this.solve(d)
    d.floor.forEach((row, r) =>
      [...row].forEach((tile, c) => {
        const x = left + c * s
        const y = top + r * s
        box(g, x + 1, y + 1, s - 2, s - 2, 4, '#dfe8f2')
        const now = got ? got[r]?.[c] : tile
        const wait = (seen[r + ',' + c] ?? far) / far
        const wiped = tile === '#' && now !== '#' && part >= wait
        if (tile === '#' && !wiped) box(g, x + 3, y + 3, s - 6, s - 6, 9, '#58b368')
        if (got && part === 1 && now !== right[r][c]) {
          g.strokeStyle = bad
          g.lineWidth = 3
          g.strokeRect(x + 2, y + 2, s - 4, s - 4)
        }
      }),
    )
    const x = left + (d.c + 0.5) * s
    const y = top + (d.r + 0.5) * s
    g.strokeStyle = '#8a5a2b'
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + s * 0.28, y - s * 0.42)
    g.stroke()
    box(g, x - s * 0.26, y - 3, s * 0.52, s * 0.28, 4, '#fff')
  },
}

// Crates
const total = (d, i) => d[i] + d[i + 1] + d[i + 2]
const crates = {
  id: 'crates',
  name: 'Lift the crates',
  rating: 1000,
  goal: 'The arm lifts 3 crates in a row. Return the index of the first one, so the total weight is as big as possible. Weights go from -1000000000 to 1000000000. There are at least 3 crates.',
  start: 'int lift(vector<int> w) {\n\t\n}',
  given: '',
  main: `int main() {
  int n;
  cin >> n;
  vector<int> w(n);
  for (auto& x : w) cin >> x;
  int got = lift(w);
  cout << "\\n@@\\n" << got;
}`,
  cases() {
    const some = Array.from({ length: 8 }, () => rnd(-4, 9))
    return [
      { note: 'mixed weights', data: some },
      { note: 'the best 3 are at the end', data: [1, 2, 1, 3, 2, 7, 8, 9] },
      { note: 'the best 3 are at the start', data: [9, 8, 7, 1, 2, 1, 3] },
      { note: 'every weight is negative', data: [-9, -8, -7, -2, -3, -4, -9] },
      { note: 'only 3 crates', data: [-5, 2, -6] },
      { note: 'the total is too big for an int', data: [5, 1, 2, 1e9, 1e9, 1e9, 4] },
      { note: 'the total is too small for an int', data: [-1e9, -1e9, -1e9, -1e9, -3, -1e9] },
    ]
  },
  input: (d) => d.length + '\n' + d.join(' '),
  show: (d) => 'w = {' + d.join(', ') + '}',
  read: (out) => parseInt(out),
  solve(d) {
    let best = 0
    for (let i = 1; i + 2 < d.length; i++) if (total(d, i) > total(d, best)) best = i
    return best
  },
  good(d, got) {
    return got >= 0 && got + 2 < d.length && total(d, got) === total(d, this.solve(d))
  },
  draw(g, w, h, d, got, part) {
    const s = Math.min(50, (w - 30) / d.length)
    const left = (w - s * d.length) / 2
    const y = h - 62
    const fits = got >= 0 && got + 2 < d.length
    const spot = Math.max(-0.6, Math.min(d.length - 2.4, got ?? 0))
    const x = left + lerp(0, spot, Math.min(1, part * 1.6)) * s
    const up = got === undefined ? 0 : Math.max(0, part * 2.7 - 1.7) * 16
    box(g, 8, 12, w - 16, 10, 5, '#8b98aa')
    box(g, 8, y + 4, w - 16, 12, 6, '#5a6a80')
    d.forEach((n, i) => {
      const held = fits && i >= got && i < got + 3
      const top = y - s + 6 - (held ? up : 0)
      box(g, left + i * s + 2, top, s - 4, s - 4, 4, held && part === 1 ? '#f2b84b' : '#d9a05b')
      box(g, left + i * s + 6, top + 4, s - 12, s - 12, 3, n < 0 ? '#c3dcf3' : '#f4e3c8')
      text(g, tiny(n), left + (i + 0.5) * s, top + s / 2 - 2, 14)
      text(g, i, left + (i + 0.5) * s, y + 27, 12, '#55606e')
    })
    const grab = y - s - up
    box(g, x + s * 1.5 - 4, 20, 8, grab - 22, 2, '#39495f')
    box(g, x + 2, grab - 6, s * 3 - 4, 8, 3, '#286cb6')
    box(g, x, grab - 6, 6, 24, 3, '#286cb6')
    box(g, x + s * 3 - 6, grab - 6, 6, 24, 3, '#286cb6')
    if (fits && part === 1) text(g, 'total ' + total(d, got), w / 2, h - 8, 14)
    if (got !== undefined && !fits && part === 1) text(g, `index ${got} does not have 3 crates`, w / 2, h - 8, 14, bad)
  },
}

export const minis = [tubes, goo, crates]
export { box, text, rnd, mix }
