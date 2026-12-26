import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { asks } from '../public/bank/ask.js'

const linux = process.platform === 'linux' && !spawnSync('g++', ['--version']).error
const topics = ['Loops', 'Math', 'Strings', 'Sorting', 'Prefix sums', 'Two pointers', 'Binary search', 'Stacks and queues', 'Sets and maps', 'Recursion', 'Graphs', 'Grids', 'Greedy', 'Bits', 'Dynamic programming', 'Intervals', 'Simulation', 'Time complexity', 'Edge cases']
const kinds = ['text', 'pick', 'order', 'tap', 'fill', 'hack']
const roll = (seed) => {
  let s = (seed * 7919 + 13) % 2147483647
  return (a, b) => a + Math.floor(((s = (s * 16807) % 2147483647) / 2147483647) * (b - a + 1))
}
const seeds = Array.from({ length: 30 }, (_, i) => i + 1)
const kind = (k) => asks.filter((a) => a.make(roll(1)).kind === k)
const plain = (x) => x.trim().replace(/\s+/g, ' ')
const word = (x) => typeof x === 'string' && x.length > 0
const same = (a, b) => assert.deepEqual([...a].sort(), [...b].sort())

const shape = {
  text(t) {
    assert.ok(word(t.answer) && t.answer.length < 20, t.answer)
    assert.equal(t.answer, plain(t.answer))
  },
  pick(t) {
    assert.ok(t.picks.length >= 3 && t.picks.length <= 6)
    assert.ok(t.picks.every(word))
    assert.equal(new Set(t.picks).size, t.picks.length, t.picks.join('|'))
    assert.ok(t.picks.includes(t.answer))
  },
  order(t) {
    assert.ok(t.items.length >= 4 && t.items.length <= 8)
    assert.ok(t.items.every(word))
    assert.equal(new Set(t.items).size, t.items.length, t.items.join('|'))
    same(t.items, t.answer)
    assert.notDeepEqual(t.items, t.answer)
  },
  tap(t) {
    const b = t.board
    const n = (b.cells ?? b.nodes).length
    assert.ok(t.answer.length >= 2 && t.answer.length <= 10, 'taps ' + t.answer.length)
    assert.ok(t.answer.every((i) => Number.isInteger(i) && i >= 0 && i < n))
    if (t.any) assert.equal(new Set(t.answer).size, t.answer.length)
    if (b.type === 'graph') {
      assert.ok(b.nodes.every((p) => p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100 && word(p.label)))
      assert.ok(b.edges.every(([i, j]) => i !== j && b.nodes[i] && b.nodes[j]))
    } else assert.ok(b.cells.every((x) => typeof x === 'string'))
    if (b.type === 'grid') {
      assert.equal(n % b.wide, 0)
      if (b.colors) assert.equal(b.colors.length, n)
      for (const x of b.colors ?? []) assert.ok(['wall', 'start', 'end', 'water', 'plain'].includes(x))
    }
    assert.ok(['row', 'grid', 'graph'].includes(b.type))
  },
  fill(t) {
    assert.ok(t.head.every(word))
    assert.ok(t.rows.every((row) => row.length === t.head.length && row.every((x) => x === null || typeof x === 'string')))
    assert.equal(t.rows.flat().filter((x) => x === null).length, t.answer.length)
    assert.ok(t.answer.length >= 2 && t.answer.length <= 8)
    assert.ok(t.answer.every(word))
  },
  hack(t) {
    assert.ok(word(t.format) && word(t.code))
    for (const f of ['check', 'right', 'wrong', 'random']) assert.equal(typeof t[f], 'function')
    assert.ok(word(t.check([])))
  },
}

test('every ask has a good name, topic and tier', () => {
  assert.equal(new Set(asks.map((a) => a.id)).size, asks.length)
  assert.equal(new Set(asks.map((a) => a.name)).size, asks.length)
  for (const a of asks) {
    assert.match(a.id, /^[a-z]+(-[a-z]+)*$/)
    assert.match(a.name, /^[A-Z0-9]/)
    assert.ok(topics.includes(a.topic), a.id)
    assert.ok([0, 1, 2].includes(a.tier), a.id)
  }
})

