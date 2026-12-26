import { $, go, say, again } from './ui.js'
import { esc } from './text.js'
import { api, state, find, load, refresh } from './data.js'
import { count, options } from './pages.js'
import { clock, ends, share, total } from './race.js'

const when = (time) => new Date(time).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
const long = (hours) => `${hours} hour${hours === 1 ? '' : 's'}`
const login = (why) => ({
  title: 'Contest',
  html: `<div class="empty"><button class="link" data-login>Sign in</button> ${why}</div>`,
})
const ask = (work) => async () => {
  try {
    say()
    await work()
  } catch (e) {
    say(e.message)
  }
}

// List
const phase = (c) => (Date.now() < c.start ? 'Upcoming' : Date.now() < ends(c) ? 'Running' : 'Over')
export async function friends() {
  const rows = await api('contests')
  if (!$('friends')) return
  $('friends').innerHTML =
    `<div class="box"><div class="cap"><h2>Contests with friends</h2><a class="secondary" href="/contest/new">New contest</a></div>${
      rows.length
        ? `<div class="wide"><table><thead><tr><th>Name</th><th>Starts</th><th>Length</th><th>State</th><th class="num">Players</th></tr></thead><tbody>${rows
            .map(
              (c) =>
                `<tr><td><a href="/contest/${c.id}">${esc(c.name)}</a></td><td>${when(c.start)}</td><td>${long(c.hours)}</td><td>${phase(c)}</td><td class="num">${c.players}</td></tr>`,
            )
            .join('')}</tbody></table></div>`
        : '<div class="empty">None yet. Make one, or open a link from a friend.</div>'
    }</div>`
}

