import { $, go, say } from './ui.js'
import { esc } from './text.js'
import * as offline from './offline.js'
import { state, load, refresh, become, ready } from './data.js'
import * as pages from './pages.js'
import { polygon, keys, editor, unsaved, forget } from './polygon.js'
import {practiceHub} from './hub.js'
import { profile } from './profile.js'
import { contest, tick } from './contest.js'
import { friend, plan } from './friends.js'
import { game } from './game.js'

import { bronzePlus } from './bronze.js'

// Routes
const routes = [
  [/^\/bronze(?:\/([a-z-]+))?\/?$/, bronzePlus, 'bronze'],
  [/^\/practice$/, practiceHub,'practice'],
  [/^\/(problems)?$/, pages.problemset, 'problems'],
  [/^\/problem\/([\w-]+)$/, pages.problem, 'problems'],
  [/^\/guide(\/bronze)?$/, pages.bronze, 'guide'],
  [/^\/contest$/, contest, 'contest'],
  [/^\/contest\/new$/, plan, 'contest'],
  [/^\/contest\/(\w+)$/, friend, 'contest'],
  [/^\/contest\/(\w+)\/edit$/, plan, 'contest'],
  [/^\/game$/, game, 'game'],
  [/^\/submit$/, pages.submitPage, 'submit'],
  [/^\/submissions$/, pages.submissions, 'submissions'],
  [/^\/submission\/(\d+)$/, pages.submissionPage, 'submissions'],
  [/^\/status$/, pages.statusPage, 'status'],
  [/^\/polygon$/, polygon, 'polygon'],
  [/^\/polygon\/keys$/, keys, 'polygon'],
  [/^\/polygon\/(\d+)$/, editor, 'polygon'],
  [/^\/profile$/, profile, 'profile'],
  [/^\/vscode$/, pages.vscode, 'vscode'],
]
let turn = 0,
  timer,
  now
async function show() {
  const mine = ++turn
  clearTimeout(timer)
  const hit = routes.find(([path]) => path.test(location.pathname))
  let page, menu
  try {
    page = await (hit ? hit[1](hit[0].exec(location.pathname)[1]) : pages.missing())
    menu = page.menu || hit?.[2]
  } catch (e) {
    page = { title: 'Error', html: `<div class="empty">${esc(e.message)}</div>` }
  }
  if (mine !== turn) return
  now = page
  document.title = page.title + ' - WNBase Judge'
  $('main').dataset.page = menu || ''
  $('main').innerHTML = page.html
  for (const a of document.querySelectorAll('nav a'))
    a.classList.toggle('active', a.dataset.menu === menu)
  page.ready?.()
  const loop = async () => {
    let more = false
    try {
      more = await page.update()
    } catch (e) {
      if (mine === turn) say(e.message)
      more = page.every > 2000
    }
    if (mine === turn && more && page.every) timer = setTimeout(loop, page.every)
  }
  if (page.update) loop()
}
function move(url) {
  if (unsaved() && !confirm('Leave without saving your changes?')) return
  forget()
  say()
  history.pushState(null, '', url)
  show().then(() => scrollTo(0, 0))
}
addEventListener('go', (e) => move(e.detail))
addEventListener('popstate', show)
document.addEventListener('click', async (e) => {
  const a = e.target.closest('a[href^="/"]')
  if (a && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !a.target) {
    e.preventDefault()
    return move(a.getAttribute('href'))
  }
  if (e.target.closest('[data-login]')) return login()
  const copy = e.target.closest('[data-copy]')
  if (!copy) return
  const from = copy.dataset.copy
  const text = from ? $(from === 'source' ? 'code' : from) : copy.parentNode.nextElementSibling
  await navigator.clipboard.writeText(text.textContent)
  copy.textContent = 'Copied'
  setTimeout(() => (copy.textContent = 'Copy'), 1000)
})
$('search').onsubmit = (e) => {
  e.preventDefault()
  go('/problems?set=all&q=' + encodeURIComponent($('q').value))
}

