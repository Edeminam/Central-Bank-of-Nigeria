import { useEffect, useMemo, useState } from 'react'
import { usePageDoc } from '../../content'
import { cbnUrl, mpcBriefings } from '../../data/content'
import { ArrowUpRight, FileIcon, Play } from '../Icons'

/**
 * Calendar of Meetings: the MPC schedule published on cbn.gov.ng/MonetaryPolicy/calendar.html,
 * read from the imported page (so a re-import updates it) and shown as a year planner,
 * a schedule and the original table.
 */

type Meeting = { month: string; no: number; day1: Date; day2: Date; d1: string; d2: string }

const DAY = 86_400_000
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** Known communiqués (only those the site links to). */
const COMMUNIQUE: Record<number, { label: string; href: string }> = {
  308: { label: 'Communiqué No. 165', href: cbnUrl('/Out/2026/CCD/MPC Communique No 165 of November 2026.pdf') },
}

const ordinal = (n: number) => {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'
  return `${n}${s}`
}
const parseDay = (s: string) => {
  const d = new Date(s.replace(/\./g, '').trim())
  return Number.isNaN(d.getTime()) ? null : new Date(d.getFullYear(), d.getMonth(), d.getDate())
}
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
const startOfToday = () => {
  const n = new Date()
  return new Date(n.getFullYear(), n.getMonth(), n.getDate())
}

function parse(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const title = doc.querySelector('h2')?.textContent?.trim() || 'MPC Meeting Calendar'
  const meetings: Meeting[] = []
  doc.querySelectorAll('tr').forEach((tr) => {
    const c = [...tr.querySelectorAll('td')].map((td) => td.textContent?.replace(/\s+/g, ' ').trim() ?? '')
    if (c.length < 4 || !/^\d+$/.test(c[1])) return
    const day1 = parseDay(c[2])
    const day2 = parseDay(c[3])
    if (day1 && day2) meetings.push({ month: c[0], no: Number(c[1]), day1, day2, d1: c[2], d2: c[3] })
  })
  return { title, meetings }
}

function status(m: Meeting, today: Date) {
  if (today > m.day2) return 'held' as const
  if (today >= m.day1) return 'live' as const
  return 'upcoming' as const
}
const STATUS_LABEL = { held: 'Held', live: 'In session', upcoming: 'Upcoming' }

const range = (m: Meeting) =>
  m.day1.getMonth() === m.day2.getMonth()
    ? `${m.day1.getDate()}–${m.day2.getDate()} ${MONTHS[m.day1.getMonth()]} ${m.day1.getFullYear()}`
    : `${m.day1.getDate()} ${MONTHS[m.day1.getMonth()]} – ${m.day2.getDate()} ${MONTHS[m.day2.getMonth()]} ${m.day2.getFullYear()}`

