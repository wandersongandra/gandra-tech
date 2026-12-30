import assert from 'node:assert/strict'
import { checkCanonical } from './check-canonical.mjs'

function response(status, location) {
  return { status, headers: { get(name) { return name === 'location' ? location ?? null : null } } }
}

const goodFetch = async (address, options) => {
  assert.equal(options.redirect, 'manual')
  const url = new URL(address)
  if (url.protocol === 'http:') return response(301, `https://${url.hostname}${url.pathname}${url.search}`)
  if (url.hostname === 'www.gandra.tech') return response(301, `https://gandra.tech${url.pathname}${url.search}`)
  return response(200)
}

assert.deepEqual(await checkCanonical(goodFetch), [], 'HTTPS e canonical válidos devem passar')

const temporary = await checkCanonical(async (address, opts) => {
  if (address.startsWith('https://www.')) return response(302, 'https://gandra.tech/servicos')
  return goodFetch(address, opts)
})
assert.ok(temporary.some((msg) => msg.includes('HTTP 302')))

const droppedQuery = await checkCanonical(async (address, opts) => {
  if (address.startsWith('https://www.')) return response(301, 'https://gandra.tech/servicos')
  return goodFetch(address, opts)
})
assert.ok(droppedQuery.some((msg) => msg.includes('destino final')))

const external = await checkCanonical(async (address, opts) => {
  if (address.startsWith('https://www.')) return response(301, 'https://example.invalid/servicos')
  return goodFetch(address, opts)
})
assert.ok(external.some((msg) => msg.includes('destino inseguro ou externo')))

const loop = await checkCanonical(async (address, opts) => {
  if (address.startsWith('https://www.')) return response(301, address)
  return goodFetch(address, opts)
})
assert.ok(loop.some((msg) => msg.includes('ciclo')))

const seen = []
const valid = await checkCanonical(async (address, opts) => {
  seen.push([new URL(address).origin, opts.headers])
  return goodFetch(address, opts)
}, { monitorToken: 'MT' })
assert.deepEqual(valid, [])
assert.deepEqual(new Set(seen.map(([origin]) => origin)), new Set([
  'http://gandra.tech', 'http://www.gandra.tech', 'https://www.gandra.tech', 'https://gandra.tech',
]))
for (const [origin, headers] of seen) {
  assert.deepEqual(headers, origin === 'https://gandra.tech' ? { 'X-Monitor-Token': 'MT' } : undefined,
    `o token só pode ser enviado ao apex por HTTPS (origem observada: ${origin})`)
}

const otherPort = []
await checkCanonical(async (address, opts) => {
  if (new URL(address).port === '8443') {
    otherPort.push(opts.headers)
    return response(200)
  }
  return response(301, 'https://gandra.tech:8443/servicos')
}, { monitorToken: 'MT' })
assert.deepEqual(otherPort, [undefined, undefined, undefined], 'outra porta não recebe o token')

console.log('Canonical monitor: redirects válidos, temporários, perda de parâmetros, destino externo, loop e token testados.')
