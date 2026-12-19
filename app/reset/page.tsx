import Link from 'next/link';
import { Alert } from '@/components/ui';
import AuthShell from '@/components/AuthShell';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function ResetPage({
  searchParams
}: {
  searchParams: { token?: string; email?: string; ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const token = searchParams.token ?? '';
  return (
    <AuthShell eyebrow={tr('auth.recoveryEyebrow')} title={tr('auth.resetTitle')} lede={tr('auth.resetLede')}>
      <div className="lead-icon">
        <svg width="22" height="22" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <path d="M11 5.6a3.2 3.2 0 10-2.6 5.1H7v1.6H5.4V14H2.8v-2.6L7.4 6.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2>{tr('New password')}</h2>
      <p className="sub">
        {searchParams.email ? `For ${searchParams.email}` : tr('Use the link from the previous step.')}
      </p>
      <Alert ok={searchParams.ok} err={searchParams.err} />

      {token ? (
        <>
          <div className="alert info">
            <b>{tr('Simulated email')}</b>
            <div className="small" style={{ marginTop: 6 }}>
              {tr('Your reset link')}: <span className="mono">/reset?token={token.slice(0, 10)}…</span>
            </div>
          </div>
          <form action="/api/auth/reset" method="post">
            <input type="hidden" name="token" value={token} />
            <div className="field">
              <label className="label">{tr('New password')}</label>
              <div className="field-icon">
                <span className="lead">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                    <rect x="3.4" y="7" width="9.2" height="6.4" rx="1.6" />
                    <path d="M5.8 7V5.3a2.2 2.2 0 014.4 0V7" strokeLinecap="round" />
                  </svg>
                </span>
                <input className="input" name="password" type="password" required minLength={8} />
              </div>
              <div className="help">{tr('At least 8 characters. Stored as a bcrypt hash.')}</div>
            </div>
            <button className="btn block" type="submit">
              {tr('Save new password')}
            </button>
          </form>
        </>
      ) : (
        <div className="alert warn">
          {tr('No reset token in the link.')} <Link href="/forgot">{tr('Request a new one')}</Link>.
        </div>
      )}

      <div className="auth-or" />
      <p className="auth-switch">
        <Link href="/">{tr('Back to sign in')}</Link>
      </p>
    </AuthShell>
  );
}
