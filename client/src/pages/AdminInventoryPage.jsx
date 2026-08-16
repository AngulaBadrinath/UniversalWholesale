import { useState } from 'react'

import {
  InventoryStats,
  InventoryToolbar,
  InventoryTable,
  StockAdjustmentModal,
} from '../components/admin/inventory'

import { Button, ErrorState, PageSkeleton } from '../components/ui'

import { useInventory } from '../hooks/admin/useInventory'

export function AdminInventoryPage() {
  const {
    inventory,
    loading,
    error,
    reload,

    totalProducts,
    lowStock,
    outOfStock,
    inventoryValue,

    search,
    setSearch,

    category,
    setCategory,

    stockFilter,
    setStockFilter,

    categories,

    updateStock,
  } = useInventory()

  const [selectedProduct, setSelectedProduct] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  function handleAdjustStock(product) {
    setSelectedProduct(product)
    setModalOpen(true)
  }

  async function handleSave(updatedProduct) {
    await updateStock(updatedProduct._id, updatedProduct.stock)
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Inventory</h1>
          <p>Manage product stock levels</p>
        </div>

        <Button className="button--soft" onClick={reload} loading={loading}>
          Refresh
        </Button>
      </div>

      <InventoryStats
        totalProducts={totalProducts}
        lowStock={lowStock}
        outOfStock={outOfStock}
        inventoryValue={inventoryValue}
      />

      <InventoryToolbar
        search={search}
        setSearch={setSearch}
        category={category}
        setCategory={setCategory}
        stockFilter={stockFilter}
        setStockFilter={setStockFilter}
        categories={categories}
        onRefresh={reload}
        loading={loading}
      />

      {loading && <div className="admin-mt"><PageSkeleton rows={6} /></div>}

      {!loading && error && (
        <div className="admin-mt">
          <ErrorState title="Could not load inventory" description={error} onRetry={reload} />
        </div>
      )}

      {!loading && !error && <InventoryTable inventory={inventory} onAdjustStock={handleAdjustStock} />}

      <StockAdjustmentModal
        open={modalOpen}
        product={selectedProduct}
        onClose={() => {
          setModalOpen(false)
          setSelectedProduct(null)
        }}
        onSave={handleSave}
      />
    </div>
  )
}
