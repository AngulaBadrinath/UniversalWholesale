import { useMemo, useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'

import { adminApi } from '../../services/api/admin.api'
import { productKeys } from '../useProducts'

export function useAdminCategories() {
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const queryClient = useQueryClient()

  const loadCategories = useCallback(async () => {
    setLoading(true)

    try {
      const { data } = await adminApi.categories.list({ limit: 100 })

      setCategories([...data.data.categories])
    } finally {
      setLoading(false)
    }
  }, [])

  const filteredCategories = useMemo(() => {
    const result = categories.filter((category) => {
      const q = search.toLowerCase()

      const matches =
        category.name.toLowerCase().includes(q) || category.slug.toLowerCase().includes(q)

      return matches
    })

    return result
  }, [categories, search])

  function openCreate() {
    setSelectedCategory(null)
    setModalOpen(true)
  }

  function openEdit(category) {
    setSelectedCategory(category)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setSelectedCategory(null)
  }

  async function saveCategory(data) {
    setLoading(true)

    try {
      const duplicate = categories.find(
        (c) => c.name.toLowerCase() === data.name.toLowerCase() && c._id !== selectedCategory?._id,
      )

      if (duplicate) {
        toast.error('Category with this name already exists')
        return
      }

      if (selectedCategory) {
        await adminApi.categories.update(selectedCategory._id, data)
      } else {
        await adminApi.categories.create(data)
      }

      // Invalidate customer & admin category and product caches
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
      queryClient.invalidateQueries({ queryKey: productKeys.all })

      await loadCategories()

      closeModal()
      toast.success(selectedCategory ? 'Updated' : 'Created')
    } catch (err) {
      toast.error(err?.message || 'Failed to save category')
    } finally {
      setLoading(false)
    }
  }

  async function toggleCategoryStatus(category) {
    if (!category) return
    setLoading(true)

    try {
      const res = await adminApi.categories.toggleStatus(category._id)
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
      queryClient.invalidateQueries({ queryKey: productKeys.all })

      await loadCategories()
      toast.success(
        res.data?.message || (category.isActive ? 'Category deactivated' : 'Category reactivated'),
      )
    } catch (err) {
      toast.error(err?.message || 'Failed to update category status')
    } finally {
      setLoading(false)
    }
  }

  function openDelete(category) {
    setSelectedCategory(category)
    setDeleteOpen(true)
  }

  function closeDelete() {
    setDeleteOpen(false)
    setSelectedCategory(null)
  }

  async function confirmDelete() {
    if (!selectedCategory) return

    setLoading(true)

    try {
      await adminApi.categories.delete(selectedCategory._id)
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
      queryClient.invalidateQueries({ queryKey: productKeys.all })

      await loadCategories()

      toast.success('Category deactivated')

      closeDelete()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return {
    categories: filteredCategories,
    search,
    setSearch,
    loading,
    modalOpen,
    deleteOpen,
    selectedCategory,
    loadCategories,
    openCreate,
    openEdit,
    openDelete,
    closeModal,
    closeDelete,
    confirmDelete,
    saveCategory,
    toggleCategoryStatus,
  }
}

