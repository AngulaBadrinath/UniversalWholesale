import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { ProfileHeader, ProfileMenu } from '../components/profile'
import { useProfile } from '../hooks/useProfile'
import { PageSkeleton } from '../components/ui/AsyncStates'
import { Button } from '../components/ui/Button'

const PHONE_REGEX = /^[+]?[0-9]{10,15}$/

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  phone: '',
  companyName: '',
  businessName: '',
  gst: '',
}

export function ProfilePage() {
  const { user, profile, profileLoading, loadProfile, updateProfile } = useProfile()

  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!profile && !profileLoading) {
      loadProfile()
    }
  }, [profile, profileLoading, loadProfile])

  useEffect(() => {
    if (profile) {
      setForm({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        phone: profile.phone || '',
        companyName: profile.companyName || '',
        businessName: profile.businessName || '',
        gst: profile.gst || '',
      })
      setErrors({})
    }
  }, [profile])

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  function validate() {
    const next = {}

    if (!form.firstName.trim()) next.firstName = 'First name is required'
    if (!form.lastName.trim()) next.lastName = 'Last name is required'
    if (!form.phone.trim()) next.phone = 'Phone number is required'
    else if (!PHONE_REGEX.test(form.phone.trim())) next.phone = 'Enter a valid phone number'

    return next
  }

  async function handleSave(event) {
    event.preventDefault()

    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      toast.error('Please fix the highlighted fields')
      return
    }

    setSaving(true)
    try {
      const saved = await updateProfile({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        companyName: form.companyName.trim(),
        businessName: form.businessName.trim(),
        gst: form.gst.trim(),
      })

      setForm({
        firstName: saved.firstName || '',
        lastName: saved.lastName || '',
        phone: saved.phone || '',
        companyName: saved.companyName || '',
        businessName: saved.businessName || '',
        gst: saved.gst || '',
      })
      setErrors({})

      toast.success('Personal information updated')
    } catch (err) {
      toast.error(err.message || 'Unable to save your changes')
    } finally {
      setSaving(false)
    }
  }

  if (profileLoading && !profile) {
    return <PageSkeleton />
  }

  const inputClass = (hasError) => `w-full rounded-xl border px-4 py-3 outline-none transition focus:border-green-500 dark:bg-gray-800 ${
    hasError ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'
  }`

  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <ProfileHeader profile={profile} />

      <ProfileMenu />

      <div className="mt-8 rounded-2xl border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-lg font-semibold">Personal Information</h2>

        <p className="mb-5 mt-1 text-sm text-gray-500">
          Update your contact and business details. These changes reflect instantly on the admin side.
        </p>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">First Name</label>
              <input
                value={form.firstName}
                onChange={(event) => handleChange('firstName', event.target.value)}
                className={inputClass(Boolean(errors.firstName))}
                placeholder="Enter your first name"
              />
              {errors.firstName && <p className="text-sm text-red-500">{errors.firstName}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Last Name</label>
              <input
                value={form.lastName}
                onChange={(event) => handleChange('lastName', event.target.value)}
                className={inputClass(Boolean(errors.lastName))}
                placeholder="Enter your last name"
              />
              {errors.lastName && <p className="text-sm text-red-500">{errors.lastName}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Phone Number</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(event) => handleChange('phone', event.target.value)}
              className={inputClass(Boolean(errors.phone))}
              placeholder="+91 98765 43210"
            />
            {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Email (Read Only)</label>
            <input
              type="email"
              value={profile?.email || user?.email || ''}
              readOnly
              disabled
              className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Company Name</label>
              <input
                value={form.companyName}
                onChange={(event) => handleChange('companyName', event.target.value)}
                className={inputClass(false)}
                placeholder="Optional"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Business Name</label>
              <input
                value={form.businessName}
                onChange={(event) => handleChange('businessName', event.target.value)}
                className={inputClass(false)}
                placeholder="Optional"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Tax / GST Number</label>
            <input
              value={form.gst}
              onChange={(event) => handleChange('gst', event.target.value)}
              className={inputClass(false)}
              placeholder="Optional"
            />
            <p className="text-xs text-gray-500">If applicable to your business.</p>
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </div>

      <p className="mt-8 text-center text-xs text-gray-500">Universal Wholesale • Version 1.0.0</p>
    </section>
  )
}
