export default function AuthCard({ heading, progress, direction, children }) {
  return (
    <>
      <h1 className="auth-heading">{heading}</h1>
      <div className="progress-track" role="progressbar" aria-label="Form progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}>
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className={`step-content step-${direction}`}>
        {children}
      </div>
    </>
  )
}
