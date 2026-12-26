import { $, say, go, again, query, recall, store } from './ui.js'
import { esc } from './text.js'
import { api, state, find, history, note, upload, due } from './data.js'
import * as offline from './offline.js'
import { replay } from './contest.js'
import { ends } from './race.js'
const box = (name, body) =>
  `<div class="box"><div class="cap"><h2>${name}</h2></div><div class="in">${body}</div></div>`
const table = (heads, rows) =>
  rows.length
    ? `<div class="wide"><table><thead><tr>${heads
        .split('|')
        .map((h) => '<th>' + h + '</th>')
        .join(
          '',
        )}</tr></thead><tbody>${rows.map((row) => '<tr>' + row.map((v) => '<td>' + v + '</td>').join('') + '</tr>').join('')}</tbody></table></div>`
    : '<p class="hint">No entries yet.</p>'
const problem = (c) => `<a href="/problem/${encodeURIComponent(c)}">${esc(c)} · ${esc(find(c)?.name)}</a>`
const round = (c) => `<a href="/contest/${encodeURIComponent(c.id)}">${esc(c.name)}</a>`
const key = (k) => 'practice.' + (state.user?.id || 'guest') + '.' + k
const guard = (fn) => async (e) => {
  e.preventDefault()
  try {
    await fn(e)
  } catch (err) {
    say(err.message)
  }
}
export async function practiceHub() {
  const tabs = { today: 'Today', stats: 'Analytics', league: 'League', groups: 'Groups', stress: 'Stress test' }
  const tab = Object.hasOwn(tabs, query('tab')) ? query('tab') : 'today'
  const nav = Object.entries(tabs)
    .map(([id, title]) =>
      id === tab ? '<strong>' + title + '</strong>' : `<a href="/practice?tab=${id}">${title}</a>`,
    )
    .join(' · ')
  const page =
    ['league', 'groups'].includes(tab) && (!state.user || offline.on())
      ? { html: box(tabs[tab], 'Go online and <button class="link" data-login>sign in</button> to compete.') }
      : await { today: dashboard, stats: analytics, league, groups, stress }[tab]()
  return {
    ...page,
    title: tabs[tab],
    html: `<section class="training"><p>${nav} · <a href="/contest">Timed practice</a></p>${page.html}</section>`,
  }
}
async function league() {
  const { players, changes, rounds } = await api('league')
  function handle(p) {
    const [div, color] =
      p.rating >= 1900
        ? [1, '#ac00ac']
        : p.rating >= 1600
          ? [2, '#225ed4']
          : p.rating >= 1400
            ? [3, '#008588']
            : [4, '#418042']
    return `<b style="color:${color}">${esc(p.name)}</b>${p.me ? ' (you)' : ''} · Div. ${div}`
  }
  const ratings = [1200, ...changes.map((c) => c.rating)],
    lo = Math.min(...ratings) - 10,
    hi = Math.max(...ratings) + 10
  const graph = changes.length
    ? `<svg viewBox="0 0 600 110" role="img" aria-label="Rating history"><polyline fill="none" stroke="#337ab7" stroke-width="2" points="${ratings.map((r, i) => [5 + (590 * i) / changes.length, 105 - (100 * (r - lo)) / (hi - lo)].join(',')).join(' ')}"/></svg>`
    : ''
  return {
    html:
      box(
        'Public contests',
        `<a href="/contest/new?mode=public">Host a round</a> · <a href="/contest/new?mode=duel">Start a 1v1 duel</a><p>Open a contest to register or see live standings. Virtual runs are unrated.</p>` +
          table(
            'Round|Starts locally|Players|Status',
            rounds.map((c, i) => [
              round(c) + ' · ' + esc(c.mode),
              new Date(c.start).toLocaleString(),
              c.players,
              Date.now() >= ends(c)
                ? `<button class="link" data-play="${i}">Play virtually</button>`
                : Date.now() >= c.start
                  ? 'Live'
                  : c.joined
                    ? 'Registered'
                    : 'Upcoming',
            ]),
          ),
      ) +
      box(
        'Your WNBase rating · ' + (changes.at(-1)?.rating ?? 'Unrated'),
        '<p>Start at 1200. Rated rounds need two active players. Ties go to the earliest finish. Each opponent contributes equally to your Elo change.</p>' +
          graph +
          table(
            'Round|Change|Rating',
            changes.reverse().map((c) => [round(c), c.delta, c.rating]),
          ),
      ) +
      box(
        'Standings',
        table(
          '#|Player|Rating',
          players.map((p, i) => [i + 1, handle(p), p.rating]),
        ),
      ),
    ready() {
      for (const b of document.querySelectorAll('[data-play]'))
        b.onclick = guard(async () => {
          const c = rounds[b.dataset.play]
          await replay(c.codes, c.hours)
          go('/contest')
        })
    },
  }
}
async function groups() {
  const list = await api('clubs')
  const form = (action, fields, label, code = '') =>
    `<form class="row" data-action="${action}"><input type="hidden" name="action" value="${action}">${code ? `<input type="hidden" name="code" value="${esc(code)}">` : ''}${fields}<button class="secondary">${label}</button></form>`
  const alias = '<input name="alias" required placeholder="Display name" maxlength="30">'
  return {
    html:
      box(
        'Private groups',
        form('create', '<input name="name" required placeholder="School or group">' + alias, 'Create') +
          form('join', '<input name="code" required placeholder="Invite code">' + alias, 'Join') +
          '<p>Members can see your display name and assignment count.</p>',
      ) +
      list
        .map((g) =>
          box(
            esc(g.name),
            (g.owner
              ? `<p>Invite code <code>${esc(g.code)}</code></p>` +
                form(
                  'assign',
                  '<input name="problem" list="catalog" placeholder="Problem code" required>',
                  'Assign',
                  g.code,
                ) +
                form('round', '<input name="round" placeholder="Contest ID" required>', 'Link my contest', g.code) +
                '<a href="/contest/new">Create invite-only contest</a>'
              : '') +
              g.rounds.map((c) => '<p>' + round(c) + '</p>').join('') +
              table(
                'Assignment|Progress',
                g.tasks.map((c) => [
                  problem(c),
                  (state.me.solved[c] ? 'Solved' : 'Open') +
                    (g.owner
                      ? form('remove', `<input type="hidden" name="problem" value="${esc(c)}">`, 'Remove', g.code)
                      : ''),
                ]),
              ) +
              table(
                'Member|Completed',
                g.members.map((m) => [esc(m.name), m.done + ' / ' + g.tasks.length]),
              ),
          ),
        )
        .join('') +
      '<datalist id="catalog">' +
      state.problems.map((p) => `<option value="${esc(p.code)}">${esc(p.name)}</option>`).join('') +
      '</datalist>',
    ready() {
      for (const f of document.querySelectorAll('form[data-action]'))
        f.onsubmit = guard(async () => {
          await api('clubs', 'POST', Object.fromEntries(new FormData(f)))
          again()
        })
    },
  }
}
const day = 86400000
const date = (t) => new Date(t).toISOString().slice(0, 10)
const recent = () => (state.user || offline.on() ? history() : [])
export function prefs() {
  try {
    return (
      JSON.parse(
        state.me.notes?.practicePrefs || recall('notes.' + (state.user?.id || ''), {}).practicePrefs || '{}',
      ) || {}
    )
  } catch {
    return {}
  }
}
export function badges() {
  const solved = state.problems.filter((p) => state.me.solved[p.code])
  return [
    [solved.length, 'First AC'],
    [solved.length >= 10, 'Double digits'],
    [solved.length >= 50, 'Half century'],
    [solved.length >= 100, 'Centurion'],
    [solved.some((p) => p.rating >= 1400), '1400+'],
    [solved.some((p) => p.rating >= 1800), '1800+'],
  ]
    .filter((x) => x[0])
    .map((x) => x[1])
}
async function dashboard() {
  const now = Date.now(),
    today = date(now),
    p = prefs(),
    target = Number(p.target) || 1100,
    rows = await recent()
  const solved = state.me.solved,
    dates = new Set(rows.filter((r) => r.verdict === 'AC').map((r) => date(r.created)))
  let streak = 0
  for (let i = dates.has(today) ? 0 : 1; dates.has(date(now - i * day)); i++) streak++
  const choices = state.problems
    .filter((x) => !solved[x.code] && x.rating)
    .sort((a, b) => Math.abs(a.rating - target) - Math.abs(b.rating - target))
    .slice(0, 8)
  const slot = key('daily'),
    cached = recall(slot, {})
  const pick =
    (cached.date === today && cached.target === target && find(cached.code)) ||
    choices[Math.floor(now / day) % choices.length]
  if (pick) store(slot, { date: today, target, code: pick.code })
  const schedule = p.schedule || {}
  const queue = state.problems
    .filter(({ code: c }) => schedule[c] || due(c) || solved[c] === false)
    .sort((a, b) => (schedule[a.code] || 0) - (schedule[b.code] || 0))
  async function save() {
    if (JSON.stringify(p).length > 20000) throw Error('Review list is full. Finish a review first.')
    note('practicePrefs', JSON.stringify(p))
    if (state.user && !offline.on()) await upload()
    again()
  }
  return {
    html:
      box(
        'Problem of the day',
        `<p>${pick ? problem(pick.code) + ' · ' + esc(pick.rating) + (solved[pick.code] ? ' · Solved!' : '') : 'No unsolved rated problems available.'}</p><p>${streak} consecutive days with an AC in recent submissions · UTC</p>`,
      ) +
      box(
        'Profile and achievements',
        `<form class="row" id="preferences"><label>Target rating <input name="target" type="number" min="800" max="3500" required value="${target}"></label><input name="motto" placeholder="Profile tagline" maxlength="80" value="${esc(p.motto)}"><select name="badge"><option value="">Featured badge</option>${badges()
          .map((b) => `<option ${p.badge === b ? 'selected' : ''}>${b}</option>`)
          .join(
            '',
          )}</select><button class="secondary">Save</button></form><p>${badges().join(' · ') || 'Solve a problem to earn your first badge.'}</p>`,
      ) +
      box(
        'Upsolve queue',
        `<form id="schedule" class="row"><input name="code" required placeholder="Problem code"><button class="secondary">Add for today</button></form>` +
          table(
            'Problem|Due|Next review',
            queue.map(({ code: c }) => [
              problem(c),
              schedule[c] > now ? date(schedule[c]) : 'Today',
              [1, 3, 7, 14, ...(solved[c] ? [0] : [])]
                .map(
                  (d) => `<button class="link" data-code="${esc(c)}" data-days="${d}">${d ? d + 'd' : 'Done'}</button>`,
                )
                .join(' '),
            ]),
          ),
      ),
    ready() {
      $('preferences').onsubmit = guard(async (e) => {
        Object.assign(p, Object.fromEntries(new FormData(e.target)))
        await save()
      })
      $('schedule').onsubmit = guard(async (e) => {
        const c = e.target.elements.code.value.trim()
        if (!find(c)) throw Error('Unknown problem code.')
        schedule[c] = now
        p.schedule = schedule
        await save()
      })
      for (const b of document.querySelectorAll('[data-days]'))
        b.onclick = guard(async () => {
          const { code, days } = b.dataset
          if (+days) schedule[code] = now + days * day
          else {
            delete schedule[code]
            if (due(code)) {
              const { mark } = await import('./data.js')
              await mark(code, 'green')
            }
          }
          p.schedule = schedule
          await save()
        })
    },
  }
}
async function analytics() {
  const cf = recall(key('cf'), {}),
    rows = [...(await recent()), ...(cf.rows || [])],
    counts = new Map(),
    topics = new Map(),
    bands = new Map(),
    problems = new Map()
  for (const r of rows.sort((a, b) => new Date(a.created) - new Date(b.created))) {
    const t = +new Date(r.created),
      d = date(t)
    counts.set(d, (counts.get(d) || 0) + 1)
    if (!problems.has(r.problem))
      problems.set(r.problem, {
        start: t,
        tags: r.tags || state.guide.find((g) => g.code === r.problem)?.modules || [],
        rating: r.rating || find(r.problem)?.rating,
      })
    const p = problems.get(r.problem)
    if (r.verdict === 'AC') p.end ??= t
  }
  const times = []
  for (const p of problems.values()) {
    const ok = p.end != null
    if (ok) {
      times.push((p.end - p.start) / 60000)
      const b = p.rating || 'Unrated'
      bands.set(b, (bands.get(b) || 0) + 1)
    }
    for (const tag of p.tags) {
      const a = topics.get(tag) || [0, 0]
      a[0] += +ok
      a[1]++
      topics.set(tag, a)
    }
  }
  const heat = Array.from({ length: 84 }, (_, i) => {
    const d = date(Date.now() - (83 - i) * day),
      n = counts.get(d) || 0
    return `<i title="${d} · ${n} submissions" style="background:${n ? 'rgba(16,139,74,' + Math.min(1, 0.3 + n / 10) + ')' : '#eee'}"></i>`
  }).join('')
  return {
    html:
      box(
        'Activity · last 12 weeks',
        `<div class="heat">${heat}</div><p>Recent history · ${rows.length} submissions · ${times.length} solved · ${times.length ? (times.reduce((s, x) => s + x, 0) / times.length).toFixed(1) : '—'} min average from first recorded attempt to AC. First-try solves count as zero.</p>`,
      ) +
      box(
        'Codeforces',
        `<form id="cfSync" class="row"><input name="handle" placeholder="Handle" required value="${esc(cf.handle || recall('handle', ''))}"><button class="secondary">Import latest 1000 submissions</button><button type="button" class="link" id="forget">Clear</button></form><p>${cf.rows ? cf.rows.length + ' imported in this browser. ' : ''}<a href="/profile">Rating history</a></p>`,
      ) +
      box(
        'Topics · lowest solve rate first',
        table(
          'Topic|Solved / attempted|Rate',
          [...topics]
            .sort(([, a], [, b]) => a[0] / a[1] - b[0] / b[1])
            .map(([tag, [a, b]]) => [esc(tag), a + ' / ' + b, Math.round((a * 100) / b) + '%']),
        ),
      ) +
      box(
        'Solved by difficulty',
        table(
          'Rating|Problems',
          [...bands].sort(([a], [b]) => a - b).map(([b, n]) => [esc(b), n]),
        ),
      ),
    ready() {
      $('forget').onclick = () => {
        store(key('cf'), {})
        again()
      }
      $('cfSync').onsubmit = guard(async (e) => {
        const handle = e.target.elements.handle.value.trim(),
          dest = key('cf')
        const res = await fetch(
          'https://codeforces.com/api/user.status?from=1&count=1000&handle=' + encodeURIComponent(handle),
          { signal: AbortSignal.timeout(15000) },
        )
        const { result, comment } = await res.json()
        if (!result) throw Error(comment || 'Import failed.')
        store(dest, {
          handle,
          rows: result.map(({ problem: p, creationTimeSeconds: t, verdict }) => ({
            problem: 'CF/' + p.contestId + '/' + p.index,
            tags: p.tags,
            rating: p.rating,
            created: t * 1000,
            verdict: verdict === 'OK' ? 'AC' : verdict,
          })),
        })
        store('handle', handle)
        again()
      })
    },
  }
}
function stress() {
  const labels = ['Generator', 'Brute force', 'Solution']
  return {
    html: box(
      'Stress test · C++',
      `<p>Upload three source files. The generator reads a seed from standard input starting at 1. Both programs receive the same generated input. Outputs are compared token by token. Runs locally with the offline compiler, 1.5 seconds per execution including worker startup.</p><form id="stress">${labels.map((name, i) => `<p><label>${name} <input id="src${i}" type="file" required accept=".cpp,.cc,.cxx"></label></p>`).join('')}<label>Seeds <input type="number" id="runs" min="1" max="10000" required value="100"></label> <button class="primary" id="runTests">Run</button> <button type="button" class="secondary" id="stopTests">Stop</button></form><pre id="logTests" aria-live="polite"></pre>`,
    ),
    ready() {
      let stop = false
      const log = $('logTests'),
        run = $('runTests')
      $('stopTests').onclick = () => {
        stop = true
      }
      $('stress').onsubmit = async (e) => {
        e.preventDefault()
        stop = false
        run.disabled = true
        const programs = [],
          limit = +$('runs').value,
          files = labels.map((_, i) => $('src' + i).files[0])
        const check = () => {
          if (stop || !log.isConnected) throw Error('Stopped.')
        }
        async function execute(i, input) {
          check()
          const r = await offline.play(programs[i], input)
          if (r.late || r.trap || r.code)
            throw Error(
              labels[i] + ' failed · ' + (r.late ? 'Timeout' : r.trap || r.code) + '\n' + r.err + '\nInput\n' + input,
            )
          return r.out
        }
        const clean = (s) => s.trim().replace(/\s+/g, ' ')
        try {
          for (const [i, file] of files.entries()) {
            check()
            log.textContent = 'Compiling ' + labels[i]
            const { wasm, log: msg } = await offline.build(await file.text())
            if (!wasm) throw Error(msg || 'Compilation failed')
            programs.push(await WebAssembly.compile(wasm))
          }
          for (let seed = 1; seed <= limit; seed++) {
            log.textContent = 'Seed ' + seed + ' / ' + limit
            const input = await execute(0, seed + '\n'),
              expected = await execute(1, input),
              actual = await execute(2, input)
            if (clean(expected) !== clean(actual))
              throw Error('Mismatch\nInput\n' + input + '\nExpected\n' + expected + '\nActual\n' + actual)
          }
          log.textContent = 'Passed all ' + limit + ' seeds.'
        } catch (err) {
          log.textContent += '\n' + err.message
        } finally {
          run.disabled = false
        }
      }
    },
  }
}
