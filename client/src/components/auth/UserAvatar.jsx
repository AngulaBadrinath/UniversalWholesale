import { getUserInitials } from '../../utils/user'

export function UserAvatar({ user }) {
  if (user?.photoURL) {
    return (
      <img
        src={user.photoURL}
        alt={user.displayName || 'User'}
        className="h-10 w-10 rounded-full object-cover"
      />
    )
  }

  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 font-semibold text-white">
      {getUserInitials(user)}
    </div>
  )
}
