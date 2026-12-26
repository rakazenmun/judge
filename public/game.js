import { $, query, recall, store } from './ui.js'
import { esc } from './text.js'
import { api, state, find } from './data.js'
import { statement } from './pages.js'
import { home as listed } from './contest.js'
import { build, check, judge, play, pull, warm } from './offline.js'
import { edit, load, mark } from './code.js'
import { minis, box, text, mix } from './tasks.js'
import { cards, items } from './loot.js'
import { decor, eggNames } from './home.js'
import * as studio from './editor.js'
import { bump, goals, life, pay, quests, rank, studied, study } from './progress.js'
import { mover } from './quick.js'
import { blast, deep, meters, power, powers, reach, rush, wait } from './powers.js'
import { above } from './template.js'
import { puzzle as ask } from './puzzle.js'
import { auraName, auras } from './aura.js'
import { hush, muted, setVolume, song, sound, tape, toggle, volume, wake } from './sound.js'
import { aim, body, build as world, carry, check as home, explode, flyBomb, free as fits, grab, hook, move, names, needed, reset, step, tallest, throwBomb, toss, T } from './world.js'
import { badge, burst, celebrate, coats, paint, person, poolTone, redraw, standings, tail, tall, themes, tones, wide } from './scene.js'
import { connect, drop, send } from './team.js'

const keys = new Set()
let run, g, last, loaded, open, shot, saving, prize, pad, typing, checking
let jobs = 0
let w, me, held, cam, extra
let flash = 0
let release = false
let hunt, clip, opened
let toasts = []
let typed = []
let eye = 0
let draft
let seen, typedCode, spinning
let buddy, ranks, spans, wasOpen, wasDown, target
let pushed, told, looks, drawn, shown
let slow = 0
let grade = 0
const widths = [1536, 1152, 864]
const still = matchMedia('(prefers-reduced-motion: reduce)')
let size = 1
let veiled = -9999
let pops = []
let team, sent, lost, news
let shake = 0
const peers = new Map()
let queue = Promise.resolve()

// Levels
const levels = [
  { id: 'easy', name: 'Easy', from: 0, to: 800, note: 'quick ones, 800 and under' },
  { id: 'medium', name: 'Medium', from: 801, to: 1200, note: 'rated 900 to 1200' },
  { id: 'hard', name: 'Hard', from: 1201, to: 9999, note: 'rated 1300 and up' },
  { id: 'mixed', name: 'Mixed', from: 0, to: 9999, note: 'easy room, medium room, hard room' },
]
const modes = [
  { id: 'power', name: 'Power run', note: 'how deep can you get in 5 minutes?' },
  { id: 'escape', name: 'Escape', note: '3 rooms, code and platforming' },
  { id: 'endless', name: 'Endless', note: 'most rooms in 20 minutes' },
  { id: 'jump', name: 'Platforming', note: 'no code at all' },
  { id: 'code', name: 'Code only', note: 'no platforming at all' },
  { id: 'clean', name: 'No falls', note: 'fall and you restart the room' },
  { id: 'weird', name: 'Weird rules', note: 'every room breaks one rule' },
]
const crews = [
  { id: 'coop', name: 'Co-op', note: 'escape together' },
  { id: 'race', name: 'Race', note: 'player vs player' },
  { id: 'relay', name: 'Relay', note: 'take turns coding' },
  { id: 'hide', name: 'Hide and seek', note: 'turn into a crate' },
]
const rules = { ice: 'Every floor is ice', tiny: 'You are tiny', flip: 'The room is upside down', moon: 'Low gravity', dark: 'Lights out' }
const limit = 1200000
const dive = 300000
const level = (id) => levels.find((x) => x.id === id)

// Tasks
let bank
const blankCode = '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\t\n}'
function get(id) {
  const own = minis.find((t) => t.id === id) || bank.get(id)
  if (own?.main) return { ...own, start: above(recall('template', ''), own.start) }
  if (own) return own
  const p = find(id)
  return p && { id, name: p.name, rating: p.rating, start: recall('template', '') || blankCode, p }
}
function pool(id) {
  if (id === 'mixed') return levels.slice(0, 3).map((x) => pool(x.id).flat())
  const { from, to } = level(id)
  const all = [...minis, ...state.problems.filter((p) => !p.held && !listed(p.code))]
    .map((t) => [t.rating || 800, t.id || t.code])
    .filter((x) => x[0] >= from && x[0] <= to)
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1])
  const third = Math.ceil(all.length / 3)
  return [0, 1, 2].map((i) => all.slice(i * third, (i + 1) * third))
}
function deal(id, tier, not) {
  const luck = Math.random()
  if (luck < 0.45) return bank.code(id, tier, not)
  if (luck < 0.75) return bank.small(id, tier, not)
  const beaten = recall('beaten', [])
  const all = pool(id)[tier % 3].filter((id) => !not.includes(id))
  const left = all.filter((id) => !beaten.includes(id) && !state.me.solved[id])
  return bank.fresh(left.length ? left : all, not)
}

// Room
const rooms = 3
const skin = () => run.rooms[run.at].look ?? run.at % themes.length
const theme = () => themes[skin()]
const watching = () => team?.id === 0
const atHome = () => run.mode === 'home'
const editing = () => run.mode === 'edit'
const custom = () => run.mode === 'own'
const diving = () => run.mode === 'power'
const left = () => Math.max(0, dive + run.more - time())
const dig = (id, at, before, kit = {}) => deep(at, before, kit, (big, tier, ids) => (big ? bank.code : bank.small)(id, tier, ids))
const bestKey = (id, mode = recall('mode', 'power')) => (mode === 'escape' ? '' : mode + '.') + id
function short(id, mode) {
  const ids = []
  const bag = mix(names)
  const skins = mix([0, 1, 2, 3, 4, 5])
  return [0, 1, 2].map((tier) => {
    const look = skins[tier]
    if (mode === 'jump') return { look, parts: ['start', ...bag.splice(-6), 'exit'], jobs: [] }
    const jobs = [0, 1, 2].map((hall) => {
      ids.push(hall === 1 ? bank.small(id, tier, ids) : deal(id, tier, ids))
      return { task: ids.at(-1), tier, hall }
    })
    return { look, parts: ['start', 'hall', 'lock', 'hall', 'lock', 'hall', 'lock', 'exit'], jobs }
  })
}
function plan(id, many = 1) {
  const ids = []
  const bag = mix(names)
  const each = Math.min(3, Math.ceil(many / 3))
  const secret = Math.floor(Math.random() * 3)
  const fork = (secret + 1 + Math.floor(Math.random() * 2)) % 3
  const movers = mix(['pillars', 'planks', 'pumps']).with(Math.floor(Math.random() * 3), '')
  const skins = mix([0, 1, 2, 3, 4, 5])
  return [0, 1, 2].map((tier) => {
    const look = skins[tier]
    const halls = tier < 2 ? 2 : 3
    const jobs = Array.from({ length: halls * each }, (_, i) => {
      const small = i % each === each - 1 && Math.floor(i / each) === halls - 2
      ids.push(small ? bank.small(id, tier, ids) : deal(id, tier, ids))
      return { task: ids.at(-1), tier, hall: Math.floor(i / each) }
    })
    if (bag.length < 5) bag.push(...mix(names))
    const five = bag.splice(-5)
    if (movers[tier]) five[halls === 3 ? 2 : 0] = movers[tier]
    if (tier === fork) five[halls === 3 ? 0 : 2] = 'fork'
    if (tier === secret) five[halls === 3 ? 0 : 2] = 'secret'
    const parts = ['start']
    five.forEach((name, i) => {
      const hall = halls === 3 ? i < 4 && i !== 2 : i === 1 || i === 3
      const lock = halls === 3 ? i > 0 && i !== 3 : i === 2 || i === 4
      parts.push(name)
      if (many > 1 && lock) parts.push('lock')
      if (hall) parts.push('hall')
      if (many === 1 && hall) parts.push('lock')
    })
    parts.forEach((name, part) => {
      const add = (task, more) => {
        ids.push(task)
        jobs.push({ task, tier, hall: 9, part, ...more })
      }
      if (movers.includes(name)) add(bank.fresh(mover(name), ids))
      if (name === 'fork') {
        add(deal(id, 0, ids), { pair: 1 })
        add(deal(id, 2, ids), { pair: 1 })
      }
      if (name === 'secret') add(deal({ easy: 'medium', medium: 'hard' }[id] || 'hard', 0, ids), { extra: true })
    })
    return { look, parts: [...parts, 'exit'], jobs }
  })
}
function shell(id, list, idle) {
  run = {
    level: id,
    idle,
    rooms: list,
    hot: recall('hot', true),
    gems: 0,
    base: 0,
    cut: 0,
    more: 0,
    kit: {},
    done: {},
    code: {},
    cases: {},
    miss: {},
    bag: { hint: 0, swap: 0, bet: 0, half: null },
  }
  for (const t of every()) ready(t.task)
  prize = null
  enter(0)
}
function enter(at, pulled = {}, got = {}, part = 0) {
  Object.assign(run, { at, pulled, got, part, sent: null, falls: 0 })
  veiled = performance.now()
  if (!run.idle && !run.rooms[at].jobs[0]?.gift) bank.saw(run.rooms[at].jobs.map((j) => j.task))
  raise()
}
function raise() {
  const room = run.rooms[run.at]
  w = world(room)
  Object.assign(w, { pulled: run.pulled, got: run.got, done: run.done })
  for (const s of w.shows) {
    const task = get(s.job.task)
    if (task.tall) s.tall = task.tall
    if (run.done[s.job.task] !== undefined) act(s.job, task.solve(task.cases()[0].data))
  }
  const sum = [...room.parts.join('')].reduce((s, c) => s + c.charCodeAt(0), 0)
  const nook = room.parts.length > 2 && w.parts[1 + (sum % (room.parts.length - 2))]
  w.egg = nook && (nook.x + 0.55) * T
  me = body(w, 0, 0, run.hot)
  me.head = recall('head', false)
  me.part = run.part
  me.kit = run.kit || {}
  me.shields = me.kit.shield || 0
  if (room.jobs[0]?.gift) {
    w.free = true
    w.pace = rush(run.at, me.kit)
    lock()
  }
  w.bombs = []
  home(w, me)
  held = buddy = null
  wasOpen = wasDown = null
  extra = 0
  cam = Math.max(0, me.x - wide / 2)
}
function act(job, got) {
  const s = w.shows.find((x) => x.job === job)
  if (s) Object.assign(s, get(job.task).act(String(got)))
}
function fresh(id, idle) {
  const mode = idle ? 'escape' : recall('mode', 'power')
  const list = mode === 'power' ? [dig(id, 0)] : ['jump', 'code'].includes(mode) ? short(id, mode) : plan(id)
  if (mode === 'weird') {
    const all = mix(Object.keys(rules))
    for (const x of list) x.rule = all.pop()
  }
  shell(id, list, idle)
  run.mode = mode
  save()
}
function ready(id) {
  const task = get(id)
  run.code[id] = task.start
  if (task.cases) run.cases[id] = task.cases()
}
const jobsOf = () => run.rooms[run.at].jobs
const every = () => run.rooms.flatMap((x) => x.jobs)
const rest = () => run.rooms.flatMap((x) => needed(x.jobs, run.done)).filter((t) => !get(t.task).small)
function save() {
  if (run.idle || atHome() || editing() || custom()) return
  if (team) return store('draft', { team: team.code, code: run.code })
  store('run', run.end ? null : { ...run, base: spent(), mark: 0 })
}
function back() {
  run = recall('run', null)
  if (!run?.rooms?.[0].parts || !every().every((t) => get(t.task))) return fresh('mixed', true)
  raise()
}

