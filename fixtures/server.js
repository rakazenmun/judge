import { spawn } from 'node:child_process'
import { setTimeout as pause } from 'node:timers/promises'
import { env, token } from './keys.js'

const origin = 'https://judge.wnbase.com'
export async function until(look) {
  for (;;) {
    const found = await look()
    if (found) return found
    await pause(300)
  }
}
export async function boot(t, port) {
  const server = spawn(
    process.execPath,
    ['--import', './fixtures/modal-mock.js', '--import', './fixtures/clock.js', 'server.js'],
    { env: { PATH: process.env.PATH, PORT: port, NODE_ENV: 'test', ADMIN_USER_ID: 'boss', ...env }, stdio: 'ignore' },
  )
  t.after(() => server.kill())
  const call = async (who, path, method = 'GET', body) => {
    const headers = { 'Content-Type': 'application/json' }
    if (who) headers.Authorization = 'Bearer ' + token(who, origin, 86400)
    const res = await fetch(`http://127.0.0.1:${port}/api/${path}`, {
      method,
      headers,
      body: body && JSON.stringify(body),
    })
    return { status: res.status, data: await res.json().catch(() => null) }
  }
  await until(() => call('', 'problems').then((r) => r.status === 200, () => false))
  return { call, skip: () => server.kill('SIGUSR2') }
}
