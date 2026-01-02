import axios from 'axios'

// Use relative URL in dev (proxied by Vite), full URL in production
const BASE = import.meta.env.PROD 
  ? import.meta.env.VITE_API_URL || 'http://localhost:5000'
  : ''

const api = axios.create({
  baseURL: BASE,
})

// Add token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
    console.log('Token attached to request:', config.method?.toUpperCase(), config.url)
  } else {
    console.warn('No token found in localStorage for request:', config.method?.toUpperCase(), config.url)
  }
  return config
})

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error('Unauthorized (401) - token may be invalid. Clearing localStorage.')
      localStorage.removeItem('token')
    }
    return Promise.reject(error)
  }
)

export default api