// Clock
const spent = () => (run.zero ? run.over || performance.now() - run.zero : run.base + (run.mark ? performance.now() - run.mark : 0))
const time = () => Math.max(0, spent() - run.cut)
const clock = (ms) => `${Math.floor(ms / 60000)}:${((ms / 1000) % 60).toFixed(1).padStart(4, '0')}`
function hold() {
  if (run.zero) return
  run.base = spent()
  run.mark = 0
}
const free = () => run.zero || (diving() && open) || (run.mark ||= performance.now())

// Page
export async function game() {
  bank ??= await import('./bank.js')
  if (!run) back()
  if (!$('lab')) open = 'menu'
  return {
    title: 'Game',
    html: `<section class="box" id="arena">
      <div class="cap"><h2>Get out of the lab</h2><span id="todo"></span><span id="best" class="hint"></span><b id="points"></b><b id="watch"></b>
      <button class="secondary" id="stop">Menu</button><button class="secondary" id="full">Fullscreen (F)</button></div>
      <div id="tools" hidden></div>
      <div id="stage"><canvas id="lab"></canvas><div id="shelf" hidden></div><div id="panel" hidden></div></div>
    </section>
    <div class="row"><p class="hint">Move with WASD or the arrow keys. Jump off walls too. Shift or Q dashes. E uses terminals and levers and picks up crates and friends. E also grapples and turns mirrors. X throws a bomb once you have that power. With a crate, E places it when you stand still and throws it when you move. 1 to 6 are emotes. R goes back to the last door. C records a clip. M turns sound off.</p>
    <span class="hint" id="load"></span></div>
    <section class="box"><div class="cap"><h2>Locker</h2><span class="hint">Click to wear. Every escape unlocks something new. Aura points unlock auras, each with a Fire and a Water version.</span></div><div class="in" id="locker"></div></section>
    <section class="box"><div class="cap"><h2>Progress</h2><span class="hint" id="next"></span></div><div class="in" id="journal"></div></section>`,
    ready() {
      const view = $('lab')
      g = view.getContext('2d', { alpha: false })
      shown = null
      fit()
      $('stop').onclick = menu
      $('full').onclick = full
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
      locker()
      journal()
      hud()
      const code = query('room')
      if (!team && code && recall('team', '') === code) link({ t: 'join', watch: recall('watch', false), code })
      if (location.hash.startsWith('#level=')) {
        const text = location.hash.slice(7)
        history.replaceState(null, '', '/game')
        studio.unpack(text).then((level) => enjoy(level), () => menu())
      }
      if (open === 'menu') menu()
      else if (open === 'levels') library()
      else if (editing()) design(studio.drafts()[0])
      else if (open === 'cards') offer(...prize)
      else if (open === 'settings') setup()
      else if (open) {
        jobs++
        free()
        panel(open)
      }
      if (atHome() && !open) shelf()
      requestAnimationFrame(() => frame(view))
    },
  }
}
function fit() {
  const view = $('lab')
  if (!view) return
  view.width = Math.min(widths[grade], Math.round(view.clientWidth * (devicePixelRatio || 1)))
  view.height = view.width / 2
  size = view.width / wide
}
addEventListener('resize', fit)
async function full() {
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
const title = () => recall('name', '') || state.user?.name || ''
const kinds = ['hat', 'pet', 'suit', 'trail', 'door', 'aura']
const dress = () => {
  const mine = recall('locker', {})
  return Object.fromEntries(kinds.map((k) => [k, mine[k]]))
}
const suits = () => `<div class="suits" role="radiogroup" aria-label="Your suit"><b>Your suit</b>
  <button type="button" data-hot="1" role="radio" aria-checked="${recall('hot', true)}">Fire<span>lava is safe</span></button>
  <button type="button" data-hot="" role="radio" aria-checked="${!recall('hot', true)}">Water<span>water is safe</span></button></div>`
function pickSuit() {
  for (const b of $('panel').querySelectorAll('[data-hot]'))
    b.onclick = () => {
      const hot = !!b.dataset.hot
      store('hot', hot)
      run.hot = me.hot = hot
      for (const x of $('panel').querySelectorAll('[data-hot]')) x.setAttribute('aria-checked', x === b)
      send({ t: 'hot', hot })
      sound('button')
      locker()
      save()
    }
}
const picker = (list, name, on, off) =>
  `<div class="modes">${list.map((x) => `<label><input type="radio" name="${name}" value="${x.id}" ${x.id === on ? 'checked' : ''} ${off ? 'disabled' : ''}><b>${x.name}</b><span>${x.note}</span></label>`).join('')}</div>`
const record = (id) => {
  const best = recall('best3', {})[bestKey(id)]
  return !best ? 'No run yet' : ['power', 'endless'].includes(recall('mode', 'power')) ? `Best ${best} rooms` : 'Best ' + clock(best)
}
const choice = (id) =>
  levels
    .map(
      (x) => `<label><input type="radio" name="level" value="${x.id}" ${x.id === id ? 'checked' : ''}>
      <b>${x.name}</b><span>${x.note}</span><span>${team ? '' : record(x.id)}</span></label>`,
    )
    .join('')
function menu() {
  jobs++
  pad?.dispose()
  pad = null
  keys.clear()
  hold()
  save()
  open = 'menu'
  if (atHome() || custom()) {
    if (custom() && draft) return design(draft)
    run = null
    back()
  }
  $('shelf').hidden = $('tools').hidden = true
  locker()
  journal()
  $('stop').blur()
  $('panel').className = 'over menu'
  $('panel').hidden = false
  hud()
  if (team) return lobby()
  const going = !run.idle && !run.end
  $('panel').innerHTML = `<h1>Lab escape</h1>
    <p>${recall('mode', 'power') === 'power' ? 'Every door is open. Solve a terminal only if you want its power. The clock stops while you solve.' : 'Jump, dash and carry crates. Solve problems to open the locked doors. Get out as fast as you can.'}</p>
    ${suits()}
    <form>${picker(modes, 'mode', recall('mode', 'power'))}<div class="levels">${choice(recall('level', 'easy'))}</div>
    <div class="row">${going ? `<button type="button" class="secondary" id="resume">Continue ${modes.find((x) => x.id === run.mode)?.name || 'Escape'}, ${level(run.level).name}, room ${run.at + 1} (${diving() ? clock(left()) + ' left' : clock(time())})</button>` : ''}
    <button type="button" class="secondary" id="build">Levels</button>
    <button type="button" class="secondary" id="mine">My room</button>
    <button type="button" class="secondary" id="setup">Settings</button>
    <button class="primary">${going ? 'Start new' : 'Start'}</button></div></form>
    <form id="group"><b>Play with friends</b>
      <input id="name" placeholder="Your name" aria-label="Your name" maxlength="16" value="${esc(title())}">
      <button type="button" class="secondary" id="make">Create a team</button>
      <input id="code" placeholder="Room code" aria-label="Room code" maxlength="4" value="${esc(typedCode ?? (query('room') || recall('team', '')))}">
      <button class="secondary">Join</button><button type="button" class="secondary" id="watcher">Watch</button></form>
    <p id="sorry" class="bad" role="status">${lost || ''}</p>`
  lost = ''
  pickSuit()
  $('setup').onclick = setup
  const form = $('panel').querySelector('form')
  form.onchange = (e) => {
    store(e.target.name, e.target.value)
    menu()
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    start(new FormData(form).get('level'))
  }
  ;(query('room') ? $('name') : form.querySelector('.primary')).focus()
  $('name').oninput = (e) => store('name', e.target.value.trim())
  $('code').oninput = (e) => (typedCode = e.target.value)
  $('mine').onclick = visit
  $('build').onclick = library
  $('watcher').onclick = () => $('code').value.trim() && link({ t: 'join', watch: true, code: $('code').value.trim().toUpperCase() })
  $('make').onclick = () => {
    store('level', new FormData(form).get('level'))
    link({ t: 'make', level: recall('level', 'easy') })
  }
  $('group').onsubmit = (e) => {
    e.preventDefault()
    if ($('code').value.trim()) join($('code').value.trim().toUpperCase())
  }
  if (going)
    $('resume').onclick = () => {
      open = null
      $('panel').hidden = true
      if (prize) offer(...prize)
    }
}

// Team
function jump(part) {
  me.part = part
  home(w, me)
}
function put(i, m) {
  const c = w.crates[i]
  if (m.from === team.id) return
  if (m.by) {
    if (held === c && m.by !== team.id) hands()
    return (c.held = m.by)
  }
  if (held === c) hands()
  reset(c)
  if (m.x !== undefined) Object.assign(c, { x: m.x, y: m.y, vx: m.vx, vy: m.vy })
}
function link(first) {
  if ($('name')) store('name', $('name').value.trim())
  if ($('sorry')) $('sorry').textContent = 'Connecting…'
  connect({ ...first, name: title(), look: dress(), hot: recall('hot', true) }, heard)
}
const join = (code) => link({ t: 'join', code })
function lobby() {
  const boss = team.host === team.id
  const playing = run.zero && !run.end
  $('panel').innerHTML = `<h1>Room code <span class="code">${team.code}</span></h1>
    <p>Friends open the Game page and type this code. <button type="button" class="link" id="share">Copy link</button></p>
    <ul class="crew">${(team.players || [])
      .map((p) => `<li><i style="background:${coats[p.color]}"></i>${esc(p.name)}${p.id === team.id ? ' (you)' : ''}${p.id === team.host ? ', host' : ''} <span class="${p.hot ? 'fire' : 'water'}">${p.hot ? 'Fire' : 'Water'}</span></li>`)
      .join('')}</ul>
    ${suits()}
    <form>${playing ? '' : picker(crews, 'mode', team.mode, !boss)}
    ${playing ? '' : boss ? `<div class="levels">${choice(team.level)}</div>` : `<p>Difficulty: <b>${level(team.level)?.name || ''}</b>. Waiting for the host to start.</p>`}
    <div class="row"><button type="button" class="secondary" id="quit">Leave the team</button>
    <button type="button" class="secondary" id="setup">Settings</button>
    ${playing ? '<button class="primary">Back to the game</button>' : boss ? `<button class="primary">Start with ${team.players?.length || 1}</button>` : ''}</div>
    <p class="hint">${team.players?.length || 1} of 8 players. The clock does not stop while you code.</p></form>`
  $('share').onclick = async () => {
    await navigator.clipboard.writeText(location.origin + '/game?room=' + team.code)
    $('share').textContent = 'Copied'
  }
  $('quit').onclick = quit
  $('setup').onclick = setup
  pickSuit()
  const form = $('panel').querySelector('form')
  form.onchange = (e) => send({ t: e.target.name, [e.target.name]: e.target.value })
  form.onsubmit = (e) => {
    e.preventDefault()
    if (playing) {
      open = null
      $('panel').hidden = true
      return hud()
    }
    send({ t: 'start', run: { level: team.level, rooms: team.mode === 'hide' ? short(team.level, 'jump') : plan(team.level, team.mode === 'race' ? 1 : team.players.length) } })
  }
}
function quit(text) {
  drop()
  team = null
  peers.clear()
  store('team', '')
  history.replaceState(null, '', '/game')
  lost = typeof text === 'string' ? text : ''
  run = null
  back()
  menu()
}
const talk = {
  in(m) {
    team = { code: m.code, id: m.id, tries: 0 }
    store('team', m.code)
    store('watch', m.id === 0)
    history.replaceState(null, '', '/game?room=' + m.code)
  },
  team(m) {
    Object.assign(team, { host: m.host, level: m.level, mode: m.mode, players: m.players })
    for (const id of peers.keys()) if (!m.players.some((p) => p.id === id)) peers.delete(id)
    for (const p of m.players)
      if (p.id !== team.id) peers.set(p.id, Object.assign(peers.get(p.id) || body(w, undefined, 0), p))
    if (open === 'menu') menu()
    else hud()
  },
  run(m) {
    jobs++
    ranks = hunt = null
    me.mask = false
    for (const p of peers.values()) p.mask = false
    team.turn = m.turn
    team.mode = m.mode
    shell(m.run.level, m.run.rooms)
    spans = m.mode === 'race' && m.run.rooms.map((x) => world(x).wide * T)
    run.zero = performance.now() - m.ms
    run.done = m.done
    run.by = m.by
    const old = recall('draft', {})
    if (old.team === team.code) for (const id in run.code) run.code[id] = old.code[id] ?? run.code[id]
    enter(m.at, m.pulled, m.got)
    if (m.mode !== 'race' && (m.at || m.ms > 4000)) jump(m.part)
    for (const [i, c] of Object.entries(m.crates)) put(i, c)
    for (const p of peers.values()) p.x = undefined
    leave()
    if (m.over) finish(m.ms, true, m.place)
  },
  pos(m) {
    for (const [id, [x, y, face, state, part, room]] of Object.entries(m.p)) {
      const p = peers.get(Number(id))
      if (!p) continue
      if (p.x === undefined || Math.hypot(p.x - x, p.y - y) > 260) Object.assign(p, { x, y })
      Object.assign(p, { tx: x, ty: y, face, part, moving: !!(state & 1), busy: !!(state & 2), ground: !(state & 4), gone: !!(state & 8), dash: !!(state & 16), up: !!(state & 32), small: !!(state & 64), low: !!(state & 128), brake: !!(state & 128), hang: !!(state & 256), room, apart: room !== run.at })
    }
  },
  pull(m) {
    if (m.from === team.id) return
    w.pulled[m.x] = m.on
  },
  gem(m) {
    if (w.got[m.i]) return
    w.got[m.i] = true
    const at = w.gems[m.i]
    burst((at.x + 0.5) * T, (at.y + 0.5) * T, ['#ff66f0', '#ffd0fb'], 14)
  },
  crate: (m) => put(m.i, m),
  race(m) {
    ranks = m.list
    if (run.end) results()
  },
  turn(m) {
    team.turn = m.id
    if (m.id === team.id) pop('Your turn to code', me.x, me.y - 120, '#5dff8f', 24)
    hud()
  },
  hunt(m) {
    const fresh = hunt?.seekers.length !== m.seekers.length
    hunt = { ...m, at: performance.now() }
    if (fresh && m.seekers.includes(team.id) && m.ready <= 0) {
      me.mask = false
      pop('You got found. Now you seek!', me.x, me.y - 110, '#ff8b3d', 22)
      sound('miss')
    }
  },
  mask(m) {
    const p = m.id === team.id ? me : peers.get(m.id)
    if (p) p.mask = m.on
    burst(p.x, p.y - 20, ['#d9a05b', '#ffe0a0'], 16)
  },
  emote(m) {
    if (m.id !== team.id && peers.has(m.id)) feel(peers.get(m.id), m.n)
  },
  lift(m) {
    if (m.by === team.id) {
      buddy = peers.get(m.id)
      Object.assign(me, { high: tallest * 2 })
    }
    if (m.id !== team.id) return
    letGo()
    me.by = m.by
    sound('grab')
    pop('Jump to get free', me.x, me.y - 120, '#ffffff', 16)
  },
  fling(m) {
    if (buddy?.id === m.id) {
      buddy = null
      hands()
    }
    if (m.id !== team.id) return
    const spot = { ...me, x: m.x, y: m.y }
    if (fits(w, spot)) Object.assign(me, { x: m.x, y: m.y })
    Object.assign(me, { by: null, vx: m.vx, vy: m.vy, lock: 0.45, ground: false, on: null, dashes: 1 })
    sound('toss')
  },
  done(m) {
    run.done[m.task] = m.ms
    run.by[m.task] = m.name
    const at = jobsOf().find((t) => t.task === m.task)
    if (at) party(...middle(at))
    if (at && get(m.task).act) act(at, get(m.task).solve(get(m.task).cases()[0].data))
    const by = m.id === team.id ? looks : peers.get(m.id)?.look
    run.opener = by?.door
    if (m.id !== team.id) {
      sound('solve')
      pop(get(m.task).name + ' solved by ' + m.name, me.x, me.y - 110, '#5dff8f', 20)
      if (open?.task === m.task) shut()
    }
    hud()
  },
  room(m) {
    enter(m.at)
    for (const p of peers.values()) p.x = undefined
    leave()
  },
  end: (m) => finish(m.ms, false, m.place),
  lobby() {
    run = null
    back()
    menu()
  },
  no: (m) => quit(m.text),
  lost() {
    if (!team || team.tries >= 6) return quit(team ? 'The connection was lost.' : 'Could not connect. Try again.')
    const { code } = team
    team.tries++
    setTimeout(() => team?.code === code && $('lab') && connect({ t: 'join', watch: recall('watch', false), code, name: title(), look: dress(), hot: recall('hot', true) }, heard), 1500)
  },
}
function heard(m) {
  if ($('lab')) talk[m.t](m)
}
function leave() {
  open = null
  pad?.dispose()
  pad = null
  jobs++
  $('panel').hidden = true
  hud()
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
  const more = needed(jobsOf(), run.done).length
  const turn = team?.mode === 'relay' && team.players?.find((p) => p.id === team.turn)?.name
  $('todo').textContent = team?.mode === 'hide' ? 'Hide and seek' : turn ? `${turn} codes next. ${more} left` : more ? `${more} ${more === 1 ? 'terminal' : 'terminals'} left in this room` : 'The exit is open'
  const { points = 0, streak = 0 } = recall('aura', {})
  if (diving()) $('todo').textContent = jobsOf().some((j) => run.done[j.task] !== undefined) ? 'Run!' : 'Pick one power, or just run'
  if (atHome()) $('todo').textContent = 'My room'
  if (editing()) $('todo').textContent = 'Level editor'
  if (custom() && !more) $('todo').textContent = run.rooms[0].own.name
  if (watching()) $('todo').textContent = `Watching ${star()?.name || 'nobody yet'}. Left and right switch`
  const { at, name } = rank()
  $('points').textContent = `Level ${at} ${name}, ` + points + ' aura' + (streak > 1 ? ', ' + streak + ' streak' : '')
  $('best').textContent = run.idle || atHome() || editing() || custom() ? '' : `Room ${run.at + 1}${run.mode === 'endless' || diving() ? '' : ' of ' + rooms}, ${level(run.level).name}`
}

function locker() {
  const mine = (looks = { have: [], ...recall('locker', {}) })
  const old = ['spark', 'flame', 'storm', 'void', 'galaxy', 'golden'].indexOf(mine.aura)
  if (old >= 0) {
    mine.aura = old + 1 + ''
    store('locker', mine)
  }
  const { top = 0 } = recall('aura', {})
  const hot = recall('hot', true)
  const all = [
    ...items.map((x) => ({ ...x, open: mine.have.includes(x.id), shut: '?' })),
    ...auras.map((x) => ({ ...x, kind: 'aura', name: auraName(x.id, hot), open: top >= x.need, shut: `${auraName(x.id, hot)} at ${x.need}` })),
  ]
  const heads = { hat: 'Hats', pet: 'Pets', suit: 'Suits', trail: 'Trails', door: 'Door effects', aura: hot ? 'Fire auras' : 'Water auras' }
  const { wallet } = life()
  const helps = { duck: 'one free hint in every room', robot: 'pulls in gems', cat: 'one fall per room does not count', cow: '10% more aura', slime: 'gems count twice' }
  const till = `<div><b>${wallet} gems</b><button class="secondary" id="box" ${wallet < boxCost ? 'disabled' : ''}>Open a box, ${boxCost} gems</button><span id="got" role="status"></span></div>`
  $('locker').innerHTML = till + kinds
    .map(
      (kind) => `<div><b>${heads[kind]}</b>${all
        .filter((x) => x.kind === kind)
        .map((x) =>
          x.open
            ? `<button class="secondary" data-item="${x.id}" aria-pressed="${mine[kind] === x.id}">${x.name}${helps[x.id] ? `<span class="hint"> ${helps[x.id]}</span>` : ''}</button>`
            : `<button class="secondary" disabled>${x.shut}</button>`,
        )
        .join('')}</div>`,
    )
    .join('')
  $('box').onclick = unbox
  for (const b of $('locker').querySelectorAll('[data-item]'))
    b.onclick = () => {
      const { kind, id } = all.find((x) => x.id === b.dataset.item)
      store('locker', { ...mine, [kind]: mine[kind] === id ? null : id })
      send({ t: 'look', look: dress() })
      sound('button')
      b.blur()
      locker()
    }
}
addEventListener('pagehide', () => run && save())

// Boxes
const boxCost = 15
function unbox() {
  const mine = { have: [], ...recall('locker', {}) }
  const won = mix(items.filter((x) => !mine.have.includes(x.id)))[0]
  if (spinning || !pay(boxCost)) return
  spinning = true
  if (won) store('locker', { ...mine, have: [...mine.have, won.id], [won.kind]: won.id })
  else addAura(100)
  const names = items.map((x) => x.name)
  let i = 0
  $('box').disabled = true
  const spin = setInterval(() => {
    if ($('got')) $('got').textContent = mix(names)[0]
    sound('button')
    if (++i < 14) return
    clearInterval(spin)
    spinning = false
    send({ t: 'look', look: dress() })
    if (!$('got')) return
    sound('unlock')
    locker()
    $('got').textContent = won ? `You got ${won.name} (${won.kind === 'door' ? 'door effect' : won.kind})!` : 'You own everything. +100 aura!'
  }, 80)
}

// Progress
function journal() {
  if (!$('journal')) return
  const { at, name, part, left } = rank()
  const mine = life()
  const got = goals.filter((x) => (mine[x[3]] || 0) >= x[4])
  const rows = studied()
  $('next').textContent = `${left} aura to level ${at + 1}`
  $('journal').innerHTML = `<div><b>Level ${at}</b> ${name}<div class="bar"><i style="width:${part * 100}%"></i></div></div>
    <h3>Today's quests</h3><ul class="quests">${quests()
      .map((q) => `<li class="${q.done ? 'good' : ''}">${q.name} <span class="hint">${q.had} of ${q.need}, ${q.pay} gems</span></li>`)
      .join('')}</ul>
    <h3>Achievements, ${got.length} of ${goals.length}</h3><div class="goals">${goals
      .map((x) => `<div class="${got.includes(x) ? 'got' : ''}"><b>${x[1]}</b><span>${x[2]}</span><span>${Math.min(x[4], mine[x[3]] || 0)} of ${x[4]}</span></div>`)
      .join('')}</div>
    <h3>Your topics, weakest first</h3>${
      rows.length
        ? `<div class="wide"><table><thead><tr><th>Topic</th><th class="num">Solved</th><th class="num">First try</th><th class="num">Average time</th></tr></thead><tbody>${rows
            .map((x) => `<tr><td>${esc(x.name)}</td><td class="num">${x.n}</td><td class="num">${Math.round(x.clean * 100)}%</td><td class="num">${clock(x.ms)}</td></tr>`)
            .join('')}</tbody></table></div>`
        : '<p class="hint">Solve a terminal and it shows up here.</p>'
    }`
}
function toast(now) {
  const t = toasts[0]
  if (!t) return
  t.at ||= now
  const k = (now - t.at) / 3200
  if (k > 1) return toasts.shift()
  const x = wide - 318 + Math.max(0, 1 - k * 9) * 340 + Math.max(0, k * 9 - 8) * 340
  g.fillStyle = 'rgba(6, 10, 24, 0.92)'
  g.beginPath()
  g.roundRect(x, 60, 304, 56, 10)
  g.fill()
  g.fillStyle = '#ffd23f'
  g.fillRect(x, 70, 4, 36)
  text(g, t.title, x + 152, 77, 13, '#ffd23f')
  text(g, t.name, x + 152, 98, t.name.length > 32 ? 12 : 16, '#ffffff')
}

// Clips
function film() {
  if (clip) return clip.rec.stop()
  const high = recall('tall', true)
  const view = Object.assign(document.createElement('canvas'), high ? { width: 720, height: 1280 } : { width: 1280, height: 640 })
  const p = view.getContext('2d')
  const stream = view.captureStream(30)
  for (const x of tape()?.getAudioTracks() || []) stream.addTrack(x)
  const type = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm'].find((x) => MediaRecorder.isTypeSupported(x))
  const parts = []
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8e6 })
  rec.ondataavailable = (e) => parts.push(e.data)
  rec.onstop = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(parts, { type }))
    a.download = 'lab-escape.' + (type.includes('mp4') ? 'mp4' : 'webm')
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 60000)
    clip = null
    toasts.push({ title: 'Clip saved', name: a.download })
  }
  clip = { rec, view, p, high, from: performance.now() }
  shoot()
  rec.start()
}
function shoot() {
  const { p, view, high, from, rec } = clip
  const long = high ? (tall * 9) / 16 : wide
  const x = high ? Math.max(0, Math.min(wide - long, me.x - cam - long / 2)) : 0
  p.drawImage($('lab'), x * size, 0, long * size, tall * size, 0, 0, view.width, view.height)
  g.fillStyle = '#ff3b4e'
  g.beginPath()
  g.arc(wide - 26, 24, 8 + Math.sin(performance.now() / 200) * 1.5, 0, 7)
  g.fill()
  if (performance.now() - from > 60000 && rec.state === 'recording') rec.stop()
}

