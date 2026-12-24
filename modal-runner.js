import { ModalClient } from 'modal'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const script = readFileSync(new URL('./sandbox.py', import.meta.url), 'utf8')

export function runner(env) {
  const { MODAL_TOKEN_ID: tokenId, MODAL_TOKEN_SECRET: tokenSecret } = env
  if (!tokenId || !tokenSecret) return null
  const client = new ModalClient({ tokenId, tokenSecret })
  const image = client.images
    .fromRegistry('python:3.13-slim-trixie')
    .dockerfileCommands([
      'RUN apt-get update && apt-get install -y --no-install-recommends g++ && rm -rf /var/lib/apt/lists/*',
    ])
  return async (source, inputs) => {
    const app = await client.apps.fromName('wnbase-judge', { createIfMissing: true })
    const sb = await client.sandboxes.create(app, image, {
      cpu: 1,
      cpuLimit: 1,
      memoryMiB: 1024,
      memoryLimitMiB: 1536,
      timeoutMs: 180000,
      blockNetwork: true,
    })
    try {
      const proc = await sb.exec(['python3', '-I', '-c', script], {
        timeoutMs: 150000,
        stderr: 'ignore',
      })
      // Compress large strings, then write bounded ASCII chunks to the SDK stream.
      const job = gzipSync(JSON.stringify({ source, inputs })).toString('base64')
      for (let i = 0; i < job.length; i += 32768)
        await proc.stdin.writeText(job.slice(i, i + 32768))
      await proc.stdin.close()
      const [code, output] = await Promise.all([proc.wait(), proc.stdout.readText()])
      if (code !== 0) throw Error('Modal runner exited with status ' + code)
      return JSON.parse(output)
    } finally {
      await sb.terminate()
    }
  }
}
