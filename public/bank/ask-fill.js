import { bits, c, chars, div, few, gcd, letter, list, mix, net, one, some, span, sum, until, up } from './ask-help.js'

const kinds = (a) => new Set(a).size
const spots = (r, ys, xs, n) => mix(r, ys.flatMap((y) => xs.map((x) => [y, x]))).slice(0, n)
const cols = (rows, ...xs) => rows.flatMap((_, y) => xs.map((x) => [y, x]))
const lay = (name, a) => [name, ...a]
const join = (a) => a.join(' ') || 'empty'

export const fills = [
  // Loops
  ['two-counters', 'Two counters', 'Loops', 0, (r) => {
    let [x, y] = [r(1, 9), r(1, 9)]
    const [a, b] = [r(2, 3), r(1, 4)]
    const [p, q] = [x, y]
    const rows = span(1, 4).map((i) => {
      x += y
      y = y * a - b
      return [i, x, y]
    })
    return { goal: 'Fill in x and y after each round of the loop.', code: c`int x = ${p}, y = ${q};
for (int i = 1; i <= 4; i++) {
  x += y;
  y = y * ${a} - ${b};
}`, head: ['i', 'x', 'y'], rows, hide: cols(rows, 1, 2).slice(r(0, 1) * 2) }
  }],
  ['rows-of-work', 'Rows of work', 'Loops', 1, (r) => {
    const [n, m, k] = [5, r(6, 12), r(2, 4)]
    const rows = span(1, n).map((i) => [i, span(0, 99).filter((j) => i + j * k <= m).length])
    return { goal: 'How often does cnt++ run for each i?', code: c`for (int i = 1; i <= 5; i++)
  for (int j = i; j <= ${m}; j += ${k}) cnt++;`, head: ['i', 'cnt++ runs'], rows, hide: cols(rows, 1) }
  }],
  ['halving-log', 'Halving log', 'Loops', 0, (r) => {
    const n = r(20, 120)
    let [x, s] = [n, 0]
    const rows = span(1, 4).map((i) => {
      s += x % 2
      x = div(x, 2)
      return [i, x, s]
    })
    return { goal: 'Fill in x and s after each round.', code: c`int x = ${n}, s = 0;
for (int i = 1; i <= 4; i++) {
  s += x % 2;
  x /= 2;
}`, head: ['round', 'x', 's'], rows, hide: cols(rows, 1, 2) }
  }],
  ['chase-the-tail', 'Chase the tail', 'Loops', 1, (r) => {
    let [a, b] = [r(1, 6), r(1, 6)]
    const [p, q, k] = [a, b, r(1, 3)]
    const rows = span(1, 5).map((i) => {
      ;[a, b] = [b, a + b - k]
      return [i, a, b]
    })
    return { goal: 'Fill in a and b after each round.', code: c`int a = ${p}, b = ${q};
for (int i = 1; i <= 5; i++) {
  int t = a + b - ${k};
  a = b;
  b = t;
}`, head: ['round', 'a', 'b'], rows, hide: spots(r, [1, 2, 3, 4], [1, 2], 6) }
  }],

  // Math
  ['remainder-ladder', 'Remainder ladder', 'Math', 1, (r) => {
    const make = () => {
      let [a, b] = [r(40, 99), r(20, 60)]
      const o = []
      while (b) {
        o.push([a, b, a % b])
        ;[a, b] = [b, a % b]
      }
      return o
    }
    const rows = until(make, (x) => x.length > 3 && x.length < 6)
    return { goal: 'Each new row takes b as the new a, and a % b as the new b. It stops when a % b is 0. Fill in the gaps.', head: ['a', 'b', 'a % b'], rows, hide: [[0, 2], ...cols(rows.slice(1), 0, 1, 2).map(([y, x]) => [y + 1, x])].slice(0, 7) }
  }],
  ['cut-and-rest', 'Cut and rest', 'Math', 0, (r) => {
    const a = until(() => list(r, 4, 10, 80).map((x) => [x, r(3, 9)]), (x) => kinds(x.map(String)) === 4)
    const rows = a.map(([x, y]) => [x, y, div(x, y), x % y])
    return { goal: 'a and b are ints. Fill in the results.', head: ['a', 'b', 'a / b', 'a % b'], rows, hide: cols(rows, 2, 3) }
  }],
  ['power-wheel', 'Power wheel', 'Math', 1, (r) => {
    const [a, m] = [r(2, 9), r(7, 15)]
    let x = 1
    const rows = span(1, 6).map((i) => [i, (x = (x * a) % m)])
    return { goal: `x starts at 1. Each round does x = x * ${a} % ${m}. Fill in x.`, head: ['round', 'x'], rows, hide: cols(rows, 1) }
  }],
  ['divisor-partners', 'Divisor partners', 'Math', 1, (r) => {
    const n = one(r, [36, 48, 60, 72, 80, 84, 90, 96, 100, 108, 112, 120, 126, 132, 140, 144, 150, 160, 168, 180, 192, 200, 210, 216])
    const rows = span(1, 20).filter((i) => i * i <= n && n % i === 0).slice(-4).map((i) => [i, n / i])
    return { goal: `The product of each row is ${n}. These are the last four pairs that a loop up to the root of ${n} finds. Fill in the gaps.`, head: ['i', `${n} / i`], rows, hide: [[0, 1], [1, r(0, 1)], [2, 1], [3, 1]] }
  }],
  ['base-factory', 'Base factory', 'Math', 1, (r) => {
    const [n, b] = [r(60, 240), r(3, 5)]
    const rows = []
    for (let x = n; x; x = div(x, b)) rows.push([x, x % b, div(x, b)])
    return { goal: `The number ${n} is turned into base ${b}. Each row starts with the last value of the row above. Fill in the gaps.`, head: ['x', `x % ${b}`, `x / ${b}`], rows, hide: cols(rows, 1, 2).slice(0, 8) }
  }],
  ['number-pyramid', 'Number pyramid', 'Math', 1, (r) => {
    const a = list(r, 5, 1, 9)
    const p = [a]
    for (let i = 0; i < 3; i++) p.push(p[i].slice(1).map((x, j) => x + p[i][j]))
    const rows = p.map((x, i) => [...x, ...Array(i).fill('-')])
    return { goal: 'Each number is the sum of the number above it and the number above and one to the right. A - is an empty place. Fill in the gaps.', head: ['1', '2', '3', '4', '5'], rows, hide: [[1, 0], [1, 1], [1, 3], [2, 0], [2, 2], [3, 0], [3, 1]] }
  }],
  ['lowest-meeting', 'Shared rhythm', 'Math', 1, (r) => {
    const rows = until(() => list(r, 3, 2, 5).map((k) => { const [x, y] = some(r, 2, 2, 6); return [k * x, k * y, gcd(k * x, k * y), (k * x * k * y) / gcd(k * x, k * y)] }), (x) => kinds(x.map(String)) === 3)
    return { goal: 'gcd is the biggest number that divides both. lcm is the smallest positive number that both divide. Fill in the table.', head: ['a', 'b', 'gcd', 'lcm'], rows, hide: cols(rows, 2, 3) }
  }],

  // Strings
  ['letter-wheel', 'Letter wheel', 'Strings', 1, (r) => {
    const [s, k] = [until(() => some(r, 5, 0, 25), (x) => x.some((y) => y > 20)), r(3, 9)]
    const f = (x) => String.fromCharCode(97 + x)
    const rows = s.map((x) => [f(x), x, (x + k) % 26, f((x + k) % 26)])
    return { goal: `a is 0, b is 1, and so on up to z, which is 25. The code adds ${k} and starts again at a after z. Fill in the gaps.`, head: ['letter', 'number', 'new number', 'new letter'], rows, hide: rows.flatMap((_, y) => [[y, 2], ...(y < 3 ? [[y, 3]] : [])]) }
  }],
  ['bracket-depth', 'Bracket depth', 'Strings', 0, (r) => {
    const s = until(() => '(' + chars(r, 7, '()'), (x) => { let d = 0; return [...x].every((y) => (d += y === '(' ? 1 : -1) >= 0) && x.includes('((') && x.includes(')') })
    let d = 0
    const n = [...s].map((x) => (d += x === '(' ? 1 : -1))
    return { goal: 'depth is how many brackets are open after each step. Fill it in.', head: lay('step', span(1, 8)), rows: [lay('bracket', [...s]), lay('depth', n)], hide: span(1, 8).map((x) => [1, x]) }
  }],
  ['string-knife', 'String knife', 'Strings', 0, (r) => {
    const s = one(r, ['keyboard', 'backpack', 'starfish', 'notebook', 'firework', 'snowball', 'football'])
    const a = until(() => list(r, 4, 0, 5).map((x) => [x, r(1, 3)]), (x) => kinds(x.map(String)) === 4)
    const rows = a.map(([x, n]) => [`s.substr(${x}, ${n})`, s.substr(x, n)])
    return { goal: `s is "${s}". The first number of substr is the start index, from 0. The second is the length. Type the results without quotes.`, head: ['call', 'result'], rows, hide: cols(rows, 1) }
  }],
  ['letter-ledger', 'Letter ledger', 'Strings', 0, (r) => {
    const s = until(() => chars(r, 12, 'aabbbcdd'), (x) => kinds([...x]) === 4)
    const rows = [...'abcd'].map((x) => [x, s.split(x).length - 1, s.indexOf(x), s.lastIndexOf(x)])
    return { goal: `Look at the string ${s}. Indexes start at 0. Fill in the table.`, head: ['letter', 'count', 'first index', 'last index'], rows, hide: spots(r, [0, 1, 2, 3], [1, 2, 3], 7) }
  }],
  ['word-duel', 'Word duel', 'Strings', 1, (r) => {
    const [a, b] = until(() => [chars(r, 4, 'abc'), chars(r, 4, 'abc')], ([x, y]) => x !== y && [...x].some((z) => y.includes(z)))
    const d = [Array(5).fill(0)]
    for (let i = 1; i <= 4; i++) {
      d.push([0])
      for (let j = 1; j <= 4; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1])
    }
    return { goal: 'If the row letter and the column letter are equal, the cell is the cell up and left plus 1. If not, it is the bigger one of the cell above and the cell to the left. Outside the table all is 0.', head: ['', ...b].map((x, i) => (i ? `${x} (${i})` : 'letter')), rows: [...a].map((x, i) => [x, ...d[i + 1].slice(1)]), hide: [[1, 2], [1, 3], [2, 1], [2, 3], [2, 4], [3, 2], [3, 3], [3, 4]] }
  }],

  // Sorting
  ['bubble-passes', 'Bubble passes', 'Sorting', 1, (r) => {
    const a = until(() => some(r, 5, 1, 30), (x) => x.indexOf(Math.min(...x)) > 2)
    const b = [...a]
    const rows = [lay('start', a)]
    for (let t = 1; t < 3; t++) {
      for (let i = 0; i < 4; i++) if (b[i] > b[i + 1]) [b[i], b[i + 1]] = [b[i + 1], b[i]]
      rows.push(lay(`pass ${t}`, b))
    }
    return { goal: 'A pass goes from left to right once and swaps two neighbors when the left one is bigger. Fill in the list after each pass.', head: ['', '0', '1', '2', '3', '4'].map((x) => x || 'time'), rows, hide: [1, 2].flatMap((y) => few(r, [1, 2, 3, 4, 5], 4).map((x) => [y, x])) }
  }],
  ['counting-shelf', 'Counting shelf', 'Sorting', 1, (r) => {
    const a = list(r, 9, 0, 4)
    const n = span(0, 4).map((x) => a.filter((y) => y === x).length)
    const s = n.map((_, i) => sum(n.slice(0, i)))
    return { goal: `The list ${a.join(' ')} gets sorted. How many of each value are there? At which index does the first one stand, or would it stand, after sorting? That is the number of smaller values. Indexes start at 0.`, head: ['value', 'count', 'first index'], rows: span(0, 4).map((i) => [i, n[i], s[i]]), hide: cols(n, 1, 2).slice(2) }
  }],
  ['who-goes-first', 'Who goes first?', 'Sorting', 1, (r) => {
    const rows = until(() => list(r, 5, 11, 49).map((x) => [x, until(() => (r(0, 2) ? r(1, 4) * 10 + (x % 10) : r(11, 49)), (y) => y !== x)]), (x) => kinds(x.map((y) => +(y[0] % 10 !== y[1] % 10 ? y[0] % 10 < y[1] % 10 : y[0] > y[1]))) > 1 && x.filter((y) => y[0] % 10 === y[1] % 10).length > 1).map(([x, y]) => [x, y, x % 10 !== y % 10 ? String(x % 10 < y % 10) : String(x > y)])
    return { goal: 'What does f(x, y) return? Type true or false.', code: c`bool f(int x, int y) {
  if (x % 10 != y % 10) return x % 10 < y % 10;
  return x > y;
}`, head: ['x', 'y', 'f(x, y)'], rows, hide: cols(rows, 2) }
  }],
  ['merge-diary', 'Merge diary', 'Two pointers', 1, (r) => {
    const v = some(r, 8, 1, 40)
    const [a, b] = [up(v.slice(0, 4)), up(v.slice(4))]
    let [i, j] = [0, 0]
    const rows = span(1, 5).map((k) => {
      const x = j > 3 || (i < 4 && a[i] < b[j]) ? a[i++] : b[j++]
      return [k, x, i, j]
    })
    return { goal: `Merge a = {${a.join(', ')}} and b = {${b.join(', ')}}. Each step takes the smaller front number. i and j count how many numbers were taken from a and b. Fill in the gaps.`, head: ['step', 'taken', 'i', 'j'], rows, hide: [...cols(rows, 1), [1, 2], [3, 3], [4, 2]] }
  }],
  ['selection-diary', 'Selection diary', 'Sorting', 1, (r) => {
    const a = until(() => some(r, 5, 1, 40), (x) => x.every((y, i) => up(x)[i] !== y))
    const b = [...a]
    const rows = [lay('start', a)]
    for (let i = 0; i < 3; i++) {
      const j = b.indexOf(Math.min(...b.slice(i)))
      ;[b[i], b[j]] = [b[j], b[i]]
      rows.push(lay(`swap ${i + 1}`, b))
    }
    return { goal: 'Swap 1 brings the smallest number to index 0. Swap 2 brings the smallest of the rest to index 1. Swap 3 does the same for index 2. If the number is already there, nothing changes. Fill in the list.', head: ['time', '0', '1', '2', '3', '4'], rows, hide: [...few(r, [1, 2, 3, 4, 5], 2).map((x) => [1, x]), ...few(r, [1, 2, 3, 4, 5], 3).map((x) => [2, x]), ...few(r, [1, 2, 3, 4, 5], 3).map((x) => [3, x])] }
  }],

  // Prefix sums
  ['running-total', 'Running total', 'Prefix sums', 0, (r) => {
    const a = list(r, 7, 1, 9)
    let s = 0
    const p = a.map((x) => (s += x))
    const h = up(some(r, 3, 1, 7))
    return { goal: 'p[i] is a[0] + ... + a[i]. Fill in both rows.', head: lay('i', span(0, 6)), rows: [lay('a', a), lay('p', p)], hide: [...h.map((x) => [0, x]), ...span(1, 7).filter((x) => !h.includes(x) && !h.includes(x + 1)).map((x) => [1, x])] }
  }],
  ['step-marks', 'Step marks', 'Prefix sums', 1, (r) => {
    const s = until(() => list(r, 3, 0, 4).map((l) => [l, r(l, 5), r(1, 5)]), (x) => kinds(x.map(String)) === 3)
    const d = Array(7).fill(0)
    for (const [x, y, z] of s) {
      d[x] += z
      d[y + 1] -= z
    }
    const t = span(0, 5).map((i) => sum(d.slice(0, i + 1)))
    return { goal: `Three orders add coins to cells: ${s.map(([x, y, z]) => `${z} to each cell from ${x} to ${y}`).join(', ')}. Both ends count. Fill in how many coins each cell has.`, head: lay('cell', span(0, 5)), rows: [lay('coins', t)], hide: span(1, 6).map((x) => [0, x]) }
  }],
  ['best-left-best-right', 'Best left, best right', 'Prefix sums', 1, (r) => {
    const a = list(r, 6, 1, 30)
    return { goal: 'left is the biggest number from the start up to i. right is the biggest number from i to the end. Both include i.', head: lay('i', span(0, 5)), rows: [lay('a', a), lay('left', a.map((_, i) => Math.max(...a.slice(0, i + 1)))), lay('right', a.map((_, i) => Math.max(...a.slice(i))))], hide: spots(r, [1, 2], [1, 2, 3, 4, 5, 6], 8) }
  }],
  ['corner-sums', 'Corner sums', 'Prefix sums', 2, (r) => {
    const g = span(0, 2).map(() => list(r, 3, 0, 6))
    const f = (y, x) => sum(g.slice(0, y + 1).flatMap((q) => q.slice(0, x + 1)))
    return { goal: `Look at this map. Each cell of the table is the sum of the rectangle from the top left corner to that cell. Fill in the gaps.\n${g.map((x) => x.join(' ')).join('\n')}`, head: ['row', 'col 0', 'col 1', 'col 2'], rows: span(0, 2).map((y) => [y, f(y, 0), f(y, 1), f(y, 2)]), hide: [[0, 2], [1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [2, 3]] }
  }],
  ['xor-trail', 'Xor trail', 'Bits', 2, (r) => {
    const a = list(r, 6, 1, 15)
    let s = 0
    return { goal: 'x starts at 0. Each step does x = x ^ a[i]. Fill in x after each step.', head: lay('i', span(0, 5)), rows: [lay('a', a), lay('x', a.map((y) => (s ^= y)))], hide: span(2, 6).map((x) => [1, x]) }
  }],
  ['letters-so-far', 'Letters so far', 'Prefix sums', 1, (r) => {
    const s = until(() => chars(r, 6, 'aabc'), (x) => kinds([...x]) === 3)
    const f = (x) => span(1, 6).map((i) => s.slice(0, i).split(x).length - 1)
    return { goal: 'Each cell says how many of that letter are in the word up to and including that place.', head: lay('word', [...s].map((x, i) => `${i}: ${x}`)), rows: [lay('a', f('a')), lay('b', f('b')), lay('c', f('c'))], hide: spots(r, [0, 1, 2], [2, 3, 4, 5, 6], 8) }
  }],

  // Two pointers
  ['pincer-log', 'Pincer log', 'Two pointers', 1, (r) => {
    const make = () => {
      const a = up(some(r, 8, 1, 30))
      const [x, y] = up(some(r, 2, 1, 6))
      const k = a[x] + a[y]
      let [i, j] = [0, 7]
      const o = []
      while (i < j) {
        o.push([i, j, a[i] + a[j]])
        if (a[i] + a[j] === k) break
        a[i] + a[j] > k ? j-- : i++
      }
      return [a, k, o]
    }
    const [a, k, rows] = until(make, (x) => x[2].length > 3 && x[2].length < 7)
    return { goal: `a = {${a.join(', ')}}. You look for sum ${k}. If the sum is too big, r goes down by 1. If it is too small, l goes up by 1. Indexes start at 0. Fill in the gaps.`, head: ['l', 'r', 'a[l] + a[r]'], rows, hide: [...cols(rows, 0, 1).slice(2), [0, 2]].slice(0, 8) }
  }],
  ['window-log', 'Window log', 'Two pointers', 2, (r) => {
    const [a, k] = [list(r, 6, 1, 8), r(9, 14)]
    let [l, s] = [0, 0]
    const rows = a.map((x, i) => {
      s += x
      while (s > k) s -= a[l++]
      return [i, x, l, s]
    })
    return { goal: `The window adds a[r]. Then, while the sum s is bigger than ${k}, it drops a[l] and l goes up by 1. l and s start at 0. Fill in l and s after each step.`, head: ['r', 'a[r]', 'l', 's'], rows, hide: cols(rows, 2, 3).slice(4) }
  }],
  ['seat-swap-log', 'Seat swap log', 'Two pointers', 0, (r) => {
    const a = some(r, 6, 1, 30)
    const b = [...a]
    const rows = [lay('start', a)]
    for (let i = 0; i < 3; i++) {
      ;[b[i], b[5 - i]] = [b[5 - i], b[i]]
      rows.push(lay(`l = ${i}`, b))
    }
    return { goal: 'The code turns the list around. Fill in the list after each swap.', code: c`for (int l = 0, r = 5; l < r; l++, r--)
  swap(a[l], a[r]);`, head: ['time', '0', '1', '2', '3', '4', '5'], rows, hide: [[1, 1], [1, 6], [2, 2], [2, 5], [2, 6], [3, 3], [3, 4], [3, 1]] }
  }],

  // Binary search
  ['search-diary', 'Search diary', 'Binary search', 1, (r) => {
    const make = () => {
      const [n, x] = [r(40, 100), r(1, 100)]
      let [l, h] = [1, n]
      const o = []
      while (l <= h) {
        const m = div(l + h, 2)
        o.push([l, h, m])
        if (m === x) break
        m < x ? (l = m + 1) : (h = m - 1)
      }
      return [n, x, o]
    }
    const [, x, rows] = until(make, (y) => y[1] <= y[0] && y[2].length > 3 && y[2].length < 7)
    return { goal: `You search for ${x}. m is (l + r) / 2, rounded down. If m is too small, l becomes m + 1. If m is too big, r becomes m - 1. Fill in the gaps.`, head: ['l', 'r', 'm'], rows, hide: [[0, 2], ...cols(rows, 0, 1, 2).slice(3)].slice(0, 7) }
  }],
  ['bound-table', 'Bound table', 'Binary search', 1, (r) => {
    const a = up(list(r, 8, 1, 7))
    const q = up(some(r, 4, 1, 8))
    const rows = q.map((x) => [x, a.filter((y) => y < x).length, a.filter((y) => y <= x).length])
    return { goal: `a = {${a.join(', ')}}. lower is the first index with a[i] >= x. upper is the first index with a[i] > x. Indexes start at 0. If there is none, the answer is 8.`, head: ['x', 'lower', 'upper'], rows, hide: cols(rows, 1, 2) }
  }],
  ['pump-speed-test', 'Pump speed test', 'Binary search', 2, (r) => {
    const [a, k] = [list(r, 3, 8, 30), r(9, 14)]
    const f = (v) => sum(a.map((x) => Math.ceil(x / v)))
    const q = up(some(r, 4, 2, 10))
    const rows = q.map((v) => [v, f(v), f(v) <= k ? 'yes' : 'no'])
    return { goal: `Three tanks hold ${a.join(', ')} liters. A pump with speed v empties v liters per hour. It works on one tank at a time, and a started hour counts as a full hour. How many hours does it need, and is that at most ${k}? Type yes or no.`, head: ['v', 'hours', `at most ${k}?`], rows, hide: cols(rows, 1, 2) }
  }],

  // Stacks and queues
  ['stack-log', 'Stack log', 'Stacks and queues', 0, (r) => {
    const make = () => {
      const [s, o] = [[], []]
      for (let i = 0; i < 7; i++) {
        const go = s.length < 2 || r(0, 1)
        const x = r(1, 9)
        go ? s.push(x) : s.pop()
        o.push([go ? `push ${x}` : 'pop', s.at(-1), s.length])
      }
      return o
    }
    const rows = until(make, (o) => o.filter((x) => x[0] === 'pop').length > 1)
    return { goal: 'The stack is empty at the start. Fill in the top and the size after each step.', head: ['step', 'top', 'size'], rows, hide: [...cols(rows, 1).slice(1), [3, 2], [6, 2]] }
  }],
  ['line-log', 'Line log', 'Stacks and queues', 0, (r) => {
    const make = () => {
      const [q, o] = [[], []]
      for (let i = 0; i < 7; i++) {
        const go = q.length < 2 || r(0, 1)
        const x = r(1, 9)
        go ? q.push(x) : q.shift()
        o.push([go ? `push ${x}` : 'pop', q[0], q.at(-1)])
      }
      return o
    }
    const rows = until(make, (o) => o.filter((x) => x[0] === 'pop').length > 1)
    return { goal: 'The queue is empty at the start. push adds at the back, pop removes the front. Fill in the front and the back after each step.', head: ['step', 'front', 'back'], rows, hide: cols(rows, 1, 2).slice(6) }
  }],
  ['priority-log', 'Priority log', 'Stacks and queues', 1, (r) => {
    const make = () => {
      const [q, o] = [[], []]
      for (let i = 0; i < 8; i++) {
        const go = q.length < 2 || r(0, 1)
        const x = until(() => r(1, 40), (y) => !q.includes(y))
        go ? q.push(x) : q.splice(q.indexOf(Math.max(...q)), 1)
        o.push([go ? `push ${x}` : 'pop', Math.max(...q), q.length])
      }
      return o
    }
    const rows = until(make, (o) => o.filter((x) => x[0] === 'pop').length > 2)
    return { goal: 'pop removes the biggest number. The queue is empty at the start. Fill in the biggest number after each step.', head: ['step', 'top', 'size'], rows, hide: cols(rows, 1).slice(1) }
  }],
  ['next-tower', 'Next tower', 'Stacks and queues', 1, (r) => {
    const a = some(r, 7, 1, 30)
    const f = (i) => { const k = a.findIndex((y, j) => j > i && y > a[i]); return k < 0 ? -1 : k }
    return { goal: 'For each tower write the index of the first higher tower to its right, or -1 if there is none.', head: lay('index', span(0, 6)), rows: [lay('height', a), lay('answer', a.map((_, i) => f(i)))], hide: span(1, 7).map((x) => [1, x]) }
  }],
  ['card-calculator', 'Card calculator', 'Stacks and queues', 1, (r) => {
    const [a, b, d, e] = list(r, 4, 2, 9)
    const [t, u] = [one(r, ['+', '*']), one(r, ['+', '-'])]
    const s = []
    const rows = [a, b, t, d, e, u, '+'].map((x) => {
      if (typeof x === 'number') s.push(x)
      else {
        const [q, p] = [s.pop(), s.pop()]
        s.push(x === '+' ? p + q : x === '*' ? p * q : p - q)
      }
      return [x, join(s)]
    })
    return { goal: 'A number goes on the stack. A sign takes the top two numbers, first the right one and then the left one, and puts the result back. Write the stack from bottom to top, with spaces.', head: ['card', 'stack'], rows, hide: [[2, 1], [3, 1], [4, 1], [5, 1], [6, 1]] }
  }],

  // Sets and maps
  ['tally-log', 'Tally log', 'Sets and maps', 0, (r) => {
    const a = until(() => list(r, 7, 1, 4), (x) => kinds(x) > 2)
    const rows = a.map((x, i) => [x, a.slice(0, i + 1).filter((y) => y === x).length, kinds(a.slice(0, i + 1))])
    return { goal: 'm is an empty map<int, int>. Each step does m[x]++. Fill in m[x] and m.size() after each step.', head: ['x', 'm[x]', 'm.size()'], rows, hide: cols(rows, 1, 2).slice(6) }
  }],
  ['last-seen', 'Last seen', 'Sets and maps', 1, (r) => {
    const a = until(() => [...chars(r, 8, 'abcd')], (x) => kinds(x) > 2)
    const d = a.map((x, i) => i - a.slice(0, i).lastIndexOf(x)).map((x, i) => (a.slice(0, i).includes(a[i]) ? x : 0))
    return { goal: 'gap is how many places ago the same letter came. If it is new, gap is 0.', head: lay('index', span(0, 7)), rows: [lay('letter', a), lay('gap', d)], hide: span(1, 8).map((x) => [1, x]) }
  }],
  ['set-questions', 'Set questions', 'Sets and maps', 1, (r) => {
    const s = up(some(r, 6, 1, 40))
    const q = until(() => some(r, 4, 1, 39), (x) => x.every((y) => y < s[5]) && x.some((y) => s.includes(y)))
    const rows = q.map((x) => [x, s.includes(x) ? 'yes' : 'no', s.find((y) => y >= x)])
    return { goal: `A set<int> has ${mix(r, s).join(', ')}. Is x in the set? What is *s.lower_bound(x), the smallest number that is at least x? Type yes or no in the second column.`, head: ['x', 'in the set?', 'lower_bound'], rows, hide: cols(rows, 1, 2) }
  }],

  // Recursion
  ['formula-ladder', 'Formula ladder', 'Recursion', 0, (r) => {
    const [a, b, k] = [r(1, 4), r(1, 4), r(1, 3)]
    const f = [a, b]
    for (let i = 2; i < 7; i++) f[i] = f[i - 1] + k * f[i - 2]
    return { goal: 'Fill in the values of f.', code: c`int f(int n) {
  if (n == 0) return ${a};
  if (n == 1) return ${b};
  return f(n - 1) + ${k} * f(n - 2);
}`, head: lay('n', span(0, 6)), rows: [lay('f(n)', f)], hide: span(1, 7).map((x) => [0, x]) }
  }],
  ['call-counter', 'Call counter', 'Recursion', 2, (r) => {
    const [g, a] = [r(2, 4), r(2, 5)]
    const b = g + r(0, 1)
    const h = []
    for (let i = 0; i < 12; i++) h[i] = i < b ? 1 : 1 + h[i - 1] + h[i - g]
    const q = span(a, a + 4)
    return { goal: 'How many calls of f happen in total when you call f(n)? The first call counts too.', code: c`void f(int n) {
  if (n < ${b}) return;
  f(n - 1);
  f(n - ${g});
}`, head: lay('n', q), rows: [lay('calls', q.map((i) => h[i]))], hide: span(1, 5).map((x) => [0, x]) }
  }],
  ['power-calls', 'Power calls', 'Recursion', 2, (r) => {
    const [a, n, m] = [r(2, 5), r(9, 31), r(7, 13)]
    const rows = []
    const f = (x) => {
      if (!x) return 1
      const h = f(div(x, 2))
      const v = (h * h * (x % 2 ? a : 1)) % m
      rows.push([x, h, v])
      return v
    }
    f(n)
    return { goal: `f(${n}) is called. The rows show the calls with n > 0, from the last call back to the first. Fill in h and the returned value.`, code: c`int f(int n) {
  if (n == 0) return 1;
  int h = f(n / 2);
  if (n % 2 == 0) return h * h % ${m};
  return h * h * ${a} % ${m};
}`, head: ['n', 'h', 'returns'], rows, hide: cols(rows, 1, 2).slice(1, 9) }
  }],

  // Graphs
  ['distance-board', 'Distance board', 'Graphs', 1, (r) => {
    const g = net(r, 7, 2)
    const s = r(0, 6)
    const d = Array(7).fill(-1)
    d[s] = 0
    const q = [s]
    for (const x of q) for (const y of g[x]) if (d[y] < 0) {
      d[y] = d[x] + 1
      q.push(y)
    }
    return { goal: `What is the smallest number of roads from ${letter(s)} to each room?`, code: g.map((x, i) => `${letter(i)}: ${x.map(letter).join(' ')}`).join('\n'), head: lay('room', span(0, 6).map(letter)), rows: [lay('roads', d)], hide: span(1, 7).filter((x) => x !== s + 1).map((x) => [0, x]) }
  }],
  ['tree-report', 'Tree report', 'Graphs', 1, (r) => {
    const p = [-1, ...span(1, 6).map((i) => r(Math.max(0, i - 3), i - 1))]
    const [d, s] = [[0], Array(7).fill(1)]
    for (let i = 1; i < 7; i++) d[i] = d[p[i]] + 1
    for (let i = 6; i > 0; i--) s[p[i]] += s[i]
    return { goal: 'Node 0 is the root. depth is the number of steps from the root. size counts the node and everything below it.', head: lay('node', span(0, 6)), rows: [lay('parent', p.map((x) => (x < 0 ? 'none' : x))), lay('depth', d), lay('size', s)], hide: [...few(r, span(2, 7), 4).map((x) => [1, x]), ...few(r, span(1, 7), 4).map((x) => [2, x])] }
  }],
  ['team-merger', 'Team merger', 'Graphs', 2, (r) => {
    const p = span(0, 6)
    const rows = until(() => list(r, 5, 0, 0).map(() => some(r, 2, 0, 6)), (x) => kinds(x.map((y) => up(y).join())) === 5).map(([a, b]) => {
      const x = p[a]
      p.forEach((y, i) => y === x && (p[i] = p[b]))
      return [`${a} and ${b}`, p.filter((y) => y === p[a]).length, kinds(p)]
    })
    return { goal: 'There are 7 people, 0 to 6, each in a team alone. Each step joins the teams of two people. If they are in the same team, nothing changes. Fill in how big their team is after the step, and how many teams there are.', head: ['join', 'team size', 'teams'], rows, hide: cols(rows, 1, 2).slice(2) }
  }],
  ['price-board', 'Price board', 'Graphs', 2, (r) => {
    const make = () => {
      const w = [[0, 1, r(1, 9)], [0, 2, r(1, 9)], [1, 2, r(1, 5)], [1, 3, r(2, 9)], [2, 3, r(2, 9)], [2, 4, r(3, 9)], [3, 4, r(1, 5)]]
      const d = [0, 99, 99, 99, 99]
      for (let k = 0; k < 5; k++) for (const [a, b, x] of w) {
        d[a] = Math.min(d[a], d[b] + x)
        d[b] = Math.min(d[b], d[a] + x)
      }
      return [w, d]
    }
    const [w, d] = until(make, ([x, y]) => y[1] < x[0][2] || y[2] < x[1][2])
    return { goal: 'What is the smallest total price from A to each town? Roads work in both directions.', code: w.map(([a, b, x]) => `${letter(a)} - ${letter(b)}: ${x}`).join('\n'), head: lay('town', span(0, 4).map(letter)), rows: [lay('price', d)], hide: span(2, 5).map((x) => [0, x]) }
  }],
  ['doors-per-room', 'Arrow count', 'Graphs', 0, (r) => {
    const e = until(() => list(r, 7, 0, 0).map(() => some(r, 2, 0, 4)), (x) => kinds(x.map(String)) === 7)
    return { goal: `The arrows are ${e.map(([a, b]) => `${letter(a)} to ${letter(b)}`).join(', ')}. How many arrows leave each room, and how many arrive?`, head: lay('room', span(0, 4).map(letter)), rows: [lay('leave', span(0, 4).map((i) => e.filter((x) => x[0] === i).length)), lay('arrive', span(0, 4).map((i) => e.filter((x) => x[1] === i).length))], hide: spots(r, [0, 1], [1, 2, 3, 4, 5], 8) }
  }],

  // Grids and DP
  ['paths-on-the-map', 'Paths on the map', 'Dynamic programming', 1, (r) => {
    const make = () => {
      const w = some(r, 2, 1, 14)
      const d = Array(16).fill(0)
      for (let i = 0; i < 16; i++) d[i] = w.includes(i) ? '#' : i ? (+(i > 3 && d[i - 4]) || 0) + (+(i % 4 > 0 && d[i - 1]) || 0) : 1
      return d
    }
    const d = until(make, (x) => x[15] > 2)
    return { goal: 'You start in the top left cell and only move right or down. # is a wall. Each cell says in how many ways you can get there. Fill in the gaps.', head: ['row', 'col 0', 'col 1', 'col 2', 'col 3'], rows: span(0, 3).map((y) => [y, ...d.slice(y * 4, y * 4 + 4)]), hide: [5, 6, 7, 9, 10, 11, 13, 14, 15].filter((i) => d[i] !== '#').slice(-7).map((i) => [div(i, 4), (i % 4) + 1]) }
  }],
  ['bomb-numbers', 'Bomb numbers', 'Grids', 1, (r) => {
    const g = until(() => list(r, 16, 0, 9).map((x) => x < 3), (x) => x.filter((y) => y).length > 3 && x.filter((y) => y).length < 8)
    const f = (i) => sum(span(0, 15).map((j) => +(j !== i && g[j] && Math.abs(div(i, 4) - div(j, 4)) < 2 && Math.abs((i % 4) - (j % 4)) < 2)))
    const h = few(r, span(0, 15).filter((i) => !g[i]), 7)
    return { goal: '* is a bomb. Each other cell says how many bombs are in the 8 cells around it. Fill in the gaps.', head: ['row', 'col 0', 'col 1', 'col 2', 'col 3'], rows: span(0, 3).map((y) => [y, ...span(0, 3).map((x) => (g[y * 4 + x] ? '*' : f(y * 4 + x)))]), hide: h.map((i) => [div(i, 4), (i % 4) + 1]) }
  }],
  ['cheapest-way-down', 'Cheapest way down', 'Dynamic programming', 2, (r) => {
    const g = span(0, 2).map(() => list(r, 4, 1, 9))
    const d = [g[0]]
    for (let y = 1; y < 3; y++) d.push(g[y].map((x, i) => x + Math.min(...[i - 1, i, i + 1].filter((j) => j >= 0 && j < 4).map((j) => d[y - 1][j]))))
    return { goal: `The map shows prices. You start on any cell of row 0. Each step goes to the next row, straight down or one column to the side. Each table cell is the smallest total price to get there, with its own price.\n${g.map((x) => x.join(' ')).join('\n')}`, head: ['row', 'col 0', 'col 1', 'col 2', 'col 3'], rows: d.map((x, y) => [y, ...x]), hide: cols([1, 2], 1, 2, 3, 4).map(([y, x]) => [y + 1, x]) }
  }],
  ['coin-table', 'Coin table', 'Dynamic programming', 1, (r) => {
    const a = [1, ...up(some(r, 2, 3, 7))]
    const [n, d] = [r(9, 16), [0]]
    for (let i = 1; i <= n; i++) d[i] = 1 + Math.min(...a.filter((x) => x <= i).map((x) => d[i - x]))
    const q = span(n - 7, n)
    return { goal: `The coins are ${a.join(', ')}. You have as many of each as you want. What is the smallest number of coins for each total?`, head: lay('total', q), rows: [lay('coins', q.map((i) => d[i]))], hide: few(r, span(1, 8), 6).map((x) => [0, x]) }
  }],
  ['climb-lengths', 'Climb lengths', 'Dynamic programming', 1, (r) => {
    const a = some(r, 7, 1, 30)
    const d = []
    a.forEach((x, i) => (d[i] = 1 + Math.max(0, ...d.filter((_, j) => a[j] < x))))
    return { goal: 'best is the most cards you can keep if you end with this card and the kept cards go up from left to right. Fill it in.', head: lay('index', span(0, 6)), rows: [lay('card', a), lay('best', d)], hide: span(2, 7).map((x) => [1, x]) }
  }],
  ['bag-table', 'Bag table', 'Dynamic programming', 2, (r) => {
    const w = until(() => list(r, 3, 1, 4).map((x) => [x, r(2, 9)]), (x) => kinds(x.map((y) => y[0])) === 3)
    let d = Array(7).fill(0)
    const rows = w.map(([x, v]) => {
      d = d.map((y, s) => (s >= x ? Math.max(y, d[s - x] + v) : y))
      return [`${x} kg, ${v} gold`, ...d.slice(1)]
    })
    return { goal: 'Row by row you may also use the item of that row, each item at most once. Each cell is the most gold you can carry in a bag for that many kg.', head: ['item', '1 kg', '2 kg', '3 kg', '4 kg', '5 kg', '6 kg'], rows, hide: [[1, 3], [1, 4], [1, 5], [1, 6], [2, 3], [2, 4], [2, 5], [2, 6]] }
  }],
  ['streak-table', 'Streak table', 'Dynamic programming', 1, (r) => {
    const a = until(() => list(r, 7, -7, 9), (x) => x.filter((y) => y < 0).length > 2 && Math.max(...x) > 0)
    let [s, b] = [0, 0]
    const rows = a.map((x) => {
      s = Math.max(0, s + x)
      b = Math.max(b, s)
      return [x, s, b]
    })
    return { goal: 's and best start at 0. Each step does s = max(0, s + x) and then best = max(best, s). Fill in the gaps.', head: ['x', 's', 'best'], rows, hide: [...cols(rows, 1).slice(1), [3, 2], [6, 2]] }
  }],

  // Greedy
  ['coin-drawer', 'Coin drawer', 'Greedy', 0, (r) => {
    const n = r(60, 199)
    let x = n
    const rows = [50, 20, 10, 5, 1].map((y) => {
      const k = div(x, y)
      x %= y
      return [y, k, x]
    })
    return { goal: `You pay ${n}. For each coin, from big to small, you take as many as fit. Fill in how many you take and what is left to pay.`, head: ['coin', 'taken', 'left'], rows, hide: cols(rows, 1, 2).slice(0, 8) }
  }],
  ['show-planner', 'Show planner', 'Intervals', 1, (r) => {
    const make = () => {
      const a = up(some(r, 6, 3, 24)).map((y) => [y - r(2, Math.min(7, y)), y])
      let t = 0
      return a.map(([x, y]) => {
        const go = x >= t
        if (go) t = y
        return [x, y, go ? 'yes' : 'no', t]
      })
    }
    const rows = until(make, (x) => kinds(x.map((y) => y[2])) > 1)
    return { goal: 'The shows are sorted by end. You see a show if it starts at or after the end of your last show. free is the end of the last show you saw, and it starts at 0. Type yes or no.', head: ['start', 'end', 'see it?', 'free'], rows, hide: [...cols(rows, 2), [2, 3], [5, 3]] }
  }],

  // Intervals
  ['room-counter', 'Room counter', 'Intervals', 1, (r) => {
    const s = list(r, 4, 1, 6).map((l) => [l, r(l, 8)])
    return { goal: `The visits are ${s.map(([a, b]) => `${a} to ${b}`).join(', ')}. Both hours count. How many people are there in each hour?`, head: lay('hour', span(1, 8)), rows: [lay('people', span(1, 8).map((t) => s.filter(([a, b]) => a <= t && t <= b).length))], hide: span(1, 8).map((x) => [0, x]) }
  }],
  ['paint-merger', 'Paint merger', 'Intervals', 2, (r) => {
    const s = up(some(r, 5, 1, 25)).map((l) => [l, l + r(2, 9)])
    let e = 0
    const rows = s.map(([a, b]) => {
      const x = Math.max(0, b - Math.max(a, e))
      e = Math.max(e, b)
      return [a, b, x, e]
    })
    return { goal: 'A robot paints a wall from start to end, one line after another. new is how many meters get paint for the first time. far is the farthest end so far, and it starts at 0.', head: ['start', 'end', 'new', 'far'], rows, hide: [...cols(rows, 2), [2, 3], [3, 3], [4, 3]] }
  }],

  // Bits
  ['bit-workshop', 'Bit workshop', 'Bits', 1, (r) => {
    const rows = until(() => list(r, 3, 3, 15).map((x) => [x, r(3, 15)]), (x) => x.every(([a, b]) => a !== b) && kinds(x.map(String)) === 3).map(([a, b]) => [a, b, a & b, a | b, a ^ b])
    return { goal: 'Fill in the results as normal numbers.', head: ['a', 'b', 'a & b', 'a | b', 'a ^ b'], rows, hide: cols(rows, 2, 3, 4).slice(1) }
  }],
  ['mask-menu', 'Mask menu', 'Bits', 2, (r) => {
    const a = some(r, 4, 2, 20)
    const rows = up(some(r, 5, 1, 15)).map((m) => [m, m.toString(2).padStart(4, '0'), sum(a.filter((_, i) => (m >> i) & 1))])
    return { goal: `a = {${a.join(', ')}}. Bit 0 is the last binary digit and stands for a[0], bit 1 for a[1], and so on. Write each mask with 4 binary digits, and the sum of the chosen numbers.`, head: ['mask', 'binary', 'sum'], rows, hide: [...cols(rows, 2), [0, 1], [2, 1], [4, 1]] }
  }],
  ['bit-census', 'Bit census', 'Bits', 1, (r) => {
    const rows = up(some(r, 4, 9, 60)).map((x) => [x, bits(x), x & -x])
    return { goal: 'ones is how many 1s x has in binary. low is the value of the last 1, so for 12 it is 4.', head: ['x', 'ones', 'low'], rows, hide: cols(rows, 1, 2) }
  }],

  // Simulation
  ['robot-gps', 'Robot GPS', 'Simulation', 1, (r) => {
    const s = until(() => list(r, 6, 0, 4).map((x) => (x > 1 ? `go ${r(1, 5)}` : ['left', 'right'][x])), (x) => x.filter((y) => y[0] === 'g').length > 2 && x.some((y) => y[0] !== 'g'))
    let [x, y, k] = [0, 0, 0]
    const n = ['up', 'right', 'down', 'left']
    const rows = s.map((q) => {
      if (q === 'left') k = (k + 3) % 4
      else if (q === 'right') k = (k + 1) % 4
      else {
        const z = +q.slice(3)
        x += [0, z, 0, -z][k]
        y += [z, 0, -z, 0][k]
      }
      return [q, n[k], x, y]
    })
    return { goal: 'A robot starts at x = 0, y = 0 and looks up. left and right turn it by 90 degrees on the spot. Up makes y bigger, right makes x bigger. Fill in the table after each step.', head: ['step', 'looks', 'x', 'y'], rows, hide: [[1, 1], [3, 1], [5, 1], [2, 2], [2, 3], [4, 2], [5, 2], [5, 3]] }
  }],
  ['power-bank', 'Power bank', 'Simulation', 0, (r) => {
    let b = r(3, 8) * 10
    const s = b
    const rows = list(r, 6, -8, 8).map((x) => {
      const k = x * 10 || 30
      b = Math.min(100, Math.max(0, b + k))
      return [k > 0 ? `+${k}` : k, b]
    })
    return { goal: `A battery starts at ${s} percent. It can never go above 100 or below 0. Fill in the percent after each change.`, head: ['change', 'percent'], rows, hide: cols(rows, 1) }
  }],
  ['tank-battle', 'Monster battle', 'Simulation', 1, (r) => {
    const [a, p, q, h] = [r(18, 40), r(3, 6), r(5, 9), r(1, 3)]
    let [x, y] = [a, a + r(3, 12)]
    const [s, t] = [x, y]
    const rows = span(1, 4).map((i) => {
      y -= q
      x -= p
      if (i % 2 === 0) y += h
      return [i, x, y]
    })
    return { goal: `You have ${s} health, the monster has ${t}. Each round you hit it for ${q} and it hits you for ${p}. After round 2 and round 4 the monster heals ${h}. Fill in the health after each round.`, head: ['round', 'you', 'monster'], rows, hide: cols(rows, 1, 2) }
  }],

  // Time complexity
  ['step-prices', 'Step prices', 'Time complexity', 1, (r) => {
    const n = up(few(r, [8, 16, 32, 64, 128, 256, 512, 1024], 3))
    const rows = n.map((x) => [x, Math.log2(x), (x * (x - 1)) / 2])
    return { goal: 'halve counts the rounds of: while (n > 1) n /= 2. pairs counts how many different pairs you can choose from n items, where the order does not matter.', head: ['n', 'halve', 'pairs'], rows: rows.map((x) => (x[0] > 200 ? [x[0], x[1], '-'] : x)), hide: rows.flatMap((x, y) => (x[0] > 200 ? [[y, 1]] : [[y, 1], [y, 2]])) }
  }],
]
