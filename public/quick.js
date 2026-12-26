import { frame } from './bank/frame.js'
import { moves } from './bank/move.js'

const roll = (seed) => {
  let s = (seed * 7919 + 13) % 2147483647
  return (a, b) => a + Math.floor(((s = (s * 16807) % 2147483647) / 2147483647) * (b - a + 1))
}
const list = (r, n, a, b) => Array.from({ length: n }, () => r(a, b))
const nums = (s) => (s.trim() ? s.trim().split(/\s+/).map(Number) : [])


// Output
const outs = [
  (r) => {
    const n = r(4, 7)
    let x = 0
    for (let i = 1; i <= n; i++) if (i % 2) x += i
    return [`int x = 0;\nfor (int i = 1; i <= ${n}; i++)\n\tif (i % 2) x += i;\ncout << x;`, x]
  },
  (r) => {
    const [a, b] = [r(17, 59), r(3, 7)]
    return [`int a = ${a}, b = ${b};\ncout << a / b << ' ' << a % b;`, Math.floor(a / b) + ' ' + (a % b)]
  },
  (r) => {
    const v = list(r, 5, 1, 9)
    const s = [...v].sort((a, b) => b - a)
    return [`vector<int> v = {${v}};\nsort(v.rbegin(), v.rend());\ncout << v[1] << ' ' << v[3];`, s[1] + ' ' + s[3]]
  },
  (r) => {
    const n = r(20, 90)
    let [x, c] = [n, 0]
    while (x > 1) {
      x = Math.floor(x / 2)
      c++
    }
    return [`int x = ${n}, c = 0;\nwhile (x > 1) x /= 2, c++;\ncout << c;`, c]
  },
  (r) => {
    const s = 'abcdefgh'.slice(0, r(5, 7))
    const k = r(1, 3)
    return [`string s = "${s}";\nreverse(s.begin(), s.begin() + ${k + 1});\ncout << s;`, [...s.slice(0, k + 1)].reverse().join('') + s.slice(k + 1)]
  },
  (r) => {
    const v = list(r, 6, 1, 4)
    return [`set<int> s = {${v}};\ncout << s.size() << ' ' << *s.rbegin();`, new Set(v).size + ' ' + Math.max(...v)]
  },
  (r) => {
    const v = [...new Set(list(r, 9, 1, 20))].sort((a, b) => a - b).slice(0, 5)
    const x = r(3, 16)
    const i = v.filter((y) => y < x).length
    return [`vector<int> v = {${v}};\nauto it = lower_bound(v.begin(), v.end(), ${x});\ncout << it - v.begin();`, i]
  },
  (r) => {
    const [n, m] = [r(3, 5), r(3, 6)]
    let c = 0
    for (let i = 0; i < n; i++) for (let j = i; j < m; j++) c++
    return [`int c = 0;\nfor (int i = 0; i < ${n}; i++)\n\tfor (int j = i; j < ${m}; j++) c++;\ncout << c;`, c]
  },
  (r) => {
    const v = list(r, 4, 1, 9)
    return [`stack<int> s;\nfor (int x : {${v}}) s.push(x);\ns.pop();\ncout << s.top() << ' ' << s.size();`, v[2] + ' 3']
  },
  (r) => {
    const [a, b] = [r(5, 14), r(3, 12)]
    return [`cout << (${a} ^ ${b}) << ' ' << (${a} & ${b});`, (a ^ b) + ' ' + (a & b)]
  },
  (r) => {
    const n = r(5, 7)
    const f = [1, 1]
    for (let i = 2; i <= n; i++) f[i] = f[i - 1] + f[i - 2]
    return [`vector<int> dp(${n + 1}, 1);\nfor (int i = 2; i <= ${n}; i++)\n\tdp[i] = dp[i - 1] + dp[i - 2];\ncout << dp[${n}];`, f[n]]
  },
  (r) => {
    const v = list(r, 5, 1, 6)
    let s = 0
    const p = v.map((x) => (s += x))
    return [`vector<int> a = {${v}}, p(5);\npartial_sum(a.begin(), a.end(), p.begin());\ncout << p[3] - p[0];`, p[3] - p[0]]
  },
]

