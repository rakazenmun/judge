import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { moves } from '../public/bank/move.js'
import { mover, quick } from '../public/quick.js'

const linux = process.platform === 'linux' && !spawnSync('g++', ['--version']).error
const ends = { pillars: { tall: [1, 3, 5, 6] }, planks: { built: 14 }, pumps: { drained: 1 } }
const kinds = Object.keys(moves)

test('the right answer always finishes the machine', () => {
  for (const kind of kinds)
    for (const n of ['old', ...moves[kind].keys()])
      for (let seed = 0; seed < 400; seed++) {
        const t = quick(`${kind}-${n}-${seed}`)
        const got = t.solve(t.cases()[0].data)
        assert.deepEqual(t.act(String(got)), ends[kind], t.id)
        if (kind === 'pillars') assert.ok(t.tall[0] >= 3 && [...t.tall].sort().join('') === '1356', t.id)
        if (kind === 'pumps') assert.ok(got > 0, t.id)
      }
})

test('old saved machines still open', () => {
  for (const kind of kinds) assert.ok(quick(kind + '-1234').name)
  assert.equal(new Set(kinds.flatMap(mover)).size, 26)
})

test('real C++ agrees with every machine answer', { skip: !linux, timeout: 90000 }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'move-'))
  const all = kinds.flatMap((kind) => moves[kind].map((_, n) => [`${kind}-${n}`, moves[kind][n]((a) => a).answer]))
  const parts = all.map(([id, answer], i) => `namespace p${i} {\n${answer}\n${quick(id + '-1').main.replaceAll('int main()', 'int run()').replace(/\n}$/, '\n\treturn 0;\n}')}\n}`)
  const file = join(dir, 'a')
  writeFileSync(file + '.cpp', `#include <bits/stdc++.h>\nusing namespace std;\n${parts.join('\n')}\nint main(int, char** v) {\n\tint k = atoi(v[1]);\n${all.map((_, i) => `\tif (k == ${i}) p${i}::run();\n`).join('')}}`)
  execFileSync('g++', ['-std=c++20', '-O1', '-D_GLIBCXX_ASSERTIONS', file + '.cpp', '-o', file])
  for (const [i, [id]] of all.entries())
    for (const seed of [1, 22, 333]) {
      const t = quick(`${id}-${seed}`)
      for (const { data, note } of t.cases()) {
        const out = execFileSync(file, [i], { input: t.input(data), encoding: 'utf8' })
        assert.equal(t.read(out.split('@@\n').at(-1)), t.solve(data), `${id} ${note}`)
      }
    }
  rmSync(dir, { recursive: true })
})
