import { flightInputs } from './flight.js'
function reveal(cell, id, index, output) {
  const task = problems.find((p) => p.id === id)
  if (!task?.rating || !Number.isInteger(index) || index < 1 || index > 16) return
  const button = document.createElement('button')
  button.className = 'link'
  button.textContent = '#' + index
  button.onclick = () => {
    modal('Test ' + index + ' · ' + task.name, '<pre id="failing"></pre>')
    $('failing').textContent =
      'Input\n' +
      flightInputs(task)[index - 1] +
      '\nExpected\n' +
      task.answers[index - 1] +
      (output == null ? '' : '\nYour result\n' + output)
  }
  cell.replaceChildren(button)
}
import { profile, stats } from './profile.js'
import { problems, companion, sampleSource } from './problems.js'
const $ = (id) => document.getElementById(id)
const route = location.pathname,
  page = route.split('/')[1]
const current =
  page === 'problem' ? problems.find((p) => p.id === route.split('/')[2]) : problems[0]
const name = (id) => problems.find((p) => p.id === id)?.name || 'Archived'
const main = $('main')
let offline = false
const selected =
  new URLSearchParams(location.search).get('problem') || sessionStorage.getItem('lastProblem')
if (page === 'problem' && current) sessionStorage.setItem('lastProblem', current.id)
if (['', 'problem'].includes(page) && current)
  document.querySelector('nav a[href="/submit"]').href = '/submit?problem=' + current.id
let config = {},
  user = null,
  historyRows = [],
  loaded = false,
  timer
const message = (s = '') => {
  $('notice').textContent = s
  $('notice').hidden = !s
}
function modal(title, body) {
  $('modalTitle').textContent = title
  $('modalText').innerHTML = body
  document.querySelector('dialog').showModal()
}
$('close').onclick = () => document.querySelector('dialog').close()
document
  .querySelectorAll('nav a')
  .forEach((a) =>
    a.classList.toggle(
      'active',
      a.pathname === (['', 'problem'].includes(page) ? '/problems' : route),
    ),
  )
