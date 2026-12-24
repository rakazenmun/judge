import { $, say } from './ui.js'
import { esc, render } from './text.js'
import { desk, field, code, text, options, cut, limits, extras, preview, scoring, points, sum } from './form.js'
import { check, describe, example, make, plan } from './blocks.js'

export const tabs = {
  question: 'Question',
  input: 'Input',
  solution: 'Solution',
  cases: 'Tests',
  check: 'Check',
}
const compares = {
  tokens: 'One exact answer',
  nocase: 'Ignore upper and lower case, like Yes and YES',
  float: 'Decimals, with a small error allowed',
}
const orders = {
  any: 'in any order',
  sorted: 'sorted',
  different: 'all different',
  shuffle: 'as a shuffle of 1 to the size',
}
const kinds = {
  small: ['Tiny', 'Every number is close to its smallest value. Good for finding bugs.'],
  random: ['Random', 'Anything your blocks allow.'],
  big: ['Big', 'Sizes are as large as allowed. Good for catching slow code.'],
  max: ['All at maximum', 'Every number is its largest value. Good for catching overflow.'],
  min: ['All at minimum', 'Every number is its smallest value.'],
  own: ['Your ranges', ''],
}
const lines = () => desk.draft.blocks.lines
const groups = () => desk.draft.blocks.groups
let active = 0,
  drag = null

// Blocks
const slot = (path, label, value) =>
  `<input data-path="${path}" value="${esc(value)}" aria-label="${label}" spellcheck="false" autocapitalize="off" size="${Math.max(2, String(value).length)}">`
function block(b, l, i) {
  const at = `blocks.lines.${l}.items.${i}.`
  const s = (key, label) => slot(at + key, label, b[key])
  const name = s('name', 'Name')
  const range = `from ${s('from', 'From')} to ${s('to', 'To')}`
  const words = {
    number: () => `${name} = random number ${range}`,
    list: () =>
      `${name} = ${s('size', 'How many')} random numbers ${b.order === 'shuffle' ? '' : range} <select data-path="${at}order" data-redraw aria-label="Order">${options(orders, b.order)}</select>`,
    text: () => `${name} = ${s('size', 'How many')} random letters from ${s('letters', 'Letters')}`,
    grid: () => `${name} = grid of ${s('rows', 'Rows')} rows and ${s('columns', 'Columns')} columns, letters from ${s('letters', 'Letters')}`,
  }
  return `<div class="block ${b.kind}" data-block="${l}.${i}"><b draggable="true" title="Drag to move">${b.kind}</b><span>${words[b.kind]()}</span>
    <button type="button" data-drop="${l}.${i}" aria-label="Remove ${esc(b.name)}">✕</button><p class="oops" data-oops="${l}.${i}"></p></div>`
}
const row = (line, l) => `<div class="line ${l === active ? 'active' : ''}" data-line="${l}">
  <div class="row"><b>${l ? 'Next line' : 'First line'}</b><span class="row"><label>repeat ${slot(`blocks.lines.${l}.times`, 'Repeat', line.times)} times</label>${l ? `<button type="button" class="link" data-up="${l}">Move up</button>` : ''}<button type="button" class="link" data-line-cut="${l}">Remove line</button></span></div>
  <div class="slots">${line.items.map((b, i) => block(b, l, i)).join('')}</div><p class="oops" data-oops="${l}."></p></div>`

function side() {
  if (!$('lines')) return
  const bad = check(lines())
  for (const el of document.querySelectorAll('[data-oops]')) el.textContent = ''
  for (const { line, item, text } of bad) {
    const el = document.querySelector(`[data-oops="${line === null ? 'all' : `${line}.${item ?? ''}`}"]`)
    if (el && !el.textContent) el.textContent = text
  }
  const own = desk.draft.blocks.text !== null
  if (bad.length) $('rand').textContent = 'Fix the red notes to see an example.'
  else again()
  if (!own) $('reads').innerHTML = bad.length ? '<p class="hint">The text appears when the blocks are right.</p>' : render(describe(lines()))
}
const again = () => ($('rand').textContent = example(lines()))

