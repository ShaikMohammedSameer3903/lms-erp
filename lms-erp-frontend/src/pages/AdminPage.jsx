import { useEffect, useMemo, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { adminCreateSemester, adminCreateUser, adminListSemesters, adminSummaryReport } from '../services/adminService'
import { listAllEnrollments } from '../services/enrollmentService'
import { Table } from '../components/ui/Table.jsx'
import { useToast } from '../components/ui/Toast.jsx'

export default function AdminPage() {
  const { token } = useAuth()
  const { error: toastError, success } = useToast()
  const [report, setReport] = useState(null)
  const [semesters, setSemesters] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'STUDENT', department: '' })
  const [semesterForm, setSemesterForm] = useState({ code: '', startDate: '', endDate: '', active: true })

  const refresh = async () => {
    setLoading(true)
    setError(null)
    try {
      const [r, s, e] = await Promise.all([
        adminSummaryReport(token),
        adminListSemesters(token),
        listAllEnrollments(token),
      ])
      setReport(r)
      setSemesters(s)
      setEnrollments(e || [])
    } catch (err) {
      const msg = err?.message || 'Failed to load admin data'
      setError(msg)
      toastError(msg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const onCreateUser = async () => {
    try {
      await adminCreateUser(token, userForm)
      success('User created')
      setUserForm({ name: '', email: '', password: '', role: 'STUDENT', department: '' })
      await refresh()
    } catch (e) {
      toastError(e?.message || 'Failed to create user')
    }
  }

  const onCreateSemester = async () => {
    const payload = {
      ...semesterForm,
      startDate: semesterForm.startDate || null,
      endDate: semesterForm.endDate || null,
    }
    try {
      await adminCreateSemester(token, payload)
      success('Semester saved')
      setSemesterForm({ code: '', startDate: '', endDate: '', active: true })
      await refresh()
    } catch (e) {
      toastError(e?.message || 'Failed to save semester')
    }
  }

  const enrollmentColumns = useMemo(() => {
    return [
      { key: 'courseName', header: 'Course' },
      { key: 'semester', header: 'Semester' },
      { key: 'studentName', header: 'Student' },
      { key: 'studentEmail', header: 'Email' },
    ]
  }, [])

  return (
    <AppShell title="Admin">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <div className="card" style={{ padding: 12 }}>
          <div className="cardTitle" style={{ marginBottom: 0 }}>Admin Control Panel</div>
          <div className="cardValue">Manage users, semesters, courses and enrollments</div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button className="btn" type="button" onClick={refresh} disabled={loading}>Refresh</button>
        </div>
      </div>

      {loading ? <div className="card">Loading...</div> : null}
      {error ? <div className="card">{error}</div> : null}

      <div className="grid" style={{ marginBottom: 14 }}>
        <div className="card">
          <div className="cardTitle">Summary</div>
          <div className="cardValue">Users: {report?.users ?? '-'}</div>
          <div className="cardValue">Courses: {report?.courses ?? '-'}</div>
        </div>

        <div className="card">
          <div className="cardTitle">Users By Role</div>
          {report?.usersByRole ? Object.keys(report.usersByRole).map((k) => (
            <div key={k} className="cardValue">{k}: {report.usersByRole[k]}</div>
          )) : <div className="cardValue">-</div>}
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <div className="cardTitle">Create User</div>
          <input className="input" placeholder="Name" value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} />
          <input className="input" placeholder="Email" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} style={{ marginTop: 10 }} />
          <input className="input" placeholder="Password" type="password" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} style={{ marginTop: 10 }} />
          <select className="input" value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })} style={{ marginTop: 10 }}>
            <option value="STUDENT">STUDENT</option>
            <option value="FACULTY">FACULTY</option>
            <option value="ADMIN">ADMIN</option>
            <option value="FINANCE">FINANCE</option>
            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
          </select>
          <input className="input" placeholder="Department" value={userForm.department} onChange={(e) => setUserForm({ ...userForm, department: e.target.value })} style={{ marginTop: 10 }} />
          <div style={{ marginTop: 12 }}>
            <button className="btn btnPrimary" onClick={onCreateUser}>Create</button>
          </div>
        </div>

        <div className="card">
          <div className="cardTitle">Semesters</div>
          <div style={{ display: 'grid', gap: 8 }}>
            {semesters.map((s) => (
              <div key={s.id} className="cardValue">{s.code} {s.active ? '(active)' : ''}</div>
            ))}
          </div>
          <div style={{ marginTop: 12, fontWeight: 700 }}>Add Semester</div>
          <input className="input" placeholder="Code (SEM1)" value={semesterForm.code} onChange={(e) => setSemesterForm({ ...semesterForm, code: e.target.value })} style={{ marginTop: 10 }} />
          <input className="input" type="date" value={semesterForm.startDate} onChange={(e) => setSemesterForm({ ...semesterForm, startDate: e.target.value })} style={{ marginTop: 10 }} />
          <input className="input" type="date" value={semesterForm.endDate} onChange={(e) => setSemesterForm({ ...semesterForm, endDate: e.target.value })} style={{ marginTop: 10 }} />
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10 }}>
            <input type="checkbox" checked={semesterForm.active} onChange={(e) => setSemesterForm({ ...semesterForm, active: e.target.checked })} />
            Active
          </label>
          <div style={{ marginTop: 12 }}>
            <button className="btn btnPrimary" onClick={onCreateSemester}>Save</button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <div className="card">
          <div className="cardTitle">All Enrollments</div>
          <div className="cardValue" style={{ marginBottom: 10 }}>
            Total: {enrollments.length}
          </div>
          <Table
            columns={enrollmentColumns}
            data={enrollments}
            keyField="studentEmail"
            emptyMessage="No enrollments yet"
          />
        </div>
      </div>
    </AppShell>
  )
}
