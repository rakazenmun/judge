import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { modules } from '../public/bronze-list.js'

const saved = new Map()
globalThis.localStorage = {
  getItem: key => saved.get(key) ?? null,
  setItem: (key, value) => saved.set(key, value),
}
globalThis.addEventListener = () => {}
const root = { focus() {} }
globalThis.document = { getElementById: () => root }
const { bronzePlus } = await import('../public/bronze.js')
const { state, ready, upload } = await import('../public/data.js')

test('every Bronze module has a lesson and unique, in-range external practice', () => {
  const guide = JSON.parse(readFileSync(new URL('../data/guide/list.json', import.meta.url)))
  const ids = new Set()
  const overview = bronzePlus().html
  assert.equal(new Set(modules.map(m => m.slug)).size, 13)
  for (const m of modules) {
    assert.ok(overview.includes('href="/bronze/' + m.slug + '"'))
    const { html } = bronzePlus(m.slug)
    assert.ok(html.includes('https://usaco.guide/bronze/' + m.slug))
    assert.equal(m.problems.length, 20)
    assert.ok(m.problems.every((row, i) => !i || row[2] >= m.problems[i - 1][2]))
    for (const [id, title, rating, focus] of m.problems) {
      assert.ok(!ids.has(id) && !guide.some(row => row.code === 'cf-' + id))
      ids.add(id)
      assert.ok(rating >= 800 && rating <= 1400 && title && focus)
      const [, contest, index] = /^(\d+)([A-Z]\d*)$/.exec(id)
      assert.ok(html.includes('https://codeforces.com/problemset/problem/' + contest + '/' + index + '"'))
    }
  }
  assert.equal(ids.size, 260)
})

test('guest statuses update module totals, persist and stay separate from account notes', async () => {
  bronzePlus('complete-rec').ready()
  const mark = (id, value) => root.onchange({ target: { dataset: { id }, value } })
  mark('1097B', '3')
  assert.match(bronzePlus('complete-rec').html, /1 \/ 20 solved/)
  assert.match(bronzePlus().html, /1 <span>\/ 260 solved/)
  mark('1097B', '2')
  assert.match(bronzePlus().html, /1 to review/)
  state.user = { id: 'test' }
  globalThis.window = { Clerk: { session: { getToken: async () => 'test' } } }
  const calls = []
  globalThis.fetch = async (url, opts) => {
    calls.push([url, JSON.parse(JSON.parse(opts.body).text)])
    return Response.json(true)
  }
  ready()
  bronzePlus('complete-rec').ready()
  for (const [id] of modules.find(m => m.slug === 'complete-rec').problems) mark(id, '3')
  await upload()
  assert.equal(calls.at(-1)[0], '/api/notes/bronzePlus')
  assert.equal(calls.at(-1)[1]['1097B'], 3)
  assert.match(bronzePlus().html, /1 of 13 modules complete/)
  state.user = null
  assert.match(bronzePlus().html, /1 to review/)
})

test('rating and status filters combine and keep full module progress', () => {
  saved.clear()
  bronzePlus('complete-rec').ready()
  const filter = (filter, value) => root.onchange({ target: { dataset: { filter }, value } })
  filter('rating', '1300')
  assert.match(root.innerHTML, /1249\/C1"/)
  assert.doesNotMatch(root.innerHTML, /1097\/B"/)
  filter('status', 'open')
  root.onchange({ target: { dataset: { id: '1249C1' }, value: '3' } })
  assert.doesNotMatch(root.innerHTML, /1249\/C1"/)
  assert.match(root.innerHTML, /1 \/ 20 solved/)
  filter('status', '3')
  assert.match(root.innerHTML, /1 of 20 shown/)
  filter('rating', '1400')
  assert.match(root.innerHTML, /No problems match/)
  filter('status', '0')
  assert.match(root.innerHTML, /550\/B"/)
})
