const $ = (id) => document.getElementById(id)
const fmt = (t) =>
  new Date(1000 * t).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
const ranks = [
  'Newbie',
  'Pupil',
  'Specialist',
  'Expert',
  'Candidate Master',
  'Master',
  'International Master',
  'Grandmaster',
]
const colors = ['#747474', '#008000', '#038b91', '#0000f5', '#aa00aa', '#e38d00', '#d88700', '#c00']
const rank = (r) => [1200, 1400, 1600, 1900, 2100, 2300, 2400].filter((x) => r >= x).length
let records = []
export function stats(rows) {
  records = rows
  if ($('solved'))
    $('solved').textContent =
      new Set(rows.filter((x) => x.verdict === 'AC').map((x) => x.problem)).size +
      ' solved · ' +
      rows.length +
      ' submissions'
}
export async function profile(local) {
  let data = (await (await fetch('/rating.json')).json()).result
  const handle = local ? 'rakazen' : localStorage.getItem('wncf') || 'rakazen'
  const root = $('profile')
  root.innerHTML = `<div class="tabs"><a class="selected" href="/profile">Profile</a><a href="/submissions">My submissions</a></div>
 <div class="bio"><div><strong id="rank"></strong><h1 id="handle"></h1><div id="score"></div><div id="solved"></div></div>
 <div><b>Codeforces</b><div id="note"></div>${local ? '' : '<form id="lookup"><input aria-label="Codeforces handle" required pattern="[A-Za-z0-9_.\\-]{3,24}" placeholder="Codeforces handle"><button class="secondary">View</button></form>'}</div></div>
 <h2 class="panelhead">Rating changes</h2><div class="chart"></div><p id="hover" class="hint"></p><h2 class="page">Rated contests</h2>
 <div class="tablewrap"><table><thead><tr><th>Contest</th><th>Date</th><th>Rank</th><th>Change</th><th>Rating</th></tr></thead><tbody id="rounds"></tbody></table></div>`
  stats(records)
  function display(rows, who, saved) {
    const end = rows.at(-1),
      r = end.newRating,
      peak = Math.max(...rows.map((x) => x.newRating))
    $('handle').textContent = who
    $('rank').textContent = ranks[rank(r)]
    $('handle').style.color = $('rank').style.color = colors[rank(r)]
    $('score').textContent = 'Contest rating: ' + r + ' (max. ' + peak + ')'
    $('note').textContent =
      (saved ? 'Saved' : 'Latest') + ' results through ' + fmt(end.ratingUpdateTimeSeconds)
    const svg = document.querySelector('.chart')
    function draw() {
      const w = Math.max(300, svg.clientWidth),
        h = 282,
        l = 43,
        b = 248,
        right = w - 16
      const lo = Math.max(
          0,
          Math.floor((Math.min(...rows.map((x) => x.newRating)) - 90) / 200) * 200,
        ),
        hi = Math.max(1400, Math.ceil((peak + 100) / 200) * 200)
      const y = (v) => b - ((v - lo) / (hi - lo)) * (b - 14),
        time = (x) => x.ratingUpdateTimeSeconds
      const x = (p) =>
        l + ((time(p) - time(rows[0])) / (time(end) - time(rows[0]) || 1)) * (right - l)
      let html = ''
      const steps = [0, 1200, 1400, 1600, 1900, 2100, 2300, 2400, 5000]
      for (let i = 1; i < steps.length; i++) {
        const a = Math.max(steps[i - 1], lo),
          z = Math.min(steps[i], hi)
        if (z > a)
          html +=
            '<rect x="' +
            l +
            '" y="' +
            y(z) +
            '" width="' +
            (right - l) +
            '" height="' +
            (y(a) - y(z)) +
            '" fill="' +
            ['#ddd', '#b3efa7', '#9df1ed', '#b6b9ff', '#f7b2fa', '#fed889', '#ffc467', '#ff9c9c'][
              i - 1
            ] +
            '"/>'
      }
      for (let v = lo; v <= hi; v += hi - lo > 1800 ? 400 : 200)
        html += `<path d="M${l} ${y(v)}H${right}" stroke="#fff"/><text x="36" y="${y(v) + 4}" text-anchor="end">${v}</text>`
      const gap = w > 640 ? 89 : 68
      let prev = -100
      for (const p of rows) {
        if (p !== end && (x(p) < prev + gap || x(p) > right - gap)) continue
        prev = x(p)
        html += `<text x="${x(p)}" y="269" text-anchor="${p === end ? 'end' : p === rows[0] ? 'start' : 'middle'}">${fmt(time(p)).split(',')[0]}</text>`
      }
      html +=
        '<polyline fill="none" stroke="#9b641a" stroke-width="2.3" points="' +
        rows.map((p) => x(p) + ',' + y(p.newRating)).join(' ') +
        '"/>'
      rows.forEach(
        (p, i) =>
          (html += `<circle tabindex="0" data-i="${i}" cx="${x(p)}" cy="${y(Number(p.newRating))}" r="4.3" fill="#ffce57" stroke="#784e0b" stroke-width="1.4"/>`),
      )
      svg.innerHTML = `<svg width="100%" height="282" viewBox="0 0 ${w} ${h}" role="img" aria-label="Codeforces rating history">${html}</svg>`
      const show = (p) =>
        ($('hover').textContent =
          fmt(time(p)) +
          ' · ' +
          p.contestName +
          ' · ' +
          p.newRating +
          ' (' +
          (p.newRating >= p.oldRating ? '+' : '') +
          (p.newRating - p.oldRating) +
          ')')
      svg
        .querySelectorAll('circle')
        .forEach((c) => (c.onmouseenter = c.onfocus = c.onclick = () => show(rows[c.dataset.i])))
      show(end)
    }
    draw()
    window.onresize = draw
    $('rounds').replaceChildren()
    for (const p of [...rows].reverse()) {
      const tr = $('rounds').insertRow(),
        delta = p.newRating - p.oldRating
      for (const val of [
        p.contestName,
        fmt(p.ratingUpdateTimeSeconds),
        p.rank,
        (delta > 0 ? '+' : '') + delta,
        p.newRating,
      ])
        tr.insertCell().textContent = val
      tr.cells[3].className = delta >= 0 ? 'good' : 'bad'
    }
  }
  display(data, 'rakazen', true)
  if (local) return
  async function lookup(who) {
    try {
      const r = await (
        await fetch('https://codeforces.com/api/user.rating?handle=' + encodeURIComponent(who), {
          signal: AbortSignal.timeout(8000),
        })
      ).json()
      if (!r.result?.length) throw Error()
      display(r.result, who, false)
      localStorage.setItem('wncf', who)
    } catch {
      $('note').textContent =
        'Could not refresh ' +
        who +
        '. Showing ' +
        $('handle').textContent +
        ' through ' +
        $('rounds').rows[0].cells[1].textContent +
        '.'
    }
  }
  $('lookup').onsubmit = (e) => {
    e.preventDefault()
    lookup(e.target.elements[0].value.trim())
  }
  lookup(handle)
}
