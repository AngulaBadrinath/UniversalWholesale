export function TableCard({ title, children }) {
  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <h3>{title}</h3>
      </div>

      <div className="admin-card__body">{children}</div>
    </section>
  )
}
