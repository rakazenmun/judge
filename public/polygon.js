import { $, go, say, query, filters } from './ui.js'
import { esc } from './text.js'
import { api, state, load, find } from './data.js'
import { statement, missing, typing, count, finder } from './pages.js'
import { desk, reach, field, code, text, options, cut, limits, extras, scoring, points, sum, preview as pane } from './form.js'
import { fill, sound, describe, limitText, starter } from './blocks.js'
import * as maker from './maker.js'

const states = {
  draft: 'Draft',
  pending: 'Waiting for review',
  rejected: 'Changes requested',
  published: 'Published',
}
const checks = {
  tokens: 'Compare tokens',
  nocase: 'Compare tokens, ignore upper and lower case',
  lines: 'Compare lines',
  float: 'Compare numbers, error up to 1e-6',
  custom: 'My own checker (testlib)',
}
const expects = {
  main: 'Main correct solution',
  AC: 'Accepted',
  WA: 'Wrong answer',
  TLE: 'Time limit exceeded',
  MLE: 'Memory limit exceeded',
  RTE: 'Runtime error',
  fail: 'Any failure',
}
const results = {
  AC: 'Accepted',
  PC: 'Partial, failed',
  WA: 'Wrong answer',
  TLE: 'Time limit exceeded',
  MLE: 'Memory limit exceeded',
  RTE: 'Runtime error',
}
const samples = {
  generator: `#include "testlib.h"
#include <bits/stdc++.h>
using namespace std;

int main(int argc, char **argv) {
    registerGen(argc, argv, 1);
    int n = atoi(argv[1]);
    int most = atoi(argv[2]);
    cout << n << "\\n";
    for (int i = 0; i < n; i++) cout << rnd.next(1, most) << " \\n"[i == n - 1];
}
`,
  validator: `#include "testlib.h"

int main(int argc, char **argv) {
    registerValidation(argc, argv);
    int n = inf.readInt(1, 100000, "n");
    inf.readEoln();
    inf.readInts(n, 1, 1000000000, "a");
    inf.readEoln();
    inf.readEof();
}
`,
  checker: `#include "testlib.h"

int main(int argc, char **argv) {
    registerTestlibCmd(argc, argv);
    int want = ans.readInt();
    int got = ouf.readInt();
    if (got != want) quitf(_wa, "expected %d, found %d", want, got);
    quitf(_ok, "correct");
}
`,
  solution: `#include <bits/stdc++.h>
using namespace std;

int main() {
}
`,
}

// List
const authors = { '': 'All authors', me: 'Me', other: 'Someone else', base: 'Built in' }
const row = (p) =>
  `<tr><td><a href="/polygon/${p.id}">${esc(p.name)}</a></td><td>${!p.published ? '' : p.opens ? esc(p.code) : `<a href="/problem/${p.code}">${esc(p.code)}</a>`}</td><td>${states[p.state]}${p.published && p.state !== 'published' ? ', old version is live' : ''}${p.opens ? `, hidden until ${new Date(p.opens).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}` : ''}</td><td>${p.mine ? 'You' : p.base ? 'Built in' : 'Someone else'}</td><td>${new Date(p.updated).toLocaleDateString([], { dateStyle: 'medium' })}</td><td class="num"><button class="link" data-remove="${p.id}">Delete</button></td></tr>`
