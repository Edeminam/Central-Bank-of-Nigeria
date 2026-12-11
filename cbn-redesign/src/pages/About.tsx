import { Link } from 'react-router-dom'
import { SectionShell } from '../components/info/SectionShell'
import { ArrowRight, ArrowUpRight, Play } from '../components/Icons'
import { cbnUrl, mandate, mpcBriefings } from '../data/content'
import { formatDocDate, useDocumentFeeds } from '../data/useCbnData'

const facts = [
  { value: '1958', label: 'CBN Act passed by Parliament' },
  { value: '1 July 1959', label: 'The Bank opens for business' },
  { value: 'Abuja', label: 'Headquarters, Central Business District' },
  { value: 'CBN Act 2007', label: 'Current legal framework' },
]

const history = [
  { year: '1958', text: 'The Central Bank of Nigeria Act is passed by Parliament.' },
  { year: '1959', text: 'The Bank begins operations on 1 July 1959.' },
  { year: '1991 to 2007', text: 'The Act is amended several times, most recently by the CBN Act, 2007.' },
  { year: '2020', text: 'The Banks and Other Financial Institutions Act (BOFIA) 2020 strengthens the Bank’s supervisory role.' },
]

const HQ_CREDIT = {
  author: 'GodwinPaya',
  source: 'https://commons.wikimedia.org/wiki/File:Central_Bank_of_Nigeria.jpg',
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
}

export default function About() {
  const speeches = useDocumentFeeds().find((f) => f.key === 'speeches')?.items ?? []
  const latestSpeech = speeches[0]
  const latestBriefing = mpcBriefings[0]

  return (
    <>
      {/* Hero: words on the left, the headquarters on the right. Text never sits on the photo. */}
      <section className="about-hero" aria-labelledby="about-title">
        <div className="nds-container about-hero__inner">
          <div className="about-hero__text">
            <nav aria-label="Breadcrumb" className="crumbs">
              <ol>
                <li><Link to="/">Home</Link></li>
                <li aria-current="page">About</li>
              </ol>
            </nav>
            <p className="eyebrow eyebrow--light">About the Bank</p>
            <h1 id="about-title" className="about-hero__title">Nigeria’s central bank, since 1959.</h1>
            <p className="about-hero__lead">
              The apex monetary authority of Nigeria. Our vision is to be a trusted and respected Central Bank promoting confidence in the economy.
            </p>
          </div>
        </div>
        <figure className="about-hero__media">
          <img
            src="/assets/about/cbn-hq-1200.jpg"
            srcSet="/assets/about/cbn-hq-800.jpg 800w, /assets/about/cbn-hq-1200.jpg 1200w, /assets/about/cbn-hq-2000.jpg 2000w"
            sizes="(max-width: 900px) 100vw, 50vw"
            alt="The Central Bank of Nigeria headquarters, a tall granite and dark-glass tower in the Central Business District of Abuja"
            width="2000"
            height="1333"
            fetchPriority="high"
          />
          <figcaption className="photo-credit">
            Headquarters, Abuja. Photo:{' '}
            <a href={HQ_CREDIT.source} target="_blank" rel="noopener noreferrer">{HQ_CREDIT.author}</a>,{' '}
            <a href={HQ_CREDIT.licenseUrl} target="_blank" rel="noopener noreferrer">{HQ_CREDIT.license}</a>
          </figcaption>
        </figure>
      </section>
      <SectionShell route="/about" sectionKey="about">

      {/* Key facts */}
      <section className="about-facts" aria-label="Key facts">
        <div className="nds-container">
          <dl className="about-facts__grid">
            {facts.map((f) => (
              <div key={f.label} className="about-fact">
                <dt className="about-fact__label">{f.label}</dt>
                <dd className="about-fact__value">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="nds-container two-col">
          <div>
            <p className="eyebrow">Our foundation</p>
            <h2 className="section__title">Our legal mandate</h2>
            <p className="lead">
              The Bank was established by the CBN Act of 1958. The CBN Act, 2007 gives it overall control and administration of
              monetary and financial sector policy in Nigeria.
            </p>
            <p>
              The Bank also administers the Banks and Other Financial Institutions Act (BOFIA) 2020, which empowers it to
              regulate banks and other financial institutions, and promotes an efficient payments system.
            </p>
            <ul className="link-stack">
              <li><a href={cbnUrl('/OUT/PUBLICATIONS/BSD/2007/CBNACT.PDF')} target="_blank" rel="noopener noreferrer">CBN Act, 2007 (PDF) <ArrowUpRight /></a></li>
              <li><a href={cbnUrl('/Out/2021/CCD/BOFIA 2020.pdf')} target="_blank" rel="noopener noreferrer">BOFIA 2020 (PDF) <ArrowUpRight /></a></li>
              <li><a href={cbnUrl('/Audios/cbnact/playcbnact.html')} target="_blank" rel="noopener noreferrer">Listen to the CBN Act <ArrowUpRight /></a></li>
            </ul>
          </div>
          <ol className="history-list" aria-label="Key dates">
            {history.map((h) => (
              <li key={h.year}><span className="history-list__year">{h.year}</span><span>{h.text}</span></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--tint">
        <div className="nds-container">
          <p className="eyebrow">What we do</p>
          <h2 className="section__title">Our objects</h2>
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

      {/* Leadership */}
      <section className="section governor" aria-labelledby="governor-title">
        <div className="nds-container governor__grid">
          <figure className="governor__portrait">
            <div className="governor__frame">
              <img src="/assets/about/governor.jpg" alt="Mr. Olayemi Cardoso, Governor of the Central Bank of Nigeria" width="940" height="1176" loading="lazy" decoding="async" />
            </div>
          </figure>

          <div className="governor__text">
            <p className="eyebrow">Leadership</p>
            <h2 id="governor-title" className="governor__name">Mr. Olayemi Cardoso</h2>
            <p className="governor__role">Governor, Central Bank of Nigeria</p>
            <p className="governor__bio">
              The Governor is the Bank’s chief executive. He chairs the Monetary Policy Committee, which sets the Monetary Policy
              Rate, and the Board of Directors of the Bank.
            </p>

            <ul className="governor__links">
              {latestSpeech && (
                <li>
                  <a className="governor__link" href={cbnUrl(latestSpeech.link)} target="_blank" rel="noopener noreferrer">
                    <span className="governor__link-kicker">Latest speech · {formatDocDate(latestSpeech.documentDate)}</span>
                    <span className="governor__link-title">{latestSpeech.description || latestSpeech.title}</span>
                    <ArrowUpRight className="governor__link-icon" />
                  </a>
                </li>
              )}
              <li>
                <a className="governor__link" href={latestBriefing.href} target="_blank" rel="noopener noreferrer">
                  <span className="governor__link-kicker">Watch · {latestBriefing.date}</span>
                  <span className="governor__link-title">{latestBriefing.title}</span>
                  <Play className="governor__link-icon" />
                </a>
              </li>
            </ul>

            <Link to="/monetary-policy" className="text-link">Monetary policy decisions <ArrowRight /></Link>
          </div>
        </div>
      </section>
      </SectionShell>
    </>
  )
}
