import { randomBytes } from 'node:crypto'

export function answer(id, s) {
  if (id === '002') {
    let t = 0,
      l = 0
    for (let i = s.length - 1; i >= 0; i--)
      if (s[i] === 'L') l++
      else if (l) t = Math.max(t + 1, l)
    return t
  }
  let h = 0,
    best = 0
  const edges = new Set()
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1],
      b = s[i],
      old = +(a !== b)
    h += old
    best = Math.max(best, +(s[0] !== b) - old, +(a !== s.at(-1)) - old)
    for (const [c, d] of edges) best = Math.max(best, +(c !== a) + +(d !== b) - old - +(c !== d))
    edges.add(a + b)
  }
  return h + best
}

export function cases() {
  const random = (n) => Array.from(randomBytes(n), (x) => (x % 2 ? 'L' : 'R')).join('')
  return [
    'L',
    'RR',
    'LR',
    'RRL',
    'RLLLR',
    'LRRLLRL',
    'RLRLRLL',
    'LLLRRLLRRR',
    'RRRRLLLLR',
    'LRRRRLLLRLL',
    random(63),
    random(807),
    'R'.repeat(50000) + 'L'.repeat(50000),
    'LR'.repeat(500000),
    random(999983),
    'L'.repeat(999998) + 'RL',
  ]
}
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
export function runner(env) {
  const {
    JUDGE0_URL: base,
    JUDGE0_LANGUAGE_ID: id,
    JUDGE0_TOKEN: token,
    JUDGE0_RAPID_KEY: key,
  } = env
  if (!base || !id) return null
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['X-Auth-Token'] = token
  if (key) {
    headers['X-RapidAPI-Key'] = key
    headers['X-RapidAPI-Host'] = new URL(base).hostname
  }
  async function request(path, body) {
    const res = await fetch(base.replace(/\/$/, '') + path, {
      method: body ? 'POST' : 'GET',
      headers,
      body: body && JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    })
    if (!res.ok) throw Error('Runner HTTP ' + res.status)
    return res.json()
  }
  return async (source, input) => {
    const { token } = await request('/submissions?base64_encoded=true&wait=false', {
      language_id: Number(id),
      compiler_options: '-std=gnu++23 -O2',
      source_code: Buffer.from(source).toString('base64'),
      stdin: Buffer.from(input + '\n').toString('base64'),
      cpu_time_limit: 2,
      wall_time_limit: 5,
      memory_limit: 262144,
      max_file_size: 1024,
      enable_network: false,
    })
    if (!token) throw Error('Missing submission token')
    for (let attempt = 0; attempt < 40; attempt++) {
      await sleep(attempt < 3 ? 500 : 1500)
      const r = await request(
        '/submissions/' +
          encodeURIComponent(token) +
          '?base64_encoded=true&fields=status,stdout,time,memory',
      )
      if (r.status.id < 3) continue
      if (r.status.id === 13) throw Error('Runner internal error')
      return {
        status: r.status.id,
        output: Buffer.from(r.stdout || '', 'base64')
          .toString()
          .trim(),
      }
    }
    throw Error('Runner unavailable')
  }
}
export async function judge(id, source, run, progress, inputs = cases()) {
  let passed = 0,
    first = null,
    verdict = 'AC'
  for (let i = 0; i < inputs.length; i++) {
    const s = inputs[i],
      r = await run(source, s)
    const result =
      r.status === 3
        ? r.output === String(answer(id, s))
          ? 'AC'
          : 'WA'
        : { 4: 'WA', 5: 'TLE', 6: 'CE' }[r.status] || 'RTE'
    if (result === 'AC') passed++
    else if (!first) {
      first = i + 1
      verdict = result
    }
    if (result === 'CE') return { verdict: 'CE', passed: 0, total: inputs.length, first: null }
    await progress({ passed, first, total: inputs.length, done: i + 1 })
  }
  return { passed, first, total: inputs.length, verdict }
}
