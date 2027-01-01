import { db } from './store.js'

const kept = 'wnbase-offline-1'
const shell = [
  '/',
  '/app.js','/hub.js',
  '/aura.js',
  '/bronze.js',
  '/bronze-list.js',
  '/bronze.css',
  '/blocks.js',
  '/code.js',
  '/compiler.js',
  '/contest.js',
  '/data.js',
  '/form.js',
  '/friends.js',
  '/game.js',
  '/loot.js',
  '/maker.js',
  '/mark.svg',
  '/offline.js',
  '/pages.js',
  '/polygon.js',
  '/profile.js',
  '/race.js',
  '/rating.json',
  '/run.js',
  '/store.js',
  '/style.css',
  '/tasks.js',
  '/team.js',
  '/scene.js',
  '/editor.js',
  '/level.js',
  '/progress.js',
  '/home.js',
  '/quick.js',
  '/bank.js',
  '/bank/ask-fill.js',
  '/bank/ask-hack.js',
  '/bank/ask-help.js',
  '/bank/ask-line.js',
  '/bank/ask-more.js',
  '/bank/ask-order.js',
  '/bank/ask-pick.js',
  '/bank/ask-tap.js',
  '/bank/ask-text.js',
  '/bank/ask-word.js',
  '/bank/ask.js',
  '/bank/frame.js',
  '/bank/move.js',
  '/bank/write-fix1.js',
  '/bank/write-fix2.js',
  '/bank/write-fix3.js',
  '/bank/write-fix4.js',
  '/bank/write-kit.js',
  '/bank/write-make1.js',
  '/bank/write-make2.js',
  '/bank/write-make3.js',
  '/bank/write.js',
  '/puzzle.js',
  '/powers.js',
  '/template.js',
  '/sections.js',
  '/sound.js',
  '/world.js',
  '/text.js',
  '/ui.js',
]
const tools = [
  '/katex/katex.mjs',
  '/katex/katex.min.css',
  '/monaco/editor.js',
  '/monaco/editor.css',
  '/monaco/worker.js',
  '/testlib.h',
  '/clang/bundle.js',
  '/clang/llvm-resources.tar',
  '/clang/llvm.core.wasm',
  '/clang/llvm.core2.wasm',
  '/clang/llvm.core3.wasm',
  '/clang/llvm.core4.wasm',
]
const weight = 105100000

export const on = () => localStorage.getItem('wn.offline') === '1'

// Setup
async function grab(path, options) {
  const res = await fetch(path, options)
  if (!res.ok) throw Error('Could not download ' + path)
  return res
}

export async function pull(p) {
  if ((await db('tests', 'get', p.code))?.v === p.v) return
  const pack = await (await grab('/api/tests/' + p.code)).json()
  await db('tests', 'put', pack, p.code)
}

export async function prepare(say = () => {}) {
  await navigator.serviceWorker.register('/sw.js')
  const box = await caches.open(kept)
  const css = await (await grab('/katex/katex.min.css')).text()
  const fonts = [...new Set(css.match(/fonts\/[\w-]+\.woff2/g))].map((f) => '/katex/' + f)
  let got = 0
  for (const path of [...tools, ...fonts]) {
    if (await box.match(path)) continue
    const res = await grab(path)
    const count = new TransformStream({
      transform(part, out) {
        got += part.length
        say('Downloading the C++ compiler', got / weight)
        out.enqueue(part)
      },
    })
    const type = res.headers.get('Content-Type')
    await box.put(
      path,
      new Response(res.body.pipeThrough(count), { headers: { 'Content-Type': type } }),
    )
  }
  const fresh = await Promise.all(shell.map((path) => grab(path, { cache: 'no-cache' })))
  await Promise.all(shell.map((path, i) => box.put(path, fresh[i])))

  const list = await (await grab('/api/problems', { cache: 'no-cache' })).json()
  list.problems = list.problems.filter((p) => !p.held)
  let done = 0
  for (const p of list.problems) {
    say('Saving problems', done++ / list.problems.length)
    await pull(p)
  }
  await db('kept', 'put', list, 'list')
  say('Getting bits/stdc++.h ready')
  await warm()
  for (const key of await caches.keys()) if (key !== kept) await caches.delete(key)
}

