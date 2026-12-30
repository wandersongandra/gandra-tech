import dns from 'node:dns/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Contrato do DNS de produção conferido no painel da Cloudflare em 09/11/2026.
// Mudanças de provedor de e-mail exigem atualizar este contrato no mesmo PR.
// CNAMEs de e-mail precisam continuar DNS-only (e não ser achatados pelo proxy).
const cnameTargets = new Map([
  ['autoconfig.gandra.tech', 'autoconfig.mail.hostinger.com'],
  ['autodiscover.gandra.tech', 'autodiscover.mail.hostinger.com'],
  ['hostingermail-a._domainkey.gandra.tech', 'hostingermail-a.dkim.mail.hostinger.com'],
  ['hostingermail-b._domainkey.gandra.tech', 'hostingermail-b.dkim.mail.hostinger.com'],
  ['hostingermail-c._domainkey.gandra.tech', 'hostingermail-c.dkim.mail.hostinger.com'],
  ['send.envios.gandra.tech', 'send.forge.rmta.net'],
  ['rsend.envios.gandra.tech', 'rsend-sae1.forge.rmta.net'],
])
const mxTargets = [
  { exchange: 'mx1.hostinger.com', priority: 5 },
  { exchange: 'mx2.hostinger.com', priority: 10 },
]

const normalize = (value) => value.toLowerCase().replace(/\.$/, '')

export async function checkDns(resolver) {
  const failures = []
  for (const [name, target] of cnameTargets) {
    try {
      const answers = (await resolver.resolveCname(name)).map(normalize)
      if (answers.length !== 1 || answers[0] !== target) {
        failures.push(`${name}: CNAME ${JSON.stringify(answers)} em vez de ${target}`)
      }
    } catch (error) {
      const code = error?.code || String(error)
      const hint = code === 'ENODATA' || code === 'ENOTFOUND'
        ? ' — conferir CNAME público e status DNS-only'
        : ' — falha de consulta; não comprova erro no registro'
      failures.push(`${name}: não resolve CNAME (${code})${hint}`)
    }
  }

  try {
    const answers = await resolver.resolveMx('gandra.tech')
    for (const { exchange, priority } of mxTargets) {
      if (!answers.some((answer) => normalize(answer.exchange) === exchange && answer.priority === priority)) {
        failures.push(`gandra.tech: MX ${exchange} prioridade ${priority} ausente`)
      }
    }
  } catch (error) {
    failures.push(`gandra.tech: MX indisponível (${error?.code || String(error)})`)
  }

  try {
    const answers = (await resolver.resolveTxt('gandra.tech')).map((chunks) => chunks.join(''))
    const spf = answers.filter((txt) => /^v=spf1(?:\s|$)/i.test(txt))
    if (spf.length !== 1) failures.push(`gandra.tech: esperado exatamente um SPF, encontrados ${spf.length}`)
    else {
      if (!spf[0].includes('include:_spf.mail.hostinger.com') || !spf[0].includes('include:_spf.reach.hostinger.com')) {
        failures.push('gandra.tech: SPF não contém os envios legítimos da Hostinger')
      }

      const mechanisms = spf[0].trim().split(/\s+/).slice(1)
      const allMechanisms = mechanisms.filter((value) => /^[+?~-]?all$/i.test(value))
      const lastMechanism = mechanisms.at(-1)
      if (allMechanisms.length !== 1 || !/^[~-]all$/i.test(lastMechanism || '')) {
        failures.push('gandra.tech: SPF permissivo ou sem mecanismo final ~all/-all único')
      }
    }
  } catch (error) {
    failures.push(`gandra.tech: SPF indisponível (${error?.code || String(error)})`)
  }

  try {
    const answers = (await resolver.resolveTxt('_dmarc.gandra.tech')).map((chunks) => chunks.join(''))
    const policies = answers.filter((txt) => /^v=DMARC1(?:;|\s|$)/i.test(txt))
    if (policies.length !== 1) failures.push(`_dmarc.gandra.tech: esperado um DMARC, encontrados ${policies.length}`)
    else if (!/(?:^|;)\s*p\s*=\s*(none|quarantine|reject)(?:\s*;|\s*$)/i.test(policies[0])) {
      failures.push('_dmarc.gandra.tech: política p= inválida ou ausente')
    }
  } catch (error) {
    failures.push(`_dmarc.gandra.tech: DMARC indisponível (${error?.code || String(error)})`)
  }

  try {
    const answers = (await resolver.resolveTxt('resend._domainkey.envios.gandra.tech')).map((chunks) => chunks.join(''))
    if (!answers.some((txt) => /(?:^|;)\s*p=[A-Za-z0-9+/]{50,}={0,2}(?:;|$)/.test(txt))) {
      failures.push('resend._domainkey.envios.gandra.tech: chave pública DKIM ausente ou inválida')
    }
  } catch (error) {
    failures.push(`resend._domainkey.envios.gandra.tech: DKIM indisponível (${error?.code || String(error)})`)
  }

  return failures
}

