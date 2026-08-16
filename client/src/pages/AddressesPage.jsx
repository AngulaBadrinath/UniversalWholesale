import { useState } from 'react'
import toast from 'react-hot-toast'
import { FiPlus, FiX } from 'react-icons/fi'

import { AddressForm, AddressList } from '../components/address'
import { useAddresses } from '../hooks/useAddresses'

export function AddressesPage() {
  const { addresses, addAddress, updateAddress, deleteAddress, setDefaultAddress } = useAddresses()

  const [editing, setEditing] = useState(null)
  const [open, setOpen] = useState(false)

  function handleAdd() {
    setEditing(null)
    setOpen(true)
  }

  function handleEdit(address) {
    setEditing(address)
    setOpen(true)
  }

  function handleClose() {
    setEditing(null)
    setOpen(false)
  }

  function handleSubmit(data) {
    if (editing) {
      updateAddress(editing.id, data)
      toast.success('Address updated')
    } else {
      addAddress(data)
      toast.success('Address added')
    }

    handleClose()
  }

  function handleDelete(id) {
    if (!window.confirm('Delete this address?')) {
      return
    }

    deleteAddress(id)

    toast.success('Address deleted')
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Saved Addresses</h1>

          <p className="mt-2 text-gray-500">Manage delivery locations for faster checkout.</p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 font-medium text-white transition hover:bg-green-700"
        >
          <FiPlus />
          Add Address
        </button>
      </div>

      <AddressList
        addresses={addresses}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onSetDefault={setDefaultAddress}
      />

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl dark:bg-gray-900">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">{editing ? 'Edit Address' : 'Add Address'}</h2>

              <button onClick={handleClose}>
                <FiX size={24} />
              </button>
            </div>

            <AddressForm initialValues={editing ?? undefined} onSubmit={handleSubmit} />
          </div>
        </div>
      )}
    </section>
  )
}
