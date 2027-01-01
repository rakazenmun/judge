import { community } from './community.js'
import express from 'express'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { clerkMiddleware, getAuth } from '@clerk/express'
import { readFileSync } from 'node:fs'
import { brotliDecompressSync, gzip } from 'node:zlib'
import { promisify } from 'node:util'
import { storage } from './storage.js'
import { runner } from './modal-runner.js'
import { judge, small as shrink, build, blank, clean, open } from './judge.js'
import { starter } from './public/blocks.js'
import { contests } from './contests.js'
import { keys, open as allowed } from './keys.js'
import { migrate, version as newest } from './migrate.js'
import { ends } from './public/race.js'
import { attach } from './team.js'
import { levels } from './levels.js'

const env = process.env
const production = env.NODE_ENV === 'production' || !!env.RENDER
const origin = new URL(env.PUBLIC_ORIGIN || 'https://judge.wnbase.com').origin
for (const key of ['CLERK_PUBLISHABLE_KEY', 'CLERK_SECRET_KEY', 'ADMIN_USER_ID'])
  if (env[key]) env[key] = env[key].trim()
const auth = !!(env.CLERK_PUBLISHABLE_KEY && env.CLERK_SECRET_KEY)
const run = runner(env)
if (production && (!auth || !run)) throw Error('Configure Clerk and Modal tokens. See README.')
const rpc = await storage(env, production)
const squeeze = promisify(gzip)
const seeds = new URL('./data/seeds/', import.meta.url)
const seedLive = JSON.parse(readFileSync(new URL('index.json', seeds)))
const loadSeed = (code) => JSON.parse(brotliDecompressSync(readFileSync(new URL(code + '.br', seeds))))
const guide = JSON.parse(readFileSync(new URL('./data/guide/list.json', import.meta.url)))

// Problems
let list = null,
  fresh = 0,
  wait = null,
  stale = false,
  down = false,
  auto = false,
  seeding = null
const any = async (code) => (await catalog()).find((p) => p.code === code)
const meet = contests(rpc, any)
const ring = keys(rpc)
const maps = levels(rpc)
async function catalog() {
  if (list && Date.now() < fresh) return list
  const seen = [meet.seen(), ring.seen(), maps.seen()]
  wait ??= Promise.all([rpc('catalog'), rpc('version').catch(() => 0), rpc('settings').catch(() => null)])
    .then(([rows, version, settings]) => {
      if (!settings && version >= 3) throw Error('Settings did not load')
      const have = new Set(rows.map((p) => p.code))
      list = [...rows.filter((p) => p.live), ...seedLive.filter((p) => !have.has(p.code))]
      list.sort((a, b) => (a.code < b.code ? -1 : 1))
      fresh = Date.now() + 30000
      stale = version < newest
      down = false
      auto = !!settings?.auto
      if (settings) {
        meet.load(settings, seen[0])
        ring.load(settings, seen[1])
        maps.load(settings, seen[2])
      }
      if (stale) renew()
      seeding ??= seed(rows).catch((e) => console.error('Seed', e.message))
    })
    .catch((e) => {
      console.error(e.message)
      list ??= seedLive
      fresh = Date.now() + 15000
      stale = /Unknown operation|HTTP 40[04]/.test(e.message)
      down = true
      if (stale) renew()
    })
    .finally(() => (wait = null))
  await wait
  return list
}
let renewing = null
function renew() {
  if (!env.DATABASE_URL) return
  renewing ??= migrate(env.DATABASE_URL.trim()).then(
    () => {
      console.log('Database updated')
      fresh = 0
    },
    (e) => {
      console.error('Database update', e.message)
      setTimeout(() => (renewing = null), 600000)
    },
  )
}
async function seed(rows) {
  const now = new Map(rows.map((p) => [p.code, p]))
  for (const { code, live } of seedLive) {
    const old = now.get(code)
    if (old && (old.rev !== 1 || old.live.v === live.v)) continue
    await rpc('seed', { problem: code, ...loadSeed(code) })
  }
  fresh = 0
}
const shown = async () => (await catalog()).filter((p) => !meet.hidden(p.code))
const find = async (code) => (await shown()).find((p) => p.code === code)
const tests = async (code) => (await rpc('tests', { problem: code }).catch(() => null)) || loadSeed(code).tests

