import { $, say, again } from './ui.js'
import { esc } from './text.js'
import * as offline from './offline.js'
import { state, find, history, load, note, refresh, upload } from './data.js'
import { friends } from './friends.js'
import { clock, draw, ends, inside, limit, pick, share, tally, total } from './race.js'

const all = () => JSON.parse(state.me.notes?.contest || '[]')
async function change(edit) {
  if (!offline.on()) await refresh().catch(() => {})
  note('contest', JSON.stringify(edit(all()).slice(-50)))
  if (!offline.on()) upload().catch(() => {})
}

const practice = () => {
  const c = all().at(-1)
  return c && Date.now() < ends(c) ? c : null
}
const live = () =>
  [...(state.me.contests || []), practice()].filter((c) => c && c.start <= Date.now() && Date.now() < ends(c))
export const home = (code) => live().find((c) => c.codes?.includes(code))

// Timer
let was,
  next = 0
const redraw = () => /^\/(contest(\/\w{8})?$|problem\/|submission\/)/.test(location.pathname) && again()
export function tick() {
  const [c] = live()
  $('race').textContent = c ? 'Contest ' + clock(ends(c) - Date.now()) : 'Contest'
  if ($('clock')) $('clock').textContent = clock($('clock').dataset.until - Date.now())
  const late = was && !c && Date.now() >= limit(was)
  was = c
  if (late) {
    say('Time is up. The Contest page shows your result.')
    offline.on() ? redraw() : load().then(redraw, redraw)
  }
  const starts = !offline.on() && state.me.contests?.some((c) => !c.codes && Date.now() >= c.start)
  if (!starts || Date.now() < next) return
  next = Date.now() + 3000
  Promise.all([load(), refresh()]).then(() => {
    if (!live()[0]?.codes) return
    say('Your contest has started. The Contest page shows the problems.')
    redraw()
  }, console.error)
}

// Problems
function pool(count) {
  const { solved } = state.me
  const used = all().flatMap((c) => [...c.codes, ...(c.skip || [])])
  const usaco = state.problems.filter((p) => p.code.startsWith('usaco-'))
  const open = usaco.filter((p) => !solved[p.code] && !used.includes(p.code))
  const fresh = open.filter((p) => !(p.code in solved))
  return [fresh, open].find((rows) => rows.length >= count) || usaco
}
const start = (count, hours, custom) =>
  change((list) =>
    practice()
      ? list
      : [
          ...list,
          {
            start: Date.now(),
            hours,
            band: custom ? [+$('low').value, +$('high').value] : null,
            codes: pick(custom || pool(count), count),
          },
        ],
  )
const swap = (code) =>
  change((list) => {
    const c = list.at(-1)
    const k = c.codes.indexOf(code)
    const rows = (
      c.band
        ? state.problems.filter((p) => p.rating >= c.band[0] && p.rating <= c.band[1] && !state.me.solved[p.code])
        : pool(c.codes.length)
    ).filter((p) => !c.codes.includes(p.code))
    if (!rows.length) {
      say('No other eligible problems.')
      return list
    }
    c.codes[k] = rows.length < c.codes.length ? rows[0].code : draw(rows, c.codes.length, k)
    c.skip = [...(c.skip || []), code]
    return list
  })
const finish = () =>
  change((list) => {
    list.at(-1).end = Date.now()
    return list
  })

// Points
const scores = {}
async function sync() {
  if (!offline.on()) await refresh()
  let busy = false
  for (const c of all().filter((c) => !c.over)) {
    const rows = await offline.history()
    if (!offline.on()) for (const code of c.codes) rows.push(...(await history(code)))
    const mine = rows.filter((r) => inside(c, r))
    const wait = mine.some((r) => ['Queued', 'Running'].includes(r.verdict))
    const done = (scores[c.start] = tally(c, mine))
    busy ||= wait
    if (wait || Date.now() < ends(c)) continue
    await change((list) =>
      list
        .filter((x) => x.start !== c.start || mine.length)
        .map((x) => (x.start === c.start ? { ...x, done, over: true } : x)),
    )
  }
  return busy
}
const seen = () => all().map((c) => ({ ...c, done: c.done || scores[c.start] }))

