import { Resend } from 'resend'
import { config } from '../config/env.js'
import { Notification } from '../models/Notification.js'

let resend = null
if (config.resend.apiKey) {
  resend = new Resend(config.resend.apiKey)
}

function buildEmail({ type, name, orderNumber, amount, items, status = 'Updated', content = '' }) {
  const brandColor = '#0c831f'
  const base = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f6f7f9;">
      <div style="background: white; border-radius: 12px; overflow: hidden;">
        <div style="background: ${brandColor}; padding: 20px 24px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 22px;">Universal Wholesale</h1>
          <p style="color: rgba(255,255,255,0.85); margin: 4px 0 0; font-size: 13px;">Wholesale ordering for local businesses</p>
        </div>
        <div style="padding: 24px;">
  `

  let body = ''
  if (type === 'welcome') {
    body = `
      <p>Hi <strong>${name}</strong>,</p>
      <h2 style="color:${brandColor}; margin-top: 0;">Welcome to Universal Wholesale</h2>
      <p>Your account has been successfully created.</p>
      <p>You can now:</p>
      <ul>
        <li>Browse Products</li>
        <li>Place Orders</li>
        <li>Track Orders</li>
        <li>Manage Addresses</li>
      </ul>
      <p>Thank you for choosing Universal Wholesale.</p>
    `
  } else if (type === 'order_placed') {
    const itemsList = items ? items.split(',').map(item => `<li>${item.trim()}</li>`).join('') : ''
    body = `
      <p>Hi <strong>${name}</strong>,</p>
      <h2 style="color:${brandColor}; margin-top: 0;">Order Confirmed</h2>
      <p>Your order <strong>#${orderNumber}</strong> has been placed successfully.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <tr style="background: #f6f7f9;">
          <th style="text-align: left; padding: 12px; border-bottom: 2px solid #ddd;">Product</th>
          <th style="text-align: center; padding: 12px; border-bottom: 2px solid #ddd;">Qty</th>
          <th style="text-align: right; padding: 12px; border-bottom: 2px solid #ddd;">Amount</th>
        </tr>
        ${items ? items.split(',').map(item => `
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">${item.trim()}</td>
            <td style="text-align: center; padding: 12px; border-bottom: 1px solid #eee;">1</td>
            <td style="text-align: right; padding: 12px; border-bottom: 1px solid #eee;">${amount}</td>
          </tr>
        `).join('') : ''}
      </table>
      <table style="width: 100%; margin: 20px 0;">
        <tr>
          <td style="padding: 8px 0;">Subtotal</td>
          <td style="text-align: right; padding: 8px 0;">${amount}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0;">Tax (5%)</td>
          <td style="text-align: right; padding: 8px 0;">${amount ? (parseFloat(amount.replace(/[^0-9.]/g, '')) * 0.05 / 1.05).toFixed(2) : '0.00'}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0;">Delivery Charges</td>
          <td style="text-align: right; padding: 8px 0;">${parseFloat(amount.replace(/[^0-9.]/g, '')) >= 499 ? 'Free' : '$29'}</td>
        </tr>
        <tr style="font-weight: bold; border-top: 2px solid ${brandColor};">
          <td style="padding: 12px 0 8px 0;">Grand Total</td>
          <td style="text-align: right; padding: 12px 0 8px 0; color: ${brandColor};">${amount}</td>
        </tr>
      </table>
      <p><strong>Delivery Address:</strong><br/>${content || 'As per your saved address'}</p>
      <p><strong>Expected Delivery:</strong> 2-3 business days</p>
      <p><strong>Support Contact:</strong> support@universalwholesale.com | +91-9876543210</p>
    `
  } else if (type === 'payment_success') {
    body = `<p>Hi <strong>${name}</strong>,</p><p>Your payment of <strong>${amount}</strong> for order <strong>#${orderNumber}</strong> was successful.</p>`
  } else if (type === 'payment_failed') {
    body = `<p>Hi <strong>${name}</strong>,</p><p>Your payment of <strong>${amount}</strong> for order <strong>#${orderNumber}</strong> failed.</p><p>Please try again or choose Cash on Delivery.</p>`
  } else if (type === 'order_status' || type === 'order_status_update') {
    const nextSteps = {
      pending: 'Your order is pending confirmation.',
      confirmed: 'We are preparing your order for shipment.',
      preparing: 'Your order is being packed and will be ready soon.',
      ready_for_delivery: 'Your order is ready for delivery. Our partner will reach you soon.',
      delivered: 'Your order has been delivered. Thank you for shopping with us!',
      cancelled: 'Your order has been cancelled. If you have any questions, please contact us.',
    }
    body = `
      <p>Hi <strong>${name}</strong>,</p>
      <h2 style="color:${brandColor}; margin-top: 0;">Order Update</h2>
      <p>Your order <strong>#${orderNumber}</strong> status has been updated to <strong style="color:${brandColor}">${status}</strong>.</p>
      <p><strong>Next Step:</strong> ${nextSteps[status] || 'We will notify you of further updates.'}</p>
      <p><strong>Support Contact:</strong> support@universalwholesale.com | +91-9876543210</p>
    `
  } else if (type === 'order_cancelled') {
    body = `<p>Hi <strong>${name}</strong>,</p><p>Your order <strong>#${orderNumber}</strong> has been cancelled.</p>`
  } else if (type === 'low_stock') {
    body = `<p><strong>Product ${name}</strong> is running low on stock.</p>`
  } else if (type === 'out_of_stock') {
    body = `<p><strong>Product ${name}</strong> is now out of stock.</p>`
  } else if (type === 'new_order') {
    body = `<p>A new order <strong>#${orderNumber}</strong> worth <strong>${amount}</strong> has been placed.</p>`
  } else if (type === 'new_registration') {
    body = `<p>A new user has registered: <strong>${name}</strong></p>`
  } else if (type === 'daily_sales_summary') {
    body = `<p>Daily sales summary: <strong>${amount}</strong> in revenue.</p>`
  } else if (type === 'password_reset') {
    const resetUrl = payload?.resetUrl || '#'
    const expiryMinutes = payload?.expiryMinutes || 30
    body = `
      <p>Hi <strong>${name}</strong>,</p>
      <h2 style="color:${brandColor}; margin-top: 0;">Reset Your Password</h2>
      <p>We received a request to reset your password. Click the button below to choose a new password.</p>
      <p style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" style="background: ${brandColor}; color: #fff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; display: inline-block;">Reset Password</a>
      </p>
      <p>This link expires in <strong>${expiryMinutes} minutes</strong>.</p>
      <p>If you did not request this, please ignore this email. Your password will remain unchanged.</p>
    `
  } else if (type === 'contact_form') {
    body = `<p>New contact form submission from <strong>${name}</strong>.</p>`
  } else {
    body = `<p>${content}</p>`
  }

  const footer = `
        </div>
        <div style="background: #eef1f4; padding: 16px 24px; text-align: center; font-size: 12px; color: #666;">
          &copy; ${new Date().getFullYear()} Universal Wholesale &middot; Wholesale ordering made simple.
        </div>
      </div>
    </div>
  `
  return base + body + footer
}

