import { parseHstsPolicy } from './hsts-policy.mjs'
import { checkLeadOriginBarrier } from './check-lead-origin.mjs'

const baseUrl = 'https://gandra.tech'
const fixedRoutes = [
  '/termos-de-uso',
  '/politica-de-privacidade',
  '/politica-de-cookies',
  '/llms.txt',
  '/sitemap.xml',
  '/robots.txt',
  '/.well-known/security.txt',
]
const requiredHeaders = [
  'strict-transport-security',
  'x-content-type-options',
  'x-frame-options',
  'referrer-policy',
  'permissions-policy',
  'cross-origin-opener-policy',
  'cross-origin-resource-policy',
  'cross-origin-embedder-policy',
  'content-security-policy',
]
const failures = []
const warnings = []
// Endurecimento operacional que depende do runbook (valor do HSTS controlado no
// painel Cloudflare — runbook B3). Vira AVISO até o runbook ser aplicado; depois
// defina a variável de repositório SECURITY_ENFORCE_HARDENING=1 para que
// regressões voltem a falhar o healthcheck.
const enforceHardening = process.env.SECURITY_ENFORCE_HARDENING === '1'
const hardening = (message) => (enforceHardening ? failures : warnings).push(message)
let routes = []
let hstsValue = null

// Autenticação first-party do monitor. Sem ela, o Bot Fight Mode/SBFM devolve um
// desafio 403 (HTML) ao runner e TODA rota + CSP "falha" lendo a página de
// desafio em vez do site real. O valor vive no secret PRODUCTION_MONITOR_TOKEN
// (GitHub Actions) e numa regra WAF de "skip" que casa exatamente esse header —
// o tráfego público continua 100% protegido. O pages.dev (fora da zona) usa um
// service token do Cloudflare Access (opcional; sem ele, um redirect do Access
// já conta como barreira — ver check-lead-origin.mjs).
const monitorToken = process.env.PRODUCTION_MONITOR_TOKEN
const monitorHeaders = monitorToken ? { 'X-Monitor-Token': monitorToken } : undefined
const accessClientId = process.env.CF_ACCESS_CLIENT_ID
const accessClientSecret = process.env.CF_ACCESS_CLIENT_SECRET

// Distingue a resposta real (sempre traz Content-Security-Policy) do interstício
// do Cloudflare (HTML sem os nossos headers, ou cabeçalho cf-mitigated).
function looksLikeChallenge(response) {
  if ((response.headers.get('cf-mitigated') || '').toLowerCase().includes('challenge')) return true
  const type = response.headers.get('content-type') || ''
  return (
    (response.status === 403 || response.status === 503) &&
    type.includes('text/html') &&
    !response.headers.has('content-security-policy')
  )
}

try {
  const sitemapResponse = await fetch(`${baseUrl}/sitemap.xml`, {
    redirect: 'manual',
    headers: monitorHeaders,
    signal: AbortSignal.timeout(15_000),
  })
  if (looksLikeChallenge(sitemapResponse)) {
    console.error('Healthcheck de produção falhou:')
    console.error('- Monitor bloqueado por Bot Fight Mode/SBFM — não leu a resposta real do site.')
    console.error('  Defina o secret PRODUCTION_MONITOR_TOKEN e crie a regra WAF que faz "skip" do')
    console.error('  Super Bot Fight Mode para esse header (runbook: "Monitor vs. Bot Fight/Access").')
    console.error('  Sem isso, cada rota retorna o desafio 403 e o CSP real não pode ser validado.')
    process.exit(1)
  }
  if (sitemapResponse.status !== 200) throw new Error(`sitemap.xml: HTTP ${sitemapResponse.status}`)
  const sitemap = await sitemapResponse.text()
  const sitemapRoutes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].flatMap((match) => {
    try {
      const url = new URL(match[1])
      return url.origin === baseUrl ? [url.pathname] : []
    } catch {
      return []
    }
  })
  if (!sitemapRoutes.length) throw new Error('sitemap.xml sem URLs do domínio oficial')
  routes = [...new Set([...sitemapRoutes, ...fixedRoutes])]
} catch (error) {
  failures.push(`sitemap.xml: ${error instanceof Error ? error.message : 'erro desconhecido'}`)
  routes = fixedRoutes
}

function validateCsp(csp, route) {
  if (!csp) return

  const directives = new Map(
    csp
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [name, ...values] = part.split(/\s+/)
        return [name, values]
      })
  )

  const scriptSrc = directives.get('script-src') || []
  const styleSrc = directives.get('style-src') || []
  const imageSrc = directives.get('img-src') || []

  if (scriptSrc.includes("'unsafe-inline'")) failures.push(`${route}: script-src contém unsafe-inline`)
  if (styleSrc.includes("'unsafe-inline'")) failures.push(`${route}: style-src contém unsafe-inline`)
  if ((directives.get('style-src-attr') || []).join(' ') !== "'unsafe-inline'") {
    failures.push(`${route}: style-src-attr deve liberar apenas 'unsafe-inline'`)
  }
  if (scriptSrc.includes("'unsafe-eval'")) failures.push(`${route}: script-src contém unsafe-eval`)
  if (!scriptSrc.some((value) => value.startsWith("'sha256-"))) {
    failures.push(`${route}: script-src sem hashes SHA-256`)
  }
  // Handlers inline já ficam bloqueados por script-src sem 'unsafe-inline'
  // (asserção acima); script-src-attr explícito é omitido para caber no limite
  // de 2.000 caracteres por linha do Cloudflare Pages.
  if (imageSrc.includes('https:') || imageSrc.includes('*')) {
    failures.push(`${route}: img-src permissivo demais`)
  }
  if ((directives.get('base-uri') || []).join(' ') !== "'none'") {
    failures.push(`${route}: base-uri não está bloqueado`)
  }
  if ((directives.get('form-action') || []).join(' ') !== "'none'") {
    failures.push(`${route}: form-action não está bloqueado`)
  }
  if ((directives.get('object-src') || []).join(' ') !== "'none'") {
    failures.push(`${route}: object-src não está bloqueado`)
  }
  if ((directives.get('frame-ancestors') || []).join(' ') !== "'none'") {
    failures.push(`${route}: frame-ancestors não está bloqueado`)
  }
}

