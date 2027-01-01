import { $, go, say, recall, store, query, filters } from './ui.js'
import { options as choices } from './form.js'
import { esc, render } from './text.js'
import * as offline from './offline.js'
import { state, find, history, last, status, submission, small, submit, mark, due, since, refresh, note, upload } from './data.js'
import { home } from './contest.js'

const labels = {
  green: 'On my own',
  yellow: 'With a hint',
  orange: 'With the editorial',
  red: 'Not solved',
}
const names = {
  AC: 'Accepted',
  PC: 'Partial',
  SKIP: 'Skipped',
  WA: 'Wrong answer',
  TLE: 'Time limit exceeded',
  MLE: 'Memory limit exceeded',
  RTE: 'Runtime error',
  CE: 'Compilation error',
  Queued: 'In queue',
  Running: 'Running',
  'Judge error': 'Judging failed',
}
const link = (p) => `<a href="/problem/${p.code}">${esc(p.name)}</a>`
const waiting = (r) => ['Queued', 'Running'].includes(r.verdict)
const dot = (code) => {
  const color = state.me.marks[code]
  return color ? `<i class="dot ${color}" title="${labels[color]}"></i>` : ''
}
const best = (code) => {
  const score = state.me.scores?.[code]
  return score && !state.me.solved[code] ? `<span class="some">${score}</span>` : ''
}
const shade = (code) =>
  state.me.solved[code] ? 'solved' : state.me.solved[code] === false ? 'tried' : ''
const when = (time) =>
  new Date(time).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
const size = (kb) => (kb == null ? '' : kb.toLocaleString() + ' KB')
const login = (why) =>
  `<div class="empty"><button class="link" data-login>Sign in</button> ${why}</div>`

export function verdict(r) {
  const kind = { AC: 'good', PC: 'some', SKIP: 'pending' }[r.verdict] || (waiting(r) ? 'pending' : 'bad')
  const text = r.step || names[r.verdict] || r.verdict
  const where = r.first && r.verdict !== 'PC' ? ' on test ' + r.first : ''
  const score = r.score == null || r.verdict === 'AC' ? '' : `, ${r.score} point${r.score === 1 ? '' : 's'}`
  return `<span class="${kind}">${esc(text)}${where}${score}</span>`
}

function table(rows, short) {
  if (!rows) return '<div class="empty">Loading…</div>'
  if (!rows.length) return '<div class="empty">No submissions yet.</div>'
  const cells = rows.map((r) => {
    const p = find(r.problem)
    const id = r.id && r.mine ? `<a href="/submission/${r.id}">${r.id}</a>` : r.id || '…'
    if (short) return `<tr><td>${id}</td><td>${verdict(r)}</td></tr>`
    return `<tr class="${r.mine && $('main').dataset.page === 'status' ? 'mine' : ''}"><td>${id}</td><td>${when(r.created)}</td>
      <td>${p ? link(p) : esc(r.problem)}</td><td>GNU C++23</td><td>${verdict(r)}</td>
      <td class="num">${r.ms == null ? '' : r.ms + ' ms'}</td><td class="num">${size(r.kb)}</td></tr>`
  })
  const head = short
    ? '<th>#</th><th>Verdict</th>'
    : '<th>#</th><th>When</th><th>Problem</th><th>Language</th><th>Verdict</th><th class="num">Time</th><th class="num">Memory</th>'
  return `<div class="wide"><table><thead><tr>${head}</tr></thead><tbody>${cells.join('')}</tbody></table></div>`
}

// Problemset
const shows = {
  '': 'All problems',
  open: 'Not solved yet',
  tried: 'Tried, not solved',
  solved: 'Solved',
  redo: 'Time to redo',
  green: 'Green: ' + labels.green.toLowerCase(),
  yellow: 'Yellow: ' + labels.yellow.toLowerCase(),
  orange: 'Orange: ' + labels.orange.toLowerCase(),
  red: 'Red: ' + labels.red.toLowerCase(),
}
const fits = (code, show) =>
  !show ||
  (show === 'open' || show === 'tried'
    ? !state.me.solved[code] && (show === 'open' || code in state.me.solved)
    : show === 'solved'
      ? state.me.solved[code]
      : show === 'redo'
        ? due(code)
        : state.me.marks[code] === show)
