import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000, // 30 seconds timeout to prevent hanging requests
})

// Store user ID setter
let currentUserId = null

export const setUserId = (userId) => {
  currentUserId = userId
}

// Request interceptor for API key
api.interceptors.request.use(
  (config) => {
    // Check if it's a dashboard endpoint (needs user auth)
    const dashboardEndpoints = ['/apikeys', '/contacts', '/contact-groups', '/campaigns']
    const needsUserAuth = dashboardEndpoints.some(endpoint => config.url?.includes(endpoint))
    
    if (needsUserAuth) {
      if (currentUserId) {
        config.headers['x-user-id'] = currentUserId
      }
    } else {
      // Other endpoints need API key
      const apiKey = localStorage.getItem('notix_api_key')
      console.log('🔑 API Key from localStorage:', apiKey ? `${apiKey.substring(0, 10)}...` : 'NOT FOUND')
      if (apiKey) {
        config.headers['x-api-key'] = apiKey
      }
    }
    console.log('📤 Request:', config.method?.toUpperCase(), config.url, 'Headers:', config.headers)
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error('Unauthorized:', error.response.data)
    }
    return Promise.reject(error)
  }
)

export default api
