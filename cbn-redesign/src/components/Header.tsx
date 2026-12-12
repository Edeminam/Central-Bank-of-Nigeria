import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { cbnUrl } from '../data/content'
import { mainNav, type NavFeature, type NavGroup, type NavLeaf, type NavSection } from '../data/navigation'
import { useIndicators } from '../data/useCbnData'
import { ArrowRight, ArrowUpRight, ChevronDown, Close, Menu, Search } from './Icons'
import SearchBox from '../search/SearchBox'

const OPEN_DELAY = 90
const CLOSE_DELAY = 180

/** One menu entry: an internal route, or a page on cbn.gov.ng (opens in a new tab). */
function MenuLink({ item, className, children, onNavigate }: { item: NavLeaf | NavGroup | { to?: string; href?: string; label?: string }; className?: string; children?: ReactNode; onNavigate?: () => void }) {
  const label = children ?? ('label' in item ? item.label : 'title' in item ? item.title : '')
  if (item.to) {
    return (
      <Link to={item.to} className={className} onClick={onNavigate}>
        {label}
      </Link>
    )
  }
  if (item.href) {
    return (
      <a href={cbnUrl(item.href)} className={className + ' is-external'} target="_blank" rel="noopener noreferrer" onClick={onNavigate}>
        {label}
        <ArrowUpRight className="mega__ext" aria-hidden="true" />
        <span className="sr-only"> (opens on cbn.gov.ng)</span>
      </a>
    )
  }
  return <span className={className}>{label}</span>
}