// Speed
const speeds = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)']
const bigs = [
  ['for (int i = 0; i < n; i++)\n\tfor (int j = 0; j < n; j++) c++;', 'O(n²)'],
  ['for (int i = 1; i < n; i *= 2) c++;', 'O(log n)'],
  ['sort(a.begin(), a.end());\nfor (int x : a) cout << x;', 'O(n log n)'],
  ['cout << a[n / 2];', 'O(1)'],
  ['for (int i = 0; i < n; i += 5) c++;', 'O(n)'],
  ['int f(int n) {\n\tif (n < 2) return n;\n\treturn f(n - 1) + f(n - 1);\n}', 'O(2ⁿ)'],
  ['// longest part of a with total <= k, nothing in a is negative\nint l = 0, total = 0;\nfor (int r = 0; r < n; r++) {\n\ttotal += a[r];\n\twhile (total > k) total -= a[l++];\n}', 'O(n)'],
  ['set<int> s;\nfor (int x : a) s.insert(x);', 'O(n log n)'],
  ['for (int i = 0; i < n; i++)\n\tfor (int j = 0; j < 100; j++) c++;', 'O(n)'],
  ['for (int i = 1; i <= n; i++)\n\tfor (int j = i; j <= n; j += i) c++;', 'O(n log n)'],
  ['while (l < r) {\n\tint m = (l + r) / 2;\n\tif (ok(m)) r = m;\n\telse l = m + 1;\n}\n// r - l starts at n, and ok(m) is one quick check, O(1)', 'O(log n)'],
  ['for (int i = 0; i < n; i++)\n\ta.erase(a.begin());\n// a is a vector', 'O(n²)'],
  ['for (int m = 0; m < (1 << n); m++) c++;', 'O(2ⁿ)'],
  ['priority_queue<int> q;\nfor (int x : a) q.push(x);\nwhile (q.size()) q.pop();', 'O(n log n)'],
]

// Hacks
const hacks = [
  ['Print the largest of n numbers.', 'n, then n numbers from -100 to 100. n is at most 10.', 'int n, best = 0, x;\ncin >> n;\nwhile (n--) cin >> x, best = max(best, x);\ncout << best;', -100, 100, (a) => Math.max(...a), (a) => Math.max(0, ...a)],
  ['Print YES if all n numbers are different.', 'n, then n numbers from 1 to 100. n is at most 10.', 'bool ok = true;\nfor (int i = 1; i < n; i++)\n\tif (a[i] == a[i - 1]) ok = false;\ncout << (ok ? "YES" : "NO");', 1, 100, (a) => new Set(a).size === a.length, (a) => a.every((x, i) => !i || x !== a[i - 1])],
  ['Print the second largest value. Equal numbers count twice.', 'n, then n numbers from 1 to 100. n is from 2 to 10.', 'int a = 0, b = 0;\nfor (int x : v) {\n\tif (x > a) b = a, a = x;\n\telse if (x > b && x != a) b = x;\n}\ncout << b;', 1, 100, (a) => [...a].sort((x, y) => y - x)[1], (v) => { let [a, b] = [0, 0]; for (const x of v) if (x > a) [b, a] = [a, x]; else if (x > b && x !== a) b = x; return b }, 2],
  ['Pick coins 1, 3 and 4 to pay n with the fewest coins. Print how many.', 'One number n from 1 to 100.', 'int c = 0;\nfor (int x : {4, 3, 1})\n\tc += n / x, n %= x;\ncout << c;', 1, 100, ([n]) => { const d = [0]; for (let i = 1; i <= n; i++) d[i] = 1 + Math.min(...[1, 3, 4].filter((x) => x <= i).map((x) => d[i - x])); return d[n] }, ([n]) => { let c = 0; for (const x of [4, 3, 1]) { c += Math.floor(n / x); n %= x } return c }, 0],
  ['Print YES if n is prime.', 'One number n from 1 to 1000.', 'bool ok = true;\nfor (int i = 2; i * i < n; i++)\n\tif (n % i == 0) ok = false;\ncout << (ok ? "YES" : "NO");', 1, 1000, ([n]) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true }, ([n]) => { for (let i = 2; i * i < n; i++) if (n % i === 0) return false; return true }, 0],
  ['Print the largest sum of two numbers next to each other.', 'n, then n numbers from -100 to 100. n is from 2 to 10.', 'int best = 0;\nfor (int i = 1; i < n; i++)\n\tbest = max(best, a[i] + a[i - 1]);\ncout << best;', -100, 100, (a) => Math.max(...a.slice(1).map((x, i) => x + a[i])), (a) => Math.max(0, ...a.slice(1).map((x, i) => x + a[i])), 2],
  ['Print YES if you can split n candies into two even piles. No pile is empty.', 'One number n from 1 to 100.', 'cout << (n % 2 == 0 ? "YES" : "NO");', 1, 100, ([n]) => n % 2 === 0 && n > 2, ([n]) => n % 2 === 0, 0],
  ['Print YES if the numbers never go down.', 'n, then n numbers from 1 to 100. n is at most 10.', 'bool ok = true;\nfor (int i = 1; i < n; i++)\n\tok = a[i] >= a[i - 1];\ncout << (ok ? "YES" : "NO");', 1, 100, (a) => a.every((x, i) => !i || x >= a[i - 1]), (a) => a.length < 2 || a.at(-1) >= a.at(-2)],
]

