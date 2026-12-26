import { randomBytes } from 'node:crypto'
const reject = (text) => {
  throw Object.assign(Error(text), { text, status: 400 })
}
export function community(rpc, meet, find) {
  let pending = Promise.resolve()
  async function groups(owner, body) {
    const settings = await rpc('settings')
    const list = Object.entries(settings)
      .filter(([key, v]) => key.startsWith('club:') && v)
      .map(([, v]) => v)
    if (body) {
      const { action, code } = body
      const label = String(body.name || '')
        .trim()
        .slice(0, 40)
      let g = list.find((x) => x.code === code)
      if (action === 'create') {
        if (!label || list.filter((x) => x.owner === owner).length >= 10)
          reject('Enter a group name. Maximum ten groups.')
        g = { name: label, code: randomBytes(12).toString('hex'), owner, members: [], tasks: [], rounds: [] }
        list.push(g)
      }
      if (!g) reject('Invalid invitation.')
      if (action === 'join' || action === 'create') {
        const name = String(body.alias || '')
          .trim()
          .slice(0, 30)
        if (!name || g.members.some((x) => x.id !== owner && x.name === name)) reject('Choose an unused display name.')
        const member = g.members.find((x) => x.id === owner)
        if (member) member.name = name
        else if (g.members.length < 50) g.members.push({ id: owner, name })
        else reject('Group full.')
      } else {
        if (g.owner !== owner) reject('Only the group owner can manage assignments.')
        if (action === 'assign') {
          if (!(await find(body.problem))) reject('Select a published problem.')
          if (!g.tasks.includes(body.problem)) g.tasks.push(body.problem)
        } else if (action === 'remove') g.tasks = g.tasks.filter((p) => p !== body.problem)
        else if (action === 'round') {
          const c = meet.mine(owner).find((c) => c.mine && c.id === body.round)
          if (!c) reject('Choose a contest you own.')
          if (!g.rounds.some((x) => x.id === c.id)) g.rounds.push({ id: c.id, name: c.name })
        } else reject('Unknown action.')
      }
      await rpc('set', { key: 'club:' + g.code, value: g })
    }
    const mine = list.filter((g) => g.members.some((x) => x.id === owner))
    const cache = new Map()
    return Promise.all(
      mine.map(async (g) => {
        const members = await Promise.all(
          g.members.map(async (m) => {
            if (!cache.has(m.id)) cache.set(m.id, rpc('me', { owner: m.id }))
            const { solved } = await cache.get(m.id)
            return { name: m.name, done: g.tasks.filter((p) => solved[p]).length }
          }),
        )
        return { ...g, owner: g.owner === owner, members: members.sort((a, b) => b.done - a.done) }
      }),
    )
  }
  return (owner, body) => {
    if (!body) return groups(owner)
    const task = pending.then(() => groups(owner, body))
    pending = task.catch(() => {})
    return task
  }
}
