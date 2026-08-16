import { Card, CardBody } from '../../ui'

export function CategoryStats({ categories }) {
  const total = categories.length
  const active = categories.filter((c) => c.isActive).length

  return (
    <div className="admin-stats-grid">
      <Card>
        <CardBody>
          <div className="admin-stat">
            <div className="admin-stat__value">{total}</div>
            <div className="admin-stat__label">Total Categories</div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <div className="admin-stat">
            <div className="admin-stat__value">{active}</div>
            <div className="admin-stat__label">Active</div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}