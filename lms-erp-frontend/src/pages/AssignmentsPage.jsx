import { useEffect, useMemo, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { listCourses } from '../services/courseService'
import { listAssignmentsByCourse, createAssignment } from '../services/assignmentService'
import { downloadSubmission, listSubmissionsByAssignment, mySubmission, submitAssignment, setSubmissionMarks } from '../services/submissionService'
import { Modal } from '../components/ui/Modal.jsx'
import Form, { Field, TextInput } from '../components/ui/Form.jsx'
import { Table } from '../components/ui/Table.jsx'
import { useToast } from '../components/ui/Toast.jsx'

export default function AssignmentsPage() {
  const { token, me } = useAuth()
  const { success, error: toastError } = useToast()
  const role = me?.role
  const isStudent = role === 'STUDENT'
  const isFaculty = role === 'FACULTY'
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN'

  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [assignments, setAssignments] = useState([])
  const [loadingCourses, setLoadingCourses] = useState(true)
  const [loadingAssignments, setLoadingAssignments] = useState(false)
  const [error, setError] = useState(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [activeAssignment, setActiveAssignment] = useState(null)

  const [submissions, setSubmissions] = useState([])
  const [mySub, setMySub] = useState(null)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)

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
        if (mounted) {
          setError(e?.message || 'Failed to load courses')
          toastError(e?.message || 'Failed to load courses')
        }
      } finally {
        if (mounted) setLoadingCourses(false)
      }
    })()
    return () => { mounted = false }
  }, [token, isFaculty, me?.id, toastError])

  const refreshAssignments = async () => {
    if (!courseId) return
    setLoadingAssignments(true)
    setError(null)
    try {
      const list = await listAssignmentsByCourse(token, courseId)
      setAssignments(list || [])
    } catch (e) {
      setError(e?.message || 'Failed to load assignments')
      toastError(e?.message || 'Failed to load assignments')
    } finally {
      setLoadingAssignments(false)
    }
  }

  useEffect(() => {
    refreshAssignments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId])

  const openAssignment = async (a) => {
    setActiveAssignment(a)
    setViewOpen(true)
    setBusy(true)
    setSubmissions([])
    setMySub(null)
    setFile(null)
    try {
      if (isStudent) {
        try {
          const mine = await mySubmission(token, a.id)
          setMySub(mine)
        } catch {
          setMySub(null)
        }
      } else {
        const subs = await listSubmissionsByAssignment(token, a.id)
        setSubmissions(subs || [])
      }
    } catch (e) {
      toastError(e?.message || 'Failed to load submissions')
    } finally {
      setBusy(false)
    }
  }

  const assignmentColumns = useMemo(() => {
    return [
      { key: 'title', header: 'Title' },
      { key: 'deadline', header: 'Deadline' },
      {
        key: 'actions',
        header: 'Actions',
        render: (a) => (
          <button className="btn btnPrimary" type="button" onClick={() => openAssignment(a)}>
            {isStudent ? 'Submit / View' : 'Submissions'}
          </button>
        )
      }
    ]
  }, [isStudent])

  const submissionColumns = useMemo(() => {
    return [
      { key: 'studentName', header: 'Student' },
      { key: 'studentEmail', header: 'Email' },
      { key: 'marks', header: 'Marks' },
      {
        key: 'grade',
        header: 'Update Marks',
        render: (s) => (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              className="input"
              style={{ width: 90 }}
              type="number"
              defaultValue={s.marks ?? 0}
              onBlur={async (e) => {
                const val = Number(e.target.value)
                try {
                  await setSubmissionMarks(token, s.id, val)
                  success('Marks updated')
                } catch (err) {
                  toastError(err?.message || 'Failed to update marks')
                }
              }}
            />
          </div>
        )
      }
    ]
  }, [success, toastError, token])

  return (
    <AppShell title="Assignments">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <div className="card" style={{ padding: 12 }}>
          <div className="cardTitle" style={{ marginBottom: 0 }}>
            {isStudent ? 'Student: View & Submit' : 'Faculty/Admin: Create & Grade'}
          </div>
          <div className="cardValue">Course assignments</div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button className="btn" type="button" onClick={refreshAssignments} disabled={loadingAssignments}>Refresh</button>
          {(isFaculty || isAdmin) ? (
            <button className="btn btnPrimary" type="button" onClick={() => setCreateOpen(true)} disabled={!courseId}>
              Create Assignment
            </button>
          ) : null}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 12 }}>
        {loadingCourses ? (
          'Loading courses...'
        ) : (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ fontWeight: 700 }}>Course</div>
            <select className="input" style={{ maxWidth: 520 }} value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.courseName} ({c.semester})</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error ? <div className="card">{error}</div> : null}
      {loadingAssignments ? <div className="card">Loading assignments...</div> : null}

      <Table columns={assignmentColumns} data={assignments} emptyMessage="No assignments yet" keyField="id" />

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Assignment">
        <Form
          initialValues={{ title: '', deadline: '' }}
          validate={(v) => {
            const out = {}
            if (!v.title?.trim()) out.title = 'Title is required'
            return out
          }}
          onSubmit={async (v) => {
            try {
              const payload = {
                courseId: Number(courseId),
                title: v.title,
                deadline: v.deadline ? new Date(v.deadline).toISOString() : null,
              }
              await createAssignment(token, payload)
              success('Assignment created')
              setCreateOpen(false)
              await refreshAssignments()
            } catch (e) {
              toastError(e?.message || 'Failed to create assignment')
              throw e
            }
          }}
        >
          {({ values, errors, setValue, submitting }) => (
            <>
              <Field label="Title" error={errors.title}>
                <TextInput value={values.title} onChange={(val) => setValue('title', val)} placeholder="Assignment title" />
              </Field>
              <Field label="Deadline" error={errors.deadline}>
                <input className="input" type="datetime-local" value={values.deadline} onChange={(e) => setValue('deadline', e.target.value)} />
              </Field>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button className="btn" type="button" onClick={() => setCreateOpen(false)} disabled={submitting}>Cancel</button>
                <button className="btn btnPrimary" type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Create'}</button>
              </div>
            </>
          )}
        </Form>
      </Modal>

      <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title={activeAssignment ? activeAssignment.title : 'Assignment'}>
        {busy ? <div className="card">Loading...</div> : null}
        {activeAssignment ? (
          <>
            <div className="cardValue" style={{ marginBottom: 10 }}>
              Deadline: {activeAssignment.deadline ? String(activeAssignment.deadline) : '-'}
            </div>

            {isStudent ? (
              <>
                <div className="cardTitle">My Submission</div>
                <div className="cardValue" style={{ marginBottom: 10 }}>
                  Status: {mySub ? 'Submitted' : 'Not submitted'}
                  {mySub ? ` • Marks: ${mySub.marks ?? 0}` : ''}
                </div>

                {mySub?.id ? (
                  <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginBottom: 10 }}>
                    <button
                      className="btn"
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true)
                        try {
                          const res = await downloadSubmission(token, mySub.id)
                          const blob = res.data
                          const url = window.URL.createObjectURL(blob)
                          const a = document.createElement('a')
                          a.href = url
                          a.download = `submission-${mySub.id}`
                          document.body.appendChild(a)
                          a.click()
                          a.remove()
                          window.URL.revokeObjectURL(url)
                        } catch (e) {
                          toastError(e?.message || 'Failed to download')
                        } finally {
                          setBusy(false)
                        }
                      }}
                    >
                      Download
                    </button>
                  </div>
                ) : null}

                <input className="input" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              </>
            ) : (
              <>
                <div className="cardTitle">Submissions</div>
                <Table columns={submissionColumns} data={submissions} emptyMessage="No submissions yet" keyField="id" />
              </>
            )}
          </>
        ) : null}
      </Modal>
    </AppShell>
  )
}
