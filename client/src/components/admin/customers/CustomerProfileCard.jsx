import { FiMail, FiPhone } from 'react-icons/fi'
import { formatDisplayPhone } from '../../../utils/phone'

export function CustomerProfileCard({ customer }) {
  const initials = customer.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  return (
    <section className="admin-card">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <div className="admin-avatar admin-avatar--large">{initials}</div>

        <div>
          <h2>{customer.name}</h2>

          <p>{customer.email}</p>
        </div>
      </div>

      <hr />

      <p>
        <FiMail /> {customer.email}
      </p>

      <p>
        <FiPhone /> {formatDisplayPhone(customer.phone)}
      </p>
    </section>
  )
}
