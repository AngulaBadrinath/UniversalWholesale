import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="not-found shell">
      <p className="eyebrow">404</p>
      <h1>This aisle is empty.</h1>
      <p>The page you’re looking for isn’t available at this address.</p>
      <Link className="button button--primary" to="/">
        Return home
      </Link>
    </section>
  )
}
