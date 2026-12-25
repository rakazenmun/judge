import { $, recall, store } from './ui.js'
import { esc } from './text.js'
import { state, find } from './data.js'
import { statement } from './pages.js'
import { home } from './contest.js'
import { build, check, judge, play, pull, warm } from './offline.js'
import { edit, load, mark } from './code.js'
import { minis, box, text, rnd, mix } from './tasks.js'
import { cards, items, wear } from './loot.js'

const T = 48
const W = 24
const H = 12
const keys = new Set()
let run, g, last, loaded, open, shot, saving, prize, pad, typing, checking
let jobs = 0
let bits = []
let queue = Promise.resolve()

// Levels
const levels = [
  { id: 'easy', name: 'Easy', from: 0, to: 800, note: 'quick ones, 800 and under' },
  { id: 'medium', name: 'Medium', from: 801, to: 1200, note: 'rated 900 to 1200' },
  { id: 'hard', name: 'Hard', from: 1201, to: 9999, note: 'rated 1300 and up' },
  { id: 'mixed', name: 'Mixed', from: 0, to: 9999, note: 'one easy, one medium, one hard' },
]
const level = (id) => levels.find((x) => x.id === id)

// Tasks
const blankCode = '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\t\n}'
function get(id) {
  const mini = minis.find((t) => t.id === id)
  if (mini) return mini
  const p = find(id)
  return p && { id, name: p.name, rating: p.rating, start: blankCode, p }
}
function pool(id) {
  if (id === 'mixed') return levels.slice(0, 3).map((x) => pool(x.id).flat())
  const { from, to } = level(id)
  const all = [...minis, ...state.problems.filter((p) => !p.held && !home(p.code))]
    .map((t) => [t.rating || 800, t.id || t.code])
    .filter((x) => x[0] >= from && x[0] <= to)
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1])
  const third = Math.ceil(all.length / 3)
  return [0, 1, 2].map((i) => all.slice(i * third, (i + 1) * third))
}
function deal(id, tier, not) {
  const beaten = recall('beaten', [])
  const all = pool(id)[tier].filter((id) => !not.includes(id))
  const left = all.filter((id) => !beaten.includes(id) && !state.me.solved[id])
  return mix(left.length ? left : all)[0]
}

// Room
function blank() {
  const wall = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => x === 0 || y < 2 || x === W - 1 || y === H - 1),
  )
  for (const x of mix([rnd(6, 8), rnd(11, 13), rnd(16, 18)]).slice(0, rnd(1, 2))) {
    const gap = rnd(3, H - 4)
    for (let y = 2; y < H - 1; y++) if (y < gap - 1 || y > gap + 1) wall[y][x] = true
  }
  return wall
}
function reach(solid, x, y) {
  const seen = new Set([x + ',' + y])
  const list = [[x, y]]
  for (const [a, b] of list)
    for (const [c, d] of [
      [a + 1, b],
      [a - 1, b],
      [a, b + 1],
      [a, b - 1],
    ]) {
      if (solid(c, d) || seen.has(c + ',' + d)) continue
      seen.add(c + ',' + d)
      list.push([c, d])
    }
  return seen
}
function room(ids) {
  for (;;) {
    const wall = blank()
    const door = rnd(2, W - 4)
    const things = []
    const full = (x, y) => wall[y][x] || things.some((t) => x >= t.x && x < t.x + t.w && y === t.y)
    const clear = (x, y, w) => {
      for (let a = x - 1; a <= x + w; a++) for (let b = y - 1; b <= y + 1; b++) if (full(a, b) && !(wall[b][a] && b < y)) return false
      return !(y < 4 && x + w > door - 1 && x < door + 3)
    }
    const put = (w, extra) => {
      for (let i = 0; i < 300; i++) {
        const [x, y] = [rnd(2, W - 2 - w), rnd(2, H - 3)]
        if (!clear(x, y, w)) continue
        if (extra.task && things.some((t) => t.task && Math.hypot(t.x - x, t.y - y) < 6)) continue
        return things.push({ x, y, w, ...extra })
      }
    }
    for (const tier of mix([0, 1, 2])) put(2, { task: ids[tier], tier })
    if (things.length < 3) continue
    for (const kind of mix(['desk', 'desk', 'plant', 'plant', 'barrel', 'barrel', 'server', 'server', 'sink'])) put(kind === 'desk' || kind === 'sink' ? 2 : 1, { kind })
    const spot = [rnd(2, W - 3), H - 2]
    if (full(...spot) || wall[2][door] || wall[2][door + 1]) continue
    const free = reach(full, ...spot)
    if (!free.has(door + ',2') || !free.has(door + 1 + ',2')) continue
    if (things.every((t) => !t.task || free.has(t.x + ',' + (t.y + 1)))) return { wall, door, things, spot }
  }
}
function fresh(id, idle) {
  const { wall, door, things, spot } = room([0, 1, 2].map((tier) => deal(id, tier, [])))
  run = {
    level: id,
    idle,
    wall,
    door,
    things,
    x: (spot[0] + 0.5) * T,
    y: (spot[1] + 0.5) * T,
    face: 1,
    step: 0,
    gate: 0,
    base: 0,
    cut: 0,
    done: {},
    code: {},
    cases: {},
    bag: { hint: 0, swap: 0, bet: 0, half: null },
  }
  for (const t of things) if (t.task) ready(t.task)
  prize = null
  save()
}
function ready(id) {
  const task = get(id)
  run.code[id] = task.start
  if (task.cases) run.cases[id] = task.cases()
}
const jobsOf = () => run.things.filter((t) => t.task).sort((a, b) => a.tier - b.tier)
const left = () => jobsOf().filter((t) => run.done[t.task] === undefined).length
function save() {
  if (run.idle) return
  store('run', run.end ? null : { ...run, base: spent(), mark: 0 })
}
function back() {
  run = recall('run', null)
  if (!run?.level || !jobsOf().every((t) => get(t.task))) fresh('mixed', true)
}