$('search').action = '/problems'
function cow(flip) {
  return `<div><svg viewBox="0 0 36 24" aria-hidden="true" shape-rendering="crispEdges">
 <g transform="${flip ? 'translate(36 0) scale(-1 1)' : ''}" fill="#243147">
 <path d="M2 7h3V5h18v2h4v10h-2v5h-3v-4H11v4H8v-5H5V9H3v5H1v-4h1z"/>
 <path fill="#fff" d="M6 7h17v2h2v7H7V9H6z"/>
 <path d="M8 7h6v4h-2v2H8zm8 6h5v4h-5zm-3 4h2v4h-2zm6 0h2v4h-2z"/>
 <path d="M20 5h2V2h2v2h5V2h2v3h4v3h-3v7H22V8h-3V5z"/>
 <path fill="#fff" d="M23 6h7v5h-7z"/>
 <path d="M23 7h2v2h-2zm6 0h2v2h-2z"/>
 <path fill="#edb19e" d="M24 11h8v3h-8z"/><path d="M26 12h1v1h-1zm4 0h1v1h-1z"/>
 </g></svg>${flip ? 'L' : 'R'}</div>`
}
function statement(p) {
  const other = problems[(problems.indexOf(p) + 1) % problems.length]
  document.title = p.id + '. ' + p.name + ' – WNBase Judge'
  return `<div class="layout"><div><div class="tabs"><a class="selected" href="/problem/${p.id}">Statement</a><a href="/submit?problem=${p.id}">Submit code</a><a href="/submissions?problem=${p.id}">My submissions</a></div>
 <div class="heading"><h1>${p.id}. ${p.name}</h1>
 <div class="limits">time limit per test: 2 seconds<br>memory limit per test: 256 megabytes<br>input: standard input<br>output: standard output</div></div>
 <article><p>${p.lines[0]}</p>
 ${p.rating ? '' : `<div class="figure" aria-label="Illustration of cows facing left and right">${[...p.samples[0][0]].map((x) => cow(x === 'L')).join('')}</div>`}
 ${p.lines
   .slice(1)
   .map((t) => '<p>' + t + '</p>')
   .join('')}
 <h2>Input</h2><p>${p.rating ? 'The first line contains ' + (p.k ? 'n and k (1 ≤ k ≤ n ≤ 10,000)' : 'n (1 ≤ n ≤ 10,000)') + '. The second line contains n integers a[1] through a[n], each between 1 and 100 inclusive. There is one test case.' : 'The only line contains a string of <i>n</i> characters (<i>1 ≤ n ≤ 10<sup>6</sup></i>). Each character is either <code>L</code> or <code>R</code>.'}</p>
 <h2>Output</h2><p>${p.output || 'Print one integer, the answer described above.'}</p></article>
 ${p.rating ? `<div class="study"><details><summary>Hint</summary><p>${p.hint}</p></details><details><summary>Solution · GNU C++23</summary><pre id="sol"></pre></details></div>` : ''}
 ${p.id === '000' ? '<p><a id="sampleCpp" download="main.cpp">Download main.cpp</a> · Expected offline verdict <b>AC 16/16</b></p><p>Open <a href="/submit?problem=000">Submit code</a> to test the checker or run the file in VS Code.</p>' : ''}
 <div class="pager"><a href="/problems">All problems</a><a href="/problem/${other.id}">${other.id}. ${other.name} →</a></div></div>
 <aside><section><h2>Submit solution</h2><div class="inner"><div class="row"><span>GNU C++23</span><a class="primary" style="text-decoration:none" href="/submit?problem=${p.id}">Submit code</a></div></div></section>
 <section><h2>Local testing</h2><div class="inner"><p>Run the ${p.samples.length} samples in VS Code with Competitive Programming Helper.</p>
 <div class="row"><button class="secondary" id="send">Send to CPH</button><a href="/vscode?p=${p.id}">Setup</a></div>
 <div id="delivery" role="status"></div></div></section>
 <section><h2>My submissions</h2><div id="recent"></div></section>
 </aside></div>`
}
function list() {
  const query = new URLSearchParams(location.search).get('q')?.trim() || ''
  $('search').elements.q.value = query
  const found = problems.filter((p) =>
    (p.id + ' ' + p.name + ' ' + (p.rating || '')).toLowerCase().includes(query.toLowerCase()),
  )
  return `<h1 class="page">Problemset</h1><div class="tablewrap"><table><thead><tr><th>#</th><th>Problem</th><th>Est. rating</th><th>Memory</th><th>Status</th></tr></thead><tbody>${found.map((p) => `<tr><td>${p.id}</td><td><a href="/problem/${p.id}">${p.name}</a></td><td>${p.rating || '—'}</td><td>256 MB</td><td id="p${p.id}">—</td></tr>`).join('')}</tbody></table></div>${found.length ? '' : '<p>No matching problems. <a href="/problems">Clear search</a></p>'}`
}
function guide() {
  const id = new URLSearchParams(location.search).get('p')
  const p = problems.find((x) => x.id === id) || problems[0]
  return `<div class="guide"><h1 class="page">Local testing with VS Code</h1>
 <h2>1. Open a working folder</h2><p>Install <a href="https://marketplace.visualstudio.com/items?itemName=DivyanshuAgrawal.competitive-programming-helper">Competitive Programming Helper</a> in desktop VS Code. Open a folder, set C++ as the default language and open the CPH view. Keep VS Code running on this computer.</p>
 <h2>2. Send the samples</h2><p>On <a href="/problem/${p.id}">${p.name}</a>, select <b>Send to CPH</b>. Allow local network access if asked. The browser sends the problem and its public tests to <code>127.0.0.1:27121</code>. Check that VS Code opens your source file with ${p.samples.length} tests.</p>
 <h2>3. Run and submit</h2><p>Use CPH’s Run Testcases command. Save your C++ file, then upload it on the problem page. Hidden tests stay on the judge.</p>
 <h2>If your browser blocks the import</h2><p>With VS Code open, run this in a terminal on macOS or Linux. It sends the same public samples to your local CPH listener.</p>
 <pre style="white-space:pre-wrap;overflow-wrap:anywhere;background:#f3f5f8;padding:14px"><code id="curl"></code></pre><button class="secondary" id="copy">Copy command</button></div>`
}
if (page === 'problems') main.innerHTML = list()
else if (page === 'submit') {
  main.innerHTML = `<h1 class="page">Submit solution</h1><div class="upload"><form class="inner" id="submitForm">
 <label for="pick">Problem</label><select id="pick">${problems.map((p) => '<option value="' + p.id + '" ' + (selected === p.id ? 'selected' : '') + '>' + p.id + '. ' + p.name + '</option>').join('')}</select>
 <label for="language">Language</label><select id="language"><option>GNU C++23</option></select>
 <label for="file">Choose file</label><input type="file" id="file" accept=".cpp,.cc,.cxx">
 <button class="primary" id="submit">Submit</button><p class="hint" id="policy">C++ source only · 64 KiB maximum</p></form></div>`
} else if (page === 'profile') {
  main.innerHTML = '<div id="profile"></div>'
} else if (page === 'submissions' || page === 'status') {
  const filter = new URLSearchParams(location.search).get('problem')
  main.innerHTML =
    (page === 'status' ? '<h1 class="page">Status' : '<h1 class="page">My submissions') +
    (problems.some((p) => p.id === filter) ? ' · ' + name(filter) : '') +
    '</h1><div id="recent"></div>'
} else if (page === 'vscode') {
  main.innerHTML = guide()
  const id = new URLSearchParams(location.search).get('p')
  const payload = JSON.stringify(
    companion(problems.find((p) => p.id === id) || problems[0], location.origin),
  )
  $('curl').textContent =
    "curl -fsS --data-binary '" + payload.replaceAll("'", "'\\''") + "' http://127.0.0.1:27121/"
  $('copy').onclick = async () => {
    await navigator.clipboard.writeText($('curl').textContent)
    $('copy').textContent = 'Copied'
  }
} else if (!current)
  main.innerHTML = '<p>Problem not found. <a href="/problems">All problems</a></p>'
