import AppShell from '../components/AppShell.jsx'
import { useAuth } from '../context/AuthContext.jsx'

function Field({ label, value }) {
  return (
    <div className="profileField">
      <div className="profileLabel">{label}</div>
      <div className="profileValue">{value ?? '-'}</div>
    </div>
  )
}

export default function ProfilePage() {
  const { me, logout } = useAuth()

  const initials = (me?.name || me?.email || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('')

  const onCopyEmail = async () => {
    if (!me?.email) return
    try {
      await navigator.clipboard.writeText(me.email)
    } catch {
      // ignore
    }
  }

  return (
    <AppShell title="Profile">
      <div className="profileGrid">
        <div className="card profileCard">
          <div className="profileHeader">
            <div className="profileAvatar">{initials}</div>
            <div className="profileMeta">
              <div className="profileName">{me?.name ?? 'Loading...'}</div>
              <div className="profileSub">{me?.role ?? ''}{me?.department ? ` • ${me.department}` : ''}</div>
            </div>
          </div>

          <div className="profileDivider" />

          <div className="profileFields">
            <Field label="Full Name" value={me?.name} />
            <Field label="Email" value={me?.email} />
            <Field label="Role" value={me?.role} />
            <Field label="Department" value={me?.department} />
          </div>

          <div className="profileActions">
            <button className="btn btnPrimary" type="button" onClick={onCopyEmail} disabled={!me?.email}>
              Copy Email
            </button>
            <button className="btn btnSecondary" type="button" onClick={logout}>
              Logout
            </button>
          </div>
        </div>

        <div className="card">
          <div className="cardTitle">Quick tips</div>
          <div className="cardValue">
            Keep your email updated. Use the sidebar to access Courses, Attendance, Fees and Notifications.
          </div>
        </div>
      </div>
    </AppShell>
  )
}
