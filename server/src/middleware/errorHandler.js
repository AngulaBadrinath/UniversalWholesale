import { AppError } from '../utils/AppError.js'

export function notFound(req, res, next) {
  next(new AppError(`Route not found - ${req.originalUrl}`, 404))
}

export function errorHandler(err, req, res, next) {
  console.log('[ERROR_HANDLER] Handling error:', err.message, 'statusCode:', err.statusCode, 'details:', err.details ? 'present' : 'absent')
  let error = { ...err }
  error.message = err.message

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    error = new AppError(`Resource not found with id ${err.value}`, 404)
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field'
    error = new AppError(`Duplicate value for ${field}. Please use another value.`, 400)
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message)
    error = new AppError(messages.join(', '), 400)
  }

  // Invalid JSON payload
  if (err.type === 'entity.parse.failed') {
    error = new AppError('Invalid JSON payload', 400)
  }

  const statusCode = error.statusCode || 500
  const response = {
    success: false,
    message: error.message || 'Server error',
    ...(error.details && { details: error.details }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  }
  console.log('[ERROR_HANDLER] Returning response:', JSON.stringify(response).substring(0, 500))
  res.status(statusCode).json(response)
}