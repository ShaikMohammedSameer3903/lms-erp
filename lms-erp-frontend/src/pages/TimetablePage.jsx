import { useEffect, useMemo, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { myEnrollments } from '../services/enrollmentService'
import { adminListUsers } from '../services/adminService'
import { listCourses } from '../services/courseService'
import { createTimetableEntry, timetableBySemester, timetableMyFaculty, updateTimetableEntry } from '../services/timetableService'
import { Modal } from '../components/ui/Modal.jsx'
import Form, { Field, SelectInput, TextInput } from '../components/ui/Form.jsx'
import { Table } from '../components/ui/Table.jsx'
import { useToast } from '../components/ui/Toast.jsx'

export default function TimetablePage() {
  const { token, me } = useAuth()
  const { success, error: toastError } = useToast()
  const role = me?.role
  const isStudent = role === 'STUDENT'
  const isFaculty = role === 'FACULTY'
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN'

  const [semester, setSemester] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [courses, setCourses] = useState([])
  const [facultyUsers, setFacultyUsers] = useState([])
  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setError(null)

        if (isStudent) {
          const enrollments = await myEnrollments(token)
          const sem = enrollments?.[0]?.semester || ''
          if (mounted) setSemester(sem)
        }

        if (isAdmin) {
          const [c, users] = await Promise.all([
            listCourses(token),
            adminListUsers(token),
          ])
          const faculty = (users || []).filter((u) => u?.role === 'FACULTY')
          if (mounted) {
            setCourses(c || [])
            setFacultyUsers(faculty)
          }
        }
      } catch (e) {
        if (mounted) {
          setError(e?.message || 'Failed to load timetable setup')
          toastError(e?.message || 'Failed to load timetable setup')
        }
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [token, isStudent, isAdmin, toastError])

  useEffect(() => {
    if (isStudent && !semester) return
    let mounted = true
    setLoading(true)
    ;(async () => {
      try {
        setError(null)

        if (isFaculty) {
          const data = await timetableMyFaculty(token)
          if (mounted) setRows(data)
          return
        }

        const sem = semester || 'SEM1'
        const data = await timetableBySemester(token, sem)
        if (mounted) setRows(data)
      } catch (e) {
        if (mounted) {
          setError(e?.message || 'Failed to load timetable')
          toastError(e?.message || 'Failed to load timetable')
        }
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [token, semester, isStudent, isFaculty, toastError])

  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']

  const grouped = useMemo(() => {
    const map = new Map()
    for (const d of days) map.set(d, [])
    for (const r of rows || []) {
      const key = String(r.day || '').toUpperCase()
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(r)
    }
    for (const [k, list] of map.entries()) {
      list.sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)))
    }
    return map
  }, [rows])

  const adminColumns = useMemo(() => {
    return [
      { key: 'day', header: 'Day' },
      { key: 'startTime', header: 'Start' },
      { key: 'endTime', header: 'End' },
      { key: 'courseName', header: 'Course' },
      { key: 'facultyName', header: 'Faculty' },
      { key: 'room', header: 'Room' },
      {
        key: 'actions',
        header: 'Actions',
        render: (r) => (
          <button className="btn btnPrimary" type="button" onClick={() => { setEditTarget(r); setEditOpen(true) }}>
            Edit
          </button>
        )
      }
    ]
  }, [])

  const onRefresh = async () => {
    try {
      setLoading(true)
      const sem = isFaculty ? null : (semester || 'SEM1')
      const data = isFaculty ? await timetableMyFaculty(token) : await timetableBySemester(token, sem)
      setRows(data || [])
    } catch (e) {
      toastError(e?.message || 'Failed to refresh timetable')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppShell title="Timetable">
      <div className="card" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ fontWeight: 700 }}>{isFaculty ? 'View' : 'Semester'}</div>
          {isFaculty ? (
            <div className="cardValue">My faculty timetable</div>
          ) : (
            <input className="input" value={semester} onChange={(e) => setSemester(e.target.value)} placeholder="SEM1" />
          )}

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
            <button className="btn" type="button" onClick={onRefresh} disabled={loading}>Refresh</button>
            {isAdmin ? (
              <button className="btn btnPrimary" type="button" onClick={() => setCreateOpen(true)}>
                Add Entry
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {loading ? <div className="card">Loading...</div> : null}
      {error ? <div className="card">{error}</div> : null}

      <div className="card">
        {rows.length === 0 ? (
          <div style={{ color: 'var(--muted)' }}>No timetable entries.</div>
        ) : isAdmin ? (
          <>
            <div className="cardTitle">Manage Timetable</div>
            <Table columns={adminColumns} data={rows} emptyMessage="No timetable entries" keyField="id" />
          </>
        ) : (
          <>
            <div className="cardTitle">Weekly View</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
              {days.map((d) => (
                <div key={d} className="card" style={{ padding: 12, boxShadow: 'none', border: '1px solid rgba(15,23,42,0.08)' }}>
                  <div className="cardTitle">{d}</div>
                  {(grouped.get(d) || []).length === 0 ? (
                    <div className="cardValue">-</div>
                  ) : (
                    <div style={{ display: 'grid', gap: 8 }}>
                      {(grouped.get(d) || []).map((r) => (
                        <div key={r.id} style={{ padding: 10, borderRadius: 12, background: 'rgba(15,23,42,0.03)' }}>
                          <div style={{ fontWeight: 800 }}>{r.courseName}</div>
                          <div className="cardValue">{r.startTime} - {r.endTime}{r.room ? ` • ${r.room}` : ''}</div>
                          {r.facultyName ? <div className="cardValue">{r.facultyName}</div> : null}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Add Timetable Entry">
        <TimetableUpsertForm
          token={token}
          courses={courses}
          facultyUsers={facultyUsers}
          initial={{ semester: semester || 'SEM1', day: 'MONDAY', startTime: '09:00', endTime: '10:00', courseId: '', facultyId: '', room: '' }}
          onSubmit={async (payload) => {
            await createTimetableEntry(token, payload)
            success('Timetable entry created')
            setCreateOpen(false)
            await onRefresh()
          }}
        />
      </Modal>

      <Modal isOpen={editOpen} onClose={() => { setEditOpen(false); setEditTarget(null) }} title="Edit Timetable Entry">
        {editTarget ? (
          <TimetableUpsertForm
            token={token}
            courses={courses}
            facultyUsers={facultyUsers}
            initial={{
              semester: editTarget.semester || (semester || 'SEM1'),
              day: String(editTarget.day || 'MONDAY').toUpperCase(),
              startTime: String(editTarget.startTime || '09:00').slice(0,5),
              endTime: String(editTarget.endTime || '10:00').slice(0,5),
              courseId: editTarget.courseId ? String(editTarget.courseId) : '',
              facultyId: editTarget.facultyId ? String(editTarget.facultyId) : '',
              room: editTarget.room || ''
            }}
            onSubmit={async (payload) => {
              await updateTimetableEntry(token, editTarget.id, payload)
              success('Timetable entry updated')
              setEditOpen(false)
              setEditTarget(null)
              await onRefresh()
            }}
          />
        ) : null}
      </Modal>
    </AppShell>
  )
}

function TimetableUpsertForm({ token, courses, facultyUsers, initial, onSubmit }) {
  const { error: toastError } = useToast()

  const courseOptions = (courses || []).map((c) => ({ value: String(c.id), label: `${c.courseName} (${c.semester})` }))
  const facultyOptions = (facultyUsers || []).map((u) => ({ value: String(u.id), label: `${u.name} (${u.email})` }))
  const dayOptions = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'].map((d) => ({ value: d, label: d }))

  return (
    <Form
      initialValues={initial}
      validate={(v) => {
        const out = {}
        if (!v.semester?.trim()) out.semester = 'Semester required'
        if (!v.day) out.day = 'Day required'
        if (!v.startTime) out.startTime = 'Start time required'
        if (!v.endTime) out.endTime = 'End time required'
        if (!v.courseId) out.courseId = 'Course required'
        if (!v.facultyId) out.facultyId = 'Faculty required'
        return out
      }}
      onSubmit={async (v) => {
        try {
          const payload = {
            semester: v.semester,
            day: v.day,
            startTime: v.startTime,
            endTime: v.endTime,
            courseId: Number(v.courseId),
            facultyId: Number(v.facultyId),
            room: v.room || null,
          }
          await onSubmit(payload)
        } catch (e) {
          toastError(e?.message || 'Save failed')
          throw e
        }
      }}
    >
      {({ values, errors, setValue, submitting }) => (
        <>
          <Field label="Semester" error={errors.semester}>
            <TextInput value={values.semester} onChange={(val) => setValue('semester', val)} placeholder="SEM1" />
          </Field>
          <Field label="Day" error={errors.day}>
            <SelectInput value={values.day} onChange={(val) => setValue('day', val)} options={dayOptions} />
          </Field>
          <Field label="Start Time" error={errors.startTime}>
            <input className="input" type="time" value={values.startTime} onChange={(e) => setValue('startTime', e.target.value)} />
          </Field>
          <Field label="End Time" error={errors.endTime}>
            <input className="input" type="time" value={values.endTime} onChange={(e) => setValue('endTime', e.target.value)} />
          </Field>
          <Field label="Course" error={errors.courseId}>
            <SelectInput value={values.courseId} onChange={(val) => setValue('courseId', val)} options={courseOptions} placeholder="Select course" />
          </Field>
          <Field label="Faculty" error={errors.facultyId}>
            <SelectInput value={values.facultyId} onChange={(val) => setValue('facultyId', val)} options={facultyOptions} placeholder="Select faculty" />
          </Field>
          <Field label="Room" error={errors.room}>
            <TextInput value={values.room} onChange={(val) => setValue('room', val)} placeholder="Room" />
          </Field>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button className="btn btnPrimary" type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </>
      )}
    </Form>
  )
}