// Fixes
const array = (body) => `int main() {\n\tint n;\n\tcin >> n;\n\tvector<int> a(n);\n\tfor (auto& x : a) cin >> x;\n\tcout << "\\n@@\\n" << ${body};\n}`
const arrays = (...rows) => rows.map(([note, data]) => ({ note, data }))
const usual = arrays(['a normal list', [3, 1, 4, 1, 5]], ['only negative numbers', [-3, -7, -2]], ['one number', [7]], ['all the same', [4, 4, 4, 4]], ['going down', [9, 7, 5, 2]], ['very big numbers', [2000000000, 2000000000, 1999999999]])
const wide = ['a has 1 to 100000 numbers', 'Every number is from -2000000000 to 2000000000']
const plus = ['a has 1 to 100000 numbers', 'Every number is from 0 to 2000000000']
const two = ['a has 2 to 100000 numbers', 'Every number is from -2000000000 to 2000000000']
const fixes = [
  ['Find the largest number.', 'int best(vector<int> a) {\n\tint m = 0;\n\tfor (int x : a) m = max(m, x);\n\treturn m;\n}', 'int best(vector<int> a) {\n\tint m = a[0];\n\t// your line\n\treturn m;\n}', array('best(a)'), usual, (a) => Math.max(...a), wide],
  ['Add all the numbers.', 'long long total(vector<int> a) {\n\tint s = 0;\n\tfor (int x : a) s += x;\n\treturn s;\n}', 'long long total(vector<int> a) {\n\tlong long s = 0;\n\t// your line\n\treturn s;\n}', array('total(a)'), usual, (a) => a.reduce((x, y) => x + y, 0), wide],
  ['Count the pairs of neighbors where the right one is bigger.', 'int ups(vector<int> a) {\n\tint c = 0;\n\tfor (int i = 0; i < (int)a.size(); i++)\n\t\tif (a[i + 1] > a[i]) c++;\n\treturn c;\n}', 'int ups(vector<int> a) {\n\tint c = 0;\n\tfor (int i = 1; i < (int)a.size(); i++)\n\t\t// your line\n\treturn c;\n}', array('ups(a)'), usual, (a) => a.filter((x, i) => i && x > a[i - 1]).length, wide],
  ['Return the average, rounded down. Nothing is negative.', 'int mean(vector<int> a) {\n\tint s = 0;\n\tfor (int x : a) s += x;\n\treturn s / a.size();\n}', 'int mean(vector<int> a) {\n\tlong long s = accumulate(a.begin(), a.end(), 0LL);\n\t// your line\n}', array('mean(a)'), arrays(['a normal list', [3, 1, 4, 1, 5]], ['one number', [7]], ['very big numbers', [2000000000, 2000000000, 1999999999]]), (a) => Math.floor(a.reduce((x, y) => x + y, 0) / a.length), plus],
  ['Return how many different numbers there are.', 'int kinds(vector<int> a) {\n\tint c = 1;\n\tfor (int i = 1; i < (int)a.size(); i++)\n\t\tif (a[i] != a[i - 1]) c++;\n\treturn c;\n}', 'int kinds(vector<int> a) {\n\tset<int> s;\n\t// your line\n\treturn s.size();\n}', array('kinds(a)'), arrays(['a normal list', [3, 3, 5]], ['equal numbers far apart', [3, 1, 4, 1, 5]], ['all the same', [4, 4, 4, 4]]), (a) => new Set(a).size, wide],
  ['Return the index of the first negative number, or -1.', 'int first(vector<int> a) {\n\tint at = -1;\n\tfor (int i = 0; i < (int)a.size(); i++)\n\t\tif (a[i] < 0) at = i;\n\treturn at;\n}', 'int first(vector<int> a) {\n\tfor (int i = 0; i < (int)a.size(); i++)\n\t\t// your line\n\treturn -1;\n}', array('first(a)'), arrays(['one negative', [3, -1, 4]], ['two negatives', [5, -2, 3, -8]], ['no negatives', [1, 2]], ['zero is not negative', [0, 0, -1]]), (a) => a.findIndex((x) => x < 0), wide],
  ['Return the smallest gap between any two numbers.', 'long long gap(vector<int> a) {\n\tlong long g = 1e18;\n\tfor (int i = 1; i < (int)a.size(); i++)\n\t\tg = min(g, abs(1LL * a[i] - a[i - 1]));\n\treturn g;\n}', 'long long gap(vector<int> a) {\n\t// your line\n\tlong long g = 1e18;\n\tfor (int i = 1; i < (int)a.size(); i++)\n\t\tg = min(g, 1LL * a[i] - a[i - 1]);\n\treturn g;\n}', array('gap(a)'), arrays(['a sorted list', [1, 4, 9]], ['closest two are far apart', [1, 9, 2]], ['equal numbers', [5, 1, 5]]), (a) => { const s = [...a].sort((x, y) => x - y); return Math.min(...s.slice(1).map((x, i) => x - s[i])) }, two],
  ['Return how many numbers are even.', 'int evens(vector<int> a) {\n\tint c = 0;\n\tfor (int x : a)\n\t\tif (x % 2 != 1) c++;\n\treturn c;\n}', 'int evens(vector<int> a) {\n\tint c = 0;\n\tfor (int x : a)\n\t\t// your line\n\treturn c;\n}', array('evens(a)'), usual, (a) => a.filter((x) => x % 2 === 0).length, wide],
]
const program = (goal, start, main, cases, solve, limits) => ({
  goal,
  limits,
  start,
  main,
  given: '',
  plain: true,
  cases: () => cases,
  input: (d) => d.length + '\n' + d.join(' '),
  show: (d) => (d.length ? '{' + d.join(', ') + '}' : '{ } (empty)'),
  read: (out) => out.trim(),
  solve,
  good: (d, got) => got === String(solve(d)),
})