const redo = () => {
  const n = state.problems.filter((p) => due(p.code)).length
  return n ? `<a href="/problems?set=all&show=redo">${count(n)} to redo</a>` : ''
}
const chooser = (show) =>
  `<select id="show" aria-label="Show">${Object.entries(shows)
    .map(([key, text]) => `<option value="${key}" ${key === show ? 'selected' : ''}>${text}</option>`)
    .join('')}</select>`
const choose = () => {
  $('show').onchange = (e) => go(location.pathname + (e.target.value && '?show=' + e.target.value))
}

export const count = (n) => `${n} problem${n === 1 ? '' : 's'}`
export const finder = () =>
  `<input type="search" name="q" value="${esc(query('q'))}" placeholder="Name or number" aria-label="Name or number">`
const sets = { '': 'Problemset', bronze: 'USACO Guide Bronze', all: 'Everything' }
export function problemset() {
  const draw = ({ q, set, show, from, to }) => {
    const text = q.trim().toLowerCase()
    const rows = state.problems.filter(
      (p) =>
        (set === 'all' || (p.set || '') === set) &&
        `${p.code} ${p.name}`.toLowerCase().includes(text) &&
        fits(p.code, show) &&
        (!from || p.rating >= from) &&
        (!to || (p.rating && p.rating <= to)),
    )
    if (show === 'redo') rows.sort((a, b) => (since(a.code) || 0) - (since(b.code) || 0))
    $('count').textContent = count(rows.length)
    $('redo').innerHTML = show === 'redo' ? '' : redo()
    $('rows').innerHTML = rows.length
      ? `<div class="wide"><table class="list"><thead><tr><th>#</th><th>Name</th><th></th><th class="num">Rating</th><th class="num">Solved by</th></tr></thead><tbody>${rows
          .map(
            (p) =>
              `<tr class="${shade(p.code)}"><td>${esc(p.code)}</td><td>${link(p)}</td><td>${dot(p.code)} ${best(p.code)}</td><td class="num">${p.rating || ''}</td><td class="num">${p.solved ? '×' + p.solved : ''}</td></tr>`,
          )
          .join('')}</tbody></table></div>`
      : '<div class="empty">No problems match.</div>'
  }
  return {
    title: 'Problemset',
    html: `<div class="box"><div class="cap"><h2>Problemset</h2><span class="hint"><span id="redo"></span> <span id="count"></span></span></div>
      <form class="filters" id="filters">${finder()}
        <select name="set" aria-label="Problems from">${choices(sets, query('set'))}</select>
        <select name="show" aria-label="Show">${choices(shows, query('show'))}</select>
        <span class="row">Rating ${['from', 'to'].map((name) => `<input type="number" name="${name}" value="${esc(query(name))}" min="800" max="3500" step="100" aria-label="Rating ${name}" placeholder="${name}">`).join('')}</span></form>
      <div id="rows"></div></div>`,
    ready: () => filters(draw),
    fresh: () => filters(draw),
  }
}

