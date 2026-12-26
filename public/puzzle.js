import { esc } from './text.js'
import { answers, breaks } from './quick.js'
import { $ } from './ui.js'

const mark = (s) => esc(s).replace(/`(.+?)`/g, '<code>$1</code>')
const paints = { wall: '#0a0f1e', start: '#1f8a4c', end: '#b8862b', water: '#1f6fc9', plain: '#1b2646' }

// Boards
const row = (b) => `<div class="cells">${b.cells.map((x, i) => `<button type="button" class="cell" data-cell="${i}"><b>${esc(x)}</b><i>${i}</i></button>`).join('')}</div>`
const grid = (b) =>
  `<div class="cells grid" style="grid-template-columns: repeat(${b.wide}, minmax(0, 46px))">${b.cells.map((x, i) => `<button type="button" class="cell" data-cell="${i}" aria-label="row ${Math.floor(i / b.wide)}, column ${i % b.wide}, ${esc(x || b.colors?.[i] || 'empty')}" style="background: ${paints[b.colors?.[i]] || paints.plain}"><b>${esc(x)}</b></button>`).join('')}</div>`
function graph(b) {
  const spot = b.nodes.map((n) => [30 + n.x * 5.4, 28 + n.y * 2.5])
  const tags = []
  const far = (p, [i, j]) => {
    const [[x, y], [a, c]] = [spot[i], spot[j]]
    const t = Math.max(0, Math.min(1, ((p[0] - x) * (a - x) + (p[1] - y) * (c - y)) / ((a - x) ** 2 + (c - y) ** 2)))
    return Math.hypot(p[0] - x - (a - x) * t, p[1] - y - (c - y) * t)
  }
  const room = (p, own) => Math.min(40, ...b.edges.filter((e) => e !== own).map((e) => far(p, e) * 1.6), ...tags.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])), ...spot.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])))
  const lines = b.edges.map((e) => {
    const [i, j, label] = e
    const [[x, y], [a, c]] = [spot[i], spot[j]]
    const long = Math.hypot(a - x, c - y)
    const [dx, dy] = [(a - x) / long, (c - y) / long]
    const [mx, my] = label === undefined ? [] : [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74].map((t) => [x + (a - x) * t, y + (c - y) * t]).sort((p, q) => room(q, e) - room(p, e))[0]
    if (label !== undefined) tags.push([mx, my])
    return [`<line x1="${x + dx * 20}" y1="${y + dy * 20}" x2="${a - dx * 22}" y2="${c - dy * 22}" ${b.arrows ? 'marker-end="url(#tip-end)"' : ''}/>`, label === undefined ? '' : `<text class="cost" x="${mx}" y="${my + 5}">${esc(label)}</text>`]
  })
  return `<svg class="graph" viewBox="0 0 600 306"><defs><marker id="tip-end" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8fa3d8"/></marker></defs>${lines.map((x) => x[0]).join('')}${lines.map((x) => x[1]).join('')}
    ${spot.map(([x, y], i) => `<g class="cell" data-cell="${i}" role="button" tabindex="0" aria-label="node ${esc(b.nodes[i].label)}"><circle cx="${x}" cy="${y}" r="20"/><text x="${x}" y="${y + 6}">${esc(b.nodes[i].label)}</text></g>`).join('')}</svg>`
}
const boards = { row, grid, graph }