// Movers
const only = (args, call) => `int main() {\n\tlong long a, b;\n\tcin >> a >> b;\n\tcout << "\\n@@\\n" << ${call};\n}`
const movers = {
  pillars(r) {
    const tall = [1, 3, 5, 6]
    do tall.sort(() => r(0, 1) - 0.5)
    while (tall[0] < 3)
    const task = program('The pillars must go up like stairs, shortest first. `a` and `b` are the heights of two pillars. Return true if pillar `a` goes before pillar `b`.', 'bool before(int a, int b) {\n\t\n}', array('""').replace('<< "";', ';\n\tstable_sort(a.begin(), a.end(), before);\n\tfor (int x : a) cout << x << " ";'), arrays(['these pillars', tall], ['equal heights', [2, 2, 1, 1]], ['already sorted', [1, 2, 3]]), (a) => [...a].sort((x, y) => x - y).join(' '), ['Two pillars can have the same height. Then return false', 'Every height is from 1 to 6'])
    return { ...task, name: 'Raise the pillars', why: 'The pillars in the room end up in this order.', tall, act: (got) => ({ tall: nums(got) }) }
  },
  planks(r) {
    const a = []
    let left = 14
    while (left) {
      a.push(Math.min(left, r(1, 5)))
      left -= a.at(-1)
    }
    const task = program('`planks` has the length of every plank. Return the total length. The bridge gets exactly as long as the number you return.', 'long long total(vector<int> planks) {\n\t\n}', array('total(a)'), arrays(['these planks', a], ['no planks', []], ['very long planks', [2000000000, 2000000000]]), (a) => a.reduce((x, y) => x + y, 0), ['There are 0 to 100000 planks', 'Every plank is from 1 to 2000000000 long'])
    return { ...task, name: 'Build the bridge', why: 'The gap is 14 blocks wide, so the bridge just fits.', act: (got) => ({ built: Math.max(0, Math.min(14, Number(got) || 0)) }) }
  },
  pumps(r) {
    const [liters, each] = [r(20, 60), r(3, 9)]
    const solve = ([a, b]) => Math.ceil(a / b)
    const task = program('The pool holds `liters` liters of goo. One pump removes `each` liters. Return how many pumps you need to empty it.', 'long long pumps(long long liters, long long each) {\n\t\n}', only('', 'pumps(a, b)'), arrays(['this pool', [liters, each]], ['it divides exactly', [12, 4]], ['an empty pool', [0, 5]], ['a huge pool', [999999999999, 2]]), solve, ['liters is from 0 to 1000000000000', 'each is from 1 to 1000000000'])
    return { ...task, name: 'Drain the goo', why: liters % each ? `${Math.floor(liters / each)} pumps remove only ${Math.floor(liters / each) * each} liters, so you need one more.` : `${liters / each} pumps remove exactly ${liters} liters.`, input: (d) => d.join(' '), show: ([a, b]) => `liters = ${a}, each = ${b}`, act: (got) => ({ drained: Math.min(1, (Number(got) || 0) / solve([liters, each])) }) }
  },
}

