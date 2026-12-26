import { mix } from './ask-help.js'
import { texts } from './ask-text.js'
import { more } from './ask-more.js'
import { words } from './ask-word.js'
import { picks } from './ask-pick.js'
import { orders } from './ask-order.js'
import { taps } from './ask-tap.js'
import { fills } from './ask-fill.js'
import { hacks } from './ask-hack.js'

const print = 'What does this print?'
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== ''))
const split = (t) => {
  const [goal, ...rows] = t.goal.split('\n')
  return rows.length ? { ...t, goal, code: rows.join('\n') } : t
}
const build = (rows, shape) => rows.map(([id, name, topic, tier, f]) => ({ id, name, topic, tier, make: (r) => clean(split(shape(typeof f === 'function' ? f(r) : f, r))) }))
const late = (r, a) => {
  for (;;) {
    const b = mix(r, a)
    if (b.some((x, i) => x !== a[i])) return b
  }
}

export const asks = [
  ...build([...texts, ...more], ([code, answer, goal = print]) => ({ kind: 'text', goal, code, answer: String(answer) })),
  ...build(words, ([goal, answer, code]) => ({ kind: 'text', goal, code, answer: String(answer) })),
  ...build(picks, ({ goal = print, code, answer, not, picks }, r) => ({ kind: 'pick', goal, code, picks: picks ?? mix(r, [answer, ...not].map(String)), answer: String(answer) })),
  ...build(orders, ({ goal, code, answer }, r) => ({ kind: 'order', goal, code, items: late(r, answer.map(String)), answer: answer.map(String) })),
  ...build(taps, (t) => ({ kind: 'tap', ...t })),
  ...build(fills, ({ goal, code, head, rows, hide }) => ({
    kind: 'fill',
    goal,
    code,
    head: head.map(String),
    rows: rows.map((row, y) => row.map((x, i) => (hide.some(([a, b]) => a === y && b === i) ? null : String(x)))),
    answer: rows.flatMap((row, y) => row.filter((_, i) => hide.some(([a, b]) => a === y && b === i)).map(String)),
  })),
  ...build(hacks, (t) => ({ kind: 'hack', ...t })),
]
