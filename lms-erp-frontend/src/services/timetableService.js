import { createApiClient } from './api'

export async function timetableBySemester(token, semester) {
  const api = createApiClient(token)
  const res = await api.get('/api/timetable/semester', { params: { semester } })
  return res.data
}

export async function timetableMyFaculty(token) {
  const api = createApiClient(token)
  const res = await api.get('/api/timetable/faculty/me')
  return res.data
}

export async function createTimetableEntry(token, payload) {
  const api = createApiClient(token)
  const res = await api.post('/api/timetable', payload)
  return res.data
}

export async function updateTimetableEntry(token, id, payload) {
  const api = createApiClient(token)
  const res = await api.put(`/api/timetable/${id}`, payload)
  return res.data
}