/** iCalendar file with all-day events for the given meetings. */
function downloadIcs(list: Meeting[], name: string) {
  const ymd = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CBN redesign//MPC calendar//EN', 'CALSCALE:GREGORIAN']
  for (const m of list) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:mpc-${m.no}@cbn.gov.ng`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(m.day1)}`,
      `DTEND;VALUE=DATE:${ymd(new Date(m.day2.getTime() + DAY))}`,
      `SUMMARY:${ordinal(m.no)} MPC Meeting (Central Bank of Nigeria)`,
      `DESCRIPTION:Monetary Policy Committee meeting no. ${m.no}. Day 1: ${m.d1}. Day 2: ${m.d2}.`,
      'URL:https://www.cbn.gov.ng/MonetaryPolicy/calendar.html',
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function renderMonth(year: number, month: number, meetings: Meeting[], today: Date, focus: number | null, pick: (no: number) => void) {
  const first = new Date(year, month, 1)
  const lead = (first.getDay() + 6) % 7 // Monday-first
  const days = new Date(year, month + 1, 0).getDate()
  const inMonth = meetings.filter((m) => m.day1.getMonth() === month || m.day2.getMonth() === month)
  const cells: (Date | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1))]
  while (cells.length % 7) cells.push(null)
  return (
    <div key={month} className={'cal-month' + (inMonth.length ? ' has-meeting' : '') + (today.getFullYear() === year && today.getMonth() === month ? ' is-now' : '')}>
      <div className="cal-month__head">
        <span className="cal-month__name">{MONTHS[month]}</span>
        {inMonth.map((m) => (
          <span key={m.no} className={'cal-month__tag is-' + status(m, today)}>{ordinal(m.no)}</span>
        ))}
      </div>
      <div className="cal-grid" role="grid" aria-label={`${MONTHS[month]} ${year}`}>
        {WEEK.map((w) => (
          <span key={w} className="cal-grid__dow" aria-hidden="true">{w[0]}</span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={i} className="cal-day is-blank" aria-hidden="true" />
          const m = meetings.find((x) => sameDay(x.day1, d) || sameDay(x.day2, d))
          const weekend = d.getDay() === 0 || d.getDay() === 6
          const cls =
            'cal-day' +
            (weekend ? ' is-weekend' : '') +
            (sameDay(d, today) ? ' is-today' : '') +
            (m ? ` is-meeting is-${status(m, today)} ${sameDay(m.day1, d) ? 'is-d1' : 'is-d2'}` : '') +
            (m && focus === m.no ? ' is-focus' : '')
          if (!m) return <span key={i} className={cls}>{d.getDate()}</span>
          return (
            <button
              key={i}
              type="button"
              className={cls}
              onClick={() => pick(m.no)}
              aria-label={`${d.getDate()} ${MONTHS[month]} ${year}: ${ordinal(m.no)} MPC meeting, ${sameDay(m.day1, d) ? 'Day 1' : 'Day 2'} (${STATUS_LABEL[status(m, today)]})`}
            >
              {d.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function MpcCalendar() {
  const doc = usePageDoc('calendar-of-meetings')
  const data = useMemo(() => (doc ? parse(doc.html) : null), [doc])
  const [today, setToday] = useState(startOfToday)
  const [focus, setFocus] = useState<number | null>(null)
  const [view, setView] = useState<'year' | 'table'>('year')

  // keep "today" right if the tab stays open past midnight
  useEffect(() => {
    const t = setInterval(() => setToday(startOfToday()), 60_000)
    return () => clearInterval(t)
  }, [])

  if (!data) return <div className="mpc-cal is-loading" aria-busy="true" />
  const { title, meetings } = data
  if (!meetings.length) return <div className="article" dangerouslySetInnerHTML={{ __html: doc!.html }} />

  const year = meetings[0].day1.getFullYear()
  const held = meetings.filter((m) => status(m, today) === 'held').length
  const next = meetings.find((m) => status(m, today) !== 'held')
  const latest = [...meetings].reverse().find((m) => status(m, today) === 'held')
  const daysTo = next ? Math.round((next.day1.getTime() - today.getTime()) / DAY) : 0

  // position on the year rail (0 to 100)
  const yStart = new Date(year, 0, 1).getTime()
  const yLen = new Date(year + 1, 0, 1).getTime() - yStart
  const pos = (d: Date) => ((d.getTime() - yStart) / yLen) * 100
  const todayPos = Math.min(100, Math.max(0, pos(today)))

  const pick = (no: number) => {
    setFocus(no)
    document.getElementById(`mpc-${no}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div className="mpc-cal">
      {/* Overview */}
      <section className="mpc-cal__hero" aria-labelledby="mpc-cal-title">
        <div className="mpc-cal__hero-top">
          <div>
            <p className="eyebrow eyebrow--light">Monetary Policy Committee</p>
            <h2 id="mpc-cal-title" className="mpc-cal__title">{title}</h2>
            <p className="mpc-cal__sub">
              {meetings.length} meetings · two days each · {held} of {meetings.length} held
            </p>
          </div>
          <div className="mpc-cal__status" aria-live="polite">
            {next ? (
              <>
                <span className="mpc-cal__status-label">{status(next, today) === 'live' ? 'In session now' : 'Next meeting'}</span>
                <span className="mpc-cal__status-main">{ordinal(next.no)} MPC</span>
                <span className="mpc-cal__status-date">{range(next)}</span>
                {status(next, today) === 'upcoming' && (
                  <span className="mpc-cal__count">
                    <b>{daysTo}</b> {daysTo === 1 ? 'day' : 'days'} to go
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="mpc-cal__status-label">All {year} meetings held</span>
                {latest && <span className="mpc-cal__status-main">{ordinal(latest.no)} MPC</span>}
                {latest && <span className="mpc-cal__status-date">Latest: {range(latest)}</span>}
              </>
            )}
          </div>
        </div>

        <div className="mpc-rail" aria-hidden="true">
          <div className="mpc-rail__track">
            <span className="mpc-rail__done" style={{ width: `${todayPos}%` }} />
            {meetings.map((m) => (
              <button
                key={m.no}
                type="button"
                tabIndex={-1}
                className={'mpc-rail__pin is-' + status(m, today)}
                style={{ left: `${pos(m.day1)}%` }}
                onClick={() => pick(m.no)}
              >
                <span>{ordinal(m.no)}</span>
              </button>
            ))}
            {today.getFullYear() === year && <span className="mpc-rail__today" style={{ left: `${todayPos}%` }}><span>Today</span></span>}
          </div>
          <div className="mpc-rail__months">
            {MONTHS.map((m) => (
              <span key={m}>{m.slice(0, 3)}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <div className="mpc-cal__bar">
        <div className="mpc-seg" role="tablist" aria-label="Calendar view">
          <button type="button" role="tab" aria-selected={view === 'year'} className={view === 'year' ? 'is-on' : ''} onClick={() => setView('year')}>
            Year planner
          </button>
          <button type="button" role="tab" aria-selected={view === 'table'} className={view === 'table' ? 'is-on' : ''} onClick={() => setView('table')}>
            Table
          </button>
        </div>
        <ul className="mpc-legend" aria-label="Key">
          <li><i className="is-held" /> Held</li>
          <li><i className="is-upcoming" /> Upcoming</li>
          <li><i className="is-today" /> Today</li>
        </ul>
        <button type="button" className="nds-button nds-button--outline mpc-cal__ics" onClick={() => downloadIcs(meetings, `mpc-calendar-${year}.ics`)}>
          Add all to my calendar
        </button>
      </div>

      {view === 'year' ? (
        <div className="cal-year" aria-label={`${year} year planner`}>
          {MONTHS.map((_, i) => renderMonth(year, i, meetings, today, focus, pick))}
        </div>
      ) : (
        <div className="table-scroll mpc-table" tabIndex={0}>
          <table>
            <caption>{title}</caption>
            <thead>
              <tr>
                <th scope="col">Months</th>
                <th scope="col">Meeting No.</th>
                <th scope="col">Day 1</th>
                <th scope="col">Day 2</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {meetings.map((m) => (
                <tr key={m.no}>
                  <th scope="row">{m.month}</th>
                  <td>{m.no}</td>
                  <td>{m.d1}</td>
                  <td>{m.d2}</td>
                  <td><span className={'mpc-chip is-' + status(m, today)}>{STATUS_LABEL[status(m, today)]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Schedule */}
      <section className="mpc-sched" aria-labelledby="mpc-sched-title">
        <h3 id="mpc-sched-title" className="mpc-sched__title">Meeting schedule</h3>
        <ol className="mpc-sched__list">
          {meetings.map((m) => {
            const st = status(m, today)
            const brief = mpcBriefings.find((b) => b.title.startsWith(ordinal(m.no)))
            const comm = COMMUNIQUE[m.no]
            return (
              <li
                key={m.no}
                id={`mpc-${m.no}`}
                className={'mpc-meet is-' + st + (focus === m.no ? ' is-focus' : '') + (next?.no === m.no ? ' is-next' : '')}
                onMouseEnter={() => setFocus(m.no)}
                onMouseLeave={() => setFocus(null)}
              >
                <div className="mpc-meet__date" aria-hidden="true">
                  <span className="mpc-meet__mon">{MONTHS[m.day1.getMonth()].slice(0, 3)}</span>
                  <span className="mpc-meet__days">
                    {m.day1.getDate()}
                    <small>–</small>
                    {m.day2.getDate()}
                  </span>
                </div>
                <div className="mpc-meet__body">
                  <div className="mpc-meet__top">
                    <h4 className="mpc-meet__name">{ordinal(m.no)} MPC Meeting</h4>
                    <span className={'mpc-chip is-' + st}>{st === 'upcoming' && next?.no === m.no ? 'Next' : STATUS_LABEL[st]}</span>
                  </div>
                  <dl className="mpc-meet__days-list">
                    <div><dt>Day 1</dt><dd>{WEEKDAY[m.day1.getDay()]}, {m.d1}</dd></div>
                    <div><dt>Day 2</dt><dd>{WEEKDAY[m.day2.getDay()]}, {m.d2}</dd></div>
                  </dl>
                  <div className="mpc-meet__actions">
                    {comm && (
                      <a className="mpc-act" href={comm.href} target="_blank" rel="noopener noreferrer">
                        <FileIcon /> {comm.label} <ArrowUpRight className="mpc-act__ext" />
                      </a>
                    )}
                    {brief && (
                      <a className="mpc-act" href={brief.href} target="_blank" rel="noopener noreferrer">
                        <Play /> Press briefing <ArrowUpRight className="mpc-act__ext" />
                      </a>
                    )}
                    {st !== 'held' && (
                      <button type="button" className="mpc-act" onClick={() => downloadIcs([m], `mpc-${m.no}.ics`)}>
                        Add to calendar
                      </button>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
        <p className="mpc-cal__note">
          Dates as published by the Central Bank of Nigeria on its{' '}
          <a href={cbnUrl('/MonetaryPolicy/calendar.html')} target="_blank" rel="noopener noreferrer">MPC calendar</a>.
        </p>
      </section>
    </div>
  )
}
