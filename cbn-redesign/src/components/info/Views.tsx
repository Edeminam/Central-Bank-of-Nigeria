import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { cbnUrl } from '../../data/content'
import { mainNav } from '../../data/navigation'
import { parseCbnDate, useLiveList, type PageDoc, type Person } from '../../content'
import { formatSize } from '../../data/useCbnData'
import { ArrowRight, ArrowUpRight, Close, Search } from '../Icons'
import { AreaChart, StackedBars, type StackSeries } from './Charts'

/* ------------------------------------------------------------------ shared */

/** Body HTML (sanitised at import). Links to redesigned pages stay inside the app. */
export function ArticleBody({ html, className = 'prose' }: { html: string; className?: string }) {
  const navigate = useNavigate()
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const a = (e.target as HTMLElement).closest('a[data-route]') as HTMLAnchorElement | null
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    navigate(a.getAttribute('href') || '/')
  }
  if (!html) return null
  // eslint-disable-next-line react/no-danger
  return <div className={className} onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
}

function SearchField({ value, onChange, label, placeholder }: { value: string; onChange: (v: string) => void; label: string; placeholder: string }) {
  return (
    <label className="finder__search">
      <Search aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <input type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {value && (
        <button type="button" className="finder__clear" onClick={() => onChange('')} aria-label="Clear search">
          <Close />
        </button>
      )}
    </label>
  )
}

function Source({ live, count, noun }: { live: boolean; count?: number; noun?: string }) {
  return (
    <p className="data-source">
      <span className={'data-source__dot' + (live ? ' is-live' : '')} aria-hidden="true" />
      {live ? 'Live from the CBN' : 'Saved copy of CBN data'}
      {count != null && noun && <span className="data-source__count"> · {count.toLocaleString('en-GB')} {noun}</span>}
    </p>
  )
}

/**
 * The filter text of a list, seeded from ?q= so a search result can open the list already
 * narrowed to the item. Scrolls the list into view when arriving that way.
 */
function useFilterQuery(): [string, (v: string) => void] {
  const [params] = useSearchParams()
  const fromUrl = params.get('q') ?? ''
  const [q, setQ] = useState(fromUrl)
  const [seen, setSeen] = useState(fromUrl)
  if (seen !== fromUrl) {
    setSeen(fromUrl)
    setQ(fromUrl)
  }
  useEffect(() => {
    if (!fromUrl) return
    const t = window.setTimeout(() => {
      const el = document.querySelector('.finder')
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: 'auto' })
    }, 350)
    return () => window.clearTimeout(t)
  }, [fromUrl])
  return [q, setQ]
}

const words = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean)
const matches = (hay: string, q: string[]) => q.every((w) => hay.includes(w))

/* ------------------------------------------------------------------ document library */

type DocRow = { id: number; refNo: string; title: string; description: string; keywords: string; link: string; documentDate: string; filesize: string }

