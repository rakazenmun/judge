// Loaded only by the API integration test, in a separate process.
import { ModalClient } from 'modal'
import { gunzipSync } from 'node:zlib'
import { answer } from '../judge.js'
import assert from 'node:assert/strict'
const c = new ModalClient({ tokenId: 'fixture', tokenSecret: 'fixture' })
Object.getPrototypeOf(c.apps).fromName = async () => ({})
let count = 0
Object.getPrototypeOf(c.sandboxes).create = async (app, image, opts) => {
  assert.equal(++count, 1)
  assert.equal(opts.blockNetwork, true)
  assert.equal(opts.secrets, undefined)
  assert.equal(opts.timeoutMs, 180000)
  return {
    async exec(command) {
      assert.equal(command[0], 'python3')
      let body = '',
        closed = false
      return {
        stdin: {
          async writeText(data) {
            body += data
          },
          async close() {
            closed = true
          },
        },
        async wait() {
          return 0
        },
        stdout: {
          async readText() {
            assert.ok(closed)
            const { inputs, source } = JSON.parse(gunzipSync(Buffer.from(body, 'base64')))
            assert.equal(inputs.length, 16)
            assert.equal(source, 'int main(){}')
            return JSON.stringify(inputs.map((s) => String(answer('001', s))))
          },
        },
      }
    },
    async terminate() {
      process.stdout.write('sandbox terminated\n')
    },
  }
}
