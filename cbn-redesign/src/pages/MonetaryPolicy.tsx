import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'
import { SectionShell } from '../components/info/SectionShell'
import { ArrowRight, ArrowUpRight, Play } from '../components/Icons'
import { cbnUrl, mpcBriefings } from '../data/content'
import { useIndicators } from '../data/useCbnData'

export default function MonetaryPolicy() {
  const ind = useIndicators()
  const mpr = ind.find((i) => i.key === 'mpr')!
  const infl = ind.find((i) => i.key === 'inflation')!
  return (
    <>
      <PageHero
        eyebrow="Monetary Policy"
        title="Monetary policy"
        lead="The Monetary Policy Committee (MPC) sets the Monetary Policy Rate to keep inflation low and stable and support sustainable growth."
      />
      <SectionShell route="/monetary-policy" sectionKey="economic">
      <section className="section">
        <div className="nds-container two-col">
          <div className="stat-pair">
            <div className="stat"><span className="stat__label">{mpr.label}</span><span className="stat__value">{mpr.value}%</span></div>
            <div className="stat"><span className="stat__label">{infl.label}</span><span className="stat__value">{infl.value}%</span></div>
          </div>
          <div>
            <h2 className="section__title">Latest decision</h2>
            <p className="lead">The 308th meeting of the MPC was held in November 2026. Read the communiqué for the Committee’s decisions and rationale.</p>
            <div className="hero__actions">
              <a className="nds-button nds-button--primary" href={cbnUrl('/Out/2026/CCD/MPC Communique No 165 of November 2026.pdf')} target="_blank" rel="noopener noreferrer">
                Communiqué No. 165 <ArrowUpRight className="nds-button__icon" />
              </a>
              <a className="nds-button nds-button--outline" href={cbnUrl('/Documents/MonetaryPolicy.html')} target="_blank" rel="noopener noreferrer">
                Policy archive
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="section section--tint">
        <div className="nds-container">
          <h2 className="section__title">Press briefings</h2>
          <ul className="video-grid">
            {mpcBriefings.map((v) => (
              <li key={v.title}>
                <a className="video-card" href={v.href} target="_blank" rel="noopener noreferrer">
                  <span className="video-card__media"><img src={v.image} alt="" loading="lazy" /><span className="video-card__play"><Play /></span></span>
                  <span className="video-card__title">{v.title}</span>
                  <span className="video-card__meta">{v.date} · Watch on YouTube</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="section__foot"><Link to="/statistics" className="text-link">See all rates and indicators <ArrowRight /></Link></p>
        </div>
      </section>
      </SectionShell>
    </>
  )
}
