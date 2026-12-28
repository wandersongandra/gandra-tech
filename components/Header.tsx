'use client'
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { scrollToSection } from '@/lib/scroll'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

export default function Header() {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const mobileMenuRef = useRef<HTMLDialogElement>(null)
  const mobileMenuPanelRef = useRef<HTMLElement>(null)
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false)
    window.setTimeout(() => menuButtonRef.current?.focus(), 0)
  }, [])

  const handleWorksClick = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
    if (isHome) {
      event.preventDefault()
      scrollToSection('#trabalhos')
    }
    closeMenu()
  }, [closeMenu, isHome])

  // Cabeçalho "Matéria": esconde ao descer, volta ao subir, ganha fundo
  // depois do topo e mostra uma linha fina de progresso de leitura.
  // Só transform/opacity — nada de layout.
  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    let raf = 0
    let lastY = window.scrollY
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      raf = 0
      const y = window.scrollY
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      header.style.setProperty('--progress', (y / max).toFixed(4))
      header.classList.toggle('is-scrolled', y > 24)
      const goingDown = y > lastY + 4
      const goingUp = y < lastY - 4
      // No celular o cabeçalho fica sempre à mão (o menu é a navegação).
      const canHide = window.innerWidth >= 768 && !reduceMotion.matches
      if (goingDown && y > 320 && canHide) header.classList.add('is-hidden')
      else if (goingUp || y < 320) header.classList.remove('is-hidden')
      if (goingDown || goingUp) lastY = y
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    // Foco por teclado nunca fica escondido.
    const onFocus = () => header.classList.remove('is-hidden')
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    header.addEventListener('focusin', onFocus)
    return () => {
      window.removeEventListener('scroll', onScroll)
      header.removeEventListener('focusin', onFocus)
      cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return

    // Trava no <html>, não no <body>: com html { overflow-x: clip } o
    // overflow do body não sobe para a viewport — o body virava um
    // container de rolagem, o header sticky "grudava" no topo do documento e
    // fechar o menu com o foco no botão jogava a página para o topo.
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    root.classList.add('is-menu-open')
    const focusTimer = window.setTimeout(() => firstMenuLinkRef.current?.focus(), 0)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeMenu()
        return
      }

      if (event.key !== 'Tab') return

      const panel = mobileMenuPanelRef.current
      if (!panel) return

      // o botão de fechar faz parte do ciclo de foco (fica fora do painel)
      const toggle = menuButtonRef.current
      const focusable = [
        ...(toggle ? [toggle] : []),
        ...Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)),
      ].filter((element) => element.getClientRects().length > 0)
      if (!focusable.length) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      const inside = !!active && focusable.includes(active as HTMLElement)

      if (event.shiftKey && (active === first || !inside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKeyDown)
      root.style.overflow = previousOverflow
      root.classList.remove('is-menu-open')
    }
  }, [closeMenu, isMenuOpen])

  useEffect(() => {
    if (!isMenuOpen) return
    const menu = mobileMenuRef.current
    if (!menu) return
    const handleBackdropClick = (event: globalThis.MouseEvent) => {
      if (event.target === menu) closeMenu()
    }
    menu.addEventListener('click', handleBackdropClick)
    return () => menu.removeEventListener('click', handleBackdropClick)
  }, [closeMenu, isMenuOpen])

  const handleMenuToggle = () => {
    if (isMenuOpen) {
      closeMenu()
      return
    }
    setIsMenuOpen(true)
  }

  const handleMenuLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    handleWorksClick(event)
  }

  return (
    <header ref={headerRef} className="site-header m-header">
      <span className="m-header__progress" aria-hidden="true" />
      <Link href="/" prefetch={false} className="site-header__logo">
        <span className="site-header__logo-mark" aria-hidden="true">G</span>
        <span className="site-header__logo-text">Gandra Tech</span>
      </Link>
      <nav className="site-header__nav" aria-label="Navegação principal">
        <Link href="/servicos" prefetch={false} className="site-header__link">
          Serviços
        </Link>
        <Link href="/precos" prefetch={false} className="site-header__link">
          Preços
        </Link>
        {isHome ? (
          <a href="#trabalhos" onClick={(event) => { event.preventDefault(); scrollToSection('#trabalhos') }} className="site-header__link">
            Trabalhos
          </a>
        ) : (
          <Link href="/#trabalhos" prefetch={false} className="site-header__link">
            Trabalhos
          </Link>
        )}
        <Link href="/contato" prefetch={false} className="site-header__link">
          Contato
        </Link>
      </nav>
      <Link href="/contato#orcamento" prefetch={false} className="m-header__cta">
        <span className="m-header__cta-dot" aria-hidden="true" />
        Iniciar projeto
      </Link>
      <button
        ref={menuButtonRef}
        type="button"
        className="site-header__menu-toggle"
        aria-label={isMenuOpen ? 'Fechar menu' : 'Abrir menu'}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-menu"
        onClick={handleMenuToggle}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>

      {isMenuOpen && (
        <dialog
          open
          ref={mobileMenuRef}
          className="mobile-menu"
          aria-label="Menu principal"
        >
          <nav
            ref={mobileMenuPanelRef}
            id="mobile-menu"
            className="mobile-menu__panel"
            aria-label="Navegação mobile"
          >
            <Link
              ref={firstMenuLinkRef}
              href="/"
              prefetch={false}
              className="mobile-menu__link"
              onClick={closeMenu}
            >
              Início
            </Link>
            <Link href="/servicos" prefetch={false} className="mobile-menu__link" onClick={closeMenu}>
              Serviços
            </Link>
            <Link href="/precos" prefetch={false} className="mobile-menu__link" onClick={closeMenu}>
              Preços
            </Link>
            <Link
              href={isHome ? '#trabalhos' : '/#trabalhos'}
              prefetch={false}
              className="mobile-menu__link"
              onClick={handleMenuLinkClick}
            >
              Trabalhos
            </Link>
            <Link href="/contato" prefetch={false} className="mobile-menu__link" onClick={closeMenu}>
              Contato
            </Link>
          </nav>
        </dialog>
      )}
    </header>
  )
}