else {
  main.innerHTML = statement(current)
  if ($('sol')) $('sol').textContent = current.solution
  if ($('sampleCpp'))
    $('sampleCpp').href = URL.createObjectURL(new Blob([sampleSource], { type: 'text/plain' }))
  $('send').onclick = async () => {
    const el = $('delivery')
    el.className = 'hint'
    $('send').disabled = true
    try {
      await fetch('http://127.0.0.1:27121/', {
        method: 'POST',
        mode: 'no-cors',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        body: JSON.stringify(companion(current, location.origin)),
        signal: AbortSignal.timeout(6000),
      })
      el.textContent = 'Request sent. Check VS Code for ' + current.samples.length + ' samples.'
    } catch {
      el.innerHTML =
        'Could not reach CPH. <a href="/vscode?p=' + current.id + '">Try the terminal command</a>.'
    }
    $('send').disabled = false
  }
}
if (page === 'submit') {
  $('submitForm').onsubmit = async (e) => {
    e.preventDefault()
    if (offline) return saveDraft()
    if (!user) return signIn()
    if (!config.ready)
      return message(
        config.local
          ? 'Install GNU g++ or set CXX and restart offline mode.'
          : 'The judge is not configured yet.',
      )
    const file = $('file').files[0]
    if (!file || !file.size || file.size > 65536 || !/[.](cpp|cxx|cc)$/i.test(file.name))
      return message('Choose a C++ file up to 64 KiB.')
    $('submit').disabled = true
    try {
      if (
        config.local &&
        !confirm('Run ' + file.name + ' on this computer? Only run your own trusted C++ files.')
      )
        return
      const r = await api({ problem: $('pick').value, source: await file.text() })
      location.href = '/submissions?entry=' + r.id
    } catch (err) {
      message(err.message)
    } finally {
      $('submit').disabled = false
    }
  }
}
function renderHistory() {
  if (offline) return
  if (page === 'profile') stats(historyRows)
  for (const p of problems) {
    const cell = $('p' + p.id),
      rs = historyRows.filter((x) => x.problem === p.id)
    if (cell && rs.length)
      cell.innerHTML = rs.some((x) => x.verdict === 'AC')
        ? '<span class="good">Solved</span>'
        : 'Attempted'
  }
  if (!$('recent')) return
  const full = page === 'submissions' || page === 'status',
    pid = full ? new URLSearchParams(location.search).get('problem') : current.id
  const rows = historyRows.filter((r) => !pid || r.problem === pid).slice(0, full ? 100 : 4)
  const box = $('recent')
  if (!user) {
    box.innerHTML =
      '<div class="empty"><button class="link" id="login2">Sign in</button> to see your submissions.</div>'
    $('login2').onclick = signIn
    return
  }
  if (!rows.length) {
    box.innerHTML = '<div class="empty">No submissions yet.</div>'
    return
  }
  const titles = [
    '#',
    ...(full ? ['When', 'Problem', 'Language'] : []),
    'Verdict',
    'Passed',
    'First fail',
  ]
  box.innerHTML = `<div class="${full ? 'tablewrap' : ''}"><table><thead><tr>${titles.map((t) => '<th>' + t + '</th>').join('')}</tr></thead><tbody>${rows
    .map((r) => {
      const pending = ['Running', 'Queued'].includes(r.verdict)
      return `<tr><td>${r.id}</td>${full ? '<td>' + new Date(r.created).toLocaleString() + '</td><td><a href="/problem/' + r.problem + '">' + name(r.problem) + '</a></td><td>GNU C++23</td>' : ''}<td class="${pending ? 'pending' : r.verdict === 'AC' ? 'good' : 'bad'}">${r.verdict}${pending && r.done ? ' ' + r.done + '/' + r.total : ''}</td><td>${r.total && r.verdict !== 'CE' ? r.passed + '/' + r.total : '—'}</td><td>${r.first || '—'}</td></tr>`
    })
    .join('')}</tbody></table></div>`
  box
    .querySelectorAll('tbody tr')
    .forEach((tr, i) => reveal(tr.lastElementChild, rows[i].problem, rows[i].first))
}
async function api(data) {
  const token = config.local ? config.token : await window.Clerk.session.getToken()
  const response = await fetch(page === 'status' ? '/api/status' : '/api/submissions', {
    method: data ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: data ? JSON.stringify(data) : undefined,
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw Error(result.error || 'Unable to load submissions. Check your session.')
  return result
}
async function refresh() {
  clearTimeout(timer)
  if (user) {
    const who = user.id
    try {
      const rows = await api()
      if (who !== user?.id) return
      historyRows = rows
    } catch (e) {
      message(e.message)
      timer = setTimeout(refresh, 8000)
      return
    }
  }
  renderHistory()
  if (
    (page === 'status' && user) ||
    historyRows.some((x) => ['Queued', 'Running'].includes(x.verdict))
  )
    timer = setTimeout(refresh, config.local ? 900 : 3500)
}
function signIn() {
  if (loaded) return window.Clerk.openSignIn()
  modal(
    'Sign in',
    config.key
      ? 'Clerk is still loading. Please try again in a moment.'
      : 'This local preview has no Clerk keys. Sign-in and hidden judging are unavailable. You can still send samples to CPH.',
  )
}
$('login').onclick = signIn
renderHistory()
function script(src, key) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script')
    if (key) s.dataset.clerkPublishableKey = key
    s.crossOrigin = 'anonymous'
    s.src = src
    s.onload = resolve
    s.onerror = () =>
      reject(
        new Error(
          'Cannot load ' +
            (key ? 'Clerk JS' : 'Clerk UI') +
            ' from ' +
            new URL(src).hostname +
            '. Check Clerk Domains, DNS and browser blocking.',
        ),
      )
    document.head.append(s)
  })
}
function practicePanel() {
  const key = 'wnbase.localResults'
  let rows = []
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(saved)) rows = saved.filter((r) => r && problems.some((p) => p.id === r.id))
  } catch {}
  for (const r of rows) {
    const cell = $('p' + r.id)
    if (cell && cell.textContent === '—')
      cell.textContent = rows.some((x) => x.id === r.id && x.verdict === 'AC')
        ? 'Solved offline'
        : 'Attempted'
  }
  function show() {
    if (!['submit', 'submissions', 'status'].includes(page)) return
    let box = $('practiceRows')
    if (!box) {
      box = document.createElement('section')
      box.id = 'practiceRows'
      main.append(box)
    }
    box.replaceChildren()
    if (!rows.length) return
    box.innerHTML =
      '<h2>Offline results · This device</h2><div class="tablewrap"><table><thead><tr><th>When</th><th>Problem</th><th>Verdict</th><th>Passed</th><th>First fail</th></tr></thead><tbody></tbody></table></div>'
    for (const r of rows) {
      const line = box.querySelector('tbody').insertRow()
      for (const field of [
        new Date(r.at).toLocaleString(),
        name(r.id),
        r.verdict,
        r.passed + '/16',
        r.first || '—',
      ])
        line.insertCell().textContent = field
      reveal(line.cells[4], r.id, r.first, r.output)
      line.cells[2].className = r.verdict === 'AC' ? 'good' : 'bad'
    }
  }
  show()
  if (page !== 'submit') return
  const el = document.createElement('section')
  el.id = 'practice'
  el.innerHTML = `<h2>Offline judge · 16 tests</h2><div class="inner">
    <p><a href="/problem/000">000. Count Right</a> · <button class="link" type="button" id="smoke" disabled>Test checker offline</button></p>
    <p><a id="runner" download="wnjudge.py">Download wnjudge.py</a> once into your VS Code folder. Requires Python 3 and GNU g++ with C++23. Only run your own trusted code. This runs on your computer without a sandbox.</p>
    <p>Download the updated runner for problems 003–032. Replace main.cpp with your filename and keep the problem number.</p>
    <pre id="command"></pre>
    <p>Choose the problem above, then open the <code>.wnresult</code> file created beside your source. The browser checks it locally. Practice verdicts stay on this device.</p>
    <label for="checkResult">Check offline result</label><input id="checkResult" type="file" accept=".wnresult">
    <p role="status" id="checked"></p></div>`
  document.querySelector('.upload').after(el)
  const checked = $('checked')
  const updateCommand = () => {
    $('command').textContent = 'python3 wnjudge.py main.cpp ' + $('pick').value
  }
  $('pick').addEventListener('change', updateCommand)
  updateCommand()
  fetch('/practice.json')
    .then((r) => r.json())
    .then((pack) => {
      const url = URL.createObjectURL(new Blob([pack.runner], { type: 'application/octet-stream' }))
      $('runner').href = url
      $('smoke').disabled = false
      $('smoke').onclick = async () => {
        $('pick').value = '000'
        updateCommand()
        await check(
          new Blob([JSON.stringify({ version: pack.version, results: pack.sample })]),
          true,
        )
      }
      $('checkResult').onchange = (e) => {
        const file = e.target.files[0]
        if (!file) return
        e.target.value = ''
        check(file, false)
      }
      async function check(file, demo) {
        const id = $('pick').value
        try {
          if (file.size > 4096) throw Error()
          const data = JSON.parse(await file.text())
          if (data.version !== pack.version) {
            checked.textContent = 'Download the current runner and rerun your file.'
            return
          }
          if ((data.problem && data.problem !== id) || (!data.problem && pack.types[id])) {
            checked.textContent = 'Problem mismatch. Run the command shown above for ' + id + '.'
            return
          }
          const actual = data.results,
            expected = pack.answers[id]
          if (!Array.isArray(actual)) throw Error()
          const ce = actual.length === 1 && actual[0] === 'CE'
          if (
            !ce &&
            (actual.length !== expected.length ||
              actual.some((x) => !Number.isInteger(x) && !['RTE', 'TLE', 'WA'].includes(x)))
          )
            throw Error()
          let passed = 0,
            first = null,
            verdict = ce ? 'CE' : 'AC'
          if (!ce)
            actual.forEach((x, i) => {
              if (x === expected[i]) passed++
              else if (!first) {
                first = i + 1
                verdict = typeof x === 'string' ? x : 'WA'
              }
            })
          checked.className = verdict === 'AC' ? 'good' : 'bad'
          checked.textContent =
            name(id) +
            ' · ' +
            verdict +
            ' · ' +
            passed +
            '/' +
            expected.length +
            (first ? ' · First fail #' + first : '')
          if (demo) {
            checked.append(' · Checker test only. Use main.cpp to verify your compiler.')
            return
          }
          if (first && pack.types[id]) {
            const d = document.createElement('details'),
              summary = document.createElement('summary'),
              pre = document.createElement('pre')
            summary.textContent = 'Reveal first failing test'
            pre.textContent =
              'Input\n' +
              pack.groups[pack.types[id]][first - 1] +
              '\nExpected\n' +
              expected[first - 1] +
              '\nYour result\n' +
              actual[first - 1]
            d.append(summary, pre)
            checked.append(d)
          }
          rows.unshift({
            id,
            at: Date.now(),
            verdict,
            passed,
            first,
            output: first ? actual[first - 1] : null,
          })
          rows = rows.slice(0, 100)
          show()
          try {
            localStorage.setItem(key, JSON.stringify(rows))
          } catch {
            checked.append(' · Could not save history')
          }
        } catch {
          checked.textContent = 'Choose a valid .wnresult from wnjudge.py.'
        }
      }
    })
    .catch(() => {
      checked.textContent = 'Test pack unavailable. Reload once online.'
    })
}

