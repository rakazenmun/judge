const head = (code) => code.split('\n').findLast((x) => /^\w.*\) \{$/.test(x))
export function parts(code) {
  const [, ret, fn, list] = head(code).match(/^(.+?) (\w+)\((.*)\) \{$/)
  return { fn, ret, args: list.split(', ').map((x) => [x.slice(0, x.lastIndexOf(' ')), x.slice(x.lastIndexOf(' ') + 1)]) }
}
const base = (id, name, topic, tier, goal, limits, code, cases, solve) => ({
  id,
  name,
  topic,
  tier,
  goal,
  ...parts(code),
  limits: limits.map((x) => (Array.isArray(x) ? x[0] : x)),
  ok: (d) => limits.every((x) => !Array.isArray(x) || x[1](...d)),
  mend: (d) => limits.forEach((x) => Array.isArray(x) && x[2]?.(d)),
  cases: cases.map(([note, ...d]) => [note, d]),
  solve,
})
export const fix = (id, name, topic, tier, goal, limits, code, bad, good, cases, solve) => ({
  ...base(id, name, topic, tier, goal, limits, code, cases, solve),
  bug: code.replace('@', () => bad),
  line: code.replace('@', '// your line'),
  fix: good,
})
export const write = (id, name, topic, tier, goal, limits, code, cases, solve) => ({
  ...base(id, name, topic, tier, goal, limits, code, cases, solve),
  answer: code,
})
