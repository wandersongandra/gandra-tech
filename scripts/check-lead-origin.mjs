// Canary de segurança não destrutiva: corpo vazio e nenhuma credencial de
// Turnstile. Nunca envia um orçamento nem consome a API do provedor de e-mail.
// O hostname pages.dev não herda o WAF da zona gandra.tech; por isso testamos
// também um Origin falsificado aparentemente legítimo nesse hostname.
const originCases = [
  {
    label: 'gandra.tech/api/lead: Origin externo',
    url: 'https://gandra.tech/api/lead',
    origin: 'https://origem-nao-autorizada.invalid',
    surface: 'apex',
  },
  {
    label: 'gandra-tech.pages.dev/api/lead: Origin falsificado',
    url: 'https://gandra-tech.pages.dev/api/lead',
    origin: 'https://gandra.tech',
    surface: 'pages',
  },
]

// Status de redirecionamento que o Cloudflare Access usa para mandar um cliente
// não autenticado ao login. Um redirect assim no pages.dev é, por si, barreira
// de origem válida (o hostname cru não está publicamente acessível).
const redirectStatuses = new Set([301, 302, 303, 307, 308])
const accessLoginPattern = /cloudflareaccess\.com|\/cdn-cgi\/access\//i

// `options` carrega a autenticação first-party do monitor para que Bot Fight
// Mode/SBFM (apex) e Cloudflare Access (pages.dev) não mascarem a resposta real
// da Function. Sem credenciais, o comportamento é idêntico ao anterior, com um
// único alívio: um redirect do Access no pages.dev conta como barreira.
export async function checkLeadOriginBarrier(fetchImpl = fetch, options = {}) {
  const { monitorToken, accessClientId, accessClientSecret } = options
  const failures = []
  for (const { label, url, origin, surface } of originCases) {
    const headers = { Origin: origin, 'Content-Type': 'application/json' }
    if (surface === 'apex' && monitorToken) headers['X-Monitor-Token'] = monitorToken
    if (surface === 'pages' && accessClientId && accessClientSecret) {
      headers['CF-Access-Client-Id'] = accessClientId
      headers['CF-Access-Client-Secret'] = accessClientSecret
    }

    try {
      const response = await fetchImpl(url, {
        method: 'POST',
        redirect: 'manual',
        headers,
        body: '{}',
        signal: AbortSignal.timeout(15_000),
      })

      // pages.dev protegido pelo Access sem service token: o redirect para o
      // login já prova que a origem crua não está exposta. Nada mais a validar.
      if (surface === 'pages' && !accessClientId && redirectStatuses.has(response.status)) {
        if (accessLoginPattern.test(response.headers.get('location') || '')) continue
      }

      const expected = new Map([[403, 'forbidden_origin'], [503, 'temporarily_unavailable']])
      if (!expected.has(response.status)) {
        failures.push(`${label}: bloqueio retornou HTTP ${response.status}`)
      }
      if (!(response.headers.get('content-type') || '').startsWith('application/json')) {
        failures.push(`${label}: resposta da Function não é JSON`)
      } else {
        const body = await response.json().catch(() => null)
        if (body?.code !== expected.get(response.status)) {
          failures.push(`${label}: resposta não confirmou bloqueio seguro da origem`)
        }
      }
      if (response.headers.get('cache-control') !== 'no-store') {
        failures.push(`${label}: resposta sensível sem Cache-Control: no-store`)
      }
      if (response.headers.get('x-content-type-options') !== 'nosniff') {
        failures.push(`${label}: resposta sem X-Content-Type-Options: nosniff`)
      }
    } catch (error) {
      failures.push(`${label}: ${error instanceof Error ? error.message : 'erro desconhecido'}`)
    }
  }
  return failures
}
