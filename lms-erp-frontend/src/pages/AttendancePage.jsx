import { useEffect, useMemo, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { myEnrollments, courseEnrollments } from '../services/enrollmentService'
import { attendanceList, attendancePercentage, markAttendanceForCourse } from '../services/attendanceService'
import { listCourses } from '../services/courseService'
import { Table } from '../components/ui/Table.jsx'
import { useToast } from '../components/ui/Toast.jsx'

export default function AttendancePage() {
  const { token, me } = useAuth()
  const { success, error: toastError } = useToast()
  const role = me?.role
  const isStudent = role === 'STUDENT'
  const isFaculty = role === 'FACULTY'
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN'

  const [enrollments, setEnrollments] = useState([])
  const [courseId, setCourseId] = useState('')
  const [pct, setPct] = useState(null)
  const [rows, setRows] = useState([])
  const [roster, setRoster] = useState([])
  const [markDate, setMarkDate] = useState(() => {
    const d = new Date()
    return d.toISOString().slice(0, 10)
  })
  const [marks, setMarks] = useState({})
  const [loadingCourses, setLoadingCourses] = useState(true)
  const [loadingAttendance, setLoadingAttendance] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        if (isStudent) {
          const data = await myEnrollments(token)
          if (mounted) {
            setEnrollments(data)
            const first = data?.[0]?.courseId
            if (first) setCourseId(String(first))
          }
        } else {
          const all = await listCourses(token)
          const filtered = isFaculty ? (all || []).filter((c) => c?.facultyId === me?.id) : (all || [])
          if (mounted) {
            setEnrollments(filtered)
            const first = filtered?.[0]?.id
            if (first) setCourseId(String(first))
          }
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
    return () => {
      mounted = false
    }
  }, [token, isStudent, isFaculty, isAdmin, me?.id, toastError])

  const courses = useMemo(() => {
    if (isStudent) {
      const map = new Map()
      for (const e of enrollments || []) {
        if (!e?.courseId) continue
        if (!map.has(e.courseId)) {
          map.set(e.courseId, { id: e.courseId, courseName: e.courseName, semester: e.semester })
        }
      }
      return Array.from(map.values())
    }
    return enrollments
  }, [enrollments])

  useEffect(() => {
    if (!courseId) return

    let mounted = true
    setLoadingAttendance(true)
    ;(async () => {
      try {
        setError(null)
        if (isStudent) {
          const [p, list] = await Promise.all([
            attendancePercentage(token, courseId),
            attendanceList(token, courseId)
          ])
          if (mounted) {
            setPct(p)
            setRows(list)
          }
        } else {
          const [list, rosterRows] = await Promise.all([
            attendanceList(token, courseId),
            courseEnrollments(token, courseId)
          ])
          if (mounted) {
            setRows(list)
            setRoster(rosterRows || [])
            const init = {}
            for (const r of rosterRows || []) {
              init[r.studentId] = 'PRESENT'
            }
            setMarks(init)
          }
        }
      } catch (e) {
        if (mounted) {
          setError(e?.message || 'Failed to load attendance')
          toastError(e?.message || 'Failed to load attendance')
        }
      } finally {
        if (mounted) setLoadingAttendance(false)
      }
    })()

    return () => {
      mounted = false
    }
  }, [token, courseId, isStudent, toastError])

  const onSave = async () => {
    if (!courseId) return
    if (!markDate) {
      toastError('Please select date')
      return
    }
    setSaving(true)
    try {
      const payload = {
        date: markDate,
        items: (roster || []).map((r) => ({
          studentId: r.studentId,
          status: marks[r.studentId] || 'PRESENT'
        }))
      }
      await markAttendanceForCourse(token, courseId, payload)
      success('Attendance saved')
      const list = await attendanceList(token, courseId)
      setRows(list)
    } catch (e) {
      toastError(e?.message || 'Failed to save attendance')
    } finally {
      setSaving(false)
    }
  }

  const studentColumns = useMemo(() => {
    return [
      { key: 'date', header: 'Date' },
      { key: 'status', header: 'Status' },
    ]
  }, [])

  const rosterColumns = useMemo(() => {
    return [
      { key: 'studentName', header: 'Student' },
      { key: 'studentEmail', header: 'Email' },
      {
        key: 'status',
        header: 'Status',
        render: (r) => (
          <select
            className="input"
            value={marks[r.studentId] || 'PRESENT'}
            onChange={(e) => setMarks((prev) => ({ ...prev, [r.studentId]: e.target.value }))}
          >
            <option value="PRESENT">PRESENT</option>
            <option value="ABSENT">ABSENT</option>
          </select>
        )
      }
    ]
  }, [marks])

  return (
    <AppShell title="Attendance">
      <div className="card" style={{ marginBottom: 14 }}>
        {loadingCourses ? (
          'Loading courses...'
        ) : (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ fontWeight: 700 }}>Course</div>
            <select
              className="input"
              style={{ maxWidth: 420 }}
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.courseName} ({c.semester})
                </option>
              ))}
            </select>

            {isStudent && pct ? (
              <div style={{ marginLeft: 'auto', color: 'var(--muted)' }}>
                Present: <b>{pct.presentClasses}</b> / <b>{pct.totalClasses}</b> ({pct.percentage.toFixed(2)}%)
              </div>
            ) : null}
          </div>
        )}
      </div>

      {loadingAttendance ? <div className="card">Loading attendance...</div> : null}

      {error ? <div className="card">{error}</div> : null}

      <div className="card">
        {isStudent ? (
          <>
            <div className="cardTitle">My Attendance</div>
            <Table columns={studentColumns} data={rows} emptyMessage="No attendance records found." keyField="date" />
          </>
        ) : (
          <>
            <div className="cardTitle">Mark Attendance</div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
              <div style={{ fontWeight: 700 }}>Date</div>
              <input className="input" type="date" value={markDate} onChange={(e) => setMarkDate(e.target.value)} />
              <button className="btn btnPrimary" type="button" onClick={onSave} disabled={saving || loadingAttendance}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
            <Table columns={rosterColumns} data={roster} emptyMessage="No students enrolled in this course." keyField="studentEmail" />
          </>
        )}
      </div>
    </AppShell>
  )
}