// Clock
const spent = () => run.base + (run.mark ? performance.now() - run.mark : 0)
const time = () => Math.max(0, spent() - run.cut)
const clock = (ms) => `${Math.floor(ms / 60000)}:${((ms / 1000) % 60).toFixed(1).padStart(4, '0')}`
function hold() {
  run.base = spent()
  run.mark = 0
}
const free = () => (run.mark ||= performance.now())

// Page
export function game() {
  if (!run) back()
  if (!$('lab')) open = 'menu'
  return {
    title: 'Game',
    html: `<section class="box" id="arena">
      <div class="cap"><h2>Get out of the lab</h2><span id="todo"></span><span id="best" class="hint"></span><b id="watch"></b>
      <button class="secondary" id="stop">Menu</button><button class="secondary" id="full">Fullscreen (F)</button></div>
      <div id="stage"><canvas id="lab"></canvas><div id="panel" hidden></div></div>
    </section>
    <div class="row"><p class="hint">Move with W A S D. Press E at a yellow marker. Finish every task, then leave through the door.</p>
    <span class="hint" id="load"></span></div>
    <section class="box"><div class="cap"><h2>Locker</h2><span class="hint">Every escape unlocks one. Click to wear it.</span></div><div class="in" id="locker"></div></section>`,
    ready() {
      const view = $('lab')
      g = view.getContext('2d')
      fit()
      $('stop').onclick = menu
      $('full').onclick = wide
      keys.clear()
      last = performance.now()
      load().catch(() => {})
      if (!loaded) $('load').textContent = 'Loading the C++ compiler…'
      warm(true).then(
        () => {
          loaded = true
          if ($('load')) $('load').textContent = ''
        },
        (e) => $('load') && ($('load').textContent = 'The compiler did not load. ' + e.message),
      )
      hud()
      locker()
      if (open === 'menu') menu()
      else if (open === 'cards') offer(...prize)
      else if (open) {
        jobs++
        free()
        panel(open)
      }
      requestAnimationFrame(() => frame(view))
    },
  }
}
function fit() {
  const view = $('lab')
  if (!view) return
  const size = Math.ceil((view.clientWidth / W) * (devicePixelRatio || 1)) / T
  view.width = W * T * size
  view.height = H * T * size
  g.scale(size, size)
}
addEventListener('resize', fit)
async function wide() {
  $('full').blur()
  if (document.fullscreenElement) return document.exitFullscreen()
  await $('arena').requestFullscreen()
  navigator.keyboard?.lock?.(['Escape'])
}
document.addEventListener('fullscreenchange', () => {
  if ($('full')) $('full').textContent = document.fullscreenElement ? 'Exit fullscreen (F)' : 'Fullscreen (F)'
  fit()
})

