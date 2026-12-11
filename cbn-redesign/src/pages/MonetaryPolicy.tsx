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
      <section className="mpc-decision" aria-labelledby="mpc-decision-title">
        <div className="mpc-decision__text">
          <p className="eyebrow eyebrow--light">Monetary Policy Committee</p>
          <h2 id="mpc-decision-title" className="mpc-decision__title">Latest decision</h2>
          <p className="mpc-decision__lead">The 308th meeting of the MPC was held in November 2026. Read the communiqué for the Committee’s decisions and rationale.</p>
          <div className="mpc-decision__actions">
            <a className="nds-button nds-button--primary" href={cbnUrl('/Out/2026/CCD/MPC Communique No 165 of November 2026.pdf')} target="_blank" rel="noopener noreferrer">
              Communiqué No. 165 <ArrowUpRight className="nds-button__icon" />
            </a>
            <a className="nds-button nds-button--outline" href={cbnUrl('/Documents/MonetaryPolicy.html')} target="_blank" rel="noopener noreferrer">
              Policy archive
            </a>
          </div>
        </div>
        <dl className="mpc-decision__stats">
          <div className="mpc-stat"><dt>{mpr.label}</dt><dd>{mpr.value}<span>%</span></dd></div>
          <div className="mpc-stat"><dt>{infl.label}</dt><dd>{infl.value}<span>%</span></dd></div>
        </dl>
      </section>
      <section className="section mpc-briefings" aria-labelledby="mpc-briefings-title">
        <div className="nds-container">
          <div className="mpc-briefings__head">
            <h2 id="mpc-briefings-title" className="section__title">Press briefings</h2>
            <Link to="/statistics" className="text-link">See all rates and indicators <ArrowRight /></Link>
          </div>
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
        </div>
      </section>
      </SectionShell>
    </>
  )
}
