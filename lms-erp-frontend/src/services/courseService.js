import { createApiClient } from './api'

export async function listCourses(token) {
  const api = createApiClient(token)
  const res = await api.get('/api/courses')
  return res.data
}
