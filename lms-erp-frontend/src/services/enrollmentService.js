import { createApiClient } from './api'

export async function enrollInCourse(token, courseId) {
  const api = createApiClient(token)
  const res = await api.post(`/api/enrollments/courses/${courseId}`)
  return res.data
}

export async function myEnrollments(token) {
  const api = createApiClient(token)
  const res = await api.get('/api/enrollments/me')
  return res.data
}

export async function listAllEnrollments(token) {
  const api = createApiClient(token)
  const res = await api.get('/api/enrollments')
  return res.data
}

export async function courseEnrollments(token, courseId) {
  const api = createApiClient(token)
  const res = await api.get(`/api/enrollments/courses/${courseId}`)
  return res.data
}
