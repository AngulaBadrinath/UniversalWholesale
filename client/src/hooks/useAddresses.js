import { useCallback, useEffect, useState } from 'react'
import { addressService } from '../services/address/addressService'

export function useAddresses() {
  const [addresses, setAddresses] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  // =========================
  // Load Addresses
  // =========================

  const loadAddresses = useCallback(() => {
    setIsLoading(true)

    try {
      const data = addressService.getAll()
      setAddresses(data)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAddresses()
  }, [loadAddresses])

  // =========================
  // Create
  // =========================

  function addAddress(address) {
    const created = addressService.create(address)

    setAddresses(addressService.getAll())

    return created
  }

  // =========================
  // Update
  // =========================

  function updateAddress(id, address) {
    const updated = addressService.update(id, address)

    setAddresses(addressService.getAll())

    return updated
  }

  // =========================
  // Delete
  // =========================

  function deleteAddress(id) {
    addressService.remove(id)

    setAddresses(addressService.getAll())
  }

  // =========================
  // Set Default
  // =========================

  function setDefaultAddress(id) {
    addressService.setDefault(id)

    setAddresses(addressService.getAll())
  }

  // =========================
  // Refresh
  // =========================

  function refresh() {
    loadAddresses()
  }

  return {
    addresses,

    isLoading,

    addAddress,

    updateAddress,

    deleteAddress,

    setDefaultAddress,

    refresh,
  }
}
