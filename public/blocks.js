// Numbers
const top = 10n ** 18n
export function parse(text) {
  const plain = String(text).replace(/[,_\s]/g, '')
  const parts = plain.match(/\d+e\d+|\d+|[a-z]\w*|[-+*/^()]/gi) || []
  if (!plain) throw Error('Fill this in.')
  if (parts.join('') !== plain) throw Error('Use numbers, names and + - * / only.')
  let i = 0
  const sum = () => {
    let x = product()
    while (parts[i] === '+' || parts[i] === '-') x = { op: parts[i++], a: x, b: product() }
    return x
  }
  const product = () => {
    let x = power()
    while (/^[*/(a-z]/i.test(parts[i] || ''))
      x = { op: /^[*/]/.test(parts[i]) ? parts[i++] : '*', a: x, b: power() }
    return x
  }
  const power = () => {
    if (parts[i] === '-') return i++, { op: '-', a: { n: 0n }, b: power() }
    const x = atom()
    if (parts[i] !== '^') return x
    i++
    const y = atom()
    if (x.n === undefined || y.n === undefined || y.n > 60n) throw Error('Write powers with numbers, like 10^9.')
    return { n: x.n ** y.n }
  }
  const atom = () => {
    const part = parts[i++] || ''
    if (/^\d/.test(part)) {
      const [digits, zeros = '0'] = part.toLowerCase().split('e')
      if (zeros > 18 || digits.length > 19) throw Error('Numbers go up to 10^18.')
      return { n: BigInt(digits) * 10n ** BigInt(zeros) }
    }
    if (/^[a-z]/i.test(part)) return { name: part }
    if (part !== '(') throw Error('This is not finished.')
    const x = sum()
    if (parts[i++] !== ')') throw Error('A bracket is not closed.')
    return x
  }
  const x = sum()
  if (i < parts.length) throw Error('This is not finished.')
  return x
}

const names = (x) => (x.name ? [x.name] : x.op ? [...names(x.a), ...names(x.b)] : [])
const apply = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
}
const value = (x, env) =>
  x.n !== undefined ? x.n : x.name ? env.get(x.name) : apply[x.op](value(x.a, env), value(x.b, env))
const least = (list) => list.reduce((a, b) => (b < a ? b : a))
const most = (list) => list.reduce((a, b) => (b > a ? b : a))
function spread(x, env) {
  if (x.n !== undefined) return [x.n, x.n]
  if (x.name) return env.get(x.name)
  const [a, b] = [spread(x.a, env), spread(x.b, env)]
  if (x.op === '/' && b[0] <= 0n) throw Error('This can divide by zero.')
  const ends = a.flatMap((p) => b.map((q) => apply[x.op](p, q)))
  return [least(ends), most(ends)]
}

export function letters(text) {
  let all = ''
  for (let i = 0; i < text.length; i++)
    if (text[i + 1] === '-' && text[i + 2] > text[i]) {
      for (let c = text.charCodeAt(i); c <= text.charCodeAt(i + 2); c++) all += String.fromCharCode(c)
      i += 2
    } else all += text[i]
  return [...new Set(all)].join('')
}

// Blocks
export const starter = () => ({
  lines: [
    { times: '1', items: [{ kind: 'number', name: 'n', from: '1', to: '100' }] },
    { times: '1', items: [{ kind: 'list', name: 'a', size: 'n', from: '1', to: '1000', order: 'any' }] },
  ],
  groups: [
    { kind: 'small', count: 5 },
    { kind: 'random', count: 5 },
    { kind: 'big', count: 5 },
    { kind: 'max', count: 1 },
    { kind: 'min', count: 1 },
  ],
  text: null,
})
const first = (list, taken) => list.find((name) => !taken.has(name)) || 'z' + taken.size
export function make(kind, lines, at) {
  const taken = new Set(lines.flatMap((line) => line.items.map((b) => b.name)))
  const sizes = lines
    .slice(0, at + 1)
    .filter((line, l) => line.times.trim() === '1' || l === at)
    .flatMap((line) => line.items.filter((b) => b.kind === 'number').map((b) => b.name))
  const size = sizes[0] || '5'
  if (kind === 'number') return { kind, name: first([...'nmkqxyzpt'], taken), from: '1', to: '100' }
  if (kind === 'list')
    return { kind, name: first([...'abcdef'], taken), size, from: '1', to: '1000', order: 'any' }
  if (kind === 'text') return { kind, name: first([...'stuvw'], taken), size, letters: 'a-z' }
  return { kind, name: first(['g', 'h', 'grid'], taken), rows: size, columns: sizes[1] || size, letters: '.#' }
}
const sizeKeys = { number: [], list: ['size'], text: ['size'], grid: ['rows', 'columns'] }
export const labels = { size: 'How many', rows: 'Rows', columns: 'Columns', from: 'From', to: 'To' }
const repeated = (line) => line.times.trim() !== '1'

