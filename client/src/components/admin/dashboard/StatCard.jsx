import { Link } from 'react-router-dom'

export function StatCard({ title, value, subtitle, icon: Icon, color = 'green', to, trend }) {
  const card = (
    <article className="admin-stat admin-fade">
      <div className={`admin-stat__icon admin-stat__icon--${color}`}>
        {Icon && <Icon size={26} />}
      </div>

      <div className="admin-stat__content">
        <small>{title}</small>
        <h3>{value}</h3>
        <div className="admin-stat__footer">
          <span>{subtitle}</span>
          {trend && <strong className="admin-stat__trend">{trend}</strong>}
        </div>
      </div>
    </article>
  )

  if (to) {
    return (
      <Link to={to} className="admin-stat__link">
        {card}
      </Link>
    )
  }

  return card
}