import { FiCheckCircle, FiClock } from 'react-icons/fi'

import { ORDER_STATUS, STATUS_LABELS } from '../../../constants/orderStatus'

const STEPS = [
  ORDER_STATUS.PENDING,
  ORDER_STATUS.CONFIRMED,
  ORDER_STATUS.PREPARING,
  ORDER_STATUS.READY_FOR_DELIVERY,
  ORDER_STATUS.DELIVERED,
]

export function OrderTimeline({ status, history = [], notes }) {
  const current = STEPS.indexOf(status)

  const timeline = history.length
    ? history
    : status
      ? [{ status, at: new Date().toISOString() }]
      : []

  return (
    <section className="admin-card admin-card--timeline">
      <div className="admin-card__header">
        <h3>Order Timeline</h3>
      </div>

      <div className="order-timeline-admin">
        {STEPS.map((step, index) => (
          <div
            key={step}
            className={`timeline-step ${index <= current ? 'timeline-step--done' : ''}`}
          >
            <div className="timeline-step__icon">
              {index <= current ? <FiCheckCircle /> : <FiClock />}
            </div>

            <span>{STATUS_LABELS[step]}</span>
          </div>
        ))}
      </div>

      {notes && (
        <div className="admin-timeline-notes">
          <strong>Customer note</strong>

          <p>{notes}</p>
        </div>
      )}

      {timeline.length > 0 && (
        <div className="admin-timeline-history">
          <strong>History</strong>

          {timeline
            .slice()
            .reverse()
            .map((entry, index) => (
              <div key={`${entry.status}-${index}`} className="admin-timeline-history__item">
                <div>
                  <strong>{STATUS_LABELS[entry.status] || entry.status}</strong>

                  <small>
                    {entry.at ? new Date(entry.at).toLocaleString() : ''}
                    {entry.updatedBy?.name ? ` · ${entry.updatedBy.name}` : ''}
                  </small>
                </div>

                {entry.note && <p>{entry.note}</p>}
              </div>
            ))}
        </div>
      )}
    </section>
  )
}
