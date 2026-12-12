import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PageHero from '../components/PageHero'
import { ArrowRight, Search } from '../components/Icons'
import { excerpt, loadIndex, QUICK_SEARCHES, search, TYPE_LABEL, type Entry, type ResultType } from '../search'
import { Marked } from '../search/SearchBox'

const ORDER: ResultType[] = ['page', 'section', 'faq', 'document', 'person', 'branch']
const PAGE = 15

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const type = (params.get('type') as ResultType | null) ?? null
  const [draft, setDraft] = useState(q)
  const [index, setIndex] = useState<Entry[] | null>(null)
  const [shown, setShown] = useState(PAGE)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadIndex().then(setIndex)
  }, [])
  // a new search (or filter) from the address resets the box and the paging
  const [seen, setSeen] = useState(`${q}|${type}`)
  if (seen !== `${q}|${type}`) {
    setSeen(`${q}|${type}`)
    setDraft(q)
    setShown(PAGE)
  }
  useEffect(() => {
    if (!q) inputRef.current?.focus()
  }, [q])

  const all = useMemo(() => (index && q.trim() ? search(index, q) : []), [index, q])
  const counts = useMemo(() => all.reduce<Partial<Record<ResultType, number>>>((m, r) => ((m[r.type] = (m[r.type] ?? 0) + 1), m), {}), [all])
  const list = type ? all.filter((r) => r.type === type) : all

  const submit = (value: string) => {
    const v = value.trim()
    setParams(v ? { q: v } : {}, { replace: false })
  }
  const setType = (t: ResultType | null) => {
    const next: Record<string, string> = { q }
    if (t) next.type = t
    setParams(next, { replace: true })
  }

  return (
    <>
      <PageHero eyebrow="Search" title={q ? `Results for “${q}”` : 'Search this website'} lead="Search pages, sections, frequently asked questions, circulars, publications, people and branches across the CBN website." />

      <section className="nds-container srch">
        <form
          className="srch__form"
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            submit(draft)
          }}
        >
          <Search className="srch__icon" />
          <label htmlFor="srch-q" className="sr-only">Search this website</label>
          <input ref={inputRef} id="srch-q" type="search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Search pages, FAQs, circulars, rates…" autoComplete="off" enterKeyHint="search" />
          <button type="submit" className="nds-button nds-button--primary">Search</button>
        </form>

        {!q && (
          <div className="srch__empty">
            <p>Try one of these:</p>
            <div className="srch__quick">
              {QUICK_SEARCHES.map((s) => (
                <button key={s} type="button" className="sbox__chip" onClick={() => submit(s)}>{s}</button>
              ))}
            </div>
          </div>
        )}

        {q && !index && <p className="srch__status" role="status">Searching…</p>}

        {q && index && (
          <>
            <div className="srch__bar">
              <p className="srch__count" role="status">
                {all.length ? (
                  <>
                    <strong>{list.length.toLocaleString()}</strong> {list.length === 1 ? 'result' : 'results'}
                    {type ? ` in ${TYPE_LABEL[type].toLowerCase()}` : ''}
                  </>
                ) : (
                  <>No results for “{q}”</>
                )}
              </p>
              {all.length > 0 && (
                <div className="chips srch__filters" role="group" aria-label="Filter results">
                  <button type="button" className={'chip' + (!type ? ' is-on' : '')} aria-pressed={!type} onClick={() => setType(null)}>
                    All <span>{all.length}</span>
                  </button>
                  {ORDER.filter((t) => counts[t]).map((t) => (
                    <button key={t} type="button" className={'chip' + (type === t ? ' is-on' : '')} aria-pressed={type === t} onClick={() => setType(t)}>
                      {TYPE_LABEL[t]} <span>{counts[t]}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {!all.length && (
              <div className="srch__empty">
                <p>Check the spelling, use fewer words, or try a more general term.</p>
                <div className="srch__quick">
                  {QUICK_SEARCHES.map((s) => (
                    <button key={s} type="button" className="sbox__chip" onClick={() => submit(s)}>{s}</button>
                  ))}
                </div>
                <p>
                  You can also browse the <Link to="/about/site-map">site map</Link> or <Link to="/contact">contact the Bank</Link>.
                </p>
              </div>
            )}

            <ol className="srch__list">
              {list.slice(0, shown).map((r) => (
                <li key={r.key} className="srch__item">
                  <p className="srch__meta">
                    <span className={`sbox__tag sbox__tag--${r.type}`}>{TYPE_LABEL[r.type].replace(/s$/, '').replace('Page section', 'Section')}</span>
                    <span>{r.meta}</span>
                    {r.date && <span className="srch__date">{r.date.split(' ')[0]}</span>}
                  </p>
                  <h2 className="srch__title">
                    <Link to={r.to}><Marked text={r.title} q={q} /></Link>
                  </h2>
                  {r.body && <p className="srch__snip"><Marked text={excerpt(r.body, q)} q={q} /></p>}
                </li>
              ))}
            </ol>

            {list.length > shown && (
              <div className="srch__more">
                <button type="button" className="nds-button nds-button--secondary" onClick={() => setShown((s) => s + PAGE)}>
                  Show more results <ArrowRight />
                </button>
                <span>Showing {shown} of {list.length.toLocaleString()}</span>
              </div>
            )}
          </>
        )}
      </section>
    </>
  )
}
