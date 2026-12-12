import { Link } from 'react-router-dom'
import { cbnUrl, contact, primaryNav } from '../data/content'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="nds-container site-footer__grid">
        <div className="site-footer__brand">
          <img src="/assets/cbn-logo.png" alt="" width="52" height="55" />
          <p className="site-footer__name">Central Bank of Nigeria</p>
          <p className="muted">To be a trusted and respected Central Bank promoting confidence in the economy.</p>
        </div>

        <div>
          <h2 className="site-footer__heading">Explore</h2>
          <ul className="plain-list">
            {primaryNav.map((n) => (<li key={n.to}><Link to={n.to}>{n.label}</Link></li>))}
          </ul>
        </div>

        <div>
          <h2 className="site-footer__heading">Resources</h2>
          <ul className="plain-list">
            <li><a href={cbnUrl('/OUT/PUBLICATIONS/BSD/2007/CBNACT.PDF')}>CBN Act, 2007</a></li>
            <li><a href={cbnUrl('/Out/2021/CCD/BOFIA 2020.pdf')}>BOFIA 2020</a></li>
            <li><a href="https://statistics.cbn.gov.ng/shop">Statistics database</a></li>
            <li><a href={cbnUrl('/Documents/ConsumerProtection.html')}>Consumer protection</a></li>
            <li><a href="https://library.cbn.gov.ng/elibrary/">e-Library</a></li>
          </ul>
        </div>

        <div>
          <h2 className="site-footer__heading">Contact</h2>
          <address className="site-footer__address">
            {contact.address.slice(1).map((l) => (<span key={l}>{l}</span>))}
          </address>
          <p><a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a><br /><a href={`mailto:${contact.email}`}>{contact.email}</a></p>
        </div>
      </div>

      <div className="nds-container site-footer__bottom">
        <p>© {YEAR} Central Bank of Nigeria. All rights reserved.</p>
        <ul className="social">
          {contact.social.map((s) => (<li key={s.label}><a href={s.href} rel="noopener noreferrer" target="_blank">{s.label}</a></li>))}
        </ul>
      </div>
    </footer>
  )
}
