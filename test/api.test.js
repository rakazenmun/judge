import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync, sign } from 'node:crypto'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as pause } from 'node:timers/promises'

test(
  'Clerk local verification, queue, Modal sandbox lifecycle and private history',
  { timeout: 60000 },
  async (t) => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
    const domain = 'fixture-test-00.clerk.accounts.dev'
    const origin = 'https://judge.wnbase.com'
    const encode = (x) => Buffer.from(JSON.stringify(x)).toString('base64url')
    function auth(sub) {
      const time = Math.floor(Date.now() / 1000)
      const unsigned =
        encode({ alg: 'RS256', typ: 'JWT', kid: 'test', cat: 'cl_B7d4PD111AAA' }) +
        '.' +
        encode({
          sub,
          sid: 'sess_example',
          iss: 'https://' + domain,
          azp: origin,
          iat: time,
          nbf: time - 10,
          exp: time + 300,
        })
      return (
        'Bearer ' +
        unsigned +
        '.' +
        sign('sha256', Buffer.from(unsigned), privateKey).toString('base64url')
      )
    }
    const port = 34561
    const server = spawn(process.execPath, ['--import', './fixtures/modal-mock.js', 'server.js'], {
      env: {
        PATH: process.env.PATH,
        PORT: String(port),
        NODE_ENV: 'test',
        CLERK_JWT_KEY: publicKey.export({ type: 'spki', format: 'pem' }),
        CLERK_PUBLISHABLE_KEY: 'pk_test_' + Buffer.from(domain + '$').toString('base64'),
        CLERK_SECRET_KEY: 'sk_test_fixture',
        MODAL_TOKEN_ID: 'fixture',
        MODAL_TOKEN_SECRET: 'fixture',
      },
    })
    t.after(() => {
      server.kill()
    })
    let logs = ''
    server.stdout.on('data', (chunk) => (logs += chunk))
    server.stderr.on('data', (c) => console.error(String(c).slice(-450)))
    await Promise.race([once(server.stdout, 'data'), once(server, 'exit')])
    const endpoint = 'http://127.0.0.1:' + port + '/api/submissions'
    const req = (who, data) =>
      fetch(endpoint, {
        method: data ? 'POST' : 'GET',
        headers: { Authorization: who ? auth(who) : '', 'Content-Type': 'application/json' },
        body: data && JSON.stringify(data),
      })
    assert.equal((await req()).status, 401)
    const resp = await req('user_a', { problem: '001', source: 'int main(){}' })
    assert.equal(resp.status, 202)
    let last
    for (let i = 0; i < 100; i++) {
      await pause(200)
      const rows = await (await req('user_a')).json()
      last = rows[0]
      if (!['Queued', 'Running'].includes(last.verdict)) break
    }
    assert.equal(last.verdict, 'AC')
    assert.equal(last.passed, 16)
    assert.equal(last.source, undefined)
    assert.deepEqual(await (await req('user_b')).json(), [])
    assert.match(logs, /sandbox terminated/)
  },
)
