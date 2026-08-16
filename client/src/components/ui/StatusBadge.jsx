import { ORDER_STATUS } from '../../constants/orderStatus'

const STATUS_CLASSES = {
  [ORDER_STATUS.PENDING]: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',

  [ORDER_STATUS.CONFIRMED]: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',

  [ORDER_STATUS.PACKED]: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',

  [ORDER_STATUS.OUT_FOR_DELIVERY]:
    'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',

  [ORDER_STATUS.DELIVERED]: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',

  [ORDER_STATUS.CANCELLED]: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
        STATUS_CLASSES[status] ?? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
      }`}
    >
      {status}
    </span>
  )
}