// Home
function visit() {
  save()
  shell('easy', [{ look: recall('homeLook', 0), parts: ['home'], jobs: [] }])
  run.mode = 'home'
  open = null
  $('panel').hidden = true
  shelf()
  hud()
}
function shelf() {
  const { wallet } = life()
  $('shelf').hidden = false
  $('shelf').innerHTML = `<b>${wallet} gems</b>${decor.map((x) => `<button class="secondary" data-put="${x.id}" ${wallet < x.cost ? 'disabled' : ''}>${x.name} ${x.cost}</button>`).join('')}
    <button class="secondary" id="wall">Change theme</button><button class="secondary" id="sell">Sell nearest</button><button class="primary" id="away">Leave</button>`
  for (const b of $('shelf').querySelectorAll('[data-put]'))
    b.onclick = () => {
      const x = decor.find((x) => x.id === b.dataset.put)
      if (!pay(x.cost)) return
      store('home', [...recall('home', []), { id: x.id, x: Math.round(me.x) }])
      sound('place')
      burst(me.x, 460, ['#ffd23f', '#ffffff'], 18)
      shelf()
    }
  $('wall').onclick = () => {
    store('homeLook', (run.rooms[0].look + 1) % themes.length)
    visit()
  }
  $('sell').onclick = () => {
    const list = recall('home', [])
    const near = [...list].sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x))[0]
    if (!near) return
    store('home', list.filter((x) => x !== near))
    pay(-decor.find((x) => x.id === near.id).cost)
    sound('toss')
    shelf()
  }
  $('away').onclick = menu
}

