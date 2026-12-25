import jwt from 'jsonwebtoken'
import { User, ROLES, AUTH_PROVIDERS } from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { generateAccessToken, generateRefreshToken, generateCryptoToken, hashCryptoToken } from '../utils/tokens.js'
import { config } from '../config/env.js'
import { BRAND } from '../config/brand.js'
import { NotificationService } from '../services/notification.service.js'
import { toE164 } from '../utils/phone.js'

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, provider } = req.body
  const canonicalPhone = phone ? toE164(phone) : ''

  const lookupConditions = [{ email }]
  if (canonicalPhone) {
    lookupConditions.push({ phone: canonicalPhone })
  }

  const existing = await User.findOne({ $or: lookupConditions })
  if (existing) {
    throw new AppError('User with this email or phone already exists', 400)
  }

  const userProvider = provider === 'google' ? AUTH_PROVIDERS.GOOGLE : AUTH_PROVIDERS.EMAIL

  const user = await User.create({
    name,
    email,
    phone: canonicalPhone,
    password,
    role: ROLES.CUSTOMER,
    provider: userProvider,
    isEmailVerified: true,
  })

  const accessToken = generateAccessToken(user._id, user.role)
  const refreshToken = generateRefreshToken(user._id, user.role)
  user.refreshToken = refreshToken
  await user.save()

  // Send welcome notification
  await NotificationService.send({
    type: 'welcome',
    recipient: user._id,
    recipientEmail: user.email,
    recipientPhone: user.phone,
    channels: { email: {}, whatsapp: {} },
    subject: `Welcome to ${BRAND.name}! 🎉`,
    content: `Welcome ${user.name}! Your account has been created successfully.`,
    payload: {
      name: user.name,
      emailType: 'welcome',
      templateName: 'welcome',
      body: `👋 Welcome to ${BRAND.name}\nHi ${user.name}\nYour account has been created successfully.\nHappy Shopping!`,
    },
  })

  const admin = await User.findOne({ role: ROLES.ADMIN, isActive: true })
  if (admin) {
    // Route admin registration notifications to the configured recipients
    // (fallback to the admin user's own email/phone if not configured).
    const adminEmail = config.notification?.adminEmail || admin.email
    const adminPhone = config.notification?.adminPhone || admin.phone

    await NotificationService.send({
      type: 'new_registration',
      recipient: admin._id,
      recipientEmail: adminEmail,
      recipientPhone: adminPhone,
      channels: { email: {}, whatsapp: {} },
      subject: 'New Customer Registration',
      content: `${user.name} has registered as a customer.`,
      payload: {
        name: user.name,
        emailType: 'new_registration',
        templateName: 'new_registration',
        body: `New customer registration\nName: ${user.name}\nEmail: ${user.email}\nPhone: ${user.phone}`,
      },
    })
  }

  res.status(201).json({
    success: true,
    data: { user: user.toPublicJSON(), accessToken, refreshToken },
  })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  const user = await User.findOne({ email }).select('+password')
  if (!user) {
    throw new AppError('Invalid email or password', 401)
  }
  if (!user.isActive) {
    throw new AppError('Account has been deactivated', 403)
  }

  const isMatch = await user.comparePassword(password)
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401)
  }

  const accessToken = generateAccessToken(user._id, user.role)
  const refreshToken = generateRefreshToken(user._id, user.role)
  user.refreshToken = refreshToken
  await user.save()

  res.json({
    success: true,
    data: { user: user.toPublicJSON(), accessToken, refreshToken },
  })
})

export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body
  if (!refreshToken) {
    throw new AppError('Refresh token is required', 400)
  }

  let decoded
  try {
    decoded = jwt.verify(refreshToken, config.jwtSecret)
  } catch {
    throw new AppError('Invalid or expired refresh token', 401)
  }

  if (decoded.type !== 'refresh') {
    throw new AppError('Invalid refresh token', 401)
  }

  const user = await User.findById(decoded.id)
  if (!user || user.refreshToken !== refreshToken) {
    throw new AppError('Invalid refresh token', 401)
  }

  const accessToken = generateAccessToken(user._id, user.role)
  const newRefreshToken = generateRefreshToken(user._id, user.role)
  user.refreshToken = newRefreshToken
  await user.save()

  res.json({
    success: true,
    data: { accessToken, refreshToken: newRefreshToken },
  })
})

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body
  const user = await User.findOne({ email }).select('+passwordResetToken +passwordResetExpires')

  // Always return success to avoid leaking account existence.
  if (!user) {
    return res.json({ success: true, message: 'If an account with that email exists, password reset instructions have been sent.' })
  }

  // Treat legacy accounts without a provider as email/password accounts.
  const provider = user.provider || AUTH_PROVIDERS.EMAIL

  // Google-only accounts cannot reset a local password.
  if (provider === AUTH_PROVIDERS.GOOGLE) {
    return res.json({
      success: true,
      message: 'This account uses Google Sign-In. Please continue signing in with Google.',
      provider: 'google',
    })
  }

  const token = generateCryptoToken()
  user.passwordResetToken = hashCryptoToken(token)
  user.passwordResetExpires = Date.now() + 30 * 60 * 1000
  await user.save()

  const clientBaseUrl = (config.clientUrl || 'http://localhost:5173').split(',')[0].trim()
  const resetUrl = `${clientBaseUrl}/reset-password?token=${token}`

  await NotificationService.send({
    type: 'password_reset',
    recipient: user._id,
    recipientEmail: user.email,
    channels: { email: {} },
    subject: `Reset your ${BRAND.name} password`,
    content: '',
    payload: {
      name: user.name,
      emailType: 'password_reset',
      templateName: 'password_reset',
      resetUrl,
      token,
      expiryMinutes: 30,
      body: `Hi ${user.name},\n\nWe received a request to reset your password. Click the button below to choose a new password.\n\nThis link expires in 30 minutes.\n\nIf you did not request this, please ignore this email.`,
    },
  })

  res.json({ success: true, message: 'If an account with that email exists, password reset instructions have been sent.' })
})

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body
  const hashed = hashCryptoToken(token)
  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: Date.now() },
  })
  if (!user) {
    throw new AppError('Invalid or expired reset token', 400)
  }

  user.password = password
  user.passwordResetToken = undefined
  user.passwordResetExpires = undefined
  await user.save()

  res.json({ success: true, message: 'Password reset successful. Please login.' })
})

export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body
  const hashed = hashCryptoToken(token)
  const user = await User.findOne({
    emailVerificationToken: hashed,
    emailVerificationExpires: { $gt: Date.now() },
  })
  if (!user) {
    throw new AppError('Invalid or expired verification token', 400)
  }

  user.isEmailVerified = true
  user.emailVerificationToken = undefined
  user.emailVerificationExpires = undefined
  await user.save()

  res.json({ success: true, message: 'Email verified successfully' })
})

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body
  const user = await User.findById(req.user._id).select('+password')
  const isMatch = await user.comparePassword(currentPassword)
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 400)
  }

  user.password = newPassword
  await user.save()

  res.json({ success: true, message: 'Password changed successfully' })
})

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toPublicJSON() } })
})

export const logout = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  if (user) {
    user.refreshToken = undefined
    await user.save()
  }
  res.json({ success: true, message: 'Logged out successfully' })
})
