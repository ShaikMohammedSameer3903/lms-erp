import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getAttemptResult, getExamPaper, listAvailableExams, saveAnswer, startAttempt, submitAttempt } from '../services/examService'
import { useToast } from '../components/ui/Toast.jsx'

export default function TakeExamPage() {
  const { token } = useAuth()
  const { success, error: toastError } = useToast()
  const { examId } = useParams()
  const navigate = useNavigate()

  const [paper, setPaper] = useState([])
  const [durationMinutes, setDurationMinutes] = useState(30)
  const [attemptId, setAttemptId] = useState(null)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [secondsLeft, setSecondsLeft] = useState(null)
  const timerRef = useRef(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        const [paperData, available] = await Promise.all([
          getExamPaper(token, examId),
          listAvailableExams(token)
        ])

        const meta = (available || []).find((e) => String(e.id) === String(examId))
        const dur = meta?.durationMinutes || 30

        if (mounted) {
          setPaper(paperData || [])
          setDurationMinutes(dur)
          setSecondsLeft(dur * 60)
        }

        const started = await startAttempt(token, examId)
        if (mounted) setAttemptId(started.attemptId)
      } catch (e) {
        toastError(e?.message || 'Failed to start exam')
      } finally {
        if (mounted) setLoading(false)
      }
    })()

    return () => {
      mounted = false
    }
  }, [token, examId, toastError])

  useEffect(() => {
    if (secondsLeft === null) return
    if (timerRef.current) clearInterval(timerRef.current)

    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s === null) return s
        if (s <= 1) return 0
        return s - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [secondsLeft])

  useEffect(() => {
    if (secondsLeft === 0 && attemptId && !submitting) {
      onSubmit(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, attemptId])

  const formatted = useMemo(() => {
    if (secondsLeft === null) return ''
    const m = Math.floor(secondsLeft / 60)
    const s = secondsLeft % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }, [secondsLeft])

  const onPick = async (questionId, optionId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }))
    if (!attemptId) return
    try {
      await saveAnswer(token, attemptId, { questionId, optionId })
    } catch (e) {
      toastError(e?.message || 'Failed to save answer')
    }
  }

  const onSubmit = async (auto = false) => {
    if (!attemptId) return
    setSubmitting(true)
    try {
      const res = await submitAttempt(token, attemptId)
      success(auto ? 'Auto-submitted' : 'Submitted')
      const result = await getAttemptResult(token, res.attemptId)
      navigate(`/exams/${examId}/result/${result.attemptId}`)
    } catch (e) {
      toastError(e?.message || 'Submit failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppShell title="Take Exam">
      {loading ? <div className="card">Loading...</div> : null}

      <div className="card" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div className="cardTitle">Timer</div>
            <div className="cardValue" style={{ fontWeight: 900 }}>{formatted}</div>
          </div>
          <div>
            <button className="btn btnPrimary" type="button" onClick={() => onSubmit(false)} disabled={submitting || !attemptId}>
              {submitting ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </div>
      </div>

      {(paper || []).map((q, idx) => (
        <div key={q.id} className="card" style={{ marginBottom: 12 }}>
          <div style={{ fontWeight: 900, marginBottom: 8 }}>
            Q{idx + 1}. {q.text} ({q.marks} marks)
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {(q.options || []).map((o) => (
              <label key={o.id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input
                  type="radio"
                  name={`q-${q.id}`}
                  checked={String(answers[q.id] || '') === String(o.id)}
                  onChange={() => onPick(q.id, o.id)}
                />
                <div>{o.text}</div>
              </label>
            ))}
          </div>
        </div>
      ))}
    </AppShell>
  )
}
