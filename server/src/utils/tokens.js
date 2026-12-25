import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { config } from '../config/env.js'

export function generateAccessToken(userId, role) {
  return jwt.sign({ id: userId, role, type: 'access' }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  })
}

export function generateRefreshToken(userId, role) {
  return jwt.sign({ id: userId, role, type: 'refresh' }, config.jwtSecret, {
    expiresIn: config.jwtRefreshExpiresIn,
  })
}

export function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret)
}

export function generateCryptoToken() {
  return crypto.randomBytes(32).toString('hex')
}

export function hashCryptoToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}