import assert from 'node:assert/strict'
import { checkDns, checkDnsHardening } from './check-dns.mjs'

const cnames = new Map([
  ['autoconfig.gandra.tech', 'autoconfig.mail.hostinger.com.'],
  ['autodiscover.gandra.tech', 'autodiscover.mail.hostinger.com'],
  ['hostingermail-a._domainkey.gandra.tech', 'hostingermail-a.dkim.mail.hostinger.com'],
  ['hostingermail-b._domainkey.gandra.tech', 'hostingermail-b.dkim.mail.hostinger.com'],
  ['hostingermail-c._domainkey.gandra.tech', 'hostingermail-c.dkim.mail.hostinger.com'],
  ['send.envios.gandra.tech', 'send.forge.rmta.net'],
  ['rsend.envios.gandra.tech', 'rsend-sae1.forge.rmta.net'],
])
const resolver = {
  async resolveCname(name) { return [cnames.get(name)] },
  async resolveMx() { return [
    { exchange: 'mx1.hostinger.com.', priority: 5 },
    { exchange: 'mx2.hostinger.com', priority: 10 },
  ] },
  async resolveTxt(name) {
    if (name === 'gandra.tech') return [['v=spf1 include:_spf.mail.hostinger.com ', 'include:_spf.reach.hostinger.com ~all']]
    if (name === 'resend._domainkey.envios.gandra.tech') return [['p=', 'A'.repeat(80)]]
    return [['v=DMARC1; p=none']]
  },
}

assert.deepEqual(await checkDns(resolver), [], 'registros esperados precisam passar')

const faultyCname = { ...resolver, async resolveCname(name) {
  if (name.startsWith('hostingermail-a')) throw Object.assign(new Error('proxied'), { code: 'ENODATA' })
  return resolver.resolveCname(name)
} }
assert.ok((await checkDns(faultyCname)).some((msg) => msg.includes('hostingermail-a') && msg.includes('DNS-only')))

const unavailableNetwork = { ...resolver, async resolveCname() {
  throw Object.assign(new Error('resolver inaccessible'), { code: 'ECONNREFUSED' })
} }
assert.ok((await checkDns(unavailableNetwork)).some((msg) => msg.includes('ECONNREFUSED') && msg.includes('não comprova erro')))

const faultyTxt = { ...resolver, async resolveTxt(name) {
  if (name === 'gandra.tech') return [['v=spf1 -all'], ['v=spf1 ~all']]
  return [['v=DMARC1; p=invalid']]
} }
const errors = await checkDns(faultyTxt)
assert.ok(errors.some((msg) => msg.includes('exatamente um SPF')))
assert.ok(errors.some((msg) => msg.includes('política p=')))

const permissiveSpf = { ...resolver, async resolveTxt(name) {
  if (name === 'gandra.tech') {
    return [['v=spf1 include:_spf.mail.hostinger.com include:_spf.reach.hostinger.com +all']]
  }
  return resolver.resolveTxt(name)
} }
assert.ok(
  (await checkDns(permissiveSpf)).some((msg) => msg.includes('SPF permissivo')),
  'SPF +all não pode passar como política de produção segura',
)

const neutralSpf = { ...resolver, async resolveTxt(name) {
  if (name === 'gandra.tech') {
    return [['v=spf1 include:_spf.mail.hostinger.com include:_spf.reach.hostinger.com ?all']]
  }
  return resolver.resolveTxt(name)
} }
assert.ok(
  (await checkDns(neutralSpf)).some((msg) => msg.includes('SPF permissivo')),
  'SPF ?all não pode passar como política de produção segura',
)

const duplicatedAll = { ...resolver, async resolveTxt(name) {
  if (name === 'gandra.tech') {
    return [['v=spf1 include:_spf.mail.hostinger.com include:_spf.reach.hostinger.com +all ~all']]
  }
  return resolver.resolveTxt(name)
} }
assert.ok(
  (await checkDns(duplicatedAll)).some((msg) => msg.includes('SPF permissivo')),
  'SPF com mecanismos all contraditórios também deve ser recusado',
)

// Endurecimento (warn→enforce): p=none e ausência de CAA viram avisos, nunca
// falhas de checkDns — o contrato base acima (p=none → []) continua válido.
const hardeningBaseline = { ...resolver, async resolveCaa() { return [] } }
const baseWarnings = await checkDnsHardening(hardeningBaseline)
assert.ok(baseWarnings.some((msg) => msg.includes('p=none')), 'DMARC p=none deve gerar aviso de endurecimento')
assert.ok(baseWarnings.some((msg) => msg.includes('CAA')), 'ausência de CAA deve gerar aviso de endurecimento')

const hardened = {
  ...resolver,
  async resolveTxt(name) {
    if (name === '_dmarc.gandra.tech') return [['v=DMARC1; p=quarantine; rua=mailto:dmarc@gandra.tech']]
    return resolver.resolveTxt(name)
  },
  async resolveCaa() { return [{ critical: 0, issue: 'pki.goog' }] },
}
assert.deepEqual(await checkDnsHardening(hardened), [], 'DMARC quarantine + CAA presente não devem gerar avisos')

const missingCaaOnly = {
  ...resolver,
  async resolveTxt(name) {
    if (name === '_dmarc.gandra.tech') return [['v=DMARC1; p=reject']]
    return resolver.resolveTxt(name)
  },
  async resolveCaa() { throw Object.assign(new Error('no data'), { code: 'ENODATA' }) },
}
const caaWarnings = await checkDnsHardening(missingCaaOnly)
assert.ok(!caaWarnings.some((msg) => msg.includes('DMARC')), 'DMARC p=reject não deve gerar aviso')
assert.ok(caaWarnings.some((msg) => msg.includes('CAA')), 'CAA ausente (ENODATA) deve gerar aviso')

const wildcardOnly = { ...hardened, async resolveCaa() { return [{ critical: 0, issuewild: 'pki.goog' }] } }
assert.ok((await checkDnsHardening(wildcardOnly)).some((msg) => msg.includes('CAA')), 'issuewild sozinho não restringe certificados comuns')

console.log('DNS monitor: contratos e falhas de CNAME proxied, SPF duplicado/permissivo, DMARC inválido e endurecimento DMARC/CAA testados.')
