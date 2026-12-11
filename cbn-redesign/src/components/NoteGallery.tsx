import { useLayoutEffect, useRef, useState } from 'react'
import { banknotes, coins } from '../data/content'
import { Artifact } from './Artifacts'

type Filter = 'All' | 'Paper' | 'Polymer'
const FILTERS: Filter[] = ['All', 'Paper', 'Polymer']

/** The Naira family: a gallery of current banknotes with a material filter. */
export default function NoteGallery() {
  const [filter, setFilter] = useState<Filter>('All')
  const [pill, setPill] = useState({ left: 0, width: 0 })
  const btns = useRef<(HTMLButtonElement | null)[]>([])

  useLayoutEffect(() => {
    const measure = () => {
      const el = btns.current[FILTERS.indexOf(filter)]
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth })
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [filter])

  const shown = banknotes.filter((n) => filter === 'All' || n.material === filter)

  return (
    <section className="naira-gallery" aria-labelledby="denoms-title">
      <Artifact kind="rosette" className="naira-gallery__rosette" />
      <div className="nds-container naira-gallery__inner">
        <header className="naira-gallery__head">
          <div>
            <p className="eyebrow eyebrow--light">In circulation</p>
            <h2 id="denoms-title" className="naira-gallery__title">The Naira family</h2>
            <p className="naira-gallery__lead">
              Eight banknotes and three coins. Each note honours Nigerians who shaped the nation.
            </p>
          </div>
          <div className="segmented" role="group" aria-label="Filter banknotes by material">
            <span className="segmented__pill" aria-hidden="true" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} />
            {FILTERS.map((f, i) => (
              <button
                key={f}
                ref={(el) => { btns.current[i] = el }}
                type="button"
                className="segmented__btn"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f}
                <span className="segmented__count">{f === 'All' ? banknotes.length : banknotes.filter((n) => n.material === f).length}</span>
              </button>
            ))}
          </div>
        </header>

        <ul className={`naira-grid naira-grid--${filter.toLowerCase()}`} aria-live="polite">
          {shown.map((n, i) => (
            <li
              key={n.value}
              className={'naira-card' + (filter === 'All' && i === 0 ? ' naira-card--feature' : '')}
              style={{ ['--tone' as string]: n.tone, ['--i' as string]: i }}
            >
              <article className="note">
                <div className="naira-card__media">
                  <img src={n.image} alt={`Detail of the ${n.value} note showing ${n.portrait}`} loading="lazy" decoding="async" style={{ objectPosition: n.focus }} />
                  {n.redesigned && <span className="naira-card__chip naira-card__chip--gold">{filter === 'All' && i === 0 ? `Redesigned ${n.redesigned}` : `New ${n.redesigned}`}</span>}
                </div>
                <div className="naira-card__body">
                  <div className="naira-card__row">
                    <h3 className="naira-card__value">{n.value}</h3>
                    <span className="naira-card__since">{n.material} · {n.since}</span>
                  </div>
                  <p className="naira-card__words">{n.words}</p>
                  <p className="naira-card__portrait">{n.portrait}</p>
                </div>
              </article>
            </li>
          ))}
          {filter === 'All' && (
            <li className="naira-card naira-card--coins" style={{ ['--i' as string]: shown.length }}>
              <article className="naira-coins">
                <Artifact kind="coins" className="naira-coins__art" />
                <div className="naira-card__body">
                  <h3 className="naira-card__value">Coins</h3>
                  <p className="naira-card__words">{coins.join(' · ')}</p>
                  <p className="naira-card__portrait">Minted by the Nigerian Security Printing and Minting Plc.</p>
                </div>
              </article>
            </li>
          )}
        </ul>
      </div>
    </section>
  )
}