export function polygon() {
  return {
    title: 'Polygon',
    html: `<div class="box"><div class="cap"><h2>Polygon</h2><span class="row"><label class="switch" id="open" hidden><input type="checkbox" role="switch"><i></i>Anyone can publish</label><a class="secondary" href="/polygon/keys">API keys</a><button class="primary" id="new">New problem</button></span></div><form class="filters" id="filters" hidden></form><div id="rows"><div class="empty">Loading…</div></div></div><p class="hint" id="boss"></p>`,
    ready() {
      $('new').onclick = async () => {
        try {
          go('/polygon/' + (await api('polygon', 'POST')).id)
        } catch (e) {
          say(e.message)
        }
      }
    },
    async update() {
      if (!state.user) {
        $('new').hidden = true
        $('rows').innerHTML =
          '<div class="empty"><button class="link" data-login>Sign in</button> to write problems.</div>'
        return
      }
      const rows = await api('polygon')
      const place = (p) => (p.state === 'pending' ? 0 : p.mine ? 1 : p.base ? 3 : 2)
      rows.sort((a, b) => place(a) - place(b))
      $('filters').hidden = !rows.length
      $('filters').innerHTML = `${finder()}
        <select name="state" aria-label="State">${options({ '': 'All states', ...states }, query('state'))}</select>
        ${state.me.admin ? `<select name="by" aria-label="Author">${options(authors, query('by'))}</select>` : ''}
        <span class="hint" id="count"></span>`
      const draw = ({ q, state, by = '' }) => {
        const text = q.trim().toLowerCase()
        const found = rows.filter(
          (p) =>
            `${p.code || ''} ${p.name}`.toLowerCase().includes(text) &&
            (!state || p.state === state) &&
            (!by || (p.mine ? 'me' : p.base ? 'base' : 'other') === by),
        )
        $('count').textContent = count(found.length)
        $('rows').innerHTML = found.length
          ? `<div class="wide"><table><thead><tr><th>Name</th><th>Number</th><th>State</th><th>Author</th><th>Changed</th><th></th></tr></thead><tbody>${found.map(row).join('')}</tbody></table></div>`
          : `<div class="empty">${rows.length ? 'No problems match.' : 'No problems yet. Press New problem to start.'}</div>`
      }
      filters(draw)
      $('rows').onclick = async (e) => {
        const p = rows.find((p) => p.id === Number(e.target.dataset.remove))
        if (!p || !(await remove(p, p.name))) return
        rows.splice(rows.indexOf(p), 1)
        $('filters').oninput()
      }
      $('open').hidden = !state.me.admin
      const box = $('open').firstChild
      box.checked = state.config.auto
      box.onchange = async () => {
        try {
          state.config.auto = (await api('settings', 'PUT', { auto: box.checked })).auto
        } catch (e) {
          say(e.message)
        }
        box.checked = state.config.auto
        note()
      }
      note()
    },
  }
}
// Keys
const task = (key) => `Make a problem for WNBase Judge.
Topic: <topic>. Rating: <rating>.

Read ${location.origin}/polygon-api.md first and follow it.
API key: ${key}

Fix every error until the check passes. Then publish it and tell me the name and the link.`
export function keys() {
  if (!state.user)
    return { title: 'API keys', html: '<div class="empty"><button class="link" data-login>Sign in</button> to make an API key.</div>' }
  const draw = async () => {
    const rows = await api('keys')
    if (!$('keys')) return
    $('keys').innerHTML = rows.length
      ? `<div class="wide"><table><thead><tr><th>Name</th><th>Created</th><th></th></tr></thead><tbody>${rows.map((k) => `<tr><td>${esc(k.name)}</td><td>${new Date(k.created).toLocaleDateString([], { dateStyle: 'medium' })}</td><td class="num"><button class="link" data-key="${k.id}">Delete</button></td></tr>`).join('')}</tbody></table></div>`
      : '<div class="empty">No keys yet.</div>'
  }
  const attempt = async (work) => {
    try {
      say()
      await work()
    } catch (e) {
      say(e.message)
    }
  }
  return {
    title: 'API keys',
    html: `<div class="box"><div class="cap"><h2>API keys</h2><a href="/polygon-api.md" target="_blank">API guide</a></div><div class="in" id="make">
      <p>A key lets an AI agent or a script write, check and publish problems for you. It cannot delete them. Anyone who has the key can publish as you, so keep it secret.</p>
      <form id="form" class="row"><label>Name <input id="name" maxlength="40" placeholder="My agent" required></label><button class="primary">Create key</button></form>
      <div id="new"></div></div><div id="keys"><div class="empty">Loading…</div></div></div>`,
    fresh() {},
    ready() {
      attempt(draw)
      $('form').onsubmit = (e) => {
        e.preventDefault()
        attempt(async () => {
          const { key } = await api('keys', 'POST', { name: $('name').value })
          $('form').reset()
          $('new').innerHTML = `<p><b>Copy the key now. It is not shown again.</b></p>
            <pre class="code" id="key">${esc(key)}</pre><button class="secondary" type="button" data-copy="key">Copy</button>
            <p>Or give your agent this text, with the key in it:</p>
            <pre class="code" id="prompt">${esc(task(key))}</pre><button class="secondary" type="button" data-copy="prompt">Copy</button>`
          await draw()
        })
      }
      $('keys').onclick = (e) => {
        const id = e.target.dataset.key
        if (!id || !confirm('Delete this key? Agents that use it stop working.')) return
        attempt(async () => {
          await api('keys/' + id, 'DELETE')
          $('new').innerHTML = ''
          await draw()
        })
      }
    },
  }
}
function note() {
  $('boss').textContent = !state.config.admin
    ? `Nobody can approve problems yet. The owner must set ADMIN_USER_ID on the server. Your user ID is ${state.user.id}.`
    : !state.me.admin
      ? ''
      : state.config.auto
        ? 'Problems go live as soon as they pass the check and the author presses Publish.'
        : 'You approve each problem before it goes live.'
}
async function remove(p, name) {
  const live = p.published ? ' People can no longer open it. Old submissions stay.' : ''
  if (!confirm(`Delete "${name}"?${live} You cannot undo this.`)) return
  try {
    await api('polygon/' + p.id, 'DELETE')
    if (p.published) await load()
    return true
  } catch (e) {
    say(e.message)
  }
}

