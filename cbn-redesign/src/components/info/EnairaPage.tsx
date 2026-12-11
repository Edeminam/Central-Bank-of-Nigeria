import type { ReactNode } from 'react'
import { Artifact } from '../Artifacts'
import { ArrowUpRight } from '../Icons'

/**
 * eNaira (cbn.gov.ng/currency/eNaira.html). Every sentence below is the CBN's own wording,
 * unchanged; the layout only groups and emphasises it.
 */

const SITE = 'https://www.enaira.gov.ng'

const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
const IconKey = () => (<svg {...svg}><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M16 7l3 3M14 9l2 2" /></svg>)
const IconWallet = () => (<svg {...svg}><path d="M4 7a2 2 0 0 1 2-2h11v4" /><rect x="3" y="7" width="18" height="13" rx="2.5" /><path d="M16 13.5h2.5" /></svg>)
const IconSend = () => (<svg {...svg}><path d="M4 12h12M12 6l6 6-6 6" /><path d="M20 5v14" /></svg>)
const IconRuler = () => (<svg {...svg}><rect x="2.5" y="8" width="19" height="8" rx="1.5" /><path d="M6.5 8v3M10.5 8v4M14.5 8v3M18.5 8v4" /></svg>)
const IconVault = () => (<svg {...svg}><rect x="3" y="4" width="18" height="15" rx="2.5" /><circle cx="12" cy="11.5" r="3.5" /><path d="M12 8v1M12 14v1M15.5 11.5h-1M9.5 11.5h-1M6 19v1.5M18 19v1.5" /></svg>)
const IconSwap = () => (<svg {...svg}><path d="M4 8h14l-3-3M20 16H6l3 3" /></svg>)

/** Wraps exact phrases of a sentence in <mark> without altering the sentence. */
function emphasise(text: string, phrases: string[]): ReactNode[] {
  const out: ReactNode[] = []
  let rest = text
  let k = 0
  while (rest) {
    const hits = phrases.map((p) => ({ p, i: rest.indexOf(p) })).filter((h) => h.i >= 0).sort((a, b) => a.i - b.i)
    if (!hits.length) {
      out.push(rest)
      break
    }
    const { p, i } = hits[0]
    if (i) out.push(rest.slice(0, i))
    out.push(<mark key={k++}>{p}</mark>)
    rest = rest.slice(i + p.length)
  }
  return out
}

const DEFINITION =
  'eNaira is a Central Bank Digital Currency (CBDC) backed by law, the full sovereignty of Nigeria and issued by the Central Bank of Nigeria as a legal tender.'

export default function EnairaPage() {
  return (
    <div className="en">
      {/* 1. What it is */}
      <section className="en-intro" aria-labelledby="en-def">
        <div className="en-intro__text">
          <p className="eyebrow">Central Bank Digital Currency</p>
          <p id="en-def" className="en-intro__def">
            {emphasise(DEFINITION, ['Central Bank Digital Currency (CBDC)', 'backed by law', 'the full sovereignty of Nigeria', 'legal tender'])}
          </p>
        </div>

        <div className="en-card" aria-hidden="true">
          <Artifact kind="rosette" className="en-card__rosette" />
          <Artifact kind="enaira" className="en-card__circuit" />
          <div className="en-card__top">
            <span className="en-card__chip" />
            <span className="en-card__brand">
              <img src="/assets/pages/1184dced02f2.jpg" alt="" />
            </span>
          </div>
          <span className="en-card__glyph">₦</span>
          <div className="en-card__foot">
            <span>Central Bank of Nigeria</span>
            <span>Legal tender</span>
          </div>
        </div>
      </section>

      {/* 2. Used like cash */}
      <section className="en-cash" aria-labelledby="en-cash-title">
        <div className="en-pair" aria-hidden="true">
          <div className="en-pair__tile en-pair__tile--cash">
            <Artifact kind="naira-note" className="en-pair__art" />
            <span>Naira</span>
          </div>
          <span className="en-pair__eq">=</span>
          <div className="en-pair__tile en-pair__tile--digital">
            <Artifact kind="enaira" className="en-pair__art" />
            <span>eNaira</span>
          </div>
        </div>
        <div>
          <h2 id="en-cash-title" className="en-h">Used just like cash</h2>
          <p className="en-lead">It is the digital form of the Naira and is used just like cash.</p>
        </div>
      </section>

      {/* 3. The wallet */}
      <section className="en-wallet" aria-labelledby="en-wallet-title">
        <div className="en-wallet__head">
          <p className="eyebrow">eNaira wallet</p>
          <h2 id="en-wallet-title" className="en-h">The eNaira wallet</h2>
          <p className="en-body">The eNaira wallet is a digital storage that holds the eNaira. The eNaira wallet is required to access, hold and use eNaira.</p>
        </div>
        <ol className="en-steps">
          {[
            { n: '01', label: 'Access', icon: <IconKey /> },
            { n: '02', label: 'Hold', icon: <IconWallet /> },
            { n: '03', label: 'Use', icon: <IconSend /> },
          ].map((s) => (
            <li key={s.label} className="en-step">
              <span className="en-step__icon">{s.icon}</span>
              <span className="en-step__n">{s.n}</span>
              <span className="en-step__label">{s.label}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Functions of money */}
      <section className="en-roles" aria-labelledby="en-roles-title">
        <p id="en-roles-title" className="en-roles__line">eNaira is a unit of account, store of value and medium of exchange.</p>
        <ul className="en-roles__grid">
          {[
            { t: 'Unit of account', icon: <IconRuler /> },
            { t: 'Store of value', icon: <IconVault /> },
            { t: 'Medium of exchange', icon: <IconSwap /> },
          ].map((r, i) => (
            <li key={r.t} className="en-role" style={{ ['--i' as string]: i }}>
              <span className="en-role__icon">{r.icon}</span>
              <span className="en-role__t">{r.t}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. More information */}
      <section className="en-cta" aria-label="eNaira website">
        <a className="en-cta__logo" href={SITE} target="_blank" rel="noopener noreferrer">
          <img src="/assets/pages/1184dced02f2.jpg" alt="eNaira" width={400} height={127} />
        </a>
        <p className="en-cta__text">
          For more information on the eNaira, please visit the eNaira website at{' '}
          <a href={SITE} target="_blank" rel="noopener noreferrer">www.enaira.gov.ng</a>
        </p>
        <a className="nds-button nds-button--primary en-cta__btn" href={SITE} target="_blank" rel="noopener noreferrer">
          Visit eNaira website <ArrowUpRight className="nds-button__icon" />
        </a>
      </section>
    </div>
  )
}
