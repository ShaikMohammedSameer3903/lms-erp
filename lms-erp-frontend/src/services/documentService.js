import { createApiClient } from './api'

export async function listMyDocuments(token) {
  const api = createApiClient(token)
  const res = await api.get('/api/documents/me')
  return res.data
}

export function documentDownloadUrl(id) {
  return `/api/documents/${id}/download`
}
