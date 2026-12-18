import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function ProtectedRoute({ children }) {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <div className="session-loading" role="status">Verifying session...</div>
  if (status !== 'authenticated') return <Navigate to="/login" replace state={{ from: location }} />
  return children
}
