import { createApiClient } from './api'

export async function listAssignments(token) {
  const api = createApiClient(token)
  const res = await api.get('/api/assignments')
  return res.data
}

export async function listAssignmentsByCourse(token, courseId) {
  const api = createApiClient(token)
  const res = await api.get(`/api/assignments/courses/${courseId}`)
  return res.data
}

export async function createAssignment(token, payload) {
  const api = createApiClient(token)
  const res = await api.post('/api/assignments', payload)
  return res.data
}