// Levels
function design(saved) {
  jobs++
  pad?.dispose()
  pad = null
  draft = null
  save()
  shell('easy', [{ parts: ['home'], jobs: [] }])
  run.mode = 'edit'
  open = null
  $('panel').hidden = $('shelf').hidden = true
  studio.open(saved, {
    test: (level) => {
      draft = studio.drafts().find((x) => x.id === saved.id)
      enjoy(level)
    },
    list: library,
    leave() {
      run = null
      back()
      menu()
    },
    publish: (level) => api('levels', 'POST', { level, by: title() }),
  })
  hud()
}
function enjoy(level, by) {
  const ids = []
  const own = level.desks.map(({ kind }) => {
    ids.push(kind === 'quick' ? bank.small('mixed', ids.length, ids) : deal(kind, 1, ids))
    return { task: ids.at(-1), tier: 1, hall: 9 }
  })
  save()
  shell('easy', [{ look: level.look, rule: level.rule, parts: ['own'], own: level, jobs: own }])
  Object.assign(run, { mode: 'own', by: by || '' })
  open = null
  $('panel').hidden = $('tools').hidden = true
  $('stop').blur()
  hud()
}
function escaped() {
  const ms = time()
  const level = run.rooms[0].own
  hold()
  run.end = true
  open = null
  sound('win')
  party(me.x, me.y - 40)
  const mine = draft
  if (mine) {
    design(mine)
    studio.beaten(ms)
    design(studio.drafts()[0])
    toasts.push({ title: 'Level beaten', name: `Out in ${clock(ms)}. You can share it` })
    return
  }
  $('panel').className = 'over'
  $('panel').hidden = false
  $('panel').innerHTML = `<h1>${esc(level.name)}</h1><p>Out in ${clock(ms)}${run.by ? `. Made by ${esc(run.by)}` : ''}</p>
    <div class="row"><button class="secondary" id="other">Levels</button><button class="primary" id="redo">Play again</button></div>`
  const { by } = run
  $('redo').onclick = () => enjoy(level, by)
  $('other').onclick = library
}
async function library() {
  jobs++
  if (custom() || editing()) {
    draft = null
    run = null
    back()
  }
  open = 'levels'
  hud()
  $('tools').hidden = $('shelf').hidden = true
  const all = studio.drafts()
  $('panel').hidden = false
  $('panel').className = 'over menu'
  $('panel').innerHTML = `<h1>Levels</h1><form><input id="want" placeholder="Level code or link" aria-label="Level code or link"><button class="primary">Play</button></form>
    <p id="sorry" class="bad" role="status"></p>
    <div class="made">${all.map((x) => `<div><b>${esc(x.level.name)}</b><button class="secondary" data-open="${x.id}">Edit</button><button class="secondary" data-copy="${x.id}">Copy</button><button class="secondary" data-drop="${x.id}">Delete</button></div>`).join('') || '<p class="hint">You have not made a level yet.</p>'}</div>
    <div class="row"><button class="secondary" id="backs">Back</button><button class="primary" id="new">New level</button></div>`
  $('new').onclick = () => design(studio.fresh())
  $('backs').onclick = menu
  for (const b of $('panel').querySelectorAll('.made button'))
    b.onclick = () => {
      const { open: edit, copy, drop: gone } = b.dataset
      const x = all.find((x) => x.id === (edit || copy || gone))
      if (edit) return design(x)
      if (copy) store('levels', [{ ...studio.fresh(), level: { ...x.level, name: (x.level.name + ' copy').slice(0, 28) } }, ...all])
      else if (b.textContent === 'Delete') return (b.textContent = 'Really delete?')
      else store('levels', all.filter((y) => y !== x))
      library()
    }
  $('panel').querySelector('form').onsubmit = async (e) => {
    e.preventDefault()
    const text = $('want').value.trim()
    if (!text) return
    $('sorry').textContent = 'Opening…'
    try {
      if (text.includes('#level=')) return enjoy(await studio.unpack(text.split('#level=')[1]))
      const res = await fetch('/api/levels/' + encodeURIComponent(text))
      const data = await res.json()
      if (!res.ok) throw Error(data.error)
      enjoy(data.level, data.by)
    } catch (e) {
      if ($('sorry')) $('sorry').textContent = /code/.test(e.message) ? e.message : 'This level could not be opened.'
    }
  }
}

// Powers
function lock() {
  const jobs = jobsOf()
  const took = jobs.some((j) => run.done[j.task] !== undefined)
  for (const j of jobs) j.shut = took && run.done[j.task] === undefined
}
function gift(at, first) {
  const { name, color, note } = power(at.gift)
  const add = at.plus + first
  run.kit[at.gift] = (run.kit[at.gift] || 0) + add
  if (at.gift === 'shield') me.shields += add
  w.pace = rush(run.at, run.kit)
  lock()
  pop(`${name} +${add}`, me.x, me.y - 215, color, 40)
  pop(first ? 'First try! One extra level' : note, me.x, me.y - 256, '#ffffff', 18)
  sound('unlock')
  shake = 0.4
  burst(me.x, me.y - 26, [color, '#ffffff'], 60, { speed: 420, up: 160 })
}
const cooled = () => (run.kit.bomb ? Math.min(1, (w.time - (w.threw ?? -99)) / wait(run.kit.bomb) / w.pace) : 0)
function bomb() {
  if (!run.kit.bomb || cooled() < 1) return
  w.threw = w.time
  w.bombs.push(throwBomb(me))
  sound('toss')
}
function bombs(dt) {
  w.bombs = w.bombs.filter((b) => {
    if (!flyBomb(w, b, dt)) return true
    const r = blast(run.kit.bomb)
    const gone = explode(w, b.x, b.y, r)
    if (gone.length) redraw(w, Math.min(...gone.map((x) => x[0])), Math.max(...gone.map((x) => x[0])))
    for (const [x, y] of gone) burst((x + 0.5) * T, (y + 0.5) * T, ['#8a96b3', '#c9d3e8', theme().edge], 7, { speed: 330, up: 140 })
    burst(b.x, b.y, ['#ffb02e', '#ffffff', '#ff5f6d'], 50, { speed: 480, up: 80 })
    shake = 0.45
    sound('boom')
  })
}
function lure(dt) {
  const far = reach(run.kit.magnet)
  w.gems.forEach((m, i) => {
    const [x, y] = [me.x / T - 0.5 - m.x, (me.y - 26) / T - 0.5 - m.y]
    const long = Math.hypot(x, y)
    if (w.got[i] || long * T > far || long < 0.1) return
    m.x += (x / long) * Math.min(long, dt * 19)
    m.y += (y / long) * Math.min(long, dt * 19)
  })
}

