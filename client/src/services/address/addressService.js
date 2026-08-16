const STORAGE_KEY = 'universal-wholesale-addresses'

function loadAddresses() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function saveAddresses(addresses) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(addresses))
}

export const addressService = {
  getAll() {
    return loadAddresses()
  },

  getById(id) {
    return loadAddresses().find((address) => address.id === id)
  },

  create(address) {
    const addresses = loadAddresses()

    const newAddress = {
      ...address,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    // Only one default address
    if (newAddress.isDefault) {
      addresses.forEach((item) => {
        item.isDefault = false
      })
    }

    // First address becomes default automatically
    if (addresses.length === 0) {
      newAddress.isDefault = true
    }

    addresses.push(newAddress)

    saveAddresses(addresses)

    return newAddress
  },

  update(id, updatedAddress) {
    const addresses = loadAddresses()

    const updated = addresses.map((address) => {
      if (address.id !== id) {
        return address
      }

      return {
        ...address,
        ...updatedAddress,
        updatedAt: new Date().toISOString(),
      }
    })

    // Maintain single default address
    const currentDefault = updated.find((item) => item.id === id)

    if (currentDefault?.isDefault) {
      updated.forEach((item) => {
        if (item.id !== id) {
          item.isDefault = false
        }
      })
    }

    saveAddresses(updated)

    return updated.find((item) => item.id === id)
  },

  remove(id) {
    let addresses = loadAddresses()

    const removed = addresses.find((item) => item.id === id)

    addresses = addresses.filter((item) => item.id !== id)

    // If default deleted, make first remaining address default
    if (removed?.isDefault && addresses.length > 0) {
      addresses[0].isDefault = true
    }

    saveAddresses(addresses)
  },

  setDefault(id) {
    const addresses = loadAddresses().map((address) => ({
      ...address,
      isDefault: address.id === id,
      updatedAt: new Date().toISOString(),
    }))

    saveAddresses(addresses)
  },

  clear() {
    localStorage.removeItem(STORAGE_KEY)
  },
}