// Account
function account() {
  const { user } = state
  if (offline.on()) $('account').textContent = user?.name || ''
  else if (user)
    $('account').innerHTML = `<button class="link" id="me">${esc(user.name)}</button><span>|</span><button class="link" id="out">Log out</button>`
  else $('account').innerHTML = '<button class="link" data-login>Sign in</button>'
  if ($('me')) $('me').onclick = () => window.Clerk?.openUserProfile()
  if ($('out')) $('out').onclick = () => window.Clerk?.signOut()
}
function login() {
  if (window.Clerk?.loaded) return window.Clerk.openSignIn()
  say(state.config.key ? 'Sign-in is still loading. Try again in a moment.' : 'Sign-in is not set up here.')
}
function script(src, key) {
  return new Promise((done, fail) => {
    const s = document.createElement('script')
    if (key) s.dataset.clerkPublishableKey = key
    s.crossOrigin = 'anonymous'
    s.src = src
    s.onload = done
    s.onerror = () => fail(Error('Sign-in did not load. Check your connection or ad blocker, then reload.'))
    document.head.append(s)
  })
}
async function clerk() {
  const { key, origin } = state.config
  if (!key) return
  if (key.startsWith('pk_live_') && origin !== location.origin) throw Error('Sign-in works on ' + origin + '.')
  const home = atob(key.split('_')[2].replaceAll('-', '+').replaceAll('_', '/')).replace(/\$$/, '')
  const base = 'https://' + home + '/npm/@clerk/'
  await script(base + 'ui@1/dist/ui.browser.js')
  await script(base + 'clerk-js@6/dist/clerk.browser.js', key)
  await window.Clerk.load({ ui: { ClerkUI: window.__internal_ClerkUICtor } })
  const change = ({ user }) => {
    const name =
      user && (user.username || user.firstName || user.primaryEmailAddress?.emailAddress.split('@')[0] || 'Account')
    const changed = become(user ? { id: user.id, name } : null)
    account()
    return changed
  }
  change(window.Clerk)
  window.Clerk.addListener((now) => {
    if (now.user === undefined || !change(now)) return
    show()
    if (now.user) refresh().then(show, (e) => say(e.message))
  })
}

// Offline
$('offline').checked = offline.on()
$('offline').onchange = async () => {
  const box = $('offline')
  try {
    if (offline.on()) await offline.turn(false)
    else {
      if (navigator.onLine || !(await offline.saved())) {
        box.disabled = true
        await offline.prepare((text, part) =>
          say('Setting up offline mode. ' + text + (part === undefined ? '…' : ' ' + Math.floor(Math.min(part, 1) * 100) + '%')),
        )
      }
      await offline.turn(true)
    }
    forget()
    location.reload()
  } catch (e) {
    box.disabled = false
    box.checked = offline.on()
    say('Offline mode is not ready. ' + e.message)
  }
}

// Start
account()
tick()
setInterval(tick, 1000)
if (offline.on()) {
  document.body.classList.add('offline')
  await load()
  await refresh()
  show()
  if (navigator.onLine) offline.prepare().catch(() => {})
  else offline.warm().catch(() => {})
} else {
  try {
    const [config] = await Promise.all([fetch('/api/config').then((r) => r.json()), load()])
    state.config = config
    const { user } = state
    show()
    try {
      await clerk()
    } finally {
      ready()
    }
    if (config.stale) say('The database needs an update. Run supabase.sql in the Supabase SQL editor.')
    if (state.user) {
      await refresh()
      if (now?.fresh && user?.id === state.user.id) now.fresh()
      else if (['problems', 'guide', 'contest', 'profile','practice','bronze'].includes($('main').dataset.page) || location.pathname === '/polygon') show()
    } else show()
  } catch (e) {
    ready()
    say(navigator.onLine ? e.message : (await offline.saved()) ? 'No connection. Turn on offline mode to keep practicing.' : 'No connection.')
  }
}
