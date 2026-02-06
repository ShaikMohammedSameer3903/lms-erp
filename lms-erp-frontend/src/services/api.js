import axios from 'axios'

export function createApiClient(token) {
  const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
  const api = axios.create({
    baseURL,
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  })

  api.interceptors.request.use((config) => {
    const cfg = { ...config }
    const cfgBaseURL = cfg.baseURL || baseURL
    if (typeof cfgBaseURL === 'string' && cfgBaseURL.endsWith('/api') && typeof cfg.url === 'string') {
      if (cfg.url === '/api') cfg.url = '/'
      else if (cfg.url.startsWith('/api/')) cfg.url = cfg.url.slice('/api'.length)
    }
    return cfg
  })
  
  return api
}