const app = express()
app.set('trust proxy', 1)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  }),
)
app.use(express.static('public', { index: false }))
app.use('/katex', express.static('vendor/katex', { maxAge: '30d' }))
const packed = (name) =>
  app.use(
    '/' + name,
    (req, res, next) => {
      if (!/^\/[\w.-]+$/.test(req.path)) return res.sendStatus(404)
      res.type(/\.(js|css|wasm)$/.exec(req.path)?.[1] || 'bin')
      res.set('Content-Encoding', 'gzip')
      req.url = req.path + '.gz'
      next()
    },
    express.static('vendor/' + name, { maxAge: '30d' }),
  )
packed('clang')
packed('monaco')
app.get('/testlib.h', (req, res) => res.sendFile('testlib.h', { root: 'lib' }))
app.get('/health', (req, res) => res.send('ok'))
app.get('/health/db', async (req, res) => {
  await rpc('health')
  res.send('ok')
})
app.get('/api/config', async (req, res) => {
  await catalog()
  res.json({
    origin,
    key: auth ? env.CLERK_PUBLISHABLE_KEY : null,
    admin: !!env.ADMIN_USER_ID,
    auto,
    stale,
  })
})
app.get('/api/problems', async (req, res) => {
  const secret = { hint: '', editorial: '', held: true }
  const rows = (await shown()).map(({ code, live, solved }) => ({
    code,
    solved,
    ...live,
    ...(meet.held(code) && secret),
  }))
  res.json({ problems: rows, guide })
})
app.get('/api/tests/:code', async (req, res) => {
  const p = await find(req.params.code)
  if (!p || meet.held(p.code)) return res.sendStatus(404)
  const body = await squeeze(JSON.stringify({ v: p.live.v, tests: await tests(p.code) }))
  res.set({ 'Content-Encoding': 'gzip', 'Cache-Control': 'no-cache' }).type('json').send(body)
})

app.get('/api/levels/:code', async (req, res) => {
  await catalog()
  res.json(maps.get(req.params.code))
})

// Accounts
const clerk = auth ? clerkMiddleware({ authorizedParties: [origin], jwtKey: env.CLERK_JWT_KEY }) : null
app.use('/api', async (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  if (!auth) return res.status(503).json({ error: 'Sign-in is not configured here.' })
  if (!req.get('Authorization')?.startsWith('Bearer ')) return res.sendStatus(401)
  const text = req.get('Authorization').slice(7).trim()
  if (text.startsWith('wnj_')) {
    await catalog()
    req.owner = ring.owner(text)
    if (!req.owner) return res.status(401).json({ error: 'This API key is wrong or deleted.' })
    if (!allowed(req)) return res.status(403).json({ error: 'An API key cannot do this. See /polygon-api.md.' })
    req.admin = false
    req.trusted = req.owner === env.ADMIN_USER_ID
    req.key = true
    return next()
  }
  clerk(req, res, (err) => {
    if (err) return next(err)
    req.owner = getAuth(req).userId
    if (!req.owner) return res.sendStatus(401)
    req.admin = !!env.ADMIN_USER_ID && req.owner === env.ADMIN_USER_ID
    next()
  })
})
const small = express.json({ limit: '256kb' }),
  large = express.json({ limit: '12mb' })
const limit = (count, error) =>
  rateLimit({ windowMs: 600000, limit: count, keyGenerator: (req) => req.owner, message: { error } })
const number = (x) => (/^[1-9][0-9]{0,8}$/.test(x) ? Number(x) : null)

