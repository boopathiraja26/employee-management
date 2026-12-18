export default function AuthLayout({ children, leftHeading, mobileHeading }) {
  return (
    <main className="auth-shell">
      <div className="auth-brand">Employee Portal</div>
      <div className="auth-layout">
        <section className="auth-copy" aria-label="Employee Portal">
          <h1>
            {mobileHeading ? <><span className="desktop-auth-heading">{leftHeading}</span><span className="mobile-auth-heading">{mobileHeading}</span></> : leftHeading}
          </h1>
        </section>
        <section className="auth-form-area" aria-label="Authentication">
          <div className="auth-card">
            {children}
          </div>
        </section>
      </div>
    </main>
  )
}
