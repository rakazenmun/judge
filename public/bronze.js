import { modules } from './bronze-list.js'
import { state, note, upload } from './data.js'
import { on as offline } from './offline.js'
import { $, recall, store, say } from './ui.js'

const statuses = ['Not started', 'In progress', 'Review', 'Solved']
const all = modules.flatMap(m => m.problems)
const link = m => '/bronze/' + m.slug
const number = m => String(modules.indexOf(m) + 1).padStart(2, '0')
const count = (list, progress, value = 3) => list.filter(([id]) => progress[id] === value).length
const complete = (m, p) => count(m.problems, p) === m.problems.length
const meter = (n, total) => `<progress aria-label="Solved" max="${total}" value="${n}"></progress>`

function read() {
  try {
    const saved = state.user ? JSON.parse(state.me.notes?.bronzePlus || '{}') : recall('bronzeGuest', {})
    return Object.fromEntries(all.map(([id]) => [id, [1, 2, 3].includes(saved?.[id]) ? saved[id] : 0]))
  } catch { return {} }
}

function save(p) {
  if (!state.user) return store('bronzeGuest', p)
  note('bronzePlus', JSON.stringify(p))
  if (!offline()) upload().catch(() => say('Bronze+ progress is saved locally. Sync will retry when you sign in online.'))
}

const peaks = `<svg class="bp-peaks" viewBox="0 0 400 160" aria-hidden="true">
  <circle cx="294" cy="70" r="49" fill="#ffcc87"/>
  <path fill="#485887" d="M0 160L95 56l46 44 66-73 100 103 64-53 40 34v49Z"/>
  <path fill="#8191bb" d="M139 103l68-76-16 53-14-7Z"/>
  <path fill="#f6dbc0" d="M178 59l29-32 36 37-26-13-11 11-6-14Z"/>
  <path fill="#293c64" d="M0 160l108-69 48 31 87-54 40 37 85-65 50 38v82Z"/>
  <path fill="#111f3c" d="M0 160l144-26 82-30 56 19 115-35 18 72Z"/>
  <path fill="none" stroke="#ffbf76" stroke-width="2" stroke-dasharray="4 5" d="M94 157Q111 125 172 135T234 111Q201 83 263 89T307 66L368 40"/>
  <g fill="#ffcb84" stroke="#162644" stroke-width="3"><circle cx="172" cy="135" r="5"/><circle cx="263" cy="89" r="5"/><circle cx="368" cy="40" r="6"/></g>
</svg>`

function directory(p, active) {
  return modules.map(m => {
    const n = count(m.problems, p)
    return `${m.group ? `<h2>${m.group}</h2>` : ''}
      <a class="bp-module" href="${link(m)}" ${active === m ? 'aria-current="page"' : ''}>
        <span class="bp-no">${complete(m, p) ? '✓' : number(m)}</span>
        <strong>${m.title}</strong>${active ? '' : meter(n, m.problems.length)}
        <span>${n}/${m.problems.length}</span></a>`
  }).join('')
}

function overview(p) {
  const n = count(all, p)
  const next = modules.find(m => count(m.problems, p, 1)) || modules.find(m => !complete(m, p))
  return `<div class="bp-banner">${peaks}<div>
    <small>WNBase &nbsp; / &nbsp; Codeforces practice</small>
    <h1>Bronze<span>+</span></h1>
    <p>${all.length} problems · ${modules.length} USACO Guide modules · 800–1400</p>
    </div></div>
    <div class="bp-layout">
      <div class="bp-directory">${directory(p)}</div>
      <div class="bp-side"><section>
        <h2>Your progress</h2>
        <b class="bp-total">${n} <span>/ ${all.length} solved</span></b>
        ${meter(n, all.length)}
        <p>${modules.filter(m => complete(m, p)).length} of ${modules.length} modules complete</p>
        <p>${count(all,p,1)} in progress · ${count(all,p,2)} to review</p>
        ${next ? `<a class="bp-action" href="${link(next)}">${all.some(([id]) => p[id]) ? 'Continue' : 'Start'} · ${next.title} →</a>` : '<strong>All modules complete!</strong>'}
      </section>
      <section><h2>Recursion practice</h2><p>Practice branching, subset generation and backtracking over permutations.</p>
        <a href="/bronze/complete-rec">Open recursive search →</a></section>
      <a href="/guide/bronze">← Original Guide problems</a></div>
    </div>`
}

