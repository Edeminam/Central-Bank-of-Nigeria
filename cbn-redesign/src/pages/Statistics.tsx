import PageHero from '../components/PageHero'
import { ArrowUpRight } from '../components/Icons'
import { cbnUrl, statisticsLinks } from '../data/content'
import { useIndicators } from '../data/useCbnData'

export default function Statistics() {
  const indicators = useIndicators()
  return (
    <>
      <PageHero eyebrow="Data & Statistics" title="Data & statistics" lead="Current rates, economic indicators and the full statistical record of the Central Bank of Nigeria." />
      <section className="section">
        <div className="nds-container">
          <h2 className="section__title">Current rates</h2>
          <div className="table-wrap" role="region" aria-label="Current rates" tabIndex={0}>
            <table className="rates-table">
              <thead><tr><th scope="col">Indicator</th><th scope="col">Value</th><th scope="col">Basis</th><th scope="col"><span className="sr-only">Source</span></th></tr></thead>
              <tbody>
                {indicators.map((i) => (
                  <tr key={i.key}>
                    <th scope="row">{i.label}</th>
                    <td className="num" data-label="Value">{i.value} {i.unit}</td>
                    <td className="muted" data-label="Basis">{i.note}</td>
                    <td><a href={cbnUrl(i.path)} target="_blank" rel="noopener noreferrer" className="text-link">History <ArrowUpRight /></a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="section section--tint">
        <div className="nds-container">
          <h2 className="section__title">Browse the data</h2>
          <div className="link-columns">
            {statisticsLinks.map((g) => (
              <div key={g.group}>
                <h3 className="link-columns__heading">{g.group}</h3>
                <ul className="plain-list plain-list--spaced">
                  {g.items.map((it) => (<li key={it.path}><a href={cbnUrl(it.path)} target="_blank" rel="noopener noreferrer">{it.label}</a></li>))}
                </ul>
              </div>
            ))}
          </div>
          <a className="nds-button nds-button--primary" href="https://statistics.cbn.gov.ng/shop" target="_blank" rel="noopener noreferrer">Open the statistics database <ArrowUpRight className="nds-button__icon" /></a>
        </div>
      </section>
    </>
  )
}
