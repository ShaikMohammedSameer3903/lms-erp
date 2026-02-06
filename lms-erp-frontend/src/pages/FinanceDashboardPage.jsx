import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { createFeeStructure, listFeeStructures, financeSummary, assignFees } from '../services/financeService'

export default function FinanceDashboardPage() {
  const { token } = useAuth()

  const [semester, setSemester] = useState('SEM1')
  const [name, setName] = useState('Tuition')
  const [amount, setAmount] = useState('10000')

  const [structures, setStructures] = useState([])
  const [summary, setSummary] = useState(null)

  const [studentIdsText, setStudentIdsText] = useState('')
  const [selectedStructureId, setSelectedStructureId] = useState('')

  const refresh = async () => {
    const s = await listFeeStructures(token, semester)
    setStructures(s)
    if (s?.[0]?.id && !selectedStructureId) setSelectedStructureId(String(s[0].id))
    try {
      const rep = await financeSummary(token, semester)
      setSummary(rep)
    } catch {
      setSummary(null)
    }
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [semester])

  const onCreate = async () => {
    await createFeeStructure(token, { semester, name, amount: Number(amount) })
    await refresh()
    alert('Fee structure created')
  }

  const onAssign = async () => {
    const ids = studentIdsText
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => Number(x))

    await assignFees(token, { feeStructureId: Number(selectedStructureId), studentIds: ids })
    await refresh()
    alert('Fees assigned')
  }

  return (
    <AppShell title="Finance Dashboard">
      <div className="grid">
        <div className="card">
          <div className="cardTitle">Create Fee Structure</div>
          <label className="label">Semester
            <input className="input" value={semester} onChange={(e) => setSemester(e.target.value)} />
          </label>
          <label className="label">Name
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="label">Amount
            <input className="input" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          <div style={{ marginTop: 10 }}>
            <button className="btn btnPrimary" onClick={onCreate}>Create</button>
          </div>
        </div>

        <div className="card">
          <div className="cardTitle">Assign Fees</div>
          <label className="label">Fee Structure
            <select className="input" value={selectedStructureId} onChange={(e) => setSelectedStructureId(e.target.value)}>
              {structures.map((fs) => (
                <option key={fs.id} value={fs.id}>{fs.name} - {fs.amount}</option>
              ))}
            </select>
          </label>
          <label className="label">Student IDs (comma separated)
            <input className="input" value={studentIdsText} onChange={(e) => setStudentIdsText(e.target.value)} placeholder="1,2,3" />
          </label>
          <div style={{ marginTop: 10 }}>
            <button className="btn btnPrimary" onClick={onAssign}>Assign</button>
          </div>
        </div>

        <div className="card">
          <div className="cardTitle">Summary</div>
          {summary ? (
            <div style={{ color: 'var(--muted)' }}>
              <div>Semester: <b>{summary.semester}</b></div>
              <div>Total Assigned: <b>{summary.totalAssigned}</b></div>
              <div>Paid: <b style={{ color: 'var(--primary)' }}>{summary.paidCount}</b></div>
              <div>Pending: <b style={{ color: 'var(--warning)' }}>{summary.pendingCount}</b></div>
              <div>Total Amount: <b>{summary.totalAmount}</b></div>
            </div>
          ) : (
            <div style={{ color: 'var(--muted)' }}>No summary available (need data).</div>
          )}
        </div>
      </div>
    </AppShell>
  )
}
