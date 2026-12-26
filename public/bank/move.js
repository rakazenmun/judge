const sum = (a) => a.reduce((x, y) => x + y, 0)
const up = (a, b) => Math.ceil(a / b)
const cut = (r, total, most) => {
  const a = []
  while (total) {
    a.push(Math.min(total, r(1, most)))
    total -= a.at(-1)
  }
  return a
}
const shuffle = (r, a) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = r(0, i)
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const wide = 14
const stairs = [1, 3, 5, 6]
const vec = (name) => ['vector<int>', name]

// Bridge
const planks = [
  (r) => {
    const n = r(3, 5)
    const a = Array(n).fill(2)
    for (let left = wide + n - 1 - 2 * n; left; left--) a[r(0, n - 1)]++
    return {
      name: 'Overlapping planks',
      goal: 'You nail the planks into one long bridge. Every plank covers 1 block of the plank before it. Return the length of the bridge.',
      fn: 'bridge', ret: 'long long', args: [vec('planks')],
      limits: ['planks has 1 to 1000 numbers, each from 2 to 1000000000'],
      cases: [['these planks', [a]], ['one plank', [[5]]], ['very long planks', [[1000000000, 1000000000, 1000000000]]]],
      solve: (p) => sum(p) - p.length + 1,
      answer: 'long long bridge(vector<int> planks) {\n\tlong long s = 1;\n\tfor (int x : planks) s += x - 1;\n\treturn s;\n}',
    }
  },
  (r) => {
    const low = r(3, 4)
    const good = low === 3 ? [3, 4, 7] : [4, 4, 6]
    return {
      name: 'Too short to use',
      goal: 'Planks shorter than `low` are too weak. Return the total length of all the other planks.',
      fn: 'usable', ret: 'long long', args: [vec('planks'), ['int', 'low']],
      limits: ['planks has 0 to 1000 numbers, each from 1 to 1000000000', 'low is from 1 to 1000000000'],
      cases: [['these planks', [shuffle(r, [...good, r(1, low - 1), r(1, low - 1)]), low]], ['no planks', [[], 3]], ['exactly low', [[4, 5, 6], 5]], ['very long planks', [[1000000000, 1000000000, 1000000000], 1]]],
      solve: (p, low) => sum(p.filter((x) => x >= low)),
      answer: 'long long usable(vector<int> planks, int low) {\n\tlong long s = 0;\n\tfor (int x : planks) if (x >= low) s += x;\n\treturn s;\n}',
    }
  },
  (r) => {
    const a = cut(r, wide, 5).flatMap((x) => [x, r(1, 5)])
    return {
      name: 'Every second plank',
      goal: 'You take the first plank, skip the next one, take the one after it, and so on. Return the total length you take.',
      fn: 'taken', ret: 'long long', args: [vec('planks')],
      limits: ['planks has 0 to 1000 numbers, each from 1 to 1000000000'],
      cases: [['these planks', [a]], ['no planks', [[]]], ['an odd number of planks', [[2, 9, 4]]], ['very long planks', [[1000000000, 1, 1000000000, 1, 1000000000]]]],
      solve: (p) => sum(p.filter((_, i) => i % 2 === 0)),
      answer: 'long long taken(vector<int> planks) {\n\tlong long s = 0;\n\tfor (int i = 0; i < (int)planks.size(); i += 2) s += planks[i];\n\treturn s;\n}',
    }
  },
  (r) => {
    const s = shuffle(r, [...'='.repeat(wide), ...'.'.repeat(r(4, 8))]).join('')
    return {
      name: 'Read the blueprint',
      goal: 'In the blueprint, = is a block of bridge and . is empty. Return the number of bridge blocks.',
      fn: 'blocks', ret: 'int', args: [['string', 'plan']],
      limits: ['plan has 0 to 1000 characters, each = or .'],
      cases: [['this blueprint', [s]], ['an empty blueprint', ['']], ['no bridge', ['....']], ['all bridge', ['===']]],
      solve: (s) => [...s].filter((c) => c === '=').length,
      answer: "int blocks(string plan) {\n\treturn count(plan.begin(), plan.end(), '=');\n}",
    }
  },
  (r) => {
    const bits = shuffle(r, ['='.repeat(wide), '='.repeat(r(2, 6)), '='.repeat(r(2, 6))])
    return {
      name: 'Longest solid piece',
      goal: 'In the old bridge, = is a good block and . is a hole. Return the length of the longest part with no hole in it.',
      fn: 'solid', ret: 'int', args: [['string', 'old']],
      limits: ['old has 0 to 1000 characters, each = or .'],
      cases: [['this bridge', [bits.join('..')]], ['the longest part is last', ['=.==.===']], ['only holes', ['...']], ['no bridge at all', ['']]],
      solve: (s) => Math.max(...s.split('.').map((x) => x.length)),
      answer: "int solid(string old) {\n\tint best = 0, now = 0;\n\tfor (char c : old) {\n\t\tnow = c == '=' ? now + 1 : 0;\n\t\tbest = max(best, now);\n\t}\n\treturn best;\n}",
    }
  },
  (r) => {
    const low = r(1, 20)
    const posts = shuffle(r, [low, low + wide, low + r(1, 6), low + r(7, 13)])
    return {
      name: 'Post to post',
      goal: 'Posts stand along the gap at the places in `posts`, in no special order. The bridge goes from the first post to the last one. Return its length.',
      fn: 'span', ret: 'int', args: [vec('posts')],
      limits: ['posts has 1 to 1000 numbers, each from -1000000000 to 1000000000'],
      cases: [['these posts', [posts]], ['one post', [[8]]], ['posts below 0', [[-3, -10, -5]]], ['very far apart', [[-1000000000, 1000000000]]]],
      solve: (p) => Math.max(...p) - Math.min(...p),
      answer: 'int span(vector<int> posts) {\n\treturn *max_element(posts.begin(), posts.end()) - *min_element(posts.begin(), posts.end());\n}',
    }
  },
  (r) => {
    const x = r(8, 10)
    return {
      name: 'The two longest planks',
      goal: 'You can carry only two planks. Return the biggest total length you can carry.',
      fn: 'carry', ret: 'long long', args: [vec('planks')],
      limits: ['planks has 2 to 1000 numbers, each from 1 to 1000000000'],
      cases: [['these planks', [shuffle(r, [x, wide - x, r(1, wide - x), r(1, wide - x), r(1, wide - x)])]], ['the two longest are equal', [[7, 2, 7]]], ['only two', [[3, 1]]], ['very long planks', [[2, 1000000000, 1000000000]]]],
      solve: (p) => sum([...p].sort((a, b) => b - a).slice(0, 2)),
      answer: 'long long carry(vector<int> planks) {\n\tsort(planks.rbegin(), planks.rend());\n\treturn (long long)planks[0] + planks[1];\n}',
    }
  },
  (r) => {
    const a = r(1, 9)
    const c = a + r(3, 6)
    const b = c + r(1, 3)
    return {
      name: 'Two planks, one gap',
      goal: 'One plank covers the line from `a` to `b`, the other one from `c` to `d`. Return how much of the line is covered by at least one plank.',
      fn: 'covered', ret: 'int', args: [['int', 'a'], ['int', 'b'], ['int', 'c'], ['int', 'd']],
      limits: ['a is from 0 to 1000000', 'b is from 0 to 1000000', 'c is from 0 to 1000000', 'd is from 0 to 1000000', 'a is less than b, and c is less than d'],
      cases: [['these planks', [a, b, c, a + wide]], ['they do not touch', [0, 2, 5, 9]], ['one inside the other', [0, 10, 3, 4]], ['the second one comes first', [5, 9, 1, 6]]],
      solve: (a, b, c, d) => b - a + d - c - Math.max(0, Math.min(b, d) - Math.max(a, c)),
      answer: 'int covered(int a, int b, int c, int d) {\n\treturn b - a + d - c - max(0, min(b, d) - max(a, c));\n}',
    }
  },
]