// Menu
function menu() {
  jobs++
  keys.clear()
  hold()
  save()
  open = 'menu'
  $('stop').blur()
  hud()
  const best = recall('best', {})
  const last = recall('level', 'easy')
  const going = !run.idle && !run.end
  $('panel').className = 'over menu'
  $('panel').hidden = false
  $('panel').innerHTML = `<h1>Lab escape</h1>
    <p>Solve 3 tasks to open the exit. Get out as fast as you can.</p>
    <form><div class="levels">${levels
      .map(
        (x) => `<label><input type="radio" name="level" value="${x.id}" ${x.id === last ? 'checked' : ''}>
        <b>${x.name}</b><span>${x.note}</span><span>${best[x.id] ? 'Best ' + clock(best[x.id]) : 'No time yet'}</span></label>`,
      )
      .join('')}</div>
    <div class="row">${going ? `<button type="button" class="secondary" id="resume">Continue ${level(run.level).name} (${clock(time())})</button>` : ''}
    <button class="primary">${going ? 'Start new' : 'Start'}</button></div>
    <p class="hint">The clock starts at your first step.</p></form>`
  const form = $('panel').querySelector('form')
  form.onsubmit = (e) => {
    e.preventDefault()
    start(new FormData(form).get('level'))
  }
  form.querySelector('.primary').focus()
  if (going)
    $('resume').onclick = () => {
      open = null
      $('panel').hidden = true
      if (prize) offer(...prize)
    }
}
function start(id) {
  jobs++
  store('level', id)
  fresh(id)
  open = null
  $('panel').hidden = true
  hud()
}
function hud() {
  $('todo').hidden = !!run.idle
  $('stop').hidden = open === 'menu'
  $('todo').innerHTML = jobsOf()
    .map((t) => `<span class="${run.done[t.task] === undefined ? '' : 'good'}">${esc(get(t.task).name)}</span>`)
    .join('')
  const best = recall('best', {})[run.level]
  $('best').textContent = run.idle ? '' : level(run.level).name + (best ? ', best ' + clock(best) : '')
}

function locker() {
  const mine = recall('locker', { have: [] })
  $('locker').innerHTML = items
    .map((x) =>
      mine.have.includes(x.id)
        ? `<button class="secondary" data-item="${x.id}" aria-pressed="${mine[x.kind] === x.id}">${x.name}</button>`
        : '<button class="secondary" disabled>?</button>',
    )
    .join('')
  for (const b of $('locker').querySelectorAll('[data-item]'))
    b.onclick = () => {
      const { kind, id } = items.find((x) => x.id === b.dataset.item)
      store('locker', { ...mine, [kind]: mine[kind] === id ? null : id })
      b.blur()
      locker()
    }
}
addEventListener('pagehide', () => run && save())

