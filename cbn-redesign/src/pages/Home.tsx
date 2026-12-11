import { Link } from 'react-router-dom'
import DocList from '../components/DocList'
import { ArrowRight, ArrowUpRight, Play } from '../components/Icons'
import Tabs from '../components/Tabs'
import CountUp from '../components/CountUp'
import { cbnUrl, currencyJourney, mandate, mpcBriefings, quickLinks } from '../data/content'
import { useDocumentFeeds, useIndicators } from '../data/useCbnData'

const journeyPreview = currencyJourney.filter((e) => ['1959', '1973', '2007', '2021', '2022'].includes(e.year))

export default function Home() {
  const indicators = useIndicators()
  const feeds = useDocumentFeeds()

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="hero__bg" aria-hidden="true" />
        <div className="nds-container hero__inner">
          <p className="eyebrow eyebrow--light">Since 1959</p>
          <h1 className="hero__title" aria-label="Safeguarding the value of the Naira.">
            {'Safeguarding the value of the Naira.'.split(' ').map((w, i) => (
              <span key={i} className="hero__word" aria-hidden="true" style={{ ['--i' as string]: i }}>
                <span>{w}</span>{' '}
              </span>
            ))}
          </h1>
          <p className="hero__lead">
            The Central Bank of Nigeria keeps prices stable, issues the nation’s currency and promotes a sound financial system for every Nigerian.
          </p>
          <div className="hero__actions">
            <a className="nds-button nds-button--primary btn-on-dark" href={cbnUrl('/Out/2026/CCD/MPC Communique No 165 of November 2026.pdf')} target="_blank" rel="noopener noreferrer">
              Read MPC Communiqué No. 165 <ArrowUpRight className="nds-button__icon" />
            </a>
            <Link className="nds-button btn-ghost-light" to="/currency">The journey of the Naira</Link>
          </div>
        </div>

        {/* Key indicators: anchored to the bottom of the hero */}
        <div className="indicators" role="region" aria-labelledby="indicators-title">
          <div className="nds-container indicators__mobile-link">
            <span id="indicators-title">Key indicators</span>
            <Link to="/statistics">All data</Link>
          </div>
          <div className="nds-container indicators__inner">
            <p className="indicators__title" aria-hidden="true">
              Key indicators
              <Link to="/statistics" tabIndex={-1}>All data <ArrowRight /></Link>
            </p>
            <ul className="indicators__grid plain-list">
              {indicators.map((i, idx) => (
                <li key={i.key} style={{ display: 'contents', ['--i' as string]: idx }}>
                  <a className="indicator" href={cbnUrl(i.path)} target="_blank" rel="noopener noreferrer" title={`${i.label}: ${i.value}${i.unit === '%' ? '%' : ' ' + i.unit} (${i.note})`}>
                    <span className="indicator__label">{i.label}</span>
                    <span className="indicator__value"><CountUp value={i.value} delay={900 + idx * 120} /><span className="indicator__unit">{i.unit}</span></span>
                    <span className="indicator__note">{i.note}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Latest */}
      <section className="section" aria-labelledby="latest-title">
        <div className="nds-container">
          <div className="section__head">
            <div>
              <p className="eyebrow">Latest from the Bank</p>
              <h2 id="latest-title" className="section__title">Announcements & documents</h2>
            </div>
            <Link to="/news" className="text-link">View all <ArrowRight /></Link>
          </div>
          <Tabs
            label="Latest documents"
            tabs={feeds.slice(0, 4).map((f) => ({ key: f.key, label: f.label, content: <DocList items={f.items} limit={5} /> }))}
          />
        </div>
      </section>

      {/* Naira journey */}
      <section className="section section--tint" aria-labelledby="journey-title">
        <div className="nds-container journey-split">
          <div className="journey-split__intro">
            <p className="eyebrow">Our currency</p>
            <h2 id="journey-title" className="section__title">The journey of the Naira</h2>
            <p className="lead">
              From the pound notes of 1959 to the decimal Naira of 1973 and today’s eNaira, every note tells part of Nigeria’s story.
            </p>
            <figure className="journey-split__figure">
              <img src="/assets/naira-notes.jpg" alt="Naira banknotes from ₦5 to ₦1,000 laid out together" loading="lazy" />
            </figure>
            <Link to="/currency" className="nds-button nds-button--primary">Explore the full story <ArrowRight className="nds-button__icon" /></Link>
          </div>
          <ol className="mini-timeline">
            {journeyPreview.map((e) => (
              <li key={e.year} className={e.highlight ? 'is-highlight' : ''}>
                <span className="mini-timeline__year">{e.year}</span>
                <div>
                  <h3 className="mini-timeline__title">{e.title}</h3>
                  <p>{e.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Mandate */}
      <section className="section" aria-labelledby="mandate-title">
        <div className="nds-container">
          <div className="section__head">
            <div>
              <p className="eyebrow">What we do</p>
              <h2 id="mandate-title" className="section__title">Our mandate</h2>
            </div>
            <Link to="/about" className="text-link">About the Bank <ArrowRight /></Link>
          </div>
          <ol className="mandate-grid">
            {mandate.map((m, i) => (
              <li key={m.title} className="mandate-card">
                <span className="mandate-card__num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mandate-card__title">{m.title}</h3>
                <p>{m.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* MPC briefings */}
      <section className="section section--tint" aria-labelledby="mpc-title">
        <div className="nds-container">
          <div className="section__head">
            <div>
              <p className="eyebrow">Monetary Policy Committee</p>
              <h2 id="mpc-title" className="section__title">Press briefings</h2>
            </div>
            <Link to="/monetary-policy" className="text-link">Monetary policy <ArrowRight /></Link>
          </div>
          <ul className="video-grid">
            {mpcBriefings.map((v) => (
              <li key={v.title}>
                <a className="video-card" href={v.href} target="_blank" rel="noopener noreferrer">
                  <span className="video-card__media">
                    <img src={v.image} alt="" loading="lazy" />
                    <span className="video-card__play"><Play /></span>
                  </span>
                  <span className="video-card__title">{v.title}</span>
                  <span className="video-card__meta">{v.date} · Watch on YouTube</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Services */}
      <section className="section" aria-labelledby="services-title">
        <div className="nds-container">
          <div className="section__head">
            <div>
              <p className="eyebrow">Services</p>
              <h2 id="services-title" className="section__title">Quick links</h2>
            </div>
          </div>
          <ul className="service-grid">
            {quickLinks.map((q) => (
              <li key={q.label}>
                <a className="service" href={q.href} target="_blank" rel="noopener noreferrer">
                  <span className="service__logo"><img src={`/assets/logos/${q.logo}`} alt="" width="56" height="56" loading="lazy" decoding="async" /></span>
                  <span className="service__label">{q.label}</span>
                  <ArrowUpRight className="service__arrow" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
