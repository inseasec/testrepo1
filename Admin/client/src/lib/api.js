import axios from 'axios'

function getBaseUrl() {
  const raw =
    typeof window !== 'undefined' && window._CONFIG_ ? window._CONFIG_.VITE_API_BASE_URL : ''
  return typeof raw === 'string' ? raw.replace(/\/$/, '') : ''
}

const api = axios.create({
  baseURL: getBaseUrl(),
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem('token')
      : null

  if (token) {
    if (config.headers?.set) {
      config.headers.set('Authorization', `Bearer ${token}`)
    } else {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
  }

  // Fix multipart uploads
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    if (config.headers?.delete) {
      config.headers.delete('Content-Type')
    } else {
      delete config.headers['Content-Type']
    }
  }

  return config
})

export default api