export function bronze() {
  const show = query('show')
  const groups = new Map()
  for (const g of state.guide)
    for (const name of g.modules)
      if (fits(g.code, show)) groups.set(name, [...(groups.get(name) || []), g])
  const topic = (name) => {
    const all = state.guide.filter((g) => g.modules.includes(name))
    const solved = all.filter((g) => state.me.solved[g.code])
    const marked = (...colors) => solved.filter((g) => colors.includes(state.me.marks[g.code])).length
    const bar = ['green', 'yellow', 'orange', 'rest'].map((color) => {
      const n = color === 'rest' ? solved.length - marked('green', 'yellow', 'orange') : marked(color)
      return `<i class="${color}" style="width:${(100 * n) / all.length}%"></i>`
    })
    const [own, help] = [marked('green'), marked('yellow', 'orange')]
    const text = [`${solved.length} of ${all.length} solved`, own && `${own} on my own`, help && `${help} with help`]
    return `<span class="topic"><span class="hint">${text.filter(Boolean).join(', ')}</span><span class="meter" aria-hidden="true">${bar.join('')}</span></span>`
  }
  const live = state.guide.filter((g) => find(g.code)).length
  const done = state.guide.filter((g) => state.me.solved[g.code]).length
  return {
    title: 'USACO Guide Bronze',
    html: `<div class="intro"><h1>USACO Guide · Bronze</h1>
      <a href="/bronze">More Codeforces practice by module → Bronze+</a>
      <p>${done} of ${state.guide.length} solved. ${live < state.guide.length ? `${live} problems have hidden tests here. The others open on their own site.` : 'All of them have hidden tests here.'}</p>
      <p class="hint">Problem list from the <a href="https://usaco.guide/bronze/" target="_blank" rel="noopener">USACO Guide</a>, CC BY-NC-SA 4.0. The tests here are not the official ones. Ratings are estimates on the Codeforces scale.</p>
      <p>${redo()}</p>${chooser(show)}</div>
      ${[...groups]
        .map(
          ([name, rows]) =>
            `<div class="box"><div class="cap"><h2>${esc(name)}</h2>${topic(name)}</div><div class="wide"><table class="guide"><thead><tr><th></th><th>Source</th><th>Problem</th><th>Difficulty</th><th class="num">Rating</th><th class="num">Tests</th></tr></thead><tbody>${rows
              .map((g) => {
                const p = find(g.code)
                return `<tr class="${shade(g.code)}"><td>${dot(g.code) || best(g.code)}</td><td>${esc(g.source)}</td><td>${
                  p
                    ? link({ code: g.code, name: g.name })
                    : `<a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.name)} ↗</a>`
                }</td><td><span class="level ${g.level.replace(' ', '')}">${g.level}</span></td><td class="num">${g.rating}</td><td class="num">${p ? p.count : ''}</td></tr>`
              })
              .join('')}</tbody></table></div></div>`,
        )
        .join('')}`,
    ready: choose,
  }
}

// Problem
const cow = (c) => `<div><svg viewBox="0 0 36 24" aria-hidden="true" shape-rendering="crispEdges">
 <g transform="${c === 'L' ? 'translate(36 0) scale(-1 1)' : ''}" fill="#243147">
 <path d="M2 7h3V5h18v2h4v10h-2v5h-3v-4H11v4H8v-5H5V9H3v5H1v-4h1z"/>
 <path fill="#fff" d="M6 7h17v2h2v7H7V9H6z"/>
 <path d="M8 7h6v4h-2v2H8zm8 6h5v4h-5zm-3 4h2v4h-2zm6 0h2v4h-2z"/>
 <path d="M20 5h2V2h2v2h5V2h2v3h4v3h-3v7H22V8h-3V5z"/>
 <path fill="#fff" d="M23 6h7v5h-7z"/>
 <path d="M23 7h2v2h-2zm6 0h2v2h-2z"/>
 <path fill="#edb19e" d="M24 11h8v3h-8z"/><path d="M26 12h1v1h-1zm4 0h1v1h-1z"/>
 </g></svg>${c}</div>`

const scoring = (s) =>
  !s
    ? ''
    : s.kind === 'tests'
      ? '<h3>Scoring</h3><p>Every hidden test is worth the same. The score is out of 100.</p>'
      : `<h3>Scoring</h3><p>A subtask gives its points only if all of its tests pass.</p><table class="parts"><thead><tr><th>Subtask</th><th>Points</th><th>Limits</th></tr></thead><tbody>${s.parts
          .map((part, k) => `<tr><td>${k + 1}</td><td>${part.points ?? ''}</td><td>${part.text ? render(part.text).replace(/^<p>|<\/p>$/g, '') : 'No extra limits'}</td></tr>`)
          .join('')}</tbody></table>`

