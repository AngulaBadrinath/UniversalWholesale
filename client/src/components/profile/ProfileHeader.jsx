import { FiCheckCircle, FiAlertCircle } from 'react-icons/fi'

import { UserAvatar } from '../auth'

function getProfileName(profile) {
  const first = profile?.firstName?.trim()
  const last = profile?.lastName?.trim()
  if (first || last) return [first, last].filter(Boolean).join(' ')
  if (profile?.name) return profile.name
  if (profile?.businessName) return profile.businessName
  return 'User'
}

export function ProfileHeader({ profile }) {
  const displayName = getProfileName(profile)
  const email = profile?.email || ''
  const isEmailVerified = profile?.isEmailVerified ?? false

  // Keep the avatar reflecting the freshest display name while preserving photoURL.
  const avatarUser = { displayName }

  return (
    <section className="rounded-2xl border bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-col items-center text-center">
        <UserAvatar user={avatarUser} />

        <h1 className="mt-4 text-2xl font-bold">{displayName}</h1>

        <p className="mt-1 text-gray-500">{email}</p>

        {isEmailVerified ? (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
            <FiCheckCircle />
            Email Verified
          </div>
        ) : (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-yellow-100 px-4 py-2 text-sm font-medium text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
            <FiAlertCircle />
            Email Not Verified
          </div>
        )}
      </div>
    </section>
  )
}
