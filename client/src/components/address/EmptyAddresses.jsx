import { FiMapPin } from 'react-icons/fi'
import { EmptyState } from '../ui'

export function EmptyAddresses() {
  return (
    <EmptyState
      icon={FiMapPin}
      title="No Saved Addresses"
      description="Add your delivery address to enjoy faster checkout on wholesale orders."
    />
  )
}