// Editor
const tabs = {
  statement: 'Statement',
  tests: 'Tests',
  validator: 'Validator',
  checker: 'Checker',
  solutions: 'Solutions',
  build: 'Build',
}
addEventListener('beforeunload', (e) => desk.dirty && e.preventDefault())
export const unsaved = () => desk.dirty
export const forget = () => (desk.dirty = false)

const length = (s) => `${s.length.toLocaleString()} character${s.length === 1 ? '' : 's'}`
const views = {
  statement: () => `<div class="split"><div class="fields one">
    ${text('name', 'Name')}${limits()}
    ${field('legend', 'Statement', 9, 'Math goes in $…$, code in `…`, bold in **…**.')}
    ${field('input', 'Input', 5)}${field('output', 'Output', 3)}${extras()}</div>${pane}</div>`,

  tests: () => `<div class="box"><div class="cap"><h2>Written tests</h2><button type="button" class="secondary" data-add="tests">Add test</button></div><div class="in">
    ${
      desk.draft.tests
        .map(
          (t, i) => `<details class="test" ${t.input ? '' : 'open'}><summary><b>#${i + 1}</b><span>${length(t.input)}</span>${t.sample ? '<span class="good">Example</span>' : ''}</summary>
      <div class="fields one"><label>Input${code(`tests.${i}.input`, 5)}</label>
      <label class="check"><input type="checkbox" data-path="tests.${i}.sample" data-redraw ${t.sample ? 'checked' : ''}> Show as an example</label>
      ${t.sample ? field(`tests.${i}.explain`, 'Explanation', 3) : ''}${cut(`tests.${i}`)}</div></details>`,
        )
        .join('') || '<p class="hint">Add examples and small edge cases here. Outputs come from your main solution.</p>'
    }</div></div>
    <div class="box"><div class="cap"><h2>Generators</h2><button type="button" class="secondary" data-add="generators">Add generator</button></div><div class="in fields one">
    ${desk.draft.generators.map((g, i) => `<div class="file">${text(`generators.${i}.name`, 'Name')}${code(`generators.${i}.source`)}${cut(`generators.${i}`)}</div>`).join('') || '<p class="hint">A generator is a C++ program that prints one test. It can use testlib.</p>'}
    ${field('script', 'Script', 7, 'One test per line: generator name, then its arguments. Example: gen 100 50')}</div></div>
    ${scoring(
      `<div class="wide"><table class="groups"><tbody>${desk.draft.parts
        .map(
          (part, k) =>
            `<tr><td><b>Subtask ${k + 1}</b></td><td><div class="trio">${text(`parts.${k}.tests`, 'Tests')}${text(`parts.${k}.text`, 'Limits shown to readers')}</div>${cut(`parts.${k}`)}</td>${points(k)}</tr>`,
        )
        .join('')}</tbody></table></div><div class="in row"><button type="button" class="secondary" data-add="parts">Add a subtask</button><span id="sum">${sum()} points in total</span></div>`,
      ' Write test numbers like 3-8, 12. Written tests come first, then the script.',
    )}`,

  validator: () => `<div class="box"><div class="cap"><h2>Validator</h2>${desk.draft.validator ? '' : '<button type="button" class="secondary" data-fill="validator">Start from an example</button>'}</div><div class="in">
    <p class="hint">Reads each test and fails if it breaks the limits. Without one, bad tests can slip through.</p>${code('validator', 24)}</div></div>`,

  checker: () => `<div class="box"><div class="cap"><h2>Checker</h2></div><div class="in fields one">
    <label>How to compare answers<select data-path="checker.kind" data-redraw>${options(checks, desk.draft.checker.kind)}</select></label>
    ${desk.draft.checker.kind === 'custom' ? `<p class="hint">Use this when more than one answer is correct.</p>${code('checker.source', 24)}` : ''}</div></div>`,

  solutions: () => `<div class="box"><div class="cap"><h2>Solutions</h2><button type="button" class="secondary" data-add="solutions">Add solution</button></div><div class="in fields one">
    <p class="hint">The main solution makes the answers. Add slow and wrong ones too, and the build checks that they fail.</p>
    ${desk.draft.solutions
      .map(
        (s, i) =>
          `<div class="file"><div class="trio">${text(`solutions.${i}.name`, 'Name')}<label>Expected result<select data-path="solutions.${i}.expect">${options(expects, s.expect)}</select></label></div>${code(`solutions.${i}.source`)}${cut(`solutions.${i}`)}</div>`,
      )
      .join('')}</div></div>`,

  build: () => {
    if (['queued', 'running'].includes(desk.p.build))
      return `<div class="box"><div class="cap"><h2>Build</h2></div><div class="empty">${desk.p.build === 'queued' ? 'Waiting to start…' : 'Building. This takes about a minute…'}</div></div>`
    const r = desk.p.report
    if (!r)
      return '<div class="box"><div class="cap"><h2>Build</h2></div><div class="empty">Not built yet. A build makes the tests, checks them, and runs every solution.</div></div>'
    const old = desk.p.build_rev !== desk.p.rev ? '<p class="hint">You changed the problem after this build.</p>' : ''
    return `<div class="box"><div class="cap"><h2>Build</h2><span class="${r.ok ? 'good' : 'bad'}">${r.ok ? 'Everything passed' : 'Failed'}</span></div><div class="in">${old}
      ${r.errors.map((e) => `<pre class="error">${esc(e)}</pre>`).join('')}${r.warnings.map((w) => `<p class="warn">${esc(w)}</p>`).join('')}
      ${r.solutions.length ? `<h3>Solutions</h3><div class="wide"><table><thead><tr><th>Name</th><th>Expected</th><th>Result</th><th class="num">Points</th><th class="num">Slowest test</th></tr></thead><tbody>${r.solutions.map((s) => `<tr><td>${esc(s.name)}</td><td>${expects[s.expect]}</td><td class="${s.ok ? 'good' : 'bad'}">${results[s.got]}${s.first ? ' on test ' + s.first : ''}</td><td class="num">${s.score ?? ''}</td><td class="num">${s.ms} ms</td></tr>`).join('')}</tbody></table></div>` : ''}
      ${r.tests.length ? `<h3>Tests</h3><div class="wide"><table><thead><tr><th>#</th><th>From</th><th class="num">Size</th><th class="num">Main solution</th></tr></thead><tbody>${r.tests.map((t) => `<tr><td>${t.n}</td><td>${t.how === 'manual' ? 'Written' : '<code>' + esc(t.how) + '</code>'}</td><td class="num">${t.bytes.toLocaleString()} B</td><td class="num">${t.ms} ms</td></tr>`).join('')}</tbody></table></div>` : ''}</div></div>`
  },
}
const blanks = {
  parts: () => ({ points: 10, tests: '', text: '', own: {} }),
  tests: () => ({ input: '', sample: !!desk.draft.blocks || !desk.draft.tests.length, explain: '' }),
  generators: () => ({
    name: 'gen' + (desk.draft.generators.length || ''),
    source: samples.generator,
  }),
  solutions: () => ({
    name: desk.draft.solutions.length ? 'solution' + (desk.draft.solutions.length + 1) + '.cpp' : 'main.cpp',
    source: samples.solution,
    expect: desk.draft.solutions.length ? 'WA' : 'main',
  }),
}

