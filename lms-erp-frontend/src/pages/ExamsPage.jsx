import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { listCourses } from '../services/courseService'
import { addOption, addQuestion, closeExam, createExam, getExamAdmin, listAvailableExams, publishExam } from '../services/examService'
import { Modal } from '../components/ui/Modal.jsx'
import Form, { Field, SelectInput, TextInput } from '../components/ui/Form.jsx'
import { Table } from '../components/ui/Table.jsx'
import { useToast } from '../components/ui/Toast.jsx'

export default function ExamsPage() {
  const { token, me } = useAuth()
  const { success, error: toastError } = useToast()
  const navigate = useNavigate()

  const role = me?.role
  const isStudent = role === 'STUDENT'
  const isFaculty = role === 'FACULTY'
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN'

  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [manageOpen, setManageOpen] = useState(false)
  const [manageExamId, setManageExamId] = useState(null)
  const [examDetail, setExamDetail] = useState(null)

  const refresh = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await listAvailableExams(token, courseId ? Number(courseId) : undefined)
      setRows(data || [])
    } catch (e) {
      setError(e?.message || 'Failed to load exams')
      toastError(e?.message || 'Failed to load exams')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const all = await listCourses(token)
        const filtered = isFaculty ? (all || []).filter((c) => c?.facultyId === me?.id) : (all || [])
        if (mounted) {
          setCourses(filtered)
          const first = filtered?.[0]?.id
          if (first) setCourseId(String(first))
        }
      } catch (e) {
        if (mounted) toastError(e?.message || 'Failed to load courses')
      }
    })()
    return () => { mounted = false }
  }, [token, isFaculty, me?.id, toastError])

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId])

  const columns = useMemo(() => {
    return [
      { key: 'title', header: 'Title' },
      { key: 'durationMinutes', header: 'Duration (min)' },
      { key: 'status', header: 'Status' },
      {
        key: 'actions',
        header: 'Actions',
        render: (r) => (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {isStudent ? (
              <button className="btn btnPrimary" type="button" onClick={() => navigate(`/exams/${r.id}/take`)}>
                Take Exam
              </button>
            ) : null}

            {(isFaculty || isAdmin) ? (
              <>
                <button className="btn" type="button" onClick={async () => {
                  setManageExamId(r.id)
                  setManageOpen(true)
                  try {
                    const d = await getExamAdmin(token, r.id)
                    setExamDetail(d)
                  } catch (e) {
                    toastError(e?.message || 'Failed to load exam')
                  }
                }}>
                  Manage
                </button>
                <button className="btn" type="button" onClick={async () => {
                  try {
                    await publishExam(token, r.id)
                    success('Published')
                    await refresh()
                  } catch (e) {
                    toastError(e?.message || 'Publish failed')
                  }
                }}>
                  Publish
                </button>
                <button className="btn" type="button" onClick={async () => {
                  try {
                    await closeExam(token, r.id)
                    success('Closed')
                    await refresh()
                  } catch (e) {
                    toastError(e?.message || 'Close failed')
                  }
                }}>
                  Close
                </button>
              </>
            ) : null}
          </div>
        )
      }
    ]
  }, [isStudent, isFaculty, isAdmin, navigate, refresh, success, toastError, token])

  const courseOptions = useMemo(() => {
    return (courses || []).map((c) => ({ value: String(c.id), label: `${c.courseName} (${c.semester})` }))
  }, [courses])

  return (
    <AppShell title="Exams">
      <div className="card" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ fontWeight: 800 }}>Course</div>
          <select className="input" style={{ maxWidth: 520 }} value={courseId} onChange={(e) => setCourseId(e.target.value)}>
            <option value="">All</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.courseName} ({c.semester})</option>
            ))}
          </select>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
            <button className="btn" type="button" onClick={refresh} disabled={loading}>Refresh</button>
            {(isFaculty || isAdmin) ? (
              <button className="btn btnPrimary" type="button" onClick={() => setCreateOpen(true)}>
                Create Exam
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {loading ? <div className="card">Loading...</div> : null}
      {error ? <div className="card">{error}</div> : null}

      <Table columns={columns} data={rows} emptyMessage="No exams" keyField="id" />

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Exam">
        <Form
          initialValues={{ courseId: courseId || '', title: '', durationMinutes: 30 }}
          validate={(v) => {
            const out = {}
            if (!v.courseId) out.courseId = 'Course required'
            if (!v.title?.trim()) out.title = 'Title required'
            if (!v.durationMinutes || Number(v.durationMinutes) <= 0) out.durationMinutes = 'Duration required'
            return out
          }}
          onSubmit={async (v) => {
            const payload = {
              courseId: Number(v.courseId),
              title: v.title,
              durationMinutes: Number(v.durationMinutes)
            }
            await createExam(token, payload)
            success('Exam created')
            setCreateOpen(false)
            await refresh()
          }}
        >
          {({ values, errors, setValue, submitting }) => (
            <>
              <Field label="Course" error={errors.courseId}>
                <SelectInput value={values.courseId} onChange={(val) => setValue('courseId', val)} options={courseOptions} placeholder="Select course" />
              </Field>
              <Field label="Title" error={errors.title}>
                <TextInput value={values.title} onChange={(val) => setValue('title', val)} placeholder="Exam title" />
              </Field>
              <Field label="Duration (minutes)" error={errors.durationMinutes}>
                <input className="input" type="number" value={values.durationMinutes} onChange={(e) => setValue('durationMinutes', e.target.value)} />
              </Field>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btnPrimary" type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Create'}</button>
              </div>
            </>
          )}
        </Form>
      </Modal>

      <Modal isOpen={manageOpen} onClose={() => { setManageOpen(false); setManageExamId(null); setExamDetail(null) }} title="Manage Exam">
        {manageExamId && examDetail ? (
          <ExamManagePanel
            token={token}
            examDetail={examDetail}
            onReload={async () => {
              const d = await getExamAdmin(token, manageExamId)
              setExamDetail(d)
              await refresh()
            }}
          />
        ) : (
          <div className="card">Loading...</div>
        )}
      </Modal>
    </AppShell>
  )
}

