import katex from '/katex/katex.mjs'

const swap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => swap[c])

function inline(s) {
  const kept = []
  const keep = (html) => '\u0001' + (kept.push(html) - 1) + '\u0002'
  const math = (tex, displayMode) => keep(katex.renderToString(tex, { throwOnError: false, displayMode }))
  s = s
    .replace(/[\u0001\u0002]/g, '')
    .replace(/`([^`\n]+)`/g, (m, code) => keep('<code>' + esc(code) + '</code>'))
    .replace(/\$\$\$([^$]+)\$\$\$/g, (m, tex) => math(tex, false))
    .replace(/\$\$([^$]+)\$\$/g, (m, tex) => math(tex, true))
    .replace(/\$([^$\n]+)\$/g, (m, tex) => math(tex, false))
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, name, url) =>
      keep(`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>`),
    )
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>')
    .replace(/\n/g, '<br>')
    .replace(/\u0001(\d+)\u0002/g, (m, i) => kept[i])
}

function block(s) {
  const rows = s.split('\n')
  if (rows.every((r) => /^[-*] /.test(r)))
    return '<ul>' + rows.map((r) => '<li>' + inline(r.slice(2)) + '</li>').join('') + '</ul>'
  return '<p>' + inline(s) + '</p>'
}

export const render = (text) =>
  (text || '')
    .split(/```\w*\n([\s\S]*?)```/)
    .map((part, i) =>
      i % 2
        ? '<pre class="code">' + esc(part.trimEnd()) + '</pre>'
        : part
            .split(/\n{2,}/)
            .filter((s) => s.trim())
            .map((s) => block(s.trim()))
            .join(''),
    )
    .join('')
