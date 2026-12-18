import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import api from '../api/client'
import AuthLayout from '../layouts/AuthLayout'
import PasswordField from '../components/PasswordField'
import { registerSchema } from '../schemas/auth.schema'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { register, handleSubmit, setError, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', age: '', gender: '', phoneNumber: '', email: '', password: '' },
  })

  const onSubmit = async (values) => {
    setServerError('')
    setSubmitting(true)
    try {
      await api.post('/auth/register', values)
      navigate('/login', { replace: true, state: { registrationSuccess: 'Registration successful. Please log in.' } })
    } catch (error) {
      const body = error.response?.data
      if (body?.errors?.length) {
        body.errors.forEach((item) => item.field && setError(item.field, { message: item.message }))
      }
      setServerError(body?.message || 'Unable to register. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const fieldError = (name) => errors[name] && <p className="field-error" role="alert">{errors[name].message}</p>

  return (
    <AuthLayout title="Create your employee account" subtitle="Use your personal details to register securely.">
      <form className="auth-form register-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form-heading"><div className="heading-icon"><UserPlus size={22} /></div><div><h2>Employee registration</h2><p>Enter your information below</p></div></div>
        {serverError && <div className="alert error-alert" role="alert">{serverError}</div>}
        <div className="form-grid">
          <div className="field"><label htmlFor="firstName">First name</label><input id="firstName" autoComplete="given-name" {...register('firstName')} aria-invalid={Boolean(errors.firstName)} />{fieldError('firstName')}</div>
          <div className="field"><label htmlFor="lastName">Last name</label><input id="lastName" autoComplete="family-name" {...register('lastName')} aria-invalid={Boolean(errors.lastName)} />{fieldError('lastName')}</div>
          <div className="field"><label htmlFor="age">Age</label><input id="age" type="number" min="18" max="100" {...register('age')} aria-invalid={Boolean(errors.age)} />{fieldError('age')}</div>
          <div className="field"><label htmlFor="gender">Gender</label><select id="gender" {...register('gender')} aria-invalid={Boolean(errors.gender)}><option value="">Select gender</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option></select>{fieldError('gender')}</div>
          <div className="field span-2"><label htmlFor="phoneNumber">Phone number</label><input id="phoneNumber" type="tel" autoComplete="tel" placeholder="9876543210 or +919876543210" {...register('phoneNumber')} aria-invalid={Boolean(errors.phoneNumber)} />{fieldError('phoneNumber')}</div>
          <div className="field span-2"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} />{fieldError('email')}</div>
          <div className="span-2"><PasswordField id="password" label="Password" register={register('password')} error={errors.password} autoComplete="new-password" /></div>
        </div>
        <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Creating account...' : 'Create account'}</button>
        <p className="auth-link">Already have an account? <Link to="/login">Sign in</Link></p>
      </form>
    </AuthLayout>
  )
}
