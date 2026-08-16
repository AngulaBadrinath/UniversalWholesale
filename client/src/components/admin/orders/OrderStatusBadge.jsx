const COLORS = {
  pending: '#f59e0b',
  confirmed: '#2563eb',
  preparing: '#8b5cf6',
  ready_for_delivery: '#0ea5e9',
  delivered: '#16a34a',
  cancelled: '#dc2626',
}

export function OrderStatusBadge({ status }) {
  return (
    <span
      style={{
        background: `${COLORS[status] ?? '#64748b'}20`,
        color: COLORS[status] ?? '#64748b',
        padding: '6px 12px',
        borderRadius: '999px',
        fontWeight: 600,
        fontSize: '.82rem',
        textTransform: 'capitalize',
        whiteSpace: 'nowrap',
      }}
    >
      {status.replaceAll('_', ' ')}
    </span>
  )
}
