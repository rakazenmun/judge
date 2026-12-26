import { state } from './data.js'
import { recall, store } from './ui.js'

// Ranks
const ranks = ['Intern', 'Assistant', 'Engineer', 'Hacker', 'Scientist', 'Professor', 'Director', 'Mastermind', 'Legend']
export const life = () => ({ xp: 0, wallet: 0, ...recall('life', {}) })
export function rank(xp = life().xp) {
  const at = Math.floor(Math.sqrt(xp / 60)) + 1
  const [from, to] = [60 * (at - 1) ** 2, 60 * at ** 2]
  return { at, name: ranks[Math.min(ranks.length - 1, Math.floor((at - 1) / 4))], part: (xp - from) / (to - from), left: Math.ceil(to - xp) }
}

// Goals
export const goals = [
  ['solve1', 'Hello world', 'Solve a terminal', 'solves', 1],
  ['solve50', 'Warmed up', 'Solve 50 terminals', 'solves', 50],
  ['solve250', 'Machine', 'Solve 250 terminals', 'solves', 250],
  ['first10', 'No misses', 'Solve 10 on the first try', 'first', 10],
  ['first100', 'Clean code', 'Solve 100 on the first try', 'first', 100],
  ['run1', 'Way out', 'Finish a run', 'runs', 1],
  ['run25', 'Regular', 'Finish 25 runs', 'runs', 25],
  ['gem100', 'Shiny', 'Collect 100 gems', 'gems', 100],
  ['gem1000', 'Dragon', 'Collect 1000 gems', 'gems', 1000],
  ['fall50', 'Ouch', 'Fall 50 times', 'falls', 50],
  ['clean5', 'Cat feet', 'Clear 5 rooms without falling', 'clean', 5],
  ['secret5', 'Nosy', 'Open 5 secret rooms', 'secrets', 5],
  ['hack10', 'Red team', 'Break 10 wrong solutions', 'hacks', 10],
  ['short10', 'Golfer', 'Beat 10 model solutions on length', 'short', 10],
  ['dash200', 'Zoom', 'Dash 200 times', 'dashes', 200],
  ['throw25', 'Catch!', 'Throw 25 crates or friends', 'throws', 25],
  ['win1', 'First place', 'Win a race', 'wins', 1],
  ['win10', 'Unbeaten', 'Win 10 races', 'wins', 10],
  ['egg3', 'Egg hunter', 'Find 3 easter eggs', 'eggs', 3],
  ['egg6', 'Every last one', 'Find all 6 easter eggs', 'eggs', 6],
  ['konami', 'Old school', 'Enter the old code', 'konami', 1],
]
const pool = [
  ['Solve 5 terminals', 'solves', 5, 8],
  ['Solve 3 on the first try', 'first', 3, 8],
  ['Finish a run', 'runs', 1, 10],
  ['Collect 25 gems', 'gems', 25, 6],
  ['Clear a room without falling', 'clean', 1, 6],
  ['Open a secret room', 'secrets', 1, 12],
  ['Break a wrong solution', 'hacks', 1, 8],
  ['Dash 30 times', 'dashes', 30, 4],
  ['Throw 5 crates or friends', 'throws', 5, 5],
  ['Win a race', 'wins', 1, 12],
]
export function quests() {
  const day = new Date().toLocaleDateString('en-CA')
  let now = recall('quests', {})
  if (now.day !== day) {
    let seed = [...day].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 99991, 7)
    const left = [...pool.keys()]
    const picks = [0, 1, 2].map(() => {
      seed = (seed * 16807 + 11) % 2147483647
      return left.splice(seed % left.length, 1)[0]
    })
    now = { day, picks, had: picks.map(() => 0) }
    store('quests', now)
  }
  return now.picks.map((i, n) => {
    const [name, key, need, pay] = pool[i]
    return { name, key, need, pay, had: Math.min(need, now.had[n]), done: now.had[n] >= need }
  })
}

// Count
export function bump(key, n = 1) {
  const all = life()
  const news = []
  const old = all[key] || 0
  all[key] = old + n
  for (const [id, name, , k, need] of goals)
    if (k === key && old < need && old + n >= need) {
      news.push({ id, title: 'Achievement', name })
      all.wallet += 5
    }
  const list = quests()
  const now = recall('quests', {})
  list.forEach((q, i) => {
    if (q.key !== key || q.done) return
    now.had[i] += n
    if (now.had[i] < q.need) return
    news.push({ title: 'Quest done', name: `${q.name}, +${q.pay} gems` })
    all.wallet += q.pay
  })
  store('quests', now)
  if (key === 'gems') all.wallet += n
  if (key === 'xp' && rank(old).at < rank(old + n).at) news.push({ title: 'Level up', name: `Level ${rank(old + n).at}, ${rank(old + n).name}` })
  store('life', all)
  return news
}
export function pay(n) {
  const all = life()
  if (n > 0 && all.wallet < n) return false
  store('life', { ...all, wallet: all.wallet - n })
  return true
}

// Topics
const words = [
  ['Prefix sums', /prefix sum/i],
  ['Binary search', /binary search|lower_bound/i],
  ['Dynamic programming', /\bdp\b|dynamic/i],
  ['Graphs', /\bbfs\b|\bdfs\b|graph|flood/i],
  ['Two pointers', /two pointers|sliding/i],
  ['Sets and maps', /\bmap<|\bset<|unordered_/i],
  ['Sorting', /\bsort\(/i],
  ['Strings', /\bstring\b/i],
  ['Math', /gcd|divis|modulo| % /i],
]
export function topic(task) {
  if (task.topic) return task.topic
  if (task.kind) return { out: 'Reading code', big: 'Time complexity', hack: 'Edge cases' }[task.kind]
  if (/^(bug|line)-/.test(task.id)) return 'Debugging'
  if (!task.p) return 'Functions'
  return state.guide?.find((g) => g.code === task.id)?.modules[0] || words.find((w) => w[1].test(task.p.editorial || ''))?.[0] || 'Implementation'
}
export function study(task, ms, missed) {
  const all = recall('study', {})
  const row = (all[topic(task)] ||= { n: 0, miss: 0, ms: 0 })
  row.n++
  row.ms += ms
  if (missed) row.miss++
  store('study', all)
}
export const studied = () =>
  Object.entries(recall('study', {}))
    .map(([name, x]) => ({ name, n: x.n, ms: x.ms / x.n, clean: 1 - x.miss / x.n }))
    .sort((a, b) => a.clean - b.clean || b.ms - a.ms)
