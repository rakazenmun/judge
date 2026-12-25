import * as offline from './offline.js'
import { recall, store } from './ui.js'

const nobody = () => ({ solved: {}, scores: {}, marks: {}, notes: {}, total: 0 })
export const state = {
  config: {},
  user: recall('user', null),
  me: recall('me', nobody()),
  problems: [],
  guide: [],
}
export const find = (code) => state.problems.find((p) => p.code === code)

let open
export const signed = new Promise((done) => (open = done))
export const ready = () => open()

export function become(user) {
  const changed = user?.id !== state.user?.id
  state.user = user
  store('user', user)
  if (!changed) return false
  state.me = nobody()
  store('me', state.me)
  sessionStorage.clear()
  return true
}

export async function api(path, method = 'GET', body) {
  await signed
  const token = await window.Clerk?.session?.getToken()
  if (!token) throw Error('Sign in first.')
  const headers = { Authorization: 'Bearer ' + token }
  if (body) headers['Content-Type'] = 'application/json'
  const res = await fetch('/api/' + path, { method, headers, body: body && JSON.stringify(body) })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Error(data.error || 'The judge did not answer. Try again.')
  return data
}

export async function load() {
  const list = offline.on() ? await offline.list() : await (await fetch('/api/problems')).json()
  Object.assign(state, list)
}

addEventListener('storage', (e) => {
  if (e.key === 'wn.me' && e.newValue) state.me = JSON.parse(e.newValue)
})

// Progress
export async function refresh() {
  if (offline.on()) {
    const old = recall('me', nobody())
    const solved = { ...old.solved },
      scores = { ...old.scores }
    const subs = await offline.history()
    for (const s of subs) {
      solved[s.problem] ||= s.verdict === 'AC'
      scores[s.problem] = Math.max(scores[s.problem] || 0, s.score || 0)
    }
    state.me = {
      solved,
      scores,
      marks: { ...old.marks, ...recall('marks', {}) },
      notes: { ...old.notes, ...recall(box(), {}) },
      total: subs.length,
    }
    return
  }
  for (const [code, color] of Object.entries(recall('marks', {})))
    await api('marks/' + code, 'PUT', { color })
  localStorage.removeItem('wn.marks')
  await upload().catch(() => {})
  state.me = await api('me')
  state.me.notes = { ...state.me.notes, ...recall(box(), {}) }
  store('me', state.me)
}

const dates = () => JSON.parse(state.me.notes?.redo || '{}')
export const since = (code) => dates()[code]
export const due = (code) =>
  ['yellow', 'orange', 'red'].includes(state.me.marks[code]) && Date.now() - (since(code) || 0) >= 14 * 86400000
export async function mark(code, color) {
  state.me.marks[code] = color
  const { [code]: old, ...rest } = dates()
  note('redo', JSON.stringify(!color || color === 'green' ? rest : { ...rest, [code]: Date.now() }))
  if (offline.on()) return store('marks', { ...recall('marks', {}), [code]: color })
  store('me', state.me)
  await api('marks/' + code, 'PUT', { color })
  upload().catch(() => {})
}

// Notes
const box = () => 'notes.' + (state.user?.id || '')
export function note(code, text) {
  state.me.notes = { ...state.me.notes, [code]: text }
  store(box(), { ...recall(box(), {}), [code]: text })
}
let queue = Promise.resolve()
export const upload = () => (queue = queue.catch(() => {}).then(flush))
async function flush() {
  for (const key of ['notes.', box()])
    for (const [code, text] of Object.entries(recall(key, {}))) {
      await api('notes/' + code, 'PUT', { text })
      const left = recall(key, {})
      if (left[code] === text) delete left[code]
      store(key, left)
    }
  store('me', state.me)
}

// Submissions
const cached = (key) => JSON.parse(sessionStorage.getItem(key))
export const last = (code = '') => (offline.on() ? null : cached('history' + code))
export async function history(code = '') {
  if (offline.on()) return (await offline.history()).filter((s) => !code || s.problem === code)
  const rows = await api('submissions' + (code && '?problem=' + code))
  sessionStorage.setItem('history' + code, JSON.stringify(rows))
  return rows
}
export const status = () => api('status')
export const submission = (id) =>
  offline.on() ? offline.submission(id) : api('submissions/' + id)
export const small = (id) => api('submissions/' + id + '/small', 'POST')
export const submit = (code, source) =>
  offline.on() ? offline.submit(find(code), source) : api('submissions', 'POST', { problem: code, source })
