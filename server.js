import express from 'express'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { clerkMiddleware, getAuth } from '@clerk/express'
import pg from 'pg'
import { problems, companion } from './public/problems.js'
import { judge, runner } from './judge.js'

const env = process.env,
  production = env.NODE_ENV === 'production' || !!env.RENDER
const origin = env.PUBLIC_ORIGIN || 'https://judge.wnbase.com'
const auth = !!(env.CLERK_PUBLISHABLE_KEY && env.CLERK_SECRET_KEY)
const run = runner(env)
if (production && (!auth || !run || !env.DATABASE_URL || !env.JUDGE0_URL.startsWith('https://')))
  throw Error('Configure Clerk, DATABASE_URL and HTTPS Judge0. See README.')
const db = env.DATABASE_URL
  ? new pg.Pool({ connectionString: env.DATABASE_URL, max: 4 })
  : new (await import('@electric-sql/pglite')).PGlite()
const q = async (sql, args = []) => (await db.query(sql, args)).rows
await q(`CREATE TABLE IF NOT EXISTS wn_submissions (
 id serial PRIMARY KEY, owner text NOT NULL, problem text NOT NULL, source text,
 verdict text NOT NULL DEFAULT 'Queued', passed int DEFAULT 0, total int, done int DEFAULT 0,
 first int, created timestamptz DEFAULT now(), started timestamptz)`)
await q('CREATE INDEX IF NOT EXISTS wn_history ON wn_submissions(owner,id DESC)')
const app = express()
app.set('trust proxy', 1)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  }),
)
app.use(express.static('public', { index: false }))
app.get('/health', async (req, res) => {
  await q('SELECT 1')
  res.send('ok')
})
app.get('/api/config', (req, res) =>
  res.json({ key: auth ? env.CLERK_PUBLISHABLE_KEY : null, ready: !!run && auth }),
)
app.get('/api/problems/:id', (req, res) => {
  const p = problems.find((p) => p.id === req.params.id)
  if (!p) return res.sendStatus(404)
  res.json(companion(p, origin))
})
const clerk = auth
  ? clerkMiddleware({ authorizedParties: [origin], jwtKey: env.CLERK_JWT_KEY })
  : null
app.use('/api', express.json({ limit: '256kb' }), async (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  if (!auth) return res.status(503).json({ error: 'Sign-in is not configured on this preview.' })
  if (!req.get('Authorization')?.startsWith('Bearer ')) return res.sendStatus(401)
  clerk(req, res, (err) => {
    if (err) return next(err)
    req.owner = getAuth(req).userId
    if (!req.owner) return res.sendStatus(401)
    next()
  })
})
const columns = 'id,problem,verdict,passed,total,done,first,created'
app.get('/api/status', async (req, res) =>
  res.json(await q('SELECT ' + columns + ' FROM wn_submissions ORDER BY id DESC LIMIT 100')),
)
app.get('/api/submissions', async (req, res) =>
  res.json(
    await q(
      'SELECT ' + columns + ' FROM wn_submissions WHERE owner=$1 ORDER BY id DESC LIMIT 100',
      [req.owner],
    ),
  ),
)
app.get('/api/submissions/:id', async (req, res) => {
  const [row] = await q('SELECT ' + columns + ' FROM wn_submissions WHERE owner=$1 AND id=$2', [
    req.owner,
    req.params.id,
  ])
  if (!row) return res.sendStatus(404)
  res.json(row)
})
app.post(
  '/api/submissions',
  rateLimit({
    windowMs: 600000,
    limit: 10,
    keyGenerator: (req) => req.owner,
    message: { error: 'Submission limit reached. Try again later.' },
  }),
  async (req, res) => {
    if (!run) return res.status(503).json({ error: 'Judge not configured.' })
    const { problem, source } = req.body || {}
    if (
      !problems.some((p) => p.id === problem) ||
      typeof source !== 'string' ||
      !source.trim() ||
      Buffer.byteLength(source) > 65536
    )
      return res.status(400).json({ error: 'Choose a nonempty C++ source up to 64 KiB.' })
    const [row] = await q(
      "INSERT INTO wn_submissions(owner,problem,source) SELECT $1,$2,$3 WHERE (SELECT count(*) FROM wn_submissions WHERE owner=$1 AND verdict IN ('Queued','Running'))<2 RETURNING id",
      [req.owner, problem, source],
    )
    if (!row) return res.status(429).json({ error: 'Wait for a pending submission to finish.' })
    res.status(202).json(row)
    work()
  },
)
app.use('/api', (req, res) => res.sendStatus(404))
app.get(
  ['/', '/problems', '/problem/:id', '/submissions', '/vscode', '/submit', '/status', '/profile'],
  (req, res) => res.sendFile('index.html', { root: 'public' }),
)
app.use((err, req, res, next) => {
  console.error(err.message)
  res.status(err.status || 500).json({ error: 'Unable to complete this request.' })
})
let busy = false
async function work() {
  if (busy || !run || !auth) return
  busy = true
  try {
    await q(
      "UPDATE wn_submissions SET verdict='Judge error',source=NULL WHERE verdict='Running' AND started<now()-interval '35 minutes'",
    )
    const [row] = await q(
      "UPDATE wn_submissions SET verdict='Running',started=now() WHERE id=(SELECT id FROM wn_submissions WHERE verdict='Queued' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING id,problem,source",
    )
    if (!row) return
    try {
      const r = await judge(row.problem, row.source, run, (p) =>
        q('UPDATE wn_submissions SET passed=$2,first=$3,total=$4,done=$5 WHERE id=$1', [
          row.id,
          p.passed,
          p.first,
          p.total,
          p.done,
        ]),
      )
      await q(
        'UPDATE wn_submissions SET verdict=$2,passed=$3,total=$4,first=$5,source=NULL WHERE id=$1',
        [row.id, r.verdict, r.passed, r.total, r.first],
      )
    } catch (e) {
      console.error('Judge', row.id, e.message)
      await q("UPDATE wn_submissions SET verdict='Judge error',source=NULL WHERE id=$1", [row.id])
    }
  } catch (e) {
    console.error(e.message)
  } finally {
    busy = false
  }
}
if (run && auth) setInterval(work, 2500)
app.listen(Number(env.PORT || 3000), production ? '0.0.0.0' : '127.0.0.1', () =>
  console.log('WNBase Judge listening'),
)
