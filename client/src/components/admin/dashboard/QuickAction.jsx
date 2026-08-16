import { Link } from 'react-router-dom'

export function QuickAction({ icon: Icon, title, description, onClick, to }) {
  const content = (
    <>
      {Icon && <Icon size={22} />}

      <div>
        <strong>{title}</strong>

        <small>{description}</small>
      </div>
    </>
  )

  if (to) {
    return (
      <Link className="admin-quick-action" to={to}>
        {content}
      </Link>
    )
  }

  return (
    <button className="admin-quick-action" onClick={onClick} type="button">
      {content}
    </button>
  )
}
