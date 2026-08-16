export function OrderAddressCard({ order }) {
  const address = order.shippingAddress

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
      </div>
    </section>
  )
}
