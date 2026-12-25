import jwt from 'jsonwebtoken'
import { config } from '../config/env.js'
import { User } from '../models/User.js'
import { AppError } from '../utils/AppError.js'

export async function protect(req, res, next) {
  try {
    let token
    const authHeader = req.headers.authorization
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1]
    }

    if (!token) {
      return next(new AppError('Not authorized - no token provided', 401))
    }

    let decoded
    try {
      decoded = jwt.verify(token, config.jwtSecret)
    } catch {
      return next(new AppError('Not authorized - token invalid or expired', 401))
    }

    if (decoded.type === 'refresh') {
      return next(new AppError('Not authorized - invalid token type', 401))
    }

    const user = await User.findById(decoded.id).select('-password -refreshToken -passwordResetToken -passwordResetExpires -emailVerificationToken -emailVerificationExpires')
    if (!user) {
      return next(new AppError('User no longer exists', 401))
    }
    if (!user.isActive) {
      return next(new AppError('Account has been deactivated', 403))
    }

    req.user = user
    next()
  } catch (error) {
    next(error)
  }
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Not authorized', 401))
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError(`Role '${req.user.role}' is not allowed to access this resource`, 403))
    }
    next()
  }
}