// Submissions
app.get('/api/me', async (req, res) =>
  res.json({
    ...(await rpc('me', { owner: req.owner })),
    id: req.owner,
    admin: req.admin,
    contests: meet.mine(req.owner).filter((c) => c.joined && Date.now() < ends(c)),
  }),
)
app.put('/api/marks/:code', small, async (req, res) => {
  const color = req.body?.color ?? null
  if (!(await find(req.params.code)) && !guide.some((p) => p.code === req.params.code)) return res.sendStatus(404)
  if (![null, 'green', 'yellow', 'orange', 'red'].includes(color)) return res.sendStatus(400)
  await rpc('mark', { owner: req.owner, problem: req.params.code, color })
  res.json(true)
})
app.put('/api/notes/:code', small, async (req, res) => {
  const text = req.body?.text
  if (typeof text !== 'string' || text.length > 20000) return res.sendStatus(400)
  if (['contest', 'redo', 'practicePrefs', 'bronzePlus'].includes(req.params.code) || (await find(req.params.code)))
    await rpc('note', { owner: req.owner, problem: req.params.code, text })
  res.json(true)
})
for (const op of ['status', 'history'])
  app.get(op === 'status' ? '/api/status' : '/api/submissions', async (req, res) => {
    const problem = typeof req.query.problem === 'string' ? req.query.problem : null
    res.json(await rpc(op, { owner: req.owner, problem }))
  })
app.get('/api/submissions/:id', async (req, res) => {
  const id = number(req.params.id)
  const row = id && (await rpc('submission', { owner: req.owner, admin: req.admin, id }))
  if (!row) return res.sendStatus(404)
  const p = meet.held(row.problem) && (await any(row.problem))
  if (p) row.tests = row.tests?.map((t, i) => (i < p.live.samples.length ? t : { v: t.v, ms: t.ms, kb: t.kb }))
  res.json(row)
})
app.post('/api/submissions', limit(20, 'Submission limit reached. Try again later.'), small, async (req, res) => {
  if (!run) return res.status(503).json({ error: 'Judge not configured.' })
  const { problem, source } = req.body || {}
  if (typeof source !== 'string' || !source.trim() || Buffer.byteLength(source) > 65536)
    return res.status(400).json({ error: 'Add C++ code up to 64 KB.' })
  if (!(await find(problem))) return res.status(400).json({ error: 'Choose a problem.' })
  const row = await rpc('submit', { owner: req.owner, problem, source })
  if (!row) return res.status(429).json({ error: 'Wait for a pending submission to finish.' })
  res.status(202).json(row)
  work()
})
async function recipe({ code, live }) {
  if (seedLive.some((p) => p.code === code && p.live.v === live.v)) return loadSeed(code).draft
  const boss = { owner: '', admin: true }
  const { id, state } = (await rpc('desk', boss)).find((p) => p.code === code)
  return state === 'published' && (await rpc('get', { ...boss, id })).draft
}
const searching = new Set()
app.post('/api/submissions/:id/small', limit(20, 'Search limit reached. Try again later.'), async (req, res) => {
  const id = number(req.params.id)
  const row = id && (await rpc('submission', { owner: req.owner, id }))
  const p = row?.source && (await find(row.problem))
  if (!p || !run) return res.sendStatus(404)
  if (meet.held(p.code)) return res.status(409).json({ error: 'This opens when the contest ends.' })
  if (searching.has(req.owner)) return res.status(429).json({ error: 'Wait for your other search to finish.' })
  searching.add(req.owner)
  try {
    const draft = await recipe(p)
    if (!draft) return res.status(409).json({ error: 'The author is changing this problem. Try again later.' })
    res.json(await shrink(p.live, draft, await tests(p.code), row.source, run))
  } finally {
    searching.delete(req.owner)
  }
})

