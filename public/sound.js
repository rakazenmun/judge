import { recall, store } from './ui.js'

const level = { fx: 0.7, music: 0.45, ...recall('sound', {}) }
let ctx, end, out, music, soft, hiss
let room = -1
let beat = 0
let next = 0
let quiet = false
let mute = recall('mute', false)

export const volume = (kind) => level[kind]
export const muted = () => mute
export function setVolume(kind, value) {
  level[kind] = value
  store('sound', level)
  mix()
}
export function toggle() {
  mute = !mute
  store('mute', mute)
  mix()
  return mute
}
function mix() {
  if (!ctx) return
  out.gain.setTargetAtTime(mute ? 0 : level.fx, ctx.currentTime, 0.02)
  music.gain.setTargetAtTime(mute || room < 0 ? 0 : level.music * 0.5, ctx.currentTime, 0.2)
  soft.frequency.setTargetAtTime(quiet ? 480 : 9000, ctx.currentTime, 0.25)
}
export function tape() {
  if (!ctx) return
  const to = ctx.createMediaStreamDestination()
  end.connect(to)
  return to.stream
}
export function wake() {
  if (ctx) return ctx.resume()
  ctx = new AudioContext()
  out = ctx.createGain()
  music = ctx.createGain()
  soft = ctx.createBiquadFilter()
  const press = ctx.createDynamicsCompressor()
  out.gain.value = music.gain.value = 0
  soft.frequency.value = 9000
  music.connect(soft).connect(press)
  out.connect(press).connect(ctx.destination)
  end = press
  hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = hiss.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  mix()
  setInterval(plan, 60)
}

// Voices
function tone(from, to, long, { type = 'sine', gain = 0.3, at = 0, start = 0.004, into = out } = {}) {
  const t = ctx.currentTime + at
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(from, t)
  o.frequency.exponentialRampToValueAtTime(to, t + long)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + start)
  g.gain.exponentialRampToValueAtTime(0.0001, t + long)
  o.connect(g).connect(into)
  o.start(t)
  o.stop(t + long + 0.02)
}
function noise(from, to, long, { gain = 0.3, at = 0, type = 'bandpass', q = 1, into = out } = {}) {
  const t = ctx.currentTime + at
  const n = ctx.createBufferSource()
  const f = ctx.createBiquadFilter()
  const g = ctx.createGain()
  n.buffer = hiss
  f.type = type
  f.Q.value = q
  f.frequency.setValueAtTime(from, t)
  f.frequency.exponentialRampToValueAtTime(to, t + long)
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + long)
  n.connect(f).connect(g).connect(into)
  n.start(t, Math.random() * 0.4)
  n.stop(t + long + 0.02)
}
const tune = (notes, gap, o) => notes.forEach((n, i) => tone(n, n, o.long || 0.25, { ...o, at: i * gap }))

