'use client'
import { useRef, useEffect } from 'react'
import { createFixedStep, FRAME_MS } from '@/lib/fixed-step'

/**
 * Playground do 404: os dígitos caem do céu, quicam no chão e fogem do
 * cursor. Física simples por frame — gravidade, amortecimento e repulsão.
 */
export default function NotFoundLetters() {
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const els = Array.from(box.querySelectorAll<HTMLElement>('[data-letter]'))
    if (!els.length) return

    const mouse = { x: -9999, y: -9999 }
    let raf = 0
    let sleeping = false
    const sizes = els.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }))
    let boxW = box.clientWidth
    let boxH = box.clientHeight

    const measure = () => {
      boxW = box.clientWidth
      boxH = box.clientHeight
      els.forEach((el, i) => {
        sizes[i] = { w: el.offsetWidth, h: el.offsetHeight }
      })
    }

    const wake = () => {
      if (!sleeping && raf) return
      sleeping = false
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
      wake()
    }
    const onLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }
    // no toque, o dedo empurra os dígitos (pointerdown + arrasto)
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') onLeave()
    }
    const onResize = () => {
      measure()
      wake()
    }
    box.addEventListener('pointermove', onMove)
    box.addEventListener('pointerdown', onMove)
    box.addEventListener('pointerup', onUp)
    box.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', onResize)

    const bodies = els.map((el, i) => ({
      el,
      x: (i + 0.5) * (boxW / els.length) - sizes[i].w / 2 + (Math.random() * 60 - 30),
      y: -220 - i * 180,
      vx: 0,
      vy: 0,
      r: 0,
      vr: (Math.random() - 0.5) * 4,
      previous: { x: 0, y: 0, r: 0 },
    }))

    for (const b of bodies) b.previous = { x: b.x, y: b.y, r: b.r }
    const step = createFixedStep()
    let last = 0
    function tick(now: number) {
      raf = 0
      const elapsed = last ? now - last : FRAME_MS
      last = now
      let energy = 0
      let updated = false
      const alpha = step(elapsed, () => {
      updated = true
      const floor = boxH - sizes[0].h
      energy = 0
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i]
        const size = sizes[i]
        b.previous = { x: b.x, y: b.y, r: b.r }
        b.vy += 0.5

        // Repulsão do cursor num raio de 150px.
        const cx = b.x + size.w / 2
        const cy = b.y + size.h / 2
        const dx = cx - mouse.x
        const dy = cy - mouse.y
        const d2 = dx * dx + dy * dy
        if (d2 < 22500) {
          const d = Math.sqrt(d2) || 1
          const f = ((150 - d) / 150) * 2.2
          b.vx += (dx / d) * f
          b.vy += (dy / d) * f
          b.vr += (Math.random() - 0.5) * 0.8
        }

        b.vx *= 0.985
        b.vr *= 0.96
        b.x += b.vx
        b.y += b.vy
        b.r += b.vr

        // Chão e paredes com quique amortecido.
        if (b.y > floor) {
          b.y = floor
          b.vy *= -0.55
          b.vx *= 0.9
          if (Math.abs(b.vy) < 1) b.vy = 0
        }
        const maxX = boxW - size.w
        if (b.x < 0) {
          b.x = 0
          b.vx *= -0.6
        } else if (b.x > maxX) {
          b.x = maxX
          b.vx *= -0.6
        }

        energy += Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vr)
      }
      })
      const settled = updated && energy < 0.05 && mouse.x < -9000
      for (const b of bodies) {
        const a = settled ? 1 : alpha
        const x = b.previous.x + (b.x - b.previous.x) * a
        const y = b.previous.y + (b.y - b.previous.y) * a
        const r = b.previous.r + (b.r - b.previous.r) * a
        b.el.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg)`
      }
      if (settled) {
        last = 0
        sleeping = true
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      box.removeEventListener('pointermove', onMove)
      box.removeEventListener('pointerdown', onMove)
      box.removeEventListener('pointerup', onUp)
      box.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <div ref={boxRef} className="nf-play" aria-hidden="true">
      <span data-letter className="nf-play__letter">4</span>
      <span data-letter className="nf-play__letter">0</span>
      <span data-letter className="nf-play__letter">4</span>
    </div>
  )
}
