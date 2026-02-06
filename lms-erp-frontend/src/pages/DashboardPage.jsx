import AppShell from '../components/AppShell.jsx'

export default function DashboardPage() {
  return (
    <AppShell title="Dashboard">
      <div className="grid">
        <div className="card">
          <div className="cardTitle">Courses</div>
          <div className="cardValue">View and enroll</div>
        </div>
        <div className="card">
          <div className="cardTitle">Attendance</div>
          <div className="cardValue">Track percentage</div>
        </div>
        <div className="card">
          <div className="cardTitle">Fees</div>
          <div className="cardValue">Pay online</div>
        </div>
        <div className="card">
          <div className="cardTitle">Chat</div>
          <div className="cardValue">Message faculty</div>
        </div>
      </div>
    </AppShell>
  )
}
