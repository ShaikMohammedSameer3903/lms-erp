import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { listMyDocuments, documentDownloadUrl } from '../services/documentService'

export default function DocumentsPage() {
  const { token } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const data = await listMyDocuments(token)
        if (mounted) setItems(data)
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [token])

  return (
    <AppShell title="Documents">
      {loading ? <div className="card">Loading...</div> : null}

      <div className="card">
        {items.length === 0 ? (
          <div style={{ color: 'var(--muted)' }}>No documents available.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left' }}>
                <th style={{ padding: '8px 6px' }}>Name</th>
                <th style={{ padding: '8px 6px' }}>Type</th>
                <th style={{ padding: '8px 6px' }}>Created</th>
                <th style={{ padding: '8px 6px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((d) => (
                <tr key={d.id} style={{ borderTop: '1px solid rgba(15,23,42,0.08)' }}>
                  <td style={{ padding: '8px 6px' }}>{d.name}</td>
                  <td style={{ padding: '8px 6px' }}>{d.type}</td>
                  <td style={{ padding: '8px 6px' }}>{d.createdAt || '-'}</td>
                  <td style={{ padding: '8px 6px' }}>
                    <a className="btn btnSecondary" href={documentDownloadUrl(d.id)}>Download</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AppShell>
  )
}
