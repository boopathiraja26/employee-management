import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import AuthLayout from '../layouts/AuthLayout'
import PasswordField from '../components/PasswordField'
import { loginSchema } from '../schemas/auth.schema'
import { useAuth } from '../context/useAuth'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const successMessage = location.state?.registrationSuccess
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values) => {
    setServerError('')
    setSubmitting(true)
    try {
      await login(values)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setServerError(error.response?.data?.message || 'Unable to log in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to view your employee profile and account details.">
      <form className="auth-form login-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form-heading"><div className="heading-icon"><LogIn size={22} /></div><div><h2>Employee sign in</h2><p>Use your registered credentials</p></div></div>
        {successMessage && <div className="alert success-alert" role="status">{successMessage}</div>}
        {serverError && <div className="alert error-alert" role="alert">{serverError}</div>}
        <div className="field">
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
          {errors.email && <p className="field-error" id="email-error" role="alert">{errors.email.message}</p>}
        </div>
        <PasswordField register={register('password')} error={errors.password} />
        <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Signing in...' : 'Sign in'}</button>
        <p className="auth-link">New employee? <Link to="/register">Create an account</Link></p>
      </form>
    </AuthLayout>
  )
}
