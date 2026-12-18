import { Building2, ShieldCheck, UserRoundCheck } from 'lucide-react'

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <main className="auth-shell">
      <section className="auth-intro" aria-label="Employee Portal introduction">
        <div className="brand"><span className="brand-mark"><Building2 size={22} /></span><span>Employee Portal</span></div>
        <div className="intro-copy">
          <div className="intro-icon"><UserRoundCheck size={30} /></div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        <div className="security-note"><ShieldCheck size={18} /><span>Secure employee account access</span></div>
      </section>
      <section className="auth-panel">{children}</section>
    </main>
  )
}
