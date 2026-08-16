import { Link } from 'react-router-dom'

import { SectionCard } from '..'

export function RecentCustomers({ customers = [] }) {
  return (
    <SectionCard
      title="Recent Customers"
      actions={
        <Link to="/admin/customers" className="admin-btn admin-btn--secondary">
          View All
        </Link>
      }
    >
      <table className="admin-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Business</th>
            <th>Orders</th>
            <th>Joined</th>
          </tr>
        </thead>

        <tbody>
          {customers.length === 0 ? (
            <tr>
              <td colSpan={4} className="admin-table__empty-cell">
                No customers available
              </td>
            </tr>
          ) : (
            customers.map((customer) => (
              <tr key={customer._id}>
                <td>{customer.name || customer.ownerName}</td>

                <td>{customer.businessName || customer.business || '-'}</td>

                <td>{customer.orders ?? customer.orderCount ?? 0}</td>

                <td>
                  {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : '-'}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </SectionCard>
  )
}
