import { useState } from 'react'
import toast from 'react-hot-toast'

import { ProfileMenu } from '../components/profile'
import { PasswordInput } from '../components/auth'
import { Button } from '../components/ui/Button'
import { authApi } from '../services/api/auth.api'

// Matches the project-wide password policy used during registration
// (>= 8 chars, at least one uppercase, one lowercase and one number).
const PASSWORD_POLICY = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}$/

const INITIAL_FORM = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

export function SecurityPage() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  function validate() {
    const next = {}

    if (!form.currentPassword) next.currentPassword = 'Current password is required'
    if (!form.newPassword) next.newPassword = 'New password is required'
    else if (!PASSWORD_POLICY.test(form.newPassword)) {
      next.newPassword = 'At least 8 characters with uppercase, lowercase and a number'
    }

    if (!form.confirmPassword) next.confirmPassword = 'Please confirm your new password'
    else if (form.newPassword !== form.confirmPassword) next.confirmPassword = 'Passwords do not match'

    return next
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      toast.error('Please fix the highlighted fields')
      return
    }

    setSaving(true)
    try {
      const { data } = await authApi.changePassword(form.currentPassword, form.newPassword)

      toast.success(data.message || 'Password changed successfully')

      setForm(INITIAL_FORM)
      setErrors({})
    } catch (err) {
      toast.error(err.message || 'Unable to change password')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold">Security</h1>

      <ProfileMenu />

      <div className="mt-8 rounded-2xl border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-lg font-semibold">Change Password</h2>

        <p className="mb-5 mt-1 text-sm text-gray-500">
          Keep your account secure by updating your password regularly.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordInput
            label="Current Password"
            placeholder="Enter your current password"
            value={form.currentPassword}
            onChange={(event) => handleChange('currentPassword', event.target.value)}
            error={errors.currentPassword}
          />

          <PasswordInput
            label="New Password"
            placeholder="Enter a new password"
            value={form.newPassword}
            onChange={(event) => handleChange('newPassword', event.target.value)}
            error={errors.newPassword}
          />

          <PasswordInput
            label="Confirm New Password"
            placeholder="Confirm your new password"
            value={form.confirmPassword}
            onChange={(event) => handleChange('confirmPassword', event.target.value)}
            error={errors.confirmPassword}
          />

          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </section>
  )
}