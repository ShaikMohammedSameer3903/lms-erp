import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { listMyFees } from '../services/financeService'

export default function FeesPage() {
  const { token } = useAuth()
  const [fees, setFees] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const data = await listMyFees(token)
        if (mounted) setFees(data)
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [token])

  return (
    <AppShell title="Fees">
      {loading ? <div className="card">Loading...</div> : null}
      <div className="grid">
        {fees.map((f) => (
          <div key={f.id} className="card">
            <div className="cardTitle">{f.feeStructure?.name || 'Fee'}</div>
            <div className="cardValue">Semester: {f.semester}</div>
            <div className="cardValue">Amount: {f.amount}</div>
            <div className="cardValue">Status: {f.status}</div>
          </div>
        ))}
      </div>
    </AppShell>
  )
}