export function statement(p) {
  const s = p.time / 1000
  const [first, ...more] = (p.legend || '').split(/\n{2,}/)
  const notes = p.samples
    .map((t, i) => t.explain && render((p.samples.length > 1 ? `**Example ${i + 1}.** ` : '') + t.explain))
    .filter(Boolean)
  return `<article class="statement"><header><h1>${p.code ? esc(p.code) + '. ' : ''}${esc(p.name)}</h1>
    <div>time limit per test: ${s} second${s === 1 ? '' : 's'}</div><div>memory limit per test: ${p.memory} megabytes</div>
    <div>input: standard input</div><div>output: standard output</div></header>
    ${render(first)}${p.cows ? `<div class="cows">${[...p.cows].map(cow).join('')}</div>` : ''}${render(more.join('\n\n'))}
    ${p.input ? '<h3>Input</h3>' + render(p.input) : ''}${p.output ? '<h3>Output</h3>' + render(p.output) : ''}
    ${scoring(p.scoring)}
    ${
      p.samples.length
        ? `<h3>Example${p.samples.length > 1 ? 's' : ''}</h3>` +
          p.samples
            .map(
              (t) => `<div class="sample"><div>Input<button type="button" data-copy>Copy</button></div><pre>${esc(t.input.trimEnd())}</pre>
              <div>Output<button type="button" data-copy>Copy</button></div><pre>${esc((t.answer ?? '').trimEnd())}</pre></div>`,
            )
            .join('')
        : ''
    }${notes.length ? '<h3>Note</h3>' + notes.join('') : ''}</article>`
}

export function problem(code) {
  const p = find(code)
  if (!p) return missing()
  const shut = home(code)
  const peers = shut ? shut.codes.map(find) : state.problems.filter((x) => x.set === p.set)
  const next = peers[(peers.indexOf(p) + 1) % peers.length]
  const g = state.guide.find((x) => x.code === code)
  return {
    title: p.code + '. ' + p.name,
    menu: shut ? 'contest' : g ? 'guide' : 'problems',
    html: `<div class="layout"><div><div class="tabs"><a class="selected" href="/problem/${p.code}">Problem</a><a href="/submit?problem=${p.code}">Submit code</a><a href="/submissions?problem=${p.code}">My submissions</a></div>
      ${g ? `<p class="origin">${esc(g.source)} · <a href="${esc(g.url)}" target="_blank" rel="noopener">Read the original statement ↗</a></p>` : ''}
      ${statement(p)}
      ${shut || p.held ? '<p class="hint">The hint and the solution open when the contest ends.</p>' : ''}
      ${p.hint && !shut ? `<details data-seen="hint"><summary>Hint</summary>${render(p.hint)}</details>` : ''}
      ${p.editorial && !shut ? `<details data-seen="solution"><summary>Solution</summary>${render(p.editorial)}</details>` : ''}
      <div class="pager"><a href="${shut ? '/contest' + (shut.id ? '/' + shut.id : '') : p.set ? '/guide/bronze' : '/problems'}">${shut ? 'Contest' : 'All problems'}</a><a href="/problem/${next.code}">${esc(next.name)} →</a></div></div>
      <aside><div class="box"><div class="cap"><h2>Submit</h2></div><div class="in row"><span>GNU C++23</span><a class="primary" href="/submit?problem=${p.code}">Submit code</a></div></div>
      <div class="box"><div class="cap"><h2>Notes</h2><span class="hint" id="kept"></span></div><div class="in" id="notes"></div></div>
      ${shut ? '' : '<div class="box"><div class="cap"><h2>My label</h2></div><div class="in" id="labels"></div></div>'}
      <div class="box"><div class="cap"><h2>Last submissions</h2></div><div id="recent">${table(last(code), true)}</div></div>
      <div class="box"><div class="cap"><h2>Test in VS Code</h2></div><div class="in"><div class="row"><button class="secondary" id="send">Send to CPH</button><a href="/vscode?problem=${p.code}">How it works</a></div><p class="hint" id="sent" hidden></p></div></div></aside></div>`,
    ready() {
      if (!shut) paint(code)
      jot(code)
      $('send').onclick = () => send(p)
      for (const el of document.querySelectorAll('[data-seen]'))
        el.ontoggle = () => {
          const seen = recall('seen', {})
          if (seen[code] !== 'solution') store('seen', { ...seen, [code]: el.dataset.seen })
          paint(code)
        }
    },
    fresh() {
      if (!shut) paint(code)
      jot(code)
    },
    every: 2500,
    async update() {
      if (!state.user && !offline.on()) {
        $('recent').innerHTML = login('to submit code.')
        return false
      }
      const rows = (await history(code)).slice(0, 5)
      $('recent').innerHTML = table(rows, true)
      return rows.some(waiting)
    },
  }
}

