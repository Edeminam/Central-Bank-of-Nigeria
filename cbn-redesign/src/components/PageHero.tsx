import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export default function PageHero({ eyebrow, title, lead, children, decoration }: { eyebrow: string; title: string; lead?: string; children?: ReactNode; decoration?: ReactNode }) {
  return (
    <section className={'page-hero' + (decoration ? ' page-hero--decorated' : '')}>
      {decoration && <div className="page-hero__decoration" aria-hidden="true">{decoration}</div>}
      <div className="nds-container">
        <nav aria-label="Breadcrumb" className="crumbs">
          <ol>
            <li><Link to="/">Home</Link></li>
            <li aria-current="page">{eyebrow}</li>
          </ol>
        </nav>
        <h1 className="page-hero__title">{title}</h1>
        {lead && <p className="page-hero__lead">{lead}</p>}
        {children}
      </div>
    </section>
  )
}