export function check(lines) {
  const bad = []
  const known = new Map(),
    used = new Set()
  let bytes = 0n
  lines.forEach((line, l) => {
    const inner = new Map(known)
    const read = (item, text, label) => {
      try {
        const x = parse(text)
        for (const name of names(x))
          if (!inner.has(name)) throw Error(`There is no number called ${name} before this.`)
        const range = spread(x, inner)
        if (range[1] > top || range[0] < -top) throw Error('Numbers go up to 10^18.')
        return range
      } catch (e) {
        bad.push({ line: l, item, text: `${label}: ${e.message}` })
      }
    }
    const times = read(null, line.times, 'Repeat')
    if (times?.[0] < 0n) bad.push({ line: l, item: null, text: 'Repeat: this can be negative.' })
    if (!line.items.length) bad.push({ line: l, item: null, text: 'This line is empty. Add a block or remove it.' })
    line.items.forEach((b, i) => {
      const fail = (text) => bad.push({ line: l, item: i, text })
      if (!/^[a-z][a-z0-9]{0,15}$/i.test(b.name)) fail('Name it with letters and digits, starting with a letter.')
      else if (used.has(b.name)) fail(`Another block is already called ${b.name}.`)
      used.add(b.name)
      const sizes = sizeKeys[b.kind].map((key) => read(i, b[key], labels[key]))
      if (sizes.some((s) => s?.[0] < 1n)) fail('The size can be 0 or less. Make it at least 1.')
      let range = b.order === 'shuffle' ? sizes[0] && [1n, sizes[0][1]] : null
      if ('from' in b && !range) {
        const [from, to] = [read(i, b.from, 'From'), read(i, b.to, 'To')]
        if (from && to && from[0] > to[1]) fail('From is bigger than to.')
        else if (from && to) range = [from[0], to[1]]
      }
      if (b.order === 'different' && range && sizes[0] && range[1] - range[0] + 1n < sizes[0][1])
        fail('There are not enough different numbers for the longest list.')
      if ('letters' in b && !/^[!-~]+$/.test(b.letters)) fail('Letters: type the allowed characters without spaces, like a-z or LR.')
      if (b.kind === 'number' && range) inner.set(b.name, range)
      const width = range ? BigInt(String(most(range.map((x) => (x < 0n ? -x : x)))).length + 1) : 1n
      if (times && sizes.every(Boolean)) bytes += most([times[1], 1n]) * sizes.reduce((a, s) => a * s[1], 1n) * width
    })
    if (repeated(line)) return
    for (const [name, range] of inner) known.set(name, range)
  })
  if (bytes > 8000000n)
    bad.push({ line: null, item: null, text: `The biggest test would be about ${(bytes / 1000000n).toLocaleString()} MB. Keep it under 8 MB with smaller sizes.` })
  return bad
}

const asSize = (lines) =>
  new Set(
    lines.flatMap((line) => [
      ...names(parse(line.times)),
      ...line.items.flatMap((b) => sizeKeys[b.kind].flatMap((key) => names(parse(b[key])))),
    ]),
  )

