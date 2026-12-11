import PageHero from '../components/PageHero'
import { Mail, Phone, Pin } from '../components/Icons'
import { cbnUrl, contact } from '../data/content'

export default function Contact() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Contact us" lead="Reach the Central Bank of Nigeria head office, or make a complaint about a bank or other financial institution." />
      <section className="section">
        <div className="nds-container contact-grid">
          <div className="contact-card">
            <Pin /><h2>Head office</h2>
            <address>{contact.address.map((l) => (<span key={l}>{l}</span>))}</address>
          </div>
          <div className="contact-card">
            <Phone /><h2>Contact centre</h2>
            <p><a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a></p>
            <p className="muted">Monday to Friday</p>
          </div>
          <div className="contact-card">
            <Mail /><h2>Email</h2>
            <p><a href={`mailto:${contact.email}`}>{contact.email}</a></p>
          </div>
        </div>
      </section>
      <section className="section section--tint">
        <div className="nds-container two-col">
          <div>
            <h2 className="section__title">Have a complaint about your bank?</h2>
            <p className="lead">First raise it with your bank. If it is not resolved, the CBN Consumer Protection department can help.</p>
          </div>
          <div className="align-center">
            <a className="nds-button nds-button--primary" href={cbnUrl('/Documents/ConsumerProtection.html')} target="_blank" rel="noopener noreferrer">Consumer protection</a>
          </div>
        </div>
      </section>
    </>
  )
}