export async function turn(yes) {
  const box = await caches.open(kept)
  if (yes) {
    await box.put('/on', new Response('1'))
    localStorage.setItem('wn.offline', '1')
  } else {
    await box.delete('/on')
    localStorage.removeItem('wn.offline')
  }
}
export const saved = async () => (await caches.has(kept)) && !!(await db('kept', 'get', 'list'))
export const list = () => db('kept', 'get', 'list')
export const warm = (strict) => ask('warm', { strict })
export const build = (source) => ask('compile', { source, memory: 64, strict: true })
export const check = (source) => ask('check', { source })
export const play = (module, input) => exec({ module, input }, 500)

// Workers
let builder,
  runner,
  count = 0
const waiting = new Map()
function ask(op, data = {}) {
  if (!builder) {
    builder = new Worker('/compiler.js', { type: 'module' })
    builder.onmessage = ({ data }) => {
      const [done, fail] = waiting.get(data.id)
      waiting.delete(data.id)
      data.error ? fail(Error(data.error)) : done(data.value)
    }
    builder.onerror = (e) => {
      for (const [, fail] of waiting.values()) fail(Error(e.message || 'The compiler did not load.'))
      waiting.clear()
      builder = null
    }
  }
  return new Promise((done, fail) => {
    waiting.set(++count, [done, fail])
    builder.postMessage({ id: count, op, ...data })
  })
}
// A stress test and a pending offline submission can share the worker.
let running=Promise.resolve()
function exec(job,ms){
  const result=running.then(()=>execute(job,ms))
  running=result.catch(()=>{})
  return result
}
function execute(job, ms) {
  runner ??= new Worker('/run.js', { type: 'module' })
  return new Promise((done) => {
    const late = setTimeout(() => {
      runner.terminate()
      runner = null
      done({ late: true, ms, kb: 0, out: '', err: '' })
    }, ms + 1000)
    runner.onmessage = ({ data }) => {
      clearTimeout(late)
      done(data)
    }
    runner.postMessage(job)
  })
}

// Checkers
const clip = (s, n = 500) => (s.length > n ? s.slice(0, n) + '...' : s)
const split = (s) => (s.trim() ? s.trim().split(/\s+/) : [])
const number = (s) => (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s) ? Number(s) : null)
export function compare(kind, out, answer) {
  let got, want
  const word = kind === 'lines' ? 'line' : 'token'
  if (kind === 'lines')
    [got, want] = [out, answer].map((s) =>
      s
        .trimEnd()
        .split('\n')
        .map((x) => x.trimEnd()),
    )
  else [got, want] = [out, answer].map(split)
  if (kind === 'nocase') [got, want] = [got, want].map((x) => x.map((s) => s.toLowerCase()))
  for (let i = 0; i < Math.min(got.length, want.length); i++) {
    if (got[i] === want[i]) continue
    if (kind === 'float') {
      const x = number(got[i]),
        y = number(want[i])
      if (x !== null && y !== null && Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(y))) continue
    }
    return [false, `${word} ${i + 1}: expected ${clip(want[i], 60)}, found ${clip(got[i], 60)}`]
  }
  if (got.length !== want.length)
    return [false, `expected ${want.length} ${word}s, found ${got.length}`]
  return [true, '']
}
const checkers = new Map()
async function checker(p) {
  if (p.checker.kind !== 'custom') return (test, out) => compare(p.checker.kind, out, test.answer)
  if (!checkers.has(p.v)) {
    const { wasm, log } = await ask('compile', { source: p.checker.source, memory: 512 })
    if (!wasm) throw Error('The checker does not compile here.\n' + log)
    checkers.set(p.v, await WebAssembly.compile(wasm))
  }
  const module = checkers.get(p.v)
  return async (test, out) => {
    const files = { input: test.input, output: out, answer: test.answer }
    const args = ['check', '/input', '/output', '/answer']
    const r = await exec({ module, args, files }, 20000)
    if (r.late || r.trap || r.code > 2) throw Error('The checker failed. ' + (r.err || r.trap || ''))
    return [r.code === 0, clip(r.err.trim(), 300)]
  }
}

