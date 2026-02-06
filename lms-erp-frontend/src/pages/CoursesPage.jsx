import { useEffect, useMemo, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { listCourses } from '../services/courseService'
import { enrollInCourse } from '../services/enrollmentService'
import { adminAssignFacultyToCourse, adminListUsers } from '../services/adminService'
import { createCourseResource, deleteCourseResource, listCourseResources } from '../services/courseResourceService'
import { Modal } from '../components/ui/Modal.jsx'
import Form, { Field, SelectInput, TextInput } from '../components/ui/Form.jsx'
import { useToast } from '../components/ui/Toast.jsx'

export default function CoursesPage() {
  const { token, me } = useAuth()
  const { success, error: toastError } = useToast()
  const role = me?.role
  const isStudent = role === 'STUDENT'
  const isFaculty = role === 'FACULTY'
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN'

  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const [facultyUsers, setFacultyUsers] = useState([])
  const [createOpen, setCreateOpen] = useState(false)
  const [assignOpen, setAssignOpen] = useState(false)
  const [assignTarget, setAssignTarget] = useState(null)

  const [resourcesOpen, setResourcesOpen] = useState(false)
  const [resourcesTarget, setResourcesTarget] = useState(null)
  const [resources, setResources] = useState([])
  const [resourcesLoading, setResourcesLoading] = useState(false)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const data = await listCourses(token)
        if (mounted) setCourses(data)

        if (isAdmin) {
          const users = await adminListUsers(token)
          const faculty = (users || []).filter((u) => u?.role === 'FACULTY')
          if (mounted) setFacultyUsers(faculty)
        }
      } catch (e) {
        if (mounted) setError('Failed to load courses')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [token, isAdmin])

  const visibleCourses = useMemo(() => {
    if (isFaculty) {
      return courses.filter((c) => c?.facultyId === me?.id)
    }
    return courses
  }, [courses, isFaculty, me?.id])

  const onEnroll = async (courseId) => {
    setBusyId(courseId)
    try {
      await enrollInCourse(token, courseId)
      success('Enrolled successfully')
    } catch (e) {
      toastError(e?.message || 'Enrollment failed')
    } finally {
      setBusyId(null)
    }
  }

  const refreshCourses = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await listCourses(token)
      setCourses(data)
    } catch (e) {
      setError('Failed to load courses')
      toastError('Failed to load courses')
    } finally {
      setLoading(false)
    }
  }

  const onOpenAssign = (course) => {
    setAssignTarget(course)
    setAssignOpen(true)
  }

  const openResources = async (course) => {
    setResourcesTarget(course)
    setResources([])
    setResourcesOpen(true)
    setResourcesLoading(true)
    try {
      const items = await listCourseResources(token, course.id)
      setResources(items || [])
    } catch (e) {
      toastError(e?.message || 'Failed to load resources')
    } finally {
      setResourcesLoading(false)
    }
  }

  const canManageResources = isAdmin || isFaculty

  const onAssignFaculty = async ({ facultyId }) => {
    if (!assignTarget?.id) return
    if (!facultyId) {
      toastError('Please select faculty')
      return
    }
    try {
      await adminAssignFacultyToCourse(token, assignTarget.id, Number(facultyId))
      success('Faculty assigned')
      setAssignOpen(false)
      setAssignTarget(null)
      await refreshCourses()
    } catch (e) {
      toastError(e?.message || 'Failed to assign faculty')
      throw e
    }
  }

  return (
    <AppShell title="Courses">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <div className="card" style={{ padding: 12 }}>
          <div className="cardTitle" style={{ marginBottom: 0 }}>
            {isAdmin ? 'Admin: Manage Courses' : isFaculty ? 'Faculty: Assigned Courses' : 'Student: Browse Courses'}
          </div>
          <div className="cardValue">Total: {visibleCourses.length}</div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button className="btn" type="button" onClick={refreshCourses} disabled={loading}>Refresh</button>
          {isAdmin ? (
            <button className="btn btnPrimary" type="button" onClick={() => setCreateOpen(true)}>Create Course</button>
          ) : null}
        </div>
      </div>

      {loading ? <div className="card">Loading...</div> : null}
      {error ? <div className="card">{error}</div> : null}

      <div className="grid">
        {visibleCourses.map((c) => (
          <div key={c.id} className="card">
            <div className="cardTitle">{c.courseName}</div>
            <div className="cardValue">Semester: {c.semester}</div>
            <div className="cardValue">Credits: {c.credits ?? '-'}</div>
            <div className="cardValue">Faculty: {c.facultyName ? `${c.facultyName} (${c.facultyEmail})` : '-'}</div>
            <div style={{ marginTop: 10 }}>
              {isStudent ? (
                <button
                  className="btn btnPrimary"
                  onClick={() => onEnroll(c.id)}
                  disabled={busyId === c.id}
                  type="button"
                >
                  {busyId === c.id ? 'Enrolling...' : 'Enroll'}
                </button>
              ) : null}

              {isAdmin ? (
                <button className="btn" type="button" onClick={() => onOpenAssign(c)} style={{ marginLeft: 10 }}>
                  Assign Faculty
                </button>
              ) : null}

              <button className="btn" type="button" onClick={() => openResources(c)} style={{ marginLeft: 10 }}>
                Resources
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={resourcesOpen}
        onClose={() => { setResourcesOpen(false); setResourcesTarget(null); setResources([]) }}
        title={resourcesTarget ? `Resources: ${resourcesTarget.courseName}` : 'Resources'}
      >
        {resourcesLoading ? <div className="card">Loading...</div> : null}
        {!resourcesLoading && resources.length === 0 ? (
          <div className="card">
            <div className="cardTitle">No resources yet</div>
            <div className="cardValue">Faculty/Admin can add YouTube links for reference.</div>
          </div>
        ) : null}

        {!resourcesLoading && resources.length > 0 ? (
          <div style={{ display: 'grid', gap: 10 }}>
            {resources.map((r) => (
              <div key={r.id} className="card" style={{ padding: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ minWidth: 0 }}>
                    <div className="cardTitle" style={{ marginBottom: 2 }}>{r.title}</div>
                    <a className="cardValue" href={r.url} target="_blank" rel="noreferrer">{r.url}</a>
                    <div className="cardValue" style={{ fontSize: 12, marginTop: 6 }}>
                      Added by {r.createdByName || r.createdByEmail || 'User'}
                    </div>
                  </div>

                  {canManageResources ? (
                    <button
                      className="btn"
                      type="button"
                      onClick={async () => {
                        if (!resourcesTarget) return
                        try {
                          await deleteCourseResource(token, resourcesTarget.id, r.id)
                          const items = await listCourseResources(token, resourcesTarget.id)
                          setResources(items || [])
                          success('Deleted')
                        } catch (e) {
                          toastError(e?.message || 'Failed to delete')
                        }
                      }}
                    >
                      Delete
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {canManageResources ? (
          <div style={{ marginTop: 12 }}>
            <div className="cardTitle">Add YouTube / Reference Link</div>
            <Form
              initialValues={{ title: '', url: '' }}
              validate={(v) => {
                const out = {}
                if (!v.title?.trim()) out.title = 'Title is required'
                if (!v.url?.trim()) out.url = 'URL is required'
                return out
              }}
              onSubmit={async (v) => {
                if (!resourcesTarget) return
                try {
                  await createCourseResource(token, resourcesTarget.id, { title: v.title, url: v.url })
                  const items = await listCourseResources(token, resourcesTarget.id)
                  setResources(items || [])
                  success('Resource added')
                } catch (e) {
                  toastError(e?.message || 'Failed to add resource')
                  throw e
                }
              }}
            >
              {({ values, errors, setValue, submitting }) => (
                <>
                  <Field label="Title" error={errors.title}>
                    <TextInput value={values.title} onChange={(val) => setValue('title', val)} placeholder="e.g., Lecture 1 - Basics" />
                  </Field>
                  <Field label="YouTube / URL" error={errors.url}>
                    <TextInput value={values.url} onChange={(val) => setValue('url', val)} placeholder="https://www.youtube.com/watch?v=..." />
                  </Field>
                  <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                    <button className="btn" type="button" onClick={() => { setResourcesOpen(false); setResourcesTarget(null); setResources([]) }} disabled={submitting}>Close</button>
                    <button className="btn btnPrimary" type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Add'}</button>
                  </div>
                </>
              )}
            </Form>
          </div>
        ) : null}
      </Modal>

      <Modal
        isOpen={assignOpen}
        onClose={() => { setAssignOpen(false); setAssignTarget(null) }}
        title={assignTarget ? `Assign Faculty: ${assignTarget.courseName}` : 'Assign Faculty'}
      >
        <Form
          initialValues={{ facultyId: '' }}
          validate={(v) => {
            const out = {}
            if (!v.facultyId) out.facultyId = 'Faculty is required'
            return out
          }}
          onSubmit={onAssignFaculty}
        >
          {({ values, errors, setValue, submitting }) => (
            <>
              <Field label="Faculty" error={errors.facultyId}>
                <SelectInput
                  value={values.facultyId}
                  onChange={(val) => setValue('facultyId', val)}
                  options={facultyUsers.map((u) => ({ value: u.id, label: `${u.name} (${u.email})` }))}
                  placeholder="Select faculty"
                />
              </Field>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button className="btn" type="button" onClick={() => { setAssignOpen(false); setAssignTarget(null) }} disabled={submitting}>Cancel</button>
                <button className="btn btnPrimary" type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Assign'}</button>
              </div>
            </>
          )}
        </Form>
      </Modal>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Course"
      >
        <div className="cardValue" style={{ marginBottom: 10 }}>
          Course creation uses the backend `POST /api/courses`.
        </div>
        <CreateCourseForm
          token={token}
          onDone={async () => {
            setCreateOpen(false)
            await refreshCourses()
          }}
        />
      </Modal>
    </AppShell>
  )
}

function CreateCourseForm({ token, onDone }) {
  const { success, error: toastError } = useToast()
  const [saving, setSaving] = useState(false)

  const onSubmit = async (values) => {
    setSaving(true)
    try {
      const payload = {
        courseName: values.courseName?.trim(),
        semester: values.semester?.trim(),
        credits: values.credits ? Number(values.credits) : null,
      }

      if (!payload.courseName || !payload.semester) {
        toastError('Course name and semester are required')
        return
      }

      const { createApiClient } = await import('../services/api')
      const api = createApiClient(token)
      await api.post('/api/courses', payload)
      success('Course created')
      onDone?.()
    } catch (e) {
      toastError(e?.response?.data?.message || e?.message || 'Failed to create course')
      throw e
    } finally {
      setSaving(false)
    }
  }

  return (
    <Form
      initialValues={{ courseName: '', semester: '', credits: '' }}
      validate={(v) => {
        const out = {}
        if (!v.courseName?.trim()) out.courseName = 'Course name is required'
        if (!v.semester?.trim()) out.semester = 'Semester is required'
        return out
      }}
      onSubmit={onSubmit}
    >
      {({ values, errors, setValue }) => (
        <>
          <Field label="Course Name" error={errors.courseName}>
            <TextInput value={values.courseName} onChange={(val) => setValue('courseName', val)} placeholder="e.g., Data Structures" />
          </Field>
          <Field label="Semester" error={errors.semester}>
            <TextInput value={values.semester} onChange={(val) => setValue('semester', val)} placeholder="e.g., SEM1" />
          </Field>
          <Field label="Credits" error={errors.credits}>
            <TextInput value={values.credits} onChange={(val) => setValue('credits', val)} placeholder="e.g., 4" type="number" />
          </Field>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button className="btn btnPrimary" type="submit" disabled={saving}>
              {saving ? 'Creating...' : 'Create'}
            </button>
          </div>
        </>
      )}
    </Form>
  )
}
