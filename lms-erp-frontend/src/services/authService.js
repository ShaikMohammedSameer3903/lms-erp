import { createApiClient } from './api'

export async function login(email, password) {
  const api = createApiClient(null)
  const res = await api.post('/api/auth/login', { email, password })
  return res.data
}
