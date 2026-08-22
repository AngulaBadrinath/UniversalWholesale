import { User } from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { toE164 } from '../utils/phone.js'

// ─── Profile ─────────────────────────────────────────────────
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar, firstName, lastName, companyName, businessName, gst } = req.body
  const user = await User.findById(req.user._id)
  if (!user) {
    throw new AppError('User not found', 404)
  }

  if (name) user.name = name
  if (phone) user.phone = toE164(phone)
  if (avatar !== undefined) user.avatar = avatar

  if (firstName !== undefined) user.firstName = String(firstName).trim()
  if (lastName !== undefined) user.lastName = String(lastName).trim()
  if (companyName !== undefined) user.companyName = String(companyName).trim()
  if (businessName !== undefined) user.businessName = String(businessName).trim()
  if (gst !== undefined) user.gst = String(gst).trim().toUpperCase()

  // Keep the display `name` in sync with the first/last name when provided,
  // so the admin Customers table immediately reflects the edited details.
  const firstNameVal = String(user.firstName || '').trim()
  const lastNameVal = String(user.lastName || '').trim()
  if (firstNameVal || lastNameVal) {
    user.name = [firstNameVal, lastNameVal].filter(Boolean).join(' ')
  }

  await user.save()
  res.json({ success: true, data: { user: user.toPublicJSON() } })
})