import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getAttemptResult } from '../services/examService'
import { useToast } from '../components/ui/Toast.jsx'

export default function ExamResultPage() {
  const { token } = useAuth()
  const { error: toastError } = useToast()
  const { attemptId } = useParams()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await getAttemptResult(token, attemptId)
        if (mounted) setData(res)
      } catch (e) {
        if (mounted) toastError(e?.message || 'Failed to load result')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [token, attemptId, toastError])

  return (
    <AppShell title="Exam Result">
      {loading ? <div className="card">Loading...</div> : null}
      {data ? (
        <div className="card">
          <div className="cardTitle">Result</div>
          <div className="cardValue">Total: {data.totalMarks}</div>
          <div className="cardValue">Obtained: {data.obtainedMarks}</div>
          <div className="cardValue">Submitted At: {data.submittedAt || '-'}</div>
        </div>
      ) : null}
    </AppShell>
  )
}