function preview() {
  if (!$('preview')) return
  const { p, draft } = desk
  const made = new Map((p.samples || []).map((t) => [t.input.trim(), t.answer]))
  const wait = draft.blocks ? 'Press Check to see the output' : 'Build to see the output'
  const shown = draft.tests
    .filter((t) => t.sample)
    .map((t) => ({ ...t, answer: made.get(t.input.trim()) ?? wait }))
  const good = draft.blocks && sound(draft)
  const input = good ? draft.blocks.text ?? describe(draft.blocks.lines) : draft.input
  const parts = draft.parts.map((part) => ({
    ...part,
    text: good ? limitText(draft.blocks.lines, part.own) : part.text,
  }))
  const score = draft.scoring === 'all' ? null : { kind: draft.scoring, parts }
  $('preview').innerHTML = statement({ ...draft, input, code: p.code, samples: shown, scoring: score })
}

// Bar
function bar() {
  const { p, draft, dirty } = desk
  const ready = p.built === p.rev && !dirty
  const live = p.published && find(p.code) ? `<a href="/problem/${p.code}">See problem ${esc(p.code)}</a>` : ''
  const judge = state.me.admin && p.state === 'pending' && !p.mine
  const run = draft.blocks ? 'Check' : 'Build'
  const direct = state.me.admin || state.config.auto
  $('bar').innerHTML = `<div><b>${esc(draft.name)}</b> <span class="chip ${p.state}">${states[p.state]}</span> ${live}</div><div class="row">
    <button type="button" class="link" id="remove">Delete</button>
    <button type="button" class="link" id="swap">${draft.blocks ? 'Use code instead of blocks' : 'Use blocks instead of code'}</button>
    <button type="button" class="secondary" id="save" ${dirty ? '' : 'disabled'}>${dirty ? 'Save' : 'Saved'}</button>
    <button type="button" class="secondary" id="run">${run}</button>
    ${
      judge
        ? `<button type="button" class="secondary" id="reject">Ask for changes</button><button type="button" class="primary" id="approve">Approve</button>`
        : ['pending', 'published'].includes(p.state)
          ? ''
          : `<button type="button" class="primary" id="review" ${ready ? '' : `disabled title="Press ${run} first"`}>${direct ? 'Publish' : 'Send for review'}</button>`
    }</div>${p.note ? `<p class="warn">Reviewer: ${esc(p.note)}</p>` : ''}`
  const act = (id, work) => {
    if (!$(id)) return
    $(id).onclick = async () => {
      $(id).disabled = true
      try {
        say()
        await work()
      } catch (e) {
        say(e.message)
      }
      if ($('bar')) bar()
    }
  }
  const send = async (path, body) => (desk.p = await api(`polygon/${p.id}/${path}`, 'POST', body))
  const decide = async (approve, note) => {
    await send('decide', { approve, note, rev: desk.p.rev })
    await load()
  }
  act('save', save)
  act('run', async () => {
    const stop = draft.blocks && maker.stop()
    if (stop) return show(stop[0]), say(stop[1])
    if (desk.dirty) await save()
    await send('build')
    show(draft.blocks ? 'check' : 'build')
    watch()
  })
  act('review', async () => {
    await send('review')
    if (direct) await load()
  })
  act('remove', async () => {
    if (!(await remove(p, draft.name))) return
    forget()
    go('/polygon')
  })
  act('approve', () => decide(true))
  act('reject', async () => {
    const note = prompt('What should the author change?')
    if (note) await decide(false, note)
  })
  act('swap', async () => {
    if (draft.blocks) {
      if (!confirm('Your blocks turn into C++ code that you can edit. You can go back to these blocks later, but then the code is lost.')) return
      if (sound(draft)) fill(draft)
      draft.spare = draft.blocks
      draft.blocks = null
    } else {
      if (!confirm('This clears the input text, generators, script, validator and checker. Your tests, main solution and code that should fail stay.')) return
      toBlocks(draft)
    }
    desk.dirty = true
    menu()
    show(draft.blocks ? 'input' : 'tests')
  })
}