// Polygon
const desk = (req, extra) => ({ owner: req.owner, admin: req.admin, id: number(req.params.id), ...extra })
const reply = (res, row) => (!row ? res.sendStatus(404) : row.error ? res.status(409).json(row) : res.json(row))
app.get('/api/polygon', async (req, res) => {
  const rows = await rpc('desk', desk(req))
  res.json(rows.map((p) => ({ ...p, opens: meet.opens(p.code) })))
})
function read(raw, old) {
  try {
    return clean(raw, old)
  } catch (e) {
    const error = e instanceof TypeError ? 'A field is missing.' : e.message
    throw Object.assign(Error(error), { status: 400, text: error })
  }
}
app.post('/api/polygon', limit(30, 'Too many new problems. Try again later.'), large, async (req, res) => {
  const draft = req.key
    ? read({ ...blank(), ...req.body?.draft })
    : { ...blank(), blocks: starter(), solutions: [{ name: 'main.cpp', source: '', expect: 'main' }] }
  const row = await rpc('create', { owner: req.owner, draft })
  if (!row) return res.status(429).json({ error: 'You can have 30 unpublished problems.' })
  res.status(201).json(row)
})
app.get('/api/polygon/:id', async (req, res) => reply(res, await rpc('get', desk(req))))
app.put('/api/polygon/:id', large, async (req, res) => {
  const old = await rpc('get', desk(req))
  if (!old) return res.sendStatus(404)
  const body = req.body || {}
  const raw = req.key ? { ...old.draft, blocks: null, spare: null, ...body.draft } : body.draft
  const draft = read(raw, old.draft)
  reply(res, await rpc('save', desk(req, { draft, rev: req.key ? (body.rev ?? old.rev) : body.rev })))
})
app.post('/api/polygon/:id/build', limit(30, 'Build limit reached. Try again later.'), async (req, res) => {
  if (!run) return res.status(503).json({ error: 'Judge not configured.' })
  reply(res, await rpc('build', desk(req)))
  work()
})
app.delete('/api/polygon/:id', async (req, res) => {
  const row = await rpc('delete', desk(req))
  fresh = 0
  reply(res, row)
})
async function publish(req, rev) {
  const p = await rpc('get', desk(req, { full: true }))
  if (!p?.tests) return p && { error: 'Check this version first.' }
  const row = await rpc('decide', desk(req, { admin: true, approve: true, rev, live: open(p.draft, p.tests) }))
  fresh = 0
  return row
}
app.post('/api/polygon/:id/review', async (req, res) => {
  const row = await rpc('review', desk(req))
  reply(res, row && !row.error && (req.admin || req.trusted || auto) ? await publish(req, row.rev) : row)
})
app.post('/api/polygon/:id/decide', small, async (req, res) => {
  if (!req.admin) return res.sendStatus(403)
  const { approve, rev, note } = req.body || {}
  reply(
    res,
    approve
      ? await publish(req, rev)
      : await rpc('decide', desk(req, { approve: false, rev, note: String(note || '').slice(0, 2000) })),
  )
})
app.put('/api/settings', small, async (req, res) => {
  if (!req.admin) return res.sendStatus(403)
  await rpc('set', { key: 'auto', value: !!req.body?.auto })
  auto = !!req.body?.auto
  res.json({ auto })
})

// Keys
app.use('/api/keys', async (req, res, next) => {
  await catalog()
  next()
})
app.get('/api/keys', (req, res) => res.json(ring.mine(req.owner)))
app.post('/api/keys', limit(20, 'Too many new keys. Try again later.'), small, async (req, res) => {
  const name = String(req.body?.name || '')
    .trim()
    .slice(0, 40)
  if (!name) return res.status(400).json({ error: 'Add a name.' })
  if (ring.mine(req.owner).length >= 5) return res.status(409).json({ error: 'You can have 5 keys. Delete one first.' })
  res.status(201).json({ key: await ring.create(req.owner, name) })
})
app.delete('/api/keys/:id', async (req, res) =>
  (await ring.remove(req.owner, req.params.id)) ? res.json(true) : res.sendStatus(404),
)