function problem([id, title, rating, focus], p) {
  const url = 'https://codeforces.com/problemset/problem/' + id.replace(/^(\d+)/, '$1/')
  return `<div class="bp-row">
    <div><a target="_blank" rel="noopener" href="${url}"><small>${id}</small> ${title} ↗</a>
      <details><summary>Practice focus</summary>${focus}</details></div>
    <b class="bp-rating" data-band="${rating >= 1400 ? 'cyan' : rating >= 1200 ? 'green' : 'gray'}">${rating}</b>
    <select id="bp-${id}" data-id="${id}" aria-label="Status for ${title}" data-status="${p[id] || 0}">
      ${statuses.map((s, i) => `<option value="${i}" ${p[id] === i ? 'selected' : ''}>${s}</option>`).join('')}
    </select></div>`
}

function filter(name, label, choices, current) {
  return `<select id="bp-${name}" data-filter="${name}" aria-label="${label}">
    ${choices.map(([value, text]) => `<option value="${value}" ${current === value ? 'selected' : ''}>${text}</option>`).join('')}
  </select>`
}

function lesson(m, p, filters) {
  const ratings = [...new Set(m.problems.map(row => row[2]))]
  const rows = m.problems.filter(([id, , rating]) => {
    const status = p[id] || 0
    const match = filters.status === 'open' ? status !== 3 : !filters.status || status === +filters.status
    return match && (!filters.rating || rating === +filters.rating)
  })
  const i = modules.indexOf(m)
  const n = count(m.problems, p)
  return `<a href="/bronze">← Bronze+ overview</a>
    <div class="bp-layout bp-lesson">
      <div class="bp-directory">${directory(p, m)}</div>
      <div>
        <small>Bronze+ &nbsp; / &nbsp; Module ${number(m)} of ${modules.length}</small>
        <h1>${m.title}</h1><p>${m.goal}</p>
        <a target="_blank" rel="noopener" href="https://usaco.guide/bronze/${m.slug}">Read the USACO Guide lesson ↗</a>
        <div class="bp-count"><strong>${n} / ${m.problems.length} solved</strong>${meter(n, m.problems.length)}</div>
        <div class="bp-filters">
          ${filter('rating', 'Filter by rating', [['', 'All ratings'], ...ratings.map(r => [String(r), r])], filters.rating)}
          ${filter('status', 'Filter by status', [['', 'All statuses'], ['open', 'Unsolved'], ...statuses.map((s,i) => [String(i), s])], filters.status)}
          <span role="status">${rows.length} of ${m.problems.length} shown</span>
        </div>
        <section class="bp-list">
          <div class="bp-row bp-head"><span>Codeforces problem</span><span>Rating</span><span>Status</span></div>
          ${rows.map(row => problem(row, p)).join('') || '<div class="bp-none">No problems match these filters.</div>'}
        </section>
        <p class="bp-note">Submit on Codeforces and set your status here. ${state.user ? 'Progress saves to your account when online.' : 'Guest progress stays in this browser.'}</p>
        <div class="bp-pages">
          ${i ? `<a href="${link(modules[i-1])}">← Previous module</a>` : '<span></span>'}
          ${modules[i+1] ? `<a class="bp-action" href="${link(modules[i+1])}">Next · ${modules[i+1].title} →</a>` : '<a class="bp-action" href="/bronze">View progress →</a>'}
        </div>
      </div>
    </div>`
}

export function bronzePlus(slug) {
  const m = modules.find(item => item.slug === slug)
  const filters = { rating: '', status: '' }
  const render = () => m ? lesson(m, read(), filters) : overview(read())
  return {
    title: m ? m.title + ' · Bronze+' : 'Bronze+',
    html: `<div id="bp">${render()}</div>`,
    ready() {
      $('bp').onchange = e => {
        const { id, filter } = e.target.dataset
        if (filter) filters[filter] = e.target.value
        else if (id) save({ ...read(), [id]: Number(e.target.value) })
        else return
        $('bp').innerHTML = render()
        const control = $('bp-' + (filter || id)) || $('bp-status')
        control.focus({ preventScroll: true })
      }
    },
  }
}
