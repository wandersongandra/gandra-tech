'use client'

import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'

type TurnstileApi = {
  render: (container: HTMLElement, options: {
    sitekey: string
    action: string
    theme: 'light'
    callback: (token: string) => void
    'expired-callback': () => void
    'error-callback': () => void
  }) => string
  reset: (widgetId: string) => void
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

type Props = {
  siteKey: string
  onToken: (value: string) => void
  resetKey: number
}

export default function TurnstileChallenge({ siteKey, onToken, resetKey }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)
  const onTokenRef = useRef(onToken)
  const mounted = useRef(true)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => { onTokenRef.current = onToken }, [onToken])
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    if (!ready || !container.current || !window.turnstile || widgetId.current !== null) return
    const api = window.turnstile
    let active = true
    try {
      widgetId.current = api.render(container.current, {
        sitekey: siteKey,
        action: 'gandra-lead',
        theme: 'light',
        callback: (token) => { if (active) { setFailed(false); onTokenRef.current(token) } },
        'expired-callback': () => { if (active) onTokenRef.current('') },
        'error-callback': () => { if (active) { setFailed(true); onTokenRef.current('') } },
      })
    } catch {
      onTokenRef.current('')
      queueMicrotask(() => {
        if (active) setFailed(true)
      })
    }
    return () => {
      active = false
      if (widgetId.current !== null) {
        try {
          api.remove(widgetId.current)
        } catch {}
      }
      widgetId.current = null
    }
  }, [ready, siteKey])

  useEffect(() => {
    if (!resetKey || !window.turnstile || widgetId.current === null) return
    onTokenRef.current('')
    setFailed(false)
    window.turnstile.reset(widgetId.current)
  }, [resetKey])

  return (
    <div className="cp-brief__challenge" aria-label="Verificação de segurança">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => { if (mounted.current) setReady(true) }}
        onError={() => { if (mounted.current) setFailed(true) }}
      />
      <div ref={container} />
      {failed && <p className="cp-brief__warning" role="alert">Não foi possível completar a verificação. Você pode tentar novamente ou usar o envio por e-mail.</p>}
    </div>
  )
}
