import { FiClock, FiCheckCircle, FiPackage, FiTruck, FiHome, FiXCircle } from 'react-icons/fi'

import '../../styles/components/order-timeline.css'

import { ORDER_STATUS } from '../../constants/orderStatus'

const STEPS = [
  { key: ORDER_STATUS.PENDING, label: 'Order Placed', icon: FiClock },
  { key: ORDER_STATUS.CONFIRMED, label: 'Confirmed', icon: FiCheckCircle },
  { key: ORDER_STATUS.PREPARING, label: 'Preparing', icon: FiPackage },
  { key: ORDER_STATUS.READY_FOR_DELIVERY, label: 'Ready for Delivery', icon: FiTruck },
  { key: ORDER_STATUS.DELIVERED, label: 'Delivered', icon: FiHome },
]

export function OrderTimeline({ status }) {
  if (status === ORDER_STATUS.CANCELLED) {
    return (
      <section className="order-timeline">
        <div className="order-timeline__cancelled">
          <FiXCircle />

          <div>
            <h3>Order Cancelled</h3>

            <p>This order has been cancelled.</p>
          </div>
        </div>
      </section>
    )
  }

  const currentIndex = STEPS.findIndex((step) => step.key === status)

  return (
    <section className="order-timeline">
      <h3 className="order-timeline__title">Order Progress</h3>

      <div className="order-timeline__steps">
        {STEPS.map((step, index) => {
          const Icon = step.icon

          let state = 'upcoming'

          if (index < currentIndex) state = 'completed'

          if (index === currentIndex) state = 'active'

          return (
            <div key={step.key} className={`order-step order-step--${state}`}>
              <div className="order-step__icon">
                <Icon />
              </div>

              <div className="order-step__content">
                <strong>{step.label}</strong>

                <small>{step.key}</small>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
