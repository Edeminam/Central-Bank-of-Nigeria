import { Fragment, useMemo, useState, type ReactNode } from 'react'
import { usePageDoc } from '../../content'
import { cbnUrl } from '../../data/content'
import { Search } from '../Icons'

/**
 * Accredited Cheque Printers & Personalizers (cbn.gov.ng/intops/AccredCheqPrinters.html).
 * Every value comes from the CBN's published table; only spacing is tidied.
 */

type Entry = {
  sn: string
  name: string
  printerNo: string
  personaliserNo: string
  period: string
  status: string
  exercise: string
  monitoring: string
}
type Group = { key: 'printer' | 'personaliser'; title: string; header: string[]; entries: Entry[] }

const tidy = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim()

function parse(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const heading = tidy(doc.querySelector('h2')?.textContent) || 'Accredited Cheque Printers and Personalizers'
  const groups: Group[] = []
  doc.querySelectorAll('tr').forEach((tr) => {
    const cells = [...tr.querySelectorAll('td')]
    const text = cells.map((c) => tidy(c.textContent))
    if (text.every((t) => !t)) return
    if (tr.querySelector('strong')) {
      const title = text[1]
      groups.push({ key: /personali[sz]er/i.test(title) ? 'personaliser' : 'printer', title, header: text, entries: [] })
      return
    }
    const g = groups[groups.length - 1]
    if (!g || text.length < 8) return
    g.entries.push({ sn: text[0], name: text[1], printerNo: text[2], personaliserNo: text[3], period: text[4], status: text[5], exercise: text[6], monitoring: text[7] })
  })
  return { heading, groups }
}

/** "1 st July 2023 - 30 th June 2025" -> 1st July 2023 – 30th June 2025, with superscript suffixes as on the CBN page. */
function Period({ text }: { text: string }) {
  const parts = text.split(/\s*-\s*/)
  const fmt = (s: string): ReactNode[] =>
    s.split(/(\d+)\s*(st|nd|rd|th)(?![a-z])/).reduce<ReactNode[]>((out, bit, i, arr) => {
      if (i % 3 === 1) out.push(<Fragment key={i}>{bit}<sup>{arr[i + 1]}</sup>{/^[A-Za-z]/.test(arr[i + 2] ?? '') ? ' ' : ''}</Fragment>)
      else if (i % 3 === 0 && bit) out.push(bit)
      return out
    }, [])
  return (
    <span className="cp-period">
      {parts.map((p, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="cp-period__to" aria-label="to"> – </span>}
          <span className="cp-period__date">{fmt(p)}</span>
        </Fragment>
      ))}
    </span>
  )
}

function Flag({ value }: { value: string }) {
  const v = value.toUpperCase()
  const cls = v === 'DONE' ? 'is-done' : v === 'TBD' ? 'is-tbd' : 'is-na'
  return <span className={'cp-flag ' + cls}>{value}</span>
}

const GROUP_LABEL = { printer: 'Cheque printers', personaliser: 'Cheque personalisers' }
const GROUP_NOTE = {
  printer: 'Companies accredited to print cheques.',
  personaliser: 'Banks accredited to personalise cheques.',
}

