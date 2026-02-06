import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { listMyFees } from '../services/financeService'
import { createApiClient } from '../services/api'

export default function PaymentsPage() {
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
    return () => { mounted = false }
  }, [token])

  const pay = async (feeId) => {
    const api = createApiClient(token)
    const res = await api.post('/api/payments/create', { feeId, gateway: 'DEMO' })
    alert(`Payment created. TransactionId: ${res.data.transactionId}`)
  }

  return (
    <AppShell title="Payments">
      {loading ? <div className="card">Loading...</div> : null}
      <div className="grid">
        {fees.map((f) => (
          <div key={f.id} className="card">
            <div className="cardTitle">Fee #{f.id}</div>
            <div className="cardValue">Amount: {f.amount}</div>
            <div className="cardValue">Status: {f.status}</div>
            <div style={{ marginTop: 10 }}>
              <button className="btn btnPrimary" onClick={() => pay(f.id)} disabled={f.status === 'PAID'}>
                {f.status === 'PAID' ? 'Paid' : 'Pay Now'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  )
}
