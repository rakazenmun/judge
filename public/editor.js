import { esc } from './text.js'
import { blank, clean, kinds, pack, unpack } from './level.js'
import { paint, tall, themes, wide } from './scene.js'
import { box, text } from './tasks.js'
import { $, recall, store } from './ui.js'
import { build, T } from './world.js'

// Tools
const groups = {
  Blocks: { '#': 'Block', '=': 'Thin floor', i: 'Ice', h: 'Ladder', '<': 'Belt left', '>': 'Belt right', '{': 'Boost left', '}': 'Boost right' },
  Liquids: { '~': 'Lava', '-': 'Water', '%': 'Goo' },
  Things: { C: 'Crate', o: 'Gem', O: 'Big gem', s: 'Spring', f: 'Fan', flag: 'Checkpoint', spot: 'Start', exit: 'Exit' },
  Moves: { hook: 'Grapple ring', rope: 'Rope', zip: 'Zip line', cannon: 'Cannon', orb: 'Jump orb', bubble: 'Bubbles', portal: 'Portals', low: 'Low gravity', flip: 'Flip gravity', small: 'Shrink', big: 'Grow' },
  Traps: { '!': 'Laser', '^': 'Late laser', saw: 'Saw' },
  Switches: { button: 'Button', lever: 'Lever', gate: 'Gate', bridge: 'Bridge', light: 'Light beam', mirror: 'Mirror', eye: 'Light sensor' },
  Lifts: { go: 'Moving lift', ride: 'Lift that waits', wired: 'Lift on a switch' },
  Code: { desk: 'Terminal', door: 'Terminal door' },
}
const help = {
  saw: 'Drag from where it starts to where it goes.',
  zip: 'Drag from one end to the other.',
  rope: 'Drag down to set the length.',
  cannon: 'Drag toward where it should shoot.',
  bubble: 'Drag up to set how high they go.',
  portal: 'Drag from one wall to the other. A portal sticks to the wall next to it.',
  low: 'Drag sideways over the area.',
  flip: 'Drag sideways over the area.',
  go: 'Drag from where it starts to where it goes.',
  ride: 'Drag from where it starts to where it goes.',
  wired: 'Drag from where it starts to where it goes. The color picks the switch.',
  light: 'Drag in the direction it shines.',
  desk: 'You can place 3. Each opens the doors with its letter.',
  door: 'Opens when terminal A, B or C is solved.',
  mirror: 'Players turn it with E.',
  '!': 'Shoots down. It turns on and off.',
  '^': 'Shoots down, on when the other lasers are off.',
}
const colored = ['button', 'lever', 'gate', 'bridge', 'eye', 'wired']
const drags = ['saw', 'zip', 'rope', 'cannon', 'bubble', 'portal', 'low', 'flip', 'go', 'ride', 'wired', 'light']
const lists = ['flags', 'desks', 'lifts', 'saws', 'portals', 'hooks', 'ropes', 'zips', 'cannons', 'orbs', 'bubbles', 'lasers', 'mirrors', 'eyes', 'curtains', 'flips', 'lows']
const colors = ['Yellow', 'Pink', 'Purple']
const inks = ['#ffd23f', '#ff5fc8', '#8f7bff']

let level, w, act, tab, tool, color, letter, kind, cam, mouse, drag, past, future, stroke, say
const letters = 'ABC'

// Open
export const drafts = () => recall('levels', [])
export const fresh = () => ({ id: Date.now().toString(36), level: blank(), beaten: false })
export function open(saved, hooks) {
  act = { ...hooks, saved }
  level = clean(saved.level)
  tab ??= 'Blocks'
  tool ??= '#'
  color ??= 0
  letter ??= 0
  kind ??= 'easy'
  cam = 0
  past = []
  future = []
  mouse = drag = stroke = null
  say = ''
  rebuild()
  tools()
  listen()
  if (!document.fullscreenElement) $('arena').scrollIntoView()
}
function keep() {
  const mine = { ...act.saved, level }
  act.saved = mine
  store('levels', [mine, ...drafts().filter((x) => x.id !== mine.id)].slice(0, 40))
}
export function beaten(ms) {
  act.saved.beaten = JSON.stringify(level)
  act.saved.time = ms
  keep()
}
const done = () => act.saved.beaten === JSON.stringify(level)
const jobs = () => level.desks.map((d, i) => ({ task: 'desk-' + i, tier: 0, hall: 0 }))
function rebuild() {
  w = build({ parts: ['own'], own: level, jobs: jobs(), rule: level.rule })
  w.done = {}
}
function change(edit) {
  const old = JSON.stringify(level)
  edit()
  level = clean(level)
  if (JSON.stringify(level) === old) return
  if (!stroke) past.push(old)
  else if (!stroke.saved) {
    past.push(old)
    stroke.saved = true
  }
  past = past.slice(-80)
  future = []
  rebuild()
  keep()
  status()
}
function jump(from, to) {
  if (!from.length) return
  to.push(JSON.stringify(level))
  level = JSON.parse(from.pop())
  rebuild()
  keep()
  tools()
}

