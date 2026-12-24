import { readFileSync } from 'node:fs'
import { gunzipSync, gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
const tests = readFileSync(new URL('./offline/tests.gz', import.meta.url))
const rows = JSON.parse(gunzipSync(tests))
const version = createHash('sha256').update(tests).digest('hex').slice(0, 16)
const runner = readFileSync(new URL('./offline/wnjudge.py', import.meta.url), 'utf8')
  .replace('WN_VERSION', version)
  .replace('WN_PACK', gzipSync(JSON.stringify(rows.map((r) => r[0]))).toString('base64'))
export const practice = {
  version,
  runner,
  sample: rows.map(([s]) => {
    let n = 0
    for (const x of s) if (x === 'R') n++
    return n
  }),
  answers: {
    '000': rows.map((r) => r[0].split('R').length - 1),
    '001': rows.map((r) => r[1]),
    '002': rows.map((r) => r[2]),
  },
}
