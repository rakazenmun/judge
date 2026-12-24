const enc = new TextEncoder()
const dec = new TextDecoder()
const most = 64 << 20

onmessage = async ({ data }) => {
  const { module, input = '', args = ['main'], files = {} } = data
  const open = [{ data: enc.encode(input), at: 0 }, { out: [] }, { out: [] }, { root: true }]
  let memory,
    size = 0,
    code = 0,
    trap = ''
  const view = () => new DataView(memory.buffer)
  const bytes = (at, count) => new Uint8Array(memory.buffer, at, count)
  const list = (at, count) => {
    const v = view()
    return Array.from({ length: count }, (_, i) =>
      bytes(v.getUint32(at + 8 * i, true), v.getUint32(at + 8 * i + 4, true)),
    )
  }
  const words = args.map((a) => enc.encode(a + '\0'))
  const api = {
    args_sizes_get(count, total) {
      view().setUint32(count, words.length, true)
      view().setUint32(
        total,
        words.reduce((n, w) => n + w.length, 0),
        true,
      )
      return 0
    },
    args_get(table, at) {
      for (const [i, w] of words.entries()) {
        view().setUint32(table + 4 * i, at, true)
        bytes(at, w.length).set(w)
        at += w.length
      }
      return 0
    },
    environ_sizes_get(count, total) {
      view().setUint32(count, 0, true)
      view().setUint32(total, 0, true)
      return 0
    },
    environ_get: () => 0,
    clock_res_get(kind, at) {
      view().setBigUint64(at, 1000n, true)
      return 0
    },
    clock_time_get(kind, precision, at) {
      const now = kind === 0 ? Date.now() : performance.now()
      view().setBigUint64(at, BigInt(Math.round(now * 1e6)), true)
      return 0
    },
    random_get(at, count) {
      for (let i = 0; i < count; i += 65536)
        crypto.getRandomValues(bytes(at + i, Math.min(65536, count - i)))
      return 0
    },
    fd_read(fd, at, count, done) {
      const f = open[fd]
      if (!f?.data) return 8
      let total = 0
      for (const room of list(at, count)) {
        const part = f.data.subarray(f.at, f.at + room.length)
        room.set(part)
        f.at += part.length
        total += part.length
        if (part.length < room.length) break
      }
      view().setUint32(done, total, true)
      return 0
    },
    fd_write(fd, at, count, done) {
      const f = open[fd]
      if (!f?.out) return 8
      let total = 0
      for (const part of list(at, count)) {
        f.out.push(part.slice())
        total += part.length
      }
      size += total
      if (size > most) throw { big: true }
      view().setUint32(done, total, true)
      return 0
    },
    fd_seek(fd, offset, whence, done) {
      const f = open[fd]
      if (!f?.data || fd < 3) return 70
      f.at = Number(offset) + [0, f.at, f.data.length][whence]
      view().setBigUint64(done, BigInt(f.at), true)
      return 0
    },
    fd_close(fd) {
      if (!open[fd]) return 8
      if (fd > 3) open[fd] = null
      return 0
    },
    fd_fdstat_get(fd, at) {
      if (!open[fd]) return 8
      const v = view()
      v.setUint8(at, open[fd].root ? 3 : 4)
      v.setUint16(at + 2, 0, true)
      v.setBigUint64(at + 8, 0xffffffffffffffffn, true)
      v.setBigUint64(at + 16, 0xffffffffffffffffn, true)
      return 0
    },
    fd_filestat_get(fd, at) {
      if (!open[fd]) return 8
      bytes(at, 64).fill(0)
      view().setUint8(at + 16, 4)
      view().setBigUint64(at + 32, BigInt(open[fd].data?.length || 0), true)
      return 0
    },
    fd_prestat_get(fd, at) {
      if (!open[fd]?.root) return 8
      view().setUint32(at, 0, true)
      view().setUint32(at + 4, 1, true)
      return 0
    },
    fd_prestat_dir_name(fd, at) {
      bytes(at, 1).set([47])
      return 0
    },
    path_open(dir, look, at, count, flags, rights, more, mode, done) {
      const file = files[dec.decode(bytes(at, count).slice())]
      if (file === undefined) return 44
      open.push({ data: enc.encode(file), at: 0 })
      view().setUint32(done, open.length - 1, true)
      return 0
    },
    proc_exit(n) {
      throw { exit: n }
    },
  }
  const wasi = {}
  for (const { name } of WebAssembly.Module.imports(module)) wasi[name] = api[name] || (() => 52)
  let start = performance.now()
  try {
    const { exports } = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: wasi })
    memory = exports.memory
    start = performance.now()
    exports._start()
  } catch (e) {
    if (e?.exit !== undefined) code = e.exit
    else if (e?.big) trap = 'output'
    else if (/call stack|recursion/i.test(e?.message)) trap = 'depth'
    else trap = String(e?.message || e)
  }
  const ms = Math.round(performance.now() - start)
  const text = async (f) => new Blob(f.out).text()
  postMessage({
    id: data.id,
    ms,
    code,
    trap,
    kb: memory ? memory.buffer.byteLength >> 10 : 0,
    out: trap === 'output' ? '' : await text(open[1]),
    err: (await text(open[2])).slice(0, 4000),
  })
}