// Form
const local = (time) => new Date(time - new Date(time).getTimezoneOffset() * 60000).toISOString().slice(0, 16)
export async function plan(id) {
  if (!state.user) return login('to make a contest.')
  const old = id && (await api('contests/' + id))
  const ready = (await api('polygon')).filter((p) => p.mine && p.ready && !p.published)
  const direct = state.me.admin || state.config.auto
  const chosen = old ? old.codes.map((code) => ({ code, name: old.names[code] })) : []
  const next = Math.ceil(Date.now() / 3600000) * 3600000
  const draw = () => {
    $('chosen').innerHTML = chosen
      .map(
        (p, i) =>
          `<li>${esc(p.code ? p.code + '. ' + p.name : p.name + ' (new)')} ${i ? `<button type="button" class="link" data-up="${i}">Up</button> ` : ''}<button type="button" class="link" data-out="${i}">Remove</button></li>`,
      )
      .join('')
  }
  return {
    title: old ? 'Edit contest' : 'New contest',
    html: `<form class="box" id="form"><div class="cap"><h2>${old ? 'Edit contest' : 'New contest'}</h2></div><div class="in fields">
      <label for="name">Name</label><input id="name" maxlength="80" required value="${esc(old?.name || '')}">
      <label for="mode">Format</label><select id="mode">${[['private', 'Invite link'], ['public', 'Public'], ['duel', '1v1 duel · one problem'], ...(state.me.admin ? [['rated', 'Public rated']] : [])].map(([v, t]) => `<option value="${v}" ${v === (old?.mode || new URLSearchParams(location.search).get('mode')) ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <label for="start">Starts</label><input type="datetime-local" id="start" required value="${local(old?.start || next)}">
      <label for="hours">Hours</label><input type="number" id="hours" min="0.5" max="72" step="0.5" required value="${old?.hours || 2}">
      <label for="add">Problems</label><div><ol id="chosen"></ol><select id="add"><option value="">Add a problem</option>${
        direct && ready.length
          ? `<optgroup label="My new problems">${ready.map((p) => `<option value="#${p.id}">${esc(p.name)}</option>`).join('')}</optgroup>`
          : ''
      }${options()}</select>
      <p class="hint">${
        direct
          ? 'Your new Polygon problems are in the list when their check passed. They stay hidden until the start. Then they are in the problemset, and their hint, solution and hidden tests open when the contest ends.'
          : 'To use a new problem, publish it in Polygon first.'
      }</p></div>
      <span></span><div><button class="primary" id="save">${old ? 'Save' : 'Create contest'}</button></div></div></form>`,
    fresh() {},
    ready() {
      draw()
      $('add').onchange = () => {
        const key = $('add').value
        const p = key[0] === '#' ? { id: Number(key.slice(1)) } : { code: key }
        const name = p.id ? ready.find((x) => x.id === p.id).name : find(key).name
        if (!chosen.some((x) => x.id === p.id && x.code === p.code)) chosen.push({ ...p, name })
        $('add').value = ''
        draw()
      }
      $('chosen').onclick = (e) => {
        const { up, out } = e.target.dataset
        if (up) chosen.splice(up - 1, 0, ...chosen.splice(up, 1))
        if (out) chosen.splice(out, 1)
        draw()
      }
      $('form').onsubmit = async (e) => {
        e.preventDefault()
        $('save').disabled = true
        await ask(async () => {
          const body = {
            mode: $('mode').value,
            name: $('name').value,
            start: new Date($('start').value).getTime(),
            hours: Number($('hours').value),
            problems: chosen.map(({ id, code }) => ({ id, code })),
          }
          const made = await api('contests' + (old ? '/' + id : ''), old ? 'PUT' : 'POST', body)
          await load()
          go('/contest/' + made.id)
        })()
        if ($('save')) $('save').disabled = false
      }
    },
  }
}

// Contest
const latest = (done) => Math.max(0, ...Object.values(done).map((d) => d.time || 0))
function scoreboard(c) {
  const rows = c.players
    .map((p) => ({ ...p, sum: total({ ...c, done: p.done }), time: latest(p.done) }))
    .sort((a, b) => b.sum - a.sum || a.time - b.time)
  const cell = (p, code) => {
    const d = p.done[code]
    return `<td class="num ${d.best === 100 ? 'good' : ''}">${d.tries ? Math.round(share({ ...c, done: p.done }, code)) : ''}</td>`
  }
  return `<div class="box"><div class="cap"><h2>Scoreboard</h2></div>${
    rows.length
      ? `<div class="wide"><table><thead><tr><th>#</th><th>Name</th>${c.codes.map((code, k) => `<th class="num">${k + 1}</th>`).join('')}<th class="num">Time</th><th class="num">Points</th></tr></thead><tbody>${rows
          .map(
            (p, k) =>
              `<tr class="${p.me ? 'mine' : ''}"><td>${k + 1}</td><td>${esc(p.name)}</td>${c.codes.map((code) => cell(p, code)).join('')}<td class="num">${p.sum ? clock(p.time) : ''}</td><td class="num"><b>${p.sum}</b></td></tr>`,
          )
          .join('')}</tbody></table></div>`
      : '<div class="empty">Nobody joined.</div>'
  }</div>`
}
function problems(c) {
  const me = c.players.find((p) => p.me)
  const each = Math.round(1000 / c.codes.length)
  return `<div class="wide"><table><thead><tr><th>#</th><th>Problem</th><th class="num">Submissions</th><th class="num">Time</th><th class="num">Points</th></tr></thead><tbody>${c.codes
    .map((code, k) => {
      const d = me?.done?.[code] || { tries: 0, best: 0 }
      const name = esc(c.names[code])
      return `<tr class="${d.best === 100 ? 'solved' : d.tries ? 'tried' : ''}"><td>${k + 1}</td><td>${find(code) ? `<a href="/problem/${code}">${name}</a>` : name}</td><td class="num">${d.tries || ''}</td><td class="num">${d.best ? clock(d.time) : ''}</td><td class="num">${me?.done ? `${Math.round(share({ ...c, done: me.done }, code))} of ${each}` : each}</td></tr>`
    })
    .join('')}</tbody></table></div>`
}
function page(c) {
  const soon = phase(c) === 'Upcoming'
  const over = phase(c) === 'Over'
  const me = c.players.find((p) => p.me)
  const until = soon ? c.start : ends(c)
  const timer = `<b class="clock">${soon ? 'Starts in ' : ''}<span id="clock" data-until="${until}">${clock(until - Date.now())}</span></b>`
  return `<div class="box"><div class="cap"><h2>${esc(c.name)}</h2>${over ? '<b>Over</b>' : timer}</div>
    <div class="in"><p>${esc(c.mode)} · ${soon ? 'Starts' : 'Started'} ${when(c.start)}. ${long(c.hours)}, ${count(c.problems)}, 1000 points in total. Your best submission counts.</p>
    ${over ? '' : `<p class="row">Link for your friends: <span id="link">${location.origin}/contest/${c.id}</span><button type="button" class="secondary" data-copy="link">Copy</button></p>`}
    ${
      me
        ? `<p>You joined as <b>${esc(me.name)}</b>.</p>`
        : over
          ? ''
          : `<form id="join" class="row"><label>Name on the scoreboard <input id="name" maxlength="40" required value="${esc(state.user.name)}"></label><button class="primary">Join</button></form>`
    }
    ${soon ? `<p>${c.players.length ? 'Players: ' + c.players.map((p) => esc(p.name)).join(', ') : 'Nobody joined yet.'}</p>` : ''}
    ${c.mine ? `<p>${soon ? `<a href="/contest/${c.id}/edit">Edit</a> ` : ''}<button type="button" class="link" id="remove">Delete</button></p>` : ''}</div>
    ${c.codes ? problems(c) : ''}</div>${soon ? '' : scoreboard(c)}`
}
export async function friend(id) {
  if (!state.user) return login('to open this contest.')
  let c = await api('contests/' + id)
  let shown
  const print = () => phase(c) + JSON.stringify(c)
  const draw = () => {
    const [typed, busy] = [$('name')?.value, document.activeElement?.id === 'name']
    $('meet').innerHTML = page(c)
    shown = print()
    if ($('name') && typed !== undefined) $('name').value = typed
    if ($('name') && busy) $('name').focus()
    if ($('join'))
      $('join').onsubmit = (e) => {
        e.preventDefault()
        ask(async () => {
          await api(`contests/${id}/join`, 'POST', { name: $('name').value })
          await refresh()
          again()
        })()
      }
    if ($('remove'))
      $('remove').onclick = ask(async () => {
        const secret = Date.now() < c.start && c.fresh?.length
        if (!confirm(`Delete "${c.name}"?${secret ? ' Its new problems then show in the problemset.' : ''}`)) return
        await api('contests/' + id, 'DELETE')
        await Promise.all([load(), refresh()])
        go('/contest')
      })
  }
  return {
    title: c.name,
    html: '<div id="meet"></div>',
    ready: draw,
    fresh() {},
    every: 10000,
    async update() {
      c = await api('contests/' + id)
      const late = (code) => !find(code) || (phase(c) === 'Over' && find(code).held)
      if (phase(c) !== 'Upcoming' && c.codes.some(late)) {
        await load()
        shown = ''
      }
      if ($('meet') && print() !== shown) draw()
      return !c.final
    },
  }
}