const network = document.createElement('div')
network.id = 'network'
network.setAttribute('role', 'status')
main.before(network)
let ready = false
function connection() {
  if (config.local) return
  offline = !navigator.onLine || !!config.disconnected
  network.replaceChildren()
  if (offline) {
    network.append('Offline practice · Use Submit code for local judging. ')
    const retry = document.createElement('a')
    retry.href = location.href
    retry.textContent = 'Reconnect'
    network.append(retry)
  } else if (ready) {
    network.textContent = '✓ Ready offline · 33 problems saved · Hints, solutions and tests ready'
  }
  if ($('submit')) {
    $('submit').textContent = offline ? 'Save draft on device' : 'Submit'
    $('policy').textContent = offline
      ? 'Anyone using this browser profile can open saved drafts. Submit manually after reconnecting.'
      : 'C++ source only · 64 KiB maximum'
  }
  if (offline && $('recent')) $('recent').textContent = 'Reconnect for live results.'
  if (offline && $('login')) $('login').hidden = true
}
async function cachePractice() {
  if (!('serviceWorker' in navigator)) throw Error()
  const reg = await navigator.serviceWorker.register('/sw.js')
  const worker = reg.installing
  if (worker)
    await new Promise((resolve, reject) => {
      function check() {
        if (worker.state === 'activated') resolve()
        if (worker.state === 'redundant') reject(Error())
      }
      worker.addEventListener('statechange', check)
      check()
    })
  await navigator.serviceWorker.ready
  ready = true
  connection()
}
const draftKey = 'wnbase.draft.'
function drafts() {
  if (!['submit', 'submissions'].includes(page)) return
  let box = $('drafts')
  if (!box) {
    box = document.createElement('section')
    box.id = 'drafts'
    main.append(box)
  }
  box.replaceChildren()
  for (const p of problems) {
    const key = draftKey + p.id
    let draft
    try {
      draft = JSON.parse(localStorage.getItem(key))
    } catch {
      continue
    }
    if (!draft) continue
    if (!box.childNodes.length) box.innerHTML = '<h2>Drafts on this device</h2>'
    const row = document.createElement('p')
    row.append(p.name + ' · ' + draft.name + ' · ' + new Date(draft.time).toLocaleString() + ' ')
    const load = document.createElement('button')
    load.className = 'link'
    load.textContent = 'Open'
    load.onclick = () => {
      if (page !== 'submit') {
        location.href = '/submit?problem=' + p.id + '&draft=1'
        return
      }
      $('pick').value = p.id
      $('pick').dispatchEvent(new Event('change'))
      const files = new DataTransfer()
      files.items.add(new File([draft.source], draft.name, { type: 'text/plain' }))
      $('file').files = files.files
      message(
        'Draft loaded for ' +
          p.name +
          '. ' +
          (offline ? 'Reconnect to submit.' : 'Review the problem and click Submit.'),
      )
    }
    const remove = document.createElement('button')
    remove.className = 'link'
    remove.textContent = 'Delete'
    remove.onclick = () => {
      if (confirm('Delete this local draft?')) {
        localStorage.removeItem(key)
        drafts()
      }
    }
    row.append(load, ' · ', remove)
    box.append(row)
    if (
      page === 'submit' &&
      selected === p.id &&
      new URLSearchParams(location.search).has('draft')
    ) {
      history.replaceState(null, '', '/submit?problem=' + p.id)
      load.click()
    }
  }
}
async function saveDraft() {
  const file = $('file').files[0],
    id = $('pick').value
  if (!file?.size || file.size > 65536 || !/[.](cpp|cxx|cc)$/i.test(file.name))
    return message('Choose a C++ file up to 64 KiB.')
  try {
    const key = draftKey + id
    if (localStorage.getItem(key) && !confirm('Replace the saved draft for ' + name(id) + '?'))
      return
    localStorage.setItem(
      key,
      JSON.stringify({ source: await file.text(), name: file.name, time: Date.now() }),
    )
    drafts()
    message('Saved on this device. Reconnect and submit manually.')
  } catch {
    message('Could not save. Keep the original file in VS Code.')
  }
}

