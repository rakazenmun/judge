import { bits, c, chars, div, few, animals, letter, list, mix, net, one, plant, some, span, sum, until, up } from './ask-help.js'

const where = (a, f) => a.flatMap((x, i) => (f(x, i, a) ? [i] : []))
const row = (a) => ({ type: 'row', cells: a.map(String) })
const grid = (wide, cells, colors) => ({ type: 'grid', wide, cells: cells.map(String), ...(colors && { colors }) })
const fits = (a, lo = 2, hi = 10) => a.length >= lo && a.length <= hi
const kinds = (a) => new Set(a).size
const sides = [[-1, 0], [0, 1], [1, 0], [0, -1]]
const all = [...sides, [-1, -1], [-1, 1], [1, 1], [1, -1]]
const knight = [[-2, -1], [-2, 1], [-1, 2], [1, 2], [2, 1], [2, -1], [1, -2], [-1, -2]]
const near = (i, h, w, d = sides) => d.map(([a, b]) => [div(i, w) + a, (i % w) + b]).filter(([y, x]) => y >= 0 && y < h && x >= 0 && x < w).map(([y, x]) => y * w + x)
const dists = (n, s, f) => {
  const d = Array(n).fill(-1)
  d[s] = 0
  const q = [s]
  for (const x of q) for (const y of f(x)) if (d[y] < 0) {
    d[y] = d[x] + 1
    q.push(y)
  }
  return [d, q]
}
const paths = (n, s, t, f) => {
  const [d] = dists(n, s, f)
  if (d[t] < 0) return []
  const go = (x) => (x === t ? [[t]] : f(x).filter((y) => d[y] === d[x] + 1).flatMap(go).map((p) => [x, ...p]))
  return go(s)
}
const maze = (r, h, w, p) => list(r, h * w, 0, 9).map((x) => (x < p ? '#' : '.'))
const paint = (g, s, t) => g.map((x, i) => (i === s ? 'start' : i === t ? 'end' : x === '#' ? 'wall' : 'plain'))
const blank = (g) => g.map(() => '')
const ring = (g, labels, arrows) => {
  const n = g.length
  const nodes = g.map((_, i) => ({ x: Math.round(50 + 42 * Math.cos((2 * Math.PI * i) / n - 1.57)), y: Math.round(50 + 42 * Math.sin((2 * Math.PI * i) / n - 1.57)), label: String(labels ? labels[i] : letter(i)) }))
  const edges = g.flatMap((a, i) => a.filter((j) => arrows || i < j).map((j) => [i, j]))
  return { type: 'graph', nodes, edges, ...(arrows && { arrows }) }
}
const wood = (t) => {
  const ids = up(Object.keys(t).map(Number))
  const nodes = ids.map((x) => {
    const h = Math.floor(Math.log2(x))
    return { x: Math.round(((x - 2 ** h + 0.5) / 2 ** h) * 100), y: 8 + h * 28, label: String(t[x]) }
  })
  return { board: { type: 'graph', nodes, edges: ids.slice(1).map((x) => [ids.indexOf(x >> 1), ids.indexOf(x)]) }, ids }
}
const search = (r, n) => {
  const t = plant(r, n)
  const v = up(some(r, n, 1, 60))
  const go = (x) => {
    if (!t[x]) return
    go(2 * x)
    t[x] = v.shift()
    go(2 * x + 1)
  }
  go(1)
  return t
}
const weigh = (r, g) => {
  const w = {}
  g.forEach((a, i) => a.forEach((j) => i < j && (w[i + ' ' + j] = r(1, 9))))
  return (a, b) => w[up([a, b]).join(' ')]
}
const far = (g, w) => {
  const d = g.map((_, i) => (i ? 999 : 0))
  for (const _ of g) g.forEach((a, i) => a.forEach((j) => (d[j] = Math.min(d[j], d[i] + w(i, j)))))
  return d
}

