import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiCheck, FiNavigation, FiPaperclip, FiX } from 'react-icons/fi'
import { useCart } from '../hooks/useCart'
import { useCreateOrder } from '../hooks/useOrders'
import { useAuthStore } from '../stores/useAuthStore'
import { Button, Input, EmptyState, USPhoneInput } from '../components/ui'
import { formatCurrency, roundCurrency } from '@/utils/formatCurrency'
import { isValidUsPhone, toE164 } from '../utils/phone'
import { isValidUsZip, cleanUsZip } from '../utils/zip'
import { Modal } from '../components/ui/Modal'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import '../styles/pages/cart.css'

const FIELD_LABELS = {
  businessName: 'Business name',
  ownerName: 'Contact person',
  phone: 'Phone number',
  email: 'Email address',
  line1: 'Delivery address',
  city: 'City',
  state: 'State',
  pincode: 'ZIP code',
  country: 'Country',
}

const FIELD_ORDER = [
  'businessName',
  'ownerName',
  'phone',
  'email',
  'line1',
  'city',
  'state',
  'pincode',
  'country',
]

function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

function validateField(name, value) {
  const v = (value || '').trim()
  switch (name) {
    case 'businessName':
    case 'ownerName':
    case 'city':
    case 'state':
    case 'country':
      if (!v) return `${FIELD_LABELS[name]} is required`
      if (v.length < 2) return `${FIELD_LABELS[name]} must be at least 2 characters`
      return ''
    case 'phone':
      if (!v) return 'Phone number is required'
      if (!isValidUsPhone(v)) return 'Please enter a valid 10-digit US phone number'
      return ''
    case 'email':
      if (!v) return 'Email address is required'
      if (!/^\S+@\S+\.\S+$/.test(v)) return 'Enter a valid email address'
      return ''
    case 'line1':
      if (!v) return 'Delivery address is required'
      if (v.length < 3) return 'Address must be at least 3 characters'
      return ''
    case 'pincode':
      if (!v) return 'ZIP code is required'
      if (!isValidUsZip(v)) return 'Please enter a valid 5-digit US ZIP code'
      return ''
    default:
      return ''
  }
}