let later
function jot(code) {
  if (!state.user && !offline.on()) return ($('notes').innerHTML = login('to take notes.'))
  if (!$('pad')) $('notes').innerHTML = '<textarea id="pad" rows="9" maxlength="20000" aria-label="Notes" placeholder="Only you can see this."></textarea>'
  if ($('pad') !== document.activeElement) $('pad').value = state.me.notes?.[code] || ''
  $('pad').oninput = () => {
    note(code, $('pad').value)
    $('kept').textContent = ''
    clearTimeout(later)
    later = setTimeout(keep, 800)
  }
}
async function keep() {
  const online = !offline.on() && (await upload().then(() => true, () => false))
  if ($('kept')) $('kept').textContent = online ? 'Saved' : 'Saved in this browser'
}

function paint(code) {
  if (!state.user && !offline.on()) return ($('labels').innerHTML = login('to label this problem.'))
  const now = state.me.marks[code]
  const seen = recall('seen', {})[code]
  const tip =
    !now && state.me.solved[code] && (seen === 'solution' ? 'orange' : seen === 'hint' ? 'yellow' : 'green')
  const again = due(code)
  const gave = since(code) && ` You gave this label on ${new Date(since(code)).toLocaleDateString([], { dateStyle: 'medium' })}.`
  $('labels').innerHTML =
    (again ? `<p class="hint"><b>Time to redo.</b>${gave || ''} Solve it without help, then label it again.</p>` : '') +
    Object.entries(labels)
      .map(
        ([color, text]) =>
          `<button class="label ${color === now ? 'on' : ''}" data-color="${color}" aria-pressed="${color === now}"><i class="dot ${color}"></i>${text}</button>`,
      )
      .join('') + (tip ? `<p class="hint">Suggested: ${labels[tip].toLowerCase()}</p>` : '')
  for (const el of $('labels').querySelectorAll('button'))
    el.onclick = () => {
      const color = el.dataset.color === now && !again ? null : el.dataset.color
      mark(code, color).catch((e) => say(e.message))
      paint(code)
    }
}

// Editor
export const typing = (e) => {
  if (e.key !== 'Tab' || e.shiftKey) return
  e.preventDefault()
  e.target.setRangeText('    ', e.target.selectionStart, e.target.selectionEnd, 'end')
  e.target.dispatchEvent(new Event('input', { bubbles: true }))
}

export function options(code = '') {
  const pick = (p) =>
    `<option value="${p.code}" ${p.code === code ? 'selected' : ''}>${esc(p.code + '. ' + p.name)}</option>`
  return `<optgroup label="Problemset">${state.problems.filter((p) => !p.set).map(pick).join('')}</optgroup>
    <optgroup label="USACO Guide Bronze">${state.problems.filter((p) => p.set).map(pick).join('')}</optgroup>`
}

export function submitPage() {
  const code = query('problem') || recall('problem', '')
  return {
    title: 'Submit code',
    html: `<form class="box" id="form"><div class="cap"><h2>Submit solution</h2></div><div class="in fields">
      <label for="problem">Problem</label><select id="problem">${options(code)}</select>
      <span>Language</span><span>GNU C++23</span>
      <label for="source">Source code</label><textarea id="source" class="code" spellcheck="false" autocapitalize="off" placeholder="Paste your code"></textarea>
      <label for="file">Or choose a file</label><input type="file" id="file" accept=".cpp,.cc,.cxx,.txt">
      <span></span><div><button class="primary" id="send">Submit</button>${offline.on() ? '<p class="hint">Runs in this browser. Time limits are doubled, because code runs slower here. <code>long</code> is 32-bit, so use <code>long long</code>.</p>' : ''}</div></div></form>`,
    ready() {
      $('source').onkeydown = typing
      $('file').onchange = async () => ($('source').value = (await $('file').files[0]?.text()) || '')
      $('form').onsubmit = async (e) => {
        e.preventDefault()
        if (!state.user && !offline.on()) return say('Sign in to submit code.')
        const source = $('source').value
        if (!source.trim()) return say('Paste your code first.')
        $('send').disabled = true
        try {
          store('problem', $('problem').value)
          await submit($('problem').value, source)
          go('/submissions')
        } catch (err) {
          say(err.message)
          $('send').disabled = false
        }
      }
    },
  }
}

