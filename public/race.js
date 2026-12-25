const hour = 3600000
const at = (time) => new Date(time).getTime()
export const limit = (c) => c.start + c.hours * hour
export const ends = (c) => c.end || limit(c)
export function clock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000))
  const two = (x) => String(x % 60).padStart(2, '0')
  return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60))}:${two(s)}`
}

// Problems
export function draw(rows, count, k) {
  const band = rows
    .toSorted((a, b) => a.rating - b.rating)
    .slice(Math.floor((k * rows.length) / count), Math.floor(((k + 1) * rows.length) / count))
  return band[Math.floor(Math.random() * band.length)].code
}
export const pick = (rows, count) => Array.from({ length: count }, (_, k) => draw(rows, count, k))

// Points
const worth = (r) => (r.verdict === 'AC' ? 100 : r.score || 0)
export const inside = (c, r) =>
  c.codes.includes(r.problem) && at(r.created) >= c.start && at(r.created) <= ends(c)
export function tally(c, rows) {
  const done = {}
  for (const code of c.codes) {
    const mine = rows.filter((r) => r.problem === code && inside(c, r))
    const best = Math.max(0, ...mine.map(worth))
    const times = mine.filter((r) => worth(r) === best).map((r) => at(r.created) - c.start)
    done[code] = { tries: mine.length, best, ...(best && { time: Math.min(...times) }) }
  }
  return done
}
export const share = (c, code) => ((c.done?.[code]?.best || 0) * 10) / c.codes.length
export const total = (c) => Math.round(c.codes.reduce((n, code) => n + share(c, code), 0))
