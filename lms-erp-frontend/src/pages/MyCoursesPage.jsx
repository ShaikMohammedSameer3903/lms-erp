import { useEffect, useMemo, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { myEnrollments } from '../services/enrollmentService'
import { useToast } from '../components/ui/Toast.jsx'

export default function MyCoursesPage() {
  const { token } = useAuth()
  const { error: toastError } = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const data = await myEnrollments(token)
        if (mounted) setItems(data)
      } catch (e) {
        if (mounted) {
          setError(e?.message || 'Failed to load your enrollments')
          toastError(e?.message || 'Failed to load your enrollments')
        }
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [token])

  const cards = useMemo(() => {
    return (items || []).map((e) => {
      const id = `${e.studentId}-${e.courseId}`
      return {
        id,
        title: e.courseName,
        semester: e.semester,
        credits: e.credits,
      }
    })
  }, [items])

  return (
    <AppShell title="My Courses">
      {loading ? <div className="card">Loading...</div> : null}
      {error ? <div className="card">{error}</div> : null}
      {!loading && !error && cards.length === 0 ? (
        <div className="card">
          <div className="cardTitle">No enrollments yet</div>
          <div className="cardValue">Go to Courses and enroll to see them here.</div>
        </div>
      ) : null}
      <div className="grid">
        {cards.map((c) => (
          <div key={c.id} className="card">
            <div className="cardTitle">{c.title}</div>
            <div className="cardValue">Semester: {c.semester ?? '-'}</div>
            <div className="cardValue">Credits: {c.credits ?? '-'}</div>
          </div>
        ))}
      </div>
    </AppShell>
  )
}
