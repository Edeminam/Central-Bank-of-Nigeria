import { useEffect, useId, useMemo, useState, type KeyboardEvent, type RefObject } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Search } from '../components/Icons'
import { excerpt, highlight, loadIndex, QUICK_SEARCHES, search, TYPE_LABEL, type Entry, type Result } from './index'

const TYPE_TAG: Record<Result['type'], string> = {
  page: 'Page',
  section: 'Section',
  faq: 'FAQ',
  document: 'Document',
  person: 'Person',
  branch: 'Branch',
}

export function Marked({ text, q }: { text: string; q: string }) {
  return (
    <>
      {highlight(text, q).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}
    </>
  )
}

/** Mix result types so the dropdown shows the best page, FAQ and document, not eight of one kind. */
function topMix(results: Result[], n: number) {
  const perType = new Map<string, number>()
  const out: Result[] = []
  for (const r of results) {
    const c = perType.get(r.type) ?? 0
    if (c >= 3) continue
    perType.set(r.type, c + 1)
    out.push(r)
    if (out.length === n) break
  }
  return out
}

/** Header search: instant results as you type; Enter opens the full results page on this site. */
export default function SearchBox({ open, inputRef, onDone }: { open: boolean; inputRef: RefObject<HTMLInputElement | null>; onDone: () => void }) {
  const [q, setQ] = useState('')
  const [term, setTerm] = useState('')
  const [index, setIndex] = useState<Entry[] | null>(null)
  const [active, setActive] = useState(-1)
  const navigate = useNavigate()
  const id = useId()

  // Build the index the first time search is opened (it is cached afterwards).
  useEffect(() => {
    if (open && !index) loadIndex().then(setIndex)
  }, [open, index])

  useEffect(() => {
    const t = window.setTimeout(() => setTerm(q.trim()), 70)
    return () => window.clearTimeout(t)
  }, [q])

  const all = useMemo(() => (index && term ? search(index, term) : []), [index, term])
  const shown = useMemo(() => topMix(all, 7), [all])
  // a new search term starts with nothing highlighted
  const [activeFor, setActiveFor] = useState(term)
  if (activeFor !== term) {
    setActiveFor(term)
    setActive(-1)
  }

  const listId = `${id}-list`
  const go = (to: string) => {
    onDone()
    setQ('')
    navigate(to)
  }
  const seeAll = () => term && go(`/search?q=${encodeURIComponent(term)}`)

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, shown.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, -1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (active >= 0 && active < shown.length) go(shown[active].to)
      else if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`)
    }
  }

  const expanded = open && !!q.trim()
  const optionId = (i: number) => `${id}-opt-${i}`

  return (
    <div className="nds-container sbox">
      <form
        className="search-bar__form"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`)
        }}
      >
        <Search className="search-bar__icon" />
        <label htmlFor={`${id}-q`} className="sr-only">Search this website</label>
        <input
          ref={inputRef}
          id={`${id}-q`}
          type="search"
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? optionId(active) : undefined}
          placeholder="Search pages, FAQs, circulars, rates…"
          autoComplete="off"
          enterKeyHint="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKey}
        />
        <button type="submit" className="nds-button nds-button--primary nds-button--sm">Search</button>
      </form>

      {open && !q.trim() && (
        <div className="sbox__quick">
          <span>Popular:</span>
          {QUICK_SEARCHES.map((s) => (
            <button key={s} type="button" className="sbox__chip" onClick={() => { setQ(s); inputRef.current?.focus() }}>
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="sbox__panel" hidden={!expanded}>
        {!index ? (
          <p className="sbox__status">Preparing search…</p>
        ) : term && !all.length ? (
          <p className="sbox__status">
            No results for “{term}”. Try fewer or different words.
          </p>
        ) : (
          <>
            <ul id={listId} role="listbox" aria-label="Search suggestions" className="sbox__list">
              {shown.map((r, i) => (
                <li key={r.key} id={optionId(i)} role="option" aria-selected={i === active} className={'sbox__opt' + (i === active ? ' is-active' : '')} onMouseEnter={() => setActive(i)}>
                  <Link to={r.to} tabIndex={-1} onClick={(e) => { e.preventDefault(); go(r.to) }}>
                    <span className={`sbox__tag sbox__tag--${r.type}`}>{TYPE_TAG[r.type]}</span>
                    <span className="sbox__main">
                      <span className="sbox__title"><Marked text={r.title} q={term} /></span>
                      <span className="sbox__meta">{r.meta}</span>
                      {r.body && (r.type === 'faq' || r.type === 'section' || r.type === 'page') && (
                        <span className="sbox__snip"><Marked text={excerpt(r.body, term, 120)} q={term} /></span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {term && (
              <button type="button" id={optionId(shown.length)} className={'sbox__all' + (active === shown.length ? ' is-active' : '')} onClick={seeAll} onMouseEnter={() => setActive(shown.length)}>
                See all {all.length.toLocaleString()} results for “{term}”
                <span className="sbox__counts">
                  {Object.entries(
                    all.reduce<Record<string, number>>((m, r) => ((m[r.type] = (m[r.type] ?? 0) + 1), m), {}),
                  )
                    .map(([t, n]) => `${n} ${TYPE_LABEL[t as Result['type']].toLowerCase()}`)
                    .join(' · ')}
                </span>
                <ArrowRight />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
