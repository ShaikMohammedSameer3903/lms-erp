import { createApiClient } from './api'

export async function listCourseResources(token, courseId) {
  const api = createApiClient(token)
  const res = await api.get(`/api/courses/${courseId}/resources`)
  return res.data
}

export async function createCourseResource(token, courseId, payload) {
  const api = createApiClient(token)
  const res = await api.post(`/api/courses/${courseId}/resources`, payload)
  return res.data
}

export async function deleteCourseResource(token, courseId, resourceId) {
  const api = createApiClient(token)
  const res = await api.delete(`/api/courses/${courseId}/resources/${resourceId}`)
  return res.data
}
