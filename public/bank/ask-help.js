export const c = (s, ...v) =>
  String.raw(s, ...v.map((x) => (Array.isArray(x) ? x.join(', ') : x)))
    .trim()
    .replace(/^(  )+/gm, (x) => '\t'.repeat(x.length / 2))
export const list = (r, n, a, b) => Array.from({ length: n }, () => r(a, b))
export const mix = (r, a) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = r(0, i)
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
export const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
export const some = (r, n, a, b) => mix(r, span(a, b)).slice(0, n)
export const one = (r, a) => a[r(0, a.length - 1)]
export const few = (r, a, n) => mix(r, a).slice(0, n)
export const sum = (a) => a.reduce((x, y) => x + y, 0)
export const up = (a) => [...a].sort((x, y) => x - y)
export const down = (a) => [...a].sort((x, y) => y - x)
export const div = (a, b) => Math.trunc(a / b)
export const gcd = (a, b) => (b ? gcd(b, a % b) : a)
export const bits = (x) => x.toString(2).replaceAll('0', '').length
export const quote = (a) => a.map((x) => `"${x}"`)
export const chars = (r, n, s) => Array.from({ length: n }, () => one(r, s)).join('')
export const until = (f, ok) => {
  for (;;) {
    const x = f()
    if (ok(x)) return x
  }
}
export const animals = ['cat', 'dog', 'owl', 'fox', 'bear', 'wolf', 'lion', 'frog', 'crab', 'deer', 'tiger', 'zebra', 'horse', 'mouse', 'snake', 'whale', 'koala', 'panda', 'shark', 'eagle', 'rabbit', 'monkey', 'turtle', 'parrot', 'lizard', 'donkey', 'dolphin', 'penguin', 'octopus', 'giraffe']
export const people = ['Ana', 'Bo', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus', 'Hal', 'Ivy', 'Jo', 'Kim', 'Leo', 'Mia', 'Ned', 'Ola', 'Pia', 'Quin', 'Ray', 'Sue', 'Tom']
export const net = (r, n, more) => {
  const g = span(1, n).map(() => new Set())
  const join = (a, b) => g[a].add(b) && g[b].add(a)
  for (let i = 1; i < n; i++) join(i, r(Math.max(0, i - 3), i - 1))
  for (let i = 0; i < more; i++) join(...some(r, 2, 0, n - 1))
  const s = mix(r, span(0, n - 1))
  const h = Array(n)
  g.forEach((x, i) => (h[s[i]] = up([...x].map((y) => s[y]))))
  return h
}
export const letter = (i) => 'ABCDEFGH'[i]
export const plant = (r, n) => {
  const t = { 1: 1 }
  while (Object.keys(t).length < n) {
    const x = one(r, Object.keys(t).map(Number))
    const y = 2 * x + r(0, 1)
    if (y < 16) t[y] = 1
  }
  const ids = mix(r, [...'ABCDEFGHI'].slice(0, n))
  Object.keys(t).forEach((x, i) => (t[x] = ids[i]))
  return t
}