async function init() {
  try {
    config = await (
      await fetch('/api/config', { cache: 'no-store', signal: AbortSignal.timeout(6500) })
    ).json()
  } catch {
    config = { disconnected: true }
  }
  if (!config.local) {
    practicePanel()
    drafts()
    connection()
    addEventListener('offline', () => {
      config.disconnected = true
      connection()
    })
    addEventListener('online', () => {
      if (offline) connection()
    })
    if (!offline)
      cachePractice().catch(() => {
        if (!offline)
          network.textContent = 'Offline copy unavailable. Allow site storage and reload.'
      })
    if (offline) {
      if (page === 'profile') await profile(true)
      return
    }
  }
  if (page === 'profile') profile(config.local)
  if (config.local) {
    user = { id: 'local' }
    $('account').innerHTML = '<small>Offline &nbsp; | &nbsp; <a href="/profile">rakazen</a></small>'
    if ($('policy'))
      $('policy').textContent =
        'Runs on your computer with ' +
        (config.compiler || 'no compiler detected') +
        '. Only submit your own trusted code.'
    if ($('language')) $('language').options[0].textContent = config.compiler || 'No compiler found'
    refresh()
    return
  }
  if (!config.key) return
  const domain = atob(config.key.split('_')[2].replaceAll('-', '+').replaceAll('_', '/')).replace(
    /\$$/,
    '',
  )
  if (!/^[a-z0-9.-]+$/i.test(domain)) throw Error('Invalid Clerk domain')
  if (config.key.startsWith('pk_live_') && config.origin && config.origin !== location.origin) {
    message(
      'Production sign-in expects ' +
        config.origin +
        '. Open that site or check PUBLIC_ORIGIN in Render.',
    )
    return
  }
  const base = 'https://' + domain + '/npm/@clerk/'
  await script(base + 'ui@1/dist/ui.browser.js')
  await script(base + 'clerk-js@6/dist/clerk.browser.js', config.key)
  const c = window.Clerk
  try {
    await c.load({ ui: { ClerkUI: window.__internal_ClerkUICtor } })
  } catch {
    throw Error(
      'Clerk could not start on ' +
        location.hostname +
        '. Check the production domain and DNS for ' +
        domain +
        '.',
    )
  }
  loaded = true
  let last
  function change({ user: next }) {
    if (last === (next?.id || '')) return
    last = next?.id || ''
    user = next
    historyRows = []
    $('login').hidden = !!user
    if (user) c.mountUserButton($('user'))
    else if ($('user').childNodes.length) c.unmountUserButton($('user'))
    renderHistory()
    refresh()
  }
  change(c)
  c.addListener(change)
}
init().catch((err) =>
  message(
    /^(Cannot load Clerk|Clerk could not start)/.test(err?.message)
      ? err.message
      : 'Sign-in unavailable. Check the Clerk publishable key and domain. Offline practice still works.',
  ),
)
