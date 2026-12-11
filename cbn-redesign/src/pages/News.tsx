import DocList from '../components/DocList'
import PageHero from '../components/PageHero'
import Tabs from '../components/Tabs'
import { ArrowUpRight } from '../components/Icons'
import { cbnUrl, documentSections } from '../data/content'
import { useDocumentFeeds } from '../data/useCbnData'

export default function News() {
  const feeds = useDocumentFeeds()
  return (
    <>
      <PageHero eyebrow="News & Documents" title="News & documents" lead="Press releases, circulars, speeches and publications from the Central Bank of Nigeria." />
      <section className="section">
        <div className="nds-container news-layout">
          <Tabs
            label="Documents"
            tabs={feeds.map((f) => ({
              key: f.key,
              label: f.label,
              content: (
                <>
                  <DocList items={f.items} />
                  <a className="text-link" href={cbnUrl(f.more)} target="_blank" rel="noopener noreferrer">Full {f.label.toLowerCase()} archive <ArrowUpRight /></a>
                </>
              ),
            }))}
          />
          <aside className="side-card" aria-labelledby="archives">
            <h2 id="archives" className="side-card__title">Archives</h2>
            <ul className="plain-list plain-list--spaced">
              {documentSections.map((d) => (<li key={d.path}><a href={cbnUrl(d.path)} target="_blank" rel="noopener noreferrer">{d.label}</a></li>))}
            </ul>
          </aside>
        </div>
      </section>
    </>
  )
}
