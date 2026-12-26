import { asks } from './bank/ask.js'
import { frame } from './bank/frame.js'
import { fixes, writes } from './bank/write.js'
import { all as older, pick as old, quick } from './quick.js'
import { mix } from './tasks.js'
import { recall, store } from './ui.js'

const table = (rows) => Object.fromEntries(rows.map((x) => [x.id, x]))
const [ask, fix, write] = [table(asks), table(fixes), table(writes)]
const seed = (n) => {
  let s = (n * 7919 + 13) % 2147483647
  return (a, b) => a + Math.floor(((s = (s * 16807) % 2147483647) / 2147483647) * (b - a + 1))
}
const sort = Object.fromEntries(asks.map((x) => [x.id, x.make(seed(1)).kind]))
const rated = [500, 800, 1100]
const kinds = { text: 4, pick: 2, order: 3, tap: 3, fill: 2, hack: 2, old: 1 }
const chance = (n) => Math.random() * n

export function get(id) {
  const [kind, name, n] = id.split('_')
  if (kind === 'ask' && ask[name]) return { ...ask[name].make(seed(+n)), id, name: ask[name].name, topic: ask[name].topic, rating: rated[ask[name].tier], small: true }
  const x = kind === 'new' ? write[name] : (kind === 'bug' || kind === 'line') && fix[name]
  if (!x) return quick(id) && { ...quick(id), small: true }
  const more = { bug: ' One thing in this code is wrong. Fix it.', line: ' One line is missing. Write it.', new: '' }[kind]
  const { topic, tier, limits } = x
  return { ...frame(x, kind === 'new' ? undefined : x[kind]), id, topic, limits, name: x.name, goal: x.goal + more, rating: rated[tier] + 200 }
}

// Seen
const key = (id) => id.replace(/^(bug|line)_/, 'fix_').replace(/^((?:ask|out|planks|pillars|pumps)[_-][^_]+?)[_-]\d+$/, '$1')
const seen = () => recall('met', [])
export function saw(ids) {
  const now = [...new Set(ids.map(key))]
  store('met', [...seen().filter((x) => !now.includes(x)), ...now].slice(-3000))
}
export function fresh(ids, not) {
  const past = new Map(seen().map((x, i) => [x, i]))
  const used = new Set(not.map(key))
  const left = ids.filter((id) => !used.has(key(id)))
  const free = left.filter((id) => !past.has(key(id)))
  if (free.length) return mix(free)[0]
  return mix(left.sort((a, b) => past.get(key(a)) - past.get(key(b))).slice(0, Math.ceil(left.length / 3)))[0]
}

// Pick
const steps = { easy: [[0], [0, 1], [0, 1]], medium: [[0, 1], [1], [1, 2]], hard: [[1], [1, 2], [2]], mixed: [[0], [1], [2]] }
const at = (rows, level, tier) => rows.filter((x) => steps[level][tier % 3].includes(x.tier))
const weigh = (all) => {
  let n = chance(Object.values(all).reduce((a, b) => a + b, 0))
  return Object.keys(all).find((k) => (n -= all[k]) < 0)
}
export function small(level, tier, not) {
  const had = not.filter((id) => id.startsWith('ask_')).slice(-3).map((id) => get(id).kind)
  const kind = weigh(Object.fromEntries(Object.entries(kinds).filter(([k]) => !had.includes(k))))
  if (kind === 'old') return old(not)
  const id = fresh(at(asks, level, tier).filter((x) => sort[x.id] === kind).map((x) => 'ask_' + x.id), not)
  return id ? `${id}_${Math.floor(chance(99999))}` : old(not)
}
export function code(level, tier, not) {
  if (chance(5) < 3) return fresh(at(writes, level, tier).map((x) => 'new_' + x.id), not)
  return fresh(at(fixes, level, tier).map((x) => (chance(2) < 1 ? 'bug_' : 'line_') + x.id), not)
}
export const all = () => [...asks.map((x) => `ask_${x.id}_7`), ...writes.map((x) => 'new_' + x.id), ...fixes.flatMap((x) => ['bug_' + x.id, 'line_' + x.id]), ...older()]