function add(kind, l = active, i = null) {
  const list = lines()
  const alone = kind === 'grid' || (i === null && kind !== 'number')
  if (!list.length) list.push({ times: '1', items: [] })
  l = Math.min(l, list.length - 1)
  if ((alone && list[l].items.length) || list[l].items[0]?.kind === 'grid') {
    list.splice(++l, 0, { times: '1', items: [] })
    i = null
  }
  list[l].items.splice(i ?? list[l].items.length, 0, make(kind, list, l))
  active = l
}
function move([fromLine, from], l, i) {
  const list = lines()
  const [b] = list[fromLine].items.splice(from, 1)
  if (b.kind === 'grid' || list[l].items[0]?.kind === 'grid') list.splice(l + 1, 0, { times: '1', items: [b] })
  else {
    if (fromLine === l && i !== null && i > from) i--
    list[l].items.splice(i ?? list[l].items.length, 0, b)
  }
  if (!list[fromLine].items.length) list.splice(fromLine, 1)
}

// Views
const next = (name) =>
  `<div class="pager"><span></span><button type="button" class="primary" data-go="${name}">Next: ${tabs[name]}</button></div>`
const ranged = () =>
  lines()
    .flatMap((line) => line.items)
    .filter((b) => b.kind === 'number' || (b.kind === 'list' && b.order !== 'shuffle'))
const ranges = (own, at) =>
  ranged()
    .map((b) => {
      const end = (i) =>
        `<input data-own="${at}.${esc(b.name)}.${i}" value="${esc(own[b.name]?.[i])}" placeholder="${esc(i ? b.to : b.from)}" size="8" aria-label="${esc(b.name)} ${i ? 'to' : 'from'}">`
      return `<span class="row"><b>${esc(b.name)}</b> from ${end(0)} to ${end(1)}</span>`
    })
    .join('')
const split = () => (desk.draft.scoring === 'parts' ? desk.draft.parts.length : 1)
const total = () => groups().reduce((n, g) => n + (g.count || 0) * (g.kind === 'own' ? 1 : split()), 0)
const home = (path, now) =>
  desk.draft.scoring === 'parts'
    ? `<label>Subtask <select data-path="${path}" data-number>${options(Object.fromEntries(desk.draft.parts.map((part, k) => [k + 1, k + 1])), String(now || split()))}</select></label>`
    : ''
const origin = (how) => {
  const [, kind, seed, ...own] = how.split(' ')
  return how === 'manual' ? 'Written by you' : `${kinds[own.length ? 'own' : kind][0]} (${seed})`
}
const verbs = { TLE: 'was too slow', MLE: 'used too much memory', RTE: 'crashed', WA: 'gave a wrong answer', OLE: 'printed too much' }
function plain(error) {
  const spot = (n) => {
    const written = desk.p.draft.tests.length
    const how = n > written ? desk.p.draft.script.split('\n')[n - written - 1] : 'manual'
    return `test ${n}, ${origin(how || 'manual').toLowerCase()}`
  }
  return error
    .replace(/^Solution main\.cpp does not compile\./, 'Your solution does not compile.')
    .replace(/^Main solution got (\w+) on test (\d+)\./, (all, v, n) => `Your solution ${verbs[v]} on ${spot(n)}.`)
    .replace(/^Solution (\S+) got AC, expected fail\./, '$1 passed every test. Add a test that breaks it.')
    .replace(/^Test (\d+) is not valid\. (FAIL )?/, (all, n) => `Does not match your blocks: ${spot(n)}.\n`)
}

