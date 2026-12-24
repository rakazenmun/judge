import { $, go, say } from './ui.js'
import { esc } from './text.js'
import { api, state, load } from './data.js'
import { statement, missing, typing } from './pages.js'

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
export function workshop() {
  return {
    title: 'Workshop',
    html: `<div class="box"><div class="cap"><h2>Workshop</h2><button class="primary" id="new">New problem</button></div><div id="rows"><div class="empty">Loading…</div></div></div><p class="hint" id="boss"></p>`,
    ready() {
      $('new').onclick = async () => {
        try {
          go('/workshop/' + (await api('workshop', 'POST')).id)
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
      const rows = await api('workshop')
      rows.sort((a, b) => (b.state === 'pending') - (a.state === 'pending'))
      $('rows').innerHTML = rows.length
        ? `<div class="wide"><table><thead><tr><th>Name</th><th>Number</th><th>State</th><th>Author</th><th>Changed</th></tr></thead><tbody>${rows
            .map(
              (p) =>
                `<tr><td><a href="/workshop/${p.id}">${esc(p.name)}</a></td><td>${p.published ? `<a href="/problem/${p.code}">${esc(p.code)}</a>` : ''}</td><td>${states[p.state]}${p.published && p.state !== 'published' ? ' · old version is live' : ''}</td><td>${p.mine ? 'You' : 'Someone else'}</td><td>${new Date(p.updated).toLocaleDateString([], { dateStyle: 'medium' })}</td></tr>`,
            )
            .join('')}</tbody></table></div>`
        : '<div class="empty">No problems yet. Press New problem to start.</div>'
      if (state.config.admin) return
      $('boss').textContent =
        'Nobody can approve problems yet. The owner must set ADMIN_USER_ID on the server. Your user ID is ' +
        state.user.id +
        '.'
    },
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
let p, draft, tab, dirty

addEventListener('beforeunload', (e) => dirty && e.preventDefault())
export const unsaved = () => dirty
export const forget = () => (dirty = false)

const reach = (path) => path.split('.').reduce((x, key) => x[key], draft)
const field = (path, name, rows, hint = '') => `<label>${name}${hint && `<small>${hint}</small>`}
  <textarea data-path="${path}" rows="${rows}">${esc(reach(path))}</textarea></label>`
const code = (path, rows = 18) =>
  `<textarea class="code" data-path="${path}" rows="${rows}" spellcheck="false" autocapitalize="off">${esc(reach(path))}</textarea>`
const text = (path, name, type = 'text', more = '') =>
  `<label>${name}<input type="${type}" data-path="${path}" value="${esc(reach(path))}" ${more}></label>`
const options = (list, now) =>
  Object.entries(list)
    .map(([key, name]) => `<option value="${key}" ${key === now ? 'selected' : ''}>${name}</option>`)
    .join('')
const cut = (path) => `<button type="button" class="link" data-cut="${path}">Remove</button>`

const views = {
  statement: () => `<div class="split"><div class="fields one">
    ${text('name', 'Name')}
    <div class="trio">${text('rating', 'Rating', 'number', 'min="800" max="3500" step="100"')}${text('time', 'Time limit, ms', 'number', 'min="250" max="10000" step="250"')}${text('memory', 'Memory limit, MB', 'number', 'min="16" max="512" step="16"')}</div>
    ${field('legend', 'Statement', 9, 'Math goes in $…$, code in `…`, bold in **…**.')}
    ${field('input', 'Input', 5)}${field('output', 'Output', 3)}${field('hint', 'Hint', 3, 'Hidden until the reader opens it. Leave empty for none.')}${field('editorial', 'Solution', 6, 'Hidden until the reader opens it. Put code between ``` lines.')}
    </div><div class="box preview"><div class="cap"><h2>Preview</h2></div><div class="in" id="preview"></div></div></div>`,

  tests: () => `<div class="box"><div class="cap"><h2>Written tests</h2><button type="button" class="secondary" data-add="tests">Add test</button></div><div class="in">
    ${
      draft.tests
        .map(
          (t, i) => `<details class="test" ${t.input ? '' : 'open'}><summary><b>#${i + 1}</b><span>${t.input.length.toLocaleString()} characters</span>${t.sample ? '<span class="good">Example</span>' : ''}</summary>
      <div class="fields one"><label>Input${code(`tests.${i}.input`, 5)}</label>
      <label class="check"><input type="checkbox" data-path="tests.${i}.sample" data-redraw ${t.sample ? 'checked' : ''}> Show as an example</label>
      ${t.sample ? field(`tests.${i}.explain`, 'Explanation', 3) : ''}${cut(`tests.${i}`)}</div></details>`,
        )
        .join('') || '<p class="hint">Add examples and small edge cases here. Outputs come from your main solution.</p>'
    }</div></div>
    <div class="box"><div class="cap"><h2>Generators</h2><button type="button" class="secondary" data-add="generators">Add generator</button></div><div class="in fields one">
    ${draft.generators.map((g, i) => `<div class="file">${text(`generators.${i}.name`, 'Name')}${code(`generators.${i}.source`)}${cut(`generators.${i}`)}</div>`).join('') || '<p class="hint">A generator is a C++ program that prints one test. It can use testlib.</p>'}
    ${field('script', 'Script', 7, 'One test per line: generator name, then its arguments. Example: gen 100 50')}</div></div>`,

  validator: () => `<div class="box"><div class="cap"><h2>Validator</h2>${draft.validator ? '' : '<button type="button" class="secondary" data-fill="validator">Start from an example</button>'}</div><div class="in">
    <p class="hint">Reads each test and fails if it breaks the limits. Without one, bad tests can slip through.</p>${code('validator', 24)}</div></div>`,

  checker: () => `<div class="box"><div class="cap"><h2>Checker</h2></div><div class="in fields one">
    <label>How to compare answers<select data-path="checker.kind" data-redraw>${options(checks, draft.checker.kind)}</select></label>
    ${draft.checker.kind === 'custom' ? `<p class="hint">Use this when more than one answer is correct.</p>${code('checker.source', 24)}` : ''}</div></div>`,

  solutions: () => `<div class="box"><div class="cap"><h2>Solutions</h2><button type="button" class="secondary" data-add="solutions">Add solution</button></div><div class="in fields one">
    <p class="hint">The main solution makes the answers. Add slow and wrong ones too, and the build checks that they fail.</p>
    ${draft.solutions
      .map(
        (s, i) =>
          `<div class="file"><div class="trio">${text(`solutions.${i}.name`, 'Name')}<label>Expected result<select data-path="solutions.${i}.expect">${options(expects, s.expect)}</select></label></div>${code(`solutions.${i}.source`)}${cut(`solutions.${i}`)}</div>`,
      )
      .join('')}</div></div>`,

  build: () => {
    if (['queued', 'running'].includes(p.build))
      return `<div class="box"><div class="cap"><h2>Build</h2></div><div class="empty">${p.build === 'queued' ? 'Waiting to start…' : 'Building. This takes about a minute…'}</div></div>`
    const r = p.report
    if (!r)
      return '<div class="box"><div class="cap"><h2>Build</h2></div><div class="empty">Not built yet. A build makes the tests, checks them, and runs every solution.</div></div>'
    const old = p.build_rev !== p.rev ? '<p class="hint">You changed the problem after this build.</p>' : ''
    return `<div class="box"><div class="cap"><h2>Build</h2><span class="${r.ok ? 'good' : 'bad'}">${r.ok ? 'Everything passed' : 'Failed'}</span></div><div class="in">${old}
      ${r.errors.map((e) => `<pre class="error">${esc(e)}</pre>`).join('')}${r.warnings.map((w) => `<p class="warn">${esc(w)}</p>`).join('')}
      ${r.solutions.length ? `<h3>Solutions</h3><div class="wide"><table><thead><tr><th>Name</th><th>Expected</th><th>Result</th><th class="num">Slowest test</th></tr></thead><tbody>${r.solutions.map((s) => `<tr><td>${esc(s.name)}</td><td>${expects[s.expect]}</td><td class="${s.ok ? 'good' : 'bad'}">${results[s.got]}${s.first ? ' on test ' + s.first : ''}</td><td class="num">${s.ms} ms</td></tr>`).join('')}</tbody></table></div>` : ''}
      ${r.tests.length ? `<h3>Tests</h3><div class="wide"><table><thead><tr><th>#</th><th>From</th><th class="num">Size</th><th class="num">Main solution</th></tr></thead><tbody>${r.tests.map((t) => `<tr><td>${t.n}</td><td>${t.how === 'manual' ? 'Written' : '<code>' + esc(t.how) + '</code>'}</td><td class="num">${t.bytes.toLocaleString()} B</td><td class="num">${t.ms} ms</td></tr>`).join('')}</tbody></table></div>` : ''}</div></div>`
  },
}
const blanks = {
  tests: () => ({ input: '', sample: !draft.tests.length, explain: '' }),
  generators: () => ({ name: draft.generators.length ? 'gen' + (draft.generators.length + 1) : 'gen', source: samples.generator }),
  solutions: () => ({
    name: draft.solutions.length ? 'solution' + (draft.solutions.length + 1) + '.cpp' : 'main.cpp',
    source: samples.solution,
    expect: draft.solutions.length ? 'WA' : 'main',
  }),
}

function preview() {
  if (!$('preview')) return
  const made = new Map((p.samples || []).map((t) => [t.input.trim(), t.answer]))
  const shown = draft.tests
    .filter((t) => t.sample)
    .map((t) => ({ ...t, answer: made.get(t.input.trim()) ?? 'Build to see the output' }))
  $('preview').innerHTML = statement({ ...draft, code: p.code, samples: shown })
}

function bar() {
  const ready = p.built === p.rev && !dirty
  const live = p.published && p.code ? `<a href="/problem/${p.code}">See problem ${esc(p.code)}</a>` : ''
  const judge = state.me.admin && p.state === 'pending' && !p.mine
  $('bar').innerHTML = `<div><b>${esc(draft.name)}</b> <span class="chip ${p.state}">${states[p.state]}</span> ${live}</div><div class="row">
    <button type="button" class="secondary" id="save" ${dirty ? '' : 'disabled'}>${dirty ? 'Save' : 'Saved'}</button>
    <button type="button" class="secondary" id="build">Build</button>
    ${
      judge
        ? `<button type="button" class="secondary" id="reject">Ask for changes</button><button type="button" class="primary" id="approve">Approve</button>`
        : ['pending', 'published'].includes(p.state)
          ? ''
          : `<button type="button" class="primary" id="review" ${ready ? '' : 'disabled title="Build this version first"'}>${state.me.admin ? 'Publish' : 'Send for review'}</button>`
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
      bar()
    }
  }
  const decide = async (approve, note) => {
    p = await api(`workshop/${p.id}/decide`, 'POST', { approve, note, rev: p.rev })
    await load()
  }
  act('save', save)
  act('build', async () => {
    if (dirty) await save()
    p = await api(`workshop/${p.id}/build`, 'POST')
    show('build')
    watch()
  })
  act('review', async () => {
    p = await api(`workshop/${p.id}/review`, 'POST')
    if (state.me.admin) await decide(true)
  })
  act('approve', () => decide(true))
  act('reject', async () => {
    const note = prompt('What should the author change?')
    if (note) await decide(false, note)
  })
}

async function save() {
  p = await api('workshop/' + p.id, 'PUT', { draft, rev: p.rev })
  dirty = false
}

async function watch() {
  const id = p.id
  while (['queued', 'running'].includes(p.build)) {
    await new Promise((done) => setTimeout(done, 2000))
    if (!$('desk') || p.id !== id) return
    const now = await api('workshop/' + id).catch(() => p)
    if (now.build === p.build) continue
    p = now
    if (tab === 'build') show('build')
    bar()
  }
}

function show(name) {
  tab = name
  for (const el of $('tabs').children) el.classList.toggle('selected', el.dataset.tab === name)
  $('desk').innerHTML = views[name]()
  if (name === 'statement') preview()
}

export async function editor(id) {
  if (!state.user)
    return { title: 'Workshop', html: '<div class="empty"><button class="link" data-login>Sign in</button> to edit problems.</div>' }
  p = await api('workshop/' + id).catch(() => null)
  if (!p) return missing()
  draft = p.draft
  dirty = false
  return {
    title: draft.name,
    html: `<div class="tabs" id="tabs">${Object.entries(tabs)
      .map(([key, name]) => `<button type="button" data-tab="${key}">${name}</button>`)
      .join('')}</div><div class="bar" id="bar"></div><div id="desk"></div>`,
    ready() {
      let later
      const change = (e) => {
        const { path } = e.target.dataset
        if (!path) return
        const keys = path.split('.')
        const key = keys.pop()
        const at = keys.length ? reach(keys.join('.')) : draft
        const { type, checked, value } = e.target
        at[key] = type === 'checkbox' ? checked : type === 'number' ? (value === '' ? null : Number(value)) : value
        if (!dirty) {
          dirty = true
          bar()
        }
        clearTimeout(later)
        if (tab === 'statement') later = setTimeout(preview, 150)
        if ('redraw' in e.target.dataset) {
          if (path === 'checker.kind' && value === 'custom') draft.checker.source ||= samples.checker
          show(tab)
        }
      }
      $('desk').oninput = change
      $('desk').onkeydown = (e) => e.target.classList.contains('code') && typing(e)
      $('desk').onclick = (e) => {
        const { add, cut, fill } = e.target.dataset
        if (add) draft[add].push(blanks[add]())
        else if (cut) {
          const [list, i] = cut.split('.')
          draft[list].splice(i, 1)
        } else if (fill) draft[fill] = samples[fill]
        else return
        dirty = true
        show(tab)
        bar()
      }
      $('tabs').onclick = (e) => e.target.dataset.tab && show(e.target.dataset.tab)
      show('statement')
      bar()
      watch()
    },
  }
}
