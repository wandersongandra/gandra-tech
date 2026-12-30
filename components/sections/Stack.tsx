'use client'
import { useEffect, useRef } from 'react'
import { useMotionPrefs } from '@/components/motion/useMotion'
import { withGsap } from '@/lib/gsap'
import { stackGroups, stackItems, stackMarqueeRows } from '@/lib/stack'

const copies = [0, 1] as const
const rows = stackMarqueeRows()

/**
 * Stacks de verdade, logo abaixo da abordagem. Os nomes rodam devagar em
 * duas faixas mono em sentidos opostos; o hover pausa os trilhos e acende
 * o nome em laranja. Com prefers-reduced-motion as faixas ficam paradas e
 * só a primeira sequência de cada uma permanece visível.
 */
export default function Stack() {
  const sectionRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRefs = useRef<Array<HTMLDivElement | null>>([])
  const { ready, reduced } = useMotionPrefs()

  useEffect(() => withGsap(({ gsap, ScrollTrigger }) => {
    const section = sectionRef.current
    const viewport = viewportRef.current
    const tracks = trackRefs.current.filter((track): track is HTMLDivElement => Boolean(track))
    if (!section || !viewport || tracks.length < 2 || !ready || reduced) return

    const tweens = tracks.map((track, index) => {
      if (index === 0) {
        return gsap.to(track, {
          xPercent: -50,
          duration: 58,
          ease: 'none',
          repeat: -1,
        })
      }
      gsap.set(track, { xPercent: -50 })
      return gsap.to(track, {
        xPercent: 0,
        duration: 74,
        ease: 'none',
        repeat: -1,
      })
    })

    let hovered = false
    let focused = false
    let visible = false
    const sync = () => tweens.forEach((tween) => visible && !hovered && !focused ? tween.play() : tween.pause())
    const enter = () => { hovered = true; sync() }
    const leave = () => { hovered = false; sync() }
    const focus = () => { focused = true; sync() }
    const blur = (e: FocusEvent) => {
      focused = viewport.contains(e.relatedTarget as Node | null)
      sync()
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    tweens.forEach((tween) => tween.pause())
    visibility.observe(section)
    viewport.addEventListener('mouseenter', enter)
    viewport.addEventListener('mouseleave', leave)
    viewport.addEventListener('focusin', focus)
    viewport.addEventListener('focusout', blur)

    const settle = tweens.map((tween) => gsap.quickTo(tween, 'timeScale', { duration: 0.9, ease: 'power3.out' }))
    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        if (hovered) return
        const boost = Math.min(Math.abs(self.getVelocity()) / 420, 2.4)
        tweens.forEach((tween, index) => {
          tween.timeScale(1 + boost)
          settle[index](1, 1 + boost)
        })
      },
    })

    return () => {
      visibility.disconnect()
      st.kill()
      settle.forEach((fn) => fn.tween.kill())
      tweens.forEach((tween) => tween.kill())
      viewport.removeEventListener('mouseenter', enter)
      viewport.removeEventListener('mouseleave', leave)
      viewport.removeEventListener('focusin', focus)
      viewport.removeEventListener('focusout', blur)
    }
  }), [ready, reduced])

  return (
    <section ref={sectionRef} className="m-stack" aria-labelledby="stack-title">
      <div className="m-shell">
        <div className="m-section-head mono">
          <span>(04) Stack</span>
          <span>Só o que já usei nos projetos</span>
          <span aria-hidden="true">{String(stackItems.length).padStart(2, '0')} tecnologias</span>
        </div>
        <h2 id="stack-title" className="m-display m-stack__title">
          As tecnologias com que <em className="m-italic">eu construo.</em>
        </h2>
        <ul className="m-stack__index">
          {stackGroups.map((group) => (
            <li key={group.id} className="m-stack__group">
              <span className="m-stack__group-label mono">{group.label}</span>
              <span className="m-stack__group-items mono">{group.items.join(' · ')}</span>
            </li>
          ))}
        </ul>
      </div>
      <div ref={viewportRef} className="m-stack__bands">
        {rows.map((row, rowIndex) => (
          <div className="m-stack__viewport" key={rowIndex}>
            <div
              className="m-stack__track"
              ref={(node) => {
                trackRefs.current[rowIndex] = node
              }}
            >
              {copies.map((copy) => (
                <ul className="m-stack__rail" key={copy} aria-hidden="true">
                  {row.map((name) => (
                    <li key={`${rowIndex}-${copy}-${name}`} className="m-stack__item mono">
                      <span className="m-stack__name">{name}</span>
                      <span className="m-stack__sep" aria-hidden="true">/</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