// Effects
const effects = {
  jump: () => tone(230, 520, 0.13, { type: 'triangle', gain: 0.22 }),
  wall: () => (tone(300, 640, 0.12, { type: 'triangle', gain: 0.24 }), noise(900, 400, 0.07, { gain: 0.2 })),
  land: (hard = 400) => tone(130, 55, 0.1, { gain: Math.min(0.45, hard / 1400) }),
  dash: () => (noise(500, 3800, 0.2, { gain: 0.4, q: 2 }), tone(160, 420, 0.14, { type: 'sawtooth', gain: 0.08 })),
  splash: () => (noise(1500, 300, 0.35, { gain: 0.4 }), tone(420, 140, 0.18, { gain: 0.15 })),
  spring: () => tone(170, 880, 0.26, { type: 'square', gain: 0.1 }),
  die: () => (tone(420, 60, 0.42, { type: 'sawtooth', gain: 0.18 }), noise(1200, 90, 0.4, { gain: 0.3 })),
  born: () => tune([330, 494, 659], 0.06, { type: 'triangle', gain: 0.12 }),
  gem: () => tune([988, 1319], 0.07, { gain: 0.2, long: 0.22 }),
  lever: () => (tone(180, 90, 0.07, { type: 'square', gain: 0.14 }), tone(420, 380, 0.08, { type: 'square', gain: 0.08, at: 0.07 })),
  button: () => tone(260, 390, 0.1, { type: 'square', gain: 0.1 }),
  grab: () => tone(200, 330, 0.09, { type: 'triangle', gain: 0.22 }),
  toss: () => noise(400, 1600, 0.16, { gain: 0.28, q: 1.5 }),
  place: () => (tone(110, 60, 0.12, { gain: 0.4 }), noise(700, 200, 0.06, { gain: 0.2 })),
  warp: () => (tone(1200, 180, 0.22, { gain: 0.18 }), tone(180, 1500, 0.24, { gain: 0.16, at: 0.06 })),
  flip: () => tone(700, 170, 0.34, { type: 'triangle', gain: 0.2 }),
  door: () => (noise(220, 900, 0.55, { gain: 0.4, q: 0.8 }), tone(60, 95, 0.5, { gain: 0.35 }), tone(80, 40, 0.2, { gain: 0.5, at: 0.45 })),
  open: () => tune([523, 784], 0.05, { type: 'triangle', gain: 0.12, long: 0.14 }),
  miss: () => (tone(196, 185, 0.22, { type: 'sawtooth', gain: 0.12 }), tone(147, 131, 0.35, { type: 'sawtooth', gain: 0.12, at: 0.16 })),
  solve: () => {
    tone(120, 34, 0.7, { gain: 0.8 })
    noise(6000, 500, 0.8, { gain: 0.3 })
    tune([523, 659, 784, 1047, 1319], 0.075, { type: 'triangle', gain: 0.24, long: 0.5 })
    for (const n of [523, 659, 784]) tone(n, n, 1.1, { type: 'sawtooth', gain: 0.05, at: 0.36 })
  },
  unlock: () => (tone(70, 40, 1, { gain: 0.6 }), tune([392, 523, 659, 784, 1047, 1568], 0.09, { type: 'triangle', gain: 0.2, long: 0.6 })),
  win: () => tune([523, 523, 659, 784, 659, 784, 1047], 0.12, { type: 'square', gain: 0.09, long: 0.3 }),
  orb: () => tune([587, 880, 1175], 0.045, { type: 'triangle', gain: 0.18, long: 0.2 }),
  hop: () => tone(330, 900, 0.14, { type: 'triangle', gain: 0.2 }),
  save: () => (tone(900, 220, 0.3, { type: 'triangle', gain: 0.25 }), noise(3000, 800, 0.2, { gain: 0.25 })),
  boom: () => (tone(150, 38, 0.4, { gain: 0.8 }), noise(1400, 120, 0.4, { gain: 0.5 })),
  catch: () => tone(520, 700, 0.07, { type: 'square', gain: 0.08 }),
  bubble: () => tone(420, 1250, 0.09, { gain: 0.25 }),
  slide: () => noise(2600, 700, 0.35, { gain: 0.25 }),
  boost: () => tone(240, 980, 0.22, { type: 'sawtooth', gain: 0.1 }),
  size: () => tune([880, 660, 440], 0.05, { type: 'triangle', gain: 0.16, long: 0.12 }),
  mirror: () => tune([1319, 1760], 0.05, { gain: 0.12, long: 0.16 }),
  emote: () => tune([660, 880], 0.07, { gain: 0.15, long: 0.12 }),
}
export function sound(name, x) {
  if (ctx && !mute && level.fx) effects[name](x)
}

// Music
const keys = [
  [45, 41, 48, 43],
  [40, 48, 43, 50],
  [38, 46, 41, 45],
]
const hum = (n) => 440 * 2 ** ((n - 69) / 12)
export function song(at) {
  if (room === at) return
  room = at
  beat = 0
  next = ctx ? ctx.currentTime + 0.1 : 0
  mix()
}
export function hush(on) {
  if (quiet === on) return
  quiet = on
  mix()
}
function plan() {
  if (room < 0 || mute || !level.music || document.hidden) return (next = ctx.currentTime + 0.1)
  const step = 60 / (104 + (room % 3) * 12) / 4
  if (next < ctx.currentTime) next = ctx.currentTime + 0.05
  for (; next < ctx.currentTime + 0.18; next += step) play(beat++, next - ctx.currentTime, step)
}
function play(i, at, step) {
  const bar = Math.floor(i / 16)
  const root = keys[room % 3][bar % 4]
  const third = [45, 40, 38, 50].includes(root) ? 3 : 4
  const s = i % 16
  const o = { at, into: music }
  if (s === 0) for (const n of [12, 12 + third, 19]) tone(hum(root + n), hum(root + n), step * 15, { ...o, type: 'triangle', gain: 0.09, start: 0.4 })
  if ([0, 3, 6, 8, 11, 14].includes(s)) tone(hum(root - (s === 14 ? 0 : 12)), hum(root - (s === 14 ? 0 : 12)), step * 2, { ...o, type: 'sawtooth', gain: 0.13 })
  const build = Math.min(3, (room % 3) + Math.floor(bar / 8))
  if (build > 0 && s % 4 === 0) tone(130, 42, 0.16, { ...o, gain: 0.55 })
  if (build > 0 && s % 8 === 4) noise(1800, 900, 0.14, { ...o, gain: 0.24 })
  if (s % 2 && (build > 1 || s % 4 === 3)) noise(8000, 9000, 0.04, { ...o, gain: 0.1, type: 'highpass' })
  if (build > 1 || bar % 4 > 1) {
    const n = root + 24 + [0, third, 7, 12, 7, third, 12, 7][s % 8]
    tone(hum(n), hum(n), step * 1.6, { ...o, type: 'square', gain: 0.035 })
  }
}
document.addEventListener('visibilitychange', () => ctx && (document.hidden ? ctx.suspend() : ctx.resume()))
