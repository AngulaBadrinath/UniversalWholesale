import { Card, CardBody } from '../../ui'

export function CategoryStats({ categories }) {
  const total = categories.length
  const active = categories.filter((c) => c.isActive !== false).length
  const inactive = total - active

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
            <div className="admin-stat__value" style={{ color: 'var(--success, #10b981)' }}>{active}</div>
            <div className="admin-stat__label">Active (Live in Store)</div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <div className="admin-stat">
            <div className="admin-stat__value" style={{ color: inactive > 0 ? 'var(--warning, #f59e0b)' : 'var(--text-muted)' }}>
              {inactive}
            </div>
            <div className="admin-stat__label">Inactive (Hidden)</div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}