export const views = {
  question: () => `<div class="split"><div class="fields one">${text('name', 'Name')}
    ${field('legend', 'Question', 9, 'Tell the story and ask the question. Math goes in $…$, code in `…`.')}
    ${field('output', 'What to print', 3)}
    <label>How to compare answers<select data-path="checker.kind">${options(compares, desk.draft.checker.kind)}</select></label>
    <details><summary>Rating, limits, hint and solution</summary><div class="fields one">${limits()}${extras()}</div></details>
    </div>${preview}</div>${next('input')}`,

  input: () => `<div class="split wider"><div>
    <p class="hint">Build the input line by line. The blocks make your tests, check them, and write the input text for readers.</p>
    <div class="palette">${['number', 'list', 'text', 'grid']
      .map((kind) => `<button type="button" class="block ${kind}" data-new="${kind}" draggable="true">+ ${kind}</button>`)
      .join('')}<button type="button" class="secondary" data-new-line>New line</button></div>
    <div id="lines">${lines().map(row).join('')}</div><p class="oops" data-oops="all"></p></div>
    <div><div class="box"><div class="cap"><h2>Random example</h2><button type="button" class="secondary" data-again>Another one</button></div><pre class="code" id="rand"></pre></div>
    <div class="box"><div class="cap"><h2>What readers see</h2><button type="button" class="link" data-text>${desk.draft.blocks.text === null ? 'Write it myself' : 'Use the automatic text'}</button></div>
    <div class="in">${desk.draft.blocks.text === null ? '<div class="statement" id="reads"></div>' : `<div class="fields one">${field('blocks.text', 'Input', 7)}</div>`}</div></div>
    <p class="hint">Sizes and limits can use names from above: <code>n</code>, <code>n-1</code>, <code>2n</code>. Write big numbers as <code>10^9</code>.</p></div></div>${next('solution')}`,

  solution: () => `<div class="box"><div class="cap"><h2>Your solution</h2></div><div class="in">
    <p class="hint">Paste C++ code that solves the problem. It makes the answer for every test.</p>${code('solutions.0.source', 20)}</div></div>
    <div class="box"><div class="cap"><h2>Code that should fail</h2><button type="button" class="secondary" data-wrong>Add code</button></div><div class="in fields one">
    <p class="hint">Optional. Paste a wrong or slow solution. The check tells you if your tests miss it.</p>
    ${desk.draft.solutions
      .slice(1)
      .map((s, i) => `<div class="file"><b>${esc(s.name)}</b>${code(`solutions.${i + 1}.source`, 10)}${cut(`solutions.${i + 1}`)}</div>`)
      .join('')}</div></div>${next('cases')}`,

  cases: () => `<div class="box"><div class="cap"><h2>Examples and special cases</h2><span class="row"><button type="button" class="secondary" data-random>Add a random one</button><button type="button" class="secondary" data-add="tests">Write one</button></span></div><div class="in fields one">
    <p class="hint">Readers see the examples. Your solution fills in the output.</p>
    ${desk.draft.tests
      .map(
        (t, i) => `<div class="file"><div class="pair"><label>Input ${i + 1}${code(`tests.${i}.input`, Math.min(8, t.input.split('\n').length + 1))}</label>
      ${t.sample ? field(`tests.${i}.explain`, 'Explanation', 3) : '<p class="hint">Hidden. Readers do not see this one.</p>'}</div>
      <div class="row"><label class="check"><input type="checkbox" data-path="tests.${i}.sample" data-redraw ${t.sample ? 'checked' : ''}> Show as an example</label>${t.sample ? '' : home(`tests.${i}.part`, t.part)}${cut(`tests.${i}`)}</div></div>`,
      )
      .join('')}</div></div>
    ${scoring(
      `<div class="wide"><table class="groups"><tbody>${desk.draft.parts
        .map(
          (part, k) =>
            `<tr><td><b>Subtask ${k + 1}</b></td><td>${ranges(part.own, `parts.${k}`)}${desk.draft.parts.length > 1 ? cut(`parts.${k}`) : ''}</td>${points(k)}</tr>`,
        )
        .join('')}</tbody></table></div><div class="in row"><button type="button" class="secondary" data-part>Add a subtask</button><span id="sum">${sum()} points in total</span></div>`,
      ' Give a subtask smaller limits to make it easier. Each one gets its own set of the tests below.',
    )}
    <div class="box"><div class="cap"><h2>Hidden tests from your blocks</h2><span id="total">${total()} tests</span></div><div class="wide"><table class="groups"><tbody>${groups()
      .map(
        (g, i) => `<tr><td><b>${kinds[g.kind][0]}</b></td><td>${
          g.kind === 'own'
            ? `${ranges(g.own, `groups.${i}`)}<span class="row">${home(`blocks.groups.${i}.part`, g.part)}<button type="button" class="link" data-cut-group="${i}">Remove</button></span>`
            : kinds[g.kind][1]
        }</td><td class="num"><input type="number" min="0" max="50" data-path="blocks.groups.${i}.count" value="${g.count}" aria-label="How many ${kinds[g.kind][0]} tests"></td></tr>`,
      )
      .join('')}</tbody></table></div><div class="in"><button type="button" class="secondary" data-ranges>Add your own ranges</button></div></div>${next('check')}`,

  check: () => {
    const { p, draft } = desk
    const box = (inside) => `<div class="box"><div class="cap"><h2>Check</h2></div>${inside}</div>`
    if (['queued', 'running'].includes(p.build))
      return box(`<div class="empty">${p.build === 'queued' ? 'Waiting to start…' : 'Making the tests and running your code. This takes about a minute…'}</div>`)
    const r = p.report
    if (!r) return box('<div class="empty">Press Check. It makes every test, checks the input, and runs your code.</div>')
    const old = p.build_rev !== p.rev || desk.dirty ? '<p class="warn">You changed the problem after this check. Press Check again.</p>' : ''
    const slow = Math.max(...r.tests.map((t) => t.ms))
    return `<div class="box"><div class="cap"><h2>Check</h2><span class="${r.ok ? 'good' : 'bad'}">${r.ok ? 'Everything works' : 'Something needs fixing'}</span></div><div class="in">${old}
      ${r.errors.map((e) => `<pre class="error">${esc(plain(e))}</pre>`).join('')}
      ${r.ok ? `<p>Your solution ran on ${r.tests.length} tests. The slowest took ${slow} ms of ${draft.time} ms.</p>` : ''}
      ${r.solutions
        .slice(1)
        .filter((s) => s.ok)
        .map((s) => `<p>${esc(s.name)} fails on test ${s.first}, as it should.${s.score == null ? '' : ` It gets ${s.score} points${s.parts?.some((x) => x.got) ? ' from subtask ' + s.parts.flatMap((x, k) => (x.got ? [k + 1] : [])).join(', ') : ''}.`}</p>`)
        .join('')}
      ${r.ok ? `<details><summary>All tests</summary><div class="wide"><table><thead><tr><th>#</th><th>From</th><th class="num">Size</th><th class="num">Your solution</th></tr></thead><tbody>${r.tests.map((t) => `<tr><td>${t.n}</td><td>${origin(t.how)}</td><td class="num">${t.bytes.toLocaleString()} B</td><td class="num">${t.ms} ms</td></tr>`).join('')}</tbody></table></div></details>` : ''}</div></div>`
  },
}

