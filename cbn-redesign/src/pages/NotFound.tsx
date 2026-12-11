import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'

export default function NotFound() {
  return (
    <PageHero eyebrow="Not found" title="Page not found" lead="The page you were looking for has moved or does not exist.">
      <Link to="/" className="nds-button nds-button--primary">Go to the home page</Link>
    </PageHero>
  )
}
