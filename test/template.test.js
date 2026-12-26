import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { frame } from '../public/bank/frame.js'
import { writes } from '../public/bank/write.js'
import { above, helpers } from '../public/template.js'

const linux = process.platform === 'linux' && !spawnSync('g++', ['--version']).error
const mine = `#include <bits/stdc++.h>
using namespace std;
#define int long long
#define f first
#define s second
#define all(x) (x).begin(), (x).end()
const int MOD = 1e9 + 7;

template <class T> bool ckmin(T& a, T b) { return b < a ? a = b, true : false; }

void solve() {
	int n;
	cin >> n;
	for (int i = 0; i < n; i++) {
	}
}

signed main() {
	cin.tie(0)->sync_with_stdio(0);
	int t = 1;
	while (t--) { solve(); }
}
`

test('main and solve leave the template, helpers stay', () => {
  const left = helpers(mine)
  assert.ok(!/main|solve/.test(left))
  assert.ok(left.includes('ckmin') && left.endsWith('}'))
  assert.equal(helpers('template <class T>\nvoid solve() {}\nint main() { solve(); }'), '')
  assert.equal(helpers('auto main() -> int\n{\n\t{}\n}\nint x;'), 'int x;')
  assert.equal(above('', 'int f() {}'), 'int f() {}')
})

test('function tasks compile under a template that changes int', { skip: !linux, timeout: 90000 }, () => {
  const bad = []
  for (const t of writes.filter((_, i) => i % 6 === 0)) {
    const task = frame(t)
    const code = `#include <bits/stdc++.h>\nusing namespace std;\n${above(mine, task.start)}\n${task.main.replace('int main(', 'signed main(')}`
    const r = spawnSync('g++', ['-std=c++20', '-fsyntax-only', '-x', 'c++', '-'], { input: code, encoding: 'utf8' })
    if (r.status) bad.push(t.id + ' ' + r.stderr.match(/error: .*/)?.[0])
  }
  assert.deepEqual(bad, [])
})
