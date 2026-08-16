export function getUserName(user) {
  if (!user) return 'Guest'

  return user.displayName || user.email?.split('@')[0] || 'User'
}

export function getUserInitials(user) {
  const name = getUserName(user)

  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
}
