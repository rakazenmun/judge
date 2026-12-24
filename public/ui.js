export const $ = (id) => document.getElementById(id)
export const go = (url) => dispatchEvent(new CustomEvent('go', { detail: url }))
export function say(text = '') {
  $('notice').textContent = text
  $('notice').hidden = !text
}
export const recall = (key, other) => JSON.parse(localStorage.getItem('wn.' + key)) ?? other
export const store = (key, value) => localStorage.setItem('wn.' + key, JSON.stringify(value))