// Pillars
const pillars = [
  () => ({
    name: 'Lift them all',
    goal: 'Pillar i has the height `now[i]` and goes up by `lift[i]`. Return the new heights.',
    fn: 'raise', ret: 'vector<int>', args: [vec('now'), vec('lift')],
    limits: ['now has 1 to 1000 numbers, each from 0 to 1000', 'lift has 1 to 1000 numbers, each from 0 to 1000', 'now and lift have the same size'],
    cases: [['these pillars', [[1, 2, 1, 3], [0, 1, 4, 3]]], ['one pillar', [[2], [2]]], ['no lift', [[4, 1], [0, 0]]]],
    solve: (a, b) => a.map((x, i) => x + b[i]),
    answer: 'vector<int> raise(vector<int> now, vector<int> lift) {\n\tfor (int i = 0; i < (int)now.size(); i++) now[i] += lift[i];\n\treturn now;\n}',
  }),
  () => ({
    name: 'Step by step',
    goal: 'Each pillar is `step[i]` higher than the one before it. The first one is `step[0]` high. Return the height of every pillar.',
    fn: 'heights', ret: 'vector<int>', args: [vec('step')],
    limits: ['step has 1 to 1000 numbers, each from -1000 to 1000'],
    cases: [['these steps', [[1, 2, 2, 1]]], ['one pillar', [[4]]], ['steps down', [[5, -1, -2]]]],
    solve: (a) => a.map((_, i) => sum(a.slice(0, i + 1))),
    answer: 'vector<int> heights(vector<int> step) {\n\tfor (int i = 1; i < (int)step.size(); i++) step[i] += step[i - 1];\n\treturn step;\n}',
  }),
  () => ({
    name: 'Wrong way round',
    goal: 'The stairs go down, but you need them to go up. Return the heights from the last pillar to the first.',
    fn: 'turn', ret: 'vector<int>', args: [vec('tall')],
    limits: ['tall has 1 to 1000 numbers, each from 1 to 1000'],
    tall: [6, 5, 3, 1],
    cases: [['these pillars', [[6, 5, 3, 1]]], ['one pillar', [[2]]], ['not sorted', [[2, 9, 4]]]],
    solve: (a) => [...a].reverse(),
    answer: 'vector<int> turn(vector<int> tall) {\n\treverse(tall.begin(), tall.end());\n\treturn tall;\n}',
  }),
  (r) => {
    const k = r(1, 2)
    const now = [...stairs.slice(-k), ...stairs.slice(0, -k)]
    return {
      name: 'Slide to the left',
      goal: 'All pillars slide `k` places to the left. A pillar that falls off the left end comes back on the right end. Return the new row.',
      fn: 'slide', ret: 'vector<int>', args: [vec('tall'), ['int', 'k']],
      limits: ['tall has 1 to 1000 numbers, each from 1 to 1000', 'k is from 0 to 1000000000'],
      tall: now,
      cases: [['these pillars', [now, k]], ['no slide', [[4, 2], 0]], ['k is bigger than the row', [[1, 2, 3], 5]], ['a huge slide', [[7, 8, 9], 1000000000]]],
      solve: (a, k) => a.map((_, i) => a[(i + k) % a.length]),
      answer: 'vector<int> slide(vector<int> tall, int k) {\n\trotate(tall.begin(), tall.begin() + k % tall.size(), tall.end());\n\treturn tall;\n}',
    }
  },
  (r) => {
    const j = r(2, 3)
    const now = [...stairs]
    ;[now[0], now[j]] = [now[j], now[0]]
    return {
      name: 'Trade places',
      goal: 'Pillars `i` and `j` trade places. The first pillar is number 0. Return the new row.',
      fn: 'trade', ret: 'vector<int>', args: [vec('tall'), ['int', 'i'], ['int', 'j']],
      limits: ['tall has 1 to 1000 numbers, each from 1 to 1000', 'i is from 0 to 999', 'j is from 0 to 999', 'i and j are less than the size of tall'],
      tall: now,
      cases: [['these pillars', [now, 0, j]], ['the same pillar', [[3, 4], 1, 1]], ['i is bigger than j', [[1, 2, 3], 2, 0]]],
      solve: (a, i, j) => a.map((x, k) => (k === i ? a[j] : k === j ? a[i] : x)),
      answer: 'vector<int> trade(vector<int> tall, int i, int j) {\n\tswap(tall[i], tall[j]);\n\treturn tall;\n}',
    }
  },
  (r) => {
    const a = shuffle(r, stairs)
    const [one, two] = [a.slice(0, 2), a.slice(2)].map((x) => x.sort((p, q) => p - q))
    return {
      name: 'Two rows into one',
      goal: 'Both rows of pillars go up from left to right. Put them together into one row that goes up too.',
      fn: 'join', ret: 'vector<int>', args: [vec('a'), vec('b')],
      limits: ['a has 0 to 1000 numbers, each from 1 to 1000', 'b has 0 to 1000 numbers, each from 1 to 1000', 'a and b are sorted'],
      cases: [['these rows', [one, two]], ['one row is empty', [[], [2, 4]]], ['equal heights', [[2, 2], [1, 2]]]],
      solve: (a, b) => [...a, ...b].sort((x, y) => x - y),
      answer: 'vector<int> join(vector<int> a, vector<int> b) {\n\ta.insert(a.end(), b.begin(), b.end());\n\tsort(a.begin(), a.end());\n\treturn a;\n}',
    }
  },
  (r) => ({
    name: 'No twins',
    goal: 'The row goes up, but some pillars have the same height. Keep only one of each height and return the row.',
    fn: 'unlike', ret: 'vector<int>', args: [vec('tall')],
    limits: ['tall has 0 to 1000 numbers, each from 1 to 1000', 'tall is sorted'],
    cases: [['these pillars', [stairs.flatMap((x) => Array(r(1, 3)).fill(x))]], ['no pillars', [[]]], ['all the same', [[4, 4, 4]]]],
    solve: (a) => [...new Set(a)],
    answer: 'vector<int> unlike(vector<int> tall) {\n\ttall.erase(unique(tall.begin(), tall.end()), tall.end());\n\treturn tall;\n}',
  }),
  () => ({
    name: 'Heights in a number',
    goal: 'Every digit of `code` is the height of one pillar, from left to right. Return the heights.',
    fn: 'digits', ret: 'vector<int>', args: [['int', 'code']],
    limits: ['code is from 1 to 1000000000'],
    cases: [['this code', [1356]], ['one digit', [7]], ['zeros at the end', [1200]], ['the biggest code', [1000000000]]],
    solve: (n) => [...String(n)].map(Number),
    answer: "vector<int> digits(int code) {\n\tvector<int> a;\n\tfor (char c : to_string(code)) a.push_back(c - '0');\n\treturn a;\n}",
  }),
]