// Submissions
const listing = (title, rows, load, every) => ({
  title,
  html: `<div class="box"><div class="cap"><h2>${esc(title)}</h2></div><div id="rows">${table(rows)}</div></div>`,
  every,
  async update() {
    if (!state.user && !offline.on()) {
      $('rows').innerHTML = login('to see submissions.')
      return false
    }
    const fresh = await load()
    $('rows').innerHTML = table(fresh)
    return fresh
  },
})
export function submissions() {
  const code = query('problem')
  let busy = false
  const page = listing(
    code && find(code) ? 'My submissions · ' + find(code).name : 'My submissions',
    last(code),
    () => history(code),
    offline.on() ? 250 : 2500,
  )
  const load = page.update
  page.update = async () => {
    const more = ((await load()) || []).some(waiting)
    if (busy && !more) refresh().catch(() => {})
    busy = more
    return more
  }
  return page
}
export const statusPage = () => listing('Status', null, status, 5000)

const part = (name, text) => (text ? `<h4>${name}</h4><pre>${esc(text)}</pre>` : '')
const tiny = ({ best, tried }) =>
  best
    ? `<div class="test"><p>${verdict({ verdict: best.v })}. The judge tried ${tried} tests. This is the smallest one that breaks your code.</p>${part('Input', best.input)}${part('Output', best.out)}${part('Answer', best.answer)}${part('Checker', best.note)}</div>`
    : `<p>Your code passed all ${tried} tiny tests. The bug probably needs big numbers or a big input. Check for overflow, array size and speed.</p>`
async function hunt(id) {
  $('hunt').disabled = true
  $('hunt').textContent = 'Searching…'
  try {
    const found = await small(id)
    sessionStorage.setItem('small' + id, JSON.stringify(found))
    if ($('tiny')) $('tiny').innerHTML = tiny(found)
  } catch (e) {
    say(e.message)
  }
  if (!$('hunt')) return
  $('hunt').disabled = false
  $('hunt').textContent = 'Search again'
}

export async function submissionPage(id) {
  const r = await submission(id)
  if (!r) return missing()
  const p = find(r.problem)
  const tests = r.tests || []
  const shut = home(r.problem)
  const ends = r.parts?.length
    ? `<div class="box"><div class="cap"><h2>Subtasks</h2><b>${r.score} of ${r.parts.reduce((n, x) => n + x.points, 0)} points</b></div><div class="wide"><table><thead><tr><th>Subtask</th><th>Result</th><th class="num">Points</th></tr></thead><tbody>${r.parts
        .map((x, k) => `<tr><td>${k + 1}</td><td>${verdict({ verdict: x.v, first: x.first })}</td><td class="num">${x.got} of ${x.points}</td></tr>`)
        .join('')}</tbody></table></div></div>`
    : r.score == null
      ? ''
      : `<div class="box"><div class="cap"><h2>Score</h2><b>${r.score} of 100</b></div></div>`
  const search = !offline.on() && !shut && r.source && ['WA', 'PC', 'TLE', 'MLE', 'RTE'].includes(r.verdict)
  const found = JSON.parse(sessionStorage.getItem('small' + r.id))
  return {
    title: 'Submission ' + r.id,
    html: `<div class="box"><div class="cap"><h2>Submission ${r.id}</h2></div>${table([{ ...r, mine: false }])}</div>
      ${r.log && ['CE', 'Judge error'].includes(r.verdict) ? `<div class="box"><div class="cap"><h2>${r.verdict === 'CE' ? 'Compiler output' : 'What happened'}</h2></div><pre class="code">${esc(r.log)}</pre></div>` : ''}
      ${ends}${search ? `<div class="box"><div class="cap"><h2>Small failing test</h2><button class="secondary" type="button" id="hunt">${found ? 'Search again' : 'Find one'}</button></div><div class="in" id="tiny">${found ? tiny(found) : '<p>Runs your code on hundreds of tiny tests and shows the smallest one that breaks it. Takes about half a minute.</p>'}</div></div>` : ''}<div class="box"><div class="cap"><h2>Source code</h2>${r.source ? '<button class="secondary" type="button" data-copy="source">Copy</button>' : ''}</div>${r.source ? `<pre class="code" id="code">${esc(r.source)}</pre>` : '<div class="empty">The code of older submissions was not saved.</div>'}</div>
      ${
        tests.length
          ? `<div class="box"><div class="cap"><h2>Tests</h2></div><div class="in">${tests
              .map(
                (
                  t,
                  i,
                ) =>
                  t.v === 'SKIP'
                    ? `<div class="test skip"><b>#${i + 1}</b> ${verdict({ verdict: t.v })}</div>`
                    : (shut && i >= p.samples.length) || t.input === undefined
                    ? `<div class="test skip"><b>#${i + 1}</b> ${verdict({ verdict: t.v })}<span>${t.ms} ms</span><span>${size(t.kb)}</span></div>`
                    : `<details class="test" ${i + 1 === r.first ? 'open' : ''}><summary><b>#${i + 1}</b> ${verdict({ verdict: t.v })}<span>${t.ms} ms</span><span>${size(t.kb)}</span></summary>
                ${part('Input', t.input)}${part('Output', t.out)}${part('Answer', t.answer)}${part('Checker', t.note)}</details>`,
              )
              .join('')}</div></div>`
          : ''
      }
      ${p ? `<p><a href="/submit?problem=${p.code}">Submit again</a></p>` : ''}`,
    ready() {
      if (search) $('hunt').onclick = () => hunt(r.id)
    },
  }
}

