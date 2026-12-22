import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

const handlers = new Map()
const deleted = []
let claimed = false
const keys = [
  'gandra-shell-old',
  'gandra-static-old',
  'gandra-runtime-old',
  'gandra-shell-materia-2026-12-cache-v2',
  'another-app-cache',
]
const context = {
  self: {
    addEventListener: (name, handler) => handlers.set(name, handler),
    clients: { claim: async () => { claimed = true } },
  },
  caches: {
    keys: async () => keys,
    delete: async (key) => { deleted.push(key); return true },
  },
}
vm.runInNewContext(fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), context)
let activation
handlers.get('activate')({ waitUntil: (promise) => { activation = promise } })
await activation
assert.deepEqual(deleted.sort(), keys.slice(0, 3).sort())
assert.equal(claimed, true)
console.log('Service worker remove apenas caches antigos da Gandra.')
