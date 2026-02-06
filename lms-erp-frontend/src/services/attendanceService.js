import { createApiClient } from './api'

export async function attendancePercentage(token, courseId) {
  const api = createApiClient(token)
  const res = await api.get(`/api/attendance/courses/${courseId}/percentage`)
  return res.data
}

export async function attendanceList(token, courseId) {
  const api = createApiClient(token)
  const res = await api.get(`/api/attendance/courses/${courseId}`)
  return res.data
}

export async function markAttendanceForCourse(token, courseId, payload) {
  const api = createApiClient(token)
  const res = await api.post(`/api/attendance/courses/${courseId}/mark`, payload)
  return res.data
}