// Move
addEventListener('keydown', (e) => {
  if (!$('lab') || e.defaultPrevented) return
  if (open === 'cards') return $('panel').querySelectorAll('.card')[e.key - 1]?.click()
  if (open === 'menu') return e.code === 'KeyF' && wide()
  if (e.key === 'Escape' && pad?.hasTextFocus()) return document.activeElement.blur()
  if (e.key === 'Escape' && open) return shut()
  if (open || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select')) return
  if (e.code === 'KeyF') return wide()
  if (run.end) return e.code === 'KeyR' && start(run.level)
  if (/^Key[WASD]$/.test(e.code)) {
    keys.add(e.code)
    free()
  }
  const at = e.code === 'KeyE' && close()
  if (!at) return
  e.preventDefault()
  free()
  panel(at)
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => keys.clear())

const middle = (t) => [(t.x + t.w / 2) * T, (t.y + 0.5) * T]
const far = (t) => Math.hypot(middle(t)[0] - run.x, middle(t)[1] - run.y)
const close = () =>
  run.things.filter((t) => t.task && run.done[t.task] === undefined && far(t) < 84).sort((a, b) => far(a) - far(b))[0]

function hits(x, y) {
  for (const a of [x - 14, x + 14])
    for (const b of [y - 8, y + 14]) {
      const [c, d] = [Math.floor(a / T), Math.floor(b / T)]
      const gate = run.gate === 1 && d < 2 && (c === run.door || c === run.door + 1)
      if (run.wall[d]?.[c] && !gate) return true
      if (run.things.some((t) => c >= t.x && c < t.x + t.w && d === t.y)) return true
    }
}
function walk(dt) {
  let dx = keys.has('KeyD') - keys.has('KeyA')
  let dy = keys.has('KeyS') - keys.has('KeyW')
  run.moving = !!(dx || dy)
  if (!run.moving) return
  if (dx) run.face = dx
  const s = (250 * dt) / Math.hypot(dx, dy)
  if (!hits(run.x + dx * s, run.y)) run.x += dx * s
  if (!hits(run.x, run.y + dy * s)) run.y += dy * s
  run.step += dt * 11
}
function frame(view) {
  if (!view.isConnected) {
    if ($('lab')) return
    hold()
    return save()
  }
  const now = performance.now()
  const dt = Math.min(0.04, (now - last) / 1000)
  last = now
  if (!open && !run.end) walk(dt)
  if (!left()) run.gate = Math.min(1, run.gate + dt * 3)
  if (run.gate === 1 && !run.end && run.y < T * 1.5) finish()
  $('watch').textContent = clock(time())
  draw(now)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) confetti(dt)
  requestAnimationFrame(() => frame(view))
}
function finish() {
  hold()
  run.end = true
  const ms = time()
  const all = recall('best', {})
  const best = all[run.level]
  if (!best || ms < best) store('best', { ...all, [run.level]: ms })
  const mine = recall('locker', { have: [] })
  const won = mix(items.filter((x) => !mine.have.includes(x.id)))[0]
  if (won) store('locker', { ...mine, have: [...mine.have, won.id], [won.kind]: won.id })
  save()
  hud()
  locker()
  party(run.x, run.y)
  $('panel').className = 'over'
  $('panel').hidden = false
  $('panel').innerHTML = `<h1>Out in ${clock(ms)}</h1>
    <p>${!best ? 'First time out.' : ms < best ? `New best. The old one was ${clock(best)}.` : `Your best is ${clock(best)}.`}</p>
    <table>${jobsOf()
      .map((t) => `<tr><td>${esc(get(t.task).name)}</td><td class="num">${clock(run.done[t.task])}</td></tr>`)
      .join('')}</table>
    ${won ? `<p class="won">You unlocked: <b>${won.name}</b></p>` : ''}
    <div class="row"><button class="secondary" id="other">Change difficulty</button><button class="primary" id="redo">New room (R)</button></div>`
  $('other').onclick = menu
  $('redo').onclick = () => start(run.level)
}

// Panel
function shut() {
  open = null
  pad?.dispose()
  pad = null
  jobs++
  $('panel').hidden = true
  if (run.base || run.mark) free()
  save()
}
function panel(at) {
  keys.clear()
  open = at
  const task = get(at.task)
  const { bag } = run
  const hint = task.p?.hint
  $('panel').className = 'task'
  $('panel').hidden = false
  $('panel').innerHTML = `<div class="cap"><h2>${esc(task.name)}</h2>${task.rating ? `<span class="hint">${task.rating}</span>` : ''}<span class="tools">
      ${bag.hint && hint ? `<button class="secondary" id="hint">Use hint (${bag.hint})</button>` : ''}
      ${bag.swap ? `<button class="secondary" id="swap">Swap task (${bag.swap})</button>` : ''}
      <button class="secondary" id="shut">Close (Esc)</button></span></div>
    <div class="desk${task.p ? ' real' : ''}">
      <div>${task.p ? statement(task.p) : '<canvas id="view"></canvas><p class="hint" id="data"></p>'}</div>
      <div><div id="tip" class="warn" hidden></div>${task.p ? '' : `<p>${esc(task.goal)}</p>${task.given ? `<code>${esc(task.given)}</code>` : ''}`}
        <div id="hand">Loading the editor…</div>
        <div class="row"><button class="primary" id="go">Run (Ctrl+Enter)</button><p id="said" role="status"></p></div>
        <div id="log" hidden></div></div>
    </div>`
  if (!task.p) {
    const first = run.cases[task.id][0]
    scene(task, [[first.data]], 0)
    $('data').textContent = task.show(first.data)
  }
  if ($('hint'))
    $('hint').onclick = () => {
      bag.hint--
      $('hint').remove()
      $('tip').textContent = hint
      $('tip').hidden = false
      save()
    }
  if ($('swap'))
    $('swap').onclick = () => {
      bag.swap--
      at.task = deal(run.level, at.tier, jobsOf().map((t) => t.task))
      ready(at.task)
      save()
      hud()
      panel(at)
    }
  $('shut').onclick = shut
  $('go').onclick = () => attempt(at, task)
  hand(at, task)
}
async function hand(at, task) {
  pad?.dispose()
  pad = null
  const box = $('hand')
  try {
    await load()
  } catch (e) {
    box.textContent = 'The editor did not load. Reload the page. ' + e.message
    return
  }
  if (!box.isConnected || pad) return
  box.textContent = ''
  const run = () => attempt(at, task)
  pad = edit(box, code(task), { run, change: (text) => keep(task, text) })
  if (code(task) === task.start) {
    const row = pad.getModel().getLineCount() - 1
    pad.setPosition({ lineNumber: row, column: 2 })
  }
  pad.focus()
  look(task)
}
const code = (task) => run.code[task.id]
function keep(task, text) {
  run.code[task.id] = text
  clearTimeout(saving)
  saving = setTimeout(save, 500)
  clearTimeout(typing)
  typing = setTimeout(() => look(task), 400)
}
async function look(task) {
  if (!loaded || checking || !pad || code(task) === task.start) return
  const mine = pad
  const text = code(task)
  checking = true
  const log = await check(task.p ? text : source(task)).catch(() => '')
  checking = false
  if (pad !== mine || !$('hand')) return
  if (text !== code(task)) return look(task)
  mark(pad, log)
}

function scene(task, rows, ms) {
  const mine = (shot = {})
  const view = $('view')
  const sharp = devicePixelRatio || 1
  const [w, h] = [500, 340]
  view.width = w * sharp
  view.height = h * sharp
  const p = view.getContext('2d')
  p.scale(sharp, sharp)
  const start = performance.now()
  return new Promise((done) => {
    const tick = () => {
      if (shot !== mine || !view.isConnected) return done()
      const part = ms ? Math.min(1, (performance.now() - start) / ms) : 0
      p.clearRect(0, 0, w, h)
      rows.forEach(([data, got, name], i) => {
        const high = h / rows.length
        p.save()
        p.translate(0, i * high)
        if (name) text(p, name, w / 2, 12, 13, i ? '#0a7a0a' : '#a32020')
        p.translate(0, name ? 22 : 10)
        task.draw(p, w, high - (name ? 24 : 20), data, got, part)
        p.restore()
      })
      if (part === 1 || !ms) return done()
      requestAnimationFrame(tick)
    }
    tick()
  })
}

// Run
const source = (task) => `#include <bits/stdc++.h>
using namespace std;
${task.given}
#line 1 "code"
${run.code[task.id]}
#line 1 "game"
${task.main}`

async function test(task, made, here) {
  const module = await WebAssembly.compile(made.wasm)
  const all = run.cases[task.id]
  for (const [i, one] of all.entries()) {
    if (!here()) return
    const r = await play(module, task.input(one.data))
    if (r.late) return { i, why: 'Your code never stopped.' }
    if (r.trap === 'depth') return { i, why: 'Your recursion never stopped.' }
    if (r.trap || r.code) return { i, why: 'Your code crashed. It read outside an array or did not return a value.' }
    const got = task.read(r.out.split('@@\n').at(-1))
    if (!task.good(one.data, got)) return { i, got, why: '' }
    if (!i) all.got = got
  }
}
async function mini(task, here) {
  const made = await build(source(task))
  if (!made.wasm) return { log: made.log }
  const job = queue.then(() => test(task, made, here))
  queue = job.catch(() => {})
  return (await job) || {}
}
async function real(task, here) {
  await pull(task.p)
  const job = queue.then(() => judge(task.p, run.code[task.id], (step) => here() && ($('said').textContent = step + '…'), true))
  queue = job.catch(() => {})
  const r = await job
  if (r.verdict === 'CE') return { log: r.log }
  if (!r.first) return {}
  return { i: r.first - 1, total: r.total, row: r.tests[r.first - 1] }
}
async function attempt(at, task) {
  if ($('go').disabled) return
  const mine = ++jobs
  const here = () => mine === jobs && $('said')
  $('go').disabled = true
  $('log').hidden = true
  $('said').className = ''
  $('said').textContent = loaded ? 'Compiling…' : 'Waiting for the compiler…'
  hold()
  let r
  try {
    r = await (task.p ? real : mini)(task, here)
  } catch (e) {
    r = { broke: e.message }
  }
  if (!here()) return
  $('go').disabled = false
  if (r.broke || r.log !== undefined || r.i !== undefined) free()
  if (r.broke) return ($('said').textContent = r.broke)
  if (r.log !== undefined) {
    $('said').className = 'miss'
    $('said').textContent = 'It does not compile.'
    $('log').innerHTML = `<pre>${esc(r.log)}</pre>`
    if (pad) mark(pad, r.log)
    $('log').hidden = false
    return
  }
  if (r.i !== undefined) {
    $('said').className = 'miss'
    task.p ? missed(r) : wrong(task, r)
    if (run.bag.bet) $('said').append(' You lost the bet.')
    run.bag.bet = 0
    return save()
  }
  $('said').className = 'good'
  $('said').textContent = 'Done!'
  if (!task.p) await scene(task, [[run.cases[task.id][0].data, run.cases[task.id].got]], 650)
  if (here()) clear(at)
}
async function wrong(task, miss) {
  const { data, note } = run.cases[task.id][miss.i]
  $('said').innerHTML = `<b>${miss.i ? 'Edge case: ' + note : 'Not yet'}.</b> ${miss.why}`
  $('data').textContent = task.show(data)
  const want = [data, task.solve(data), 'Should be']
  await scene(task, miss.why ? [want] : [[data, miss.got, 'Your code'], want], 700)
}
const words = {
  WA: 'Wrong answer',
  TLE: 'Too slow',
  MLE: 'Too much memory',
  RTE: 'Your code crashed',
}
function missed({ i, total, row }) {
  const long = [row.out, row.answer].some((s) => s.length > 500)
  const note = /unreachable/.test(row.note) ? 'It read outside an array or divided by zero.' : row.v === 'WA' && !long ? '' : row.note
  $('said').innerHTML = `<b>${words[row.v]} on test ${i + 1} of ${total}.</b> ${esc(note)}`
  $('log').innerHTML = `<div class="three">${[
    ['Input', row.input],
    ['Your output', row.out],
    ['Should be', row.answer],
  ]
    .map(([name, s]) => `<div><b>${name}</b><pre>${esc(s.trimEnd())}</pre></div>`)
    .join('')}</div>`
  $('log').hidden = false
}

// Rewards
function clear(at) {
  const { bag } = run
  const size = [10, 20, 30][at.tier]
  store('beaten', [...recall('beaten', []).filter((id) => id !== at.task), at.task])
  const gains = []
  const gain = (ms, why) => {
    run.cut += ms
    gains.push(`<li><b>-${clock(ms)}</b> ${why}</li>`)
  }
  if (bag.half !== null) gain((time() - bag.half) / 2, 'half time')
  if (bag.bet) gain((time() * bag.bet) / 100, 'bet won')
  bag.half = null
  bag.bet = 0
  run.done[at.task] = time()
  party(...middle(at))
  hud()
  if (!left()) {
    gain((time() * size) / 100, 'last task')
    save()
    shut()
    return
  }
  save()
  const useful = cards.filter((c) => c.id !== 'hint' || jobsOf().some((t) => run.done[t.task] === undefined && get(t.task).p?.hint))
  prize = [at, size, gains, mix(useful).slice(0, 3)]
  offer(...prize)
}
function offer(at, size, gains, three) {
  open = 'cards'
  $('panel').hidden = false
  $('panel').className = 'over loot'
  $('panel').innerHTML = `<h1>${esc(get(at.task).name)} cleared</h1>${gains.length ? `<ul>${gains.join('')}</ul>` : ''}
    <p>Pick a reward. The clock is stopped.</p>
    <div class="cards">${three
      .map((c, i) => `<button class="card" data-card="${c.id}"><i>${i + 1}</i><b>${c.name}</b><span>${c.text(size)}</span></button>`)
      .join('')}</div>`
  for (const b of $('panel').querySelectorAll('.card'))
    b.onclick = () => {
      prize = null
      cards.find((c) => c.id === b.dataset.card).take(run, size, time())
      shut()
    }
}
function party(x, y) {
  const colors = ['#fac736', '#286cb6', '#d7463d', '#58b368', '#8a5cc2']
  for (let i = 0; i < 70; i++)
    bits.push({ x, y: y - 30, dx: rnd(-260, 260), dy: rnd(-420, -80), life: rnd(60, 140) / 100, color: colors[i % 5] })
}
function confetti(dt) {
  bits = bits.filter((b) => (b.life -= dt) > 0)
  for (const b of bits) {
    b.dy += 700 * dt
    b.x += b.dx * dt
    b.y += b.dy * dt
    g.globalAlpha = Math.min(1, b.life * 2)
    box(g, b.x, b.y, 8, 8, 2, b.color)
  }
  g.globalAlpha = 1
}

// Draw
function draw(now) {
  g.fillStyle = '#e9eef4'
  g.fillRect(0, 0, W * T, H * T)
  g.fillStyle = '#dfe6ee'
  for (let y = 2; y < H; y++) for (let x = y % 2; x < W; x += 2) g.fillRect(x * T, y * T, T, T)
  walls()
  gate()
  const near = !open && !run.end && close()
  const mine = recall('locker', {})
  const list = run.things.map((t) => [(t.y + 1) * T, () => (t.task ? station(t, now, t === near) : prop(t))])
  list.push([run.y + 16, () => person(now, mine.hat)])
  const pet = trail()
  if (mine.pet) list.push([pet.y + 16, () => wear(g, mine.pet, pet.x, pet.y - (run.moving && !open ? Math.abs(Math.sin(run.step)) * 4 : 0), run.face)])
  for (const [, paint] of list.sort((a, b) => a[0] - b[0])) paint()
  if (near) label(near)
}
function trail() {
  const pet = (run.pet ||= { x: run.x - 30, y: run.y })
  const gap = Math.hypot(run.x - pet.x, run.y - pet.y)
  if (gap > 38) {
    pet.x += ((run.x - pet.x) * (gap - 38)) / gap
    pet.y += ((run.y - pet.y) * (gap - 38)) / gap
  }
  return pet
}
function label(t) {
  const task = get(t.task)
  const s = task.name + (task.rating ? '  ' + task.rating : '')
  g.font = 'bold 14px Arial, sans-serif'
  const w = g.measureText(s).width + 20
  const x = Math.max(w / 2 + 6, Math.min(W * T - w / 2 - 6, middle(t)[0]))
  const y = Math.max(4, t.y * T - 96)
  box(g, x - w / 2, y, w, 24, 6, '#22314a')
  text(g, s, x, y + 13, 14, '#fff')
}
function walls() {
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!run.wall[y][x]) continue
      const face = y === 1 && !run.wall[2][x] ? T : y + 1 < H && !run.wall[y + 1][x] ? 26 : 0
      g.fillStyle = '#254579'
      g.fillRect(x * T, y * T, T, T)
      if (!face) continue
      g.fillStyle = '#7f9cc4'
      g.fillRect(x * T, (y + 1) * T - face, T, face)
      g.fillStyle = '#5f7fab'
      g.fillRect(x * T, (y + 1) * T - 7, T, 7)
      g.fillStyle = 'rgba(37, 69, 121, 0.12)'
      g.fillRect(x * T, (y + 1) * T, T, 9)
    }
}
function gate() {
  const x = run.door * T
  const y = T - 16
  const shift = run.gate * 40
  box(g, x - 6, y - 6, T * 2 + 12, T + 22, 4, '#1b2f52')
  g.fillStyle = '#fff6d6'
  g.fillRect(x, y, T * 2, T + 16)
  g.save()
  g.beginPath()
  g.rect(x, y, T * 2, T + 16)
  g.clip()
  box(g, x - shift, y, T, T + 16, 0, '#c4cedb')
  box(g, x + T + shift, y, T, T + 16, 0, '#c4cedb')
  box(g, x + T - 10 - shift, y + 24, 5, 20, 2, '#5a6a80')
  box(g, x + T + 5 + shift, y + 24, 5, 20, 2, '#5a6a80')
  g.restore()
  box(g, x + T - 26, y - 22, 52, 14, 4, left() ? '#d7463d' : '#2f9e44')
  text(g, left() ? 'LOCKED' : 'EXIT', x + T, y - 15, 10, '#fff')
}
function shade(x, y, w) {
  g.fillStyle = 'rgba(37, 69, 121, 0.14)'
  g.beginPath()
  g.ellipse(x, y, w, 7, 0, 0, 7)
  g.fill()
}
function table(x, y, w, top, side) {
  shade(x + w / 2, y + T - 2, w / 2)
  box(g, x + 3, y + 14, w - 6, T - 16, 5, side)
  box(g, x + 3, y, w - 6, 26, 5, top)
}
function prop({ x, y, w, kind }) {
  x *= T
  y *= T
  if (kind === 'desk') {
    table(x, y, w * T, '#f7f9fb', '#b8c6d6')
    box(g, x + 14, y - 22, 40, 28, 4, '#39495f')
    box(g, x + 18, y - 18, 32, 18, 2, '#7fd0e6')
    box(g, x + 64, y + 6, 18, 12, 2, '#fac736')
  }
  if (kind === 'sink') {
    table(x, y, w * T, '#cfd9e4', '#a3b2c4')
    box(g, x + 24, y + 5, 48, 14, 6, '#7fb6dc')
    box(g, x + 46, y - 10, 5, 18, 2, '#5a6a80')
  }
  if (kind === 'plant') {
    shade(x + 24, y + 44, 16)
    box(g, x + 12, y + 22, 24, 22, 5, '#d7743d')
    for (const [a, b, r] of [
      [14, 12, 11],
      [34, 12, 11],
      [24, 0, 13],
    ]) {
      g.fillStyle = b ? '#3f9b58' : '#58b368'
      g.beginPath()
      g.arc(x + a, y + b, r, 0, 7)
      g.fill()
    }
  }
  if (kind === 'barrel') {
    shade(x + 24, y + 44, 18)
    box(g, x + 8, y - 4, 32, 48, 7, '#fac736')
    box(g, x + 8, y + 8, 32, 5, 0, '#d9a51f')
    box(g, x + 8, y + 28, 32, 5, 0, '#d9a51f')
  }
  if (kind === 'server') {
    shade(x + 24, y + 45, 20)
    box(g, x + 5, y - 30, 38, 74, 4, '#39495f')
    for (let i = 0; i < 4; i++) {
      box(g, x + 10, y - 22 + i * 16, 28, 10, 2, '#22314a')
      box(g, x + 31, y - 19 + i * 16, 4, 4, 2, i % 2 ? '#7fd0e6' : '#58b368')
    }
  }
}
function station(t, now, near) {
  const x = t.x * T
  const y = t.y * T
  const id = t.task
  const done = run.done[id] !== undefined
  if (find(id)) [screen, tank, vault][t.tier](x, y, now, done)
  if (id === 'tubes') {
    table(x, y, 96, '#f7f9fb', '#8fb0d6')
    const high = done ? [10, 16, 22, 28] : [22, 10, 28, 16]
    high.forEach((h, i) => {
      box(g, x + 17 + i * 17, y - 26, 11, 36, 5, '#dfe8f2')
      box(g, x + 17 + i * 17, y + 10 - h, 11, h, 5, ['#d7463d', '#286cb6', '#fac736', '#2f9e44'][done ? (i * 3) % 4 : i])
    })
  }
  if (id === 'goo') {
    if (!done)
      for (const [a, b, r] of [
        [28, 32, 20],
        [52, 24, 22],
        [72, 34, 16],
      ]) {
        g.fillStyle = '#58b368'
        g.beginPath()
        g.ellipse(x + a, y + b, r, r * 0.62, 0, 0, 7)
        g.fill()
      }
    shade(x + 76, y + 42, 14)
    box(g, x + 62, y + 12, 28, 28, 5, '#d7463d')
    box(g, x + 80, y - 30, 5, 46, 2, '#8a5a2b')
  }
  if (id === 'crates') {
    shade(x + 48, y + 45, 44)
    box(g, x + 6, y + 6, 36, 36, 4, '#d9a05b')
    box(g, x + 11, y + 11, 26, 26, 3, '#f4e3c8')
    box(g, x + 48, y + 6, 36, 36, 4, '#d9a05b')
    box(g, x + 53, y + 11, 26, 26, 3, '#f4e3c8')
    const lift = done ? -10 : 0
    box(g, x + 27, y - 28 + lift, 36, 36, 4, '#d9a05b')
    box(g, x + 32, y - 23 + lift, 26, 26, 3, '#f4e3c8')
  }
  const up = y - 52 + (done ? 0 : Math.sin(now / 250) * 3)
  box(g, x + 36, up - 12, 24, 24, 12, done ? '#2f9e44' : '#fac736')
  text(g, done ? '✓' : near ? 'E' : '!', x + 48, up + 1, 15, done ? '#fff' : '#22314a')
}
const glow = ['#fac736', '#f07c16', '#d7463d']
function screen(x, y, now, done) {
  table(x, y, 96, '#f7f9fb', '#8fb0d6')
  box(g, x + 16, y - 34, 64, 42, 5, '#22314a')
  box(g, x + 21, y - 29, 54, 32, 3, done ? '#58b368' : '#16243c')
  if (done) return text(g, 'OK', x + 48, y - 12, 15, '#fff')
  for (let i = 0; i < 4; i++) box(g, x + 25, y - 25 + i * 7, 12 + ((i * 17 + Math.floor(now / 300) * 7) % 32), 3, 1, i % 2 ? '#7fd0e6' : glow[0])
}
function tank(x, y, now, done) {
  shade(x + 48, y + 45, 40)
  box(g, x + 14, y + 26, 68, 18, 5, '#39495f')
  box(g, x + 22, y - 36, 52, 66, 12, '#cfe0ef')
  box(g, x + 26, y - (done ? 28 : 10), 44, done ? 54 : 36, 9, done ? '#58b368' : glow[1])
  for (let i = 0; i < 3; i++) box(g, x + 32 + i * 13, y + 18 - ((now / 30 + i * 11) % 24), 6, 6, 3, 'rgba(255, 255, 255, 0.6)')
  box(g, x + 14, y - 42, 68, 12, 5, '#39495f')
}
function vault(x, y, now, done) {
  shade(x + 48, y + 45, 46)
  box(g, x + 4, y - 38, 88, 82, 6, '#39495f')
  box(g, x + 12, y - 30, 72, 66, 4, '#5a6a80')
  g.save()
  g.translate(x + 48, y + 3)
  g.rotate(done ? 0.8 : Math.sin(now / 900) * 0.25)
  box(g, -20, -20, 40, 40, 20, done ? '#58b368' : glow[2])
  box(g, -26, -3, 52, 6, 3, '#dfe8f2')
  box(g, -3, -26, 6, 52, 3, '#dfe8f2')
  g.restore()
}
function person(now, hat) {
  const { x, y, face } = run
  const swing = run.moving && !open ? Math.sin(run.step) : 0
  const hop = Math.abs(swing) * 3
  shade(x, y + 15, 15)
  g.save()
  g.translate(x, y - hop)
  g.scale(face, 1)
  box(g, -9, 4 + Math.max(0, swing) * -4, 8, 12 + hop, 3, '#39495f')
  box(g, 2, 4 + Math.max(0, -swing) * -4, 8, 12 + hop, 3, '#39495f')
  box(g, -13, -18, 26, 27, 8, '#fff')
  box(g, 1, -16, 3, 22, 1, '#c4cedb')
  box(g, 5, -8, 6, 6, 2, '#286cb6')
  box(g, -15 - swing * 2, -14, 7, 18, 4, '#e6ecf3')
  box(g, -12, -43, 25, 27, 11, '#f0c39c')
  box(g, -14, -46, 27, 13, 7, '#22314a')
  box(g, -14, -42, 8, 14, 4, '#22314a')
  if (Math.floor(now / 90) % 40) {
    box(g, 0, -35, 15, 9, 4, '#fac736')
    box(g, 3, -33, 10, 5, 2, '#bfe6f2')
  } else box(g, 0, -33, 15, 4, 2, '#fac736')
  if (hat) wear(g, hat, 0, -44, 1)
  g.restore()
}