// Actions
export const after = (name) => name === 'input' && side()
export function change(el) {
  if (el.dataset.own) {
    const [kind, i, name, end] = el.dataset.own.split('.')
    const { own } = kind === 'parts' ? desk.draft.parts[i] : groups()[i]
    const b = ranged().find((x) => x.name === name)
    const now = own[name] || [b.from, b.to]
    now[end] = el.value.trim() || (end === '0' ? b.from : b.to)
    own[name] = now
    if (now[0] === b.from && now[1] === b.to) delete own[name]
    return
  }
  if (el.closest('.line') || el.dataset.path === 'blocks.text') {
    el.size = Math.max(2, el.value.length)
    side()
  }
  if ($('total')) $('total').textContent = total() + ' tests'
  if ($('sum')) $('sum').textContent = sum() + ' points in total'
}
export function divide() {
  const { draft } = desk
  if (draft.scoring !== 'parts' || draft.parts.length) return
  const big = ranged().find((b) => b.kind === 'number')
  const own = big ? { [big.name]: [big.from, big.to.length > 4 || big.to.includes('^') ? '1000' : '10'] } : {}
  draft.parts = [
    { points: 30, own },
    { points: 70, own: {} },
  ]
}
export function click(data) {
  const { draft } = desk
  if ('again' in data) return void (check(lines()).length || again())
  if (data.new) add(data.new)
  else if ('newLine' in data) active = lines().push({ times: '1', items: [] }) - 1
  else if (data.lineCut) lines().splice(data.lineCut, 1), (active = Math.max(0, data.lineCut - 1))
  else if (data.up) lines().splice(data.up - 1, 0, ...lines().splice(data.up, 1))
  else if (data.drop) {
    const [l, i] = data.drop.split('.')
    lines()[l].items.splice(i, 1)
  } else if ('text' in data) draft.blocks.text = draft.blocks.text === null ? (check(lines()).length ? '' : describe(lines())) : null
  else if ('wrong' in data) draft.solutions.push({ name: `wrong${draft.solutions.length}.cpp`, source: '', expect: 'fail' })
  else if ('part' in data) draft.parts.push({ points: 10, own: {} })
  else if ('ranges' in data) groups().push({ kind: 'own', count: 3, own: {} })
  else if (data.cutGroup) groups().splice(data.cutGroup, 1)
  else if ('random' in data) {
    if (check(lines()).length) return void say('Fix the blocks on the Input tab first.')
    draft.tests.push({ input: example(lines()), sample: true, explain: '' })
  } else return
  return true
}
export function stop() {
  const { draft } = desk
  const [bad] = check(lines())
  if (bad) return ['input', bad.text]
  if (!draft.solutions[0].source.trim()) return ['solution', 'Paste your solution first.']
  if (draft.scoring === 'parts' && draft.parts.some((part) => !(part.points >= 1))) return ['cases', 'Give every subtask at least 1 point.']
  try {
    plan(draft)
  } catch (e) {
    return ['cases', 'Ranges: use plain numbers, like 1000 or 10^5. ' + e.message]
  }
  if (total() + draft.tests.length === 0) return ['cases', 'Add at least one test.']
  if (total() + draft.tests.length > 100) return ['cases', 'Use at most 100 tests.']
}

