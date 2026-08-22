import { useEffect, useMemo, useRef, useState } from 'react'
import { FiImage, FiSave, FiUpload, FiX } from 'react-icons/fi'

import { Button, Input } from '../../ui'
import { useProductForm } from '../../../hooks/admin/useProductForm'
import { adminApi } from '../../../services/api/admin.api'

export function ProductForm({ product, onSubmit, onCancel }) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useProductForm(product)

  const fileInputRef = useRef(null)

  const [preview, setPreview] = useState(product?.images?.[0] ?? '')

  const [categories, setCategories] = useState([])

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await adminApi.categories.list()
        setCategories(res.data.data.categories)
      } catch (err) {
        // Categories list optional fallback
      }
    }

    loadCategories()
  }, [])

  useEffect(() => {
    reset({
      name: product?.name ?? '',
      brand: product?.brand ?? '',
      category: product?.category?._id ?? '',
      weight: product?.weight ?? '',
      sku: product?.sku ?? '',
      mrp: product?.mrp ?? '',
      sellingPrice: product?.sellingPrice ?? '',
      stock: product?.stock ?? '',
      description: product?.description ?? '',
      isActive: product?.isActive ?? true,
    })

    setPreview(product?.images?.[0] ?? '')
  }, [product, reset])

  function handleImage(event) {
    const file = event.target.files?.[0]

    if (!file) return

    const reader = new FileReader()

    reader.onload = () => {
      setPreview(reader.result)
    }

    reader.readAsDataURL(file)
  }

  function submit(values) {
    onSubmit({
      ...product,

      ...values,

      mrp: Number(values.mrp),

      sellingPrice: Number(values.sellingPrice),

      stock: Number(values.stock),

      category: values.category,

      images: preview
        ? [preview]
        : product?.images?.length
          ? product.images
          : ['https://res.cloudinary.com/guamywwt/image/upload/products/placeholder.jpg'],
    })
  }

  return (
    <form className="admin-product-form" onSubmit={handleSubmit(submit)}>
      <div className="admin-product-grid">
        <div className="admin-product-main">
          <Input
            label="Product Name"
            placeholder="Enter product name"
            error={errors.name?.message}
            {...register('name')}
          />

          <Input
            label="Brand"
            placeholder="Brand"
            error={errors.brand?.message}
            {...register('brand')}
          />
          <Input
            label="Weight"
            placeholder="500 g"
            error={errors.weight?.message}
            {...register('weight')}
          />

          <div className="admin-form-row">
            <div className="field">
              <label className="field__label">Category</label>

              <select className="field__input" {...register('category')}>
                <option value="">Select category</option>

                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}{category.isActive === false ? ' (Inactive)' : ''}
                  </option>
                ))}
              </select>

              {errors.category && <p className="field__error">{errors.category.message}</p>}
            </div>

            <Input
              type="number"
              label="Stock"
              placeholder="0"
              error={errors.stock?.message}
              {...register('stock')}
            />
          </div>

          <div className="admin-form-row">
            <Input
              type="number"
              label="MRP"
              placeholder="0"
              error={errors.mrp?.message}
              {...register('mrp')}
            />

            <Input
              type="number"
              label="Selling Price"
              placeholder="0"
              error={errors.sellingPrice?.message}
              {...register('sellingPrice')}
            />
            <Input
              label="SKU"
              placeholder="SKU001"
              error={errors.sku?.message}
              {...register('sku')}
            />
          </div>

          <div className="field">
            <label className="field__label">Description</label>

            <textarea
              rows={4}
              className="field__input"
              placeholder="Product description..."
              {...register('description')}
            />
          </div>
        </div>

        <aside className="admin-product-side">
          <div className="admin-image-upload">
            <label className="admin-image-box">
              {preview ? (
                <img src={preview} alt="Preview" />
              ) : (
                <>
                  <FiImage size={48} />
                  <span>No Image</span>
                </>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleImage}
              />
            </label>

            <Button
              type="button"
              className="button--soft"
              onClick={() => fileInputRef.current?.click()}
            >
              <FiUpload />
              Upload Image
            </Button>

            <div style={{ width: '100%', marginTop: '8px' }}>
              <input
                type="text"
                className="field__input"
                style={{ fontSize: '0.8rem', padding: '6px 10px', height: '36px' }}
                placeholder="Or paste Image URL..."
                value={preview && !preview.startsWith('data:') ? preview : ''}
                onChange={(e) => setPreview(e.target.value)}
              />
            </div>
          </div>

          <div className="admin-status-card">
            <h4>Product Status</h4>

            <label className="admin-switch">
              <input
                type="checkbox"
                checked={!!watch('isActive')}
                onChange={(e) => setValue('isActive', e.target.checked)}
              />

              <span>{watch('isActive') ? 'Active' : 'Inactive'}</span>
            </label>
          </div>
        </aside>
      </div>

      <div className="admin-product-form__footer">
        <Button type="button" className="button--soft" onClick={onCancel}>
          <FiX />
          Cancel
        </Button>

        <Button type="submit" className="button--primary" disabled={isSubmitting}>
          <FiSave />

          {isSubmitting ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </form>
  )
}
