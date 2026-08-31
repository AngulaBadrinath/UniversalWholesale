import { v2 as cloudinary } from 'cloudinary'
import { config } from '../config/env.js'

// Configure Cloudinary from environment
cloudinary.config({
  cloud_name: config.cloudinary?.cloudName || process.env.CLOUDINARY_CLOUD_NAME || 'guamywwt',
  api_key: config.cloudinary?.apiKey || process.env.CLOUDINARY_API_KEY || '423127614165221',
  api_secret: config.cloudinary?.apiSecret || process.env.CLOUDINARY_API_SECRET || '6LN1kgREaNZfRsSrhSJaxX9kUt0',
})

/**
 * Uploads a category icon image to Cloudinary (folder: 'categories/').
 * @param {string} source - Base64 data URI, remote URL, or local file path
 * @param {string} slug - Category slug used for public_id naming (e.g. 'soft-drinks')
 * @returns {Promise<string>} Cloudinary secure_url
 */
export async function uploadCategoryIcon(source, slug) {
  if (!source) return ''
  // If already a valid Cloudinary URL, return as-is
  if (typeof source === 'string' && source.includes('res.cloudinary.com')) {
    return source
  }

  try {
    const publicId = slug ? `cat_${slug.replace(/[^a-z0-9_-]/g, '_')}` : undefined
    const res = await cloudinary.uploader.upload(source, {
      folder: 'categories',
      public_id: publicId,
      overwrite: true,
      resource_type: 'image',
      transformation: [
        { width: 300, height: 300, crop: 'fit', quality: 'auto', fetch_format: 'auto' },
      ],
    })
    return res.secure_url
  } catch (error) {
    console.warn('[CLOUDINARY] Category icon upload error:', error.message)
    // If source is a valid HTTPS URL, fallback to using it directly
    if (typeof source === 'string' && source.startsWith('http')) {
      return source
    }
    return ''
  }
}

/**
 * Uploads a delivery reference image to Cloudinary (folder: 'orders/delivery-references').
 * @param {string} source - Base64 data URI, remote URL, or local file path
 * @param {string} [orderIdentifier] - Optional order number or identifier for tracking
 * @returns {Promise<{ secure_url: string, public_id: string }>} Cloudinary upload result
 */
export async function uploadDeliveryReferenceImage(source, orderIdentifier) {
  if (!source) {
    throw new Error('Image source is required for upload')
  }

  const randomSuffix = Math.random().toString(36).substring(2, 8)
  const cleanId = orderIdentifier
    ? `${orderIdentifier.toLowerCase().replace(/[^a-z0-9_-]/g, '_')}_${Date.now()}_${randomSuffix}`
    : `deliv_${Date.now()}_${randomSuffix}`

  const res = await cloudinary.uploader.upload(source, {
    folder: 'orders/delivery-references',
    public_id: cleanId,
    overwrite: true,
    resource_type: 'image',
  })

  return {
    secure_url: res.secure_url,
    public_id: res.public_id,
  }
}

/**
 * Best-effort deletion of a delivery reference image from Cloudinary.
 * Used for rollbacks when order creation fails after image upload.
 * @param {string} publicId - Cloudinary public_id
 * @returns {Promise<boolean>} Whether deletion succeeded
 */
export async function deleteDeliveryReferenceImage(publicId) {
  if (!publicId) return false
  try {
    const res = await cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
    return res.result === 'ok'
  } catch (error) {
    console.warn('[CLOUDINARY] Failed to cleanup delivery reference image:', publicId, error.message)
    return false
  }
}

export { cloudinary }
