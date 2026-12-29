/**
 * Cloudflare Pages Function: POST /api/lead
 *
 * Não grava currículos, contatos nem mensagens em banco. Exige Turnstile e
 * credenciais do Resend antes de aceitar um pedido.
 * O envio usa somente o destinatário fixo da Gandra Tecnologia.
 */
import { siteCatalog } from '../../lib/site-catalog.ts'

type LeadEnv = {
  LEADS_API_ENABLED?: string
  LEADS_ALLOWED_ORIGIN?: string
  LEADS_FROM_EMAIL?: string
  RESEND_API_KEY?: string
  TURNSTILE_SECRET_KEY?: string
}

type LeadContext = { request: Request; env: LeadEnv }

const DESTINATION = 'contato.gandratech@gmail.com'
const BODY_LIMIT = 4096
const RATE_WINDOW_MS = 10_000
const RATE_MAX = 5
const ALLOWED_KEYS = new Set([
  'name',
  'contact',
  'project',
  'serviceSlug',
  'referenceSlug',
  'token',
  'website',
  'consent',
])
const ALLOWED_SERVICES = new Map(siteCatalog.services.map((service) => [service.slug, service.title]))
const ALLOWED_REFERENCES = new Map(siteCatalog.projects.map((project) => [project.slug, project.name]))
const rateHits = new Map<string, number[]>()

function json(status: number, code: string, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify({ code }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'X-Frame-Options': 'DENY',
      ...extraHeaders,
    },
  })
}

function clientIp(request: Request) {
  return request.headers.get('CF-Connecting-IP')?.trim() || 'unknown'
}

function rateLimited(ip: string) {
  const now = Date.now()
  const recent = (rateHits.get(ip) ?? []).filter((stamp) => now - stamp < RATE_WINDOW_MS)
  if (recent.length >= RATE_MAX) {
    rateHits.set(ip, recent)
    return true
  }
  recent.push(now)
  rateHits.set(ip, recent)
  if (rateHits.size > 5_000) {
    for (const [key, stamps] of rateHits) {
      if (!stamps.some((stamp) => now - stamp < RATE_WINDOW_MS)) rateHits.delete(key)
    }
  }
  return false
}

async function readLimitedJson(request: Request): Promise<unknown | null> {
  if (Number(request.headers.get('content-length') ?? 0) > BODY_LIMIT) return null
  const reader = request.body?.getReader()
  if (!reader) return null
  const chunks: Uint8Array[] = []
  let total = 0

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > BODY_LIMIT) {
        await reader.cancel()
        return null
      }
      chunks.push(value)
    }
    const bytes = new Uint8Array(total)
    let offset = 0
    for (const chunk of chunks) {
      bytes.set(chunk, offset)
      offset += chunk.byteLength
    }
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as unknown
  } catch {
    return null
  }
}

type LeadPayload = {
  name: string
  contact: string
  project: string
  serviceSlug: string
  referenceSlug: string
  token: string
}

function hasForbiddenControlChars(value: string, allowNewlines: boolean) {
  for (const char of value) {
    const code = char.charCodeAt(0)
    if (code === 0) return true
    if (code < 32 && !(allowNewlines && (char === '\n' || char === '\t'))) return true
    if (code === 127) return true
  }
  return false
}

function parseLead(input: unknown): LeadPayload | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const obj = input as Record<string, unknown>
  if (Object.keys(obj).some((key) => !ALLOWED_KEYS.has(key))) return null
  if (obj.website !== '' || obj.consent !== true) return null
  const { name, contact, project, serviceSlug, token } = obj
  if ([name, contact, project, serviceSlug, token].some((item) => typeof item !== 'string')) return null
  if (obj.referenceSlug !== undefined && typeof obj.referenceSlug !== 'string') return null

  const result = {
    name: (name as string).trim(),
    contact: (contact as string).trim(),
    project: (project as string).trim(),
    serviceSlug: (serviceSlug as string).trim(),
    referenceSlug: (obj.referenceSlug as string | undefined)?.trim() ?? '',
    token: (token as string).trim(),
  }

  if (result.name.length < 2 || result.name.length > 90 || hasForbiddenControlChars(result.name, false)) return null
  if (result.contact.length < 7 || result.contact.length > 120 || hasForbiddenControlChars(result.contact, false)) return null
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.contact)
  const digitCount = result.contact.replace(/\D/g, '').length
  if (!validEmail && (digitCount < 10 || digitCount > 15)) return null
  if (result.project.length < 15 || result.project.length > 600 || hasForbiddenControlChars(result.project, true)) return null
  if (result.serviceSlug && !ALLOWED_SERVICES.has(result.serviceSlug)) return null
  if (result.referenceSlug && !ALLOWED_REFERENCES.has(result.referenceSlug)) return null
  if (!result.token || result.token.length > 2048) return null

  return result
}

