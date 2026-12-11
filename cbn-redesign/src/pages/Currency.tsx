import { useEffect, useRef } from 'react'
import PageHero from '../components/PageHero'
import { SectionShell } from '../components/info/SectionShell'
import { Artifact } from '../components/Artifacts'
import NoteGallery from '../components/NoteGallery'
import { currencyJourney } from '../data/content'

const care = [
  { title: 'Keep it flat', body: 'Store notes in a wallet or purse. Do not fold, squeeze or staple them.' },
  { title: 'Keep it clean', body: 'Do not write on notes, spray them at events or expose them to water and heat.' },
  { title: 'Spend it right', body: 'Spraying, hawking or selling the Naira is an offence under the CBN Act.' },
  { title: 'Know the features', body: 'Check the watermark, security thread and colour-shifting ink on every note.' },
]

export default function Currency() {
  const timelineRef = useRef<HTMLOListElement>(null)

  // Draw the timeline's spine as the reader scrolls through it.
  useEffect(() => {
    const el = timelineRef.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const anchor = window.innerHeight * 0.6
      const p = Math.min(1, Math.max(0, (anchor - r.top) / r.height))
      el.style.setProperty('--line', String(p))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])

  return (
    <>
      <PageHero
        eyebrow="The Naira"
        title="The journey of the Naira"
        lead="The Central Bank of Nigeria is the sole issuer of legal tender in Nigeria. Our notes and coins are printed and minted by the Nigerian Security Printing and Minting Plc and issued through CBN branches."
        decoration={
          <>
            <Artifact kind="manilla" className="hero-artifact hero-artifact--manilla" />
            <Artifact kind="cowries" className="hero-artifact hero-artifact--cowries" />
          </>
        }
      />
      <SectionShell route="/currency" sectionKey="operations">

      <section className="section">
        <div className="nds-container">
          <figure className="feature-image">
            <img src="/assets/naira-notes.jpg" alt="Current Naira banknotes, including the 2022 redesigned ₦200, ₦500 and ₦1,000 notes" />
          </figure>
        </div>
      </section>

      <section className="section section--flush-top" aria-labelledby="timeline-title">
        <div className="nds-container">
          <p className="eyebrow">1912 to today</p>
          <h2 id="timeline-title" className="section__title">A timeline of Nigeria’s money</h2>
          <ol className="timeline" ref={timelineRef}>
            {currencyJourney.map((e) => (
              <li key={e.year} className={'timeline__item' + (e.highlight ? ' is-highlight' : '') + (e.artifact ? ' has-artifact' : '')}>
                {e.artifact && (
                  <figure className={`artifact artifact--${e.artifact}`} aria-hidden="true">
                    <Artifact kind={e.artifact} />
                    {e.artifactLabel && <figcaption>{e.artifactLabel}</figcaption>}
                  </figure>
                )}
                <span className="timeline__year">{e.year}</span>
                <div className="timeline__card">
                  <h3 className="timeline__title">{e.title}</h3>
                  <p>{e.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <NoteGallery />

      <section className="section naira-extra" aria-labelledby="enaira-title">
        <div className="nds-container naira-extra__grid">
          <div className="naira-extra__card">
            <p className="eyebrow">Digital currency</p>
            <h2 id="enaira-title" className="section__title">The eNaira</h2>
            <p className="lead">Launched on 25 October 2021, the eNaira is the digital form of the Naira, issued and backed by the CBN.</p>
            <p>It holds the same value as cash; ₦1 in eNaira equals ₦1 in notes and is part of the Bank’s work to widen financial inclusion and make payments cheaper and faster.</p>
          </div>
          <div className="naira-extra__card naira-extra__card--care">
            <p className="eyebrow">Clean Notes Policy</p>
            <h2 className="section__title">Caring for the Naira</h2>
            <ul className="care-list">
              {care.map((c) => (<li key={c.title}><strong>{c.title}.</strong> {c.body}</li>))}
            </ul>
          </div>
        </div>
      </section>
      </SectionShell>
    </>
  )
}
