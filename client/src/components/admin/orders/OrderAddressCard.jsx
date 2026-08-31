import { useState } from 'react'
import { Modal } from '../../ui/Modal'
import { FiZoomIn, FiExternalLink } from 'react-icons/fi'

export function OrderAddressCard({ order }) {
  const address = order?.shippingAddress || {}
  const [lightboxOpen, setLightboxOpen] = useState(false)

  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <h3>Delivery Address</h3>
      </div>

      <div className="admin-card__body">
        <p>{address.line1}</p>

        {address.line2 && <p>{address.line2}</p>}

        <p>
          {address.city}, {address.state}
        </p>

        <p>{address.pincode}</p>

        {address.deliveryNotes && (
          <>
            <hr />

            <strong>Notes</strong>

            <p>{address.deliveryNotes}</p>
          </>
        )}

        {order?.deliveryImageUrl ? (
          <>
            <hr />
            <div className="admin-delivery-image-section">
              <strong>Reference Image</strong>
              <div
                className="admin-delivery-image-thumbnail-container"
                onClick={() => setLightboxOpen(true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setLightboxOpen(true)
                  }
                }}
                aria-label="View full delivery reference image"
              >
                <img
                  src={order.deliveryImageUrl}
                  alt="Delivery reference"
                  className="admin-delivery-image-thumbnail"
                  loading="lazy"
                />
                <div className="admin-delivery-image-overlay">
                  <FiZoomIn aria-hidden="true" />
                  <span>Click to view full image</span>
                </div>
              </div>
            </div>

            <Modal
              open={lightboxOpen}
              onClose={() => setLightboxOpen(false)}
              title="Delivery Reference Image"
              size="lg"
            >
              <div className="admin-lightbox-content">
                <div className="admin-lightbox-image-wrap">
                  <img
                    src={order.deliveryImageUrl}
                    alt="Delivery reference full view"
                    className="admin-lightbox-image"
                  />
                </div>
                <div className="admin-lightbox-footer">
                  <a
                    href={order.deliveryImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button button--ghost button--sm"
                  >
                    <FiExternalLink aria-hidden="true" />
                    <span>Open in new tab</span>
                  </a>
                </div>
              </div>
            </Modal>
          </>
        ) : null}
      </div>
    </section>
  )
}