// Levels
app.post('/api/levels', limit(20, 'Too many new levels. Try again later.'), small, async (req, res) => {
  await catalog()
  res.status(201).json(await maps.create(req.owner, req.body?.by, req.body?.level))
})
app.get('/api/levels', async (req, res) => {
  await catalog()
  res.json(maps.mine(req.owner))
})
app.delete('/api/levels/:code', async (req, res) => {
  await catalog()
  await maps.remove(req.owner, req.params.code, req.admin)
  res.json(true)
})

// Contests
const clubs = community(rpc, meet, find)
app.get('/api/league', async (req, res) => {
  await catalog()
  res.json(await meet.league(req.owner))
})
app.get('/api/clubs', async (req, res) => res.json(await clubs(req.owner)))
app.post('/api/clubs', limit(30, 'Try again later.'), small, async (req, res) => {
  await catalog()
  res.json(await clubs(req.owner, req.body))
})
app.use('/api/contests', async (req, res, next) => {
  await catalog()
  next()
})
app.get('/api/contests', (req, res) => res.json(meet.mine(req.owner)))
app.post('/api/contests', limit(20, 'Too many new contests. Try again later.'), small, async (req, res) => {
  const { id } = await meet.create(req.body || {}, req, auto)
  fresh = 0
  res.status(201).json({ id })
})
app.get('/api/contests/:id', async (req, res) => res.json(await meet.view(req.params.id, req)))
app.put('/api/contests/:id', small, async (req, res) => {
  const { id } = await meet.change(req.params.id, req.body || {}, req, auto)
  fresh = 0
  res.json({ id })
})
app.delete('/api/contests/:id', async (req, res) => {
  await meet.remove(req.params.id, req)
  res.json(true)
})
app.post('/api/contests/:id/join', small, async (req, res) => {
  await meet.join(req.params.id, req.body?.name, req)
  res.json(true)
})

app.use('/api', (req, res) => res.sendStatus(404))
app.get('/{*path}', (req, res) =>
  /\.\w+$/.test(req.path) ? res.sendStatus(404) : res.sendFile('index.html', { root: 'public' }),
)
app.use((err, req, res, next) => {
  if (err.text) return res.status(err.status).json({ error: err.text })
  console.error(err.message)
  if (res.headersSent) return next(err)
  res.status(err.status || 500).json({
    error:
      err.status === 413
        ? 'This is too large to save.'
        : stale
          ? 'The database needs an update first. Run supabase.sql in the Supabase SQL editor.'
          : 'Unable to complete this request.',
  })
})

// Queue
let busy = false,
  pause = 0
async function submission() {
  const row = await rpc('claim')
  if (!row) return false
  try {
    const p = await any(row.problem)
    const result = await judge(p.live, await tests(row.problem), row.source, run)
    await rpc('finish', { id: row.id, ...result })
  } catch (e) {
    console.error('Judge', row.id, e.message)
    await rpc('retry', { id: row.id })
  }
  return true
}
async function packages() {
  const row = await rpc('claimBuild')
  if (!row) return false
  try {
    await rpc('finishBuild', { id: row.id, rev: row.rev, ...(await build(row.draft, run)) })
  } catch (e) {
    console.error('Build', row.id, e.message)
    await rpc('retryBuild', { id: row.id })
  }
  return true
}
async function work() {
  if (busy || !run || !auth || Date.now() < pause) return
  busy = true
  try {
    while ((await submission()) || (!down && (await packages())));
  } catch (e) {
    pause = Date.now() + 30000
    console.error(e.message)
  } finally {
    busy = false
  }
}
const server = app.listen(Number(env.PORT || 3000), production ? '0.0.0.0' : '127.0.0.1', async () => {
  console.log('WNBase Judge listening')
  await catalog()
  if (run && auth) setInterval(work, 2500)
})
attach(server)