function toBlocks(draft) {
  draft.blocks = draft.spare || starter()
  draft.spare = null
  if (['custom', 'lines'].includes(draft.checker.kind)) draft.checker = { kind: 'tokens', source: '' }
  const main = draft.solutions.find((s) => s.expect === 'main') || { source: '' }
  const bad = draft.solutions.filter((s) => !['main', 'AC'].includes(s.expect))
  draft.solutions = [
    { ...main, name: 'main.cpp', expect: 'main' },
    ...bad.map((s, i) => ({ ...s, name: `wrong${i + 1}.cpp`, expect: 'fail' })),
  ]
  for (const part of draft.parts) part.own ||= {}
}

async function save() {
  const { p, draft } = desk
  if (draft.blocks && sound(draft)) fill(draft)
  desk.p = await api('polygon/' + p.id, 'PUT', { draft, rev: p.rev })
  desk.dirty = false
}

async function watch() {
  const { id } = desk.p
  while (['queued', 'running'].includes(desk.p.build)) {
    await new Promise((done) => setTimeout(done, 2000))
    if (!$('desk') || desk.p.id !== id) return
    const now = await api('polygon/' + id).catch(() => desk.p)
    if (now.build === desk.p.build) continue
    desk.p = now
    if (['build', 'check'].includes(desk.tab)) show(desk.tab)
    bar()
  }
}