export async function sendEmail({ to, type = 'generic', name = '', orderNumber = '', amount = '', subject, content, items = '', status = '' }) {
  if (!resend) {
    console.warn('[EMAIL] Resend API key not configured — skipping email')
    return { skipped: true }
  }

  const finalSubject = subject || {
    welcome: 'Welcome to Universal Wholesale! 🎉',
    order_placed: `Order Confirmed — #${orderNumber}`,
    payment_success: `Payment Successful — #${orderNumber}`,
    payment_failed: `Payment Failed — #${orderNumber}`,
    order_status: `Order Update — #${orderNumber}`,
    order_status_update: `Order Update — #${orderNumber}`,
    order_cancelled: `Order Cancelled — #${orderNumber}`,
    low_stock: '⚠️ Low Stock Alert',
    out_of_stock: '🚨 Out of Stock Alert',
    new_order: `New Order — #${orderNumber}`,
    new_registration: 'New User Registration',
    daily_sales_summary: 'Daily Sales Summary',
    contact_form: 'New Contact Form Submission',
  }[type] || 'Update from Universal Wholesale'

  const html = buildEmail({ type, name, orderNumber, amount, content, items, status })

  const { data, error } = await resend.emails.send({
    from: config.resend.from,
    to,
    subject: finalSubject,
    html,
  })

  if (error) {
    console.error('[EMAIL] Resend error:', error)
    throw error
  }
  return { messageId: data?.id }
}