const ends = {
  pillars: (got) => {
    const all = got.match(/-?\d+/g) || []
    return { tall: [0, 1, 2, 3].map((i) => Math.max(0, Math.min(6, all[i] || 0))) }
  },
  planks: (got) => ({ built: Math.max(0, Math.min(14, Number(got) || 0)) }),
  pumps: (got, all) => ({ drained: Math.max(0, Math.min(1, (Number(got) || 0) / all)) }),
}
const why = { pillars: 'The pillars in the room end up like this.', planks: 'The gap is 14 blocks wide, so the bridge just fits.', pumps: '' }
function move(kind, n, seed, id) {
  const x = moves[kind][n](roll(seed))
  const task = frame(x)
  const all = task.solve(x.cases[0][1])
  const tall = kind === 'pillars' ? x.tall || [[3, 6, 1, 5], [5, 1, 6, 3], [6, 3, 1, 5]][seed % 3] : undefined
  return { ...task, id, rating: 800, name: x.name, goal: x.goal, limits: x.limits, why: why[kind], tall, act: (got) => ends[kind](got, all) }
}

// Pick
export function quick(id) {
  const [kind, a, b] = id.split('-')
  if (b && moves[kind]?.[a]) return move(kind, +a, +b, id)
  if (movers[kind]) return { id, rating: 800, ...movers[kind](roll(+(b || a))) }
  if (kind === 'out' && outs[a]) {
    const [code, answer] = outs[a](roll(+b))
    return { id, kind, name: 'Guess the output', rating: 500, goal: 'What does this print?', code, answer: String(answer) }
  }
  if (kind === 'big' && bigs[a]) return { id, kind, name: 'How fast is it?', rating: 500, goal: 'Pick the running time.', code: bigs[a][0], answer: bigs[a][1], picks: speeds }
  if (kind === 'hack' && hacks[a]) {
    const [goal, format, code, low, high, right, wrong, least = 1] = hacks[a]
    return { id, kind, name: 'Hack it', rating: 900, goal, format, code, low, high, right, wrong, least }
  }
  if ((kind === 'bug' || kind === 'line') && fixes[a]) {
    const [goal, bug, line, main, cases, solve, limits] = fixes[a]
    const task = program(goal + (kind === 'bug' ? ' One thing in this code is wrong. Fix it.' : ' One line is missing. Write it.'), kind === 'bug' ? bug : line, main, cases, solve, limits)
    return { ...task, id, name: kind === 'bug' ? 'Bug hunt' : 'Missing line', rating: 700 }
  }
}
function judge(task, a) {
  const say = (x) => (x === true ? 'YES' : x === false ? 'NO' : x)
  const [right, wrong] = [say(task.right(a)), say(task.wrong(a))]
  return { right, wrong, done: right !== wrong }
}
export const answers = (task, text) => text.trim().replace(/\s+/g, ' ') === task.answer
export function breaks(task, text) {
  const all = nums(text)
  if (task.check) {
    if (!all.length || all.some((x) => !Number.isInteger(x))) return { bad: 'Type whole numbers with spaces between them.' }
    const bad = task.check(all)
    return bad ? { bad } : judge(task, all)
  }
  const one = !task.least
  const a = one ? all : all.slice(1)
  if (all.some((x) => !Number.isInteger(x)) || (one ? all.length !== 1 : a.length !== all[0] || a.length < task.least || a.length > 10)) return { bad: 'This input does not follow the format.' }
  if (a.some((x) => x < task.low || x > task.high)) return { bad: `Numbers must be from ${task.low} to ${task.high}.` }
  return judge(task, a)
}
const sizes = { out: outs.length, big: bigs.length, hack: hacks.length, bug: fixes.length, line: fixes.length }
export function pick(not) {
  const kinds = Object.keys(sizes)
  for (;;) {
    const kind = kinds[Math.floor(Math.random() * kinds.length)]
    const a = Math.floor(Math.random() * sizes[kind])
    if (not.some((id) => id.startsWith(kind + '-'))) if (not.filter((id) => sizes[id.split('-')[0]]).length < kinds.length) continue
    if (not.some((id) => id.startsWith(`${kind}-${a}`))) continue
    return kind === 'out' ? `out-${a}-${Math.floor(Math.random() * 9999)}` : `${kind}-${a}`
  }
}
export const mover = (kind) => ['old', ...moves[kind].keys()].map((i) => `${kind}-${i}-${Math.floor(Math.random() * 9999)}`)
export const all = () => [...Object.entries(sizes).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => `${k}-${i}-7`)), ...Object.keys(movers).flatMap(mover)]