// Page
const name = (code) => {
  const p = find(code)
  return p ? `<a href="/problem/${code}">${esc(p.name)}</a>` : esc(code)
}
function board(c, over) {
  const each = Math.round(1000 / c.codes.length)
  const rows = c.codes.map((code, k) => {
    const d = c.done?.[code] || { tries: 0, best: 0 }
    const topic = state.guide.find((g) => g.code === code)?.modules[0]
    return `<tr class="${d.best === 100 ? 'solved' : d.tries ? 'tried' : ''}"><td>${k + 1}</td><td>${name(code)}</td>
      ${over ? `<td>${esc(topic || '')}</td><td class="num">${find(code)?.rating || ''}</td>` : ''}
      <td class="num">${d.tries}</td><td class="num">${d.best ? clock(d.time) : ''}</td><td class="num">${Math.round(share(c, code))} of ${each}</td>
      ${over ? '' : `<td>${d.tries || c.fixed ? '' : `<button type="button" class="link" data-swap="${code}">Swap</button>`}</td>`}</tr>`
  })
  return `<div class="wide"><table><thead><tr><th>#</th><th>Problem</th>${over ? '<th>Topic</th><th class="num">Rating</th>' : ''}<th class="num">Submissions</th><th class="num">Time</th><th class="num">Points</th>${over ? '' : '<th></th>'}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
}
const day = (c) => new Date(c.start).toLocaleDateString([], { dateStyle: 'medium' })
const older = (list) =>
  `<div class="box"><div class="cap"><h2>Past contests</h2></div><div class="wide"><table><thead><tr><th>Date</th><th>Problems</th><th class="num">Hours</th><th class="num">Points</th></tr></thead><tbody>${list
    .map(
      (c) =>
        `<tr><td>${day(c)}</td><td>${c.codes.map((code) => `${name(code)} ${Math.round(share(c, code))}`).join(', ')}</td><td class="num">${c.hours}</td><td class="num">${total(c)}</td></tr>`,
    )
    .join('')}</tbody></table></div></div>`

const race = (
  c,
) => `<div class="box"><div class="cap"><h2>Practice contest</h2><b class="clock" id="clock" data-until="${ends(c)}">${clock(ends(c) - Date.now())}</b></div>
  ${board(c)}
  <div class="in row"><button type="button" class="secondary" id="finish">Finish now</button><span class="hint">${total(c)} of 1000 points. Your best submission counts. Swap a problem if you know it already.</span></div></div>`
const lobby = ([
  last,
  ...rest
]) => `${last ? `<div class="box"><div class="cap"><h2>Your result</h2><b>${total(last)} of 1000 points</b></div>${board(last, true)}</div>` : ''}
  <div class="box"><div class="cap"><h2>New practice contest</h2></div><div class="in">
  <p>Choose USACO Bronze or draw unsolved problems from a rating range. Every hidden test you pass gives points, 1000 in total. Hints, solutions and the hidden tests stay closed until the end.</p>
  <form id="start" class="row"><select id="pool" aria-label="Problem pool"><option>USACO Bronze</option><option>Rating range</option></select><label>From <input id="low" type="number" value="800" min="800" max="3500"></label><label>To <input id="high" type="number" value="1400" min="800" max="3500"></label><label>Problems <input type="number" id="count" value="3" min="1" max="6" required></label>
  <label>Hours <input type="number" id="hours" value="4" min="0.5" max="5" step="0.5" required></label><button class="primary">Start</button></form></div></div>
  ${rest.length ? older(rest) : ''}`

function show() {
  const list = seen()
  const c = practice() && list.at(-1)
  $('contest').innerHTML = c ? race(c) : lobby(list.reverse())
  if (!c)
    return ($('start').onsubmit = async (e) => {
      e.preventDefault()
      const custom = $('pool').selectedIndex
        ? state.problems.filter(
            (p) => !state.me.solved[p.code] && p.rating >= +$('low').value && p.rating <= +$('high').value,
          )
        : null
      if (custom && custom.length < +$('count').value) return say('Widen the rating range or choose fewer problems.')
      await start(Number($('count').value), Number($('hours').value), custom)
      again()
    })
  tick()
  for (const el of document.querySelectorAll('[data-swap]')) el.onclick = () => swap(el.dataset.swap).then(show)
  $('finish').onclick = () => confirm('Finish the contest now?') && finish().then(again)
}

export function contest() {
  const page = {
    title: 'Contest',
    html: '<p><a href="/practice?tab=league">Public contests and ratings</a> · <a href="/contest/new?mode=duel">Challenge a friend</a> · <a href="/practice?tab=groups">Groups</a></p><div id="contest"></div><div id="friends"></div>',
  }
  if (!state.user && !offline.on())
    return {
      ...page,
      html: '<div class="empty"><button class="link" data-login>Sign in</button> to start a contest.</div>',
    }
  return {
    ...page,
    ready() {
      show()
      if (!offline.on()) friends().catch((e) => say(e.message))
    },
    every: 10000,
    async update() {
      const before = JSON.stringify(seen())
      const busy = await sync()
      if ($('contest') && JSON.stringify(seen()) !== before) show()
      this.every = busy ? 2500 : 10000
      return busy || !!practice()
    },
  }
}

export async function replay(codes, hours) {
  await change((list) => {
    if (practice()) throw Error('Finish your current practice contest first.')
    return [...list, { start: Date.now(), hours, codes, fixed: true }]
  })
}