// Dragging
export function dragging(root, done) {
  root.ondragstart = (e) => {
    const { dataset } = e.target
    const box = e.target.closest('.block')
    if (dataset.new) drag = { kind: dataset.new }
    else if (box) drag = { from: box.dataset.block.split('.').map(Number) }
    else return
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', '')
    e.dataTransfer.setDragImage(box, 12, 12)
  }
  root.ondragover = (e) => {
    if (!drag) return
    e.preventDefault()
    const over = e.target.closest?.('.line')
    for (const el of root.querySelectorAll('.line')) el.classList.toggle('over', el === over)
  }
  root.ondrop = (e) => {
    if (!drag) return
    e.preventDefault()
    const line = e.target.closest('.line'),
      box = e.target.closest('.line .block')
    const l = line ? Number(line.dataset.line) : lines().push({ times: '1', items: [] }) - 1
    let i = null
    if (box) {
      const { left, width } = box.getBoundingClientRect()
      i = Number(box.dataset.block.split('.')[1]) + (e.clientX > left + width / 2 ? 1 : 0)
    }
    drag.kind ? add(drag.kind, l, i ?? lines()[l].items.length) : move(drag.from, l, i)
    drag = null
    done()
  }
  root.ondragend = () => {
    drag = null
    for (const el of root.querySelectorAll('.over')) el.classList.remove('over')
  }
  root.addEventListener('focusin', (e) => {
    const line = e.target.closest('.line')
    if (!line) return
    active = Number(line.dataset.line)
    for (const el of root.querySelectorAll('.line')) el.classList.toggle('active', el === line)
  })
}
