import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { addressSchema, addressDefaultValues } from '../../validation/addressSchema'
import { AuthInput } from '../auth'
import { Button } from '../ui/Button'

export function AddressForm({ initialValues = addressDefaultValues, onSubmit, loading = false }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: initialValues,
  })

  useEffect(() => {
    reset(initialValues)
  }, [initialValues, reset])

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-2xl border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <AuthInput
          label="Full Name"
          placeholder="John Doe"
          error={errors.fullName?.message}
          {...register('fullName')}
        />

        <AuthInput
          label="Mobile Number"
          placeholder="9876543210"
          error={errors.phone?.message}
          {...register('phone')}
        />
      </div>

      <AuthInput
        label="Address Line 1"
        placeholder="House No., Building, Street"
        error={errors.line1?.message}
        {...register('line1')}
      />

      <AuthInput
        label="Address Line 2"
        placeholder="Apartment, Floor (Optional)"
        error={errors.line2?.message}
        {...register('line2')}
      />

      <AuthInput
        label="Landmark"
        placeholder="Near..."
        error={errors.landmark?.message}
        {...register('landmark')}
      />

      <div className="grid gap-5 md:grid-cols-3">
        <AuthInput label="City" error={errors.city?.message} {...register('city')} />

        <AuthInput label="State" error={errors.state?.message} {...register('state')} />

        <AuthInput label="Pincode" error={errors.pincode?.message} {...register('pincode')} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">Address Type</label>

          <select
            {...register('label')}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 dark:border-gray-700 dark:bg-gray-800"
          >
            <option value="Home">Home</option>
            <option value="Office">Office</option>
            <option value="Warehouse">Warehouse</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="flex items-end">
          <label className="flex items-center gap-3">
            <input type="checkbox" {...register('isDefault')} />

            <span>Set as default address</span>
          </label>
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Saving...' : 'Save Address'}
      </Button>
    </form>
  )
}
