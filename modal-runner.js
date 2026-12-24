import { ModalClient } from 'modal'
import { readFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'

const script = readFileSync(new URL('./sandbox.py', import.meta.url), 'utf8')

export const pack = (job) => gzipSync(JSON.stringify(job)).toString('base64')
export const unpack = (text) => JSON.parse(gunzipSync(Buffer.from(text.trim(), 'base64')))

export function runner(env) {
  const { MODAL_TOKEN_ID: tokenId, MODAL_TOKEN_SECRET: tokenSecret } = env
  if (!tokenId || !tokenSecret) return null
  const client = new ModalClient({ tokenId, tokenSecret })
  const image = client.images
    .fromRegistry('python:3.13-slim-trixie')
    .dockerfileCommands([
      'RUN apt-get update && apt-get install -y --no-install-recommends g++ && rm -rf /var/lib/apt/lists/*',
    ])
  return async (job, seconds) => {
    const app = await client.apps.fromName('wnbase-judge', { createIfMissing: true })
    const sb = await client.sandboxes.create(app, image, {
      cpu: 1,
      cpuLimit: 1,
      memoryMiB: 1024,
      memoryLimitMiB: 1536,
      timeoutMs: (seconds + 30) * 1000,
      blockNetwork: true,
    })
    try {
      const proc = await sb.exec(['python3', '-I', '-c', script], {
        timeoutMs: seconds * 1000,
        stderr: 'ignore',
      })
      const text = pack(job)
      for (let i = 0; i < text.length; i += 32768)
        await proc.stdin.writeText(text.slice(i, i + 32768))
      await proc.stdin.close()
      const [code, output] = await Promise.all([proc.wait(), proc.stdout.readText()])
      if (code !== 0) throw Error('Sandbox exited with status ' + code)
      return unpack(output)
    } finally {
      await sb.terminate()
    }
  }
}