function configured(env: LeadEnv) {
  return Boolean(
    env.LEADS_API_ENABLED === '1' &&
    env.TURNSTILE_SECRET_KEY &&
    /^re_[\w-]{8,}$/.test(env.RESEND_API_KEY ?? '') &&
    /^[^@\s]+@(?:[a-z\d-]+\.)*gandra\.tech$/i.test(env.LEADS_FROM_EMAIL ?? ''),
  )
}

async function validateTurnstile(token: string, env: LeadEnv, origin: string, request: Request) {
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token,
      remoteip: request.headers.get('CF-Connecting-IP') ?? undefined,
    }),
    signal: AbortSignal.timeout(8_000),
  })
  if (!response.ok) return false
  const proof = (await response.json()) as { success?: boolean; hostname?: string; action?: string }
  return proof.success === true &&
    proof.hostname === new URL(origin).hostname &&
    proof.action === 'gandra-lead'
}

async function sendLead(payload: LeadPayload, env: LeadEnv) {
  const service = ALLOWED_SERVICES.get(payload.serviceSlug) ?? 'A definir'
  const reference = ALLOWED_REFERENCES.get(payload.referenceSlug)
  // O remetente é um subdomínio verificado da Gandra. Respostas ao e-mail
  // comercial são direcionadas ao interessado, sem falsificar o remetente.
  const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.contact) ? payload.contact : null
  const text = [
    'Novo pedido de orçamento recebido no gandra.tech.',
    '',
    `Nome: ${payload.name}`,
    `Contato para retorno: ${payload.contact}`,
    `Serviço: ${service}`,
    ...(reference ? [`Case de referência: ${reference} (gandra.tech/trabalhos/${payload.referenceSlug})`] : []),
    '',
    'Resumo do projeto:',
    payload.project,
  ].join('\n')

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.LEADS_FROM_EMAIL,
      to: [DESTINATION],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject: `Novo orçamento no site: ${service}`,
      text,
    }),
    signal: AbortSignal.timeout(8_000),
  })
  if (!response.ok) return false
  const result = (await response.json()) as { id?: unknown }
  // O ID confirma apenas que o Resend aceitou a mensagem na fila, não que
  // o destinatário já a recebeu. Bounces precisam de verificação operacional.
  return typeof result.id === 'string' &&
    /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i.test(result.id)
}

export async function onRequestPost({ request, env }: LeadContext): Promise<Response> {
  // Mesmo que a Function seja publicada antes do painel estar configurado,
  // nunca aceita pedidos silenciosamente nem expõe segredos ao frontend.
  if (!configured(env)) return json(503, 'temporarily_unavailable')
  const origin = env.LEADS_ALLOWED_ORIGIN || 'https://gandra.tech'
  // Origin é um cabeçalho controlável por clientes HTTP. A URL efetivamente
  // atendida também deve pertencer ao domínio autorizado para impedir que
  // o hostname *.pages.dev contorne o WAF/rate limiting da zona gandra.tech.
  if (request.headers.get('origin') !== origin || new URL(request.url).origin !== origin) {
    return json(403, 'forbidden_origin')
  }
  if (rateLimited(clientIp(request))) {
    return json(429, 'rate_limited', { 'Retry-After': '10' })
  }
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return json(415, 'unsupported_media_type')
  }

  const payload = parseLead(await readLimitedJson(request))
  if (!payload) return json(400, 'invalid_payload')

  try {
    if (!(await validateTurnstile(payload.token, env, origin, request))) {
      return json(403, 'invalid_challenge')
    }
  } catch {
    return json(503, 'challenge_unavailable')
  }

  try {
    if (!(await sendLead(payload, env))) return json(502, 'delivery_failed')
    return json(202, 'accepted')
  } catch {
    return json(502, 'delivery_failed')
  }
}

export async function onRequest({ request, env }: LeadContext): Promise<Response> {
  if (request.method === 'POST') return onRequestPost({ request, env })
  return json(405, 'method_not_allowed', { Allow: 'POST' })
}
