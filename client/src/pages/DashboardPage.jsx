import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, LogOut, Mail, Phone, Cake, UserRound, VenusAndMars, RefreshCw } from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../context/useAuth'

export default function DashboardPage() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchProfile = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/auth/me')
      setEmployee(data.data.employee)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your profile.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const restoreProfile = async () => {
      try {
        const { data } = await api.get('/auth/me')
        if (active) setEmployee(data.data.employee)
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Unable to load your profile.')
      } finally {
        if (active) setLoading(false)
      }
    }
    restoreProfile()
    return () => { active = false }
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const initials = employee ? `${employee.firstName?.[0] || ''}${employee.lastName?.[0] || ''}`.toUpperCase() : ''
  const genderLabel = employee?.gender ? employee.gender.charAt(0) + employee.gender.slice(1).toLowerCase() : ''

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="dashboard-brand"><span className="brand-mark"><Building2 size={21} /></span><span>Employee Portal</span></div>
        <button className="logout-button" type="button" onClick={handleLogout}><LogOut size={17} />Logout</button>
      </header>
      <main className="dashboard-main">
        {loading && (
          <section className="profile-card" aria-label="Loading profile" aria-busy="true">
            <div className="profile-skeleton skeleton-avatar" />
            <div className="profile-skeleton skeleton-title" /><div className="profile-skeleton skeleton-subtitle" />
            <div className="detail-grid">{[1,2,3,4].map((item) => <div className="profile-skeleton skeleton-detail" key={item} />)}</div>
          </section>
        )}
        {!loading && error && (
          <section className="profile-card error-state" role="alert">
            <h2>Unable to load profile</h2><p>{error}</p>
            <button className="secondary-button" type="button" onClick={fetchProfile}><RefreshCw size={16} />Retry</button>
          </section>
        )}
        {!loading && !error && employee && (
          <section className="profile-card">
            <div className="profile-overview">
              <div className="avatar" aria-hidden="true">{initials}</div>
              <div><p className="welcome">Welcome back</p><h1>{employee.firstName} {employee.lastName}</h1><p className="profile-email">{employee.email}</p></div>
            </div>
            <div className="profile-section-heading"><h2>Personal information</h2></div>
            <div className="detail-grid">
              <InfoItem icon={<UserRound />} label="First name" value={employee.firstName} />
              <InfoItem icon={<UserRound />} label="Last name" value={employee.lastName} />
              <InfoItem icon={<Cake />} label="Age" value={String(employee.age)} />
              <InfoItem icon={<VenusAndMars />} label="Gender" value={genderLabel} />
              <InfoItem icon={<Phone />} label="Phone number" value={employee.phoneNumber} />
              <InfoItem icon={<Mail />} label="Email address" value={employee.email} />
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

function InfoItem({ icon, label, value }) {
  return (
    <div className="info-item">
      <div className="info-icon" aria-hidden="true">{icon}</div>
      <div><p>{label}</p><strong>{value}</strong></div>
    </div>
  )
}