// A presença do HSTS já é exigida em requiredHeaders; aqui validamos o VALOR.
// É endurecimento (warn→enforce) porque em produção o header é controlado pelo
// painel Cloudflare (runbook B3), que pode divergir do public/_headers.
//
// Postura apex-only (decisão de 2026-12-30): NÃO exigimos includeSubDomains nem
// preload. autoconfig/autodiscover.gandra.tech são CNAME da Hostinger e servem
// certificado *.mail.hostinger.com (não cobre esses nomes); forçar HTTPS neles via
// includeSubDomains/preload quebraria a auto-config de e-mail. Validamos só o
// max-age mínimo no apex (gandra.tech + www).
const HSTS_MIN_MAX_AGE = 63072000 // 2 anos; alinhado a public/_headers
function validateHsts(value) {
  if (!value) return // ausência já é falha via requiredHeaders
  const { maxAge } = parseHstsPolicy(value)
  if (maxAge < HSTS_MIN_MAX_AGE) {
    hardening(`HSTS max-age ${maxAge} abaixo do alvo ${HSTS_MIN_MAX_AGE} (ajustar no painel Cloudflare — runbook B3)`)
  }
}

for (const route of routes) {
  const url = `${baseUrl}${route}`
  try {
    const response = await fetch(url, {
      redirect: 'manual',
      headers: monitorHeaders,
      signal: AbortSignal.timeout(15_000),
    })

    if (response.status !== 200) failures.push(`${route}: HTTP ${response.status}`)

    if (!hstsValue) hstsValue = response.headers.get('strict-transport-security')

    for (const header of requiredHeaders) {
      if (!response.headers.has(header)) failures.push(`${route}: header ausente ${header}`)
    }

    if (response.headers.has('content-security-policy-report-only')) {
      failures.push(`${route}: CSP ainda está em modo Report-Only`)
    }

    if (response.headers.get('access-control-allow-origin') === '*') {
      failures.push(`${route}: CORS curinga não é permitido`)
    }

    if (response.headers.has('x-xss-protection')) {
      failures.push(`${route}: X-XSS-Protection legado ainda está presente`)
    }

    if (response.headers.has('x-powered-by')) {
      failures.push(`${route}: X-Powered-By expõe tecnologia do servidor`)
    }

    validateCsp(response.headers.get('content-security-policy'), route)

    if (route === '/.well-known/security.txt' && response.ok) {
      const body = await response.text()
      for (const field of ['Contact:', 'Expires:', 'Canonical:', 'Preferred-Languages:', 'Policy:']) {
        if (!body.includes(field)) failures.push(`${route}: campo ausente ${field}`)
      }

      const expiresLine = body.split('\n').find((line) => line.startsWith('Expires:'))
      if (expiresLine) {
        const expiresAt = Date.parse(expiresLine.slice('Expires:'.length).trim())
        if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
          failures.push(`${route}: Expires inválido ou vencido`)
        }
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'erro desconhecido'
    failures.push(`${route}: ${message}`)
  }
}

// Evita soft 404: a rota inexistente precisa devolver HTTP 404 real.
try {
  const missing = await fetch(`${baseUrl}/__seo-verificacao-404`, {
    redirect: 'manual',
    headers: monitorHeaders,
    signal: AbortSignal.timeout(15_000),
  })
  if (missing.status !== 404) failures.push(`404: retornou HTTP ${missing.status}`)
} catch (error) {
  failures.push(`404: ${error instanceof Error ? error.message : 'erro desconhecido'}`)
}

try {
  const sw = await fetch(`${baseUrl}/sw.js`, {
    redirect: 'manual',
    headers: monitorHeaders,
    signal: AbortSignal.timeout(15_000),
  })

  if (sw.status !== 200) failures.push(`/sw.js: HTTP ${sw.status}`)
  if (sw.headers.get('service-worker-allowed') !== '/') {
    failures.push('/sw.js: Service-Worker-Allowed deve ser /')
  }

  const cacheControl = sw.headers.get('cache-control') || ''
  if (!cacheControl.includes('no-cache') && !cacheControl.includes('no-store')) {
    failures.push('/sw.js: cache-control deve forçar revalidação do worker')
  }
} catch (error) {
  const message = error instanceof Error ? error.message : 'erro desconhecido'
  failures.push(`/sw.js: ${message}`)
}

failures.push(...await checkLeadOriginBarrier(fetch, { monitorToken, accessClientId, accessClientSecret }))

validateHsts(hstsValue)

if (failures.length) {
  console.error('Healthcheck de produção falhou:')
  for (const failure of failures) console.error(`- ${failure}`)
  process.exitCode = 1
} else {
  if (warnings.length) {
    console.warn('Avisos de endurecimento pendentes (não bloqueantes; defina SECURITY_ENFORCE_HARDENING=1 após aplicar o runbook):')
    for (const warning of warnings) console.warn(`- ${warning}`)
  }
  console.log(
    `Healthcheck de produção passou: ${routes.length} URLs, CSP estrita, headers, security.txt, service worker e duas canaries de origem da API validados.`
  )
}