export const taps = [
  // Rows
  ['mountain-tops', 'Mountain tops', 'Loops', 0, (r) => {
    const f = (a) => where(a, (x, i) => i > 0 && i < 9 && x > a[i - 1] && x > a[i + 1])
    const a = until(() => list(r, 10, 1, 20), (x) => fits(f(x)))
    return { goal: 'Tap every number that is bigger than both of its neighbors. The first and the last number do not count.', board: row(a), answer: f(a), any: true }
  }],
  ['record-breakers', 'Record breakers', 'Prefix sums', 0, (r) => {
    const f = (a) => where(a, (x, i) => a.slice(0, i).every((y) => y < x))
    const a = until(() => list(r, 10, 1, 30), (x) => fits(f(x), 3))
    return { goal: 'Tap every number that is bigger than all numbers to its left. The first number counts.', board: row(a), answer: f(a), any: true }
  }],
  ['clear-view-right', 'Clear view', 'Stacks and queues', 1, (r) => {
    const f = (a) => where(a, (x, i) => a.slice(i + 1).every((y) => y < x))
    const a = until(() => list(r, 10, 1, 30), (x) => fits(f(x), 3))
    return { goal: 'These are the heights of towers. Tap every tower that has only lower towers to its right. The last tower counts.', board: row(a), answer: f(a), any: true }
  }],
  ['half-and-half-again', 'Half and half again', 'Binary search', 1, (r) => {
    const make = () => {
      const a = up(some(r, 13, 1, 80))
      const x = one(r, a)
      let [l, h, o] = [0, 12, []]
      while (l <= h) {
        const m = div(l + h, 2)
        o.push(m)
        if (a[m] === x) break
        a[m] < x ? (l = m + 1) : (h = m - 1)
      }
      return [a, x, o]
    }
    const [a, x, o] = until(make, (y) => y[2].length > 2)
    return { goal: `Binary search looks for ${x}. Tap the cells it checks, in order. It checks index (l + r) / 2, rounded down. l and r are the first and last index that is still possible, and they start as 0 and 12.`, board: row(a), answer: o }
  }],
  ['the-only-pair', 'The only pair', 'Two pointers', 1, (r) => {
    const make = () => {
      const a = up(some(r, 9, 1, 40))
      const k = sum(some(r, 2, 0, 8).map((i) => a[i]))
      const p = span(0, 8).flatMap((i) => span(i + 1, 9).filter((j) => a[i] + a[j] === k).map((j) => [i, j]))
      return [a, k, p]
    }
    const [a, k, p] = until(make, (x) => x[2].length === 1)
    return { goal: `Tap the two numbers with sum ${k}. There is only one such pair.`, board: row(a), answer: p[0], any: true }
  }],
  ['two-in-the-wrong-seat', 'Two in the wrong seat', 'Sorting', 0, (r) => {
    const a = up(some(r, 9, 1, 50))
    const [i, j] = up(some(r, 2, 0, 8))
    ;[a[i], a[j]] = [a[j], a[i]]
    return { goal: 'Swap two numbers and the row is sorted from small to large. Tap these two.', board: row(a), answer: [i, j], any: true }
  }],
  ['brackets-without-partner', 'Brackets without partner', 'Stacks and queues', 1, (r) => {
    const f = (a) => {
      const [s, o] = [[], []]
      a.forEach((x, i) => (x === '(' ? s.push(i) : s.length ? s.pop() : o.push(i)))
      return up([...o, ...s])
    }
    const a = until(() => [...chars(r, 10, '()')], (x) => fits(f(x), 2, 6))
    return { goal: 'Go from left to right. Each ) pairs with the closest ( before it that has no partner yet. Tap every bracket that stays without a partner.', board: row(a), answer: f(a), any: true }
  }],
  ['richest-three', 'Richest three', 'Two pointers', 1, (r) => {
    const s = (a) => span(0, 7).map((i) => sum(a.slice(i, i + 3)))
    const a = until(() => list(r, 10, 1, 20), (x) => { const y = s(x); return y.filter((z) => z === Math.max(...y)).length === 1 })
    const i = s(a).indexOf(Math.max(...s(a)))
    return { goal: 'Tap the three cells next to each other that have the biggest sum.', board: row(a), answer: [i, i + 1, i + 2], any: true }
  }],
  ['tap-to-sort', 'Tap to sort', 'Sorting', 0, (r) => {
    const a = some(r, 8, -20, 40)
    return { goal: 'Tap all numbers from smallest to largest.', board: row(a), answer: up(a).map((x) => a.indexOf(x)) }
  }],
  ['prime-time', 'Prime time', 'Math', 0, (r) => {
    const f = (x) => x > 1 && span(2, x).every((d) => d === x || x % d)
    const a = until(() => some(r, 10, 1, 60), (x) => fits(where(x, f)))
    return { goal: 'Tap every prime number. A prime is bigger than 1 and only 1 and itself divide it.', board: row(a), answer: where(a, f), any: true }
  }],
  ['frog-stones', 'Frog stones', 'Simulation', 0, (r) => {
    const f = (a) => {
      const o = [0]
      while (o.at(-1) + a[o.at(-1)] < 12) o.push(o.at(-1) + a[o.at(-1)])
      return o
    }
    const a = until(() => list(r, 12, 1, 4), (x) => fits(f(x), 4))
    return { goal: 'A frog starts on the first stone. The number tells it how many stones to jump to the right. Tap all stones it lands on, in order. Start with the first stone and stop before it leaves the row.', board: row(a), answer: f(a) }
  }],
  ['exact-change', 'Exact change', 'Bits', 1, (r) => {
    const make = () => {
      const a = some(r, 7, 2, 30)
      const m = until(() => r(1, 127), (x) => bits(x) > 1 && bits(x) < 5)
      const f = (y) => sum(a.filter((_, i) => (y >> i) & 1))
      return [a, m, f(m), span(1, 127).filter((y) => f(y) === f(m)).length]
    }
    const [a, m, k] = until(make, (x) => x[3] === 1)
    return { goal: `Tap coins with a total of exactly ${k}. There is only one way.`, board: row(a), answer: where(a, (_, i) => (m >> i) & 1), any: true }
  }],
  ['light-the-bits', 'Light the bits', 'Bits', 0, (r) => {
    const n = until(() => r(20, 127), (x) => bits(x) > 1)
    const a = [64, 32, 16, 8, 4, 2, 1]
    return { goal: `Tap the lamps that add up to ${n}. Each lamp is worth the number on it.`, board: row(a), answer: where(a, (x) => n & x), any: true }
  }],
  ['seen-it-already', 'Seen it already', 'Sets and maps', 0, (r) => {
    const f = (a) => where(a, (x, i) => a.indexOf(x) < i)
    const a = until(() => list(r, 11, 1, 12), (x) => fits(f(x), 3))
    return { goal: 'A set collects the numbers from left to right. Tap every number that is already in the set when it comes.', board: row(a), answer: f(a), any: true }
  }],
  ['broken-mirror', 'Broken mirror', 'Two pointers', 1, (r) => {
    const h = [...chars(r, 6, 'abcde')]
    const a = [...h, ...[...h].reverse()]
    const s = some(r, 2, 0, 5)
    for (const i of s) a[11 - i] = one(r, [...'abcde'].filter((x) => x !== a[i]))
    return { goal: 'This word should read the same from both sides. Tap every letter that is different from its partner on the other side. Tap both letters of each bad pair.', board: row(a), answer: up(s.flatMap((i) => [i, 11 - i])), any: true }
  }],
  ['hidden-in-order', 'Hidden in order', 'Strings', 1, (r) => {
    const w = one(r, animals.filter((x) => x.length > 3 && x.length < 6))
    const a = [...w].flatMap((x) => [...chars(r, r(0, 2), w + 'xz'), x])
    a.push(...chars(r, 2, w))
    let i = 0
    const o = []
    a.forEach((x, j) => {
      if (x === w[i]) {
        o.push(j)
        i++
      }
    })
    return { goal: `Go from left to right and spell ${w}. For each letter take the first place where it fits. Tap these cells in order.`, board: row(a), answer: o }
  }],
  ['smaller-on-the-right', 'Out of order with me', 'Sorting', 1, (r) => {
    const i = r(1, 4)
    const f = (a) => where(a, (x, j) => (j < i ? x > a[i] : j > i && x < a[i]))
    const a = until(() => some(r, 9, 1, 40), (x) => fits(f(x)))
    return { goal: `Look at the number ${a[i]}. Tap every bigger number to its left and every smaller number to its right.`, board: row(a), answer: f(a), any: true }
  }],
  ['greedy-shows', 'Greedy shows', 'Intervals', 1, (r) => {
    const make = () => {
      const e = up(some(r, 7, 4, 24))
      const a = mix(r, e.map((y) => [y - r(2, Math.min(8, y)), y]))
      const o = []
      let t = 0
      for (const [x, y] of [...a].sort((p, q) => p[1] - q[1])) if (x >= t) {
        o.push(a.findIndex((z) => z[1] === y))
        t = y
      }
      return [a, o]
    }
    const [a, o] = until(make, (x) => x[1].length > 2)
    return { goal: 'Each card is a show, start to end. Again and again you pick the show that ends first, from those that start at or after the end of your last show. Tap your shows in order.', board: row(a.map((x) => x.join(' to '))), answer: o }
  }],
  ['stack-survivors', 'Stack survivors', 'Stacks and queues', 2, (r) => {
    const f = (a) => {
      const s = []
      a.forEach((x, i) => {
        while (s.length && a[s.at(-1)] >= x) s.pop()
        s.push(i)
      })
      return s
    }
    const a = until(() => list(r, 9, 1, 20), (x) => fits(f(x), 3))
    return { goal: 'The code runs on this row. Tap the numbers that are in s at the end.', code: c`vector<int> s;
for (int x : a) {
  while (s.size() && s.back() >= x) s.pop_back();
  s.push_back(x);
}`, board: row(a), answer: f(a), any: true }
  }],
  ['popped-in-order', 'Popped in order', 'Stacks and queues', 2, (r) => {
    const a = some(r, 9, 1, 60)
    return { goal: 'All numbers go into this queue. Tap the numbers that the code prints, in order.', code: c`priority_queue<int> q;
for (int x : a) q.push(x);
for (int i = 0; i < 5; i++) {
  if (i % 2 == 0) cout << q.top() << ' ';
  q.pop();
}`, board: row(a), answer: [0, 2, 4].map((i) => a.indexOf(up(a).reverse()[i])) }
  }],
  ['median-of-three', 'Median of three', 'Sorting', 1, (r) => {
    const f = (a) => where(a, (x, i) => i > 0 && i < 8 && (x - a[i - 1]) * (a[i + 1] - x) > 0)
    const a = until(() => some(r, 9, 1, 50), (x) => fits(f(x)))
    return { goal: 'Tap every number whose value lies between the values of its two neighbors. The first and the last number do not count.', board: row(a), answer: f(a), any: true }
  }],
  ['zero-sum-block', 'Zero sum block', 'Prefix sums', 2, (r) => {
    const make = () => {
      const a = list(r, 9, -6, 6).map((x) => x || 7)
      const p = span(0, 8).flatMap((i) => span(i + 1, 9).filter((j) => sum(a.slice(i, j)) === 0).map((j) => span(i, j - 1)))
      return [a, p]
    }
    const [a, p] = until(make, (x) => x[1].length === 1 && x[1][0].length > 2)
    return { goal: 'Tap all cells of the block of neighbors with sum 0. There is only one such block.', board: row(a), answer: p[0], any: true }
  }],

  // Grids
  ['way-out', 'The way out', 'Grids', 1, (r) => {
    const make = () => {
      const g = maze(r, 5, 5, 4)
      const [s, t] = some(r, 2, 0, 24)
      g[s] = g[t] = '.'
      return [g, s, t, paths(25, s, t, (x) => near(x, 5, 5).filter((y) => g[y] !== '#'))]
    }
    const [g, s, t, p] = until(make, (x) => x[3].length === 1 && fits(x[3][0], 6))
    return { goal: 'Tap the shortest way from start to end, in order. You move up, down, left or right, and not through walls. Tap the start and the end too. There is only one shortest way.', board: grid(5, blank(g), paint(g, s, t)), answer: p[0] }
  }],
  ['knight-jumps', 'Knight jumps', 'Grids', 1, (r) => {
    const s = r(0, 35)
    const g = maze(r, 6, 6, 2)
    g[s] = 'N'
    if (near(s, 6, 6, knight).filter((x) => g[x] !== '#').length < 2) near(s, 6, 6, knight).forEach((x) => (g[x] = '.'))
    return { goal: 'N is a chess knight. It jumps 2 cells in one direction and 1 cell to the side. Tap every cell it can reach with one jump. It cannot land on a wall, but it can jump over one.', board: grid(6, g.map((x) => (x === 'N' ? x : '')), paint(g, s)), answer: up(near(s, 6, 6, knight).filter((x) => g[x] !== '#')), any: true }
  }],
  ['paint-bucket', 'Paint bucket', 'Grids', 1, (r) => {
    const make = () => {
      const g = [...chars(r, 25, 'aab')]
      const s = r(0, 24)
      return [g, s, dists(25, s, (x) => near(x, 5, 5).filter((y) => g[y] === g[s]))[1]]
    }
    const [g, s, q] = until(make, (x) => fits(x[2], 4, 9))
    return { goal: 'You click the start cell with a paint bucket. The paint spreads up, down, left and right to cells with the same letter. Tap every cell that gets paint, also the start.', board: grid(5, g, g.map((_, i) => (i === s ? 'start' : 'plain'))), answer: up(q), any: true }
  }],
  ['robot-tour', 'Robot tour', 'Simulation', 0, (r) => {
    const make = () => {
      const s = r(0, 24)
      const [t, o] = [[], [s]]
      for (let i = 0; i < 6; i++) {
        const k = until(() => r(0, 3), (d) => near(o.at(-1), 5, 5, [sides[d]]).length)
        t.push(['up', 'right', 'down', 'left'][k])
        o.push(near(o.at(-1), 5, 5, [sides[k]])[0])
      }
      return [t, o]
    }
    const [t, o] = until(make, (x) => kinds(x[1]) === 7)
    return { goal: `A robot starts on the start cell and moves: ${t.join(', ')}. Tap the cells it visits after the start, in order.`, board: grid(5, Array(25).fill(''), span(0, 24).map((i) => (i === o[0] ? 'start' : 'plain'))), answer: o.slice(1) }
  }],
  ['lonely-islands', 'Lonely islands', 'Grids', 1, (r) => {
    const f = (g) => where(g, (x, i) => x === '#' && near(i, 5, 6).every((y) => g[y] === '.'))
    const g = until(() => list(r, 30, 0, 9).map((x) => (x < 4 ? '#' : '.')), (x) => fits(f(x), 2, 8))
    return { goal: 'Water is blue, X is land. Tap every land cell that has no land directly above, below, left or right of it.', board: grid(6, g.map((x) => (x === '#' ? 'X' : '')), g.map((x) => (x === '#' ? 'plain' : 'water'))), answer: f(g), any: true }
  }],
  ['snail-shell', 'Snail shell', 'Grids', 1, (r) => {
    const a = some(r, 9, 1, 50)
    const [o, t] = one(r, [[[0, 1, 2, 5, 8, 7, 6, 3, 4], 'top left cell and go right'], [[2, 5, 8, 7, 6, 3, 0, 1, 4], 'top right cell and go down'], [[8, 7, 6, 3, 0, 1, 2, 5, 4], 'bottom right cell and go left'], [[6, 3, 0, 1, 2, 5, 8, 7, 4], 'bottom left cell and go up']])
    return { goal: `Tap all cells like a snail shell. Start at the ${t}. Turn right when you hit the border or a cell you had. End in the middle.`, board: grid(3, a), answer: o }
  }],
  ['hilltops', 'Hilltops', 'Grids', 1, (r) => {
    const f = (g) => where(g, (x, i) => near(i, 4, 5).every((y) => g[y] < x))
    const g = until(() => list(r, 20, 1, 30), (x) => fits(f(x)))
    return { goal: 'Tap every cell that is higher than all cells directly above, below, left and right of it. Border cells count too, they have fewer neighbors.', board: grid(5, g), answer: f(g), any: true }
  }],
  ['bomb-math', 'Bomb math', 'Grids', 2, (r) => {
    const f = (g, k) => where(g, (x, i) => x === '.' && near(i, 4, 5, all).filter((y) => g[y] === '*').length === k)
    const make = () => [list(r, 20, 0, 9).map((x) => (x < 3 ? '*' : '.')), r(2, 3)]
    const [g, k] = until(make, (x) => fits(f(...x), 2, 7))
    return { goal: `* is a bomb. Tap every empty cell with exactly ${k} bombs in the 8 cells around it.`, board: grid(5, g.map((x) => (x === '*' ? '*' : ''))), answer: f(g, k), any: true }
  }],
  ['row-champions', 'Row champions', 'Grids', 0, (r) => {
    const g = span(0, 3).flatMap(() => some(r, 5, 1, 50))
    const [k, t] = one(r, [[1, 'biggest'], [-1, 'smallest']])
    return { goal: `Tap the ${t} number of each row, from the top row to the bottom row.`, board: grid(5, g), answer: span(0, 3).map((i) => { const a = g.slice(i * 5, i * 5 + 5); return i * 5 + a.indexOf(up(a).at(k > 0 ? -1 : 0)) }) }
  }],
  ['gold-road', 'Gold road', 'Dynamic programming', 2, (r) => {
    const go = (i) => (i === 11 ? [[11]] : [i % 4 < 3 ? i + 1 : -1, i < 8 ? i + 4 : -1].filter((x) => x > 0).flatMap(go).map((p) => [i, ...p]))
    const p = go(0)
    const g = until(() => list(r, 12, 1, 9), (a) => { const s = p.map((x) => sum(x.map((i) => a[i]))); return s.filter((x) => x === Math.max(...s)).length === 1 })
    const s = p.map((x) => sum(x.map((i) => g[i])))
    return { goal: 'Go from the top left cell to the bottom right cell. You only move right or down. Tap the way that collects the most gold, in order, with the first and last cell. There is only one best way.', board: grid(4, g), answer: p[s.indexOf(Math.max(...s))] }
  }],
  ['greedy-hiker', 'Greedy hiker', 'Greedy', 0, (r) => {
    const g = some(r, 20, 1, 60)
    const o = [0]
    while (o.at(-1) !== 19) {
      const i = o.at(-1)
      const [a, b] = [i % 5 < 4 ? i + 1 : -1, i < 15 ? i + 5 : -1]
      o.push(b < 0 || (a > 0 && g[a] > g[b]) ? a : b)
    }
    return { goal: 'A hiker starts at the top left and only moves right or down. Each step goes to the bigger of the two numbers. At the border there is only one choice. Tap the whole way to the bottom right, with the first cell.', board: grid(5, g), answer: o }
  }],
  ['next-generation', 'Next generation', 'Simulation', 2, (r) => {
    const n = (g, i) => near(i, 4, 5, all).filter((y) => g[y] === 'o').length
    const f = (g) => where(g, (x, i) => n(g, i) === 3 || (x === 'o' && n(g, i) === 2))
    const g = until(() => list(r, 20, 0, 9).map((x) => (x < 3 ? 'o' : '')), (x) => fits(f(x), 3, 9))
    return { goal: 'Each cell looks at its 8 neighbors. In the next round a cell is alive if it has exactly 3 living neighbors now, or if it is alive now and has exactly 2. o is alive. Tap every cell that is alive in the next round.', board: grid(5, g), answer: f(g), any: true }
  }],
  ['exactly-k-steps', 'Exactly k steps', 'Grids', 2, (r) => {
    const make = () => {
      const g = maze(r, 5, 5, 3)
      const s = r(0, 24)
      g[s] = '.'
      const k = r(3, 5)
      return [g, s, k, where(dists(25, s, (x) => near(x, 5, 5).filter((y) => g[y] !== '#'))[0], (x) => x === k)]
    }
    const [g, s, k, o] = until(make, (x) => fits(x[3], 2, 6))
    return { goal: `You move up, down, left or right, and not through walls. Tap every cell whose shortest way from start has exactly ${k} steps.`, board: grid(5, blank(g), paint(g, s)), answer: o, any: true }
  }],
  ['fire-spreads', 'Fire spreads', 'Grids', 1, (r) => {
    const make = () => {
      const g = maze(r, 4, 5, 3)
      const s = r(0, 19)
      g[s] = '.'
      return [g, s, dists(20, s, (x) => near(x, 4, 5).filter((y) => g[y] !== '#'))[1]]
    }
    const [g, s, q] = until(make, (x) => x[2].length > 7)
    return { goal: 'BFS starts at the start cell. It looks up, right, down, left, in this order. Tap the first 7 cells that leave the queue, in order. The start is the first one.', board: grid(5, blank(g), paint(g, s)), answer: q.slice(0, 7) }
  }],
  ['deep-tunnel', 'Deep tunnel', 'Recursion', 2, (r) => {
    const make = () => {
      const g = maze(r, 4, 5, 3)
      const s = r(0, 19)
      g[s] = '.'
      const o = []
      const go = (x) => {
        o.push(x)
        for (const y of near(x, 4, 5)) if (g[y] !== '#' && !o.includes(y)) go(y)
      }
      go(s)
      return [g, s, o]
    }
    const [g, s, o] = until(make, (x) => x[2].length > 7)
    return { goal: 'DFS starts at the start cell. From each cell it tries up, right, down, left, in this order, and goes on at once into the first new cell. Tap the first 7 cells it visits, in order. The start is the first one.', board: grid(5, blank(g), paint(g, s)), answer: o.slice(0, 7) }
  }],
  ['queen-is-watching', 'The queen is watching', 'Grids', 1, (r) => {
    const f = (a, b) => where(Array(25).fill(0), (_, i) => i !== a && i !== b && [a, b].every((q) => {
      const [y, x] = [div(i, 5) - div(q, 5), (i % 5) - (q % 5)]
      return y && x && Math.abs(y) !== Math.abs(x)
    }))
    const [a, b] = until(() => some(r, 2, 0, 24), (x) => fits(f(...x)))
    return { goal: 'A queen sees all cells in her row, her column and both diagonals. Nothing blocks her view. Tap every empty cell that neither Q can see.', board: grid(5, span(0, 24).map((i) => (i === a || i === b ? 'Q' : ''))), answer: f(a, b), any: true }
  }],
  ['magic-corners', 'Magic corners', 'Grids', 2, (r) => {
    const f = (g) => {
      const o = []
      for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let x = 0; x < 5; x++) for (let y = x + 1; y < 5; y++) {
        const p = [a * 5 + x, a * 5 + y, b * 5 + x, b * 5 + y]
        if (p.every((i) => g[i] === g[p[0]])) o.push(p)
      }
      return o
    }
    const g = until(() => [...chars(r, 25, 'abcd')], (x) => f(x).length === 1)
    return { goal: 'Four cells with the same letter are the corners of a rectangle. Its sides follow the grid lines. Tap the four corners. There is only one such rectangle.', board: grid(5, g), answer: f(g)[0], any: true }
  }],
  ['stones-fall-down', 'Stones fall down', 'Simulation', 1, (r) => {
    const f = (g) => span(0, 4).flatMap((x) => { const n = span(0, 3).filter((y) => g[y * 5 + x] === 'o').length; return span(4 - n, 3).map((y) => y * 5 + x) })
    const g = until(() => list(r, 20, 0, 9).map((x) => (x < 4 ? 'o' : '')), (x) => fits(f(x), 5, 9) && x.slice(15).includes('') && x.slice(0, 5).includes('o'))
    return { goal: 'All stones o fall straight down until they hit the bottom or another stone. Tap every cell that has a stone at the end.', board: grid(5, g), answer: up(f(g)), any: true }
  }],
  ['code-paints-cells', 'Code paints cells', 'Loops', 1, (r) => {
    const f = (a, k, m) => where(Array(20).fill(0), (_, i) => (div(i, 5) * a + (i % 5) * k) % m === 0)
    const [a, k, m] = until(() => [r(1, 3), r(2, 4), r(3, 5)], (x) => fits(f(...x)))
    const g = f(a, k, m)
    return { goal: 'y is the row and x is the column. Both start at 0, at the top left. Tap every cell that this code paints.', code: c`for (int y = 0; y < 4; y++)
  for (int x = 0; x < 5; x++)
    if ((${a} * y + ${k} * x) % ${m} == 0) paint[y][x] = true;`, board: grid(5, span(0, 19).map((i) => `${div(i, 5)},${i % 5}`)), answer: g, any: true }
  }],
  ['loop-walks-the-grid', 'Loop walks the grid', 'Grids', 1, (r) => {
    const [y, x, a, b] = [r(0, 4), r(0, 4), r(1, 4), r(1, 4)]
    const o = span(0, 4).map((i) => ((y + a * i) % 5) * 5 + ((x + b * i) % 5))
    return { goal: 'y is the row and x is the column. Both start at 0, at the top left. Tap the cells in the order the code visits them.', code: c`int y = ${y}, x = ${x};
for (int i = 0; i < 5; i++) {
  visit[y][x] = i;
  y = (y + ${a}) % 5;
  x = (x + ${b}) % 5;
}`, board: grid(5, span(0, 24).map((i) => `${div(i, 5)},${i % 5}`)), answer: o }
  }],
  ['laser-and-mirrors', 'Laser and mirrors', 'Simulation', 2, (r) => {
    const make = () => {
      const g = list(r, 30, 0, 11).map((x) => (x < 2 ? '/' : x < 4 ? '\\' : ''))
      const s = r(0, 4)
      const o = []
      let [y, x, a, b, n] = [s, 0, 0, 1, 0]
      while (y >= 0 && y < 5 && x >= 0 && x < 6 && n++ < 60) {
        const i = y * 6 + x
        if (g[i] === '/') [a, b] = [-b, -a]
        if (g[i] === '\\') [a, b] = [b, a]
        if (g[i]) o.push(i)
        y += a
        x += b
      }
      return [g, s, o]
    }
    const [g, s, o] = until(make, (x) => fits(x[2], 3, 7) && kinds(x[2]) === x[2].length)
    return { goal: `A laser comes from the left into row ${s + 1}, counted from the top. Every / and \\ is a mirror and turns the laser by 90 degrees. Tap the mirrors it hits, in order.`, board: grid(6, g), answer: o }
  }],
  ['sieve-of-three', 'Crossed out by three', 'Math', 1, (r) => {
    const a = r(2, 40)
    const g = span(a, a + 29)
    const f = where(g, (x) => x % 3 === 0 && x % 2)
    const k = where(g, (x) => x % 5 === 0 && x % 2 && x % 3)
    const p = r(0, 1)
    return { goal: p ? 'You cross out every number that 2 divides, then every number that 3 divides. Tap the numbers that 5 divides and that are not crossed out yet.' : 'You cross out every number that 2 divides. Tap the numbers that 3 divides and that are not crossed out yet.', board: grid(6, g), answer: p ? k : f, any: true }
  }],
  ['covered-by-both', 'Covered by both', 'Intervals', 1, (r) => {
    const f = () => { const [a, b] = [up(some(r, 2, 0, 4)), up(some(r, 2, 0, 4))]; return [a[0], b[0], a[1], b[1]] }
    const on = (z, i) => div(i, 5) >= z[0] && div(i, 5) <= z[2] && i % 5 >= z[1] && i % 5 <= z[3]
    const [a, b] = until(() => [f(), f()], ([x, y]) => fits(where(Array(25).fill(0), (_, i) => on(x, i) && on(y, i))) && x.join() !== y.join())
    const t = (z) => `rows ${z[0]} to ${z[2]} and columns ${z[1]} to ${z[3]}`
    return { goal: `Each cell shows row,column. Carpet A covers ${t(a)}. Carpet B covers ${t(b)}. Both ends count. Tap every cell that lies under both carpets.`, board: grid(5, span(0, 24).map((i) => `${div(i, 5)},${i % 5}`)), answer: where(Array(25).fill(0), (_, i) => on(a, i) && on(b, i)), any: true }
  }],
  ['ice-slide', 'Ice slide', 'Simulation', 2, (r) => {
    const make = () => {
      const g = maze(r, 5, 6, 2)
      const s = r(0, 29)
      g[s] = '.'
      const [t, o] = [[], [s]]
      for (let i = 0; i < 4; i++) {
        const k = r(0, 3)
        let x = o.at(-1)
        for (;;) {
          const y = near(x, 5, 6, [sides[k]])[0]
          if (y === undefined || g[y] === '#') break
          x = y
        }
        t.push(['up', 'right', 'down', 'left'][k])
        o.push(x)
      }
      return [g, t, o]
    }
    const [g, t, o] = until(make, (x) => kinds(x[2]) === 5)
    return { goal: `The floor is ice. You slide until a wall or the border stops you. You go ${t.join(', ')}. Tap the cell where you stop after each slide, in order.`, board: grid(6, blank(g), paint(g, o[0])), answer: o.slice(1) }
  }],

  // Graphs
  ['ripple-map', 'Ripple map', 'Graphs', 1, (r) => {
    const g = net(r, 7, 2)
    const s = r(0, 6)
    return { goal: `BFS starts at ${letter(s)}. Neighbors join the queue in alphabet order. Tap all rooms in the order they leave the queue.`, board: ring(g), answer: dists(7, s, (x) => g[x])[1] }
  }],
  ['cave-diver', 'Cave diver', 'Graphs', 1, (r) => {
    const g = net(r, 7, 2)
    const s = r(0, 6)
    const o = []
    const go = (x) => {
      o.push(x)
      for (const y of g[x]) if (!o.includes(y)) go(y)
    }
    go(s)
    return { goal: `DFS starts at ${letter(s)}. It always goes to the unvisited neighbor that is first in the alphabet, and goes back when there is none. Tap all rooms in the order of the first visit.`, board: ring(g), answer: o }
  }],
  ['fewest-roads', 'Fewest roads', 'Graphs', 1, (r) => {
    const make = () => {
      const g = net(r, 8, 3)
      const [s, t] = some(r, 2, 0, 7)
      return [g, s, t, paths(8, s, t, (x) => g[x])]
    }
    const [g, s, t, p] = until(make, (x) => x[3].length === 1 && x[3][0].length > 3)
    return { goal: `Tap the way from ${letter(s)} to ${letter(t)} with the fewest roads, in order. Tap both ends too. There is only one such way.`, board: ring(g), answer: p[0] }
  }],
  ['dead-ends', 'Dead ends', 'Graphs', 0, (r) => {
    const g = until(() => net(r, 8, 1), (x) => x.filter((y) => y.length === 1).length > 1)
    return { goal: 'Tap every room with exactly one road.', board: ring(g), answer: where(g, (x) => x.length === 1), any: true }
  }],
  ['odd-doors', 'Odd doors', 'Graphs', 1, (r) => {
    const g = until(() => net(r, 7, 3), (x) => x.some((y) => y.length % 2))
    return { goal: 'Tap every room with an odd number of roads.', board: ring(g), answer: where(g, (x) => x.length % 2), any: true }
  }],
  ['quest-order', 'Quest order', 'Graphs', 1, (r) => {
    const p = mix(r, span(0, 6))
    const g = Array(7).fill(0).map(() => [])
    for (let i = 0; i < 6; i++) g[p[i]].push(p[i + 1])
    for (const [i, j] of few(r, [[0, 2], [1, 3], [2, 5], [0, 4], [3, 6]], 3)) g[p[i]].push(p[j])
    return { goal: 'An arrow from X to Y means that quest X must be done before quest Y. Tap all quests in the order you do them. Only one order works.', board: ring(g, null, true), answer: p }
  }],
  ['going-in-circles', 'Going in circles', 'Graphs', 2, (r) => {
    const make = () => {
      const g = net(r, 8, 1)
      const d = g.map((x) => new Set(x))
      for (let k = 0; k < 8; k++) d.forEach((x, i) => {
        if (x.size !== 1) return
        const [j] = x
        d[j].delete(i)
        x.clear()
      })
      return [g, where(d, (x) => x.size)]
    }
    const [g, o] = until(make, (x) => fits(x[1], 3))
    return { goal: 'This map has exactly one cycle, a round trip that uses no road twice. Tap every room on the cycle.', board: ring(g), answer: o, any: true }
  }],
  ['weak-spots', 'Weak spots', 'Graphs', 2, (r) => {
    const f = (g) => where(g, (_, i) => dists(7, i ? 0 : 1, (x) => g[x].filter((y) => y !== i))[1].length < 6)
    const g = until(() => net(r, 7, 3), (x) => fits(f(x)))
    return { goal: 'All rooms are joined by roads. Tap every room that splits the others into separate parts if you remove it with its roads.', board: ring(g), answer: f(g), any: true }
  }],
  ['friends-of-friends', 'Friends of friends', 'Graphs', 1, (r) => {
    const make = () => { const g = net(r, 8, 2); const s = r(0, 7); return [g, s, where(dists(8, s, (x) => g[x])[0], (x) => x === 2)] }
    const [g, s, o] = until(make, (x) => fits(x[2]))
    return { goal: `A line joins two friends. Tap everyone who is not a friend of ${letter(s)} but has a friend in common with ${letter(s)}.`, board: ring(g), answer: o, any: true }
  }],
  ['cut-off', 'Cut off', 'Graphs', 0, (r) => {
    const make = () => {
      const g = Array(8).fill(0).map(() => new Set())
      for (let i = 0; i < 6; i++) {
        const [a, b] = some(r, 2, 0, 7)
        g[a].add(b)
        g[b].add(a)
      }
      const s = r(0, 7)
      const h = g.map((x) => up([...x]))
      return [h, s, dists(8, s, (x) => h[x])[1]]
    }
    const [g, s, q] = until(make, (x) => fits(x[2], 3, 6))
    return { goal: `Tap every room that you cannot reach from ${letter(s)}.`, board: ring(g), answer: where(g, (_, i) => !q.includes(i)), any: true }
  }],
  ['cheapest-ticket', 'Cheapest ticket', 'Graphs', 2, (r) => {
    const make = () => {
      const g = net(r, 6, 3)
      const w = weigh(r, g)
      const d = far(g, w)
      const t = d.indexOf(Math.max(...d))
      const go = (x) => (x ? g[x].filter((y) => d[y] + w(x, y) === d[x]).flatMap(go).map((p) => [...p, x]) : [[0]])
      return [g, w, t, go(t)]
    }
    const [g, w, t, p] = until(make, (x) => x[3].length === 1 && x[3][0].length > 2)
    const b = ring(g)
    return { goal: `The number on a road is its price. Tap the cheapest way from A to ${letter(t)}, in order. Tap both ends too. There is only one cheapest way.`, board: { ...b, edges: b.edges.map(([i, j]) => [i, j, String(w(i, j))]) }, answer: p[0] }
  }],
  ['closest-first', 'Closest first', 'Graphs', 2, (r) => {
    const make = () => { const g = net(r, 6, 3); const w = weigh(r, g); return [g, w, far(g, w)] }
    const [g, w, d] = until(make, (x) => kinds(x[2]) === 6)
    const b = ring(g)
    return { goal: 'The number on a road is its length. Tap all towns from closest to A to farthest from A, by the shortest way. A is the first one.', board: { ...b, edges: b.edges.map(([i, j]) => [i, j, String(w(i, j))]) }, answer: up(d).map((x) => d.indexOf(x)) }
  }],
  ['same-team', 'Same team', 'Graphs', 2, (r) => {
    const make = () => {
      const g = net(r, 8, 2)
      const [d] = dists(8, 0, (x) => g[x])
      return [g, d]
    }
    const [g, d] = until(make, ([x, y]) => x.every((a, i) => a.every((j) => (y[i] + y[j]) % 2)) && fits(where(y, (z) => z % 2 === 0)))
    return { goal: 'Each room gets red or blue paint. Rooms that share a road must have different colors. A is red. Tap every red room, with A.', board: ring(g), answer: where(d, (x) => x % 2 === 0), any: true }
  }],
  ['one-way-city', 'One way city', 'Graphs', 1, (r) => {
    const make = () => {
      const g = Array(7).fill(0).map(() => new Set())
      for (let i = 0; i < 9; i++) {
        const [a, b] = some(r, 2, 0, 6)
        if (!g[b].has(a)) g[a].add(b)
      }
      const h = g.map((x) => up([...x]))
      const s = r(0, 6)
      return [h, s, dists(7, s, (x) => h[x])[1].slice(1)]
    }
    const [g, s, q] = until(make, (x) => fits(x[2], 3, 5))
    return { goal: `Roads go only in the direction of the arrow. Tap every place you can reach from ${letter(s)}. Do not tap ${letter(s)}.`, board: ring(g, null, true), answer: up(q), any: true }
  }],
  ['search-the-tree', 'Search the tree', 'Binary search', 1, (r) => {
    const make = () => {
      const t = search(r, 9)
      const x = one(r, up(Object.keys(t).map(Number)).slice(4))
      const o = []
      for (let y = x; y; y >>= 1) o.unshift(y)
      return [t, x, o]
    }
    const [t, x, o] = make()
    const { board, ids } = wood(t)
    return { goal: `In this tree everything on the left of a node is smaller and everything on the right is bigger. You search for ${t[x]} from the top. Tap the nodes you visit, in order, with the first and the last one.`, board, answer: o.map((y) => ids.indexOf(y)) }
  }],
  ['branch-office', 'Whole branch', 'Recursion', 1, (r) => {
    const make = () => {
      const t = plant(r, 8)
      const x = r(2, 7)
      const o = Object.keys(t).map(Number).filter((y) => { while (y > x) y >>= 1; return y === x })
      return [t, x, o]
    }
    const [t, x, o] = until(make, (y) => fits(y[2], 3))
    const { board, ids } = wood(t)
    return { goal: `Tap ${t[x]} and every node below it in the tree.`, board, answer: up(o.map((y) => ids.indexOf(y))), any: true }
  }],
  ['left-first-walk', 'Left first walk', 'Recursion', 1, (r) => {
    const t = plant(r, 8)
    const { board, ids } = wood(t)
    const go = (x) => (t[x] ? [x, ...go(2 * x), ...go(2 * x + 1)] : [])
    return { goal: 'visit(x) taps x, then visits the left part below x, then the right part. A child drawn to the left is the left child. Start at the top and tap all nodes in this order.', board, answer: go(1).map((x) => ids.indexOf(x)) }
  }],
  ['bottom-up-count', 'Bottom of the tree', 'Recursion', 0, (r) => {
    const t = plant(r, 8)
    const { board, ids } = wood(t)
    const o = ids.filter((x) => !t[2 * x] && !t[2 * x + 1])
    return o.length > 1 ? { goal: 'Tap every node with nothing below it.', board, answer: o.map((x) => ids.indexOf(x)), any: true } : { goal: 'Tap every node with something below it.', board, answer: ids.filter((x) => !o.includes(x)).map((x) => ids.indexOf(x)), any: true }
  }],
  ['heap-repair', 'Heap repair', 'Stacks and queues', 2, (r) => {
    const make = () => {
      const v = up(some(r, 8, 1, 60)).reverse()
      const t = {}
      const g = [v[0], ...mix(r, v.slice(1, 3)), ...mix(r, v.slice(3, 7)), v[7]]
      g.forEach((x, i) => (t[i + 1] = x))
      const i = r(4, 8)
      t[i] = r(20, 80)
      const o = [i]
      const u = { ...t }
      let x = i
      while (x > 1 && u[x] > u[x >> 1]) {
        ;[u[x], u[x >> 1]] = [u[x >> 1], u[x]]
        x >>= 1
        o.push(x)
      }
      return [t, o, i]
    }
    const [t, o, i] = until(make, (x) => kinds(Object.values(x[0])) === 8 && x[1].length > 1)
    const { board, ids } = wood(t)
    return { goal: `In a heap every node is bigger than the nodes below it. The node ${t[i]} is new. While it is bigger than the node above it, they swap. Tap the places where ${t[i]} stands, in order, from now to the end.`, board, answer: o.map((x) => ids.indexOf(x)) }
  }],
  ['arrow-walk', 'Arrow walk', 'Graphs', 0, (r) => {
    const g = span(0, 6).map((i) => [until(() => r(0, 6), (x) => x !== i)])
    const s = r(0, 6)
    const o = [s]
    while (!o.includes(g[o.at(-1)][0])) o.push(g[o.at(-1)][0])
    return { goal: `Start at ${letter(s)} and follow the arrows. Stop when the next place is one you had before. Tap all places you had, in order, with ${letter(s)} as the first one.`, board: ring(g, null, true), answer: o }
  }],
]
