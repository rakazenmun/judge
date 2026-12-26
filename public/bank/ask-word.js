import { chars, div, few, gcd, list, mix, one, people, some, span, sum, until, up, down } from './ask-help.js'

const say = (a) => a.join(', ')
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.filter((_, j) => j !== i)).map((p) => [x, ...p])))

export const words = [
  // Loops
  ['fence-posts', 'Fence posts', 'Loops', 0, (r) => {
    const [d, k] = [r(3, 9), r(5, 14)]
    return [`A straight fence is ${d * k} meters long. There is a post every ${d} meters, and one post at each end. How many posts are there?`, k + 1]
  }],
  ['page-number-printer', 'Page number printer', 'Loops', 1, (r) => {
    const n = r(12, 130)
    return [`A printer puts the page numbers 1 to ${n} on the pages of a book. How many digits does it print in all?`, span(1, n).join('').length]
  }],
  ['pond-takeover', 'Pond takeover', 'Loops', 1, (r) => {
    const [a, n] = [r(1, 5), r(60, 900)]
    let [x, d] = [a, 1]
    while (x <= n) [x, d] = [x * 2, d + 1]
    return [`On day 1 a pond has ${a} ${a === 1 ? 'lily' : 'lilies'}. The number doubles every day. What is the first day with more than ${n} lilies?`, d]
  }],
  ['circle-of-passes', 'Circle of passes', 'Math', 1, (r) => {
    const [n, d] = until(() => [r(6, 20), r(2, 9)], ([x, y]) => gcd(x, y) > 1 && y < x)
    return [`${n} kids sit in a circle. The ball starts at kid 1. Each pass moves it ${d} seats clockwise. After how many passes is it back at kid 1 for the first time?`, n / gcd(n, d)]
  }],

  // Math
  ['chocolate-breaks', 'Chocolate breaks', 'Math', 1, (r) => {
    const [a, b] = [r(3, 8), r(3, 9)]
    return [`A chocolate bar has ${a} rows of ${b} squares. One break splits one piece into two along a straight line. How many breaks do you need to get only single squares?`, a * b - 1]
  }],
  ['every-pair-shakes', 'Every pair shakes', 'Math', 0, (r) => {
    const [a, b] = [r(4, 9), r(3, 9)]
    return [`A red team has ${a} players and a blue team has ${b}. Every player shakes hands once with every other player of both teams. How many handshakes is that?`, ((a + b) * (a + b - 1)) / 2]
  }],
  ['this-or-that-club', 'This or that club', 'Math', 1, (r) => {
    const [n, a, b] = [r(30, 90), r(2, 4), r(5, 7)]
    return [`How many whole numbers from 1 to ${n} are divisible by ${a} or by ${b}? A number divisible by both counts once.`, span(1, n).filter((x) => x % a === 0 || x % b === 0).length]
  }],
  ['robot-birthday', 'Robot birthday', 'Math', 0, (r) => {
    const [d, n] = [r(0, 6), r(20, 200)]
    return [`Today is ${days[d]}. A robot has its birthday in ${n} days. Which day of the week is that? Type the full name, like Monday.`, days[(d + n) % 7]]
  }],
  ['column-names', 'Column names', 'Math', 1, (r) => {
    const n = r(27, 130)
    return [`Columns in a sheet are named A to Z, then AA, AB and so on up to AZ, then BA, BB and so on. A is column 1 and Z is column 26. What is the name of column ${n}? Use capital letters.`, String.fromCharCode(64 + div(n - 1, 26)) + String.fromCharCode(65 + ((n - 1) % 26))]
  }],
  ['locker-prank', 'Locker prank', 'Math', 2, (r) => {
    const n = r(10, 70)
    return [`There are ${n} closed lockers, numbered from 1. In round 1 you flip every locker, in round 2 every second one, in round 3 every third one, and so on for ${n} rounds. A flip opens a closed locker and closes an open one. How many are open at the end?`, Math.floor(Math.sqrt(n))]
  }],
  ['frog-chase', 'Frog chase', 'Math', 1, (r) => {
    const [a, d, k] = [r(3, 6), r(1, 4), r(4, 12)]
    return [`Two frogs jump along a line in the same direction, both once per second. The slow frog starts ${d * k} cm ahead and jumps ${a} cm. The fast frog jumps ${a + d} cm. After how many seconds are they at the same place?`, k]
  }],
  ['next-mirror-number', 'Next mirror number', 'Math', 1, (r) => {
    const n = r(102, 2500)
    let x = n + 1
    while ([...String(x)].reverse().join('') !== String(x)) x++
    return [`A mirror number is the same from both sides, like 1331. What is the smallest mirror number larger than ${n}?`, x]
  }],
  ['traffic-light', 'Traffic light', 'Math', 1, (r) => {
    const [g, d, n] = [r(20, 40), r(25, 50), r(3, 9)]
    const t = (g + d) * n + r(0, g + d - 1)
    const x = t % (g + d)
    return [`A light turns green at second 0. It is green for ${g} seconds, then red for ${d}, and this repeats forever. A car comes at second ${t}. How many seconds must it wait for green? Type 0 if it is green.`, x < g ? 0 : g + d - x]
  }],
  ['sock-drawer', 'Sock drawer', 'Edge cases', 1, (r) => {
    const a = list(r, 3, 3, 12)
    return [`It is dark. A drawer has ${a[0]} red, ${a[1]} blue and ${a[2]} green socks. What is the smallest number of socks you must take to be sure you have at least one green sock?`, a[0] + a[1] + 1]
  }],
  ['biggest-product', 'Biggest product', 'Edge cases', 1, (r) => {
    const a = until(() => some(r, 6, -12, 12), (x) => x.filter((y) => y < 0).length > 1 && x.filter((y) => y < 0).length < 5)
    const s = up(a)
    return [`Pick two different cards and multiply them. What is the biggest result you can get? Cards: ${say(a)}`, Math.max(s[0] * s[1], s[4] * s[5])]
  }],

  // Strings
  ['fix-the-mirror', 'Fix the mirror', 'Strings', 1, (r) => {
    const s = until(() => chars(r, 9, 'abcd'), (x) => x !== [...x].reverse().join(''))
    return [`You can change any letter to any other letter. What is the smallest number of changes that makes ${s} read the same from both sides?`, span(0, 3).filter((i) => s[i] !== s[8 - i]).length]
  }],
  ['shuffled-dictionary', 'Shuffled dictionary', 'Strings', 2, (r) => {
    const s = few(r, [...'ABCDEFGH'], 4).sort()
    const k = r(7, 23)
    return [`Write all 24 words that use each of the letters ${s.join(', ')} exactly once. Sort them like a dictionary. What is word number ${k}? The first word is number 1.`, perms(s)[k - 1].join('')]
  }],
  ['missing-brackets', 'Missing brackets', 'Strings', 1, (r) => {
    const s = until(() => chars(r, 10, '()'), (x) => x.includes(')('))
    let [d, k] = [0, 0]
    for (const x of s) {
      if (x === '(') d++
      else if (d) d--
      else k++
    }
    return [`In a balanced string every ( is closed by a later ), and every ) closes an earlier (. What is the smallest number of brackets you must add to balance this? You can add them anywhere.\n${s}`, d + k]
  }, 0],
  ['third-in-the-book', 'Third in the book', 'Strings', 0, (r) => {
    const a = few(r, ['bat', 'bar', 'bark', 'barn', 'bath', 'base', 'ball', 'bald', 'band', 'bank', 'cart', 'card', 'care', 'cat', 'cap', 'cape', 'camp', 'can', 'cane', 'cab'], 6)
    return [`Sort these words like a dictionary. A short word goes before a longer word that starts with it. Which word is third?\n${say(a)}`, [...a].sort()[2]]
  }],
  ['most-glued-cards', 'Glue the biggest number', 'Greedy', 2, (r) => {
    const a = until(() => { const x = r(2, 9); return [x, x * 10 + r(0, 9), x * 100 + r(0, 99), r(1, 99)] }, (x) => new Set(x).size === 4)
    return [`Put these four cards side by side to make one long number. Use every card once. What is the biggest number you can make? Cards: ${say(mix(r, a))}`, perms(a).map((p) => p.join('')).sort().at(-1)]
  }],
  ['delete-to-shrink', 'Delete to shrink', 'Greedy', 2, (r) => {
    const [n, k] = [chars(r, 6, '123456789'), 2]
    const o = []
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) o.push([...n].filter((_, x) => x !== i && x !== j).join(''))
    return [`Delete exactly ${k} digits of ${n}. The other digits stay in order. What is the smallest number you can get?`, o.sort()[0]]
  }],

  // Sorting
  ['neighbor-swaps-only', 'Neighbor swaps only', 'Sorting', 1, (r) => {
    const a = until(() => some(r, 6, 1, 20), (x) => x.join() !== up(x).join())
    let k = 0
    for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) if (a[j] > a[i]) k++
    return [`One move swaps two cards that are next to each other. What is the smallest number of moves that sorts these cards from small to large?\n${say(a)}`, k]
  }],
  ['swap-any-two', 'Swap any two', 'Sorting', 2, (r) => {
    const a = until(() => mix(r, span(1, 7)), (x) => x.filter((y, i) => y === i + 1).length < 3)
    const s = new Set()
    let k = 7
    for (let i = 1; i <= 7; i++)
      if (!s.has(i)) {
        k--
        for (let x = i; !s.has(x); x = a[x - 1]) s.add(x)
      }
    return [`One move swaps any two cards. They do not have to be next to each other. What is the smallest number of moves that sorts these cards from small to large?\n${say(a)}`, k]
  }],
  ['podium', 'The podium', 'Sorting', 1, (r) => {
    const p = few(r, people, 5)
    const v = until(() => list(r, 5, 5, 9).map((x) => x * 10), (x) => new Set(x).size === 3)
    const t = some(r, 5, 11, 40)
    const s = span(0, 4).sort((a, b) => v[b] - v[a] || t[a] - t[b])
    return [`More points is better. If the points are equal, less time is better. Who is third?\n${p.map((x, i) => `${x}: ${v[i]} points, ${t[i]} min`).join('\n')}`, p[s[2]]]
  }],

  // Greedy
  ['third-potion-free', 'Third potion free', 'Greedy', 1, (r) => {
    const a = list(r, 6, 3, 15)
    const s = down(a)
    return [`You buy all 6 potions in two groups of three. In each group the cheapest one is free. You choose the groups. What is the smallest total you can pay? Prices: ${say(a)}`, sum(a) - s[2] - s[5]]
  }],
  ['take-the-last-stick', 'Take the last stick', 'Greedy', 2, (r) => {
    const [k, n] = until(() => [r(2, 5), r(9, 40)], ([x, y]) => y % (x + 1))
    return [`There are ${n} sticks. You and a robot take turns, you go first. A turn takes 1 to ${k} sticks. Whoever takes the last stick wins. The robot plays perfectly. How many sticks must you take first to be able to win?`, n % (k + 1)]
  }],
  ['one-small-boat', 'One small boat', 'Greedy', 2, (r) => {
    const n = r(4, 30)
    return [`${n} people must cross a river. The only boat holds 1 or 2 people, and it needs someone in it to move. Crossing in either direction is one trip. What is the smallest number of trips?`, 2 * n - 3]
  }],
  ['double-or-plus-one', 'Double or plus one', 'Greedy', 2, (r) => {
    const a = r(1, 4)
    const b = r(15, 60)
    const d = { [a]: 0 }
    const q = [a]
    for (const x of q) for (const y of [x + 1, x * 2]) if (y <= b && d[y] === undefined) {
      d[y] = d[x] + 1
      q.push(y)
    }
    return [`The screen shows ${a}. One button adds 1, the other button doubles the number. What is the smallest number of presses to get exactly ${b}?`, d[b]]
  }],
  ['robot-snack-time', 'Robot snack time', 'Greedy', 1, (r) => {
    const [a, b] = [list(r, 5, 2, 12), list(r, 5, 2, 12)]
    const [x, y] = [up(a), up(b)]
    let i = 0
    for (const z of y) if (z >= x[i]) i++
    return [`Each robot eats at most one battery, and the battery must be at least as big as the robot's hunger. What is the most robots you can feed?\nHunger: ${say(a)}\nBatteries: ${say(b)}`, i]
  }],

  // Binary search
  ['guess-my-number', 'Guess my number', 'Binary search', 1, (r) => {
    const n = r(9, 1000)
    return [`I think of a whole number from 1 to ${n}. After each guess I say "higher", "lower" or "yes". With the best plan, how many guesses do you need in the worst case? The guess that gets "yes" counts too.`, Math.floor(Math.log2(n)) + 1]
  }],
  ['heavy-coin', 'The heavy coin', 'Binary search', 2, (r) => {
    const n = r(4, 40)
    let [k, x] = [0, 1]
    while (x < n) [k, x] = [k + 1, x * 3]
    return [`One of ${n} coins is heavier, the others weigh the same. A balance tells you which side is heavier, or that both sides are equal. With the best plan, how many weighings do you need in the worst case?`, k]
  }],

  // Time complexity
  ['wait-for-it', 'Wait for it', 'Time complexity', 1, (r) => {
    const [t, k] = [r(2, 9), r(3, 10)]
    const [name, f] = one(r, [['n', (x) => x], ['n * n', (x) => x * x], ['n * n * n', (x) => x ** 3]])
    return [`The number of steps in a program is exactly ${name}. With n = 1000 it takes ${t} seconds. Every step takes the same time. How many seconds does it take with n = ${k * 1000}?`, t * f(k)]
  }],
  ['one-second-limit', 'One second limit', 'Time complexity', 1, (r) => {
    const [a, b] = [r(2, 9), r(2, 9)]
    return [`A computer does 100000000 steps per second. Two loops run one inside the other. The outer loop runs ${a * 10000} times, and each time the inner loop does ${b * 10000} steps. How many seconds does it take?`, a * b]
  }],
  ['double-trouble', 'Double trouble', 'Time complexity', 1, (r) => {
    const [n, k] = [r(12, 25), r(2, 6)]
    return [`A program tries every subset of n items. With n = ${n} it runs for ${k} seconds. The time doubles for each extra item. How many seconds does it take with n = ${n + 5}?`, k * 32]
  }],

  // Intervals
  ['parking-lot-peak', 'Parking lot peak', 'Intervals', 1, (r) => {
    const s = list(r, 5, 1, 14).map((l) => [l, l + r(2, 8)])
    const n = span(1, 22).map((t) => s.filter(([a, b]) => a <= t && t < b).length)
    return [`Each car comes at the first hour and leaves at the second. A car that leaves at an hour frees its spot for a car that comes at that same hour. How many spots are needed?\n${s.map(([a, b]) => `${a} to ${b}`).join(', ')}`, Math.max(...n)]
  }],
  ['two-posters', 'Two posters', 'Intervals', 2, (r) => {
    const f = () => { const [x, y] = [r(0, 5), r(0, 5)]; return [x, y, x + r(3, 6), y + r(3, 6)] }
    const [a, b] = [f(), f()]
    const n = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))
    const area = (z) => (z[2] - z[0]) * (z[3] - z[1])
    const t = (z) => `from corner (${z[0]}, ${z[1]}) to corner (${z[2]}, ${z[3]})`
    return [`Two posters hang on a wall. Their edges are straight up and down or left and right. How many square units of wall are covered? Count the shared part once.\nPoster A goes ${t(a)}.\nPoster B goes ${t(b)}.`, area(a) + area(b) - n]
  }],

  // Grids
  ['right-and-down', 'Right and down', 'Grids', 1, (r) => {
    const [n, m] = [r(2, 4), r(3, 6)]
    const x = [r(0, n - 1), r(1, m - 2)]
    const d = span(0, n - 1).map(() => [])
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) d[i][j] = i === x[0] && j === x[1] ? 0 : i + j ? (d[i - 1]?.[j] ?? 0) + (d[i][j - 1] ?? 0) : 1
    return [`A robot goes from the top left cell to the bottom right cell of this map. It only moves right or down, and it cannot enter #. How many different paths are there?`, d[n - 1][m - 1], span(0, n - 1).map((i) => span(0, m - 1).map((j) => (i === x[0] && j === x[1] ? '#' : '.')).join('')).join('\n')]
  }],
  ['royal-walk', 'Royal walk', 'Grids', 1, (r) => {
    const a = [r(1, 8), r(1, 8)]
    const [b, d] = until(() => [[r(1, 8), r(1, 8)], [r(1, 8), r(1, 8)]], ([x, y]) => x.join() !== a.join() && y.join() !== x.join())
    const f = (x, y) => Math.max(Math.abs(x[0] - y[0]), Math.abs(x[1] - y[1]))
    return [`A king moves one cell per step in any of the 8 directions. The board is 8 by 8. It starts at row ${a[0]}, column ${a[1]}, visits row ${b[0]}, column ${b[1]}, and ends at row ${d[0]}, column ${d[1]}. What is the smallest number of steps?`, f(a, b) + f(b, d)]
  }],
  ['squares-in-squares', 'Squares in squares', 'Grids', 1, (r) => {
    const [a, b] = [r(2, 6), r(3, 9)]
    return [`A grid has ${a} rows and ${b} columns of small cells. How many squares of any size can you find in it? Count only squares that follow the grid lines.`, sum(span(1, Math.min(a, b)).map((k) => (a - k + 1) * (b - k + 1)))]
  }],
  ['rain-on-blocks', 'Rain on blocks', 'Grids', 2, (r) => {
    const a = until(() => list(r, 7, 0, 5), (x) => x.some((y, i) => i > 0 && i < 6 && Math.min(Math.max(...x.slice(0, i)), Math.max(...x.slice(i + 1))) > y + 1))
    return [`Towers of blocks stand side by side, each 1 wide. Rain fills every empty spot that has a block somewhere to its left and somewhere to its right at the same height. How many units of water stay?\nHeights: ${say(a)}`, sum(a.map((x, i) => Math.max(0, Math.min(Math.max(...a.slice(0, i + 1)), Math.max(...a.slice(i))) - x)))]
  }],

  // Simulation
  ['elevator-shift', 'Elevator shift', 'Simulation', 0, (r) => {
    const a = until(() => list(r, 6, 1, 12), (x) => x.every((y, i) => !i || y !== x[i - 1]))
    return [`An elevator starts on floor ${a[0]}. It stops on floors ${say(a.slice(1))} in this order. How many floors does it travel in total?`, sum(a.slice(1).map((x, i) => Math.abs(x - a[i])))]
  }],
  ['one-slow-baker', 'One slow baker', 'Simulation', 1, (r) => {
    const [a, k] = [up(some(r, 5, 0, 22)), r(3, 6)]
    let t = 0
    for (const x of a) t = Math.max(t, x) + k
    return [`A baker serves one customer at a time, in order of arrival. Each customer takes ${k} minutes. Customers arrive at minutes ${say(a)}. At which minute is the last one done?`, t]
  }],
  ['knockout-cup', 'Knockout cup', 'Simulation', 1, (r) => {
    const n = r(9, 100)
    let [x, k] = [n, 0]
    while (x > 1) [x, k] = [Math.ceil(x / 2), k + 1]
    return [`${n} players enter a cup. In each round the players pair up and the losers go home. If the number is odd, one player rests and stays in. How many matches are played, and how many rounds? Type two numbers.`, n - 1 + ' ' + k]
  }],
  ['token-machine', 'Token machine', 'Simulation', 2, (r) => {
    const [n, k] = [r(10, 40), r(3, 5)]
    let [t, e] = [n, n]
    while (e >= k) {
      t += div(e, k)
      e = div(e, k) + (e % k)
    }
    return [`You have ${n} full bottles. ${k} empty bottles can be traded for 1 full bottle. You drink and trade as long as you can. How many bottles do you drink in total?`, t]
  }],
  ['robot-mail', 'Robot mail', 'Simulation', 1, (r) => {
    const [a, b, k] = [r(20, 40), r(3, 7), r(4, 9)]
    let [x, y] = [a, 0]
    for (let i = 1; i <= k; i++) {
      x -= Math.min(x, b)
      if (i % 2 === 0) x += 3
    }
    y = x
    return [`A box holds ${a} letters. Every minute a robot takes out ${b} letters, or all that are left if there are fewer. At the end of every second minute, 3 new letters are put in. How many letters are in the box after ${k} minutes?`, y]
  }],

  // Bits
  ['magic-weights', 'Magic weights', 'Bits', 0, (r) => {
    const n = until(() => r(9, 63), (x) => x & (x - 1))
    return [`You have one weight each of 1, 2, 4, 8, 16 and 32 grams. Which ones weigh exactly ${n} grams together? Type them from small to large.`, [1, 2, 4, 8, 16, 32].filter((x) => n & x).join(' ')]
  }],
  ['pick-a-team', 'Pick a team', 'Bits', 1, (r) => {
    const [n, k] = [r(4, 9), r(2, 6)]
    return [`You have ${n} robots and ${k} drones. A team needs at least one robot and exactly one drone. How many different teams can you make?`, (2 ** n - 1) * k]
  }],

  // Sets and maps
  ['smallest-missing', 'Smallest missing', 'Sets and maps', 0, (r) => {
    const k = r(3, 7)
    const a = mix(r, [...span(0, k - 1), ...list(r, 3, k + 1, k + 4), r(0, k - 1)])
    return [`What is the smallest whole number, 0 or bigger, that is not on any of these cards?\n${say(a)}`, k]
  }],
  ['sticker-trade', 'Sticker trade', 'Sets and maps', 1, (r) => {
    const f = (x, y) => new Set(x.filter((z, i) => x.indexOf(z) < i && !y.includes(z))).size
    const [a, b] = until(() => [list(r, 8, 1, 7), list(r, 5, 1, 7)], ([x, y]) => f(x, y))
    return [`You give a friend one sticker of each kind that you have at least twice and the friend does not have. How many stickers do you give?\nYou: ${say(a)}\nFriend: ${say(b)}`, f(a, b)]
  }],

  // Dynamic programming
  ['climbing-cards', 'Climbing cards', 'Dynamic programming', 2, (r) => {
    const a = some(r, 7, 1, 20)
    const d = []
    a.forEach((x, i) => (d[i] = 1 + Math.max(0, ...d.filter((_, j) => a[j] < x))))
    return [`Remove some cards so that the rest go up from left to right. You cannot move cards. What is the smallest number of cards to remove?\n${say(a)}`, 7 - Math.max(...d)]
  }],
  ['robot-coins', 'Robot coins', 'Dynamic programming', 2, (r) => {
    const [a, n] = [[1, ...up(some(r, 2, 4, 9))], r(12, 30)]
    const d = [0]
    for (let i = 1; i <= n; i++) d[i] = 1 + Math.min(...a.filter((x) => x <= i).map((x) => d[i - x]))
    return [`On Mars there are coins of ${a[0]}, ${a[1]} and ${a[2]}. You have as many of each as you want. What is the smallest number of coins that pays exactly ${n}?`, d[n]]
  }],
]