// Judge
function verdict(r, p) {
  const limit = p.time * 2
  if (r.late || r.ms > limit) return ['TLE', '']
  if (r.kb > (p.memory + 64) * 1024 || /bad_alloc/.test(r.err)) return ['MLE', '']
  if (r.trap === 'depth')
    return ['RTE', 'The recursion is too deep for a browser. Submit online to check this one.']
  if (r.trap === 'output') return ['RTE', 'Output limit exceeded']
  if (r.trap) return ['RTE', r.trap]
  if (r.code) return ['RTE', 'Exit code ' + r.code]
  return ['', '']
}
export async function judge(p, source, say, strict) {
  const total = p.count
  say('Compiling')
  const [{ tests }, made] = await Promise.all([
    db('tests', 'get', p.code),
    ask('compile', { source, memory: p.memory, strict }),
  ])
  if (!made.wasm) return { verdict: 'CE', passed: 0, total, first: null, log: made.log, tests: [] }
  const [module, check] = await Promise.all([WebAssembly.compile(made.wasm), checker(p)])
  const kind = p.scoring?.kind || 'all'
  const parts = p.scoring?.parts || []
  const homes = tests.map((t, i) => parts.filter((part) => part.tests.includes(i + 1)))
  const rows = [],
    dead = new Set()
  for (const [i, test] of tests.entries()) {
    if (homes[i].length && homes[i].every((part) => dead.has(part))) {
      rows.push({ v: 'SKIP' })
      continue
    }
    say('Running on test ' + (i + 1))
    const r = await exec({ module, input: test.input }, p.time * 2)
    let [v, note] = verdict(r, p)
    if (!v) {
      let good
      ;[good, note] = await check(test, r.out)
      v = good ? 'AC' : 'WA'
    }
    rows.push({
      v,
      note,
      ms: r.ms,
      kb: Math.max(0, r.kb - 65536),
      input: clip(test.input),
      answer: clip(test.answer),
      out: clip(r.out),
    })
    if (v === 'AC') continue
    if (kind === 'all') break
    for (const part of homes[i]) dead.add(part)
  }
  const ran = rows.filter((t) => t.v !== 'SKIP')
  const bad = (n) => !['AC', 'SKIP'].includes(rows[n - 1].v)
  const first = rows.findIndex((t, i) => bad(i + 1)) + 1 || null
  const ends = parts.map((part) => {
    const miss = part.tests.find(bad) || null
    return { points: part.points, got: miss ? 0 : part.points, first: miss, v: miss ? rows[miss - 1].v : 'AC' }
  })
  const hidden = rows.filter((t, i) => !tests[i].sample)
  const count = hidden.length ? hidden : rows
  const score =
    kind === 'parts'
      ? ends.reduce((n, x) => n + x.got, 0)
      : kind === 'tests'
        ? Math.floor((100 * count.filter((t) => t.v === 'AC').length) / count.length)
        : null
  return {
    verdict: !first ? 'AC' : score ? 'PC' : rows[first - 1].v,
    passed: ran.filter((t) => t.v === 'AC').length,
    total,
    first,
    score,
    parts: kind === 'parts' ? ends : null,
    ms: Math.max(...ran.map((t) => t.ms)),
    kb: Math.max(...ran.map((t) => t.kb)),
    log: made.log,
    tests: rows,
  }
}

// Submissions
const pending = []
export const history = async () => [...pending, ...(await db('subs', 'getAll')).reverse()]
export const submission = (id) => db('subs', 'get', Number(id))
export function submit(p, source) {
  const row = { problem: p.code, source, verdict: 'Running', created: new Date().toISOString(), mine: true }
  pending.unshift(row)
  judge(p, source, (step) => (row.step = step))
    .then((result) => Object.assign(row, result))
    .catch((e) => Object.assign(row, { verdict: 'Judge error', log: e.message, tests: [] }))
    .then(async () => {
      delete row.step
      await db('subs', 'add', row)
      pending.splice(pending.indexOf(row), 1)
    })
  return row
}
