import { animals, bits, c, div, few, letter, list, mix, net, one, people, plant, some, span, sum, until, up } from './ask-help.js'
import { lines } from './ask-line.js'

const abc = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
const by = (a, ...f) => [...a].sort((x, y) => f.reduce((k, g) => k || abc(g(x), g(y)), 0))
const digits = (x) => sum([...String(x)].map(Number))
const kinds = (a) => new Set(a).size
const roads = (g) => g.map((x, i) => `${letter(i)}: ${x.map(letter).join(' ')}`).join('\n')
const wave = (g, s) => {
  const q = [s]
  for (const x of q) for (const y of g[x]) if (!q.includes(y)) q.push(y)
  return q
}
const deep = (g, x, before, after, seen = new Set()) => {
  seen.add(x)
  before?.(x)
  for (const y of g[x]) if (!seen.has(y)) deep(g, y, before, after, seen)
  after?.(x)
}
const show = (t) => up(Object.keys(t).map(Number)).map((x) => `${t[x]}: left ${t[2 * x] ?? '-'}, right ${t[2 * x + 1] ?? '-'}`).join('\n')

export const orders = [
  ...lines,

  // Comparators
  ['radix-first-pass', 'First radix pass', 'Sorting', 1, (r) => {
    const a = until(() => some(r, 7, 10, 99), (x) => kinds(x.map((y) => y % 10)) < 6)
    return { goal: `The list is ${a.join(' ')}. Sort it by the last digit only. Numbers with the same last digit keep their old order.`, answer: by(a, (x) => x % 10) }
  }],
  ['digit-sum-line', 'Digit sum line', 'Sorting', 1, (r) => {
    const a = until(() => some(r, 6, 11, 299), (x) => kinds(x.map(digits)) < 6)
    return { goal: 'Sort by the sum of the digits, smallest first. If two sums are equal, the smaller number goes first.', answer: by(a, digits, (x) => x) }
  }],
  ['short-then-abc', 'Short, then ABC', 'Sorting', 0, (r) => {
    const a = until(() => few(r, animals, 6), (x) => [3, 4].includes(kinds(x.map((y) => y.length))))
    return { goal: 'Sort the words by length, shortest first. Words with the same length go in dictionary order.', answer: by(a, (x) => x.length, (x) => x) }
  }],
  ['last-letter-first', 'Last letter first', 'Sorting', 1, (r) => {
    const a = until(() => few(r, animals, 6), (x) => kinds(x.map((y) => y.at(-1))) > 3)
    return { goal: 'What order does this give?', code: c`sort(v.begin(), v.end(), [](string a, string b) {
  if (a.back() != b.back()) return a.back() < b.back();
  return a > b;
});`, answer: [...a].sort((x, y) => abc(x.at(-1), y.at(-1)) || -abc(x, y)) }
  }],
  ['shiny-bits', 'Shiny bits', 'Bits', 2, (r) => {
    const a = until(() => some(r, 6, 1, 40), (x) => kinds(x.map(bits)) > 2 && kinds(x.map(bits)) < 6)
    return { goal: 'Sort by how many 1s the number has in binary, most first. If equal, the smaller number goes first.', answer: by(a, (x) => -bits(x), (x) => x) }
  }],
  ['near-the-campfire', 'Near the campfire', 'Sorting', 1, (r) => {
    const k = r(12, 30)
    const a = until(() => some(r, 6, k - 11, k + 11), (x) => kinds(x.map((y) => Math.abs(y - k))) < 6)
    return { goal: `Sort by distance from ${k}, closest first. If two are equally close, the smaller number goes first.`, answer: by(a, (x) => Math.abs(x - k), (x) => x) }
  }],
  ['final-scoreboard', 'Final scoreboard', 'Sorting', 1, (r) => {
    const a = until(() => few(r, people, 5).map((x) => [x, r(3, 5), r(10, 14)]), (x) => kinds(x.map((y) => y[1])) === 3 && kinds(x.map((y) => y[1] + ' ' + y[2])) < 5)
    return { goal: 'Rank the players. More wins is better. If wins are equal, less time is better. If time is equal too, use dictionary order.', answer: by(a, (x) => -x[1], (x) => x[2], (x) => x[0]).map((x) => `${x[0]}, ${x[1]} wins, ${x[2]} s`) }
  }],
  ['version-history', 'Version history', 'Sorting', 1, (r) => {
    const a = until(() => list(r, 6, 1, 3).map((x) => [x, one(r, [0, 2, 9, 10, 11, 20])]), (x) => kinds(x.map(String)) === 6 && x.some((y) => y[1] > 9))
    return { goal: 'Sort the game versions from oldest to newest. The part before the dot counts first, then the part after it. Both are whole numbers, so 1.10 is newer than 1.9.', answer: by(a, (x) => x[0], (x) => x[1]).map((x) => x.join('.')) }
  }],
  ['strings-not-numbers', 'Strings, not numbers', 'Strings', 1, (r) => {
    const d = one(r, [1, 2, 3])
    const a = until(() => [r(4, 9), d, d * 10 + r(0, 9), d * 100 + r(0, 99), r(40, 99), d * 1000 + r(0, 999)].map(String), (x) => kinds(x) === 6)
    return { goal: 'These are strings, not numbers. How does C++ sort a vector<string> with them?', answer: [...a].sort() }
  }],
  ['upper-before-lower', 'Upper before lower', 'Strings', 1, (r) => {
    const a = few(r, ['Zoo', 'ant', 'Bee', 'cat', 'Dog', 'egg', 'Fly', 'ape', 'Cow', 'bat', 'Yak', 'Ant'], 6)
    return { goal: "Sort these strings like C++ does. Characters '0' to '9' come first, then 'A' to 'Z', then 'a' to 'z'.", answer: [...few(r, ['7up', '42', '1st', '99'], 1), ...a].sort() }
  }],
  ['pizza-slices', 'Pizza slices', 'Math', 1, (r) => {
    const a = few(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8], [5, 8], [3, 7], [4, 7], [1, 6]], 5)
    return { goal: 'Sort the fractions from smallest to largest.', answer: by(a, (x) => x[0] / x[1]).map((x) => x.join('/')) }
  }],
  ['day-and-month', 'Day and month', 'Sorting', 0, (r) => {
    const a = until(() => list(r, 6, 1, 28).map((x) => [x, r(1, 4) * 3 - 2]), (x) => kinds(x.map(String)) === 6 && kinds(x.map((y) => y[1])) > 2)
    return { goal: 'Each date is day.month. All are in the same year. Sort them from first to last.', answer: by(a, (x) => x[1], (x) => x[0]).map((x) => x.join('.')) }
  }],
  ['prefix-words', 'Prefix words', 'Strings', 1, (r) => {
    const a = few(r, ['car', 'cart', 'carbon', 'care', 'cab', 'cable', 'card', 'careful', 'cat', 'castle', 'ca', 'cars'], 6)
    return { goal: 'Put the words in dictionary order. A word goes before every longer word that starts with it.', answer: [...a].sort() }
  }],
  ['odd-club', 'The odd club', 'Sorting', 1, (r) => {
    const a = until(() => some(r, 7, 1, 40), (x) => [2, 3, 4, 5].includes(x.filter((y) => y % 2).length))
    return { goal: 'What order does this give?', code: c`sort(a.begin(), a.end(), [](int x, int y) {
  if (x % 2 != y % 2) return x % 2 == 1;
  return x > y;
});`, answer: by(a, (x) => -(x % 2), (x) => -x) }
  }],
  ['color-buckets', 'Color buckets', 'Sorting', 1, (r) => {
    const a = until(() => some(r, 6, 1, 30).map((x) => [one(r, ['red', 'blue', 'green']), x]), (x) => kinds(x.map((y) => y[0])) === 3)
    const p = mix(r, ['red', 'blue', 'green'])
    return { goal: `The balls come in this order: ${a.map((x) => x.join(' ')).join(', ')}. Sort them by color only: ${p.join(', then ')}. Balls with the same color keep their order.`, answer: by(a, (x) => p.indexOf(x[0])).map((x) => x.join(' ')) }
  }],
  ['index-shuffle', 'Index shuffle', 'Sorting', 2, (r) => {
    const a = some(r, 6, 1, 50)
    return { goal: 'In which order does this print the indexes?', code: c`vector<int> a = {${a}};
vector<int> id = {0, 1, 2, 3, 4, 5};
sort(id.begin(), id.end(), [&](int x, int y) {
  return a[x] < a[y];
});
for (int x : id) cout << x << ' ';`, answer: by(span(0, 5), (x) => a[x]) }
  }],
  ['popular-letters', 'Popular letters', 'Sets and maps', 1, (r) => {
    const s = until(() => mix(r, few(r, [...'abcdef'], 5).flatMap((x) => Array(r(1, 4)).fill(x))).join(''), (x) => x.length > 9 && x.length < 15)
    const n = (x) => s.split(x).length - 1
    return { goal: `Look at the word ${s}. Sort its letters by how often they appear, most first. If equal, use the alphabet.`, answer: by([...new Set(s)], (x) => -n(x), (x) => x) }
  }],
  ['file-sizes', 'File sizes', 'Math', 0, (r) => {
    const a = few(r, [['900 KB', 900], ['2 MB', 2000], ['1500 KB', 1500], ['1 GB', 1e6], ['800 MB', 8e5], ['1200 MB', 1.2e6], ['70 KB', 70], ['50000 B', 50], ['3000 B', 3], ['0.5 MB', 500], ['2 GB', 2e6], ['4500 MB', 4.5e6]], 6)
    return { goal: 'Sort the files from smallest to largest. 1 KB is 1000 B, 1 MB is 1000 KB and 1 GB is 1000 MB.', answer: by(a, (x) => x[1]).map((x) => x[0]) }
  }],
  ['mixed-bases', 'Mixed bases', 'Bits', 2, (r) => {
    const a = some(r, 5, 6, 31)
    const f = [(x) => `${x.toString(2)} in base 2`, (x) => `${x.toString(3)} in base 3`, (x) => `${x} in base 10`, (x) => `${x.toString(16)} in base 16`, (x) => `${x.toString(2)} in base 2`]
    return { goal: 'Sort the numbers from smallest to largest. In base 16, a to f mean 10 to 15.', answer: by(a.map((x, i) => [x, f[i](x)]), (x) => x[0]).map((x) => x[1]) }
  }],
  ['list-against-list', 'List against list', 'Sorting', 2, (r) => {
    const x = r(1, 5)
    const a = [[x], [x, r(1, 3)], [x, r(4, 6)], [x, 3, r(1, 9)], [x + 1], [x - 1, r(7, 9), 9]]
    const f = (p, q) => { for (let i = 0; i < 3; i++) if (p[i] !== q[i]) return p[i] === undefined ? -1 : q[i] === undefined ? 1 : p[i] - q[i]; return 0 }
    return { goal: 'Each card is a vector<int>. Sort them like C++ does: compare the first numbers, then the second, and so on. A list goes before every longer list that starts with it.', answer: a.sort(f).map((p) => `{${p.join(', ')}}`) }
  }],
  ['strong-cards', 'Strong cards', 'Sorting', 1, (r) => {
    const v = [...'A5K7Q2J']
    const p = mix(r, v)
    const a = until(() => list(r, 6, 0, 6).map((x) => p[x] + one(r, ['x', 'o'])), (y) => kinds(y) === 6)
    return { goal: `In this card game the ranks from strongest to weakest are ${p.join(' ')}. With the same rank, x beats o. Sort the cards, strongest first.`, answer: by(a, (y) => p.indexOf(y[0]), (y) => -(y[1] === 'x')) }
  }],
  ['alien-alphabet', 'Alien alphabet', 'Strings', 2, (r) => {
    const s = mix(r, [...'abcde']).join('')
    const a = until(() => list(r, 6, 0, 0).map(() => list(r, 3, 0, 4).map((x) => s[x]).join('')), (x) => kinds(x) === 6 && kinds(x.map((y) => y[0])) < 5)
    return { goal: `On planet Zub the alphabet goes ${[...s].join(' ')}. Sort these words by the Zub dictionary.`, answer: by(a, (x) => [...x].map((y) => s.indexOf(y)).join('')) }
  }],
  ['remainder-race', 'Remainder race', 'Math', 1, (r) => {
    const k = r(5, 9)
    const a = until(() => some(r, 5, 20, 99), (x) => kinds(x.map((y) => y % k)) === 5)
    return { goal: `Sort the numbers by their remainder when you divide by ${k}, smallest remainder first.`, answer: by(a, (x) => x % k) }
  }],

  // Values
  ['small-expressions', 'Small expressions', 'Math', 0, (r) => {
    const f = () => { const [a, b] = [r(9, 40), r(2, 7)]; return one(r, [[`${a} / ${b}`, div(a, b)], [`${a} % ${b}`, a % b], [`${a} - ${b} * 2`, a - b * 2], [`${a} / 10 * ${b}`, div(a, 10) * b], [`(${a} + 1) / 2`, div(a + 1, 2)]]) }
    const a = until(() => [f(), f(), f(), f(), f()], (x) => kinds(x.map((y) => y[1])) === 5)
    return { goal: 'All numbers are ints. Sort by the result, smallest first.', answer: by(a, (x) => x[1]).map((x) => x[0]) }
  }],
  ['bit-battle', 'Bit battle', 'Bits', 2, (r) => {
    const v = until(() => { const [a, b] = some(r, 2, 3, 15); return [[`${a} & ${b}`, a & b], [`${a} | ${b}`, a | b], [`${a} ^ ${b}`, a ^ b], [`${b} << 2`, b << 2], [`${a} >> 1`, a >> 1]] }, (x) => kinds(x.map((y) => y[1])) === 5)
    return { goal: 'Sort by the result, smallest first.', answer: by(v, (x) => x[1]).map((x) => x[0]) }
  }],
  ['growth-race', 'Growth race', 'Time complexity', 1, (r) => {
    const n = one(r, [16, 32, 64])
    const l = Math.log2(n)
    const a = [['log2(n)', l], ['n', n], ['n * log2(n)', n * l], ['n * n', n * n], ['n * n * n', n ** 3], ['2 to the power of n', 2 ** n]]
    return { goal: `Put in n = ${n}. Sort by the value, smallest first. log2(${n}) is ${l}.`, answer: by(a, (x) => x[1]).map((x) => x[0]) }
  }],
  ['speed-of-tools', 'Speed of tools', 'Time complexity', 1, { goal: 'n is very large. Sort from fastest to slowest.', answer: ['Read a[0]', 'Binary search in a sorted list of n numbers', 'Add up n numbers', 'Sort n numbers', 'Compare every pair of n numbers', 'Try every subset of n items'] }],
  ['speed-of-loops', 'Speed of loops', 'Time complexity', 2, { goal: 'n is very large. Sort the loops from fastest to slowest.', answer: ['for (int i = 1; i < n; i *= 2) cnt++;', 'for (int i = 0; i * i < n; i++) cnt++;', 'for (int i = 0; i < n; i += 2) cnt++;', 'for (int i = 0; i < n; i++) s.insert(i);', 'for (int i = 0; i < n * n; i++) cnt++;'], code: '// s is an empty set<int>' }],
  ['big-limits', 'Big limits', 'Edge cases', 1, { goal: 'You see these numbers often in contests. Sort from smallest to largest. An int goes up to 2147483647, a long long goes up to about 9.2 * 10^18.', answer: ['998244353', '10^9 + 7', 'the biggest int', '3 * 10^9', '10^12', '10^18', 'the biggest long long'] }],
  ['growing-counts', 'How many ways?', 'Math', 2, (r) => {
    const n = r(5, 7)
    const f = (x) => (x < 2 ? 1 : x * f(x - 1))
    const a = [[`Pairs of ${n} people`, (n * (n - 1)) / 2], [`Subsets of ${n} people`, 2 ** n], [`Orders of ${n} people in a line`, f(n)], [`Ways to choose 1 of ${n} people`, n], [`Cells of a ${n * 2} by ${n * 2} board`, 4 * n * n]]
    return { goal: 'Sort by the number, smallest first. The order inside a pair does not matter, and the empty subset counts.', answer: by(a, (x) => x[1]).map((x) => x[0]) }
  }],

  // Graphs
  ['wave-order', 'Wave order', 'Graphs', 1, (r) => {
    const g = net(r, 7, 2)
    const s = r(0, 6)
    return { goal: `BFS starts at ${letter(s)}. Neighbors join the queue in the order shown, and only once. In which order do the rooms leave the queue?`, code: roads(g), answer: wave(g, s).map(letter) }
  }],
  ['deep-dive-order', 'Deep dive order', 'Graphs', 1, (r) => {
    const g = net(r, 7, 2)
    const s = r(0, 6)
    const o = []
    deep(g, s, (x) => o.push(x))
    return { goal: `DFS starts at ${letter(s)}. From each room it goes to the first neighbor in the list that is not visited. In which order are rooms visited for the first time?`, code: roads(g), answer: o.map(letter) }
  }],
  ['last-goodbye', 'Last goodbye', 'Graphs', 2, (r) => {
    const g = net(r, 6, 2)
    const s = r(0, 5)
    const o = []
    deep(g, s, null, (x) => o.push(x))
    return { goal: `dfs(${s}) is called. In which order are the numbers printed?`, code: c`${g.map((x, i) => `// g[${i}] = {${x.join(', ')}}`).join('\n')}
void dfs(int x) {
  seen[x] = true;
  for (int y : g[x])
    if (!seen[y]) dfs(y);
  cout << x << ' ';
}`, answer: o }
  }],
  ['course-plan', 'Course plan', 'Graphs', 1, (r) => {
    const a = few(r, ['Loops', 'Arrays', 'Sorting', 'Graphs', 'Trees', 'Strings', 'Math', 'Games', 'Robots'], 6)
    const e = mix(r, [...span(0, 4).map((i) => [i, i + 1]), [0, 3], [1, 4]])
    return { goal: `You take one course at a time and must follow all rules. In which order do you take them?\n${e.map(([x, y]) => `${a[x]} before ${a[y]}`).join('\n')}`, answer: a }
  }],
  ['follow-the-parents', 'Follow the parents', 'Graphs', 2, (r) => {
    const n = 8
    const s = mix(r, span(0, n - 1))
    const p = Array(n)
    p[s[0]] = -1
    for (let i = 1; i < 5; i++) p[s[i]] = s[i - 1]
    for (let i = 5; i < n; i++) p[s[i]] = s[r(0, i - 1)]
    return { goal: `BFS saved from which room it came: p[x] is the room before x on the way. p[${s[0]}] is -1 because it is the start. Show the way from the start to room ${s[4]}.`, code: `p = {${p.join(', ')}}`, answer: s.slice(0, 5) }
  }],
  ['treasure-chain', 'Treasure chain', 'Graphs', 0, (r) => {
    const s = mix(r, span(0, 6))
    const p = Array(7)
    s.forEach((x, i) => (p[x] = s[i + 1] ?? -1))
    return { goal: `Each box has the number of the next box. nxt[x] is the box after x, and -1 is the end. You start at box ${s[0]}. In which order do you open the boxes?`, code: `nxt = {${p.join(', ')}}`, answer: s }
  }],
  ['nearest-town-first', 'Nearest town first', 'Graphs', 2, (r) => {
    const make = () => {
      const e = {}
      const add = (a, b, w) => (e[up([a, b]).join('')] ??= w)
      for (let i = 1; i < 6; i++) add(r(Math.max(0, i - 2), i - 1), i, r(1, 9))
      for (let i = 0; i < 3; i++) add(...some(r, 2, 0, 5), r(1, 9))
      const d = [0, 99, 99, 99, 99, 99]
      for (let k = 0; k < 6; k++) for (const [x, w] of Object.entries(e)) {
        d[x[0]] = Math.min(d[x[0]], d[x[1]] + w)
        d[x[1]] = Math.min(d[x[1]], d[x[0]] + w)
      }
      return [e, d]
    }
    const [e, d] = until(make, (x) => kinds(x[1]) === 6)
    return { goal: 'Sort the towns by the length of the shortest way from A, nearest first. Roads work in both directions. A itself is first.', code: Object.entries(e).map(([x, w]) => `${letter(x[0])} - ${letter(x[1])}: ${w} km`).join('\n'), answer: by(span(0, 5), (x) => d[x]).map(letter) }
  }],
  ['cheap-bridges', 'Cheap bridges', 'Graphs', 2, (r) => {
    const w = up(some(r, 8, 1, 30))
    const all = mix(r, span(0, 4).flatMap((i) => span(i + 1, 4).filter((j) => j < 5).map((j) => [i, j]))).slice(0, 8)
    const p = span(0, 4)
    const f = (x) => (p[x] === x ? x : f(p[x]))
    const o = []
    all.forEach(([a, b], i) => {
      if (f(a) !== f(b)) o.push(i)
      p[f(a)] = f(b)
    })
    const name = (i) => `${letter(all[i][0])} - ${letter(all[i][1])}`
    return { goal: 'You want to join 5 islands. You look at the bridges from cheapest to most expensive. You build a bridge only if its two islands are not joined yet, also not through other islands. In which order do you build?', code: mix(r, span(0, 7)).map((i) => `${name(i)}: ${w[i]} gold`).join('\n'), answer: o.map(name) }
  }],
  ['row-by-row', 'Row by row', 'Graphs', 1, (r) => {
    const t = plant(r, 7)
    return { goal: `The root is ${t[1]}. Print the tree level by level from the top. Each level goes from left to right. A - means no child.`, code: show(t), answer: up(Object.keys(t).map(Number)).map((x) => t[x]) }
  }],
  ['left-me-right', 'Left, me, right', 'Recursion', 2, (r) => {
    const t = plant(r, 7)
    const f = (x) => (t[x] ? [...f(2 * x), t[x], ...f(2 * x + 1)] : [])
    return { goal: `The root is ${t[1]}. walk(x) does three things: walk(left child of x), print x, walk(right child of x). A - means no child. What does walk(${t[1]}) print?`, code: show(t), answer: f(1) }
  }],
  ['kids-before-parents', 'Kids before parents', 'Recursion', 1, (r) => {
    const t = plant(r, 6)
    const f = (x) => (t[x] ? [...f(2 * x), ...f(2 * x + 1), t[x]] : [])
    return { goal: `The root is ${t[1]}. walk(x) does three things: walk(left child of x), walk(right child of x), print x. A - means no child. What does walk(${t[1]}) print?`, code: show(t), answer: f(1) }
  }],
  ['spill-on-the-map', 'Spill on the map', 'Grids', 2, (r) => {
    const make = () => {
      const g = [...mix(r, [...'ABCDEFGH########'])].map((x) => x)
      const s = g.indexOf('A')
      const q = [s]
      for (const x of q) for (const [a, b] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
        const [y, z] = [div(x, 4) + a, (x % 4) + b]
        const k = y * 4 + z
        if (y >= 0 && y < 4 && z >= 0 && z < 4 && g[k] !== '#' && !q.includes(k)) q.push(k)
      }
      return [g, q]
    }
    const [g, q] = until(make, (x) => x[1].length > 5)
    return { goal: 'BFS starts at A. From each cell it looks up, right, down, left, in this order. # is a wall. In which order do the letters it can reach leave the queue?', code: span(0, 3).map((i) => g.slice(i * 4, i * 4 + 4).map((x) => (q.includes(g.indexOf(x)) ? x : '#')).join(' ')).join('\n'), answer: q.map((x) => g[x]) }
  }],

  // Queues and stacks
  ['snack-queue', 'Snack queue', 'Stacks and queues', 1, (r) => {
    const [a, k] = [few(r, people, 5), r(2, 3)]
    const n = list(r, 5, 1, 7)
    const q = a.map((x, i) => [x, n[i]])
    const o = []
    while (q.length) {
      const [x, y] = q.shift()
      y > k ? q.push([x, y - k]) : o.push(x)
    }
    return { goal: `Each person wants some snacks, but gets at most ${k} at a time. Whoever still wants more goes to the back of the line. In which order do people get their last snack?`, code: a.map((x, i) => `${x} wants ${n[i]}`).join('\n'), answer: o }
  }],
  ['plate-tower', 'Plate tower', 'Stacks and queues', 1, (r) => {
    const make = () => {
      const [s, o, t] = [[], [], []]
      let i = 0
      const ids = few(r, animals.filter((x) => x.length < 5), 6)
      while (o.length < 6) {
        if (i < 6 && (!s.length || r(0, 2))) {
          t.push('push ' + ids[i])
          s.push(ids[i++])
        } else {
          t.push('pop')
          o.push(s.pop())
        }
      }
      return [t, o, ids]
    }
    const [t, o] = until(make, ([x, y, z]) => x.slice(0, 9).includes('pop') && y.join() !== [...z].reverse().join())
    const rows = span(0, 3).map((i) => t.slice(i * 3, i * 3 + 3).join(', '))
    return { goal: 'A stack is empty at the start. In which order do the words come out?', code: rows.join('\n'), answer: o }
  }],
  ['boss-fight-queue', 'Boss fight queue', 'Stacks and queues', 1, (r) => {
    const a = until(() => few(r, ['orc', 'bat', 'slime', 'ghost', 'golem', 'imp', 'witch', 'ogre'], 6).map((x) => [x, r(3, 7)]), (x) => [3, 4].includes(kinds(x.map((y) => y[1]))))
    return { goal: 'The queue always gives the monster with the most power. If power is equal, the one that was added first comes out first. All monsters are added in this order, then taken out. In which order do they come out?', code: a.map((x) => x.join(' ')).join('\n'), answer: by(a, (x) => -x[1]).map((x) => x[0]) }
  }],
  ['recently-used', 'Recently used', 'Simulation', 1, (r) => {
    const a = few(r, ['map', 'key', 'rope', 'lamp', 'coin', 'ring', 'book'], 5)
    const u = until(() => list(r, 5, 0, 4), (x) => x.every((y, i) => !i || y !== x[i - 1]) && kinds(x) > 2).map((x) => a[x])
    let q = [...a]
    for (const x of u) q = [x, ...q.filter((y) => y !== x)]
    return { goal: `Your bag has these items from front to back: ${a.join(', ')}. When you use an item, you put it back at the front. You use: ${u.join(', ')}. How is the bag now, from front to back?`, answer: q }
  }],
  ['circle-of-doom', 'Circle of doom', 'Simulation', 2, (r) => {
    const [a, k] = [few(r, people, 6), r(2, 4)]
    const [q, o] = [[...a], []]
    while (q.length) {
      for (let i = 1; i < k; i++) q.push(q.shift())
      o.push(q.shift())
    }
    return { goal: `The players stand in a circle in this order: ${a.join(', ')}. You count from 1 to ${k}, starting with ${a[0]}. The player who gets ${k} leaves, and you start again at 1 with the next player. In which order do they leave?`, answer: o }
  }],
  ['two-ended-line', 'Two ended line', 'Stacks and queues', 1, (r) => {
    const a = some(r, 7, 1, 20)
    const s = until(() => list(r, 7, 0, 1), (x) => sum(x) > 1 && sum(x) < 6)
    const d = []
    a.forEach((x, i) => (s[i] ? d.push(x) : d.unshift(x)))
    return { goal: 'How does the deque look at the end, from front to back?', code: ['deque<int> d;', ...a.map((x, i) => `d.push_${s[i] ? 'back' : 'front'}(${x});`)].join('\n'), answer: d }
  }],
  ['print-room', 'Print room', 'Simulation', 2, (r) => {
    const make = () => {
      const t = up(some(r, 5, 1, 9)).map((x, i) => [i ? x : 0, r(2, 7)])
      const [q, o] = [t.map((x, i) => [...x, i]), []]
      let now = 0
      while (q.length) {
        const w = q.filter((x) => x[0] <= now)
        if (!w.length) return null
        const x = by(w, (y) => y[1])[0]
        if (w.filter((y) => y[1] === x[1]).length > 1) return null
        o.push(x[2])
        now += x[1]
        q.splice(q.indexOf(x), 1)
      }
      return [t, o]
    }
    const [t, o] = until(make, (x) => x && x[1].join() !== '0,1,2,3,4')
    return { goal: 'One printer prints one job at a time and never stops a job. When it is free, it takes the shortest job that is already there. A job that comes at that moment counts as there. In which order are the jobs printed?', code: t.map((x, i) => `${letter(i)}: comes at ${x[0]}, takes ${x[1]} min`).join('\n'), answer: o.map(letter) }
  }],
  ['elevator-stops', 'Elevator stops', 'Simulation', 1, (r) => {
    const s = r(6, 14)
    const a = until(() => some(r, 6, 1, 20), (x) => !x.includes(s) && x.filter((y) => y > s).length > 1 && x.filter((y) => y < s).length > 1)
    const d = r(0, 1)
    const [x, y] = [up(a.filter((z) => z > s)), up(a.filter((z) => z < s)).reverse()]
    return { goal: `An elevator is on floor ${s} and goes ${d ? 'up' : 'down'} first. It stops on every floor from the list that it passes. When there is no floor left in that direction, it turns around. In which order does it stop?`, code: a.join(', '), answer: d ? [...x, ...y] : [...y, ...x] }
  }],

  // Recursion and events
  ['matryoshka-log', 'Start and end', 'Recursion', 1, (r) => {
    const n = r(4, 15)
    const o = []
    const f = (x) => {
      o.push(`in ${x}`)
      if (x > 1) f(div(x, 2))
      o.push(`out ${x}`)
    }
    f(n)
    return { goal: `f(${n}) is called. In which order are the lines printed?`, code: c`void f(int x) {
  cout << "in " << x << endl;
  if (x > 1) f(x / 2);
  cout << "out " << x << endl;
}`, answer: o }
  }],
  ['all-the-words', 'All the words', 'Recursion', 2, (r) => {
    const [x, y] = few(r, [...'abxyz'], 2)
    const o = []
    const g = (s) => {
      if (s.length === 3) return o.push(s)
      g(s + y)
      g(s + x)
    }
    g('')
    return { goal: 'f("") is called. In which order are the words printed?', code: c`void f(string s) {
  if (s.size() == 3) {
    cout << s << endl;
    return;
  }
  f(s + '${y}');
  f(s + '${x}');
}`, answer: o }
  }],
  ['merge-sort-calls', 'Merge sort calls', 'Recursion', 2, (r) => {
    const [a, n] = [r(0, 9), r(5, 7)]
    const o = []
    const f = (l, e) => {
      if (e - l < 2) return
      const m = div(l + e, 2)
      f(l, m)
      f(m, e)
      o.push(`merge ${l} to ${e}`)
    }
    f(a, a + n)
    return { goal: `go(${a}, ${a + n}) is called. In which order are the lines printed?`, code: c`void go(int l, int r) {
  if (r - l < 2) return;
  int m = (l + r) / 2;
  go(l, m);
  go(m, r);
  cout << "merge " << l << " to " << r << endl;
}`, answer: o }
  }],
  ['search-checks', 'Search checks', 'Binary search', 1, (r) => {
    const make = () => {
      const [n, x] = [r(30, 100), r(1, 100)]
      let [l, h, o] = [1, n, []]
      while (l <= h) {
        const m = div(l + h, 2)
        o.push(m)
        if (m === x) break
        m < x ? (l = m + 1) : (h = m - 1)
      }
      return [n, x, o]
    }
    const [n, x, o] = until(make, (y) => y[1] <= y[0] && y[2].length > 3 && y[2].length < 8)
    return { goal: `Binary search looks for ${x} in the numbers 1 to ${n}. It always checks m = (l + r) / 2, rounded down, and then keeps only the side where ${x} can be. l and r are the first and last number left. In which order does it check these numbers?`, answer: o }
  }],
  ['bubble-photos', 'Bubble photos', 'Sorting', 2, (r) => {
    const make = () => {
      const a = some(r, 5, 1, 9)
      const o = [a.join(' ')]
      const b = [...a]
      for (let i = 0; i < 4; i++) if (b[i] > b[i + 1]) {
        ;[b[i], b[i + 1]] = [b[i + 1], b[i]]
        o.push(b.join(' '))
      }
      for (let i = 0; i < 3; i++) if (b[i] > b[i + 1]) {
        ;[b[i], b[i + 1]] = [b[i + 1], b[i]]
        o.push(b.join(' '))
      }
      return o
    }
    const o = until(make, (x) => x.length > 3 && x.length < 8)
    return { goal: `Bubble sort goes from left to right and swaps neighbors that are in the wrong order. Then it starts again on the left. These are photos of the list, one before the first swap and one after each swap. Put them in order. The list starts as ${o[0]}.`, answer: o }
  }],
  ['selection-photos', 'Selection photos', 'Sorting', 1, (r) => {
    const make = () => {
      const a = some(r, 5, 1, 9)
      const o = [a.join(' ')]
      for (let i = 0; i < 4; i++) {
        const j = a.indexOf(Math.min(...a.slice(i)))
        if (j !== i) {
          ;[a[i], a[j]] = [a[j], a[i]]
          o.push(a.join(' '))
        }
      }
      return o
    }
    const o = until(make, (x) => x.length > 3)
    return { goal: `Selection sort swaps the smallest number to place 1, then the smallest of the rest to place 2, and so on. The list starts as ${o[0]}. Put the photos of the list in order.`, answer: o }
  }],
  ['halving-and-tripling', 'Halving and tripling', 'Math', 1, (r) => {
    const make = () => {
      let x = r(5, 60)
      const o = [x]
      while (x > 1 && o.length < 7) o.push((x = x % 2 ? 3 * x + 1 : x / 2))
      return o
    }
    const o = until(make, (x) => x.length > 5)
    return { goal: `Start with ${o[0]}. If the number is even, halve it. If it is odd, multiply by 3 and add 1. In which order do you see these numbers?`, answer: o }
  }],
  ['shrinking-pairs', 'Shrinking pairs', 'Math', 2, (r) => {
    const make = () => {
      let [a, b] = [r(30, 99), r(12, 60)]
      const o = [`${a}, ${b}`]
      while (b) {
        ;[a, b] = [b, a % b]
        o.push(`${a}, ${b}`)
      }
      return o
    }
    const o = until(make, (x) => x.length > 4 && x.length < 8)
    return { goal: `The pair is ${o[0]}. Each step replaces the pair a, b with b, a % b. It stops when the second number is 0. Put the pairs in order.`, answer: o }
  }],
  ['before-the-call', 'Function chain', 'Recursion', 1, (r) => {
    const w = few(r, ['red', 'blue', 'pink', 'gold', 'gray', 'lime'], 6)
    return { goal: 'a() is called. In which order are the words printed?', code: c`void c() {
  cout << "${w[2]} ";
}
void b() {
  cout << "${w[1]} ";
  c();
  cout << "${w[3]} ";
}
void a() {
  cout << "${w[0]} ";
  b();
  cout << "${w[4]} ${w[5]} ";
}`, answer: w }
  }],
  ['math-machine', 'Math machine', 'Math', 1, (r) => {
    const [a, b, d, e, k] = some(r, 5, 2, 20)
    const x = k + r(1, 9)
    return { goal: `A computer works out this line one step at a time: ${e} - ${a} * (${b} + ${d} / (${x} - ${k})). In which order does it do the operations?`, answer: ['the minus inside the brackets', 'the division', 'the plus', 'the multiplication', 'the minus outside the brackets'] }
  }],

  // Intervals and greedy
  ['which-ends-first', 'Which ends first?', 'Intervals', 0, (r) => {
    const a = until(() => few(r, ['quiz', 'race', 'chess', 'dance', 'film', 'lunch', 'judo'], 5).map((x) => [x, r(1, 9), r(2, 9)]), (x) => kinds(x.map((y) => y[1] + y[2])) === 5)
    return { goal: 'Each event has a start and a length in hours. Sort them by the time they end, first to last.', answer: by(a, (x) => x[1] + x[2]).map((x) => `${x[0]}, starts at ${x[1]}, takes ${x[2]}`) }
  }],
  ['two-cash-desks', 'Two cash desks', 'Simulation', 2, (r) => {
    const make = () => {
      const [a, t] = [few(r, people, 6), list(r, 6, 1, 9)]
      let [x, y] = [0, 0]
      const o = t.map((z) => (x <= y ? (x += z) : (y += z)))
      return [a, t, o]
    }
    const [a, t, o] = until(make, (x) => kinds(x[2]) === 6 && x[2].some((y, i) => i && y < x[2][i - 1]))
    return { goal: 'There are two desks and one line. The first person in line goes to the desk that is free first. If both are free, they take desk 1. In which order are people done?', code: a.map((x, i) => `${x} needs ${t[i]} min`).join('\n'), answer: by(span(0, 5), (i) => o[i]).map((i) => a[i]) }
  }],
  ['race-to-the-flag', 'Race to the flag', 'Math', 1, (r) => {
    const n = one(r, [60, 120])
    const a = until(() => few(r, animals.filter((x) => x.length < 6), 5).map((x) => [x, one(r, [2, 3, 4, 5, 6, 10, 12]), r(0, 20)]), (x) => kinds(x.map((y) => n / y[1] + y[2])) === 5)
    return { goal: `The flag is ${n} meters away. Each animal starts after some seconds and then runs at a steady speed. In which order do they get to the flag?`, answer: by(a, (x) => n / x[1] + x[2]).map((x) => `${x[0]}, ${x[1]} m per s, starts at ${x[2]} s`) }
  }],
  ['best-deal-first', 'Best deal first', 'Greedy', 1, (r) => {
    const a = until(() => few(r, ['gem', 'silk', 'salt', 'wine', 'iron', 'wool', 'gold'], 5).map((x) => [x, r(2, 9), r(6, 60)]), (x) => kinds(x.map((y) => y[2] / y[1])) === 5)
    return { goal: 'You can take any part of each item. To fill a bag with the most value, you sort by value per kg, best first. What is the order?', answer: by(a, (x) => -x[2] / x[1]).map((x) => `${x[0]}, ${x[1]} kg, worth ${x[2]}`) }
  }],
  ['next-in-the-list', 'Next in the list', 'Strings', 2, (r) => {
    const s = few(r, [...'ABCDE'], 4).sort()
    const p = (x) => (x.length < 2 ? [x.join('')] : x.flatMap((y, i) => p(x.filter((_, j) => j !== i)).map((z) => y + z)))
    const i = r(0, 17)
    return { goal: `Sort the words like a dictionary. They all use the letters ${s.join(' ')}.`, answer: p(s).slice(i, i + 7) }
  }],
  ['word-snake', 'Word snake', 'Strings', 1, (r) => {
    const a = one(r, [
      ['cat', 'tiger', 'rat', 'toad', 'dog', 'goose'],
      ['frog', 'goat', 'turtle', 'eel', 'lion', 'newt'],
      ['kiwi', 'ibis', 'swan', 'narwhal', 'lizard', 'deer'],
      ['bear', 'rabbit', 'toucan', 'nightingale', 'emu'],
      ['map', 'pen', 'net', 'tea', 'arm', 'moon'],
      ['sun', 'nose', 'egg', 'gold', 'desk', 'kite'],
    ])
    return { goal: `Make a chain. Each word starts with the last letter of the word before it. The first word is ${a[0]} and the last word is ${a.at(-1)}. Use every word once.`, answer: a }
  }],
  ['perfect-shuffle', 'Perfect shuffle', 'Simulation', 1, (r) => {
    const a = some(r, 8, 1, 30)
    const k = r(0, 1)
    const b = span(0, 3).flatMap((i) => (k ? [a[i + 4], a[i]] : [a[i], a[i + 4]]))
    return { goal: `You have 8 cards from top to bottom: ${a.join(', ')}. You cut them into a top half and a bottom half. Then you take one card from each half in turns, always the top one, starting with the ${k ? 'bottom' : 'top'} half. How do the cards lie now, first taken card first?`, answer: b }
  }],
  ['cup-game', 'Cup game', 'Simulation', 1, (r) => {
    const a = few(r, ['star', 'moon', 'sun', 'fish', 'bird', 'leaf', 'drop'], 6)
    const s = until(() => list(r, 4, 0, 0).map(() => up(some(r, 2, 1, 6))), (x) => kinds(x.map(String)) === 4)
    const b = [...a]
    for (const [x, y] of s) [b[x - 1], b[y - 1]] = [b[y - 1], b[x - 1]]
    return { goal: `Six cups stand in a row: ${a.join(', ')}. Places are numbered 1 to 6. You swap places ${s.map((x) => x.join(' and ')).join(', then ')}. How do the cups stand now?`, answer: b }
  }],
  ['flip-the-start', 'Pancake flips', 'Simulation', 2, (r) => {
    const [a, k] = [some(r, 6, 1, 20), some(r, 3, 2, 6)]
    let b = [...a]
    for (const x of k) b = [...b.slice(0, x).reverse(), ...b.slice(x)]
    return { goal: 'How does a look at the end?', code: c`vector<int> a = {${a}};
for (int k : {${k}})
  reverse(a.begin(), a.begin() + k);`, answer: b }
  }],
  ['clue-heights', 'Clue heights', 'Greedy', 2, (r) => {
    const a = few(r, people, 5)
    const e = [`${a[1]} is taller than ${a[2]}, but shorter than ${a[0]}.`, `${a[4]} is the shortest.`, `${a[3]} is shorter than ${a[2]}.`]
    return { goal: `Sort the people from tallest to shortest. All heights are different.\n${mix(r, e).join('\n')}`, answer: a }
  }],
  ['doors-with-clues', 'Doors with clues', 'Simulation', 2, (r) => {
    const a = few(r, ['red', 'blue', 'green', 'white', 'black', 'pink'], 5)
    const e = [`The ${a[2]} door is in the middle.`, `The ${a[1]} door is next to the ${a[0]} door.`, `The ${a[0]} door is at the left end.`, `The ${a[4]} door is somewhere to the right of the ${a[3]} door.`]
    return { goal: `Five doors stand in a row. Sort them from left to right.\n${mix(r, e).join('\n')}`, answer: a }
  }],
  ['score-after-rounds', 'Best round', 'Prefix sums', 1, (r) => {
    const a = until(() => list(r, 5, -9, 9), (x) => { let s = 0; return x.filter((y) => y < 0).length > 1 && kinds(x.map((y) => (s += y))) === 5 })
    let s = 0
    const p = a.map((x) => (s += x))
    return { goal: `Your score starts at 0. In five rounds it changes by ${a.join(', ')}. Sort the rounds by your score after the round, lowest first.`, answer: by(span(0, 4), (i) => p[i]).map((i) => `Round ${i + 1}`) }
  }],
  ['box-sizes', 'Box sizes', 'Sorting', 2, (r) => {
    const a = until(() => list(r, 6, 1, 6).map((x) => [x, r(1, 6)]), (x) => kinds(x.map(String)) === 6 && kinds(x.map((y) => y[0] * y[1])) < 6)
    return { goal: 'Each card is a rectangle, width x height. What order does this give? w is the width and h is the height.', code: c`sort(v.begin(), v.end(), [](box a, box b) {
  if (a.w * a.h != b.w * b.h) return a.w * a.h < b.w * b.h;
  return a.w > b.w;
});`, answer: by(a, (x) => x[0] * x[1], (x) => -x[0]).map((x) => x.join(' x ')) }
  }],
]
