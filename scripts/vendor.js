import { mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync, rmSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { buildSync } from 'esbuild'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const vendor = join(root, 'vendor')
const find = (name) => dirname(createRequire(import.meta.url).resolve(name))

mkdirSync(join(vendor, 'clang'), { recursive: true })
const clang = join(root, 'node_modules/@yowasp/clang/gen')
const slow = `    const newData = new Uint8Array(Math.max(this.file.data.length, offset + contents.length));
    newData.set(this.file.data);
    newData.subarray(offset).set(contents);
    this.file.data = newData;`
const fast = `    const file = this.file, end = offset + contents.length;
    if (end > file.data.length) {
      if (!file.room || file.room.length < end || file.room.buffer !== file.data.buffer) {
        file.room = new Uint8Array(Math.max(end * 2, 65536));
        file.room.set(file.data);
      }
      file.data = file.room.subarray(0, end);
    }
    file.data.set(contents, offset);`
const bundle = readFileSync(join(clang, 'bundle.js'), 'utf8')
if (!bundle.includes(slow)) throw Error('The compiler bundle changed. Check the write patch.')
writeFileSync(join(vendor, 'clang/bundle.js.gz'), gzipSync(bundle.replace(slow, fast)))
for (const name of ['llvm-resources.tar', 'llvm.core.wasm', 'llvm.core2.wasm', 'llvm.core3.wasm', 'llvm.core4.wasm'])
  writeFileSync(join(vendor, 'clang', name + '.gz'), gzipSync(readFileSync(join(clang, name))))

const katex = find('katex')
mkdirSync(join(vendor, 'katex/fonts'), { recursive: true })
copyFileSync(join(katex, 'katex.mjs'), join(vendor, 'katex/katex.mjs'))
copyFileSync(join(katex, 'katex.min.css'), join(vendor, 'katex/katex.min.css'))
for (const name of readdirSync(join(katex, 'fonts')).filter((f) => f.endsWith('.woff2')))
  copyFileSync(join(katex, 'fonts', name), join(vendor, 'katex/fonts', name))

const pack = (options) => buildSync({ bundle: true, minify: true, absWorkingDir: root, logLevel: 'error', ...options })
pack({ entryPoints: ['scripts/monaco.js'], format: 'esm', loader: { '.ttf': 'dataurl' }, outfile: 'vendor/monaco/editor.js' })
pack({ entryPoints: ['node_modules/monaco-editor/esm/vs/editor/editor.worker.js'], format: 'iife', outfile: 'vendor/monaco/worker.js' })
for (const name of ['editor.js', 'editor.css', 'worker.js']) {
  const file = join(vendor, 'monaco', name)
  writeFileSync(file + '.gz', gzipSync(readFileSync(file)))
  rmSync(file)
}
