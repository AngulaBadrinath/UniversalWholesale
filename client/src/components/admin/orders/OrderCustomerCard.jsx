import { formatDisplayPhone } from '../../../utils/phone'

export function OrderCustomerCard({ order }) {
  const customer = order.shippingAddress

  const email = customer.email || order.user?.email
  const phone = customer.phone || order.user?.phone
  const name = customer.ownerName || order.user?.name

  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <h3>Customer</h3>
      </div>

      <div className="admin-card__body">
        <p>
          <strong>Name</strong>
          <br />
          {name}
        </p>

        <p>
          <strong>Business</strong>
          <br />
          {customer.businessName}
        </p>

        <p>
          <strong>Phone</strong>
          <br />
          {formatDisplayPhone(phone)}
        </p>

        {email && (
          <p>
            <strong>Email</strong>
            <br />
            {email}
          </p>
        )}
      </div>
    </section>
  )
}
