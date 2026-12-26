import { randomUUID } from 'node:crypto'
import { open } from './judge.js'
import { ends, inside, tally, total } from './public/race.js'

const refuse = (status, text) => Object.assign(Error(text), { status, text })
const boss = (id) => ({ owner: '', admin: true, id })
const full = (live) =>
  live.scoring?.kind === 'parts' ? live.scoring.parts.reduce((n, part) => n + part.points, 0) : 100

export function contests(rpc, find) {
  let list = [],
    edits = 0,
    queue = Promise.resolve()
  const boards = new Map()
  function get(id) {
    const c = list.find((c) => c.id === id)
    if (!c) throw refuse(404, 'This contest does not exist.')
    return c
  }

  // Storage
  function load(settings, seen) {
    if (seen !== edits) return
    list = Object.entries(settings)
      .filter(([key, c]) => key.startsWith('contest:') && c)
      .map(([, c]) => c)
  }
  function save(id) {
    edits++
    const job = queue.then(async () => {
      await rpc('set', { key: 'contest:' + id, value: list.find((c) => c.id === id) ?? null })
      edits++
    })
    queue = job.catch(() => {})
    return job
  }

  // Secrets
  const fresh = (code) => list.filter((c) => c.fresh.includes(code))
  const hidden = (code) => fresh(code).some((c) => Date.now() < c.start)
  const held = (code) => fresh(code).some((c) => Date.now() < ends(c))
  const opens = (code) => Math.max(0, ...fresh(code).map((c) => (Date.now() < c.start ? c.start : 0)))

  // Problems
  async function choose(items, req, auto) {
    if (!Array.isArray(items) || !items.length || items.length > 10) throw refuse(400, 'Add 1 to 10 problems.')
    const mine = list.filter((c) => c.owner === req.owner).flatMap((c) => c.fresh)
    const rows = []
    for (const { id, code } of items) {
      const p = code ? await find(code) : await rpc('get', { owner: req.owner, id: Number(id) })
      if (!p || (code && hidden(code) && !mine.includes(code))) throw refuse(400, 'One of the problems does not exist.')
      if (code) {
        rows.push({ code, name: p.live.name, full: full(p.live) })
        continue
      }
      const { name } = p.draft
      if (p.published) throw refuse(409, `"${name}" is published already. Add it by its number.`)
      if (!req.admin && !auto) throw refuse(403, `An admin must publish "${name}" first.`)
      if (p.built !== p.rev) throw refuse(409, `Check "${name}" in Polygon first.`)
      rows.push({ id: p.id, name })
    }
    if (new Set(rows.map((p) => p.code || p.id)).size < rows.length) throw refuse(400, 'Add each problem once.')
    return rows
  }
  async function release(c, rows) {
    for (const p of rows) {
      if (!p.code) {
        const { rev } = await rpc('review', boss(p.id))
        const { draft, tests } = await rpc('get', { ...boss(p.id), full: true })
        const live = open(draft, tests)
        p.code = (await rpc('decide', { ...boss(p.id), approve: true, rev, live })).code
        p.full = full(live)
        c.fresh.push(p.code)
      }
      c.codes.push(p.code)
      c.names[p.code] = p.name
      c.full[p.code] = p.full
    }
  }

  // Scoreboard
  async function board(c) {
    if (c.board) return c.board
    const old = boards.get(c.id)
    if (old && Date.now() - old.at < 8000) return old.rows
    const over = Date.now() >= ends(c)
    let wait = false
    const rows = await Promise.all(
      c.players.map(async ({ id, name }) => {
        const all = over
          ? (await Promise.all(c.codes.map((problem) => rpc('history', { owner: id, problem })))).flat()
          : await rpc('history', { owner: id })
        const mine = all.filter((r) => inside(c, r))
        wait ||= mine.some((r) => ['Queued', 'Running'].includes(r.verdict))
        return {
          id,
          name,
          done: tally(
            c,
            mine.map((r) => ({ ...r, score: (100 * r.score) / c.full[r.problem] })),
          ),
        }
      }),
    )
    boards.set(c.id, { at: Date.now(), rows })
    if (over && !wait) {
      c.board = rows
      await save(c.id)
    }
    return rows
  }
  const brief = (c, owner) => ({
    mode: c.mode || 'private',
    id: c.id,
    name: c.name,
    start: c.start,
    hours: c.hours,
    mine: c.owner === owner,
    joined: c.players.some((p) => p.id === owner),
    players: c.players.length,
    problems: c.codes.length,
    ...(Date.now() >= c.start && { codes: c.codes }),
  })
  async function view(c, { owner, admin }) {
    const started = Date.now() >= c.start
    const mine = c.owner === owner || admin
    const rows = started ? await board(c) : c.players
    return {
      ...brief(c, owner),
      mine,
      final: !!c.board,
      ...((started || mine) && { codes: c.codes, names: c.names, fresh: c.fresh }),
      players: rows.map(({ id, name, done }) => ({ name, done, me: id === owner })),
    }
  }

  // Changes
  function own(id, req) {
    const c = get(id)
    if (c.owner !== req.owner && !req.admin) throw refuse(403, 'Only the owner can change this contest.')
    return c
  }
  async function write(c, body, req, auto) {
    const name = String(body.name || '').trim()
    const [start, hours] = [Number(body.start), Number(body.hours)]
    if (!name || name.length > 80) throw refuse(400, 'Add a name, up to 80 characters.')
    if (!(start > Date.now() - 60000 && start < Date.now() + 366 * 86400000))
      throw refuse(400, 'Choose a start time in the next year.')
    if (!(hours >= 0.5 && hours <= 72)) throw refuse(400, 'Choose a length from 0.5 to 72 hours.')
    const mode = body.mode || c.mode || 'private'
    if (!['private', 'public', 'rated', 'duel'].includes(mode) || (mode === 'rated' && !req.admin))
      throw refuse(403, 'Only admins can host rated contests.')
    if (mode === 'duel' && (body.problems?.length !== 1 || c.players.length > 2))
      throw refuse(400, 'A duel needs one problem and at most two players.')
    if (c.players.length && mode !== (c.mode || 'private')) throw refuse(409, 'Players have already joined.')
    const rows = await choose(body.problems, req, auto)
    const codes = rows.map((p) => p.code)
    const next = { ...c, mode, name, start, hours, codes: [], names: {}, full: {} }
    next.fresh = c.fresh.filter((code) => codes.includes(code))
    list = [...list.filter((x) => x.id !== c.id), next]
    try {
      await release(next, rows)
    } finally {
      await save(c.id)
    }
    return next
  }
  return {
    load,
    seen: () => edits,
    hidden,
    held,
    opens,
    async league(owner) {
      const rounds = list.filter((c) => ['public', 'rated'].includes(c.mode))
      const players = new Map(),
        changes = []
      for (const c of rounds
        .filter((c) => c.mode === 'rated' && Date.now() >= ends(c))
        .sort((a, b) => ends(a) - ends(b) || a.id.localeCompare(b.id))) {
        const rows = (await board(c)).filter((r) => Object.values(r.done).some((d) => d.tries))
        if (!c.board || rows.length < 2) continue
        const field = rows.map((r) => ({
          ...r,
          score: total({ ...c, done: r.done }),
          time: Math.max(0, ...Object.values(r.done).map((d) => d.time || 0)),
          rating: players.get(r.id)?.rating ?? 1200,
        }))
        for (const p of field) {
          let delta = 0
          for (const q of field)
            if (q !== p) {
              const diff = p.score - q.score || q.time - p.time
              delta += (diff > 0 ? 1 : diff < 0 ? 0 : 0.5) - 1 / (1 + 10 ** ((q.rating - p.rating) / 400))
            }
          delta = Math.round((delta * 64) / (field.length - 1))
          const rating = p.rating + delta
          players.set(p.id, { name: p.name, rating, me: p.id === owner })
          if (p.id === owner) changes.push({ name: c.name, rating, delta, id: c.id })
        }
      }
      return {
        changes,
        players: [...players.values()].sort((a, b) => b.rating - a.rating),
        rounds: rounds.map((c) => brief(c, owner)).sort((a, b) => b.start - a.start),
      }
    },
    mine: (owner) =>
      list
        .filter((c) => c.owner === owner || c.players.some((p) => p.id === owner))
        .sort((a, b) => b.start - a.start)
        .map((c) => brief(c, owner)),
    view: (id, req) => view(get(id), req),
    async create(body, req, auto) {
      if (list.filter((c) => c.owner === req.owner && Date.now() < ends(c)).length >= 10)
        throw refuse(429, 'You can have 10 open contests.')
      return write({ id: randomUUID().slice(0, 8), owner: req.owner, players: [], fresh: [] }, body, req, auto)
    },
    change(id, body, req, auto) {
      const c = own(id, req)
      if (Date.now() >= c.start) throw refuse(409, 'This contest has started. You can only delete it.')
      return write(c, body, req, auto)
    },
    async remove(id, req) {
      const c = own(id, req)
      if (c.mode === 'rated' && Date.now() >= c.start) throw refuse(409, 'Rated rounds are locked after the start.')
      list = list.filter((c) => c.id !== id)
      await save(id)
    },
    async join(id, name, req) {
      const c = get(id)
      const text = String(name || '')
        .trim()
        .slice(0, 40)
      if (!text) throw refuse(400, 'Add your name.')
      if (Date.now() >= ends(c)) throw refuse(409, 'This contest is over.')
      const me = c.players.find((p) => p.id === req.owner)
      if (!me && ['rated', 'duel'].includes(c.mode) && Date.now() >= c.start)
        throw refuse(409, 'Registration closed at the start.')
      if (!me && c.mode === 'duel' && c.players.length >= 2) throw refuse(409, 'This duel is full.')
      if (!me && c.players.length >= 100) throw refuse(409, 'This contest is full.')
      if (me) me.name = text
      else c.players.push({ id: req.owner, name: text })
      boards.delete(id)
      await save(id)
    },
  }
}