// Kinds
const body = {
  text: () => '<input id="guess" autocomplete="off" spellcheck="false" aria-label="Your answer" placeholder="Your answer">',
  hack: () => '<input id="guess" autocomplete="off" spellcheck="false" aria-label="Your input" placeholder="Your input">',
  pick: (t) => `<div class="picks${t.picks.some((x) => x.length > 14) ? ' long' : ''}">${t.picks.map((x, i) => `<button type="button" class="secondary" data-pick="${i}">${mark(x)}</button>`).join('')}</div>`,
  order: (t, was) => `<ol class="stack">${(was || t.items).map((x) => `<li tabindex="0" data-card="${t.items.indexOf(x)}">${esc(x)}</li>`).join('')}</ol>`,
  tap: (t) => boards[t.board.type](t.board),
  fill(t, was) {
    let n = 0
    return `<table class="fill"><thead><tr>${t.head.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((x) => `<td>${x === null ? `<input autocomplete="off" spellcheck="false" aria-label="blank ${n + 1}" value="${esc(was?.[n++] || '')}">` : esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
  },
}
const tips = { order: 'Drag the cards, or pick one with Tab and move it with the arrow keys.', tap: 'Tap in order. Tap the last one again to undo.' }
const same = (a, b) => a.trim().replace(/\s+/g, ' ') === b

export function puzzle(task, was, { settle, keep, shut }) {
  const kind = task.kind === 'out' ? 'text' : task.kind === 'big' ? 'pick' : task.kind
  const box = $('panel')
  const side = task.code && !(kind === 'fill' && task.head.length > 5) && kind !== 'text' && kind !== 'hack' && (kind !== 'pick' || task.picks.some((x) => x.length > 14))
  box.className = 'over puzzle' + (side ? ' big' : '') + (task.code?.split('\n').length > 9 || task.items?.length > 6 ? ' dense' : '')
  box.hidden = false
  const note = kind === 'hack' ? `Input: ${esc(task.format)} This solution is wrong. Find an input that breaks it.` : kind === 'tap' && task.any ? 'Tap every right one, in any order. Tap again to undo.' : tips[kind] || ''
  box.innerHTML = `<h1>${esc(task.name)}</h1><p>${mark(task.goal)}</p>${note ? `<p class="hint">${note}</p>` : ''}
    <form><div class="${side ? 'halves' : ''}">${task.code ? `<pre class="snip">${esc(task.code)}</pre>` : ''}<div>${body[kind](task, was)}</div></div>
    <p id="said" role="status"></p>
    <div class="row">${kind === 'pick' ? '' : `<button class="primary">${kind === 'hack' ? 'Hack' : 'Check'}</button>`}<button type="button" class="secondary" id="shut">Close (Esc)</button></div></form>`
  $('shut').onclick = shut
  const form = box.querySelector('form')
  const each = (what) => [...box.querySelectorAll(what)]
  const cards = () => each('.stack li').map((x) => task.items[x.dataset.card])
  const taps = kind === 'tap' ? [...(was || [])] : []

  if (kind === 'pick')
    for (const b of each('[data-pick]'))
      b.onclick = () => {
        b.disabled = true
        settle(task.picks[b.dataset.pick] === task.answer, 'Not that one.')
      }

  if (kind === 'order')
    for (const card of each('.stack li')) {
      card.onpointerdown = (e) => {
        card.setPointerCapture(e.pointerId)
        card.classList.add('held')
      }
      card.onpointermove = (e) => {
        if (!card.classList.contains('held')) return
        const [up, down] = [card.previousElementSibling, card.nextElementSibling]
        const mid = (x) => x.getBoundingClientRect().top + x.offsetHeight / 2
        if (up && e.clientY < mid(up)) card.after(up)
        else if (down && e.clientY > mid(down)) card.before(down)
      }
      card.onlostpointercapture = () => {
        card.classList.remove('held')
        keep(cards())
      }
      card.onkeydown = (e) => {
        if (e.key === 'ArrowUp') card.previousElementSibling?.before(card)
        else if (e.key === 'ArrowDown') card.nextElementSibling?.after(card)
        else return
        e.preventDefault()
        card.focus()
        keep(cards())
      }
    }

  const show = () => {
    for (const c of each('.cell')) {
      const n = taps.indexOf(+c.dataset.cell)
      c.classList.toggle('on', n >= 0)
      c.classList.remove('bad')
      c.querySelector('.turn')?.remove()
      if (n < 0 || task.any) continue
      const at = c.querySelector('circle')
      if (at) c.insertAdjacentHTML('beforeend', `<g class="turn"><circle cx="${+at.getAttribute('cx') + 17}" cy="${at.getAttribute('cy') - 17}" r="10"/><text x="${+at.getAttribute('cx') + 17}" y="${at.getAttribute('cy') - 12}">${n + 1}</text></g>`)
      else c.insertAdjacentHTML('beforeend', `<em class="turn">${n + 1}</em>`)
    }
  }
  if (kind === 'tap') {
    for (const c of each('.cell')) {
      c.onclick = () => {
        const i = +c.dataset.cell
        if (!taps.includes(i)) taps.push(i)
        else if (task.any || taps.at(-1) === i) taps.splice(taps.indexOf(i), 1)
        show()
        keep([...taps])
      }
      c.onkeydown = (e) => {
        if (c.tagName !== 'g' || (e.key !== 'Enter' && e.key !== ' ')) return
        e.preventDefault()
        c.onclick()
      }
    }
    show()
  }

  const blanks = each('.fill input')
  blanks.forEach((b, i) => {
    b.oninput = () => {
      b.classList.remove('bad')
      keep(blanks.map((x) => x.value))
    }
    b.onkeydown = (e) => {
      if (e.key !== 'Enter' || i === blanks.length - 1) return
      e.preventDefault()
      blanks[i + 1].focus()
    }
  })

  form.onsubmit = (e) => {
    e.preventDefault()
    if (kind === 'text') return settle(task.kind === 'out' ? answers(task, $('guess').value) : same($('guess').value, task.answer), 'Not quite. Try once more.')
    if (kind === 'hack') {
      const r = breaks(task, $('guess').value)
      if (r.bad) return ($('said').textContent = r.bad)
      return settle(r.done, `Both print ${r.right}. Try another input.`)
    }
    if (kind === 'order') {
      const now = cards()
      const at = now.findIndex((x, i) => x !== task.answer[i])
      each('.stack li').forEach((x, i) => x.classList.toggle('good', at < 0 || i < at))
      return settle(at < 0, at ? `The first ${at === 1 ? 'card is' : at + ' cards are'} right.` : 'The first card is wrong.')
    }
    if (kind === 'fill') {
      const bad = blanks.filter((b, i) => !same(b.value, task.answer[i]))
      for (const b of blanks) b.classList.toggle('bad', bad.includes(b))
      return settle(!bad.length, bad.length === 1 ? 'One cell is wrong.' : `${bad.length} cells are wrong.`)
    }
    if (!taps.length) return ($('said').textContent = task.any ? 'Tap the right ones first.' : 'Tap the first one.')
    if (task.any) {
      const bad = taps.filter((i) => !task.answer.includes(i))
      for (const c of each('.cell')) c.classList.toggle('bad', bad.includes(+c.dataset.cell))
      return settle(!bad.length && taps.length === task.answer.length, bad.length ? 'The red ones are wrong.' : 'Right so far, but some are missing.')
    }
    const at = taps.findIndex((x, i) => x !== task.answer[i])
    if (at < 0) return settle(taps.length === task.answer.length, 'Right so far, but there is more.')
    const wrong = taps[at]
    taps.length = at
    show()
    keep([...taps])
    for (const c of each('.cell')) c.classList.toggle('bad', +c.dataset.cell === wrong)
    settle(false, `Tap ${at + 1} was wrong. Go on from there.`)
  }
  ;($('guess') || blanks[0])?.focus()
}
