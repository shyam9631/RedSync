import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function ProtectedRoute({ role }) {
  const { user } = useAuth() || {}

  if (!user) {
    const target = { hospital: '/login/hospital', admin: '/admin/login' }[role] || '/login/donor'
    return <Navigate to={target} replace />
  }
  if (role && user.role !== role) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}