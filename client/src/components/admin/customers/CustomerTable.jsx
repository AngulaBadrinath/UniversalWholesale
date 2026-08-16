import { CustomerRow } from './CustomerRow'

export function CustomerTable({ customers, busyAction, onToggleStatus, onResetPassword }) {
  if (!customers.length) {
    return (
      <div className="admin-empty">
        <h3>No customers found</h3>

        <p>Try changing your search.</p>
      </div>
    )
  }

  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Customer</th>

            <th>Phone</th>

            <th>Joined</th>

            <th>Status</th>

            <th>Actions</th>

            <th />
          </tr>
        </thead>

        <tbody>
          {customers.map((customer) => (
            <CustomerRow
              key={customer._id}
              customer={customer}
              busyAction={busyAction}
              onToggleStatus={onToggleStatus}
              onResetPassword={onResetPassword}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
