import {
  DeleteProductDialog,
  ProductModal,
  ProductStats,
  ProductTable,
  ProductToolbar,
} from '../components/admin/products'

import { useAdminProducts } from '../hooks/admin/useAdminProducts'

export function AdminProductsPage() {
  const {
    filteredProducts,
    products,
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
  } = useAdminProducts()

  return (
    <div className="admin-fade">
      <div className="admin-page-header">
        <div>
          <h1>Products</h1>

          <p>Manage your wholesale product catalog.</p>
        </div>
      </div>

      <ProductStats products={products} />

      <div className="admin-mt">
        <ProductToolbar
          search={search}
          setSearch={setSearch}
          category={category}
          setCategory={setCategory}
          status={status}
          setStatus={setStatus}
          categories={categories}
          onAdd={openCreate}
        />
      </div>

      <div className="admin-mt">
        <ProductTable products={filteredProducts} onEdit={openEdit} onDelete={openDelete} />
      </div>

      <ProductModal
        open={modalOpen}
        product={selectedProduct}
        onClose={closeModal}
        onSave={saveProduct}
      />

      <DeleteProductDialog
        open={deleteOpen}
        product={selectedProduct}
        onClose={closeDelete}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
