export const $ = (id) => document.getElementById(id)
export const go = (url) => dispatchEvent(new CustomEvent('go', { detail: url }))
export const again = () => dispatchEvent(new Event('popstate'))
export function say(text = '') {
  $('notice').textContent = text
  $('notice').hidden = !text
}
export const query = (name) => new URLSearchParams(location.search).get(name) || ''
export function filters(draw) {
  const form = $('filters')
  form.oninput = () => {
    const now = Object.fromEntries(new FormData(form))
    const kept = new URLSearchParams(Object.entries(now).filter(([, value]) => value))
    history.replaceState(null, '', location.pathname + (kept.size ? '?' + kept : ''))
    draw(now)
  }
  form.onsubmit = (e) => e.preventDefault()
  form.oninput()
}
export const recall = (key, other) => JSON.parse(localStorage.getItem('wn.' + key)) ?? other
export const store = (key, value) => localStorage.setItem('wn.' + key, JSON.stringify(value))
