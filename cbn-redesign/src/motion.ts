import { useEffect } from 'react'

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Elements that fade/slide in as they enter the viewport: no markup changes needed. */
const REVEAL_SELECTOR = [
  '.section__head', '.two-col > *', '.journey-split__intro > *', '.mini-timeline > li',
  '.doc-list > li', '.mandate-card', '.video-grid > li', '.service-grid > li',
  '.timeline__item', '.naira-card', '.naira-gallery__head', '.feature-image', '.contact-card', '.link-columns > div',
  '.stat', '.history-list > li', '.care-list > li', '.rates-table tbody tr', '.leader',
  '.side-card', '.about-fact', '.governor__portrait', '.governor__text', '.mvv-block', '.impact__item', '.en > section', '.en-step', '.en-role', '.section > .nds-container > .section__title', '.section > .nds-container > .eyebrow',
].join(',')

/**
 * Site-wide motion: scroll-reveal with sibling stagger, reading-progress bar,
 * hero parallax, cursor spotlight on cards and 3D tilt on banknotes.
 * Re-scans the DOM on route change and whenever content is added (tabs, live data).
 */
export function useSiteMotion(routeKey: string) {
  // Scroll reveal
  useEffect(() => {
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    const scan = () => {
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((el) => {
        if (el.classList.contains('is-in')) return
        if (!el.dataset.reveal) {
          el.dataset.reveal = '1'
          const idx = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0
          el.style.setProperty('--d', `${Math.min(idx, 8) * 70}ms`)
          el.classList.add('reveal')
        }
        // Always (re)observe: React StrictMode runs this effect twice, and the
        // first observer is disconnected: skipping here would hide content forever.
        io.observe(el)
      })
    }
    scan()
    const mo = new MutationObserver(() => scan())
    mo.observe(document.getElementById('main') ?? document.body, { childList: true, subtree: true })

    // Safety net: never leave content hidden. Anything already on or above
    // the screen after a moment is shown, whatever the observer did.
    const failsafe = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>('.reveal:not(.is-in)').forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in')
      })
    }, 1200)
    return () => {
      clearTimeout(failsafe)
      io.disconnect()
      mo.disconnect()
    }
  }, [routeKey])

  // Progress bar + hero parallax (one rAF-throttled listener)
  useEffect(() => {
    const root = document.documentElement
    let ticking = false
    const update = () => {
      ticking = false
      const max = root.scrollHeight - window.innerHeight
      root.style.setProperty('--scroll-progress', String(max > 0 ? window.scrollY / max : 0))
      root.classList.toggle('is-scrolled', window.scrollY > 8)
      if (!prefersReducedMotion()) {
        const bg = document.querySelector<HTMLElement>('.hero__bg')
        if (bg && window.scrollY < window.innerHeight * 1.2) bg.style.translate = `0 ${window.scrollY * 0.25}px`
      }
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [routeKey])

  // Pointer effects: spotlight follows the cursor; banknotes tilt in 3D
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(hover: hover)').matches) return
    const onMove = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null
      const spot = t?.closest<HTMLElement>('.mandate-card, .service, .contact-card, .doc-list__item, .indicator')
      if (spot) {
        const r = spot.getBoundingClientRect()
        spot.style.setProperty('--mx', `${e.clientX - r.left}px`)
        spot.style.setProperty('--my', `${e.clientY - r.top}px`)
      }
      const tilt = t?.closest<HTMLElement>('.note')
      if (tilt) {
        const r = tilt.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width - 0.5
        const py = (e.clientY - r.top) / r.height - 0.5
        tilt.style.setProperty('--ry', `${px * 12}deg`)
        tilt.style.setProperty('--rx', `${-py * 12}deg`)
        tilt.style.setProperty('--gx', `${(px + 0.5) * 100}%`)
      }
    }
    const onOut = (e: PointerEvent) => {
      const tilt = (e.target as HTMLElement | null)?.closest<HTMLElement>('.note')
      if (tilt && !tilt.contains(e.relatedTarget as Node)) {
        tilt.style.setProperty('--rx', '0deg')
        tilt.style.setProperty('--ry', '0deg')
      }
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerout', onOut, { passive: true })
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerout', onOut)
    }
  }, [])
}
