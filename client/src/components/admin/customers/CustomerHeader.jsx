import { FiArrowLeft } from 'react-icons/fi'
import { Link } from 'react-router-dom'

export function CustomerHeader({ customer }) {
  return (
    <div className="admin-page-header">
      <div>
        <Link to="/admin/customers" className="button button--ghost">
          <FiArrowLeft />
          Back to Customers
        </Link>

        <h1 style={{ marginTop: 16 }}>{customer.name}</h1>

        <p>{customer.email}</p>
      </div>
    </div>
  )
}
