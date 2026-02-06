import { NavLink } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { connectNotificationStream, countUnread, listMyNotifications } from '../services/notificationService'

export default function AppShell({ title, children }) {
  const { logout, me, token } = useAuth()
  const role = me?.role
  const displayName = me?.name || me?.email || 'User'

  const isStudent = role === 'STUDENT'
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN'
  const isFinance = role === 'FINANCE'

  const [unread, setUnread] = useState(0)
  const startedRef = useRef(false)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        if (!token) return
        const items = await listMyNotifications(token)
        if (mounted) setUnread(countUnread(items))
      } catch {
        // ignore
      }
    })()
    return () => { mounted = false }
  }, [token])

  useEffect(() => {
    if (!token) return
    if (startedRef.current) return
    startedRef.current = true

    let cancelled = false
    ;(async () => {
      try {
        await connectNotificationStream(token, (evt) => {
          if (cancelled) return
          if (evt?.event === 'notification') {
            setUnread((u) => u + 1)
            try {
              window.dispatchEvent(new CustomEvent('lms:notification', { detail: evt?.data }))
            } catch {
              // ignore
            }
          }
        })
      } catch {
        // ignore
      }
    })()
    return () => { cancelled = true }
  }, [token])

  return (
    <div className="appLayout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brandMark">L</div>
          <div className="brandText">LMS + ERP</div>
        </div>

        <nav className="nav">
          <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/dashboard">Dashboard</NavLink>
          <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/profile">Profile</NavLink>
          <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/courses">Courses</NavLink>
          {isStudent ? (
            <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/my-courses">My Courses</NavLink>
          ) : null}
          <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/attendance">Attendance</NavLink>
          <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/assignments">Assignments</NavLink>
          <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/exams">Exams</NavLink>
          <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/notifications">
            <span className="navItemRow">
              <span>Notifications</span>
              {unread > 0 ? <span className="badge badgeDanger">{unread}</span> : null}
            </span>
          </NavLink>
          <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/documents">Documents</NavLink>
          <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/library">Library</NavLink>
          {isStudent ? (
            <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/fees">Fees</NavLink>
          ) : null}
          {isStudent ? (
            <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/payments">Payments</NavLink>
          ) : null}
          {(isFinance || isAdmin) ? (
            <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/finance">Finance</NavLink>
          ) : null}
          <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/timetable">Timetable</NavLink>
          {isAdmin ? (
            <NavLink className={({ isActive }) => `navItem ${isActive ? 'navItemActive' : ''}` } to="/admin">Admin</NavLink>
          ) : null}
        </nav>

        <button className="btn btnSecondary" onClick={logout} type="button">Logout</button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbarLeft">
            <div className="pageTitle">{title}</div>
          </div>
          <div className="topbarRight">
            <div className="topbarSearch">
              <input className="input inputSm" placeholder="Search…" aria-label="Search" />
            </div>
            <div className="userChip" title={me?.email || ''}>
              <div className="userAvatar">{String(displayName || 'U').trim().slice(0, 1).toUpperCase()}</div>
              <div className="userMeta">
                <div className="userName">{displayName}</div>
                <div className="userRole">{role || ''}</div>
              </div>
            </div>
          </div>
        </header>

        <section className="content">{children}</section>
      </main>
    </div>
  )
}