// Aura
function shout(list) {
  if (!list.length) return
  toasts.push(...list)
  sound('unlock')
  journal()
}
function gainAura(task, clean) {
  shout(bump('solves'))
  if (clean) shout(bump('first'))
  if (task.kind === 'hack') shout(bump('hacks'))
  if (jobsOf().find((j) => j.task === task.id)?.extra) shout(bump('secrets'))
  study(task, performance.now() - (opened || performance.now()), !clean)
  journal()
  const streak = clean ? (recall('aura', {}).streak || 0) + 1 : 0
  const add = Math.round((looks.pet === 'cow' ? 1.1 : 1) * ((task.rating || 800) / 10) * (clean ? 2 + Math.min(streak - 1, 8) / 4 : 1))
  addAura(add, streak)
  pop('+' + add + ' aura', me.x, me.y - 90, '#ffd23f', 30)
  if (streak > 1) pop(streak + ' in a row!', me.x, me.y - 124, '#ff8b3d', 20)
  return add
}
function addAura(add, streak = recall('aura', {}).streak || 0) {
  shout(bump('xp', add))
  const old = { points: 0, top: 0, ...recall('aura', {}) }
  const points = old.points + add
  const top = Math.max(old.top, points)
  store('aura', { points, top, streak })
  const won = auras.findLast((x) => x.need > old.top && x.need <= top)
  if (won) {
    store('locker', { have: [], ...recall('locker', {}), aura: won.id })
    send({ t: 'look', look: dress() })
    news = { name: auraName(won.id, me.hot), wait: true }
    sound('unlock')
    locker()
  }
  hud()
}
function loseAura() {
  const old = recall('aura', {})
  store('aura', { ...old, points: Math.max(0, (old.points || 0) - 20), streak: 0 })
  hud()
}
function pop(text, x, y, color, size = 16) {
  pops.push({ text, x, y, color, size, life: 2.2 })
}

// Move
addEventListener('keydown', (e) => {
  if (!$('lab') || e.defaultPrevented) return
  if (open === 'cards') return $('panel').querySelectorAll('.card')[e.key - 1]?.click()
  if (editing()) return !e.target.closest('input, select') && studio.key(e, true)
  if (open === 'menu') return e.code === 'KeyF' && !e.target.closest('input') && full()
  const busy = e.target.closest('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey
  if (e.code === 'KeyM' && !open && !busy) return sayMute()
  if (e.key === 'Escape' && pad?.hasTextFocus()) return document.activeElement.blur()
  if (e.code === 'KeyC' && !open && !busy && !e.repeat) return film()
  if (e.key === 'Escape' && open === 'settings') return menu()
  if (e.key === 'Escape' && !open && custom()) return menu()
  if (e.key === 'Escape' && open) return shut()
  if (open || busy) return
  if (e.code === 'KeyF') return full()
  if (run.end) return e.code === 'KeyR' && !team && start(run.level)
  if (!e.repeat) secret(e.code)
  if (watching()) {
    if (/^(KeyA|ArrowLeft)$/.test(e.code)) eye--
    if (/^(KeyD|ArrowRight)$/.test(e.code)) eye++
    return hud()
  }
  if (/^(Key[WASD]|Space|KeyQ|Shift(Left|Right)|Arrow(Up|Down|Left|Right))$/.test(e.code)) {
    e.preventDefault()
    document.activeElement.blur()
    keys.add(e.code)
    free()
  }
  if (e.repeat || me.dead) return
  if (/^Digit[1-6]$/.test(e.code)) return feel(me, e.code.at(-1) - 1, true)
  if (e.code === 'KeyR') retry()
  if (e.code === 'KeyX' && diving()) bomb()
  if (e.code === 'KeyE') {
    e.preventDefault()
    free()
    use()
  }
})
addEventListener('keyup', (e) => {
  keys.delete(e.code)
  if (run && editing()) studio.key(e, false)
})
addEventListener('blur', () => keys.clear())

function sayMute() {
  const off = toggle()
  pop(off ? 'Sound off (M)' : 'Sound on', me.x, me.y - 100, '#ffffff', 18)
}
const seeker = (id) => !!hunt?.seekers.includes(id)
const waiting = () => (hunt ? hunt.ready - (performance.now() - hunt.at) : 0)
function mask() {
  if (seeker(team.id)) return
  send({ t: 'mask', on: !me.mask })
}
function seek(now) {
  if (!hunt || !seeker(team.id) || waiting() > 0) return
  for (const p of peers.values()) {
    if (seeker(p.id) || p.x === undefined || Math.hypot(p.x - me.x, p.y - me.y) > 44 || now - (p.asked || 0) < 500) continue
    p.asked = now
    send({ t: 'found', id: p.id })
  }
}
function hunted() {
  const left = team.players.filter((p) => !seeker(p.id))
  $('panel').innerHTML = `<h1>${left.length ? 'The hiders win' : 'Everyone was found'}</h1>
    <p>${left.length ? 'Never found: ' + esc(left.map((p) => p.name).join(', ')) : 'The seekers win.'}</p>
    <div class="row">${team.host === team.id ? '<button class="primary" id="redo">Back to the lobby</button>' : '<p class="hint">Waiting for the host.</p>'}</div>`
  if ($('redo')) $('redo').onclick = () => send({ t: 'lobby' })
}
function hunting() {
  const wait = waiting()
  const mine = seeker(team.id)
  const left = Math.max(0, hunt.end - (performance.now() - hunt.at))
  const s = watching() ? `Watching: ${clock(left).slice(0, -2)}` : wait > 0 ? `${mine ? 'They are hiding' : 'Hide! E turns you into a crate'}: ${Math.ceil(wait / 1000)}` : `${mine ? 'Find them' : 'Stay hidden'}: ${clock(left).slice(0, -2)}`
  g.font = 'bold 20px Arial, sans-serif'
  const long = g.measureText(s).width + 36
  g.fillStyle = 'rgba(6, 10, 24, 0.85)'
  g.fillRect(wide / 2 - long / 2, 8, long, 36)
  text(g, s, wide / 2, 27, 20, mine ? '#ff9a5c' : '#5dff8f')
  if (!mine || wait <= 0) return
  g.fillStyle = '#070a18'
  g.fillRect(0, 48, wide, tall)
  text(g, 'You are the seeker', wide / 2, tall / 2 - 10, 46, '#ff9a5c')
  text(g, 'No peeking', wide / 2, tall / 2 + 40, 22, '#ffffff')
}
function feel(p, n, mine) {
  p.mood = { n, at: performance.now() }
  sound('emote')
  if (mine) send({ t: 'emote', n })
}
for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, () => $('lab') && wake())