// Paint
const put = (x, y, c) => (level.map[y - 1] = level.map[y - 1].slice(0, x) + c + level.map[y - 1].slice(x + 1))
const near = (a, b, x, y, far = 0.8) => Math.abs(a - x - 0.5) <= far && Math.abs(b - y - 0.5) <= far
function pick(x, y) {
  const at = {
    flags: ([a, b]) => a === x && b === y,
    desks: (d) => (d.x === x || d.x + 1 === x) && d.y === y,
    lifts: (l) => x + 0.5 > l.x && x + 0.5 < l.x + l.w && Math.abs(l.y - y) <= 0.6,
    saws: (s) => near(s.x, s.y, x, y) || near(s.x + s.dx, s.y + s.dy, x, y),
    portals: (p) => (p[0] === x && (p[1] === y || p[1] - 1 === y)) || (p[3] === x && (p[4] === y || p[4] - 1 === y)),
    hooks: ([a, b]) => near(a, b, x, y),
    ropes: ([a, b, n]) => a === x && y >= b && y < b + n,
    zips: (p) => near(p[0], p[1], x, y) || near(p[2], p[3], x, y),
    cannons: ([a, b]) => near(a, b, x, y, 1),
    orbs: ([a, b]) => near(a, b, x, y),
    bubbles: ([a, b, c]) => Math.abs(a - x - 0.5) <= 0.8 && y + 0.5 < b && y + 0.5 > c,
    lasers: (p) => p[0] === x && p[1] === y,
    mirrors: (p) => p[0] === x && p[1] === y,
    eyes: (p) => p[0] === x && p[1] === y,
    curtains: ([a]) => Math.abs(a - x - 0.5) < 0.6,
    flips: ([a, b]) => Math.abs(a - x) < 1 || Math.abs(b - x) < 1,
    lows: ([a, b]) => Math.abs(a - x) < 1 || Math.abs(b - x) < 1,
  }
  for (const name of lists) {
    const i = level[name].findIndex(at[name])
    if (i >= 0) return [name, i]
  }
}
function erase(x, y) {
  if (y < 1 || y > 11) return
  if (level.map[y - 1][x] !== '.') return change(() => put(x, y, '.'))
  const hit = !stroke?.saved && pick(x, y)
  if (hit) change(() => level[hit[0]].splice(hit[1], 1))
}
const swatch = () => ({ button: '123', lever: 'uvw', gate: 'UVW', bridge: 'XYZ' })[tool]?.[color] || (tool === 'door' ? '456'[letter] : tool)
function tap(x, y) {
  if (y < 1 || y > 11 || x < 0 || x >= level.wide) return
  const c = swatch()
  if (c.length === 1) return level.map[y - 1][x] !== c && change(() => put(x, y, c))
  if (stroke.once) return
  stroke.once = true
  const mid = [x + 0.5, y + 0.5]
  change(() => {
    if (tool === 'spot' || tool === 'exit') level[tool] = [x, y]
    if (tool === 'flag') level.flags.push([x, y])
    if (tool === 'hook') level.hooks.push(mid)
    if (tool === 'orb') level.orbs.push(mid)
    if (tool === 'mirror') level.mirrors.push([x, y])
    if (tool === 'eye') level.eyes.push([x, y, color + 1])
    if (tool === 'small' || tool === 'big') level.curtains.push([x + 0.5, tool === 'small' ? 1 : 0])
    if (tool === 'desk') {
      if (level.desks.length === 3) say = 'A level can have 3 terminals.'
      else level.desks.push({ x, y, kind })
    }
  })
}
const face = (x, y) => (level.map[y - 1]?.[x + 1] === '#' ? -1 : level.map[y - 1]?.[x - 1] === '#' ? 1 : 0)
function drop() {
  const [x, y, a, b] = drag
  drag = null
  const [dx, dy] = [a - x, b - y]
  say = ''
  change(() => {
    if (tool === 'saw') level.saws.push({ x: x + 0.5, y: y + 0.5, dx, dy })
    if (tool === 'zip') level.zips.push([x + 0.5, y + 0.5, a + 0.5, b + 0.5])
    if (tool === 'rope') level.ropes.push([x, Math.min(y, b), Math.max(3, Math.abs(dy) + 1)])
    if (tool === 'cannon') level.cannons.push([x + 0.5, y + 0.3, ...shot(dx, dy)])
    if (tool === 'bubble') level.bubbles.push([x + 0.5, Math.max(y, b) + 1, Math.min(y, b, Math.max(y, b) - 2) + 0.6])
    if (tool === 'low' || tool === 'flip') level[tool + 's'].push([Math.min(x, a), Math.max(x, a) + 1])
    if (tool === 'light') level.lasers.push(Math.abs(dx) >= Math.abs(dy) ? [x, y, dx < 0 ? -1 : 1, 0] : [x, y, 0, Math.sign(dy)])
    if (['go', 'ride', 'wired'].includes(tool)) level.lifts.push({ x: x - 1, y, w: 3, dx, dy, mode: tool === 'wired' ? color + 1 + '' : tool })
    if (tool !== 'portal') return
    const [f, k] = [face(x, y), face(a, b)]
    if (!f || !k) say = 'Put both ends right next to a wall.'
    else level.portals.push([x, y, f, a, b, k])
  })
  status()
}
const shot = (dx, dy) => (dx || dy ? [dx * 90, Math.min(-300, dy * 190)] : [420, -1000])

