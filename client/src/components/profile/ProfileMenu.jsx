import {
  FiChevronRight,
  FiHelpCircle,
  FiLock,
  FiLogOut,
  FiMapPin,
  FiPackage,
  FiUser,
} from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

import { useProfile } from '../../hooks/useProfile'

export function ProfileMenu() {
  const navigate = useNavigate()

  const { logout } = useProfile()

  const menuItems = [
    {
      label: 'Personal Information',
      icon: FiUser,
      path: '/profile',
    },
    {
      label: 'My Orders',
      icon: FiPackage,
      path: '/orders',
    },
    {
      label: 'Saved Addresses',
      icon: FiMapPin,
      path: '/addresses',
    },
    {
      label: 'Security',
      icon: FiLock,
      path: '/security',
    },
    {
      label: 'Help & Support',
      icon: FiHelpCircle,
      path: '/help',
    },
  ]

  async function handleLogout() {
    try {
      await logout()

      toast.success('Logged out successfully')

      navigate('/login', { replace: true })
    } catch {
      toast.error('Unable to logout')
    }
  }

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      {menuItems.map(({ label, icon: Icon, path }) => (
        <button
          key={label}
          type="button"
          onClick={() => navigate(path)}
          className="flex w-full items-center justify-between border-b px-5 py-4 text-left transition hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800"
        >
          <div className="flex items-center gap-4">
            <Icon size={18} />

            <span>{label}</span>
          </div>

          <FiChevronRight />
        </button>
      ))}

      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center justify-between px-5 py-4 text-left text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/30"
      >
        <div className="flex items-center gap-4">
          <FiLogOut size={18} />

          <span>Logout</span>
        </div>

        <FiChevronRight />
      </button>
    </div>
  )
}