// Example
const roll = (lo, hi) => {
  const span = hi - lo + 1n
  return lo + (BigInt(Math.floor(Math.random() * 2 ** 52)) * span) / 2n ** 52n
}
export function example(lines) {
  const env = new Map()
  const out = []
  const get = (text) => value(parse(text), env)
  const small = (b, room = 10n) => {
    let [lo, hi] = [get(b.from), get(b.to)]
    if (lo < 0n) lo = most([lo, least([-room / 2n, hi - room + 1n])])
    return [lo, least([hi, lo + room - 1n])]
  }
  const word = (b, size) => {
    const all = letters(b.letters)
    return Array.from({ length: Number(size) }, () => all[Math.floor(Math.random() * all.length)]).join('')
  }
  for (const line of lines) {
    const times = Number(get(line.times))
    for (let row = 0; row < times; row++) {
      const parts = line.items.map((b) => {
        if (b.kind === 'number') {
          const x = roll(...small(b))
          env.set(b.name, x)
          return x
        }
        if (b.kind === 'text') return word(b, get(b.size))
        if (b.kind === 'grid') return Array.from({ length: Number(get(b.rows)) }, () => word(b, get(b.columns))).join('\n')
        const size = get(b.size)
        if (b.order === 'shuffle' || b.order === 'different') {
          const [lo, hi] = b.order === 'shuffle' ? [1n, size] : small(b, most([size, 10n]))
          const pool = Array.from({ length: Number(hi - lo + 1n) }, (_, i) => lo + BigInt(i))
          for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[pool[i], pool[j]] = [pool[j], pool[i]]
          }
          return pool.slice(0, Number(size)).join(' ')
        }
        const range = small(b)
        const list = Array.from({ length: Number(size) }, () => roll(...range))
        if (b.order === 'sorted') list.sort((x, y) => (x < y ? -1 : x > y ? 1 : 0))
        return list.join(' ')
      })
      out.push(parts.join(' '))
    }
  }
  return out.join('\n')
}

// Text
function pretty(n) {
  if (n < 0n) return '-' + pretty(-n)
  const [, lead, zeros] = /^(\d*?)(0*)$/.exec(String(n))
  if (zeros.length < 4 || lead.length > 2) return String(n)
  return (lead === '1' ? '' : lead + ' \\cdot ') + `10^{${zeros.length}}`
}
function tex(x, show, tight) {
  if (x.n !== undefined) return pretty(x.n)
  if (x.name) return show(x.name)
  const strong = x.op === '*' || x.op === '/'
  const a = tex(x.a, show, strong),
    b = tex(x.b, show, strong || x.op === '-')
  if (x.op === '-' && x.a.n === 0n) return '-' + b
  const joined = x.op === '*' ? (x.a.n !== undefined && x.b.name ? a + b : a + ' \\cdot ' + b) : `${a} ${x.op} ${b}`
  return tight && !strong ? `(${joined})` : joined
}
const and = (list) => (list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list.at(-1))
const count = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
function charset(text) {
  const known = { 'a-z': 'a lowercase letter', 'A-Z': 'an uppercase letter', '0-9': 'a digit', 'a-zA-Z': 'a letter' }
  const all = [...letters(text)]
  if (known[text]) return known[text]
  if (all.length > 6) return 'one of `' + all.join('') + '`'
  return all.length === 1 ? '`' + all[0] + '`' : all.slice(0, -1).map((c) => '`' + c + '`').join(', ') + ' or `' + all.at(-1) + '`'
}