// Page
const kit = () => (desk.draft.blocks ? maker : { tabs, views })
const menu = () =>
  ($('tabs').innerHTML = Object.entries(kit().tabs)
    .map(([key, name]) => `<button type="button" data-tab="${key}">${name}</button>`)
    .join(''))
function show(name) {
  desk.tab = name
  for (const el of $('tabs').children) el.classList.toggle('selected', el.dataset.tab === name)
  $('desk').innerHTML = kit().views[name]()
  if (desk.draft.blocks) maker.after(name)
  preview()
}
function touch() {
  if (desk.dirty) return
  desk.dirty = true
  bar()
}

export async function editor(id) {
  if (!state.user)
    return { title: 'Polygon', html: '<div class="empty"><button class="link" data-login>Sign in</button> to edit problems.</div>' }
  desk.p = await api('polygon/' + id).catch(() => null)
  if (!desk.p) return missing()
  desk.draft = { scoring: 'all', parts: [], ...desk.p.draft }
  desk.dirty = false
  return {
    title: desk.draft.name,
    html: '<div class="tabs" id="tabs"></div><div class="bar" id="bar"></div><div id="desk"></div>',
    ready() {
      let later
      $('desk').oninput = ({ target }) => {
        const { path } = target.dataset
        if (path) {
          const keys = path.split('.')
          const key = keys.pop()
          const at = keys.length ? reach(keys.join('.')) : desk.draft
          const { type, checked, value } = target
          at[key] =
            type === 'checkbox'
              ? checked
              : type === 'number' || 'number' in target.dataset
                ? value === '' ? null : Number(value)
                : value
        }
        touch()
        say()
        if (path === 'name') $('bar').querySelector('b').textContent = target.value
        if (target.matches('.test .code')) target.closest('.test').querySelector('span').textContent = length(target.value)
        clearTimeout(later)
        later = setTimeout(preview, 150)
        if ('redraw' in target.dataset) {
          if (path === 'checker.kind' && target.value === 'custom') desk.draft.checker.source ||= samples.checker
          if (path === 'scoring') desk.draft.blocks ? maker.divide() : desk.draft.parts.length || desk.draft.parts.push(blanks.parts())
          show(desk.tab)
        } else if (desk.draft.blocks) maker.change(target)
        else if ($('sum')) $('sum').textContent = sum() + ' points in total'
      }
      $('desk').onkeydown = (e) => {
        if (e.target.classList.contains('code')) typing(e)
      }
      $('desk').onclick = (e) => {
        const data = e.target.closest('button')?.dataset
        if (!data) return
        if (data.go) return say(), show(data.go), scrollTo(0, 0)
        const { draft } = desk
        if (data.add) draft[data.add].push(blanks[data.add]())
        else if (data.cut) {
          const [list, i] = data.cut.split('.')
          draft[list].splice(i, 1)
        } else if (data.fill) draft[data.fill] = samples[data.fill]
        else if (!draft.blocks || !maker.click(data)) return
        show(desk.tab)
        touch()
      }
      maker.dragging($('desk'), () => {
        show(desk.tab)
        touch()
      })
      $('tabs').onclick = (e) => e.target.dataset.tab && (say(), show(e.target.dataset.tab))
      menu()
      show(Object.keys(kit().tabs)[0])
      bar()
      watch()
    },
  }
}