// Mouse
function where(e) {
  const r = $('lab').getBoundingClientRect()
  return [Math.floor((((e.clientX - r.left) / r.width) * wide + cam) / T), Math.floor((((e.clientY - r.top) / r.height) * tall) / T)]
}
function listen() {
  const view = $('lab')
  view.oncontextmenu = (e) => e.preventDefault()
  view.onpointerdown = (e) => {
    view.setPointerCapture(e.pointerId)
    mouse = where(e)
    stroke = { off: e.button === 2 || tool === 'erase' }
    if (stroke.off) return erase(...mouse)
    if (drags.includes(tool)) return (drag = [...mouse, ...mouse])
    tap(...mouse)
  }
  view.onpointermove = (e) => {
    const old = mouse
    mouse = where(e)
    if (!stroke) return
    if (drag) return ([drag[2], drag[3]] = [Math.max(0, Math.min(level.wide - 1, mouse[0])), Math.max(1, Math.min(11, mouse[1]))])
    const steps = Math.max(Math.abs(mouse[0] - old[0]), Math.abs(mouse[1] - old[1]), 1)
    for (let i = 1; i <= steps; i++) {
      const [x, y] = [0, 1].map((k) => Math.round(old[k] + ((mouse[k] - old[k]) * i) / steps))
      stroke.off ? erase(x, y) : tap(x, y)
    }
  }
  view.onpointerup = view.onpointercancel = () => {
    if (drag) drop()
    stroke = null
    status()
  }
  view.onpointerleave = () => (mouse = stroke ? mouse : null)
  view.onwheel = (e) => {
    e.preventDefault()
    scroll(e.deltaX + e.deltaY)
  }
}
function quiet() {
  const view = $('lab')
  for (const k of ['oncontextmenu', 'onpointerdown', 'onpointermove', 'onpointerup', 'onpointercancel', 'onpointerleave', 'onwheel']) view[k] = null
}
const scroll = (d) => (cam = Math.max(0, Math.min(level.wide * T - wide, cam + d)))
const held = new Set()
export function key(e, down) {
  if (/^(KeyA|KeyD|ArrowLeft|ArrowRight)$/.test(e.code)) {
    e.preventDefault()
    down ? held.add(e.code) : held.delete(e.code)
  }
  if (!down) return
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
    e.preventDefault()
    e.shiftKey ? jump(future, past) : jump(past, future)
  }
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyY') {
    e.preventDefault()
    jump(future, past)
  }
}