const middle = (t) => [(t.x + 1) * T, (t.y + 1) * T - 60]
const gap = (x, y) => Math.hypot(x - me.x, y - me.y)
const close = () => {
  const j = jobsOf()
    .filter((t) => run.done[t.task] === undefined && !t.shut)
    .sort((a, b) => gap((a.x + 1) * T, (a.y + 1) * T) - gap((b.x + 1) * T, (b.y + 1) * T))[0]
  return j && gap((j.x + 1) * T, (j.y + 1) * T) < 62 ? j : null
}
const star = () => {
  const all = [...peers.values()].filter((p) => p.x !== undefined)
  return all[((eye % all.length) + all.length) % all.length]
}
const cheat = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight KeyB KeyA'
function secret(key) {
  typed = [...typed, key].slice(-10)
  if (typed.join(' ') !== cheat) return
  me.head = !me.head
  store('head', me.head)
  sound('unlock')
  pop(me.head ? 'Big head mode' : 'Normal head mode', me.x, me.y - 120, '#ffd23f', 26)
  if (!life().konami) shout(bump('konami'))
}
const thrown = () => !me.ground || down('KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight')
const racing = () => team?.mode === 'race'
function use() {
  if (me.by) return
  if (me.mask) return mask()
  if (me.tie) return (release = true)
  if (buddy) {
    const { path } = aim(w, me, { half: 13, high: tallest }, thrown()) || {}
    if (!path) return pop('No room here', me.x, me.y - 110, '#ffd23f')
    const fast = thrown()
    if (fast) shout(bump('throws'))
    return send({ t: 'fling', id: buddy.id, x: path[0][0], y: path[0][1], vx: fast ? me.vx * 0.5 + me.face * 330 : 0, vy: fast ? (me.up ? 330 : -330) : 0 })
  }
  if (held) {
    const fast = thrown()
    if (!toss(w, me, held, fast)) return pop('No room here', me.x, me.y - 110, '#ffd23f')
    sound(fast ? 'toss' : 'place')
    if (fast) shout(bump('throws'))
    const { x, y, vx, vy } = held
    send({ t: 'crate', i: w.crates.indexOf(held), x, y, vx, vy })
    return (held = null)
  }
  const at = close()
  if (at && team?.mode === 'relay' && team.turn !== team.id) return pop(`It is ${team.players.find((p) => p.id === team.turn)?.name || 'someone'}'s turn to code`, me.x, me.y - 110, '#ffd23f', 18)
  if (at) return panel(at)
  if (w.egg && gap(w.egg, 480) < 46 && !atHome()) {
    const found = recall('eggs', [])
    const at = skin()
    const again = found.includes(at)
    sound('emote')
    burst(w.egg, 464, ['#ffd23f', '#ffffff', '#ff5fc8'], 24)
    pop(again ? 'You already found ' + eggNames[at] : `You found ${eggNames[at]}! +50 aura`, me.x, me.y - 110, '#ffd23f', 20)
    if (again) return
    store('eggs', [...found, at])
    shout(bump('eggs'))
    return addAura(50)
  }
  const lever = w.levers.find((l) => gap((l.x + 0.5) * T, (l.y + 1) * T) < 60)
  if (lever) {
    w.pulled[lever.x] = !w.pulled[lever.x]
    burst((lever.x + 0.5) * T, lever.y * T, ['#ffd23f', '#ffffff'], 12)
    sound('lever')
    return send({ t: 'pull', x: lever.x, on: w.pulled[lever.x] })
  }
  const mirror = w.mirrors.find((m) => Math.hypot((m.x + 0.5) * T - me.x, (m.y + 0.5) * T - me.y + tallest / 2) < 84)
  if (mirror) {
    w.pulled[mirror.key] = !w.pulled[mirror.key]
    sound('mirror')
    return send({ t: 'pull', x: mirror.key, on: w.pulled[mirror.key] })
  }
  held = grab(w, me)
  if (held) {
    sound('grab')
    return send({ t: 'hold', i: w.crates.indexOf(held) })
  }
  if (hook(w, me)) return sound('catch')
  if (team?.mode === 'hide') return mask()
  if (!team || racing()) return
  const pal = [...peers.values()].filter((p) => p.x !== undefined && !p.gone && !p.busy && !p.apart && gap(p.x, p.y) < 70)[0]
  if (pal && fits(w, { ...me, high: tallest * 2 })) send({ t: 'lift', id: pal.id })
}
function hands() {
  Object.assign(me, { half: 13, high: tallest, box: null })
  held = null
}
function letGo() {
  if (buddy) send({ t: 'fling', id: buddy.id, x: me.x, y: me.y, vx: 0, vy: 0 })
  if (!held) return
  reset(held)
  send({ t: 'crate', i: w.crates.indexOf(held) })
  hands()
}
function retry() {
  if (me.by) return
  letGo()
  w.crates.forEach((c, i) => {
    if ((c.part !== me.part && !w.own) || c.held) return
    reset(c)
    send({ t: 'crate', i })
  })
  home(w, me)
  burst(me.x, me.y - 24, tint(), 24)
}
const noisy = ['hop', 'save', 'orb', 'boom', 'catch', 'bubble', 'slide', 'boost', 'size', 'jump', 'wall', 'dash', 'splash', 'spring', 'die', 'born', 'warp', 'flip']
const tint = () => (me.hot ? tones.hot : tones.cold)
function say(what, why) {
  if (noisy.includes(what)) sound(what)
  if (what === 'land') sound('land', why)
  if (what === 'orb') burst(why.x, why.y, ['#ffe14d', '#ffffff'], 20, { speed: 240, up: 40 })
  if (what === 'bubble') burst(me.x, me.y - 24, ['#bff4ff', '#ffffff'], 18, { speed: 190, up: 40, life: 0.5, drop: 200 })
  if (what === 'boost') burst(me.x, me.y, ['#ff5fc8', '#ffd0ee'], 14, { speed: 260, up: 60, life: 0.4 })
  if (what === 'slide') burst(me.x, me.y, ['#c9d3e8', '#ffd98a'], 16, { speed: 200, up: 50, life: 0.45, size: 4 })
  if (what === 'boom') {
    shake = 0.3
    burst(me.x, me.y - 20, ['#ffb02e', '#ffffff', '#8a96b3'], 40, { speed: 420, up: 120 })
  }
  if (what === 'wall') burst(me.x + why * 13, me.y - 20, ['#c9d3e8'], 9, { speed: 150, up: 40, life: 0.35, size: 4, drop: 200 })
  if (what === 'dash') shout(bump('dashes'))
  if (what === 'dash') burst(me.x, me.y - 26, tint(), 16, { speed: 170, up: 10, life: 0.45, size: 5, drop: 60 })
  if (what === 'hop') burst(me.x, me.y, ['#7dffb2', '#ffffff'], 18, { speed: 200, up: 10, life: 0.4, size: 5 })
  if (what === 'save') {
    shake = 0.25
    burst(me.x, me.y - 26, ['#a9c4ff', '#ffffff'], 40, { speed: 380, up: 40 })
    pop('Shield!', me.x, me.y - 90, '#a9c4ff', 22)
  }
  if (what === 'warp') {
    burst(me.x, me.y - 26, ['#c45cff', '#f0d0ff', '#3dffb0'], 24, { speed: 260, up: 20 })
    cam = Math.max(0, Math.min(w.wide * T - wide, cam))
  }
  if (what === 'jump') burst(me.x, me.y, ['#c9d3e8'], 6, { speed: 90, up: 10, life: 0.35, size: 4, drop: 100, spread: 20 })
  if (what === 'land') {
    me.squash = Math.min(0.28, why / 3000)
    burst(me.x, me.y, ['#c9d3e8'], 8, { speed: 130, up: 20, life: 0.4, size: 4, drop: 200, spread: 24 })
  }
  if (what === 'splash') burst(me.x, me.y - 14, poolTone[why], 22, { speed: 170, up: 230, life: 0.6, size: 5, spread: 26 })
  if (what === 'push') pushed = { crate: why, at: performance.now() }
  if (what === 'spring') burst(me.x, me.y, ['#ff5fc8', '#ffffff'], 18, { speed: 220, up: 160 })
  if (what === 'wade' && Math.random() < 0.3) burst(me.x, me.y, tint(), 1, { speed: 90, up: 150, life: 0.5, size: 4 })
  if (what === 'born') burst(me.x, me.y - 24, tint(), 26)
  if (what === 'flag') {
    sound('open')
    burst(why[0] + 14, why[1] - 60, ['#5dff8f', '#ffffff'], 20)
  }
  if (what === 'part' && run.part < me.part) {
    run.part = me.part
    save()
  }
  if (what !== 'die') return
  const pool = poolTone[why]
  burst(me.x, me.y - 24, pool || tint(), 46, { speed: 380, up: 200 })
  shake = 0.3
  flash = 0.25
  shout(bump('falls'))
  if (looks.pet === 'cat' && run.cat !== run.at) {
    run.cat = run.at
    pop('The cat saved you. This fall does not count', me.x, me.y - 100, '#c9d3e8', 17)
    return letGo()
  }
  run.falls++
  if (run.mode === 'clean') me.part = run.part = 0
  letGo()
}
function follow(p, dt) {
  if (p.x === undefined) return
  const part = 1 - Math.exp(-dt * 16)
  p.x += (p.tx - p.x) * part
  p.y += (p.ty - p.y) * part
  if (p.moving) p.step += dt * 11
}
const down = (...all) => all.some((k) => keys.has(k))
function tick(dt) {
  const near = racing() ? [] : [...peers.values()].filter((p) => p.x !== undefined && !p.gone)
  step(w, dt, me.dead || watching() ? near : [me, ...near])
  const holder = me.by && peers.get(me.by)
  if (me.by && !holder) me.by = null
  if (buddy && !peers.has(buddy.id)) {
    buddy = null
    hands()
  }
  if (holder) {
    Object.assign(me, { x: holder.x, y: holder.y - tallest, vx: 0, vy: 0, ground: false, up: holder.up })
    const hop = down('KeyW', 'ArrowUp', 'Space')
    if (hop && !me.was) {
      send({ t: 'fling', id: team.id, x: me.x, y: me.y, vx: 0, vy: -500 })
      me.by = null
      me.vy = -500
    }
    me.was = hop
  } else if (!open && !run.end && !watching() && !me.mask && !(hunt && seeker(team.id) && waiting() > 0))
    move(
      w,
      me,
      {
        left: down('KeyA', 'ArrowLeft'),
        right: down('KeyD', 'ArrowRight'),
        jump: down('KeyW', 'ArrowUp', 'Space'),
        down: down('KeyS', 'ArrowDown'),
        dash: down('ShiftLeft', 'ShiftRight', 'KeyQ'),
        up: down('KeyW', 'ArrowUp'),
        hop: down('Space') || release,
      },
      dt,
      say,
    )
  release = false
  if (held) carry(me, held)
  if (w.bombs?.length) bombs(dt)
  if (run.kit?.magnet && !open) lure(dt)
  for (const c of w.crates) {
    const p = c.held && c !== held && peers.get(c.held)
    if (p && p.x !== undefined) carry(p, c)
  }
}
function watch() {
  const doors = [...w.gates].map((i) => +!!w.on[i]).join('')
  if (wasDown !== null && doors !== wasDown) sound('open')
  wasDown = doors
  if (wasOpen)
    w.open.forEach((x, i) => {
      if (!x || wasOpen[i]) return
      const lock = w.parts.find((p) => p.name === 'lock' && p.id === i)
      sound('door')
      celebrate(run.opener, (lock.x + 2) * T, 9 * T)
    })
  wasOpen = w.open
}
function tellPush(now) {
  if (!pushed || now - (told || 0) < 60) return
  const { x, y, vx, vy } = pushed.crate
  told = now
  send({ t: 'crate', i: w.crates.indexOf(pushed.crate), x, y, vx, vy })
  if (now - pushed.at > 150) pushed = null
}
function pace(dt) {
  slow = open || run.idle || !loaded || performance.now() - veiled < 3000 ? 0 : dt > 0.023 ? slow + 1 : Math.max(0, slow - 2)
  if (slow < 150 || grade === 2) return
  slow = 0
  grade++
  fit()
}
function collect() {
  w.gems.forEach((m, i) => {
    if (w.got[i] || me.dead || Math.hypot((m.x + 0.5) * T - me.x, (m.y + 0.5) * T - me.y + tallest / 2) > (looks.pet === 'robot' ? 130 : 42)) return
    shout(bump('gems', (m.big ? 10 : 1) * (looks.pet === 'slime' ? 2 : 1)))
    w.got[i] = true
    run.gems++
    sound('gem')
    burst((m.x + 0.5) * T, (m.y + 0.5) * T, ['#ff66f0', '#ffd0fb', '#ffffff'], 18)
    if (!m.big) pop('+5 aura', me.x, me.y - 84, '#ff8df4', 18)
    else {
      pop('Secret! +100 aura', me.x, me.y - 120, '#ffd23f', 28)
      sound('unlock')
    }
    addAura(m.big ? 100 : 5)
    if (diving()) {
      run.more += m.big ? 5000 : 1000
      pop(m.big ? '+5 seconds' : '+1 second', me.x, me.y - 108, '#37e0ff', 18)
    }
    send({ t: 'gem', i })
    save()
  })
}
function frame(view) {
  if (!view.isConnected) {
    if ($('lab')) return
    hold()
    save()
    song(-1)
    clip?.rec.stop()
    if (!team) return
    drop()
    team = null
    peers.clear()
    run = null
    return
  }
  const now = performance.now()
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  if (editing()) {
    song(-1)
    studio.draw(g, size, now, dt)
    return requestAnimationFrame(() => frame(view))
  }
  if (run.zero) {
    const real = (now - run.zero) / 1000
    if (real - w.time > 0.5) w.time = real
  }
  const lead = watching() && star()
  if (lead && lead.id !== seen) {
    seen = lead.id
    hud()
  }
  if (lead) {
    if (racing() && lead.room !== undefined && lead.room !== run.at) enter(lead.room)
    Object.assign(me, { x: lead.x, y: lead.y, vx: 0, face: lead.face, safe: 9 })
  }
  if (!open || run.zero) for (extra += dt; extra >= 1 / 120; extra -= 1 / 120) tick(1 / 120)
  if (!run.end && !run.idle && !watching()) collect()
  watch()
  song(run.idle || run.end ? -1 : run.at)
  hush(!!open)
  if (run.mode === 'endless' && !run.end && !run.idle && time() >= limit) finish()
  if (diving() && !run.end && !run.idle && !open && !left()) finish()
  if (team?.mode === 'hide' && !run.end) seek(now)
  if (!open && !run.end && team?.mode !== 'hide' && !watching() && w.exit && (w.own ? Math.hypot(me.x - w.exit[0], me.y - w.exit[1]) < 44 : me.x > w.exit[0] - 14)) out()
  me.squash = (me.squash || 0) * Math.exp(-dt * 12)
  for (const p of peers.values()) follow(p, dt)
  if (team) tellPush(now)
  if (team && !watching() && run.zero && now - (sent || 0) > 66) {
    sent = now
    send({ t: 'move', x: me.x, y: me.y, f: me.face, s: (me.moving && !open) + (open?.task ? 2 : 0) + (me.ground ? 0 : 4) + (me.dead ? 8 : 0) + (me.dash > 0 ? 16 : 0) + (me.up ? 32 : 0) + (me.small ? 64 : 0) + (me.low || me.brake ? 128 : 0) + (me.tie || me.zip ? 256 : 0), n: me.part })
  }
  const face = atHome() ? '' : clock(diving() ? left() : time())
  if (shown !== face) $('watch').textContent = shown = face
  pace(dt)
  requestAnimationFrame(() => frame(view))
  if (now - (drawn || 0) < (!open || run.end ? 0 : open === 'menu' ? 30 : run.zero ? 60 : 200)) return
  show(now, Math.min(0.1, (now - (drawn || now)) / 1000))
  drawn = now
}
function show(now, dt) {
  const calm = still.matches
  const goal = run.idle ? ((now / 22) % (w.wide * T - wide)) : me.x - wide / 2 + me.face * 70 + me.vx * 0.22
  cam += (Math.max(0, Math.min(w.wide * T - wide, goal)) - cam) * (1 - Math.exp(-dt * 5))
  shake = Math.max(0, shake - dt)
  g.setTransform(size, 0, 0, size, 0, 0)
  if (shake && !calm) g.translate((Math.random() - 0.5) * shake * 34, (Math.random() - 0.5) * shake * 34)
  if (w.rule === 'flip') {
    g.translate(0, tall)
    g.scale(1, -1)
  }
  draw(now, dt, calm)
  g.setTransform(size, 0, 0, size, 0, 0)
  if (flash > 0 && !calm) {
    flash -= dt
    g.globalAlpha = Math.max(0, flash) * 1.6
    g.fillStyle = tint()[0]
    g.fillRect(0, 0, wide, tall)
    g.globalAlpha = 1
  }
  g.save()
  g.translate(-cam, 0)
  float(dt)
  g.restore()
  if (!run.idle) badge(g, run.hot, 5)
  if (diving() && !run.idle) meters(g, { kit: run.kit, left: left(), at: run.at, best: recall('best3', {})[bestKey(run.level, 'power')], ready: cooled(), shields: me.shields, wide })
  if (team?.mode === 'hide' && hunt && !run.end) hunting()
  if (racing() && ranks && !run.end) {
    const far = (at, x, i) => (ranks[i].place ? 1 : Math.min(0.995, (at + (x || 0) / spans[at]) / 3))
    standings(
      g,
      ranks.map((p, i) => {
        const mine = p.id === team.id
        const peer = peers.get(p.id)
        return { name: p.name, me: mine, hot: mine ? run.hot : peer?.hot, far: mine ? far(run.at, me.x, i) : far(p.at, peer?.room === p.at ? peer.x : 0, i) }
      }).sort((a, b) => !!a.me - !!b.me),
    )
  }
  banner(now)
  veil(now)
  toast(now)
  if (clip) shoot()
}
function out() {
  if (!diving() && needed(jobsOf(), run.done).length) {
    if (!pops.some((p) => p.text.startsWith('Solve'))) pop('Solve every terminal first', me.x, me.y - 110, '#ffd23f', 20)
    return
  }
  if (!custom() && run.sent !== run.at && !run.falls) {
    addAura(50)
    shout(bump('clean'))
    pop('No falls! +50 aura', me.x, me.y - 90, '#ffd23f', 26)
  }
  if (team) {
    if (run.sent !== run.at) send({ t: 'exit', at: run.at })
    run.sent = run.at
    return
  }
  if (run.mode === 'endless') {
    if (run.at === run.rooms.length - 1) {
      const more = plan(run.level)
      run.rooms.push(...more)
      for (const j of more.flatMap((x) => x.jobs)) {
        ready(j.task)
        delete run.done[j.task]
        delete run.miss[j.task]
      }
    }
  } else if (diving()) {
    const next = dig(run.level, run.at + 1, run.rooms[run.at], run.kit)
    run.rooms.push(next)
    for (const j of next.jobs) {
      ready(j.task)
      delete run.done[j.task]
      delete run.miss[j.task]
    }
  } else if (custom()) return escaped()
  else if (run.at === rooms - 1) return finish()
  enter(run.at + 1)
  save()
  hud()
}
function finish(over, late, place) {
  if (over) run.over = over
  leave()
  hold()
  run.end = true
  run.place = place
  if (watching()) return results()
  if (!late) {
    shout(bump('runs'))
    if (place === 1 && ranks?.length > 1) shout(bump('wins'))
  }
  const ms = time()
  const key = team ? team.mode + '.' + run.level : bestKey(run.level, run.mode)
  const all = recall('best3', {})
  run.best = all[key]
  if (run.mode === 'endless' || diving()) {
    if (!(run.best >= run.at + diving())) store('best3', { ...all, [key]: run.at + diving() })
  } else if (!run.best || ms < run.best) store('best3', { ...all, [key]: ms })
  const mine = { have: [], ...recall('locker', {}) }
  run.won = !late && mix(items.filter((x) => !mine.have.includes(x.id)))[0]
  if (run.won) store('locker', { ...mine, have: [...mine.have, run.won.id], [run.won.kind]: run.won.id })
  send({ t: 'look', look: dress() })
  sound('win')
  save()
  hud()
  locker()
  journal()
  party(me.x, me.y - 40)
  results()
}
const nth = (n) => n + (['st', 'nd', 'rd'][n - 1] || 'th')
function results() {
  const ms = time()
  const { best, won, place } = run
  const order = racing() && ranks && [...ranks].sort((a, b) => (a.place || 99) - (b.place || 99) || b.n - a.n)
  $('panel').className = 'over'
  $('panel').hidden = false
  if (team?.mode === 'hide') return hunted()
  if (diving()) return surfaced()
  const many = run.mode === 'endless'
  $('panel').innerHTML = `<h1>${watching() ? 'They got out' : many ? `${run.at} rooms in 20 minutes` : order ? (place === 1 ? 'You won!' : `You came ${nth(place)}`) : `Out in ${clock(ms)}`}</h1>
    <p>${order ? `Out in ${clock(ms)}. ` : ''}${many ? (!best ? 'First endless run.' : run.at > best ? `New best. The old one was ${best}.` : `Your best is ${best}.`) : !best ? 'First time out.' : ms < best ? `New best. The old one was ${clock(best)}.` : `Your best is ${clock(best)}.`}</p>
    <div class="wide"><table>${
      order
        ? order.map((p) => `<tr><td>${p.place ? nth(p.place) : ''}</td><td>${esc(p.name)}</td><td class="num">${p.place ? clock(p.over) : `room ${p.at + 1}, ${p.n} solved`}</td></tr>`).join('')
        : every()
            .filter((t) => run.done[t.task] !== undefined)
            .map((t) => `<tr><td>${esc(get(t.task).name)}</td>${team ? `<td>${esc(run.by[t.task] || '')}</td>` : ''}<td class="num">${clock(run.done[t.task])}</td></tr>`)
            .join('')
    }</table></div>
    <p>${run.gems} gems collected.</p>
    ${won ? `<p class="won">You unlocked: <b>${won.name}</b> (${won.kind === 'door' ? 'door effect' : won.kind})</p>` : ''}
    <div class="row">${
      !team
        ? '<button class="secondary" id="other">Change difficulty</button><button class="primary" id="redo">Play again (R)</button>'
        : team.host === team.id
          ? '<button class="primary" id="redo">Back to the lobby</button>'
          : '<p class="hint">Waiting for the host.</p>'
    }</div>`
  if ($('other')) $('other').onclick = menu
  if ($('redo')) $('redo').onclick = () => (team ? send({ t: 'lobby' }) : start(run.level))
}

