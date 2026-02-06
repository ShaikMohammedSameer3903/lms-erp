import { useEffect, useRef, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { listMyNotifications, markNotificationRead } from '../services/notificationService'
import { useToast } from '../components/ui/Toast.jsx'

export default function NotificationsPage() {
  const { token } = useAuth()
  const { success, error: toastError } = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const streamStartedRef = useRef(false)

  const refresh = async () => {
    const data = await listMyNotifications(token)
    setItems(data)
  }

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const data = await listMyNotifications(token)
        if (mounted) setItems(data)
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [token])

  useEffect(() => {
    if (!token) return
    if (streamStartedRef.current) return
    streamStartedRef.current = true

    const handler = (e) => {
      const data = e?.detail
      if (!data) return
      setItems((prev) => [data, ...(prev || [])])
      success('New notification')
    }

    try {
      window.addEventListener('lms:notification', handler)
    } catch {
      toastError('Real-time notifications not available')
    }

    return () => {
      try {
        window.removeEventListener('lms:notification', handler)
      } catch {
        // ignore
      }
    }
  }, [token, success, toastError])

  const onRead = async (id) => {
    const updated = await markNotificationRead(token, id)
    setItems((prev) => (prev || []).map((n) => (n.id === id ? updated : n)))
  }

  return (
    <AppShell title="Notifications">
      {loading ? <div className="card">Loading...</div> : null}
      <div className="grid">
        {items.map((n) => (
          <div key={n.id} className="card">
            <div className="cardTitle">{n.title}</div>
            <div className="cardValue">{n.message}</div>
            <div className="cardValue">Type: {n.type}</div>
            <div className="cardValue">Status: {n.read ? 'Read' : 'Unread'}</div>
            {!n.read ? (
              <div style={{ marginTop: 10 }}>
                <button className="btn btnPrimary" onClick={() => onRead(n.id)}>Mark Read</button>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </AppShell>
  )
}
