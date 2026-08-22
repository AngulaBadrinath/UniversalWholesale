import { useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { adminApi } from '../../services/api/admin.api'
import { productKeys } from '../useProducts'

export function useAdminProducts() {
  const queryClient = useQueryClient()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')

  const [selectedProduct, setSelectedProduct] = useState(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  async function loadProducts() {
    try {
      setLoading(true)

      const { data } = await adminApi.products.list({ limit: 100 })

      setProducts(data.data.products)
    } catch (err) {
      toast.error(err?.message || 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProducts()
  }, [])

  const categories = useMemo(() => {
    return [...new Set(products.map((p) => p.category?.name).filter(Boolean))]
  }, [products])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        !search ||
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.brand.toLowerCase().includes(search.toLowerCase())

      const matchesCategory = !category || product.category?.name === category

      const matchesStatus = !status || (product.isActive ? 'active' : 'inactive') === status

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [products, search, category, status])

  function openCreate() {
    setSelectedProduct(null)
    setModalOpen(true)
  }

  function openEdit(product) {
    setSelectedProduct(product)
    setModalOpen(true)
  }

  function closeModal() {
    setSelectedProduct(null)
    setModalOpen(false)
  }

  async function saveProduct(productData) {
    try {
      if (selectedProduct) {
        const { data } = await adminApi.products.update(selectedProduct._id, productData)

        setProducts((prev) =>
          prev.map((p) => (p._id === selectedProduct._id ? data.data.product : p)),
        )
      } else {
        const { data } = await adminApi.products.create(productData)

        setProducts((prev) => [data.data.product, ...prev])
      }

      await queryClient.invalidateQueries({ queryKey: productKeys.all })

      closeModal()
      toast.success(selectedProduct ? 'Product updated' : 'Product created')
    } catch (err) {
      toast.error(err?.message || 'Failed to save product')
    }
  }

  function openDelete(product) {
    setSelectedProduct(product)
    setDeleteOpen(true)
  }

  function closeDelete() {
    setSelectedProduct(null)
    setDeleteOpen(false)
  }

  async function confirmDelete() {
    if (!selectedProduct) return

    try {
      await adminApi.products.delete(selectedProduct._id)

      setProducts((prev) => prev.filter((p) => p._id !== selectedProduct._id))

      await queryClient.invalidateQueries({ queryKey: productKeys.all })

      closeDelete()
      toast.success('Product deleted')
    } catch (err) {
      toast.error(err?.message || 'Failed to delete product')
    }
  }

  return {
    loading,

    products,
    filteredProducts,
    categories,

    search,
    setSearch,

    category,
    setCategory,

    status,
    setStatus,

    modalOpen,
    selectedProduct,

    deleteOpen,

    openCreate,
    openEdit,
    openDelete,

    closeModal,
    closeDelete,

    confirmDelete,
    saveProduct,
  }
}