export function describe(lines) {
  return lines
    .map((line, l) => {
      const many = repeated(line)
      const own = new Set(many ? line.items.map((b) => b.name) : [])
      const word = (name) => (name.length > 1 ? `\\mathit{${name}}` : name)
      const show = (name) => word(name) + (own.has(name) ? '_i' : '')
      const math = (text) => tex(parse(text), show)
      const next = l ? 'next' : 'first'
      const grid = line.items[0].kind === 'grid' && line.items[0]
      if (grid)
        return `The ${next} $${math(grid.rows)}$ lines contain $${math(grid.columns)}$ characters each. Each character is ${charset(grid.letters)}.`
      const start = many
        ? `Each of the ${next} $${math(line.times)}$ lines contains`
        : `The ${lines.length === 1 ? 'only' : next} line contains`
      const limits = [],
        extra = []
      const limit = (name, b) => {
        const ends = [math(b.from), math(b.to)].join('|')
        const same = limits.at(-1)?.ends === ends && limits.at(-1)
        same ? same.names.push(name) : limits.push({ ends, names: [name] })
      }
      const parts = line.items.map((b) => {
        const name = show(b.name)
        if (b.kind === 'number') return limit(name, b), { number: `$${name}$` }
        const size = math(b.size)
        if (b.kind === 'text') {
          extra.push(`Each character of $${name}$ is ${charset(b.letters)}.`)
          return { text: `a string $${name}$ of length $${size}$` }
        }
        const at = (i) => word(b.name) + (many ? `_{i,${i}}` : `_{${i}}`)
        const list = `$${at(1)}, ${at(2)}, \\ldots, ${at(size)}$`
        if (b.order === 'shuffle') return { text: `${list}, the numbers from $1$ to $${size}$ in some order` }
        limit(at(many ? 'j' : 'i'), b)
        if (b.order === 'different') extra.push(`All numbers in $${b.name}$ are different.`)
        if (b.order === 'sorted') extra.push(`The numbers in $${b.name}$ go from smallest to largest.`)
        return { text: `$${size}$ integers ${list}` }
      })
      const plain = parts.every((x) => x.number)
      const said = plain
        ? `${count[parts.length] || parts.length} integer${parts.length > 1 ? 's' : ''} ${and(parts.map((x) => x.number))}`
        : parts.map((x) => x.text || `an integer ${x.number}`).join(', then ')
      const bounds = limits.map(({ ends, names }) => {
        const [lo, hi] = ends.split('|')
        return `$${lo} \\le ${names.join(', ')} \\le ${hi}$`
      })
      return [`${start} ${said}${bounds.length ? ` (${bounds.join(', ')})` : ''}.`, ...extra].join(' ')
    })
    .join('\n\n')
}

// Code
const taken = new Set(
  'alignas alignof and asm auto bool break case catch char class const constexpr continue default delete do double else enum explicit export extern false float for friend goto if inline int long mutable namespace new not nullptr operator or private protected public register return short signed sizeof static struct switch template this throw true try typedef typename union unsigned using virtual void volatile while xor main argc argv std kind own range pick many join word row j rnd inf ans ouf string vector map pair set sort min max cout quitf ensuref first second'.split(
    ' ',
  ),
)
const safe = (name) => (taken.has(name) ? name + '_' : name)
const cpp = (x) =>
  x.n !== undefined ? `${x.n}LL` : x.name ? safe(x.name) : `(${cpp(x.a)} ${x.op} ${cpp(x.b)})`
const code = (text) => cpp(parse(text)).replace(/^\((.*)\)$/, (all, inside) => (balanced(inside) ? inside : all))
function balanced(s) {
  let depth = 0
  for (const c of s) if ((depth += c === '(' ? 1 : c === ')' ? -1 : 0) < 0) return false
  return true
}
const wrap = (line, body) =>
  repeated(line) ? [`for (long long row = 0; row < ${code(line.times)}; row++) {`, ...body.map((s) => '    ' + s), '}'] : body
const file = (parts, start, body) =>
  ['#include "testlib.h"', '#include <bits/stdc++.h>', 'using namespace std;', '', ...parts, 'int main(int argc, char **argv) {', ...[...start, ...body].map((s) => '    ' + s), '}', ''].join('\n')

