import { FiCheckCircle, FiEdit2, FiHome, FiMapPin, FiTrash2 } from 'react-icons/fi'
import { formatDisplayPhone } from '../../utils/phone'

export function AddressCard({ address, onEdit, onDelete, onSetDefault }) {
  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <FiHome className="text-green-600" />

            <h3 className="font-semibold">{address.label}</h3>

            {address.isDefault && (
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                Default
              </span>
            )}
          </div>

          <p className="mt-2 font-medium">{address.fullName}</p>

          <p className="text-sm text-gray-600 dark:text-gray-400">{formatDisplayPhone(address.phone)}</p>
        </div>
      </div>

      {/* Address */}
      <div className="mb-5 flex gap-3 text-sm text-gray-600 dark:text-gray-400">
        <FiMapPin className="mt-1 shrink-0" />

        <div>
          <p>{address.line1}</p>

          {address.line2 && <p>{address.line2}</p>}

          {address.landmark && <p>Near {address.landmark}</p>}

          <p>
            {address.city}, {address.state}
          </p>

          <p>{address.pincode}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onEdit(address)}
          className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          <FiEdit2 size={16} />
          Edit
        </button>

        <button
          type="button"
          onClick={() => onDelete(address.id)}
          className="flex items-center gap-2 rounded-lg border border-red-300 px-4 py-2 text-sm text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/30"
        >
          <FiTrash2 size={16} />
          Delete
        </button>

        {!address.isDefault && (
          <button
            type="button"
            onClick={() => onSetDefault(address.id)}
            className="ml-auto flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700"
          >
            <FiCheckCircle size={16} />
            Set Default
          </button>
        )}
      </div>
    </div>
  )
}