// Draw
export function draw(g, size, now, dt) {
  if (held.has('KeyA') || held.has('ArrowLeft')) scroll(-900 * dt)
  if (held.has('KeyD') || held.has('ArrowRight')) scroll(900 * dt)
  cam = Math.max(0, Math.min(level.wide * T - wide, cam))
  w.time += dt
  for (const l of w.lifts) Object.assign(l, { px: l.x * T, py: l.y * T })
  g.setTransform(size, 0, 0, size, 0, 0)
  const start = { x: w.spot[0], y: w.spot[1], face: 1, step: 0, hot: recall('hot', true), ground: true, high: 52 }
  paint(g, w, { cam, now, dt, calm: true, scale: size, at: level.look, people: [start], pets: [], near: null, title: (id) => level.desks[id.slice(5)]?.kind + ' problem' })
  g.setTransform(size, 0, 0, size, 0, 0)
  g.translate(-cam, 0)
  g.fillStyle = 'rgba(255, 255, 255, 0.07)'
  for (let x = Math.floor(cam / T); x <= (cam + wide) / T; x++) g.fillRect(x * T, 0, 1, tall)
  for (let y = 0; y < 12; y++) g.fillRect(cam, y * T, wide, 1)
  const dots = (color, x, y, a, b) => {
    g.strokeStyle = color
    g.lineWidth = 3
    g.setLineDash([8, 6])
    g.beginPath()
    g.moveTo(x * T, y * T)
    g.lineTo(a * T, b * T)
    g.stroke()
    g.setLineDash([])
  }
  text(g, 'Start', w.spot[0], w.spot[1] - 74, 14, '#ffffff')
  for (const l of level.lifts) {
    const ink = +l.mode ? inks[l.mode - 1] : l.mode === 'ride' ? '#5dff8f' : '#ffffff'
    dots(ink, l.x + l.w / 2, l.y + 0.2, l.x + l.dx + l.w / 2, l.y + l.dy + 0.2)
    g.globalAlpha = 0.4
    box(g, (l.x + l.dx) * T, (l.y + l.dy) * T, l.w * T, 14, 5, ink)
    g.globalAlpha = 1
  }
  for (const [x, y, vx, vy] of level.cannons) arc(g, x, y, vx, vy)
  for (let y = 1; y < 12; y++)
    for (let x = Math.max(0, Math.floor(cam / T)); x < Math.min(level.wide, (cam + wide) / T); x++) {
      const c = level.map[y - 1][x]
      if ('456'.includes(c)) text(g, letters[c - 4], (x + 0.5) * T, (y + 0.5) * T, 22, '#ffffff')
      if ('XYZ'.includes(c)) box(g, x * T + 2, y * T + 2, T - 4, 12, 3, inks['XYZ'.indexOf(c)] + '88')
    }
  if (drag) {
    const [x, y, a, b] = drag
    if (tool === 'cannon') arc(g, x + 0.5, y + 0.3, ...shot(a - x, b - y))
    else if (tool === 'low' || tool === 'flip') {
      g.fillStyle = 'rgba(200, 160, 255, 0.35)'
      g.fillRect(Math.min(x, a) * T, 0, (Math.abs(a - x) + 1) * T, tall)
    } else dots('#5dff8f', x + 0.5, y + 0.5, a + 0.5, b + 0.5)
  }
  if (!mouse) return
  const [x, y] = mouse
  g.strokeStyle = tool === 'erase' || stroke?.off ? '#ff4d5e' : '#5dff8f'
  g.lineWidth = 3
  g.strokeRect(x * T + 1.5, y * T + 1.5, (tool === 'desk' ? 2 : 1) * T - 3, T - 3)
}
function arc(g, x, y, vx, vy) {
  g.fillStyle = '#ffb02e'
  for (let i = 0; i < 26; i++) {
    const t = i * 0.05
    g.beginPath()
    g.arc(x * T + vx * t, y * T + vy * t + 950 * t * t, 4, 0, 7)
    g.fill()
  }
}

