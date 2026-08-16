import { FiArrowRight } from 'react-icons/fi'
import { Link } from 'react-router-dom'

/**
 * Temporary page shell for routes whose features land in later phases.
 * Keeps navigation functional without shipping unfinished features.
 */
export function PlaceholderPage({ title, description }) {
  return (
    <section className="placeholder-page shell">
      <p className="eyebrow">COMING SOON</p>
      <h1>{title}</h1>
      <p>{description}</p>
      <Link className="button button--primary" to="/">
        Back to home <FiArrowRight aria-hidden="true" />
      </Link>
    </section>
  )
}