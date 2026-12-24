import { ModalClient } from 'modal'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const client = new ModalClient({ tokenId: 'fixture', tokenSecret: 'fixture' })
Object.getPrototypeOf(client.apps).fromName = async () => ({})
Object.getPrototypeOf(client.sandboxes).create = async (app, image, options) => {
  if (!options.blockNetwork || options.secrets) throw Error('Unsafe sandbox')
  let child
  return {
    async exec([command, ...args]) {
      child = spawn(command, args, { stdio: ['pipe', 'pipe', 'inherit'] })
      let text = ''
      child.stdout.on('data', (part) => (text += part))
      const closed = once(child, 'close')
      return {
        stdin: {
          writeText: async (part) => void child.stdin.write(part),
          close: async () => void child.stdin.end(),
        },
        wait: async () => (await closed)[0],
        stdout: { readText: async () => (await closed, text) },
      }
    },
    async terminate() {
      child.kill()
      console.log('sandbox terminated')
    },
  }
}
