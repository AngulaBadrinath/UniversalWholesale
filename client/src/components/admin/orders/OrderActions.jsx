import { FiEdit, FiPrinter, FiMail, FiMessageCircle } from 'react-icons/fi'

import { Button } from '../../ui'
import { toWhatsAppNumber } from '../../../utils/phone'

export function OrderActions({ onStatus, onPrint, order }) {
  const waPhone = toWhatsAppNumber(order?.shippingAddress?.phone)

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

      {waPhone && (
        <Button className="button--soft" as="a" href={`https://wa.me/${waPhone}`} target="_blank">
          <FiMessageCircle />
          WhatsApp
        </Button>
      )}

      <Button className="button--soft" as="a" href={`mailto:${email}`}>
        <FiMail />
        Email
      </Button>
    </div>
  )
}
