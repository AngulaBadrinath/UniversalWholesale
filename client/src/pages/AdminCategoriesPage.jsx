import { useEffect } from 'react'

import {
  CategoryStats,
  CategoryToolbar,
  CategoryTable,
  CategoryModal,
  CategoryDeleteDialog,
} from '../components/admin/categories'

import { useAdminCategories } from '../hooks/admin/useAdminCategories'

export function AdminCategoriesPage() {
  const {
    categories,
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
  } = useAdminCategories()

  useEffect(() => {
    loadCategories()
  }, [])

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Categories</h1>
          <p>Manage product categories</p>
        </div>
      </div>

      <CategoryStats categories={categories} />

      <div className="admin-mt">
        <CategoryToolbar search={search} setSearch={setSearch} onAdd={openCreate} />
      </div>

      <div className="admin-mt">
        <CategoryTable
          key={categories.length}
          categories={categories}
          onEdit={openEdit}
          onDelete={openDelete}
          onToggle={toggleCategoryStatus}
        />
      </div>

      <CategoryModal
        open={modalOpen}
        category={selectedCategory}
        onClose={closeModal}
        onSave={saveCategory}
        loading={loading}
      />

      <CategoryDeleteDialog
        open={deleteOpen}
        category={selectedCategory}
        onClose={closeDelete}
        onConfirm={confirmDelete}
        loading={loading}
      />
    </div>
  )
}
