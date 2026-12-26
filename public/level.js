const tiles = '.#=i<>{}h~-%fsCoO!^123uvwUVWXYZ456'
const whole = (x, a, b) => Math.max(a, Math.min(b, Math.round(Number(x) || 0)))
const half = (x, a, b) => Math.max(a, Math.min(b, Math.round((Number(x) || 0) * 2) / 2))
const list = (x, most) => (Array.isArray(x) ? x : []).slice(0, most)
export const kinds = ['easy', 'medium', 'hard', 'quick']
export const rows = 11

export function blank(wide = 48) {
  const map = Array.from({ length: rows }, (_, y) => (y > 8 ? '#' : '.').repeat(wide))
  return clean({ name: 'My level', wide, map, spot: [2, 9], exit: [wide - 5, 9] })
}
export function clean(raw) {
  const wide = whole(raw?.wide, 24, 120)
  const x = (v) => whole(v, 0, wide - 1)
  const y = (v) => whole(v, 1, rows)
  const at = (v) => half(v, 0, wide)
  const up = (v) => half(v, 0.5, rows + 1)
  return {
    v: 1,
    name: String(raw?.name ?? '').replace(/[^\p{L}\p{N} .,!?'-]/gu, '').trim().slice(0, 28) || 'My level',
    look: whole(raw?.look, 0, 5),
    rule: ['ice', 'tiny', 'flip', 'moon', 'dark'].includes(raw?.rule) ? raw.rule : '',
    wide,
    map: Array.from({ length: rows }, (_, i) => [...String(raw?.map?.[i] ?? '').padEnd(wide, i > 8 ? '#' : '.').slice(0, wide)].map((c) => (tiles.includes(c) ? c : '.')).join('')),
    spot: [x(raw?.spot?.[0]), y(raw?.spot?.[1])],
    exit: [x(raw?.exit?.[0]), y(raw?.exit?.[1])],
    flags: list(raw?.flags, 12).map((f) => [x(f?.[0]), y(f?.[1])]),
    desks: list(raw?.desks, 3).map((d) => ({ x: whole(d?.x, 0, wide - 2), y: y(d?.y), kind: kinds.includes(d?.kind) ? d.kind : 'easy' })),
    lifts: list(raw?.lifts, 16).map((l) => ({ x: at(l?.x), y: up(l?.y), w: whole(l?.w, 1, 6), dx: half(l?.dx, -40, 40), dy: half(l?.dy, -10, 10), mode: ['go', 'ride', '1', '2', '3'].includes(l?.mode) ? l.mode : 'go' })),
    saws: list(raw?.saws, 24).map((s) => ({ x: at(s?.x), y: up(s?.y), dx: half(s?.dx, -40, 40), dy: half(s?.dy, -10, 10) })),
    portals: list(raw?.portals, 9).map((p) => [x(p?.[0]), y(p?.[1]), p?.[2] < 0 ? -1 : 1, x(p?.[3]), y(p?.[4]), p?.[5] < 0 ? -1 : 1]),
    hooks: list(raw?.hooks, 24).map((p) => [at(p?.[0]), up(p?.[1])]),
    ropes: list(raw?.ropes, 16).map((p) => [x(p?.[0]), y(p?.[1]), whole(p?.[2], 2, 9)]),
    zips: list(raw?.zips, 12).map((p) => [at(p?.[0]), up(p?.[1]), at(p?.[2]), up(p?.[3])]).filter((p) => Math.abs(p[2] - p[0]) >= 2),
    cannons: list(raw?.cannons, 12).map((p) => [at(p?.[0]), up(p?.[1]), whole(p?.[2], -900, 900), whole(p?.[3], -1250, 0)]),
    orbs: list(raw?.orbs, 30).map((p) => [at(p?.[0]), up(p?.[1])]),
    bubbles: list(raw?.bubbles, 12).map((p) => [at(p?.[0]), up(p?.[1]), up(p?.[2])]).filter((p) => p[1] - p[2] >= 2),
    flips: list(raw?.flips, 8).map((p) => [at(p?.[0]), at(p?.[1])]).filter((p) => p[1] > p[0]),
    lows: list(raw?.lows, 8).map((p) => [at(p?.[0]), at(p?.[1])]).filter((p) => p[1] > p[0]),
    lasers: list(raw?.lasers, 6).map((p) => (p?.[2] ? [x(p[0]), y(p[1]), p[2] < 0 ? -1 : 1, 0] : [x(p?.[0]), y(p?.[1]), 0, p?.[3] < 0 ? -1 : 1])),
    mirrors: list(raw?.mirrors, 20).map((p) => [x(p?.[0]), y(p?.[1])]),
    eyes: list(raw?.eyes, 6).map((p) => [x(p?.[0]), y(p?.[1]), whole(p?.[2], 1, 3)]),
    curtains: list(raw?.curtains, 12).map((p) => [at(p?.[0]), p?.[1] ? 1 : 0]),
  }
}

// Links
export async function pack(level) {
  const stream = new Blob([JSON.stringify(level)]).stream().pipeThrough(new CompressionStream('deflate-raw'))
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}
export async function unpack(text) {
  const bytes = Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  return clean(JSON.parse(await new Response(stream).text()))
}
