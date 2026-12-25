import test from 'node:test'
import assert from 'node:assert/strict'
import { storage } from '../storage.js'
import { migrate, version } from '../migrate.js'
test('server-side Supabase Data API request', async () => {
  const env = {
    SUPABASE_URL: 'https://example.supabase.co/',
    SUPABASE_SECRET_KEY: 'sb_secret_fixture',
  }
  const rpc = await storage(env, true, async (url, opts) => {
    assert.equal(url.href, 'https://example.supabase.co/rest/v1/rpc/wn_judge')
    assert.deepEqual(opts.headers, {
      apikey: env.SUPABASE_SECRET_KEY,
      'Content-Type': 'application/json',
    })
    assert.deepEqual(JSON.parse(opts.body), { op: 'history', payload: { owner: 'user_1' } })
    return Response.json([])
  })
  assert.deepEqual(await rpc('history', { owner: 'user_1' }), [])
  await assert.rejects(storage({}, true))
  await assert.rejects(storage({ ...env, SUPABASE_SECRET_KEY: 'sb_publishable_abc' }, true))
})

test('automatic database updates', async () => {
  assert.ok(version >= 4)
  await assert.rejects(migrate('not a link'), /Invalid URL/)
  await assert.rejects(migrate('postgresql://postgres:x@127.0.0.1:1/postgres'), /ECONNREFUSED/)
})