export default function ChequePrinters() {
  const doc = usePageDoc('accredited-cheque-printers')
  const data = useMemo(() => (doc ? parse(doc.html) : null), [doc])
  const [show, setShow] = useState<'all' | 'printer' | 'personaliser'>('all')
  const [q, setQ] = useState('')
  const [view, setView] = useState<'cards' | 'table'>('cards')

  if (!data) return <div className="cp is-loading" aria-busy="true" />
  if (!data.groups.length) return <div className="article" dangerouslySetInnerHTML={{ __html: doc!.html }} />

  const needle = q.trim().toLowerCase()
  const match = (e: Entry) => !needle || [e.name, e.printerNo, e.personaliserNo].some((x) => x.toLowerCase().includes(needle))
  const groups = data.groups.filter((g) => show === 'all' || g.key === show).map((g) => ({ ...g, entries: g.entries.filter(match) }))
  const count = (k: Group['key']) => data.groups.filter((g) => g.key === k).reduce((s, g) => s + g.entries.length, 0)
  const shown = groups.reduce((s, g) => s + g.entries.length, 0)

  return (
    <div className="cp">
      <section className="cp-hero" aria-labelledby="cp-title">
        <div>
          <p className="eyebrow eyebrow--light">Cheque standards</p>
          <h2 id="cp-title" className="cp-hero__title">{data.heading}</h2>
        </div>
        <dl className="cp-hero__stats">
          <div><dt>Accredited cheque printers</dt><dd>{count('printer')}</dd></div>
          <div><dt>Accredited cheque personalisers</dt><dd>{count('personaliser')}</dd></div>
        </dl>
      </section>

      <div className="cp-bar">
        <div className="mpc-seg" role="group" aria-label="Show">
          {(['all', 'printer', 'personaliser'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={show === k} className={show === k ? 'is-on' : ''} onClick={() => setShow(k)}>
              {k === 'all' ? 'All' : k === 'printer' ? 'Printers' : 'Personalisers'}
            </button>
          ))}
        </div>
        <label className="cp-search">
          <Search aria-hidden="true" />
          <span className="sr-only">Search by name or accreditation number</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or accreditation no." />
        </label>
        <div className="mpc-seg" role="group" aria-label="Layout">
          <button type="button" aria-pressed={view === 'cards'} className={view === 'cards' ? 'is-on' : ''} onClick={() => setView('cards')}>Cards</button>
          <button type="button" aria-pressed={view === 'table'} className={view === 'table' ? 'is-on' : ''} onClick={() => setView('table')}>Table</button>
        </div>
      </div>
      <p className="cp-count" aria-live="polite">{shown} {shown === 1 ? 'entry' : 'entries'}{needle ? ` matching “${q.trim()}”` : ''}</p>

      {groups.map((g) =>
        !g.entries.length ? null : (
          <section key={g.title} className="cp-group" aria-labelledby={`cp-${g.key}`}>
            <header className="cp-group__head">
              <h3 id={`cp-${g.key}`}>{GROUP_LABEL[g.key]}</h3>
              <span className="cp-group__note">{GROUP_NOTE[g.key]}</span>
            </header>

            {view === 'cards' ? (
              <ol className="cp-grid">
                {g.entries.map((e) => (
                  <li key={e.sn + e.name} className="cp-card">
                    <div className="cp-card__top">
                      <span className="cp-card__sn">{e.sn.replace(/\.$/, '').padStart(2, '0')}</span>
                      <span className="cp-card__status">{e.status}</span>
                    </div>
                    <h4 className="cp-card__name">{e.name}</h4>
                    <dl className="cp-card__ids">
                      <div className={e.printerNo === 'N/A' ? 'is-na' : ''}><dt>{g.header[2]}</dt><dd>{e.printerNo}</dd></div>
                      <div className={e.personaliserNo === 'N/A' ? 'is-na' : ''}><dt>{g.header[3]}</dt><dd>{e.personaliserNo}</dd></div>
                    </dl>
                    <div className="cp-card__period">
                      <span className="cp-card__k">{g.header[4]}</span>
                      <Period text={e.period} />
                    </div>
                    <dl className="cp-card__checks">
                      <div><dt>{g.header[6]}</dt><dd><Flag value={e.exercise} /></dd></div>
                      <div><dt>{g.header[7]}</dt><dd><Flag value={e.monitoring} /></dd></div>
                    </dl>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="table-scroll cp-table" tabIndex={0}>
                <table>
                  <thead>
                    <tr>{g.header.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {g.entries.map((e) => (
                      <tr key={e.sn + e.name}>
                        <td>{e.sn}</td>
                        <th scope="row">{e.name}</th>
                        <td className="cp-mono">{e.printerNo}</td>
                        <td className="cp-mono">{e.personaliserNo}</td>
                        <td><Period text={e.period} /></td>
                        <td>{e.status}</td>
                        <td><Flag value={e.exercise} /></td>
                        <td><Flag value={e.monitoring} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ),
      )}
      {!shown && <p className="cp-empty">No accredited firm matches “{q.trim()}”.</p>}

      <p className="cp-note">
        <span className="cp-flag is-done">DONE</span> completed · <span className="cp-flag is-tbd">TBD</span> to be determined ·{' '}
        <span className="cp-flag is-na">N/A</span> not applicable. Source: Central Bank of Nigeria,{' '}
        <a href={cbnUrl('/intops/AccredCheqPrinters.html')} target="_blank" rel="noopener noreferrer">Accredited Cheque Printers &amp; Personalizers</a>.
      </p>
    </div>
  )
}