// Endurecimento operacional que depende do runbook de DNS (docs/security/
// hardening-2026-12-30.md): DMARC saindo de p=none e registros CAA travando a
// emissão de certificados. Enquanto o runbook não é aplicado, estes itens são
// AVISOS (não falham o healthcheck). Depois de aplicados, defina a variável de
// repositório SECURITY_ENFORCE_HARDENING=1 para que regressões voltem a falhar.
export async function checkDnsHardening(resolver) {
  const warnings = []

  try {
    const answers = (await resolver.resolveTxt('_dmarc.gandra.tech')).map((chunks) => chunks.join(''))
    const policy = answers.find((txt) => /^v=DMARC1(?:;|\s|$)/i.test(txt))
    const match = policy && policy.match(/(?:^|;)\s*p\s*=\s*(none|quarantine|reject)/i)
    if (match && match[1].toLowerCase() === 'none') {
      warnings.push('_dmarc.gandra.tech: DMARC ainda em p=none (meta do runbook B1: quarantine e depois reject, com rua= para relatórios)')
    }
  } catch (error) {
    warnings.push(`_dmarc.gandra.tech: DMARC indisponível para checagem de endurecimento (${error?.code || String(error)})`)
  }

  try {
    const records = (await resolver.resolveCaa('gandra.tech')) || []
    if (!records.some((record) => typeof record?.issue === 'string' && record.issue.split(';')[0].trim())) {
      warnings.push('gandra.tech: sem registro CAA issue para certificados comuns (runbook B2 trava a emissão às CAs realmente usadas)')
    }
  } catch (error) {
    const code = error?.code || String(error)
    if (code === 'ENODATA' || code === 'ENOTFOUND') {
      warnings.push('gandra.tech: sem registros CAA (runbook B2 trava a emissão às CAs realmente usadas)')
    } else {
      warnings.push(`gandra.tech: CAA indisponível para checagem de endurecimento (${code})`)
    }
  }

  return warnings
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const failures = await checkDns(dns)
  const warnings = await checkDnsHardening(dns)
  const enforceHardening = process.env.SECURITY_ENFORCE_HARDENING === '1'
  if (enforceHardening) {
    failures.push(...warnings)
    warnings.length = 0
  }

  if (failures.length) {
    console.error('DNS de produção falhou:')
    for (const failure of failures) console.error(`- ${failure}`)
    process.exitCode = 1
  } else {
    if (warnings.length) {
      console.warn('Avisos de endurecimento de DNS (não bloqueantes; defina SECURITY_ENFORCE_HARDENING=1 após aplicar o runbook):')
      for (const warning of warnings) console.warn(`- ${warning}`)
    }
    console.log(`DNS de produção validado: ${cnameTargets.size} CNAMEs, MX Hostinger, SPF, DMARC e DKIM Resend.`)
  }
}
