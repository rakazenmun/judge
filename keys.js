import { createHash, randomBytes } from 'node:crypto'

const hash = (text) => createHash('sha256').update(text).digest('hex')
const allowed = [
  ['GET', /^\/polygon$/],
  ['POST', /^\/polygon$/],
  ['GET', /^\/polygon\/\d+$/],
  ['PUT', /^\/polygon\/\d+$/],
  ['POST', /^\/polygon\/\d+\/(build|review)$/],
]
export const open = (req) => allowed.some(([method, path]) => method === req.method && path.test(req.path))

export function keys(rpc) {
  let list = {},
    edits = 0
  async function save(id, value) {
    edits++
    try {
      await rpc('set', { key: 'key:' + id, value })
      list = { ...list, [id]: value }
    } finally {
      edits++
    }
  }
  const mine = (owner) =>
    Object.entries(list)
      .filter(([, key]) => key?.owner === owner)
      .map(([id, { name, created }]) => ({ id, name, created }))
      .sort((a, b) => b.created - a.created)
  return {
    seen: () => edits,
    load(settings, seen) {
      if (seen !== edits) return
      list = Object.fromEntries(
        Object.entries(settings)
          .filter(([key]) => key.startsWith('key:'))
          .map(([key, value]) => [key.slice(4), value]),
      )
    },
    owner: (text) => list[hash(text)]?.owner,
    mine,
    async create(owner, name) {
      const text = 'wnj_' + randomBytes(24).toString('base64url')
      await save(hash(text), { owner, name, created: Date.now() })
      return text
    },
    async remove(owner, id) {
      if (!mine(owner).some((key) => key.id === id)) return false
      await save(id, null)
      return true
    },
  }
}
