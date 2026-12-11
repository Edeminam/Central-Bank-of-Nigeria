import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cbnUrl } from '../../data/content'
import { mainNav, type NavGroup, type NavLeaf, type NavSection } from '../../data/navigation'
import { ArrowLeft, ArrowRight, ArrowUpRight } from '../Icons'

/**
 * The section layout shared by every page in the main menu: the section's pages down the
 * left (a fold-out button on small screens), the page in the middle, Previous / Next below.
 */

/** Where a route sits in the menu, preferring the given section when a page is listed twice. */
export function locateRoute(route: string, sectionKey?: string) {
  const sections = mainNav.filter((i): i is { type: 'menu' } & NavSection => i.type === 'menu')
  const own = sections.find((s) => s.key === sectionKey)
  const order = own ? [own, ...sections.filter((s) => s !== own)] : sections
  for (const s of order) {
    for (const g of [s.primary, ...s.secondary]) {
      if (g.items.some((i) => i.to === route)) return { section: s, group: g }
    }
  }
  return own ? { section: own, group: own.primary } : null
}

export function SideLink({ item, active }: { item: NavLeaf; active: boolean }) {
  if (item.to) {
    return (
      <Link to={item.to} className={'side-nav__link' + (active ? ' is-active' : '')} aria-current={active ? 'page' : undefined}>
        {item.label}
      </Link>
    )
  }
  return (
    <a href={cbnUrl(item.href || '/')} className="side-nav__link" target="_blank" rel="noopener noreferrer">
      {item.label} <ArrowUpRight className="side-nav__ext" />
      <span className="sr-only"> (opens on cbn.gov.ng)</span>
    </a>
  )
}

export function SideNav({ section, group, route }: { section: NavSection; group: NavGroup; route: string }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  const others = [section.primary, ...section.secondary].filter((g) => g !== group)
  const firstLink = (g: NavGroup) => g.items.find((i) => i.to)?.to
  const unique = (items: NavLeaf[]) => items.filter((it, i, a) => a.findIndex((x) => (x.to ?? x.href) === (it.to ?? it.href)) === i)
  return (
    <nav className={'side-nav' + (open ? ' is-open' : '')} aria-label={`${group.title} pages`}>
      <button type="button" className="side-nav__toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>
          <small>In this section</small>
          {group.title}
        </span>
        <ArrowRight className="side-nav__chev" />
      </button>
      <div className="side-nav__body">
        <p className="side-nav__title">{group.title}</p>
        <ul className="side-nav__list">
          {unique(group.items).map((it) => (
            <li key={it.label}>
              <SideLink item={it} active={it.to === route} />
            </li>
          ))}
        </ul>
        {others.length > 0 && (
          <>
            <p className="side-nav__title side-nav__title--more">More in {section.label}</p>
            <ul className="side-nav__list side-nav__list--more">
              {others.map((g) => {
                const to = firstLink(g)
                return to ? (
                  <li key={g.title}>
                    <Link to={to} className="side-nav__link">{g.title}</Link>
                  </li>
                ) : null
              })}
            </ul>
          </>
        )}
      </div>
    </nav>
  )
}

export function Pager({ group, route }: { group: NavGroup; route: string }) {
  const internal = group.items.filter((i, k, a) => i.to && a.findIndex((x) => x.to === i.to) === k)
  const at = internal.findIndex((i) => i.to === route)
  if (at < 0 || internal.length < 2) return null
  const prev = internal[at - 1], next = internal[at + 1]
  return (
    <nav className="pager" aria-label="Previous and next pages">
      {prev ? (
        <Link to={prev.to!} className="pager__link pager__link--prev">
          <small><ArrowLeft /> Previous</small>
          {prev.label}
        </Link>
      ) : <span />}
      {next && (
        <Link to={next.to!} className="pager__link pager__link--next">
          <small>Next <ArrowRight /></small>
          {next.label}
        </Link>
      )}
    </nav>
  )
}


/** Sidebar + content + Previous / Next, for the standalone section pages (About, Monetary Policy, The Naira). */
export function SectionShell({ route, sectionKey, children }: { route: string; sectionKey: string; children: ReactNode }) {
  const ctx = locateRoute(route, sectionKey)
  if (!ctx) return <>{children}</>
  return (
    <div className="nds-container doc-layout is-wide shell">
      <aside className="doc-layout__side">
        <SideNav section={ctx.section} group={ctx.group} route={route} />
      </aside>
      <div className="doc-layout__main">
        {children}
        <Pager group={ctx.group} route={route} />
      </div>
    </div>
  )
}
