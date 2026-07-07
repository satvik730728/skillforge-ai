// Centralized Axios client. The frontend hits MongoDB through this client
// instead of Firestore. Every call automatically picks up the current
// Firebase ID token from Firebase Auth and attaches it as a Bearer header.

import axios from 'axios'
import { auth, isFirebaseConfigured } from '../firebase/config'

/**
 * Backend base URL.
 * - In dev, leave VITE_API_BASE_URL unset → defaults to http://localhost:5000
 *   (Vite's dev server proxy is the primary path, but this keeps direct
 *   calls working too).
 * - In Vercel, set VITE_API_BASE_URL to your Render URL, e.g.
 *   https://skillforge-api.onrender.com
 *
 * Vite injects anything starting with VITE_* at build time.
 */
const RAW_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, '')

if (import.meta.env.PROD && !import.meta.env.VITE_API_BASE_URL) {
  // Fail loudly in production builds so the missing env var is obvious
  // instead of silently routing every request to localhost:5000.
  // eslint-disable-next-line no-console
  console.error(
    '[api] VITE_API_BASE_URL is not set in production. ' +
      'All API calls will fail. Set it in your Vercel project env vars ' +
      'to your Render backend URL.'
  )
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach the Firebase ID token (if any) to every outgoing request.
api.interceptors.request.use(async (config) => {
  try {
    if (isFirebaseConfigured && auth?.currentUser) {
      const token = await auth.currentUser.getIdToken(/* forceRefresh */ false)
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch {
    /* ignore — the request will be rejected by the server with 401 */
  }
  return config
})

// Unwrap axios's { data } envelope so callers can write `await api.get('/x')`
// and get the body directly.
api.interceptors.response.use(
  (r) => r,
  (err) => {
    const status = err?.response?.status
    const serverMessage = err?.response?.data?.error
    if (serverMessage) err.message = serverMessage
    if (!err.message) err.message = status ? `Request failed (${status})` : 'Network error'
    return Promise.reject(err)
  }
)

export default api
