import { randomInt } from 'node:crypto'
import { clean } from './public/level.js'

const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const refuse = (status, text) => Object.assign(Error(text), { status, text })

export function levels(rpc) {
  let all = new Map()
  let edits = 0
  let queue = Promise.resolve()
  const save = (code) => {
    edits++
    const job = queue.then(async () => {
      await rpc('set', { key: 'level:' + code, value: all.get(code) ?? null })
      edits++
    })
    queue = job.catch(() => {})
    return job
  }
  return {
    seen: () => edits,
    load(settings, seen) {
      if (seen !== edits) return
      all = new Map(
        Object.entries(settings)
          .filter(([key, x]) => key.startsWith('level:') && x)
          .map(([key, x]) => [key.slice(6), x]),
      )
    },
    get(code) {
      const x = all.get(String(code).toUpperCase())
      if (!x) throw refuse(404, 'There is no level with this code.')
      return { code: x.code, by: x.by, level: x.level }
    },
    mine: (owner) => [...all.values()].filter((x) => x.owner === owner).map(({ code, level }) => ({ code, name: level.name })),
    async create(owner, by, raw) {
      const level = clean(raw)
      if (JSON.stringify(level).length > 14000) throw refuse(400, 'This level is too big. Remove some things.')
      if ([...all.values()].filter((x) => x.owner === owner).length >= 30) throw refuse(409, 'You can share 30 levels. Delete one first.')
      if (all.size >= 2000) throw refuse(409, 'There is no room for new levels right now.')
      let code
      do code = Array.from({ length: 6 }, () => letters[randomInt(letters.length)]).join('')
      while (all.has(code))
      all.set(code, { code, owner, by: String(by || '').replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, 20) || 'Someone', level })
      await save(code)
      return { code }
    },
    async remove(owner, code, admin) {
      const x = all.get(code)
      if (!x || (x.owner !== owner && !admin)) throw refuse(404, 'There is no level with this code.')
      all.delete(code)
      await save(code)
    },
  }
}