// Settings
function surfaced() {
  const { best, won, kit } = run
  const deep = run.at + 1
  $('panel').innerHTML = `<h1>You got to room ${deep}</h1>
    <p>${!best ? 'First power run.' : deep > best ? `New best! The old one was room ${best}.` : deep === best ? 'You tied your best.' : `Your best is room ${best}.`}</p>
    <div class="kitlist">${powers.filter((x) => kit[x.id]).map((x) => `<span style="border-color: ${x.color}">${x.name} <b>${kit[x.id]}</b></span>`).join('') || '<span>No powers at all</span>'}</div>
    <p>${run.gems} gems gave you ${Math.round(run.more / 1000)} extra seconds.</p>
    ${won ? `<p class="won">You unlocked: <b>${won.name}</b> (${won.kind === 'door' ? 'door effect' : won.kind})</p>` : ''}
    <div class="row"><button class="secondary" id="other">Menu</button><button class="primary" id="redo">Go again (R)</button></div>`
  $('other').onclick = menu
  $('redo').onclick = () => start(run.level)
}
async function setup() {
  open = 'settings'
  $('panel').className = 'over settings'
  $('panel').innerHTML = `<h1>Settings</h1>
    <div class="cap"><b>Code template</b><span class="hint">Every coding problem opens with this code. Function problems skip main and solve.</span></div>
    <div id="hand">Loading the editor…</div>
    <p id="said" role="status"></p>
    <div class="mixer"><label>Sound effects <input type="range" id="fx" min="0" max="100" value="${volume('fx') * 100}"></label>
    <label>Music <input type="range" id="tune" min="0" max="100" value="${volume('music') * 100}"></label></div>
    <p class="hint">${muted() ? 'Sound is off. Press M in the game to turn it on.' : 'Press M in the game to turn all sound off.'}</p>
    <div class="mixer"><label><input type="checkbox" id="shape" ${recall('tall', true) ? 'checked' : ''}> Record clips tall, for TikTok</label></div>
    <div class="row"><button class="secondary" id="clear">Use the default code</button><button class="secondary" id="cancel">Cancel</button><button class="primary" id="keep">Save</button></div>`
  $('shape').onchange = (e) => store('tall', e.target.checked)
  $('fx').oninput = (e) => setVolume('fx', e.target.value / 100)
  $('fx').onchange = () => sound('gem')
  $('tune').oninput = (e) => setVolume('music', e.target.value / 100)
  $('cancel').onclick = menu
  const box = $('hand')
  try {
    await load()
  } catch (e) {
    box.textContent = 'The editor did not load. Reload the page. ' + e.message
    return
  }
  if (!box.isConnected) return
  box.textContent = ''
  pad = edit(box, recall('template', '') || blankCode, { run() {}, change() {} })
  $('clear').onclick = () => pad.setValue(blankCode)
  $('keep').onclick = async () => {
    const text = pad.getValue()
    if (loaded && text.trim()) {
      $('said').textContent = 'Checking…'
      const log = await check(text)
      if (!$('said')) return
      mark(pad, log)
      if (/error/.test(log) && $('keep').textContent === 'Save') {
        $('said').className = 'miss'
        $('said').textContent = 'This does not compile here: ' + (log.match(/error: (.*)/)?.[1] || 'see the red lines')
        $('keep').textContent = 'Save anyway'
        return
      }
    }
    const same = Object.keys(run.code).filter((id) => run.code[id] === get(id).start)
    store('template', text === blankCode ? '' : text)
    for (const id of same) run.code[id] = get(id).start
    save()
    menu()
  }
}

