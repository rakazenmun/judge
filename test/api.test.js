import { test } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { generateKeyPairSync, sign } from 'node:crypto'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as pause } from 'node:timers/promises'
import { answer } from '../judge.js'

test(
  'Clerk local verification, queue, Judge0 protocol and private history',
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
    const runs = []
    const mock = http.createServer(async (req, res) => {
      res.setHeader('Content-Type', 'application/json')
      if (req.method === 'POST') {
        let raw = ''
        for await (const data of req) raw += data
        const job = JSON.parse(raw)
        runs.push(job)
        return res.end(JSON.stringify({ token: String(runs.length) }))
      }
      const input = Buffer.from(runs.at(-1).stdin, 'base64').toString().trim()
      res.end(
        JSON.stringify({
          status: { id: 3 },
          stdout: Buffer.from(String(answer('001', input)) + '\n').toString('base64'),
        }),
      )
    })
    mock.listen(0, '127.0.0.1')
    await once(mock, 'listening')
    const port = 34561
    const server = spawn(process.execPath, ['server.js'], {
      env: {
        PATH: process.env.PATH,
        PORT: String(port),
        NODE_ENV: 'test',
        CLERK_JWT_KEY: publicKey.export({ type: 'spki', format: 'pem' }),
        CLERK_PUBLISHABLE_KEY: 'pk_test_' + Buffer.from(domain + '$').toString('base64'),
        CLERK_SECRET_KEY: 'sk_test_fixture',
        JUDGE0_URL: 'http://127.0.0.1:' + mock.address().port,
        JUDGE0_LANGUAGE_ID: '105',
      },
    })
    t.after(() => {
      mock.close()
      server.kill()
    })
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
    assert.equal(runs.length, 16)
    assert.ok(runs.every((j) => j.enable_network === false))
  },
)