function Group({ group, split, onNavigate }: { group: NavGroup; split?: boolean; onNavigate: () => void }) {
  return (
    <div className={'mega__group' + (split ? ' mega__group--split' : '')}>
      <p className="mega__group-title">
        {group.to || group.href ? <MenuLink item={group} className="mega__group-link" onNavigate={onNavigate}>{group.title}</MenuLink> : group.title}
      </p>
      <ul className="mega__list">
        {group.items.map((it, i) => (
          <li key={it.label + i} style={{ ['--i' as string]: i }}>
            <MenuLink item={it} className="mega__link" onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function Feature({ feature, mpr, onNavigate }: { feature: NavFeature; mpr?: string; onNavigate: () => void }) {
  return (
    <Link to={feature.to} className={`mega__feature mega__feature--${feature.kind}`} onClick={onNavigate}>
      {feature.kind === 'image' && (
        <span className="mega__feature-media"><img src={feature.image} alt="" loading="lazy" decoding="async" /></span>
      )}
      {feature.kind === 'rate' && (
        <span className="mega__feature-rate">{mpr}<small>%</small></span>
      )}
      <span className="mega__feature-title">{feature.title}</span>
      <span className="mega__feature-text">{feature.text}</span>
      <span className="mega__feature-cta">Learn more <ArrowRight /></span>
    </Link>
  )
}

function MegaPanel({ section, id, open, mpr, onNavigate }: { section: NavSection; id: string; open: boolean; mpr?: string; onNavigate: () => void }) {
  return (
    <div id={id} className={'mega' + (open ? ' is-open' : '')} role="region" aria-label={`${section.label} menu`} hidden={!open}>
      <div className="nds-container mega__inner">
        <div className="mega__intro">
          <p className="mega__eyebrow">{section.label}</p>
          <p className="mega__lead">{section.intro}</p>
          {section.landing && (
            <MenuLink item={section.landing} className="mega__landing" onNavigate={onNavigate}>
              {section.landing.label} <ArrowRight />
            </MenuLink>
          )}
          <Feature feature={section.feature} mpr={mpr} onNavigate={onNavigate} />
        </div>
        <Group group={section.primary} split onNavigate={onNavigate} />
        <div className="mega__secondary">
          {section.secondary.map((g) => (
            <Group key={g.title} group={g} onNavigate={onNavigate} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileSection, setMobileSection] = useState<string | null>(null)
  const { pathname } = useLocation()
  const mpr = useIndicators().find((i) => i.key === 'mpr')?.value
  const uid = useId()
  const openTimer = useRef<number | undefined>(undefined)
  const closeTimer = useRef<number | undefined>(undefined)
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({})
  const navRef = useRef<HTMLElement>(null)
  const pinned = useRef(false)
  const searchInput = useRef<HTMLInputElement>(null)

  const closeAll = useCallback(() => {
    window.clearTimeout(openTimer.current)
    window.clearTimeout(closeTimer.current)
    pinned.current = false
    setOpenKey(null)
  }, [])

  // Close everything on navigation
  const [navAt, setNavAt] = useState(pathname)
  if (navAt !== pathname) {
    setNavAt(pathname)
    setOpenKey(null)
    setMobileOpen(false)
    setSearchOpen(false)
  }
  useEffect(() => {
    window.clearTimeout(openTimer.current)
    window.clearTimeout(closeTimer.current)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    document.documentElement.classList.toggle('nav-open', mobileOpen)
    if (!mobileOpen) return
    // Open the menu exactly under the header, whatever height the official strip wraps to,
    // and keep it there when the screen is resized or rotated while the menu is open.
    const header = document.querySelector<HTMLElement>('.site-header')
    if (!header) return
    const place = () => {
      const bottom = header.getBoundingClientRect().bottom
      document.documentElement.style.setProperty('--nav-top', `${Math.round(Math.max(bottom, 0))}px`)
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(header)
    window.addEventListener('resize', place)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [mobileOpen])

  // The phone menu only exists below the desktop breakpoint: close it when the screen grows past it,
  // so it is never left "open" but invisible (which locked scrolling and made the next tap close it).
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1100px)')
    const onChange = () => {
      if (!mq.matches) setMobileOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Escape closes; clicking outside closes
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (openKey) {
        triggers.current[openKey]?.focus()
        closeAll()
      }
      setMobileOpen(false)
      setSearchOpen(false)
    }
    const onDown = (e: globalThis.PointerEvent) => {
      if (openKey && navRef.current && !navRef.current.contains(e.target as Node)) closeAll()
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [openKey, closeAll])

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus()
  }, [searchOpen])

  // Hover intent: a short delay to open, a slightly longer one to close
  // Only a real mouse hovers: touch and pen taps also fire pointerenter, which used to open a panel
  // just before the tap's click toggled it shut again.
  const hoverOpen = (e: PointerEvent<HTMLElement>, key: string) => {
    if (e.pointerType !== 'mouse') return
    window.clearTimeout(closeTimer.current)
    window.clearTimeout(openTimer.current)
    if (openKey === key) return
    const open = () => {
      pinned.current = false
      setOpenKey(key)
    }
    if (openKey) open()
    else openTimer.current = window.setTimeout(open, OPEN_DELAY)
  }
  const hoverClose = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    window.clearTimeout(openTimer.current)
    // A panel opened by a click stays open until a click outside, Escape, or another menu.
    if (pinned.current) return
    closeTimer.current = window.setTimeout(() => setOpenKey(null), CLOSE_DELAY)
  }
  // Click/tap: a panel already open from hovering stays open (and is pinned) instead of closing;
  // a second click on a pinned panel closes it.
  const onTriggerClick = (key: string) => {
    window.clearTimeout(openTimer.current)
    window.clearTimeout(closeTimer.current)
    if (openKey === key && pinned.current) {
      pinned.current = false
      setOpenKey(null)
    } else {
      pinned.current = true
      setOpenKey(key)
    }
  }

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>, key: string) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      pinned.current = true
      setOpenKey(key)
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`#${CSS.escape(`${uid}-${key}`)} a`)?.focus())
    }
  }

  const isActive = (s: NavSection) => s.match.some((m) => pathname === m || pathname.startsWith(m + '/'))

  return (
    <header className={'site-header' + (openKey ? ' has-mega' : '')}>
      <div className="scroll-progress" aria-hidden="true" />
      <div className="official-strip">
        <div className="nds-container official-strip__inner">
          <span className="flag" aria-hidden="true"><i /><i /><i /></span>
          <span>An official website of the Federal Republic of Nigeria</span>
        </div>
      </div>

      <div className="nds-container site-header__bar">
        <Link to="/" className="brand" aria-label="Central Bank of Nigeria home page">
          <img src="/assets/cbn-logo.png" alt="" width="44" height="47" />
          <span className="brand__text">
            <span className="brand__name">Central Bank of Nigeria</span>
            <span className="brand__tag">Promoting confidence in the economy</span>
          </span>
        </Link>

        <nav className="mainnav" aria-label="Main" ref={navRef} onPointerLeave={hoverClose}>
          <ul className="mainnav__list">
            {mainNav.map((item) =>
              item.type === 'link' ? (
                <li key={item.key} className="mainnav__item" onPointerEnter={hoverClose}>
                  <NavLink to={item.to} end={item.to === '/'} className={({ isActive: a }) => 'mainnav__trigger' + (a ? ' is-active' : '')}>
                    {item.label}
                  </NavLink>
                </li>
              ) : (
                <li
                  key={item.key}
                  className="mainnav__item"
                  onPointerEnter={(e) => hoverOpen(e, item.key)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node) && openKey === item.key) closeAll()
                  }}
                >
                  <button
                    ref={(el) => { triggers.current[item.key] = el }}
                    type="button"
                    className={'mainnav__trigger' + (isActive(item) ? ' is-active' : '') + (openKey === item.key ? ' is-open' : '')}
                    aria-expanded={openKey === item.key}
                    aria-controls={`${uid}-${item.key}`}
                    onClick={() => onTriggerClick(item.key)}
                    onKeyDown={(e) => onTriggerKey(e, item.key)}
                  >
                    {item.label}
                    <ChevronDown className="mainnav__chev" />
                  </button>
                  <MegaPanel section={item} id={`${uid}-${item.key}`} open={openKey === item.key} mpr={mpr} onNavigate={closeAll} />
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="site-header__tools">
          <button
            type="button"
            className={'icon-btn' + (searchOpen ? ' is-active' : '')}
            aria-label={searchOpen ? 'Close search' : 'Search this website'}
            aria-expanded={searchOpen}
            aria-controls={`${uid}-search`}
            onClick={() => {
              setMobileOpen(false)
              setSearchOpen((s) => !s)
            }}
          >
            {searchOpen ? <Close /> : <Search />}
          </button>
          <button type="button" className="menu-toggle" aria-expanded={mobileOpen} aria-controls="mobile-nav" onClick={() => {
            setSearchOpen(false)
            setMobileOpen((o) => !o)
          }}>
            {mobileOpen ? <Close /> : <Menu />}
            <span>{mobileOpen ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </div>

      {/* Site search: results come from this website and open on this website */}
      <div id={`${uid}-search`} className={'search-bar' + (searchOpen ? ' is-open' : '')} hidden={!searchOpen}>
        <SearchBox open={searchOpen} inputRef={searchInput} onDone={() => setSearchOpen(false)} />
      </div>

      <div className={'mega-backdrop' + (openKey ? ' is-visible' : '')} aria-hidden="true" onClick={closeAll} />

      {/* Mobile: the same menu as an accordion */}
      <div id="mobile-nav" className={'mobile-nav' + (mobileOpen ? ' is-open' : '')} hidden={!mobileOpen}>
        <nav className="nds-container mnav" aria-label="Main mobile">
          <ul className="mnav__list">
            {mainNav.map((item) =>
              item.type === 'link' ? (
                <li key={item.key}>
                  <NavLink to={item.to} end={item.to === '/'} className="mnav__top">{item.label}</NavLink>
                </li>
              ) : (
                <li key={item.key} className={'mnav__section' + (mobileSection === item.key ? ' is-open' : '')}>
                  <button
                    type="button"
                    className="mnav__top"
                    aria-expanded={mobileSection === item.key}
                    aria-controls={`${uid}-m-${item.key}`}
                    onClick={() => setMobileSection((k) => (k === item.key ? null : item.key))}
                  >
                    {item.label}
                    <ChevronDown className="mnav__chev" />
                  </button>
                  <div id={`${uid}-m-${item.key}`} className="mnav__panel" hidden={mobileSection !== item.key}>
                    <p className="mnav__intro">{item.intro}</p>
                    {[item.primary, ...item.secondary].map((g) => (
                      <div key={g.title} className="mnav__group">
                        <p className="mnav__group-title">{g.title}</p>
                        <ul>
                          {g.items.map((it, i) => (
                            <li key={it.label + i}><MenuLink item={it} className="mnav__link" onNavigate={() => setMobileOpen(false)} /></li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </li>
              ),
            )}
          </ul>
        </nav>
      </div>
    </header>
  )
}
