'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { decorativeEffectsStart } from '@/lib/motion-budget'
import { loadGsap } from '@/lib/gsap'
import { scrollToSection } from '@/lib/scroll'

/**
 * Liga a camada surreal (components/surreal/engine.ts) só depois do `load`
 * e de um momento ocioso — ou na primeira interação, o que vier antes. O
 * módulo é um chunk separado: não entra no JS inicial nem disputa o LCP.
 * Com prefers-reduced-motion nada disso carrega; o tom do papel pela hora
 * do dia vale para todos (é só cor, sem movimento).
 */
export default function SurrealLoader() {
  const pathname = usePathname()

  useEffect(() => {
    let cancelled = false
    const bag: Array<() => void> = []
    const keep = (off: () => void) => {
      if (cancelled) {
        off()
        return
      }
      bag.push(off)
    }
    let idle = 0
    let started = false
    let pendingPulse = false
    const rememberPulse = () => { pendingPulse = true }
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      window.addEventListener('gt:wordmark-pulse', rememberPulse)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    // O conteúdo e a navegação continuam disponíveis sem a camada decorativa.
    const loading = decorativeEffectsStart({ reduced, fine, saveData: connection?.saveData === true })

    const syncAfterFolio = () => {
      const refresh = () => {
        if (cancelled) return
        void loadGsap().then(({ ScrollTrigger }) => {
          if (cancelled) return
          ScrollTrigger.refresh()
          window.__lenis?.resize?.()
          const hash = window.location.hash
          if (hash.length > 1) scrollToSection(hash, { immediate: true })
          window.dispatchEvent(new Event('gt:folio-ready'))
        }).catch(() => { window.__lenis?.resize?.() })
      }
      refresh()
      if (document.fonts?.status === 'loading') void document.fonts.ready.then(refresh)
    }

    const start = () => {
      removeTriggers()
      // Uma interação antes do ocioso (toque durante o carregamento) e o
      // próprio ocioso chamavam start duas vezes: duas camadas de manchas,
      // dois pincéis e um engine que nunca era desmontado.
      if (cancelled || started) return
      started = true
      cancelIdle()
      import('./engine').then((engine) => {
        if (cancelled) return
        engine.paperHour()
        // fase 5: o fólio monta também com reduced-motion (versões paradas)
        const folio = (then: (off: () => void) => void) =>
          import('./folio').then((m) => {
            if (cancelled) return
            then(m.mountFolio({ fine, reduced }))
          })
        if (reduced) {
          folio((off) => {
            keep(off)
            document.documentElement.dataset.folio = 'on'
            syncAfterFolio()
          })
          return
        }
        // espera a cortina/entrada do hero assentarem antes de mexer no DOM
        const offEngine = engine.mount({ fine })
        keep(offEngine)
        document.documentElement.dataset.surreal = 'on'
        window.removeEventListener('gt:wordmark-pulse', rememberPulse)
        if (pendingPulse) {
          pendingPulse = false
          document.querySelector('.m-hero__mark .kinetic')?.dispatchEvent(new CustomEvent('gt:wordmark-pulse', { bubbles: true }))
        }
        // Fluido de tinta no hero (home): chunk separado.
        // A mancha automática após 8 segundos faz parte do efeito e deve ser preservada.
        let cancelFluidSchedule = () => {}
        if (pathname === '/' || pathname === '') {
          const hero = document.querySelector('.m-hero')
          const onHero = () => bootFluid()
          cancelFluidSchedule = () => {
            window.clearTimeout(fluidTimer)
            hero?.removeEventListener('pointerdown', onHero)
            hero?.removeEventListener('pointermove', onHero)
          }
          keep(cancelFluidSchedule)
          let fluidStarted = false
          let fluidTimer = 0
          const bootFluid = () => {
            if (cancelled || fluidStarted) return
            fluidStarted = true
            cancelFluidSchedule()
            import('./fluid/mount').then((fluid) => {
              if (cancelled) return
              keep(fluid.mountFluid({ fine }))
            })
          }
          hero?.addEventListener('pointerdown', onHero, { once: true, passive: true })
          hero?.addEventListener('pointermove', onHero, { once: true, passive: true })
          fluidTimer = window.setTimeout(bootFluid, 8000)
        }
        // fase 4: a prensa (meio-tom, rolo, pincel, som, modo tinta)
        import('./press').then((press) => {
          if (cancelled) return
          keep(press.mountPress())
          document.documentElement.dataset.press = 'on'
          folio((offFolio) => {
            keep(offFolio)
            document.documentElement.dataset.folio = 'on'
            syncAfterFolio()
          })
        })
      })
    }
    const cancelIdle = () => {
      if (!idle) return
      const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback
      if (cic) cic(idle)
      else clearTimeout(idle)
      idle = 0
    }
    const schedule = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
      if (ric) idle = ric(start, { timeout: 2500 })
      else idle = window.setTimeout(start, 900)
    }
    const triggers = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const
    const removeTriggers = () => {
      triggers.forEach((t) => window.removeEventListener(t, start))
      window.removeEventListener('load', schedule)
    }
    triggers.forEach((t) => window.addEventListener(t, start, { once: true, passive: true }))
    // no 404 os dígitos caem já na chegada: a tinta precisa estar pronta
    if (document.querySelector('.nf-play')) start()
    else if (loading === 'idle' || loading === 'static') {
      if (document.readyState === 'complete') schedule()
      else window.addEventListener('load', schedule, { once: true })
    }

    return () => {
      cancelled = true
      window.removeEventListener('gt:wordmark-pulse', rememberPulse)
      removeTriggers()
      cancelIdle()
      while (bag.length) bag.pop()?.()
      delete document.documentElement.dataset.surreal
      delete document.documentElement.dataset.press
      delete document.documentElement.dataset.folio
      delete document.documentElement.dataset.fluid
    }
  }, [pathname])

  return null
}
