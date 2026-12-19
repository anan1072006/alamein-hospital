import Link from 'next/link';
import { db } from '@/lib/db';
import { Alert } from '@/components/ui';
import ThemeSwitch from '@/components/ThemeSwitch';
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
    <div className="auth-wrap">
      <section className="auth-hero">
        <div>
          <div className="brandmark">
            <span className="dot">✚</span> Alamein Hospital
          </div>
          <div className="brand-ar" style={{ marginTop: 6 }}>مستشفى العلمين</div>
          <h1 style={{ marginTop: 40 }}>{tr('Verify your mobile number')}</h1>
          <p>
            Process 11.3 generates a one-time code and checks it against the OTP Verification Log. The code expires
            after 10 minutes.
          </p>
        </div>
        <div className="hero-note">{tr('CSE251 Software Engineering · Alamein International University')}</div>
        <div style={{ marginTop: 14 }}><ThemeSwitch /></div>
      </section>

      <section className="auth-form">
        <div className="auth-card">
          <h2>{tr('Enter the 6-digit code')}</h2>
          <p className="sub">
            {email ? (
              <>
                Sent to the mobile number on <b>{email}</b>.
              </>
            ) : (
              'Start from the registration page.'
            )}
          </p>
          <Alert ok={searchParams.ok} err={searchParams.err} />

          {user?.otpCode ? (
            <div className="alert info">
              <b>{tr('Simulated SMS gateway')}</b>
              <div style={{ marginTop: 6, fontSize: 15 }}>
                Alamein Hospital verification code:{' '}
                <span className="mono" style={{ fontSize: 20, fontWeight: 700, letterSpacing: 3 }}>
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
                style={{ fontSize: 20, letterSpacing: 6, textAlign: 'center' }}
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
        </div>
      </section>
    </div>
  );
}