test('every task is complete and always the same for one seed', () => {
  const bad = {}
  for (const a of asks)
    for (const s of seeds) {
      const t = a.make(roll(s))
      try {
        assert.equal(JSON.stringify(t), JSON.stringify(a.make(roll(s))))
        assert.ok(kinds.includes(t.kind) && word(t.goal))
        assert.doesNotMatch(JSON.stringify(t), /undefined|NaN|Infinity|\[object/)
        assert.doesNotMatch(t.goal, /\b(simply|just)\b|—|–|\n/i)
        if (t.code) {
          const rows = t.code.split('\n')
          assert.ok(rows.length <= 14, 'lines ' + rows.length)
          for (const row of rows) assert.ok(row.length <= 62 && !/^\t* /.test(row), row)
        }
        shape[t.kind](t)
      } catch (e) {
        bad[a.id] ??= `seed ${s}: ${e.message}`
      }
    }
  assert.deepEqual(bad, {})
})

test('text, tap and fill asks have many versions', () => {
  const bad = {}
  for (const k of ['text', 'tap', 'fill'])
    for (const a of kind(k)) {
      const all = new Set()
      for (let s = 1; s <= 400 && all.size < 20; s++) all.add(JSON.stringify(a.make(roll(s))))
      if (all.size < 20) bad[a.id] = all.size
    }
  assert.deepEqual(bad, {})
})

test('every hack can be broken with a small input', () => {
  for (const a of kind('hack')) {
    const t = a.make(roll(1))
    const r = roll(5)
    let small = false
    for (let i = 0; i < 4000 && !small; i++) {
      const d = t.random(r)
      assert.equal(t.check(d), '', a.id + ' ' + d)
      small = d.length <= 12 && String(t.right(d)) !== String(t.wrong(d))
    }
    assert.ok(small, a.id)
  }
})

// Compiler
const parts = (code) => {
  const rows = code.split('\n')
  let cut = 0
  for (let i = 0; i < rows.length; i++) if (/^[a-z].*\) \{$/.test(rows[i]) && !/^(for|while|if|else|do|switch)\b/.test(rows[i])) cut = rows.indexOf('}', i) + 1
  return [rows.slice(0, cut).join('\n'), rows.slice(cut).join('\n')]
}
const run = (dir, name, code, input = '') =>
  new Promise((done, fail) => {
    const file = join(dir, name)
    writeFileSync(file + '.cpp', '#include <bits/stdc++.h>\nusing namespace std;\n' + code)
    const g = spawn('g++', ['-std=c++20', '-O0', '-D_GLIBCXX_ASSERTIONS', '-w', '-o', file, file + '.cpp'])
    let err = ''
    g.stderr.on('data', (d) => (err += d))
    g.on('close', (bad) => {
      if (bad) return fail(new Error(err.slice(0, 3000)))
      const p = spawnSync(file, { input, encoding: 'utf8', timeout: 20000, maxBuffer: 1e9 })
      p.status === 0 ? done(p.stdout) : fail(new Error(name + ' stopped after ' + p.stdout.slice(-200)))
    })
  })
const place = async (f) => {
  const dir = mkdtempSync(join(tmpdir(), 'ask-'))
  try {
    await f(dir)
  } finally {
    rmSync(dir, { recursive: true })
  }
}

test('shown code prints the answer', { skip: !linux }, () =>
  place(async (dir) => {
    const all = asks.flatMap((a) =>
      seeds
        .slice(0, 5)
        .map((s) => ({ id: a.id, s, ...a.make(roll(s * 31)) }))
        .filter((t) => t.code?.includes(';') && (t.kind === 'text' || (t.kind === 'pick' && t.goal === 'What does this print?')))
        .filter((t, i, b) => !i || t.code !== b[0].code),
    )
    const bad = []
    const group = async (b, k) => {
      const code = b.map((t, i) => {
        const [top, main] = parts(t.code)
        return `namespace t${i} {\n${top}\nvoid go() {\n${main}\n}\n}`
      })
      const out = await run(dir, 'text' + k, code.join('\n') + `\nint main() {\n${b.map((_, i) => `cout << "\\n@${i}@\\n" << flush;\nt${i}::go();`).join('\n')}\n}`)
      const got = out.split(/\n@\d+@\n/).slice(1)
      b.forEach((t, i) => plain(got[i] ?? '') !== t.answer && bad.push(`${t.id}: ${plain(got[i] ?? '')} is not ${t.answer}\n${t.code}`))
    }
    await Promise.all([group(all.filter((_, i) => i % 2), 1), group(all.filter((_, i) => i % 2 === 0), 2)])
    assert.deepEqual(bad, [])
  }),
)

test('wrong hack code does what we say', { skip: !linux }, () =>
  place(async (dir) => {
    const all = kind('hack').map((a) => ({ id: a.id, ...a.make(roll(1)) }))
    const r = roll(9)
    const data = all.map((t) => Array.from({ length: 100 }, () => t.random(r)))
    const code = all.map((t, i) => {
      const [top, main] = parts(t.code)
      return `namespace t${i} {\n${top}\nvoid go() {\n${main}\n}\n}`
    })
    const main = `int main() {
  string s;
  int k;
  void (*go[])() = {${all.map((_, i) => `t${i}::go`)}};
  vector<pair<int, string>> q;
  while (cin >> k && getline(cin, s)) q.push_back({k, s});
  for (auto& [k, s] : q) {
    istringstream in(s);
    auto old = cin.rdbuf(in.rdbuf());
    cin.clear();
    go[k]();
    cin.rdbuf(old);
    cout << "\\n@@\\n";
  }
}`
    const out = await run(dir, 'hack', code.join('\n') + '\n' + main, data.flatMap((d, i) => d.map((x) => i + ' ' + x.join(' '))).join('\n') + '\n')
    const got = out.split('\n@@\n')
    data.flat().forEach((d, i) => {
      const t = all[Math.floor(i / 100)]
      assert.equal(plain(got[i]), String(t.wrong(d)), `${t.id}: ${d}`)
    })
  }),
)
