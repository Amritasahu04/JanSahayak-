import axios from 'axios'
import { API_BASE_URL } from '../lib/constants.js'
import { getToken, clearSession } from '../lib/storage.js'

export const UNAUTHORIZED_EVENT = 'jansahayak:unauthorized'

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
})

client.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    if (status === 401) {
      clearSession()
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
    }
    return Promise.reject(error)
  },
)

/** Normalises an axios error into a consistent { message, fieldErrors, status }. */
export function normalizeError(error) {
  if (error?.response) {
    const { data, status } = error.response
    const fieldErrors = {}
    if (Array.isArray(data?.errors)) {
      data.errors.forEach((item) => {
        if (item && item.field) fieldErrors[item.field] = item.message
      })
    }
    const nested = data?.errors
    if (nested && !Array.isArray(nested) && typeof nested === 'object') {
      Object.entries(nested).forEach(([key, val]) => {
        if (key !== 'fields') fieldErrors[key] = Array.isArray(val) ? val[0] : String(val)
      })
    }
    return {
      status,
      message: data?.message || 'Something went wrong. Please try again.',
      fieldErrors,
    }
  }
  if (error?.code === 'ECONNABORTED') {
    return { status: 0, message: 'The request timed out. Please try again.', fieldErrors: {} }
  }
  return {
    status: 0,
    message:
      'Cannot reach the JanSahayak API. Make sure the backend server is running on ' +
      API_BASE_URL,
    fieldErrors: {},
  }
}

export default client