export function LibraryView({ doc }: { doc: PageDoc }) {
  const { rows, live } = useLiveList<DocRow>(doc.api, doc.snapshot)
  const [q, setQ] = useFilterQuery()
  const [year, setYear] = useState('all')
  const [order, setOrder] = useState<'new' | 'old'>('new')
  const [shown, setShown] = useState(20)
  const [filters, setFilters] = useState(`${q}|${year}|${order}`)
  if (filters !== `${q}|${year}|${order}`) {
    setFilters(`${q}|${year}|${order}`)
    setShown(20)
  }

  const items = useMemo(
    () =>
      (rows ?? []).map((r) => {
        const date = parseCbnDate(r.documentDate)
        return { ...r, date, year: date ? String(date.getFullYear()) : '', hay: `${r.title} ${r.refNo} ${r.keywords} ${r.description}`.toLowerCase() }
      }),
    [rows],
  )
  const years = useMemo(() => [...new Set(items.map((i) => i.year).filter(Boolean))].sort((a, b) => Number(b) - Number(a)), [items])
  const list = useMemo(() => {
    const w = words(q)
    return items
      .filter((i) => (year === 'all' || i.year === year) && matches(i.hay, w))
      .sort((a, b) => ((b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0)) * (order === 'new' ? 1 : -1))
  }, [items, q, year, order])

  return (
    <div className="finder">
      <div className="finder__bar">
        <SearchField value={q} onChange={setQ} label={`Search ${doc.title}`} placeholder="Search by title, reference or keyword" />
        <label className="finder__select">
          <span className="sr-only">Year</span>
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="all">All years</option>
            {years.map((y) => <option key={y}>{y}</option>)}
          </select>
        </label>
        <label className="finder__select">
          <span className="sr-only">Order</span>
          <select value={order} onChange={(e) => setOrder(e.target.value as 'new' | 'old')}>
            <option value="new">Newest first</option>
            <option value="old">Oldest first</option>
          </select>
        </label>
      </div>
      <div className="finder__meta">
        <Source live={live} />
        <p aria-live="polite">{rows ? `${list.length.toLocaleString('en-GB')} ${list.length === 1 ? 'document' : 'documents'}` : 'Loading…'}</p>
      </div>
      {rows && !list.length && <p className="finder__empty">No documents match your search.</p>}
      <ol className="lib-list">
        {list.slice(0, shown).map((d) => {
          const ext = (d.link.match(/\.([a-z0-9]+)$/i)?.[1] || 'file').toUpperCase()
          const size = formatSize(d.filesize)
          return (
            <li key={d.id} className="lib-item">
              <time className="lib-item__date" dateTime={d.date?.toISOString().slice(0, 10)}>
                <span>{d.date?.toLocaleDateString('en-GB', { day: '2-digit' })}</span>
                {d.date?.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
              </time>
              <div className="lib-item__body">
                <a className="lib-item__title" href={cbnUrl(d.link)} target="_blank" rel="noopener noreferrer">
                  {d.title.trim()}
                  <span className="sr-only"> ({ext}{size ? `, ${size}` : ''}, opens in a new tab)</span>
                </a>
                {d.description && d.description.trim() !== d.title.trim() && <p className="lib-item__desc">{d.description}</p>}
                <p className="lib-item__ref">{d.refNo}</p>
              </div>
              <span className="lib-item__file" aria-hidden="true">
                <b>{ext}</b>
                {size}
              </span>
            </li>
          )
        })}
      </ol>
      {shown < list.length && (
        <button type="button" className="nds-button nds-button--secondary finder__more" onClick={() => setShown((s) => s + 20)}>
          Show more <span className="finder__more-count">({(list.length - shown).toLocaleString('en-GB')} remaining)</span>
        </button>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ FAQs */

type FaqRow = { id: number; question: string; category: string; answer: string }

export function FaqView({ doc }: { doc: PageDoc }) {
  const { rows, live } = useLiveList<FaqRow>(doc.api, doc.snapshot)
  const [q, setQ] = useFilterQuery()
  const [cat, setCat] = useState('all')
  const items = useMemo(() => (rows ?? []).map((r) => ({ ...r, category: r.category.trim(), hay: `${r.question} ${r.answer}`.toLowerCase() })), [rows])
  const cats = useMemo(() => {
    const m = new Map<string, number>()
    items.forEach((i) => m.set(i.category, (m.get(i.category) || 0) + 1))
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [items])
  const list = useMemo(() => items.filter((i) => (cat === 'all' || i.category === cat) && matches(i.hay, words(q))), [items, cat, q])
  const grouped = useMemo(() => {
    const m = new Map<string, typeof list>()
    list.forEach((i) => m.set(i.category, [...(m.get(i.category) || []), i]))
    return [...m.entries()]
  }, [list])

  return (
    <div className="finder">
      <ArticleBody html={doc.html} />
      <div className="finder__bar">
        <SearchField value={q} onChange={setQ} label="Search questions" placeholder="Search questions and answers" />
      </div>
      {cats.length > 1 && (
        <div className="chips" role="group" aria-label="Topics">
          <button type="button" className={'chip' + (cat === 'all' ? ' is-on' : '')} aria-pressed={cat === 'all'} onClick={() => setCat('all')}>
            All topics <span>{items.length}</span>
          </button>
          {cats.map(([c, n]) => (
            <button key={c} type="button" className={'chip' + (cat === c ? ' is-on' : '')} aria-pressed={cat === c} onClick={() => setCat(c)}>
              {c} <span>{n}</span>
            </button>
          ))}
        </div>
      )}
      <div className="finder__meta">
        <Source live={live} />
        <p aria-live="polite">{rows ? `${list.length} ${list.length === 1 ? 'question' : 'questions'}` : 'Loading…'}</p>
      </div>
      {rows && !list.length && <p className="finder__empty">No questions match your search.</p>}
      {grouped.map(([c, qs]) => (
        <section key={c} className="faq-group">
          {(cats.length > 1 || grouped.length > 1) && <h2 className="faq-group__title">{c}</h2>}
          {qs.map((f) => (
            <details key={f.id} className="faq">
              <summary>
                <span>{f.question.trim()}</span>
                <i aria-hidden="true" />
              </summary>
              <div className="faq__answer">
                {f.answer.split(/\n+/).filter((s) => s.trim()).map((para, i) => <p key={i}>{para.trim()}</p>)}
              </div>
            </details>
          ))}
        </section>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ people */

const initials = (name: string) =>
  name.replace(/\b(Mr|Mrs|Ms|Dr|Prof|Mallam|Alhaji|Chief|Sir)\.?\s+/gi, '').split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

const year = (d: string | null) => d?.match(/\d{4}/)?.[0] ?? ''

function PersonCard({ p, featured, onOpen, showTerm }: { p: Person; featured?: boolean; onOpen: (p: Person) => void; showTerm?: boolean }) {
  return (
    <li className={'person' + (featured ? ' person--featured' : '')}>
      <div className="person__photo">
        {p.image ? <img src={p.image} alt="" loading="lazy" decoding="async" /> : <span className="person__initials" aria-hidden="true">{initials(p.name)}</span>}
      </div>
      <div className="person__text">
        {showTerm && p.from && (
          <p className="person__term">
            {year(p.from)} to {year(p.to) || 'date'}
          </p>
        )}
        <h3 className="person__name">{p.name}</h3>
        <p className="person__role">{p.title}</p>
        {featured && p.from && <p className="person__since">In office since {p.from.replace(/^[A-Za-z]+,\s*/, '')}</p>}
        {featured && <p className="person__note">Chairs the Board of Directors and the Monetary Policy Committee.</p>}
        {p.bio && (
          <button type="button" className="person__more" onClick={() => onOpen(p)}>
            Read profile <ArrowRight />
          </button>
        )}
      </div>
    </li>
  )
}

export function PeopleView({ doc }: { doc: PageDoc }) {
  const [open, setOpen] = useState<Person | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) dialog.current?.showModal()
    else dialog.current?.close()
  }, [open])
  const governors = doc.id === 'past-governors'
  return (
    <div className="people">
      {doc.groups?.map((g, gi) => (
        <section key={g.title} className="people__group">
          <h2 className="people__title">{g.title}</h2>
          <ul className={'people__grid' + (governors ? ' people__grid--timeline' : '')}>
            {g.people.map((p, i) => (
              <PersonCard key={p.name + i} p={p} featured={doc.id === 'the-board' && gi === 0 && i === 0} onOpen={setOpen} showTerm={governors} />
            ))}
          </ul>
        </section>
      ))}
      <dialog ref={dialog} className="profile" onClose={() => setOpen(null)} aria-labelledby="profile-name" onClick={(e) => e.target === dialog.current && setOpen(null)}>
        {open && (
          <div className="profile__inner">
            <button type="button" className="profile__close" onClick={() => setOpen(null)} aria-label="Close profile">
              <Close />
            </button>
            <header className="profile__head">
              {open.image && <img src={open.image} alt="" />}
              <div>
                <h2 id="profile-name">{open.name}</h2>
                <p>{open.title}</p>
              </div>
            </header>
            <ArticleBody html={open.bio} className="prose prose--compact" />
          </div>
        )}
      </dialog>
    </div>
  )
}

/* ------------------------------------------------------------------ branches */

type Branch = { id: number; branch: string; address: string; state: string; telephone: string; fax: string; email: string; postalAddress: string; branchController: string }
const titleCase = (s: string) => s.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\bFct\b/, 'FCT')

export function BranchesView({ doc }: { doc: PageDoc }) {
  const { rows, live } = useLiveList<Branch>(doc.api, doc.snapshot)
  const [q, setQ] = useFilterQuery()
  const list = useMemo(
    () => (rows ?? []).filter((b) => matches(`${b.branch} ${b.state} ${b.address}`.toLowerCase(), words(q))).sort((a, b) => a.branch.localeCompare(b.branch)),
    [rows, q],
  )
  return (
    <div className="finder">
      <div className="finder__bar">
        <SearchField value={q} onChange={setQ} label="Find a branch" placeholder="Find a branch by city or state" />
      </div>
      <div className="finder__meta">
        <Source live={live} />
        <p aria-live="polite">{rows ? `${list.length} ${list.length === 1 ? 'branch' : 'branches'}` : 'Loading…'}</p>
      </div>
      {rows && !list.length && <p className="finder__empty">No branch matches your search.</p>}
      <ul className="branch-grid">
        {list.map((b) => (
          <li key={b.id} className="branch">
            <p className="branch__state">{titleCase(b.state.trim())}</p>
            <h3 className="branch__name">{b.branch.trim()}</h3>
            <p className="branch__addr">{b.address.trim()}{b.postalAddress?.trim() ? `, ${b.postalAddress.trim()}` : ''}</p>
            <dl className="branch__facts">
              {b.telephone?.trim() && (
                <div>
                  <dt>Phone</dt>
                  <dd>
                    {b.telephone.split(/[,/;]/).map((t) => t.trim()).filter(Boolean).map((t, i) => (
                      <a key={i} href={`tel:${t.replace(/[^\d+]/g, '')}`}>{t}</a>
                    ))}
                  </dd>
                </div>
              )}
              {b.email?.trim() && (
                <div>
                  <dt>Email</dt>
                  <dd><a href={`mailto:${b.email.trim()}`}>{b.email.trim()}</a></dd>
                </div>
              )}
              {b.branchController?.trim() && (
                <div>
                  <dt>Controller</dt>
                  <dd>{titleCase(b.branchController.trim())}</dd>
                </div>
              )}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ data series */

const usd = (v: number) => {
  const a = Math.abs(v)
  if (a >= 1e9) return `$${(v / 1e9).toFixed(a >= 1e10 ? 1 : 2)}bn`
  if (a >= 1e6) return `$${(v / 1e6).toFixed(a >= 1e8 ? 0 : 1)}m`
  if (a >= 1e3) return `$${(v / 1e3).toFixed(0)}k`
  return `$${v.toFixed(0)}`
}
const usdAxis = (v: number) => (v >= 1e9 ? `$${+(v / 1e9).toFixed(1)}bn` : v >= 1e6 ? `$${+(v / 1e6).toFixed(0)}m` : `$${v}`)

type ReserveRow = { id: number; moveDate: string; gross: string; liquid: string; blocked: string }
type PayRow = { id: number; payDate: string; loc: string; remit: string; debt: string; total: string }

const PAY_SERIES: StackSeries[] = [
  { key: 'debt', label: 'Debt service', color: 'var(--viz-1)' },
  { key: 'remit', label: 'Remittances', color: 'var(--viz-2)' },
  { key: 'loc', label: 'Letters of credit', color: 'var(--viz-3)' },
]

function RangeTabs<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="range" role="group" aria-label={label}>
      {options.map(([k, l]) => (
        <button key={k} type="button" aria-pressed={value === k} className={value === k ? 'is-on' : ''} onClick={() => onChange(k)}>
          {l}
        </button>
      ))}
    </div>
  )
}

export function SeriesView({ doc }: { doc: PageDoc }) {
  return doc.series === 'reserves' ? <ReservesView doc={doc} /> : <PaymentsView doc={doc} />
}

function ReservesView({ doc }: { doc: PageDoc }) {
  const { rows, live } = useLiveList<ReserveRow>(doc.api, doc.snapshot)
  const [range, setRange] = useState<'3m' | '1y' | '3y' | 'all'>('1y')
  const [table, setTable] = useState(false)
  const all = useMemo(
    () =>
      (rows ?? [])
        .map((r) => ({ date: parseCbnDate(r.moveDate), value: Number(r.gross), liquid: Number(r.liquid) }))
        .filter((p): p is { date: Date; value: number; liquid: number } => !!p.date && Number.isFinite(p.value) && p.value > 0)
        .sort((a, b) => a.date.getTime() - b.date.getTime()),
    [rows],
  )
  const points = useMemo(() => {
    if (!all.length) return all
    const end = all[all.length - 1].date.getTime()
    const days = { '3m': 92, '1y': 366, '3y': 1096, all: Infinity }[range]
    return all.filter((p) => end - p.date.getTime() <= days * 864e5)
  }, [all, range])
  const last = all[all.length - 1]
  const first = points[0]
  const change = last && first ? last.value - first.value : 0
  const rangeLabel = { '3m': 'over 3 months', '1y': 'over 12 months', '3y': 'over 3 years', all: 'over the period shown' }[range]

  return (
    <div className="series">
      {last && (
        <div className="stat-hero">
          <div>
            <p className="stat-hero__label">Gross external reserves</p>
            <p className="stat-hero__value">{usd(last.value)}</p>
            <p className="stat-hero__date">As at {last.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          <dl className="stat-hero__facts">
            <div>
              <dt>Change {rangeLabel}</dt>
              <dd className={change >= 0 ? 'is-up' : 'is-down'}>
                <span aria-hidden="true">{change >= 0 ? '▲' : '▼'}</span> {usd(Math.abs(change))} ({((change / (first?.value || 1)) * 100).toFixed(1)}%)
              </dd>
            </div>
            <div>
              <dt>Liquid reserves</dt>
              <dd>{usd(last.liquid)}</dd>
            </div>
          </dl>
        </div>
      )}
      <div className="series__bar">
        <RangeTabs value={range} onChange={setRange} label="Time range" options={[['3m', '3M'], ['1y', '1Y'], ['3y', '3Y'], ['all', 'All']]} />
        <button type="button" className="link-btn" onClick={() => setTable((t) => !t)} aria-expanded={table}>
          {table ? 'Show chart' : 'Show table'}
        </button>
      </div>
      {!table ? (
        <div className="series__chart">
          <AreaChart points={points} format={usdAxis} label={`Gross external reserves ${rangeLabel}, ending at ${last ? usd(last.value) : ''}`} />
          <p className="series__hint">Hover or use the arrow keys on the chart to read daily values.</p>
        </div>
      ) : (
        <div className="table-scroll" tabIndex={0}>
          <table className="data-table">
            <thead><tr><th scope="col">Date</th><th scope="col">Gross reserves</th><th scope="col">Liquid reserves</th></tr></thead>
            <tbody>
              {[...points].reverse().slice(0, 120).map((p) => (
                <tr key={p.date.getTime()}>
                  <td>{p.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td>{usd(p.value)}</td>
                  <td>{usd(p.liquid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Source live={live} count={all.length} noun="daily records" />
    </div>
  )
}

function PaymentsView({ doc }: { doc: PageDoc }) {
  const { rows, live } = useLiveList<PayRow>(doc.api, doc.snapshot)
  const [range, setRange] = useState<'12' | '24' | '60'>('24')
  const [table, setTable] = useState(false)
  const all = useMemo(
    () =>
      (rows ?? [])
        .map((r) => ({ date: parseCbnDate(r.payDate), values: { loc: Number(r.loc) || 0, remit: Number(r.remit) || 0, debt: Number(r.debt) || 0 }, total: Number(r.total) || 0 }))
        .filter((r): r is { date: Date; values: { loc: number; remit: number; debt: number }; total: number } => !!r.date)
        .sort((a, b) => a.date.getTime() - b.date.getTime()),
    [rows],
  )
  const shown = all.slice(-Number(range))
  const last = all[all.length - 1]
  const sum = shown.reduce((s, r) => s + r.total, 0)

  return (
    <div className="series">
      {last && (
        <div className="stat-hero">
          <div>
            <p className="stat-hero__label">International payments, {last.date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p>
            <p className="stat-hero__value">{usd(last.total)}</p>
            <p className="stat-hero__date">Monthly payments made through the CBN</p>
          </div>
          <dl className="stat-hero__facts">
            <div>
              <dt>Total over {range} months</dt>
              <dd>{usd(sum)}</dd>
            </div>
            <div>
              <dt>Largest share</dt>
              <dd>{PAY_SERIES.slice().sort((a, b) => shown.reduce((s, r) => s + r.values[b.key as 'loc'], 0) - shown.reduce((s, r) => s + r.values[a.key as 'loc'], 0))[0].label}</dd>
            </div>
          </dl>
        </div>
      )}
      <div className="series__bar">
        <ul className="legend" aria-label="Legend">
          {PAY_SERIES.map((s) => (
            <li key={s.key}><i style={{ background: s.color }} />{s.label}</li>
          ))}
        </ul>
        <div className="series__controls">
          <RangeTabs value={range} onChange={setRange} label="Time range" options={[['12', '12M'], ['24', '24M'], ['60', '5Y']]} />
          <button type="button" className="link-btn" onClick={() => setTable((t) => !t)} aria-expanded={table}>
            {table ? 'Show chart' : 'Show table'}
          </button>
        </div>
      </div>
      {!table ? (
        <div className="series__chart">
          <StackedBars rows={shown} series={PAY_SERIES} format={usdAxis} label={`International payments by type over the last ${range} months`} />
        </div>
      ) : (
        <div className="table-scroll" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr><th scope="col">Month</th>{PAY_SERIES.map((s) => <th key={s.key} scope="col">{s.label}</th>)}<th scope="col">Total</th></tr>
            </thead>
            <tbody>
              {[...shown].reverse().map((r) => (
                <tr key={r.date.getTime()}>
                  <td>{r.date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</td>
                  {PAY_SERIES.map((s) => <td key={s.key}>{usd(r.values[s.key as 'loc'])}</td>)}
                  <td><strong>{usd(r.total)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Source live={live} count={all.length} noun="months of data" />
    </div>
  )
}

/* ------------------------------------------------------------------ audio */

export function AudioView({ doc }: { doc: PageDoc }) {
  const tracks = doc.tracks ?? []
  const [cur, setCur] = useState(0)
  const [q, setQ] = useState('')
  const audio = useRef<HTMLAudioElement>(null)
  const autoplay = useRef(false)
  useEffect(() => {
    if (autoplay.current) audio.current?.play().catch(() => {})
  }, [cur])
  const list = tracks.map((t, i) => ({ ...t, i })).filter((t) => matches(t.title.toLowerCase(), words(q)))
  const t = tracks[cur]
  return (
    <div className="audio">
      <div className="player">
        <p className="player__eyebrow">Now playing · {cur + 1} of {tracks.length}</p>
        <p className="player__title">{t?.title}</p>
        <audio
          ref={audio}
          key={t?.src}
          src={t?.src}
          controls
          preload="none"
          onPlay={() => { autoplay.current = true }}
          onEnded={() => cur < tracks.length - 1 && setCur(cur + 1)}
        />
        <div className="player__nav">
          <button type="button" className="link-btn" disabled={cur === 0} onClick={() => setCur(cur - 1)}>Previous section</button>
          <button type="button" className="link-btn" disabled={cur >= tracks.length - 1} onClick={() => setCur(cur + 1)}>Next section</button>
          {doc.transcript && (
            <a className="link-btn" href={doc.transcript} target="_blank" rel="noopener noreferrer">
              Read the Act (PDF) <ArrowUpRight />
            </a>
          )}
        </div>
      </div>
      <div className="finder__bar">
        <SearchField value={q} onChange={setQ} label="Search sections" placeholder="Search sections of the Act" />
      </div>
      <ol className="tracks">
        {list.map((tr) => (
          <li key={tr.i}>
            <button type="button" className={'track' + (tr.i === cur ? ' is-on' : '')} aria-current={tr.i === cur} onClick={() => { autoplay.current = true; setCur(tr.i) }}>
              <span className="track__n">{String(tr.i + 1).padStart(2, '0')}</span>
              <span className="track__title">{tr.title}</span>
              <span className="track__eq" aria-hidden="true"><i /><i /><i /></span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ------------------------------------------------------------------ site map */

export function SitemapView() {
  return (
    <div className="sitemap">
      {mainNav.map((item) =>
        item.type === 'link' ? null : (
          <section key={item.key} className="sitemap__section">
            <h2>{item.label}</h2>
            <div className="sitemap__groups">
              {[item.primary, ...item.secondary].map((g) => (
                <div key={g.title}>
                  <h3>{g.title}</h3>
                  <ul>
                    {g.items.map((i) => (
                      <li key={i.label}>
                        {i.to ? <Link to={i.to}>{i.label}</Link> : <a href={cbnUrl(i.href || '/')} target="_blank" rel="noopener noreferrer">{i.label} <ArrowUpRight /></a>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ),
      )}
    </div>
  )
}
