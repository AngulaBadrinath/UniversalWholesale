import { FiEdit, FiPrinter, FiMail, FiMessageCircle } from 'react-icons/fi'

import { Button } from '../../ui'

export function OrderActions({ onStatus, onPrint, order }) {
  let phone = (order?.shippingAddress?.phone || '').replace(/\D/g, '')
  if (phone.length === 10) phone = `1${phone}`

  const email = order?.shippingAddress?.email

  return (
    <div className="admin-actions">
      <Button className="button--primary" onClick={onStatus}>
        <FiEdit />
        Update Status
      </Button>

      <Button className="button--soft" onClick={onPrint}>
        <FiPrinter />
        Print Invoice
      </Button>

      <Button className="button--soft" as="a" href={`https://wa.me/${phone}`} target="_blank">
        <FiMessageCircle />
        WhatsApp
      </Button>

      <Button className="button--soft" as="a" href={`mailto:${email}`}>
        <FiMail />
        Email
      </Button>
    </div>
  )
}