// Panel
function shut() {
  open = null
  pad?.dispose()
  pad = null
  jobs++
  $('panel').hidden = true
  if (run.base || run.mark) free()
  me.safe = 0.6
  save()
}
function panel(at) {
  keys.clear()
  open = at
  opened = performance.now()
  const task = get(at.task)
  if (diving()) hold()
  if (task.kind) return puzzle(at, task)
  const { bag } = run
  const hint = task.p?.hint
  $('panel').className = task.plain ? 'task plain' : 'task'
  $('panel').hidden = false
  $('panel').innerHTML = `<div class="cap"><h2>${esc(task.name)}</h2>${task.rating ? `<span class="hint">${task.rating}</span>` : ''}<span class="tools">
      ${bag.hint && hint ? `<button class="secondary" id="hint">Use hint (${bag.hint})</button>` : ''}
      ${looks.pet === 'duck' && hint && run.duck !== run.at ? '<button class="secondary" id="duck">Ask the duck</button>' : ''}
      ${bag.swap && !task.act ? `<button class="secondary" id="swap">Swap task (${bag.swap})</button>` : ''}
      <button class="secondary" id="shut">Close (Esc)</button></span></div>
    <div class="desk${task.p ? ' real' : ''}">
      <div>${task.p ? statement(task.p) : `${task.plain ? `<p class="goal">${esc(task.goal).replace(/`(.+?)`/g, '<code>$1</code>')}</p>` : ''}${task.plain ? '' : '<canvas id="view"></canvas>'}<div id="data" ${task.plain ? '' : 'class="hint"'}></div>`}</div>
      <div><div id="tip" class="warn" hidden></div>${task.p || task.plain ? '' : `<p>${esc(task.goal)}</p>${task.limits ? `<p class="hint">Limits: ${esc(task.limits.join('. '))}.</p>` : ''}${task.given ? `<code>${esc(task.given)}</code>` : ''}`}
        <div id="hand">Loading the editor…</div>
        <div class="row"><button class="primary" id="go">Run (Ctrl+Enter)</button><p id="said" role="status"></p></div>
        <div id="log" hidden></div></div>
    </div>`
  if (!task.p) {
    const first = run.cases[task.id][0]
    if (task.plain)
      $('data').innerHTML = `<div class="pair"><div><b>Your function gets</b><pre>${esc(task.show(first.data))}</pre></div><div><b>It should ${/^pillars-(old|\d+$)/.test(task.id) ? 'sort them to' : 'return'}</b><pre>${esc(String(task.solve(first.data)))}</pre></div></div>${task.why ? `<p>${esc(task.why)}</p>` : ''}
        ${task.limits ? `<b>Limits</b><ul class="limits">${task.limits.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        <p class="hint">Write only this function. The game reads the input, calls it and checks the answer.</p>`
    else {
      scene(task, [[first.data]], 0)
      $('data').textContent = task.show(first.data)
    }
  }
  if ($('duck'))
    $('duck').onclick = () => {
      run.duck = run.at
      $('duck').remove()
      $('tip').textContent = 'Quack. ' + hint
      $('tip').hidden = false
      save()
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
      at.task = deal(run.level, at.tier, every().map((t) => t.task))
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
    const lines = task.start.split('\n')
    const from = Math.max(0, lines.findIndex((x) => /\bsolve\s*\(.*\{/.test(x)), task.p ? 0 : lines.length - 3)
    const row = lines.findIndex((x, i) => i > from && !x.trim())
    pad.setPosition({ lineNumber: row < 0 ? lines.length : row + 1, column: 99 })
    pad.revealLineInCenter(row < 0 ? lines.length : row + 1)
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
${task.main.replace('int main(', 'signed main(')}`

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
  if (task.act) {
    const first = r.i === 0 ? r.got : run.cases[task.id].got
    if (first !== undefined) act(at, first)
  }
  if (r.i !== undefined) {
    $('said').className = 'miss'
    task.p ? missed(r) : wrong(task, r)
    if (run.bag.bet) $('said').append(' You lost the bet.')
    $('said').append(' -20 aura.')
    sound('miss')
    run.miss[task.id] = true
    loseAura()
    run.bag.bet = 0
    return save()
  }
  $('said').className = 'good'
  $('said').textContent = 'Done!'
  if (!task.p && !task.plain) await scene(task, [[run.cases[task.id][0].data, run.cases[task.id].got]], 650)
  if (here()) clear(at)
}
async function wrong(task, miss) {
  const { data, note } = run.cases[task.id][miss.i]
  if (task.plain) {
    $('said').innerHTML = `<b>${miss.i ? 'Edge case: ' + note : 'Not yet'}.</b> ${miss.why}`
    $('log').innerHTML = `<div class="three">${[
      ['Input', task.show(data)],
      ['Your code gave', miss.why ? '' : miss.got],
      ['Should be', String(task.solve(data))],
    ]
      .map(([name, s]) => `<div><b>${name}</b><pre>${esc(s)}</pre></div>`)
      .join('')}</div>`
    $('log').hidden = false
    return
  }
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
  sound('solve')
  run.opener = looks.door
  store('beaten', [...recall('beaten', []).filter((id) => id !== at.task), at.task])
  if (team) {
    if (run.done[at.task] === undefined) {
      shake = 0.35
      gainAura(get(at.task), !run.miss[at.task])
      send({ t: 'done', task: at.task })
    }
    return shut()
  }
  if (diving()) {
    run.done[at.task] = time()
    bank.saw([at.task])
    party(...middle(at))
    gainAura(get(at.task), !run.miss[at.task])
    gift(at, !run.miss[at.task])
    shut()
    return hud()
  }
  const { bag } = run
  const size = [10, 20, 30][at.tier]
  const gains = []
  const before = run.cut
  const gain = (ms, why) => {
    run.cut += ms
    gains.push(`<li><b>-${clock(ms)}</b> ${why}</li>`)
  }
  if (bag.half !== null) gain((time() - bag.half) / 2, 'half time')
  if (bag.bet) gain((time() * bag.bet) / 100, 'bet won')
  bag.half = null
  bag.bet = 0
  run.done[at.task] = time()
  const own = get(at.task)
  if (own.act) act(at, own.solve(own.cases()[0].data))
  if (own.small) {
    run.cut += (time() * 5) / 100
    pop('-' + clock(run.cut - before), me.x, me.y - 60, '#37e0ff', 20)
    party(...middle(at))
    gainAura(own, !run.miss[at.task])
    hud()
    save()
    return shut()
  }
  party(...middle(at))
  shake = 0.35
  const short = shorter(own)
  if (short) gains.push(short)
  gains.push(`<li><b>+${gainAura(get(at.task), !run.miss[at.task])}</b> aura${run.miss[at.task] ? '' : ', first try'}</li>`)
  hud()
  if (!rest().length) {
    gain((time() * size) / 100, 'last task')
    save()
    shut()
    return
  }
  save()
  const useful = cards.filter((c) => c.id !== 'hint' || rest().some((t) => get(t.task).p?.hint))
  prize = [at, size, gains, mix(useful).slice(0, 3)]
  offer(...prize)
}
function shorter(task) {
  const model = task.p?.editorial?.match(/```(?:cpp|c\+\+)?\n([\s\S]*?)```/)?.[1]
  const count = (s) => s.replace(/\/\/.*|#.*|using namespace std;|\s/g, '').length
  if (!model || count(run.code[task.id]) >= count(model)) return
  addAura(40)
  shout(bump('short'))
  return '<li><b>+40</b> aura, shorter than the model solution</li>'
}
function puzzle(at, task) {
  ask(task, run.code[at.task], {
    shut,
    keep: (x) => (run.code[at.task] = x),
    settle(ok, why) {
      if (ok) return clear(at)
      $('said').className = 'miss'
      $('said').textContent = why
      sound('miss')
      if (!run.miss[at.task]) loseAura()
      if (run.bag.bet) $('said').append(' You lost the bet.')
      run.bag.bet = 0
      run.miss[at.task] = true
      save()
    },
  })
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
  burst(x, y, ['#ffd23f', '#37e0ff', '#ff5fc8', '#5dff8f', '#8f7bff'], 90, { speed: 460, up: 260, life: 1.5, size: 6 })
}

// Draw
const worn = ({ hat, aura, suit, trail }) => ({ hat, aura, suit, trail })
function draw(now, dt, calm) {
  if (held || buddy) {
    const load = held || { half: 13, high: tallest }
    target = aim(w, me, load, thrown())
    if (target) target.size = [load.half, load.high]
  } else target = null
  const look = looks
  const near = !open && !run.end && close()
  const crew = team?.players || []
  Object.assign(me, { ...worn(look), hot: run.hot, holding: !!held || !!buddy, hang: !!(me.tie || me.zip), tag: team && title(), color: team ? crew.find((p) => p.id === team.id)?.color : 0 })
  const all = [...[...peers.values()].filter((p) => p.x !== undefined && !p.gone && !p.apart), ...(me.dead || run.idle || watching() ? [] : [me])]
  for (const p of all) {
    if (p !== me) Object.assign(p, { ...worn(p.look), tag: team.mode === 'hide' && !seeker(p.id) ? '' : p.name, ghost: racing(), holding: w.crates.some((c) => c.held === p.id) })
    tail(p, dt)
  }
  const pets = all.map((p) => [p, p === me ? look.pet : p.look.pet]).filter((x) => x[1]).map(([p, id]) => ({ id, face: p.face, ...trail(p, now) }))
  paint(g, w, { cam, now, dt, calm, scale: size, at: skin(), home: atHome() && recall('home', []), egg: !atHome() && !run.idle && w.egg, dark: w.rule === 'dark', people: all, pets, near, me: run.idle ? null : me, aim: target, title: (id) => get(id).name + (get(id).rating ? '  ' + get(id).rating : '') })
}
function trail(who, now) {
  const pet = (who.pet ||= { x: who.x, y: who.y })
  const goal = who.x - who.face * 38
  pet.x += (goal - pet.x) * 0.12
  pet.y += (who.y - pet.y) * 0.14
  if (Math.abs(pet.x - who.x) > 300) Object.assign(pet, { x: goal, y: who.y })
  return { x: pet.x, y: pet.y - Math.abs(Math.sin(now / 120)) * (who.moving ? 7 : 0) }
}
function float(dt) {
  pops = open?.task || open === 'cards' ? pops : pops.filter((p) => (p.life -= dt) > 0)
  g.lineJoin = 'round'
  for (const p of pops) {
    const y = (w.rule === 'flip' ? tall - p.y : p.y) - (2.2 - p.life) * 26
    g.globalAlpha = Math.min(1, p.life * 2)
    g.font = `bold ${p.size}px Arial, sans-serif`
    g.textAlign = 'center'
    g.strokeStyle = 'rgba(6, 10, 24, 0.85)'
    g.lineWidth = 6
    g.strokeText(p.text, p.x, y)
    text(g, p.text, p.x, y, p.size, p.color)
  }
  g.globalAlpha = 1
}
function banner(now) {
  if (!news || open) return
  if (news.wait) {
    Object.assign(news, { wait: false, start: now })
    shake = 0.6
    party(me.x, me.y - 40)
  }
  const t = (now - news.start) / 2800
  if (t > 1) return (news = null)
  const [x, y] = [wide / 2, tall / 2]
  g.save()
  g.globalAlpha = Math.min(1, t * 12, (1 - t) * 5)
  g.fillStyle = 'rgba(12, 10, 28, 0.78)'
  g.fillRect(0, 0, wide, tall)
  g.translate(x, y - 30)
  g.save()
  g.rotate(now / 1800)
  g.fillStyle = me.hot ? '#ff8b3d' : '#37b4ff'
  for (let i = 0; i < 14; i++) {
    g.rotate((Math.PI * 2) / 14)
    g.beginPath()
    g.moveTo(-16, 0)
    g.lineTo(-54, -700)
    g.lineTo(54, -700)
    g.lineTo(16, 0)
    g.fill()
  }
  g.restore()
  g.scale(2.6, 2.6)
  person(g, { x: 0, y: 14, face: 1, step: 0, hot: me.hot, ground: true, ...dress(), pet: null }, now)
  g.restore()
  g.globalAlpha = Math.min(1, t * 12, (1 - t) * 5)
  box(g, x - 250, y + 95, 500, 92, 10, '#0c0a1c')
  text(g, news.name + ' aura', x, y + 130, 44, '#fff')
  text(g, 'New aura unlocked', x, y + 168, 17, '#fff')
  g.globalAlpha = 1
}
function veil(now) {
  const t = (now - veiled) / 1500
  if (t > 1 || run.idle) return
  const k = Math.max(0, t - 0.55) / 0.45
  const cover = (1 - k * k) * wide * 0.62
  g.fillStyle = '#070a18'
  g.fillRect(-10, -10, cover, tall + 20)
  g.fillRect(wide - cover + 10, -10, cover, tall + 20)
  g.fillStyle = theme().neon
  g.fillRect(cover - 14, -10, 5, tall + 20)
  g.fillRect(wide - cover + 9, -10, 5, tall + 20)
  g.globalAlpha = Math.max(0, 1 - k * 2.2)
  text(g, theme().name, wide / 2, tall / 2 - 14, 62, theme().neon)
  text(g, atHome() ? 'My room' : custom() ? run.rooms[0].own.name : team?.mode === 'hide' ? 'Hide and seek' : `Room ${run.at + 1}${run.mode === 'endless' || diving() ? '' : ' of ' + rooms}`, wide / 2, tall / 2 + 38, 22, '#ffffff')
  if (w.rule) text(g, rules[w.rule], wide / 2, tall / 2 + 80, 28, '#ffd23f')
  g.globalAlpha = 1
}
