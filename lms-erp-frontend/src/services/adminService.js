import { createApiClient } from './api'

export async function adminCreateUser(token, payload) {
  const api = createApiClient(token)
  const res = await api.post('/api/admin/users', payload)
  return res.data
}

export async function adminListSemesters(token) {
  const api = createApiClient(token)
  const res = await api.get('/api/admin/semesters')
  return res.data
}

export async function adminCreateSemester(token, payload) {
  const api = createApiClient(token)
  const res = await api.post('/api/admin/semesters', payload)
  return res.data
}

export async function adminSummaryReport(token) {
  const api = createApiClient(token)
  const res = await api.get('/api/admin/reports/summary')
  return res.data
}

export async function adminListUsers(token) {
  const api = createApiClient(token)
  const res = await api.get('/api/users')
  return res.data
}

export async function adminAssignFacultyToCourse(token, courseId, facultyId) {
  const api = createApiClient(token)
  const res = await api.put(`/api/admin/courses/${courseId}/faculty`, { facultyId })
  return res.data
}
