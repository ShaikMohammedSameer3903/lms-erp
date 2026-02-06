import { createApiClient } from './api'

export async function listMyNotifications(token) {
  const api = createApiClient(token)
  const res = await api.get('/api/notifications/me')
  return res.data
}

export async function markNotificationRead(token, id) {
  const api = createApiClient(token)
  const res = await api.put(`/api/notifications/${id}/read`)
  return res.data
}

export function countUnread(items) {
  return (items || []).filter((n) => !n.read).length
}

export async function connectNotificationStream(token, onEvent) {
  const res = await fetch('/api/notifications/me/stream', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!res.ok || !res.body) {
    throw new Error('Failed to connect notification stream')
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''

  const emit = (evt) => {
    try {
      onEvent?.(evt)
    } catch {
      // ignore
    }
  }

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    let idx
    while ((idx = buffer.indexOf('\n\n')) !== -1) {
      const raw = buffer.slice(0, idx)
      buffer = buffer.slice(idx + 2)

      const lines = raw.split('\n')
      let eventName = 'message'
      let dataStr = ''
      for (const line of lines) {
        if (line.startsWith('event:')) eventName = line.slice(6).trim()
        if (line.startsWith('data:')) dataStr += line.slice(5).trim()
      }

      if (eventName && dataStr) {
        try {
          const data = JSON.parse(dataStr)
          emit({ event: eventName, data })
        } catch {
          emit({ event: eventName, data: dataStr })
        }
      } else if (eventName) {
        emit({ event: eventName })
      }
    }
  }
}
