import { useEffect, useMemo, useState, type JSX } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { byRoute, usePageDoc, type PageDoc, type RegistryEntry } from '../content'
import { cbnUrl } from '../data/content'
import { mainNav, type NavSection } from '../data/navigation'
import { ArrowUpRight } from '../components/Icons'
import { ArticleBody, AudioView, BranchesView, FaqView, LibraryView, PeopleView, SeriesView, SitemapView } from '../components/info/Views'
import NotFound from './NotFound'
import { Pager, SideNav } from '../components/info/SectionShell'
import MissionValues from '../components/info/MissionValues'
import Organogram from '../components/info/Organogram'
import MpcCalendar from '../components/info/MpcCalendar'
import EnairaPage from '../components/info/EnairaPage'
import RtgsStats from '../components/info/RtgsStats'
import ChequePrinters from '../components/info/ChequePrinters'

/** Pages with a bespoke design (same words, richer layout). */
const BESPOKE: Record<string, () => JSX.Element> = { 'mission-vision-values': MissionValues, organogram: Organogram, 'calendar-of-meetings': MpcCalendar, enaira: EnairaPage, 'rtgs-statistics': RtgsStats, 'accredited-cheque-printers': ChequePrinters }
/** Bespoke pages that need the full width (section menu folds into a button). */
const FULL = new Set(['organogram'])
/** Page-specific intro lines where the CBN page has none. */
const PAGE_LEAD: Record<string, string> = {
  'rtgs-statistics': 'Monthly volume and value of wholesale payments settled through the CBN’s Real Time Gross Settlement (RTGS) system.',
  'accredited-cheque-printers': 'Firms and banks accredited by the CBN to print and personalise cheques in Nigeria.',
  enaira: 'The digital form of the Naira, issued by the Central Bank of Nigeria.',
  'calendar-of-meetings': 'When the Monetary Policy Committee meets this year. Each meeting runs over two days.',
}

const SECTION_KEY: Record<string, string> = { about: 'about', 'economic-policy': 'economic', operations: 'operations', 'financial-stability': 'stability' }

const KIND_LEAD: Record<string, (t: string) => string> = {
  library: (t) => `Search, filter and download every document in ${t.replace(/^the /i, 'the ')}, straight from the Bank's archive.`,
  faqs: () => 'Clear answers to the questions the Bank is asked most often. Search, or browse by topic.',
  people: () => 'The people who lead and direct the work of the Central Bank of Nigeria.',
  branches: () => 'Addresses, phone numbers and controllers for every CBN branch across Nigeria.',
  series: (t) => `${t}, charted from the Bank's published data. Choose a period, or switch to the table.`,
  audio: () => 'Listen to the Central Bank of Nigeria Act, 2007, section by section.',
  sitemap: () => 'Every page on the site, organised the way the main menu is.',
}

const KIND_LABEL: Record<string, string> = {
  library: 'Document library',
  faqs: 'Questions & answers',
  people: 'People',
  branches: 'Directory',
  series: 'Data',
  audio: 'Audio',
  sitemap: 'Site map',
}

/** The page's section and menu group, preferring the section it was imported under. */
function useContext(entry: RegistryEntry | undefined) {
  return useMemo(() => {
    if (!entry) return null
    const sections = mainNav.filter((i): i is { type: 'menu' } & NavSection => i.type === 'menu')
    const own = sections.find((s) => s.key === SECTION_KEY[entry.section])
    const order = own ? [own, ...sections.filter((s) => s !== own)] : sections
    for (const s of order) {
      for (const g of [s.primary, ...s.secondary]) {
        if (g.items.some((i) => i.to === entry.route)) return { section: s, group: g }
      }
    }
    return own ? { section: own, group: own.primary } : null
  }, [entry])
}

function Toc({ items }: { items: PageDoc['toc'] }) {
  const [active, setActive] = useState(items[0]?.id)
  useEffect(() => {
    const els = items.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[]
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '-120px 0px -65% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [items])
  return (
    <nav className="toc" aria-label="On this page">
      <p className="toc__title">On this page</p>
      <ol>
        {items.map((t) => (
          <li key={t.id}>
            <a href={`#${t.id}`} className={active === t.id ? 'is-active' : ''} aria-current={active === t.id ? 'location' : undefined}
              onClick={(e) => {
                e.preventDefault()
                document.getElementById(t.id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
                history.replaceState(null, '', `#${t.id}`)
                setActive(t.id)
              }}
            >
              {t.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function Body({ doc }: { doc: PageDoc }) {
  const Bespoke = BESPOKE[doc.id]
  if (Bespoke) return <Bespoke />
  switch (doc.kind) {
    case 'library': return <LibraryView doc={doc} />
    case 'faqs': return <FaqView doc={doc} />
    case 'people': return <PeopleView doc={doc} />
    case 'branches': return <BranchesView doc={doc} />
    case 'series': return <SeriesView doc={doc} />
    case 'audio': return <AudioView doc={doc} />
    case 'sitemap': return <SitemapView />
    default: return <ArticleBody html={doc.html} />
  }
}

export default function InfoPage() {
  const { pathname } = useLocation()
  const entry = byRoute.get(pathname.replace(/\/$/, ''))
  const ctx = useContext(entry)
  const doc = usePageDoc(entry?.id)

  if (!entry || !ctx) return <NotFound />
  const { section, group } = ctx
  const lead = PAGE_LEAD[entry.id] ?? (entry.subtitle ? entry.subtitle.charAt(0).toUpperCase() + entry.subtitle.slice(1) + (/[.!?]$/.test(entry.subtitle) ? '' : '.') : (KIND_LEAD[entry.kind]?.(entry.title) ?? section.intro))
  const minutes = Math.max(1, Math.round(entry.words / 220))
  const hasToc = !!doc && doc.kind === 'article' && doc.toc.length >= 2 && !BESPOKE[entry.id]
  const wide = entry.kind !== 'article' || !!BESPOKE[entry.id]
  const full = FULL.has(entry.id)

  return (
    <>
      <section className="doc-hero">
        <div className="doc-hero__art" aria-hidden="true" />
        <div className="nds-container doc-hero__inner">
          <nav aria-label="Breadcrumb" className="crumbs">
            <ol>
              <li><Link to="/">Home</Link></li>
              <li>{section.label}</li>
              {group.title !== entry.title && group.title !== section.label && <li>{group.title}</li>}
            </ol>
          </nav>
          <h1 className="doc-hero__title">{entry.title}</h1>
          <p className="doc-hero__lead">{lead}</p>
          <ul className="doc-hero__meta">
            <li className="doc-hero__chip">{entry.kind === 'article' ? `${minutes} min read` : KIND_LABEL[entry.kind]}</li>
            <li>
              <a href={cbnUrl(entry.cbn)} target="_blank" rel="noopener noreferrer">
                View the original on cbn.gov.ng <ArrowUpRight />
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className={'nds-container doc-layout' + (hasToc ? ' has-toc' : '') + (wide ? ' is-wide' : '') + (full ? ' is-full' : '')}>
        <aside className="doc-layout__side">
          <SideNav section={section} group={group} route={entry.route} />
        </aside>
        <article className="doc-layout__main" aria-busy={!doc}>
          {doc ? <Body doc={doc} /> : <div className="doc-skeleton" aria-hidden="true"><i /><i /><i /><i /></div>}
          <Pager group={group} route={entry.route} />
        </article>
        {hasToc && (
          <aside className="doc-layout__toc">
            <Toc items={doc!.toc} />
          </aside>
        )}
      </div>
    </>
  )
}
