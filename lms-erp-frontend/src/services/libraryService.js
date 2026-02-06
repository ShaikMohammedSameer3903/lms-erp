import { createApiClient } from './api'

export async function listLibraryResources(token) {
  const api = createApiClient(token)
  const res = await api.get('/api/library')
  return res.data
}

export async function adminCreateLibraryLink(token, payload) {
  const api = createApiClient(token)
  const res = await api.post('/api/library/link', payload)
  return res.data
}

export async function adminUploadLibraryFile(token, { type, title, file }) {
  const api = createApiClient(token)
  const form = new FormData()
  form.append('type', type)
  form.append('title', title)
  form.append('file', file)
  const res = await api.post('/api/library/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res.data
}

export async function adminDeleteLibraryResource(token, id) {
  const api = createApiClient(token)
  const res = await api.delete(`/api/library/${id}`)
  return res.data
}

export function libraryDownloadUrl(id) {
  return `/api/library/${id}/download`
}
