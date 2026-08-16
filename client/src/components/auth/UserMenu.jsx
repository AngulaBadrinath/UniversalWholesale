import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { FiUser, FiPackage, FiMapPin, FiHelpCircle, FiLogOut, FiCheckCircle } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

import { UserAvatar } from './UserAvatar'
import { useProfile } from '../../hooks/useProfile'
import { ACCOUNT_ROUTES } from '../../constants/accountRoutes'
import { AUTH_ROUTES } from '../../constants/authRoutes'

export function UserMenu() {
  const navigate = useNavigate()

  const { user, profile, logout } = useProfile()

  // MongoDB profile is the single source of truth for displayed data.
  // For avatar rendering, keep Firebase photoURL when available.
  const displayName = profile
    ? [profile.firstName, profile.lastName].filter(Boolean).join(' ') || profile.name || getUserName(user)
    : getUserName(user)
  const email = profile?.email || user?.email || ''
  const avatarUser = profile ? { ...user, displayName } : user

  async function handleLogout() {
    try {
      await logout()

      toast.success('Logged out successfully')

      navigate(AUTH_ROUTES.LOGIN)
    } catch {
      toast.error('Unable to logout')
    }
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button className="flex items-center gap-3 rounded-xl px-2 py-1 transition hover:bg-gray-100 dark:hover:bg-gray-800">
          <UserAvatar user={avatarUser} />

          <div className="hidden text-left lg:block">
            <p className="font-medium">{displayName}</p>

            <p className="text-xs text-gray-500">{email}</p>
          </div>
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          sideOffset={8}
          align="end"
          className="z-50 w-72 rounded-2xl border bg-white p-2 shadow-xl dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="border-b px-3 py-3">
            <div className="flex items-center gap-3">
              <UserAvatar user={avatarUser} />

              <div>
                <p className="font-semibold">{displayName}</p>

                <p className="text-sm text-gray-500">{email}</p>

                {profile?.isEmailVerified && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-green-600">
                    <FiCheckCircle />
                    Verified
                  </p>
                )}
              </div>
            </div>
          </div>

          <DropdownMenu.Item
            onClick={() => navigate(ACCOUNT_ROUTES.PROFILE)}
            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 outline-none hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <FiUser />
            My Profile
          </DropdownMenu.Item>

          <DropdownMenu.Item
            onClick={() => navigate(ACCOUNT_ROUTES.ORDERS)}
            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 outline-none hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <FiPackage />
            Order History
          </DropdownMenu.Item>

          <DropdownMenu.Item
            onClick={() => navigate(ACCOUNT_ROUTES.ADDRESSES)}
            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 outline-none hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <FiMapPin />
            Saved Addresses
          </DropdownMenu.Item>

          <DropdownMenu.Item
            onClick={() => navigate(ACCOUNT_ROUTES.HELP)}
            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 outline-none hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <FiHelpCircle />
            Help & Support
          </DropdownMenu.Item>

          <DropdownMenu.Separator className="my-2 h-px bg-gray-200 dark:bg-gray-700" />

          <DropdownMenu.Item
            onClick={handleLogout}
            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-red-600 outline-none hover:bg-red-50 dark:hover:bg-red-950"
          >
            <FiLogOut />
            Logout
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

function getUserName(user) {
  if (!user) return 'Guest'

  return user.displayName || user.email?.split('@')[0] || 'User'
}
