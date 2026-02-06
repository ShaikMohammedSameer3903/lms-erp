import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProtectedRoute({ roles, children }) {
  const { isAuthenticated, me } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />

  if (roles && roles.length > 0) {
    const myRole = me?.role
    if (!myRole) return <div className="card">Loading...</div>
    if (!roles.includes(myRole)) return <Navigate to="/dashboard" replace />
  }

  if (children) return children
  return <Outlet />
}