function ExamManagePanel({ token, examDetail, onReload }) {
  const { success, error: toastError } = useToast()
  const [qText, setQText] = useState('')
  const [qMarks, setQMarks] = useState(1)

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div className="card" style={{ boxShadow: 'none' }}>
        <div className="cardTitle">Questions</div>
        {(examDetail.questions || []).length === 0 ? <div className="cardValue">No questions</div> : null}
        {(examDetail.questions || []).map((q) => (
          <div key={q.id} style={{ padding: 10, borderRadius: 12, background: 'rgba(15,23,42,0.03)', marginBottom: 8 }}>
            <div style={{ fontWeight: 800 }}>{q.text}</div>
            <div className="cardValue">Marks: {q.marks}</div>
            <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
              {(q.options || []).map((o) => (
                <div key={o.id} className="cardValue">{o.text} {o.correct ? '(Correct)' : ''}</div>
              ))}
            </div>

            <AddOptionInline
              token={token}
              questionId={q.id}
              onDone={async () => {
                success('Option added')
                await onReload()
              }}
              onError={toastError}
            />
          </div>
        ))}
      </div>

      <div className="card" style={{ boxShadow: 'none' }}>
        <div className="cardTitle">Add Question</div>
        <input className="input" value={qText} onChange={(e) => setQText(e.target.value)} placeholder="Question text" />
        <input className="input" type="number" value={qMarks} onChange={(e) => setQMarks(e.target.value)} style={{ marginTop: 8 }} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
          <button
            className="btn btnPrimary"
            type="button"
            onClick={async () => {
              try {
                await addQuestion(token, examDetail.id, { text: qText, marks: Number(qMarks) })
                setQText('')
                setQMarks(1)
                success('Question added')
                await onReload()
              } catch (e) {
                toastError(e?.message || 'Failed to add question')
              }
            }}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  )
}

function AddOptionInline({ token, questionId, onDone, onError }) {
  const [text, setText] = useState('')
  const [correct, setCorrect] = useState(false)

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
      <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Option" style={{ flex: 1, minWidth: 200 }} />
      <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <input type="checkbox" checked={correct} onChange={(e) => setCorrect(e.target.checked)} />
        Correct
      </label>
      <button
        className="btn"
        type="button"
        onClick={async () => {
          try {
            await addOption(token, questionId, { text, correct })
            setText('')
            setCorrect(false)
            await onDone?.()
          } catch (e) {
            onError?.(e?.message || 'Failed to add option')
          }
        }}
        disabled={!text.trim()}
      >
        Add Option
      </button>
    </div>
  )
}
