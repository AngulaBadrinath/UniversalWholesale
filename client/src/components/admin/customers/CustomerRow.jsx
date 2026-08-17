import { Link } from 'react-router-dom'
import { FiEye, FiKey, FiUserCheck, FiUserX } from 'react-icons/fi'
import { formatDisplayPhone } from '../../../utils/phone'

export function CustomerRow({ customer, busyAction, onToggleStatus, onResetPassword }) {
  const initials = customer.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  const busy = busyAction && busyAction.id === customer._id && busyAction.type
  const toggling = busy === 'toggle'
  const resetting = busy === 'reset'

  return (
    <tr>
      <td>
        <div className="admin-customer">
          <div className="admin-avatar">{initials}</div>

          <div>
            <strong>{customer.name}</strong>

            <small>{customer.email}</small>
          </div>
        </div>
      </td>

      <td>{formatDisplayPhone(customer.phone)}</td>

      <td>
        {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : '-'}
      </td>

      <td>
        <span className={customer.isActive ? 'status-active' : 'status-inactive'}>
          {customer.isActive ? 'Active' : 'Deactivated'}
        </span>
      </td>

      <td>
        <div className="admin-actions">
          <button
            type="button"
            className="button button--soft"
            disabled={toggling || resetting}
            onClick={() => onToggleStatus(customer)}
          >
            {customer.isActive ? <FiUserX /> : <FiUserCheck />}

            {customer.isActive ? 'Disable' : 'Enable'}
          </button>

          <button
            type="button"
            className="button button--soft"
            disabled={toggling || resetting}
            onClick={() => onResetPassword(customer)}
          >
            {resetting ? 'Sending...' : <FiKey />}

            {resetting ? 'Sending...' : 'Reset Password'}
          </button>
        </div>
      </td>

      <td>
        <Link to={`/admin/customers/${customer._id}`} className="button button--soft">
          <FiEye />
        </Link>
      </td>
    </tr>
  )
}