// Tools
const rules = { '': 'No special rule', ice: 'Ice floors', tiny: 'Tiny player', flip: 'Upside down', moon: 'Low gravity', dark: 'Lights out' }
const option = (value, name, on) => `<option value="${value}" ${on ? 'selected' : ''}>${name}</option>`
function status() {
  if (!$('note')) return
  $('note').textContent = say || help[tool] || (tool === 'erase' ? 'Click or drag to erase.' : 'Click or drag to place. Right click erases.')
  $('beat').textContent = done() ? 'You beat this version. You can share it.' : 'Beat it once in a test to share it.'
  $('share').disabled = !done()
  $('undo').disabled = !past.length
  $('redo').disabled = !future.length
}
function tools() {
  const extra = colored.includes(tool)
    ? `<label>Color <select id="tint">${colors.map((x, i) => option(i, x, i === color)).join('')}</select></label>`
    : tool === 'door'
      ? `<label>Letter <select id="letter">${[...letters].map((x, i) => option(i, x, i === letter)).join('')}</select></label>`
      : tool === 'desk'
        ? `<label>Problem <select id="kind">${kinds.map((x) => option(x, x[0].toUpperCase() + x.slice(1), x === kind)).join('')}</select></label>`
        : ''
  $('tools').hidden = false
  $('tools').innerHTML = `<div class="row"><input id="lname" maxlength="28" aria-label="Level name" value="${esc(level.name)}">
    <label>Theme <select id="look">${themes.map((t, i) => option(i, t.name, i === level.look)).join('')}</select></label>
    <label>Rule <select id="rule">${Object.entries(rules).map(([k, v]) => option(k, v, k === level.rule)).join('')}</select></label>
    <label>Length <input id="long" type="number" min="24" max="120" step="4" value="${level.wide}"></label>
    <button class="secondary" id="undo">Undo</button><button class="secondary" id="redo">Redo</button>
    <span class="end"><button class="primary" id="test">Test it</button><button class="secondary" id="share">Share</button><button class="secondary" id="list">My levels</button><button class="secondary" id="away">Leave</button></span></div>
    <div class="kit" role="tablist">${Object.keys(groups).map((x) => `<button class="tab" role="tab" data-tab="${x}" aria-selected="${x === tab}">${x}</button>`).join('')}</div>
    <div class="kit"><button class="secondary" data-tool="erase" aria-pressed="${tool === 'erase'}">Eraser</button>${Object.entries(groups[tab]).map(([id, x]) => `<button class="secondary" data-tool="${esc(id)}" aria-pressed="${id === tool}">${x}</button>`).join('')}${extra}</div>
    <div class="row"><span id="note" class="hint" role="status"></span><span id="beat" class="hint"></span></div>
    <p id="sent" role="status"></p>`
  for (const b of $('tools').querySelectorAll('[data-tab]'))
    b.onclick = () => {
      tab = b.dataset.tab
      tool = Object.keys(groups[tab])[0]
      say = ''
      tools()
    }
  for (const b of $('tools').querySelectorAll('[data-tool]'))
    b.onclick = () => {
      tool = b.dataset.tool
      say = ''
      tools()
    }
  if ($('tint')) $('tint').onchange = (e) => (color = +e.target.value)
  if ($('letter')) $('letter').onchange = (e) => (letter = +e.target.value)
  if ($('kind')) $('kind').onchange = (e) => (kind = e.target.value)
  $('lname').onchange = (e) => change(() => (level.name = e.target.value))
  $('look').onchange = (e) => change(() => (level.look = +e.target.value))
  $('rule').onchange = (e) => change(() => (level.rule = e.target.value))
  $('long').onchange = (e) => {
    change(() => (level.wide = +e.target.value))
    e.target.value = level.wide
  }
  $('undo').onclick = () => jump(past, future)
  $('redo').onclick = () => jump(future, past)
  $('test').onclick = () => {
    close()
    act.test(level)
  }
  $('list').onclick = () => {
    close()
    act.list()
  }
  $('away').onclick = () => {
    close()
    act.leave()
  }
  $('share').onclick = share
  status()
}
export function close() {
  keep()
  quiet()
  held.clear()
  $('tools').hidden = true
}
async function share() {
  const link = location.origin + '/game#level=' + (await pack(level))
  $('sent').innerHTML = `<button class="secondary" id="copy">Copy link</button> <button class="secondary" id="short">Get a short code</button> <span id="how"></span>`
  $('copy').onclick = async () => {
    await navigator.clipboard.writeText(link)
    $('how').textContent = 'Copied. Anyone who opens the link can play your level.'
  }
  $('short').onclick = async () => {
    $('how').textContent = 'Saving…'
    try {
      const { code } = await act.publish(level)
      $('how').innerHTML = `Your code is <b class="code">${code}</b>. Friends type it under Levels.`
    } catch (e) {
      $('how').textContent = e.message + ' The link works without an account.'
    }
  }
}
export { unpack }
