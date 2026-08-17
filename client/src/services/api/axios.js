import axios from 'axios'
import { env } from '../../config/env'

// Ensure baseURL always ends with '/api' so feature services can define clean endpoints like '/products', '/orders', '/auth/login'
let baseURL = env.apiBaseUrl.replace(/\/$/, '')
if (!baseURL.endsWith('/api')) {
  baseURL += '/api'
}

export const apiClient = axios.create({
  baseURL,
  timeout: 15_000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})