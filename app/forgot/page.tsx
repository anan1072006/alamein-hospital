import Link from 'next/link';
import { Alert } from '@/components/ui';
import ThemeSwitch from '@/components/ThemeSwitch';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function ForgotPage({ searchParams }: { searchParams: { ok?: string; err?: string } }) {
  const { tr } = await i18n();
  return (
    <div className="auth-wrap">
      <section className="auth-hero">
        <div>
          <div className="brandmark">
            <span className="dot">✚</span> Alamein Hospital
          </div>
          <div className="brand-ar" style={{ marginTop: 6 }}>مستشفى العلمين</div>
          <h1 style={{ marginTop: 40 }}>{tr('Forgot your password?')}</h1>
          <p>{tr('FR5.2 password recovery. A single-use reset link is created, valid for 30 minutes.')}</p>
        </div>
        <div className="hero-note">{tr('CSE251 Software Engineering · Alamein International University')}</div>
        <div style={{ marginTop: 14 }}><ThemeSwitch /></div>
      </section>
      <section className="auth-form">
        <div className="auth-card">
          <h2>{tr('Reset your password')}</h2>
          <p className="sub">{tr('Enter the email on your account.')}</p>
          <Alert ok={searchParams.ok} err={searchParams.err} />
          <form action="/api/auth/forgot" method="post">
            <div className="field">
              <label className="label">{tr('Email')}</label>
              <input className="input" name="email" type="email" required placeholder="you@example.com" />
            </div>
            <button className="btn block" type="submit">
              {tr('Send reset link')}
            </button>
          </form>
          <p className="help">
            Email delivery is simulated in this project, so the reset link appears on the next screen instead of
            arriving in an inbox.
          </p>
          <p className="small muted">
            <Link href="/">{tr('Back to sign in')}</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
