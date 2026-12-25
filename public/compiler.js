import { runClang } from '/clang/bundle.js'
import { db } from './store.js'

const heads =
  'algorithm any array atomic bit bitset cassert cctype cerrno cfenv cfloat charconv chrono cinttypes climits clocale cmath compare complex concepts cstdarg cstddef cstdint cstdio cstdlib cstring ctime cwchar cwctype deque exception expected format forward_list functional initializer_list iomanip ios iosfwd iostream istream iterator limits list locale map memory memory_resource new numbers numeric optional ostream queue random ranges ratio regex set span sstream stack stdexcept streambuf string string_view tuple type_traits typeindex typeinfo unordered_map unordered_set utility valarray variant vector version'
const bits = `#pragma once
${heads
  .split(' ')
  .map((h) => `#include <${h}>`)
  .join('\n')}
template <class T> constexpr T __gcd(T a, T b) { while (b) { T c = a % b; a = b; b = c; } return a; }
constexpr int __lg(int x) { return 31 - __builtin_clz(x); }
constexpr int __lg(unsigned x) { return 31 - __builtin_clz(x); }
constexpr int __lg(long x) { return 31 - __builtin_clzl(x); }
constexpr int __lg(unsigned long x) { return 31 - __builtin_clzl(x); }
constexpr int __lg(long long x) { return 63 - __builtin_clzll(x); }
constexpr int __lg(unsigned long long x) { return 63 - __builtin_clzll(x); }
`
const flags = ['-std=gnu++23', '-O2', '-fno-exceptions', '-DONLINE_JUDGE', '-Iinc']
const stack = 64
const spot = 'header-22.0.0-13-1'
const guard = '-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_FAST'
const header = {}
let lib

async function clang(args, files) {
  let text = ''
  const dec = new TextDecoder()
  const take = (b) => b && (text += dec.decode(b, { stream: true }))
  try {
    const out = await runClang(['clang++', ...flags, ...args], files, {
      stdout: take,
      stderr: take,
      fetchProgress() {},
    })
    return { out, text }
  } catch (e) {
    if (e.code === undefined) throw e
    return { text }
  }
}

async function warm({ strict }) {
  const name = strict ? spot + '-strict' : spot
  header[name] ??= await db('kept', 'get', name)
  if (header[name]) return header[name]
  const { out, text } = await clang(
    [...(strict ? [guard] : []), '-Xclang', '-fno-pch-timestamp', '-xc++-header', 'inc/bits/stdc++.h', '-o', 'bits.pch'],
    { inc: { bits: { 'stdc++.h': bits } } },
  )
  if (!out) throw Error(text)
  header[name] = out['bits.pch'].slice()
  await db('kept', 'put', header[name], name)
  return header[name]
}

async function compile({ source, memory, strict }) {
  const ready = await warm({ strict })
  const files = { 'main.cpp': source, inc: { bits: { 'stdc++.h': bits } } }
  const args = strict ? [guard] : []
  if (/#\s*include\s*[<"]testlib\.h[>"]/.test(source)) {
    lib ??= (await (await fetch('/testlib.h')).text())
      .replaceAll('try {', 'if (true) {')
      .replaceAll(/catch \([^)]*\)/g, 'else if (false)')
      .replaceAll(/throw "[^"]*"/g, 'abort()')
    files.inc['testlib.h'] = lib
  }
  if (files.inc['testlib.h'] || /#\s*include\s*[<"]bits\/stdc\+\+\.h[>"]/.test(source)) {
    files['bits.pch'] = ready
    args.push('-include-pch', 'bits.pch')
  }
  const { out, text } = await clang(
    [
      ...args,
      'main.cpp',
      '-o',
      'main.wasm',
      `-Wl,-z,stack-size=${stack << 20},--stack-first,--max-memory=${(memory + stack) << 20}`,
    ],
    files,
  )
  return { wasm: out?.['main.wasm'].slice(), log: text.slice(0, 6000) }
}

async function check({ source }) {
  const files = { 'main.cpp': source, inc: { bits: { 'stdc++.h': bits } }, 'bits.pch': await warm({ strict: true }) }
  const { text } = await clang([guard, '-include-pch', 'bits.pch', '-fsyntax-only', 'main.cpp'], files)
  return text.slice(0, 6000)
}

const jobs = { warm: (data) => warm(data).then(() => {}), compile, check }
let queue = Promise.resolve()
onmessage = ({ data }) => {
  queue = queue.then(async () => {
    try {
      postMessage({ id: data.id, value: await jobs[data.op](data) })
    } catch (e) {
      postMessage({ id: data.id, error: String(e?.message || e) })
    }
  })
}