export function generator(lines) {
  const sizes = asSize(lines)
  const body = lines.flatMap((line) => {
    const print = []
    const steps = line.items.flatMap((b) => {
      const name = safe(b.name)
      if (b.kind === 'grid') return [`for (long long j = 0; j < ${code(b.rows)}; j++) cout << word(${JSON.stringify(letters(b.letters))}, ${code(b.columns)}) << '\\n';`]
      print.push(b.kind === 'list' ? `join(${name})` : name)
      if (b.kind === 'number')
        return [`long long ${name} = pick(range("${b.name}", ${code(b.from)}, ${code(b.to)})${sizes.has(b.name) ? ', true' : ''});`]
      if (b.kind === 'text') return [`string ${name} = word(${JSON.stringify(letters(b.letters))}, ${code(b.size)});`]
      const ends = b.order === 'shuffle' ? `1, ${code(b.size)}` : `${code(b.from)}, ${code(b.to)}`
      return [`vector<long long> ${name} = many("${b.name}", ${code(b.size)}, ${ends}, "${b.order}");`]
    })
    if (print.length) steps.push(`cout << ${print.join(" << ' ' << ")} << '\\n';`)
    return wrap(line, steps)
  })
  const helpers = `string kind;
map<string, pair<long long, long long>> own;

pair<long long, long long> range(string name, long long lo, long long hi, long long room = 10) {
    if (own.count(name)) {
        lo = max(lo, own[name].first);
        hi = min(hi, own[name].second);
    }
    if (kind == "small") {
        if (lo < 0) lo = max(lo, min(-room / 2, hi - room + 1));
        hi = min(hi, lo + room - 1);
    }
    if (lo > hi) quitf(_fail, "%s has no value from %lld to %lld", name.c_str(), lo, hi);
    return {lo, hi};
}

long long pick(pair<long long, long long> r, bool size = false) {
    if (kind == "min") return r.first;
    if (kind == "max" || (kind == "big" && size)) return r.second;
    return rnd.next(r.first, r.second);
}

vector<long long> many(string name, long long n, long long lo, long long hi, string order) {
    vector<long long> a(n);
    if (order == "different" || order == "shuffle") {
        auto r = order == "shuffle" ? make_pair(lo, hi) : range(name, lo, hi, max(n, 10LL));
        if (r.second - r.first + 1 < n) quitf(_fail, "%s needs %lld different numbers", name.c_str(), n);
        if (kind == "min") iota(a.begin(), a.end(), r.first);
        else if (kind == "max") for (long long i = 0; i < n; i++) a[i] = r.second - i;
        else a = rnd.distinct((int)n, r.first, r.second);
        return a;
    }
    auto r = range(name, lo, hi);
    for (long long &x : a) x = pick(r);
    if (order == "sorted") sort(a.begin(), a.end());
    return a;
}

string join(const vector<long long> &a) {
    string s;
    for (size_t i = 0; i < a.size(); i++) s += (i ? " " : "") + to_string(a[i]);
    return s;
}

string word(string letters, long long n) {
    string s(n, letters[0]);
    if (kind == "max") return string(n, letters.back());
    if (kind != "min") for (char &c : s) c = rnd.any(letters);
    return s;
}
`
  const start = [
    'registerGen(argc, argv, 1);',
    'kind = argv[1];',
    'for (int i = 3; i + 2 < argc; i += 3) own[argv[i]] = {stoll(argv[i + 1]), stoll(argv[i + 2])};',
  ]
  return file([helpers], start, body)
}

export function validator(lines) {
  const body = lines.flatMap((line) => {
    if (line.items[0].kind === 'grid') {
      const b = line.items[0]
      return wrap(line, [
        `for (long long j = 0; j < ${code(b.rows)}; j++) {`,
        ...reads(b, 'inf.readToken()', code(b.columns)).map((s) => '    ' + s),
        '    inf.readEoln();',
        '}',
      ])
    }
    const steps = line.items.flatMap((b, i) => {
      const name = safe(b.name)
      const gap = i ? ['inf.readSpace();'] : []
      if (b.kind === 'number') return [...gap, `long long ${name} = inf.readLong(${code(b.from)}, ${code(b.to)}, "${b.name}");`]
      if (b.kind === 'text') return [...gap, ...reads(b, 'inf.readToken()', code(b.size))]
      const [lo, hi] = b.order === 'shuffle' ? ['1', code(b.size)] : [code(b.from), code(b.to)]
      return [
        ...gap,
        `vector<long long> ${name};`,
        `for (long long j = 0; j < ${code(b.size)}; j++) {`,
        '    if (j) inf.readSpace();',
        `    ${name}.push_back(inf.readLong(${lo}, ${hi}, "${b.name}"));`,
        '}',
        ...(b.order === 'sorted' ? [`ensuref(is_sorted(${name}.begin(), ${name}.end()), "${b.name} must go from smallest to largest");`] : []),
        ...(['different', 'shuffle'].includes(b.order)
          ? [`ensuref(set<long long>(${name}.begin(), ${name}.end()).size() == ${name}.size(), "all numbers in ${b.name} must be different");`]
          : []),
      ]
    })
    return wrap(line, [...steps, 'inf.readEoln();'])
  })
  return file([], ['registerValidation(argc, argv);'], [...body, 'inf.readEof();'])
}
function reads(b, from, size) {
  const name = safe(b.name)
  return [
    `string ${name} = ${from};`,
    `ensuref((long long)${name}.size() == ${size}, "${b.name} must have %lld characters", (long long)(${size}));`,
    `ensuref(${name}.find_first_not_of(${JSON.stringify(letters(b.letters))}) == string::npos, "${b.name} has a character that is not allowed");`,
  ]
}

