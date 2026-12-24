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
export const preview = '<div class="box preview"><div class="cap"><h2>Preview</h2></div><div class="in" id="preview"></div></div>'
