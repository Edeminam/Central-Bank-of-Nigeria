import { useMemo, useState } from 'react'
import { usePageDoc } from '../../content'
import { cbnUrl } from '../../data/content'
import { StackedBars } from './Charts'

/**
 * Monthly Statistics on Wholesale RTGS Transactions (cbn.gov.ng/intops/MonthlyRTGSstats.html).
 * Figures are read from the CBN's published table, unchanged.
 */

type Row = { date: Date; raw: string; volume: number; value: number; volumeText: string; valueText: string }

const num = (s: string) => Number(s.replace(/,/g, ''))
const TN = 1e12

function parse(html: string): Row[] {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const rows: Row[] = []
  doc.querySelectorAll('tr').forEach((tr) => {
    const c = [...tr.querySelectorAll('td')].map((td) => td.textContent?.trim() ?? '')
    const m = c[0]?.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
    if (!m || c.length < 3) return
    rows.push({ date: new Date(+m[3], +m[2] - 1, +m[1]), raw: c[0], volume: num(c[1]), value: num(c[2]), volumeText: c[1], valueText: c[2] })
  })
  return rows.sort((a, b) => a.date.getTime() - b.date.getTime())
}

const month = (d: Date, style: 'long' | 'short' = 'long') => d.toLocaleDateString('en-GB', { month: style, year: 'numeric' })
const tn = (v: number, dp = 2) => `₦${(v / TN).toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp })}tn`
const int = (v: number) => v.toLocaleString('en-GB')
const pct = (a: number, b: number) => ((a - b) / b) * 100

function Change({ now, prev }: { now: number; prev: number }) {
  const p = pct(now, prev)
  const up = p >= 0
  return (
    <span className={'rtgs-change ' + (up ? 'is-up' : 'is-down')}>
      <span aria-hidden="true">{up ? '▲' : '▼'}</span> {Math.abs(p).toFixed(1)}%<span className="sr-only">{up ? ' increase' : ' decrease'}</span> on the previous month
    </span>
  )
}

export default function RtgsStats() {
  const doc = usePageDoc('rtgs-statistics')
  const rows = useMemo(() => (doc ? parse(doc.html) : []), [doc])
  const [order, setOrder] = useState<'new' | 'old'>('new')

  if (!doc) return <div className="rtgs is-loading" aria-busy="true" />
  if (!rows.length) return <div className="article" dangerouslySetInnerHTML={{ __html: doc.html }} />

  const last = rows[rows.length - 1]
  const prev = rows[rows.length - 2]
  const peak = rows.reduce((a, b) => (b.value > a.value ? b : a))
  const totalValue = rows.reduce((s, r) => s + r.value, 0)
  const totalVolume = rows.reduce((s, r) => s + r.volume, 0)
  const span = `${month(rows[0].date, 'short')} to ${month(last.date, 'short')}`
  const table = order === 'new' ? [...rows].reverse() : rows

  return (
    <div className="rtgs">
      {/* Headline */}
      <section className="rtgs-hero" aria-labelledby="rtgs-latest">
        <div className="rtgs-hero__main">
          <p className="eyebrow eyebrow--light">Latest month · {month(last.date)}</p>
          <h2 id="rtgs-latest" className="sr-only">Latest month</h2>
          <div className="rtgs-hero__figs">
            <div>
              <span className="rtgs-hero__label">Value settled</span>
              <span className="rtgs-hero__value">{tn(last.value)}</span>
              {prev && <Change now={last.value} prev={prev.value} />}
            </div>
            <div>
              <span className="rtgs-hero__label">Transactions</span>
              <span className="rtgs-hero__value">{int(last.volume)}</span>
              {prev && <Change now={last.volume} prev={prev.volume} />}
            </div>
          </div>
        </div>
        <dl className="rtgs-hero__facts">
          <div><dt>Highest month by value</dt><dd>{tn(peak.value)} <small>{month(peak.date, 'short')}</small></dd></div>
          <div><dt>Total value, {span}</dt><dd>{tn(totalValue)}</dd></div>
          <div><dt>Total transactions, {span}</dt><dd>{int(totalVolume)}</dd></div>
        </dl>
      </section>

      {/* Charts: two measures, two charts (never a dual axis) */}
      <section className="rtgs-charts" aria-label="Monthly trends">
        <figure className="rtgs-chart">
          <figcaption>
            <span className="rtgs-chart__title">Value of transactions</span>
            <span className="rtgs-chart__unit">₦ trillion, monthly</span>
          </figcaption>
          <StackedBars
            rows={rows.map((r) => ({ date: r.date, values: { v: r.value / TN } }))}
            series={[{ key: 'v', label: 'Value', color: 'var(--viz-1)' }]}
            format={(v) => `₦${v.toLocaleString('en-GB', { maximumFractionDigits: v < 10 ? 1 : 0 })}tn`}
            label={`Monthly value of wholesale RTGS transactions, ${span}`}
            height={260}
          />
        </figure>
        <figure className="rtgs-chart">
          <figcaption>
            <span className="rtgs-chart__title">Volume of transactions</span>
            <span className="rtgs-chart__unit">Number of transactions, monthly</span>
          </figcaption>
          <StackedBars
            rows={rows.map((r) => ({ date: r.date, values: { n: r.volume } }))}
            series={[{ key: 'n', label: 'Transactions', color: 'var(--viz-1)' }]}
            format={(v) => (v >= 1000 ? `${(v / 1000).toLocaleString('en-GB', { maximumFractionDigits: 1 })}k` : String(v))}
            label={`Monthly number of wholesale RTGS transactions, ${span}`}
            height={260}
          />
        </figure>
      </section>

      {/* Full data */}
      <section className="rtgs-table" aria-labelledby="rtgs-table-title">
        <div className="rtgs-table__head">
          <div>
            <h2 id="rtgs-table-title" className="rtgs-table__title">Monthly figures</h2>
            <p className="rtgs-table__sub">(Volume &amp; Value)</p>
          </div>
          <div className="mpc-seg" role="group" aria-label="Sort order">
            <button type="button" aria-pressed={order === 'new'} className={order === 'new' ? 'is-on' : ''} onClick={() => setOrder('new')}>Newest first</button>
            <button type="button" aria-pressed={order === 'old'} className={order === 'old' ? 'is-on' : ''} onClick={() => setOrder('old')}>Oldest first</button>
          </div>
        </div>
        <div className="table-scroll" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col" className="is-num">Volume</th>
                <th scope="col" className="is-num">Value (₦)</th>
                <th scope="col" className="is-num rtgs-table__tn">In trillions</th>
              </tr>
            </thead>
            <tbody>
              {table.map((r) => (
                <tr key={r.raw} className={r === peak ? 'is-peak' : r === last ? 'is-latest' : ''}>
                  <th scope="row">
                    {month(r.date)}
                    {r === last && <span className="rtgs-tag">Latest</span>}
                    {r === peak && <span className="rtgs-tag rtgs-tag--gold">Highest</span>}
                  </th>
                  <td className="is-num" data-label="Volume">{r.volumeText}</td>
                  <td className="is-num" data-label="Value (₦)">{r.valueText}</td>
                  <td className="is-num rtgs-table__tn">{tn(r.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="rtgs-note">
          Source: Central Bank of Nigeria,{' '}
          <a href={cbnUrl('/intops/MonthlyRTGSstats.html')} target="_blank" rel="noopener noreferrer">Monthly Statistics on Wholesale RTGS Transactions</a>. Each month is dated
          to its first day in the CBN table (for example 01/01/2026 is January 2026). Trillion figures are rounded; the Value column is exact.
        </p>
      </section>
    </div>
  )
}
