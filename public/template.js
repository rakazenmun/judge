const head = /^(?:template\s*<[^\n]*>[ \t]*\n)?[^\n{};#]*\b(?:main|solve)\s*\([^)]*\)[^{;]*\{/m

export function helpers(text) {
  for (let hit; (hit = text.match(head)); ) {
    let end = hit.index + hit[0].length
    for (let deep = 1; deep && end < text.length; end++) deep += (text[end] === '{') - (text[end] === '}')
    text = text.slice(0, hit.index) + text.slice(end)
  }
  return text.replace(/\n{3,}/g, '\n\n').trim()
}
export const above = (text, start) => [helpers(text), start].filter(Boolean).join('\n\n')
