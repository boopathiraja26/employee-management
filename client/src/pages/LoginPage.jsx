import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import AuthCard from '../components/AuthCard'
import StepNavigation from '../components/StepNavigation'
import PasswordField from '../components/PasswordField'
import { loginSchema } from '../schemas/auth.schema'
import { useAuth } from '../context/useAuth'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState('forward')
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { register, handleSubmit, trigger, setFocus, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onSubmit',
    defaultValues: { email: '', password: '' },
  })

  const goNext = async () => {
    const valid = await trigger(['email'])
    if (!valid) {
      setFocus('email')
      return
    }
    setDirection('forward')
    setStep(1)
    window.requestAnimationFrame(() => setFocus('password'))
  }

  const goBack = () => {
    setDirection('back')
    setServerError('')
    setStep(0)
    window.requestAnimationFrame(() => setFocus('email'))
  }

  const onSubmit = async (values) => {
    if (step === 0) {
      await goNext()
      return
    }
    setServerError('')
    setSubmitting(true)
    try {
      await login(values)
      navigate('/dashboard', { replace: true })
    } catch {
      setServerError('Invalid email or password.')
    } finally {
      setSubmitting(false)
    }
  }

  const progress = step === 0 ? 50 : 100
  const submitCurrentStep = (event) => {
    event.preventDefault()
    if (step === 0) {
      goNext()
    } else {
      handleSubmit(onSubmit)(event)
    }
  }

  return (
    <AuthLayout
      leftHeading={<>Log in to<br />Employee Portal.</>}
      mobileHeading="Welcome back."
    >
      <AuthCard heading="Sign In" progress={progress} direction={direction}>
        <form className="auth-form" onSubmit={submitCurrentStep} noValidate>
          {location.state?.registrationSuccess && (
            <div className="alert success-alert" role="status">{location.state.registrationSuccess}</div>
          )}
          {serverError && <div className="alert error-alert" role="alert">{serverError}</div>}

          {step === 0 ? (
            <div className="field">
              <label htmlFor="email">Email Address</label>
              <input id="email" type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
              {errors.email && <p className="field-error" id="email-error" role="alert">{errors.email.message}</p>}
            </div>
          ) : (
            <PasswordField id="password" label="Password" register={register('password')} error={errors.password} autoComplete="current-password" />
          )}

          <StepNavigation>
            {step === 0 ? (
              <button className="primary-button full-button" type="submit">Next Step</button>
            ) : (
              <>
                <button className="back-button" type="button" onClick={goBack} disabled={submitting}>Back</button>
                <button className="primary-button" type="submit" disabled={submitting}>
                  {submitting ? 'Signing In...' : 'Sign In'}
                </button>
              </>
            )}
          </StepNavigation>
        </form>
        <p className="auth-link">Don&apos;t have an account? <Link to="/register">Create Account</Link></p>
      </AuthCard>
    </AuthLayout>
  )
}
