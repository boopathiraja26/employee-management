import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function PublicRoute({ children }) {
  const { status } = useAuth()
  if (status === 'loading') return <div className="session-loading" role="status">Verifying session...</div>
  if (status === 'authenticated') return <Navigate to="/dashboard" replace />
  return children
}
