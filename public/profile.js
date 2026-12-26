import {badges,prefs} from "./hub.js"
import { $, recall, store } from './ui.js'
import { esc } from './text.js'
import * as offline from './offline.js'
import { state } from './data.js'

const ranks = [
  [0, 'Newbie', '#747474', '#ddd'],
  [1200, 'Pupil', '#008000', '#b3efa7'],
  [1400, 'Specialist', '#038b91', '#9df1ed'],
  [1600, 'Expert', '#0000f5', '#b6b9ff'],
  [1900, 'Candidate Master', '#aa00aa', '#f7b2fa'],
  [2100, 'Master', '#e38d00', '#fed889'],
  [2300, 'International Master', '#d88700', '#ffc467'],
  [2400, 'Grandmaster', '#c00', '#ff9c9c'],
]
const rank = (r) => ranks.findLast(([from]) => r >= from)
const day = (r) =>
  new Date(1000 * r.ratingUpdateTimeSeconds).toLocaleDateString('en-US', { dateStyle: 'medium' })
const signed = (n) => (n >= 0 ? '+' : '') + n

function chart(rows) {
  const box = $('chart')
  const w = Math.max(300, box.clientWidth),
    left = 43,
    right = w - 16,
    low = 248
  const all = rows.map((r) => r.newRating)
  const lo = Math.max(0, Math.floor((Math.min(...all) - 90) / 200) * 200)
  const hi = Math.max(1400, Math.ceil((Math.max(...all) + 100) / 200) * 200)
  const time = (r) => r.ratingUpdateTimeSeconds
  const span = time(rows.at(-1)) - time(rows[0]) || 1
  const x = (r) => left + ((time(r) - time(rows[0])) / span) * (right - left)
  const y = (v) => low - ((v - lo) / (hi - lo)) * (low - 14)
  let html = ''
  ranks.forEach(([from, , , color], i) => {
    const a = Math.max(from, lo),
      b = Math.min(ranks[i + 1]?.[0] ?? 5000, hi)
    if (b > a)
      html += `<rect x="${left}" y="${y(b)}" width="${right - left}" height="${y(a) - y(b)}" fill="${color}"/>`
  })
  for (let v = lo; v <= hi; v += hi - lo > 1800 ? 400 : 200)
    html += `<path d="M${left} ${y(v)}H${right}" stroke="#fff"/><text x="36" y="${y(v) + 4}" text-anchor="end">${v}</text>`
  const gap = w > 640 ? 89 : 68
  let prev = -100
  for (const r of rows) {
    const end = r === rows.at(-1)
    if (!end && (x(r) < prev + gap || x(r) > right - gap)) continue
    prev = x(r)
    html += `<text x="${x(r)}" y="269" text-anchor="${end ? 'end' : r === rows[0] ? 'start' : 'middle'}">${day(r).split(',')[0]}</text>`
  }
  html += `<polyline fill="none" stroke="#9b641a" stroke-width="2.3" points="${rows.map((r) => x(r) + ',' + y(r.newRating)).join(' ')}"/>`
  html += rows
    .map((r, i) => `<circle tabindex="0" data-i="${i}" cx="${x(r)}" cy="${y(r.newRating)}" r="4.3" fill="#ffce57" stroke="#784e0b" stroke-width="1.4"/>`)
    .join('')
  box.innerHTML = `<svg width="100%" height="282" viewBox="0 0 ${w} 282" role="img" aria-label="Codeforces rating history">${html}</svg>`
  const tell = (r) =>
    ($('hover').textContent = `${day(r)} · ${r.contestName} · ${r.newRating} (${signed(r.newRating - r.oldRating)})`)
  for (const c of box.querySelectorAll('circle'))
    c.onmouseenter = c.onfocus = c.onclick = () => tell(rows[c.dataset.i])
  tell(rows.at(-1))
}

function draw(rows, who, fresh) {
  const now = rows.at(-1).newRating
  const [, name, color] = rank(now)
  $('rank').textContent = name
  $('handle').textContent = who
  $('rank').style.color = $('handle').style.color = color
  $('score').textContent = `Contest rating: ${now} (max. ${Math.max(...rows.map((r) => r.newRating))})`
  $('note').textContent = `${fresh ? 'Latest' : 'Saved'} results through ${day(rows.at(-1))}`
  $('rounds').innerHTML = rows
    .toReversed()
    .map((r) => {
      const change = r.newRating - r.oldRating
      return `<tr><td>${esc(r.contestName)}</td><td>${day(r)}</td><td class="num">${r.rank}</td><td class="num ${change < 0 ? 'bad' : 'good'}">${signed(change)}</td><td class="num">${r.newRating}</td></tr>`
    })
    .join('')
  chart(rows)
  onresize = () => ($('chart') ? chart(rows) : (onresize = null))
}

export async function profile() {
  const kept = (await (await fetch('/rating.json')).json()).result
  const done = Object.values(state.me.solved).filter(Boolean).length
  return {
    title: 'Profile',
    html: `<div class="box"><div class="in bio"><div><strong id="rank"></strong><h1 id="handle"></h1><div id="score"></div>
      <div>${done} solved here · ${state.me.total} submissions</div><div>${esc(prefs().motto)} ${badges().includes(prefs().badge) ? esc(prefs().badge) : ""}</div><p><a href="/practice">Achievements and analytics</a> · <a href="/practice?tab=league">WNBase rating</a></p></div>
      <div><b>Codeforces</b><div id="note"></div>${offline.on() ? '' : '<form id="lookup" class="row"><input id="who" aria-label="Codeforces handle" required pattern="[A-Za-z0-9_.\\-]{3,24}" placeholder="Codeforces handle"><button class="secondary">View</button></form>'}</div></div></div>
      <div class="box"><div class="cap"><h2>Rating changes</h2></div><div class="in"><div id="chart"></div><p id="hover" class="hint"></p></div></div>
      <div class="box"><div class="cap"><h2>Rated contests</h2></div><div class="wide"><table><thead><tr><th>Contest</th><th>Date</th><th class="num">Rank</th><th class="num">Change</th><th class="num">Rating</th></tr></thead><tbody id="rounds"></tbody></table></div></div>`,
    ready() {
      const cached=recall('cfRatings',null)
      if(cached?.who===recall('handle','rakazen'))draw(cached.result,cached.who,false)
      else draw(kept, 'rakazen', false)
      if (offline.on()) return
      const look = async (who) => {
        try {
          const res = await fetch('https://codeforces.com/api/user.rating?handle=' + encodeURIComponent(who), {
            signal: AbortSignal.timeout(8000),
          })
          const { result } = await res.json()
          if (!result?.length) throw Error()
          if (!$('chart')) return
          draw(result, who, true)
          store('handle', who)
          store('cfRatings',{who,result})
        } catch {
          if ($('note')) $('note').textContent = `Could not load ${who} from Codeforces.`
        }
      }
      $('lookup').onsubmit = (e) => {
        e.preventDefault()
        look($('who').value.trim())
      }
      look(recall('handle', 'rakazen'))
    },
  }
}