const flat = (own) =>
  Object.entries(own || {})
    .map(([name, [from, to]]) => ` ${name} ${value(parse(from), new Map())} ${value(parse(to), new Map())}`)
    .join('')
export function numbers(text) {
  const list = (text.match(/\d+(\s*-\s*\d+)?/g) || []).flatMap((span) => {
    const [from, to = from] = span.split('-').map(Number)
    return Array.from({ length: Math.max(0, Math.min(to - from + 1, 100)) }, (_, i) => from + i)
  })
  return [...new Set(list)].filter(Boolean)
}
const spans = (list) =>
  list
    .toSorted((a, b) => a - b)
    .reduce((out, n) => {
      const end = out.at(-1)
      end && end[1] === n - 1 ? (end[1] = n) : out.push([n, n])
      return out
    }, [])
    .map(([a, b]) => (a === b ? a : a + '-' + b))
    .join(', ')

export function plan(draft) {
  const { groups } = draft.blocks
  const parts = draft.scoring === 'parts' ? draft.parts : [{}]
  const last = parts.length - 1
  const lines = [],
    homes = draft.tests.map((t) => (t.sample ? null : Math.min((t.part || parts.length) - 1, last)))
  parts.forEach((part, k) => {
    for (const g of groups) {
      if (g.kind === 'own' && Math.min((g.part || parts.length) - 1, last) !== k) continue
      for (let i = 0; i < (g.count || 0); i++) {
        const kind = g.kind === 'own' ? 'random' : g.kind
        lines.push(`blocks ${kind} ${lines.length + 1}${flat({ ...part.own, ...g.own })}`)
        homes.push(k)
      }
    }
  })
  return { lines, homes }
}
export function limitText(lines, own) {
  const show = (name) => (name.length > 1 ? `\\mathit{${name}}` : name)
  const all = lines.flatMap((line) => line.items.map((b) => ({ ...b, many: repeated(line) })))
  const said = Object.entries(own || {}).flatMap(([name, [from, to]]) => {
    const b = all.find((x) => x.name === name)
    if (!b) return []
    const label = show(name) + (b.kind === 'list' ? (b.many ? '_{i,j}' : '_i') : b.many ? '_i' : '')
    const [lo, hi] = [from, to].map((x) => pretty(value(parse(x), new Map())))
    if (lo === hi) return [`$${label} = ${lo}$`]
    const [low, high] = [from !== b.from, to !== b.to]
    if (low && high) return [`$${lo} \\le ${label} \\le ${hi}$`]
    return low ? [`$${label} \\ge ${lo}$`] : high ? [`$${label} \\le ${hi}$`] : []
  })
  return said.join(', ')
}

export function sound({ blocks, parts, tests, scoring }) {
  if (check(blocks.lines).length) return false
  try {
    plan({ blocks, parts, tests, scoring })
    for (const part of parts) limitText(blocks.lines, part.own)
    return true
  } catch {
    return false
  }
}
export function fill(draft) {
  const { lines, text } = draft.blocks
  const made = plan(draft)
  draft.generators = [{ name: 'blocks', source: generator(lines) }]
  draft.validator = validator(lines)
  draft.script = made.lines.join('\n')
  draft.input = text ?? describe(lines)
  draft.parts?.forEach((part, k) => {
    part.tests = spans(made.homes.flatMap((home, i) => (home === k ? [i + 1] : [])))
    part.text = limitText(lines, part.own)
  })
  for (const t of draft.tests) t.input = t.input.replace(/[ \t]+$/gm, '').replace(/\n+$/, '')
}
