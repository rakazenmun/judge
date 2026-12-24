let opening
function base() {
  opening ??= new Promise((done, fail) => {
    const r = indexedDB.open('wnbase', 1)
    r.onupgradeneeded = () => {
      r.result.createObjectStore('kept')
      r.result.createObjectStore('tests')
      r.result.createObjectStore('subs', { keyPath: 'id', autoIncrement: true })
    }
    r.onsuccess = () => done(r.result)
    r.onerror = () => fail(r.error)
  })
  return opening
}

export async function db(store, call, ...args) {
  const tx = (await base()).transaction(store, call.startsWith('get') ? 'readonly' : 'readwrite')
  const r = tx.objectStore(store)[call](...args)
  return new Promise((done, fail) => {
    tx.oncomplete = () => done(r.result)
    tx.onabort = tx.onerror = () => fail(tx.error)
  })
}
