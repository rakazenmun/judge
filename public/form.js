import { esc } from './text.js'

export const desk = { p: null, draft: null, tab: '', dirty: false }
export const reach = (path) => path.split('.').reduce((x, key) => x[key], desk.draft)

export const field = (path, name, rows, hint = '') => `<label>${name}${hint && `<small>${hint}</small>`}
  <textarea data-path="${path}" rows="${rows}">${esc(reach(path))}</textarea></label>`
export const code = (path, rows = 18) =>
  `<textarea class="code" data-path="${path}" rows="${rows}" spellcheck="false" autocapitalize="off">${esc(reach(path))}</textarea>`
export const text = (path, name, type = 'text', more = '') =>
  `<label>${name}<input type="${type}" data-path="${path}" value="${esc(reach(path))}" ${more}></label>`
export const options = (list, now) =>
  Object.entries(list)
    .map(([key, name]) => `<option value="${key}" ${key === now ? 'selected' : ''}>${name}</option>`)
    .join('')
export const cut = (path, name = 'Remove') =>
  `<button type="button" class="link" data-cut="${path}">${name}</button>`
export const limits = () =>
  `<div class="trio">${text('rating', 'Rating', 'number', 'min="800" max="3500" step="100"')}${text('time', 'Time limit, ms', 'number', 'min="250" max="10000" step="250"')}${text('memory', 'Memory limit, MB', 'number', 'min="16" max="512" step="16"')}</div>`
export const extras = () =>
  field('hint', 'Hint', 3, 'Hidden until the reader opens it. Leave empty for none.') +
  field('editorial', 'Solution', 6, 'Hidden until the reader opens it. Put code between ``` lines.')
const modes = { all: 'Every test must pass', tests: 'Points for each test', parts: 'Subtasks' }
const means = {
  all: 'A solution is accepted or not. Judging stops at the first failed test.',
  tests: 'Every hidden test is worth the same. The score is out of 100. Examples give no points.',
  parts: 'A subtask gives its points when all of its tests pass. Examples give no points.',
}
export const scoring = (inside, more = '') => `<div class="box"><div class="cap"><h2>Scoring</h2><select data-path="scoring" data-redraw aria-label="Scoring">${options(modes, desk.draft.scoring)}</select></div>
  <div class="in"><p class="hint">${means[desk.draft.scoring]}${desk.draft.scoring === 'parts' ? more : ''}</p></div>${desk.draft.scoring === 'parts' ? inside : ''}</div>`
export const points = (k) =>
  `<td class="num"><label><input type="number" min="1" max="1000" data-path="parts.${k}.points" value="${esc(desk.draft.parts[k].points)}"> points</label></td>`
export const sum = () => desk.draft.parts.reduce((n, part) => n + (part.points || 0), 0)
export const preview = '<div class="box preview"><div class="cap"><h2>Preview</h2></div><div class="in" id="preview"></div></div>'
