import { createApiClient } from './api'

export async function listMyFees(token) {
  const api = createApiClient(token)
  const res = await api.get('/api/finance/my-fees')
  return res.data
}

export async function listFeeStructures(token, semester) {
  const api = createApiClient(token)
  const res = await api.get('/api/finance/fee-structures', { params: semester ? { semester } : {} })
  return res.data
}

export async function createFeeStructure(token, payload) {
  const api = createApiClient(token)
  const res = await api.post('/api/finance/fee-structures', payload)
  return res.data
}

export async function assignFees(token, payload) {
  const api = createApiClient(token)
  const res = await api.post('/api/finance/assign', payload)
  return res.data
}

export async function financeSummary(token, semester) {
  const api = createApiClient(token)
  const res = await api.get('/api/finance/reports/summary', { params: { semester } })
  return res.data
}
