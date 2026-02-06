import { createApiClient } from './api'

export async function listSubmissionsByAssignment(token, assignmentId) {
  const api = createApiClient(token)
  const res = await api.get(`/api/submissions/assignments/${assignmentId}`)
  return res.data
}

export async function mySubmission(token, assignmentId) {
  const api = createApiClient(token)
  const res = await api.get(`/api/submissions/assignments/${assignmentId}/me`)
  return res.data
}

export async function submitAssignment(token, assignmentId, file) {
  const api = createApiClient(token)
  const form = new FormData()
  form.append('file', file)
  const res = await api.post(`/api/submissions/assignments/${assignmentId}/submit`, form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res.data
}

export async function setSubmissionMarks(token, submissionId, marks) {
  const api = createApiClient(token)
  const res = await api.put(`/api/submissions/${submissionId}/marks`, null, {
    params: { marks }
  })
  return res.data
}

export async function downloadSubmission(token, submissionId) {
  const api = createApiClient(token)
  const res = await api.get(`/api/submissions/${submissionId}/download`, {
    responseType: 'blob'
  })
  return res
}

export function submissionDownloadUrl(submissionId) {
  return `/api/submissions/${submissionId}/download`
}
