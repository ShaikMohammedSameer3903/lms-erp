import { createApiClient } from './api'

export async function listAvailableExams(token, courseId) {
  const api = createApiClient(token)
  const res = await api.get('/api/exams/available', { params: courseId ? { courseId } : {} })
  return res.data
}

export async function createExam(token, payload) {
  const api = createApiClient(token)
  const res = await api.post('/api/exams', payload)
  return res.data
}

export async function publishExam(token, examId) {
  const api = createApiClient(token)
  const res = await api.put(`/api/exams/${examId}/publish`)
  return res.data
}

export async function closeExam(token, examId) {
  const api = createApiClient(token)
  const res = await api.put(`/api/exams/${examId}/close`)
  return res.data
}

export async function getExamAdmin(token, examId) {
  const api = createApiClient(token)
  const res = await api.get(`/api/exams/${examId}`)
  return res.data
}

export async function addQuestion(token, examId, payload) {
  const api = createApiClient(token)
  const res = await api.post(`/api/exams/${examId}/questions`, payload)
  return res.data
}

export async function addOption(token, questionId, payload) {
  const api = createApiClient(token)
  const res = await api.post(`/api/exams/questions/${questionId}/options`, payload)
  return res.data
}

export async function getExamPaper(token, examId) {
  const api = createApiClient(token)
  const res = await api.get(`/api/exams/${examId}/paper`)
  return res.data
}

export async function startAttempt(token, examId) {
  const api = createApiClient(token)
  const res = await api.post(`/api/exams/${examId}/attempts/start`)
  return res.data
}

export async function saveAnswer(token, attemptId, payload) {
  const api = createApiClient(token)
  await api.post(`/api/exams/attempts/${attemptId}/answers`, payload)
}

export async function submitAttempt(token, attemptId) {
  const api = createApiClient(token)
  const res = await api.put(`/api/exams/attempts/${attemptId}/submit`)
  return res.data
}

export async function getAttemptResult(token, attemptId) {
  const api = createApiClient(token)
  const res = await api.get(`/api/exams/attempts/${attemptId}/result`)
  return res.data
}
