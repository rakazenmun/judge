import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { gzipSync } from 'node:zlib'
import { cases, judge } from '../judge.js'

// Fixed trusted fixtures only. The web server never executes this local test path.
test('sandbox supervisor with real GNU C++23', (t) => {
  if (
    spawnSync('g++', ['--version']).error ||
    spawnSync('python3', ['--version']).error ||
    process.platform !== 'linux'
  )
    return t.skip('Needs Linux, g++ and Python 3')
  const run = (source, inputs = ['L']) => {
    const p = spawnSync('python3', ['-I', 'sandbox.py'], {
      input: gzipSync(JSON.stringify({ source, inputs })).toString('base64'),
      encoding: 'utf8',
      timeout: 60000,
    })
    assert.equal(p.status, 0, p.stderr)
    return JSON.parse(p.stdout)
  }
  assert.deepEqual(run('invalid'), ['CE'])
  assert.deepEqual(run('int main(){return 2;}'), ['RTE'])
  assert.deepEqual(run('int main(){}'), ['WA'])
  assert.deepEqual(run('int main(){while(true){}}'), ['TLE'])
  return judge(
    '002',
    `#include <bits/stdc++.h>
using namespace std;
int main(){string s;cin>>s;int t=0,r=0;for(char c:s)if(c=='R')++r;else if(r)t=max(t+1,r);cout<<t;}`,
    run,
    cases(),
  ).then((r) => assert.equal(r.passed, 16))
})