// VS Code
const companion = (p) => ({
  name: p.code + ' - ' + p.name,
  group: 'WNBase Judge',
  url: location.origin + '/problem/' + p.code,
  interactive: false,
  memoryLimit: p.memory,
  timeLimit: p.time,
  tests: p.samples.map((t) => ({ input: t.input, output: t.answer })),
  testType: 'single',
  input: { type: 'stdin' },
  output: { type: 'stdout' },
  languages: { java: { mainClass: 'Main', taskClass: 'Task' + p.code.replace(/\W/g, '') } },
  batch: { id: crypto.randomUUID(), size: 1 },
})
async function send(p) {
  const note = $('sent')
  note.hidden = false
  try {
    await fetch('http://127.0.0.1:27121/', {
      method: 'POST',
      mode: 'no-cors',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      body: JSON.stringify(companion(p)),
      signal: AbortSignal.timeout(6000),
    })
    note.textContent = `Sent ${p.samples.length} example${p.samples.length > 1 ? 's' : ''}. Check VS Code.`
  } catch {
    note.innerHTML = `VS Code did not answer. <a href="/vscode?problem=${p.code}">Try the terminal command</a>.`
  }
}
export function vscode() {
  const p = find(query('problem')) || state.problems[0]
  const command =
    "curl -fsS --data-binary '" +
    JSON.stringify(companion(p)).replaceAll("'", "'\\''") +
    "' http://127.0.0.1:27121/"
  return {
    title: 'Test in VS Code',
    html: `<div class="guidebook"><h1>Test in VS Code</h1>
      <h3>1. Open a folder</h3><p>Install <a href="https://marketplace.visualstudio.com/items?itemName=DivyanshuAgrawal.competitive-programming-helper" target="_blank" rel="noopener">Competitive Programming Helper</a>. Open a folder, choose C++ as the default language, and open the CPH view.</p>
      <h3>2. Send the examples</h3><p>On <a href="/problem/${p.code}">${esc(p.name)}</a>, press <b>Send to CPH</b>. If the browser asks for local network access, allow it.</p>
      <h3>3. Run and submit</h3><p>Run the test cases in VS Code. Then paste your code on the submit page.</p>
      <h3>If the browser blocks it</h3><p>Keep VS Code open and run this in a terminal on macOS or Linux.</p>
      <pre class="code" id="command">${esc(command)}</pre><button class="secondary" type="button" data-copy="command">Copy</button></div>`,
  }
}

export const missing = () => ({
  title: 'Not found',
  html: '<div class="empty">Nothing here. <a href="/problems">See all problems</a></div>',
})