export function CheckoutPage() {
  const navigate = useNavigate()
  const { items, clearCart, subtotal, discount, deliveryCharges, tax, grandTotal } = useCart()
  const { mutateAsync: createOrder } = useCreateOrder()
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const [placing, setPlacing] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [orderSummary, setOrderSummary] = useState(null)
  const [location, setLocation] = useState({ latitude: null, longitude: null, address: '' })
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState('')
  const navigateRef = useRef(false)
  const [form, setForm] = useState({
    businessName: '',
    ownerName: profile?.firstName || profile?.lastName ? `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim() : user?.displayName || '',
    phone: profile?.phone || '',
    email: profile?.email || user?.email || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'United States',
    deliveryNotes: '',
    currentLocation: '',
    locationDetected: false,
  })
  const [errors, setErrors] = useState({})
  const fieldRefs = useRef({})
  const fileInputRef = useRef(null)

  // Delivery reference image state (V1: one image, optional)
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [imageBase64, setImageBase64] = useState(null)

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      toast.error('Please upload a JPG, PNG, or WEBP image.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    const maxSizeBytes = 5 * 1024 * 1024 // 5 MB
    if (file.size > maxSizeBytes) {
      toast.error('Image size must be 5 MB or smaller.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }

    const localPreviewUrl = URL.createObjectURL(file)
    setImagePreview(localPreviewUrl)
    setSelectedImage({
      name: file.name,
      size: file.size,
      type: file.type,
    })

    const reader = new FileReader()
    reader.onloadend = () => {
      setImageBase64(reader.result)
    }
    reader.onerror = () => {
      toast.error('Failed to process reference image.')
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }
    setImagePreview(null)
    setSelectedImage(null)
    setImageBase64(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported.')

      return
    }

    setLocating(true)

    setLocationError('')

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}`,

            {
              headers: {
                Accept: 'application/json',
              },
            },
          )

          if (!response.ok) {
            throw new Error('Unable to fetch address. Please try again.')
          }

          const data = await response.json()

          const address = data.address || {}

          const displayAddress = data.display_name || ''

          setLocation({
            latitude: coords.latitude,

            longitude: coords.longitude,

            address: displayAddress,
          })

          setForm((prev) => ({
            ...prev,

            line1: address.road || address.house_number || prev.line1,

            city: address.city || address.town || address.village || prev.city,

            state: address.state || prev.state,

            pincode: address.postcode || prev.pincode,

            country: address.country || prev.country,

            currentLocation: displayAddress,

            locationDetected: true,
          }))

          toast.success('Location detected successfully.')
        } catch {
          toast.error('Unable to detect your address.')
        } finally {
          setLocating(false)
        }
      },

      (err) => {
        setLocating(false)

        setLocationError(err.message)
      },

      {
        enableHighAccuracy: true,

        timeout: 12000,
      },
    )
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    // Clear error on change
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    const error = validateField(name, value)
    if (error) {
      setErrors((prev) => ({ ...prev, [name]: error }))
    }
  }

  const validateAll = () => {
    const newErrors = {}
    for (const field of FIELD_ORDER) {
      const error = validateField(field, form[field])
      if (error) newErrors[field] = error
    }
    return newErrors
  }

  const focusFirstError = (errorsObj) => {
    for (const field of FIELD_ORDER) {
      if (errorsObj[field]) {
        fieldRefs.current[field]?.focus()
        break
      }
    }
  }

  const handlePlaceOrder = async () => {
    const validationErrors = validateAll()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      const firstField = FIELD_ORDER.find((f) => validationErrors[f])
      toast.error(`Please fix: ${validationErrors[firstField]}`)
      focusFirstError(validationErrors)
      return
    }

    setPlacing(true)
    setShowModal(true)
    setErrors({})

    const canonicalPhone = toE164(form.phone)
    const canonicalZip = cleanUsZip(form.pincode)

    const shippingAddress = {
      businessName: form.businessName.trim(),
      ownerName: form.ownerName.trim(),
      phone: canonicalPhone,
      email: form.email.trim(),
      line1: form.line1.trim(),
      line2: (form.line2 || '').trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: canonicalZip,
      country: (form.country || 'United States').trim(),
      deliveryNotes: (form.deliveryNotes || '').trim(),
      currentLocation: form.currentLocation || '',
    }

    try {
      const { data } = await createOrder({
        items: items.map((i) => ({
          product: i.product._id,
          quantity: i.quantity,
        })),

        shippingAddress,

        location: location || {},

        notes: form.deliveryNotes,
        deliveryImage: imageBase64 || null,
      })
      

      const order = data.data.order

      await new Promise((r) => setTimeout(r, 800))

      setOrderSummary(order)

      toast.success('Order placed successfully.')

      clearCart()

      await new Promise((r) => setTimeout(r, 900))

      if (!navigateRef.current) {
        navigate('/order-success', {
          replace: true,
          state: {
            order: {
              ...order,

              businessName: form.businessName,
              ownerName: form.ownerName,
              phone: canonicalPhone,

              address: {
                line1: form.line1,
                line2: form.line2,
                city: form.city,
                state: form.state,
                country: form.country,
                pincode: canonicalZip,
              },

              items,

              subtotal,
              discount,
              delivery: deliveryCharges,
              tax,
              total: grandTotal,
            },
          },
        })
      }
    } catch (err) {
      toast.error(err.message || 'Failed to place order. Please try again.')
    } finally {
      setPlacing(false)
      setShowModal(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="shell page-section">
        <EmptyState
          title="Nothing to checkout"
          description="Your cart is empty. Add some products first."
          action={
            <Button className="button--primary" to="/products">
              Browse products
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="shell page-section">
      <button className="button button--ghost" type="button" onClick={() => navigate('/cart')}>
        <FiArrowLeft aria-hidden="true" /> Back to cart
      </button>

      <div className="page-heading">
        <div>
          <p className="eyebrow">CHECKOUT</p>
          <h1>Complete your order</h1>
        </div>
      </div>

      <div className="checkout-layout">
        <div className="checkout-main">
          {/* ================= BUSINESS INFORMATION ================= */}

          <section className="checkout-card">
            <h2 className="checkout-card__title">🏢 Business Information</h2>

            <p className="checkout-card__subtitle">
              Tell us who will receive this wholesale order.
            </p>

            <div className="address-form">
              <div className="address-form__row">
                <Input
                  label="Business Name *"
                  name="businessName"
                  value={form.businessName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.businessName}
                  placeholder="ABC Super Market"
                  ref={(el) => (fieldRefs.current.businessName = el)}
                />

                <Input
                  label="Contact Person *"
                  name="ownerName"
                  value={form.ownerName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.ownerName}
                  placeholder="John Smith"
                  ref={(el) => (fieldRefs.current.ownerName = el)}
                />
              </div>

              <div className="address-form__row">
                <USPhoneInput
                  label="Phone Number *"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.phone}
                  placeholder="(555) 000-0000"
                  ref={(el) => (fieldRefs.current.phone = el)}
                />

                <Input
                  label="Email Address *"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.email}
                  placeholder="owner@example.com"
                  ref={(el) => (fieldRefs.current.email = el)}
                />
              </div>
            </div>
          </section>

          {/* ================= DELIVERY ADDRESS ================= */}

          <section className="checkout-card">
            <h2 className="checkout-card__title">📍 Delivery Address</h2>

            <p className="checkout-card__subtitle">
              We&apos;ll use this address to deliver your wholesale order.
            </p>

            <div className="location-box">
              <Button className="button--soft" onClick={getCurrentLocation} disabled={locating}>
                <FiNavigation />

                {locating ? 'Detecting Location...' : 'Use Current Location'}
              </Button>

              <small className="field-help">
                Allow location access to automatically fill your delivery address.
              </small>

              {form.locationDetected && (
                <div className="location-success">
                  <div className="location-success__icon">✅</div>

                  <div>
                    <strong>Location detected</strong>

                    <p>{location.address}</p>
                  </div>
                </div>
              )}

              {locationError && <p className="alert alert--error">{locationError}</p>}
            </div>

            <div className="address-form">
              <Input
                label="Address Line 1 *"
                name="line1"
                value={form.line1}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.line1}
                placeholder="Street / Building"
                ref={(el) => (fieldRefs.current.line1 = el)}
              />

              <Input
                label="Address Line 2"
                name="line2"
                value={form.line2}
                onChange={handleChange}
                placeholder="Suite, Landmark"
              />

              <div className="address-form__row">
                <Input
                  label="City *"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.city}
                  ref={(el) => (fieldRefs.current.city = el)}
                />

                <Input
                  label="State *"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.state}
                  ref={(el) => (fieldRefs.current.state = el)}
                />
              </div>

              <div className="address-form__row">
                <Input
                  label="ZIP Code (5 digits) *"
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.pincode}
                  placeholder="e.g. 90210"
                  maxLength={10}
                  ref={(el) => (fieldRefs.current.pincode = el)}
                />

                <Input
                  label="Country"
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.country}
                  ref={(el) => (fieldRefs.current.country = el)}
                />
              </div>

              <div className="delivery-notes-wrapper">
                <Input
                  label="Delivery Notes"
                  name="deliveryNotes"
                  value={form.deliveryNotes}
                  onChange={handleChange}
                  placeholder="Leave any instructions for delivery."
                />

                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageSelect}
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: 'none' }}
                  aria-label="Upload reference image"
                  id="delivery-image-input"
                />

                {!imagePreview ? (
                  <div className="delivery-image-trigger-wrap">
                    <button
                      type="button"
                      className="delivery-image-trigger-btn"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <FiPaperclip aria-hidden="true" />
                      <span>Add reference image (Optional)</span>
                    </button>
                  </div>
                ) : (
                  <div className="delivery-image-preview-card">
                    <div className="delivery-image-preview-card__thumb-wrap">
                      <img
                        src={imagePreview}
                        alt="Delivery reference preview"
                        className="delivery-image-preview-card__thumb"
                      />
                    </div>
                    <div className="delivery-image-preview-card__info">
                      <span className="delivery-image-preview-card__name" title={selectedImage?.name}>
                        {selectedImage?.name}
                      </span>
                      <span className="delivery-image-preview-card__size">
                        {formatFileSize(selectedImage?.size)}
                      </span>
                    </div>
                    <div className="delivery-image-preview-card__actions">
                      <button
                        type="button"
                        className="delivery-image-preview-card__replace-btn"
                        onClick={() => fileInputRef.current?.click()}
                        title="Replace reference image"
                        aria-label="Replace reference image"
                      >
                        <FiPaperclip aria-hidden="true" />
                        <span>Replace</span>
                      </button>
                      <button
                        type="button"
                        className="delivery-image-preview-card__remove-btn"
                        onClick={handleRemoveImage}
                        title="Remove reference image"
                        aria-label="Remove reference image"
                      >
                        <FiX aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ================= PAYMENT ================= */}

          <section className="checkout-card">
            <h2 className="checkout-card__title">💵 Payment Method</h2>

            <label className="payment-card payment-card--selected">
              <input type="radio" checked readOnly />

              <div>
                <strong>Cash on Delivery</strong>

                <p>Pay after receiving your wholesale order.</p>

                <ul className="payment-benefits">
                  <li>✔ Invoice Included</li>

                  <li>✔ Email Confirmation</li>

                  <li>✔ WhatsApp Confirmation</li>

                  <li>✔ Delivery in 1–2 Business Days</li>
                </ul>
              </div>
            </label>
          </section>
        </div>

        {/* ================= ORDER SUMMARY ================= */}

        <aside className="checkout-summary checkout-summary--sticky">
          <h2>Order Summary</h2>

          {items.map(({ product, quantity }) => (
            <div className="checkout-summary__item" key={product._id}>
              <div className="checkout-summary__product">
                <h4>{product.name}</h4>

                <small>Qty: {quantity}</small>
              </div>

              <strong>{formatCurrency(roundCurrency((Number(product.sellingPrice) || 0) * quantity))}</strong>
            </div>
          ))}

          <div className="checkout-summary__row">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>

          {discount > 0 && (
            <div className="checkout-summary__row checkout-summary__row--positive">
              <span>Discount</span>
              <span>-{formatCurrency(discount)}</span>
            </div>
          )}

          <div className="checkout-summary__row">
            <span>Delivery</span>
            <span>{deliveryCharges === 0 ? 'FREE' : formatCurrency(deliveryCharges)}</span>
          </div>

          <div className="checkout-summary__total">
            <span>Grand Total</span>

            <span>{formatCurrency(grandTotal)}</span>
          </div>

          <div className="summary-trust">
            <p>✔ Cash on Delivery</p>

            <p>✔ Invoice Included</p>

            <p>✔ Email Confirmation</p>

            <p>✔ WhatsApp Confirmation</p>
          </div>

          <Button
            className="button--primary button--full"
            onClick={handlePlaceOrder}
            disabled={placing}
          >
            {placing ? 'Placing Order...' : `Place Wholesale Order • ${formatCurrency(grandTotal)}`}

            <FiCheck />
          </Button>
        </aside>
      </div>

      <Modal
        open={showModal}
        onClose={() => {}}
        title={orderSummary ? 'Order successful' : 'Placing your order'}
      >
        <div style={{ textAlign: 'center', padding: 24 }}>
          {!orderSummary ? (
            <div>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1 }}
                style={{ margin: '0 auto', width: 48, height: 48 }}
              >
                <svg width="48" height="48" viewBox="0 0 50 50">
                  <circle
                    cx="25"
                    cy="25"
                    r="20"
                    stroke="#0c831f"
                    strokeWidth="4"
                    strokeDasharray="31.4 31.4"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </motion.div>
              <h3 style={{ marginTop: 12 }}>Placing your order…</h3>
            </div>
          ) : (
            <div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              >
                <div
                  style={{
                    width: 96,
                    height: 96,
                    borderRadius: 96,
                    background: '#e6ffed',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto',
                  }}
                >
                  <FiCheck style={{ color: '#0c831f', width: 40, height: 40 }} aria-hidden="true" />
                </div>
              </motion.div>
              <h3 style={{ marginTop: 12 }}>Order placed</h3>
              <p>
                Order ID: <strong>{orderSummary.orderNumber}</strong>
              </p>
              <p>
                Payment: <strong>Cash on Delivery</strong>
              </p>
              <p style={{ marginTop: 8 }}>
                <em>We have sent a confirmation to your account.</em>
              </p>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
                <Button
                  className="button--soft"
                  onClick={() => {
                    navigateRef.current = true
                    setShowModal(false)
                    navigate('/products')
                  }}
                >
                  Continue shopping
                </Button>
                <Button
                  className="button--primary"
                  onClick={() => {
                    navigateRef.current = true
                    setShowModal(false)
                    navigate('/orders')
                  }}
                >
                  View orders
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
