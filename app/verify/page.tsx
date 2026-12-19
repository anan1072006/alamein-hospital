import Link from 'next/link';
import { db } from '@/lib/db';
import { Alert } from '@/components/ui';
import AuthShell from '@/components/AuthShell';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function VerifyPage({
  searchParams
}: {
  searchParams: { email?: string; err?: string; ok?: string };
}) {
  const { tr } = await i18n();
  const email = searchParams.email ?? '';
  const user = email ? await db.user.findUnique({ where: { email } }) : null;

  return (
    <AuthShell eyebrow={tr('auth.oneStepEyebrow')} title={tr('auth.verifyTitle')} lede={tr('auth.verifyLede')}>
      <div className="lead-icon">
        <svg width="22" height="22" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <rect x="5" y="2" width="6" height="12" rx="1.6" />
          <path d="M7 11.6h2" strokeLinecap="round" />
        </svg>
      </div>
      <h2>{tr('Enter the 6-digit code')}</h2>
      <p className="sub">
        {email ? (
          <>
            {tr('Sent to the mobile number on')} <b>{email}</b>.
          </>
        ) : (
          tr('Start from the registration page.')
        )}
      </p>
      <Alert ok={searchParams.ok} err={searchParams.err} />

      {user?.otpCode ? (
        <div className="alert info">
          <b>{tr('Simulated SMS gateway')}</b>
          <div style={{ marginTop: 6, fontSize: 14 }}>
            {tr('Verification code')}:{' '}
            <span className="mono" style={{ fontSize: 19, fontWeight: 700, letterSpacing: 3 }}>
              {user.otpCode}
            </span>
          </div>
          <div className="small" style={{ marginTop: 6 }}>
            {tr('In production this is sent by SMS. For the demo it is shown here so the flow can be completed.')}
          </div>
        </div>
      ) : null}

      <form action="/api/auth/verify" method="post">
        <input type="hidden" name="email" value={email} />
        <div className="field">
          <label className="label">{tr('Verification code')}</label>
          <input
            className="input mono"
            name="code"
            inputMode="numeric"
            maxLength={6}
            required
            placeholder="000000"
            style={{ fontSize: 20, letterSpacing: 6, textAlign: 'center', height: 46 }}
          />
        </div>
        <button className="btn block" type="submit">
          {tr('Verify and activate account')}
        </button>
      </form>

      <div className="split" style={{ marginTop: 14 }}>
        <form action="/api/auth/resend-otp" method="post">
          <input type="hidden" name="email" value={email} />
          <button className="btn secondary small" type="submit">
            {tr('Resend code')}
          </button>
        </form>
        <Link className="small" href="/">
          {tr('Back to sign in')}
        </Link>
      </div>
    </AuthShell>
  );
}
