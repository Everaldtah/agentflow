import { Request, Response, NextFunction } from 'express'
import { logger } from '../utils/logger'

export interface ApiError extends Error {
  statusCode?: number
  code?: string
}

export function errorHandler(
  err: ApiError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  const statusCode = err.statusCode || 500
  const code = err.code || 'INTERNAL_ERROR'

  logger.error({
    error: err.message,
    code,
    statusCode,
    path: req.path,
    method: req.method,
  }, 'Request error')

  res.status(statusCode).json({
    error: err.message,
    code,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  })
}

export function createError(message: string, statusCode: number = 500, code?: string): ApiError {
  const error: ApiError = new Error(message)
  error.statusCode = statusCode
  error.code = code
  return error
}

export function notFound(resource: string = 'Resource'): ApiError {
  return createError(`${resource} not found`, 404, 'NOT_FOUND')
}

export function badRequest(message: string): ApiError {
  return createError(message, 400, 'BAD_REQUEST')
}

export function unauthorized(message: string = 'Unauthorized'): ApiError {
  return createError(message, 401, 'UNAUTHORIZED')
}

export function forbidden(message: string = 'Forbidden'): ApiError {
  return createError(message, 403, 'FORBIDDEN')
}