// Goo
const pumps = [
  (r) => ({
    name: 'Half of the goo',
    goal: 'Every hour the pump removes half of the goo that is left, rounded up. Return how many hours it takes until the pool is empty.',
    fn: 'hours', ret: 'int', args: [['long long', 'liters']],
    limits: ['liters is from 0 to 1000000000000'],
    cases: [['this pool', [r(20, 90)]], ['an empty pool', [0]], ['one liter', [1]], ['a huge pool', [1000000000000]]],
    solve(n) {
      let h = 0
      for (; n; h++) n = Math.floor(n / 2)
      return h
    },
    answer: 'int hours(long long liters) {\n\tint h = 0;\n\twhile (liters > 0) liters /= 2, h++;\n\treturn h;\n}',
  }),
  (r) => ({
    name: 'Two pumps at once',
    goal: 'Two pumps work at the same time. They remove `a` and `b` liters every minute. Return after how many full minutes the pool is empty.',
    fn: 'minutes', ret: 'long long', args: [['long long', 'liters'], ['int', 'a'], ['int', 'b']],
    limits: ['liters is from 0 to 1000000000000', 'a is from 1 to 1000000000', 'b is from 1 to 1000000000'],
    cases: [['this pool', [r(40, 90), r(2, 5), r(3, 8)]], ['it divides exactly', [30, 4, 6]], ['an empty pool', [0, 1, 1]], ['big pumps', [1000000000000, 1000000000, 1000000000]]],
    solve: (n, a, b) => up(n, a + b),
    answer: 'long long minutes(long long liters, int a, int b) {\n\tlong long s = (long long)a + b;\n\treturn (liters + s - 1) / s;\n}',
  }),
  (r) => {
    const back = r(1, 3)
    return {
      name: 'It leaks back',
      goal: 'By day the pump removes `out` liters. At night `back` liters leak in again. The pump stops for good on the day the pool gets empty. Return which day that is. The first day is 1.',
      fn: 'lastDay', ret: 'int', args: [['int', 'liters'], ['int', 'out'], ['int', 'back']],
      limits: ['liters is from 1 to 1000000', 'out is from 1 to 1000', 'back is from 0 to 999', 'back is less than out'],
      cases: [['this pool', [r(15, 40), back + r(2, 4), back]], ['empty on day 1', [5, 5, 4]], ['no leak', [10, 3, 0]], ['very slow', [1000000, 1000, 999]]],
      solve: (n, o, b) => (n <= o ? 1 : 1 + up(n - o, o - b)),
      answer: 'int lastDay(int liters, int out, int back) {\n\tint day = 1;\n\twhile (liters > out) liters -= out - back, day++;\n\treturn day;\n}',
    }
  },
  (r) => ({
    name: 'One bucket, many pools',
    goal: 'Your bucket holds `size` liters. One trip empties up to one bucket from one pool only. Return how many trips you need to empty all pools.',
    fn: 'trips', ret: 'long long', args: [vec('pools'), ['int', 'size']],
    limits: ['pools has 1 to 1000 numbers, each from 0 to 1000000000', 'size is from 1 to 1000'],
    cases: [['these pools', [[r(5, 20), r(5, 20), r(5, 20)], r(3, 6)]], ['one empty pool', [[0], 4]], ['small pools', [[1, 1, 1], 10]], ['huge pools', [[1000000000, 1000000000, 1000000000], 1]]],
    solve: (p, s) => sum(p.map((x) => up(x, s))),
    answer: 'long long trips(vector<int> pools, int size) {\n\tlong long s = 0;\n\tfor (int x : pools) s += (x + size - 1) / size;\n\treturn s;\n}',
  }),
  (r) => {
    const a = Array.from({ length: 5 }, () => r(3, 15))
    const b = [...a].sort((x, y) => y - x)
    return {
      name: 'Fewest pumps',
      goal: 'Pump i can remove `power[i]` liters in total. Return the smallest number of pumps that can remove all `liters` liters.',
      fn: 'fewest', ret: 'int', args: [vec('power'), ['int', 'liters']],
      limits: ['power has 1 to 1000 numbers, each from 1 to 1000000', 'liters is from 0 to 1000000000', 'all pumps together are always enough'],
      cases: [['these pumps', [a, b[0] + b[1] + 1]], ['an empty pool', [[4, 2], 0]], ['you need all of them', [[1, 2, 3], 6]], ['one is enough', [[1, 9, 2], 9]]],
      solve(p, n) {
        const b = [...p].sort((x, y) => y - x)
        let k = 0
        while (n > 0) n -= b[k++]
        return k
      },
      answer: 'int fewest(vector<int> power, int liters) {\n\tsort(power.rbegin(), power.rend());\n\tint k = 0;\n\twhile (liters > 0) liters -= power[k++];\n\treturn k;\n}',
    }
  },
  (r) => {
    const flow = Array.from({ length: 7 }, () => r(2, 9))
    return {
      name: 'The empty minute',
      goal: 'In minute i the pump removes `flow[i]` liters. The first minute is number 1, so it removes `flow[0]`. Return the number of the minute in which the pool gets empty.',
      fn: 'empty', ret: 'int', args: [vec('flow'), ['int', 'liters']],
      limits: ['flow has 1 to 1000 numbers, each from 0 to 1000000', 'liters is from 1 to 1000000000', 'the pool always gets empty'],
      cases: [['this pool', [flow, sum(flow.slice(0, 4)) + r(1, flow[4])]], ['the first minute', [[5, 5], 3]], ['exactly empty', [[2, 3, 4], 5]], ['the last minute', [[1, 0, 1], 2]]],
      solve: (f, n) => f.findIndex((_, i) => sum(f.slice(0, i + 1)) >= n) + 1,
      answer: 'int empty(vector<int> flow, int liters) {\n\tint i = 0;\n\twhile (liters > 0) liters -= flow[i++];\n\treturn i;\n}',
    }
  },
  (r) => ({
    name: 'The slowest pool',
    goal: 'Pool i has `pools[i]` liters. Every pool has its own pump, and each pump removes `each` liters an hour. Return after how many full hours all pools are empty.',
    fn: 'wait', ret: 'int', args: [vec('pools'), ['int', 'each']],
    limits: ['pools has 1 to 1000 numbers, each from 0 to 1000000000', 'each is from 1 to 1000'],
    cases: [['these pools', [[r(8, 40), r(8, 40), r(8, 40)], r(3, 7)]], ['all empty', [[0, 0], 2]], ['it divides exactly', [[6, 9, 3], 3]]],
    solve: (p, e) => up(Math.max(...p), e),
    answer: 'int wait(vector<int> pools, int each) {\n\treturn (*max_element(pools.begin(), pools.end()) + each - 1) / each;\n}',
  }),
]

export const moves = { planks, pillars, pumps }
