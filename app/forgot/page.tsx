import Link from 'next/link';
import { Alert } from '@/components/ui';
import AuthShell from '@/components/AuthShell';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function ForgotPage({ searchParams }: { searchParams: { ok?: string; err?: string } }) {
  const { tr } = await i18n();
  return (
    <AuthShell eyebrow={tr('auth.recoveryEyebrow')} title={tr('auth.forgotTitle')} lede={tr('auth.forgotLede')}>
      <div className="lead-icon">
        <svg width="22" height="22" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <rect x="3.4" y="7" width="9.2" height="6.4" rx="1.6" />
          <path d="M5.8 7V5.3a2.2 2.2 0 014.4 0V7" strokeLinecap="round" />
        </svg>
      </div>
      <h2>{tr('Reset your password')}</h2>
      <p className="sub">{tr('Enter the email on your account.')}</p>
      <Alert ok={searchParams.ok} err={searchParams.err} />
      <form action="/api/auth/forgot" method="post">
        <div className="field">
          <label className="label">{tr('Email')}</label>
          <div className="field-icon">
            <span className="lead">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <rect x="2.4" y="4" width="11.2" height="8" rx="1.8" />
                <path d="M3 5l5 3.6L13 5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <input className="input" name="email" type="email" required placeholder="you@example.com" />
          </div>
        </div>
        <button className="btn block" type="submit">
          {tr('Send reset link')}
        </button>
      </form>
      <p className="help" style={{ marginTop: 12 }}>
        {tr('Email delivery is simulated in this project, so the reset link appears on the next screen.')}
      </p>
      <div className="auth-or" />
      <p className="auth-switch">
        <Link href="/">{tr('Back to sign in')}</Link>
      </p>
    </AuthShell>
  );
}
