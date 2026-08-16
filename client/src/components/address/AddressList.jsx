import { AddressCard } from './AddressCard'
import { EmptyAddresses } from './EmptyAddresses'

export function AddressList({ addresses, onEdit, onDelete, onSetDefault }) {
  if (!addresses.length) {
    return <EmptyAddresses />
  }

  return (
    <div className="space-y-5">
      {addresses.map((address) => (
        <AddressCard
          key={address.id}
          address={address}
          onEdit={onEdit}
          onDelete={onDelete}
          onSetDefault={onSetDefault}
        />
      ))}
    </div>
  )
}
