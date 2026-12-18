import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/client'
import AuthLayout from '../layouts/AuthLayout'
import AuthCard from '../components/AuthCard'
import StepNavigation from '../components/StepNavigation'
import PasswordField from '../components/PasswordField'
import { registerSchema } from '../schemas/auth.schema'

const stepFields = [
  ['firstName', 'lastName'],
  ['age', 'gender'],
  ['phoneNumber', 'email'],
  ['password'],
]

const stepTitles = ['BASIC INFORMATION', 'PERSONAL DETAILS', 'CONTACT INFORMATION', 'ACCOUNT SECURITY']

export default function RegisterPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState('forward')
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [navigating, setNavigating] = useState(false)
  const navigationLock = useRef(false)
  const submissionLock = useRef(false)
  const { register, handleSubmit, trigger, setError, setFocus, clearErrors, formState: { errors } } =
    useForm({
      resolver: zodResolver(registerSchema),
      mode: 'onSubmit',
      defaultValues: { firstName: '', lastName: '', age: '', gender: '', phoneNumber: '', email: '', password: '' },
    })

  const releaseNavigationAfterTransition = () => {
    window.setTimeout(() => {
      navigationLock.current = false
      setNavigating(false)
    }, 240)
  }

  const goNext = async () => {
    if (navigationLock.current || submissionLock.current) return
    navigationLock.current = true
    setNavigating(true)
    setServerError('')
    const valid = await trigger(stepFields[step])
    if (!valid) {
      window.requestAnimationFrame(() => {
        document.querySelector('.auth-card [aria-invalid="true"]')?.focus()
      })
      navigationLock.current = false
      setNavigating(false)
      return
    }
    if (step < 3) {
      setDirection('forward')
      setStep((current) => current + 1)
      releaseNavigationAfterTransition()
      window.requestAnimationFrame(() => setFocus(stepFields[step + 1][0]))
    } else {
      navigationLock.current = false
      setNavigating(false)
    }
  }

  const goBack = () => {
    if (step === 0 || navigationLock.current || submissionLock.current) return
    navigationLock.current = true
    setNavigating(true)
    setDirection('back')
    setServerError('')
    clearErrors()
    setStep((current) => current - 1)
    releaseNavigationAfterTransition()
  }

  const onSubmit = async (values) => {
    if (step < 3) {
      await goNext()
      return
    }
    if (submissionLock.current) return
    submissionLock.current = true
    setServerError('')
    setSubmitting(true)
    try {
      await api.post('/auth/register', values)
      navigate('/login', { replace: true, state: { registrationSuccess: 'Registration successful. Please sign in.' } })
    } catch (error) {
      const body = error.response?.data
      if (body?.errors?.length) {
        body.errors.forEach((item) => item.field && setError(item.field, { message: item.message }))
      }
      if (error.response?.status === 409) {
        setStep(2)
        setDirection('back')
        setError('email', { type: 'server', message: 'An account with this email address already exists.' })
        window.requestAnimationFrame(() => setFocus('email'))
      } else {
        setServerError(body?.message || 'Unable to register. Please try again.')
      }
    } finally {
      setSubmitting(false)
      submissionLock.current = false
    }
  }

  const fieldError = (name) => errors[name]
    ? <p className="field-error" id={`${name}-error`} role="alert">{errors[name].message}</p>
    : null

  const progress = (step + 1) * 25
  const submitCurrentStep = (event) => {
    event.preventDefault()
    if (step < 3) {
      goNext()
    } else {
      handleSubmit(onSubmit)(event)
    }
  }

  return (
    <AuthLayout
      leftHeading={<>Create your<br />employee account.</>}
      mobileHeading="Create your account."
    >
      <AuthCard heading="Create Account" progress={progress} direction={direction} key={progress}>
        <form className="auth-form" onSubmit={submitCurrentStep} noValidate>
          <h2 className="step-heading">{stepTitles[step]}</h2>
          {serverError && <div className="alert error-alert" role="alert">{serverError}</div>}

          {step === 0 && (
            <>
              <div className="field">
                <label htmlFor="firstName">First Name</label>
                <input id="firstName" autoComplete="given-name" {...register('firstName')} aria-invalid={Boolean(errors.firstName)} aria-describedby={errors.firstName ? 'firstName-error' : undefined} />
                {fieldError('firstName')}
              </div>
              <div className="field">
                <label htmlFor="lastName">Last Name</label>
                <input id="lastName" autoComplete="family-name" {...register('lastName')} aria-invalid={Boolean(errors.lastName)} aria-describedby={errors.lastName ? 'lastName-error' : undefined} />
                {fieldError('lastName')}
              </div>
            </>
          )}

          {step === 1 && (
            <div className="field-row">
              <div className="field">
                <label htmlFor="age">Age</label>
                <input id="age" type="number" min="18" max="100" inputMode="numeric" {...register('age')} aria-invalid={Boolean(errors.age)} aria-describedby={errors.age ? 'age-error' : undefined} />
                {fieldError('age')}
              </div>
              <div className="field">
                <label htmlFor="gender">Gender</label>
                <select id="gender" {...register('gender')} aria-invalid={Boolean(errors.gender)} aria-describedby={errors.gender ? 'gender-error' : undefined}>
                  <option value="">Select gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
                {fieldError('gender')}
              </div>
            </div>
          )}

          {step === 2 && (
            <>
              <div className="field">
                <label htmlFor="phoneNumber">Phone Number</label>
                <input id="phoneNumber" type="tel" inputMode="tel" autoComplete="tel" placeholder="9876543210 or +919876543210" {...register('phoneNumber')} aria-invalid={Boolean(errors.phoneNumber)} aria-describedby={errors.phoneNumber ? 'phoneNumber-error' : undefined} />
                {fieldError('phoneNumber')}
              </div>
              <div className="field">
                <label htmlFor="email">Email Address</label>
                <input id="email" type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
                {fieldError('email')}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <PasswordField id="password" label="Password" register={register('password')} error={errors.password} autoComplete="new-password" />
              <p className="password-hint">Minimum 8 characters</p>
            </>
          )}

          <StepNavigation>
            {step === 0 ? (
              <button className="primary-button full-button" type="submit" disabled={navigating}>Next Step</button>
            ) : (
              <>
                <button className="back-button" type="button" onClick={goBack} disabled={submitting || navigating}>Back</button>
                <button className="primary-button" type="submit" disabled={submitting || navigating}>
                  {step === 3 ? (submitting ? 'Creating Account...' : 'Create Account') : 'Next Step'}
                </button>
              </>
            )}
          </StepNavigation>
        </form>
        <p className="auth-link">Already have an account? <Link to="/login">Sign In</Link></p>
      </AuthCard>
    </AuthLayout>
  )
}
