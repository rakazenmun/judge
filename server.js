import { practice } from './practice.js'
import express from 'express'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { clerkMiddleware, getAuth } from '@clerk/express'
import { storage } from './storage.js'
import { problems, companion } from './public/problems.js'
import { runner } from './modal-runner.js'
import { judge } from './judge.js'

const env = process.env,
  production = env.NODE_ENV === 'production' || !!env.RENDER
const origin = new URL(env.PUBLIC_ORIGIN || 'https://judge.wnbase.com').origin
for (const key of ['CLERK_PUBLISHABLE_KEY', 'CLERK_SECRET_KEY'])
  if (env[key]) env[key] = env[key].trim()
const auth = !!(env.CLERK_PUBLISHABLE_KEY && env.CLERK_SECRET_KEY)
const run = runner(env)
if (production && (!auth || !run)) throw Error('Configure Clerk and Modal tokens. See README.')
const rpc = await storage(env, production)
const app = express()
app.set('trust proxy', 1)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  }),
)
app.use(express.static('public', { index: false }))
app.get('/practice.json', (req, res) => res.json(practice))
// Keep public practice available if the DB is down. Probe it separately.
app.get('/health', (req, res) => res.send('ok'))
app.get('/health/db', async (req, res) => {
  await rpc('health')
  res.send('ok')
})
app.get('/api/config', (req, res) =>
  res.json({ origin, key: auth ? env.CLERK_PUBLISHABLE_KEY : null, ready: !!run && auth }),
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
app.get('/api/status', async (req, res) => res.json(await rpc('status')))
app.get('/api/submissions', async (req, res) =>
  res.json(await rpc('history', { owner: req.owner })),
)
app.get('/api/submissions/:id', async (req, res) => {
  if (!/^[1-9][0-9]{0,9}$/.test(req.params.id) || Number(req.params.id) > 2147483647)
    return res.sendStatus(404)
  const [row] = await rpc('history', { owner: req.owner, id: req.params.id })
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
    const row = await rpc('submit', { owner: req.owner, problem, source })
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
let busy = false,
  retryAfter = 0
async function work() {
  if (busy || !run || !auth || Date.now() < retryAfter) return
  busy = true
  try {
    const row = await rpc('claim')
    if (!row) return
    const id = row.id
    try {
      const result = await judge(row.problem, row.source, run)
      await rpc('finish', { id, ...result })
    } catch (e) {
      console.error('Judge', id, e.message)
      await rpc('finish', { id, verdict: 'Judge error' })
    }
  } catch (e) {
    retryAfter = Date.now() + 30000
    console.error(e.message)
  } finally {
    busy = false
  }
}
if (run && auth) setInterval(work, 2500)
app.listen(Number(env.PORT || 3000), production ? '0.0.0.0' : '127.0.0.1', () =>
  console.log('WNBase Judge listening'),
)
