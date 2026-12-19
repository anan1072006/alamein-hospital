import Link from 'next/link';
import { Alert } from '@/components/ui';
import ThemeSwitch from '@/components/ThemeSwitch';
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
    <div className="auth-wrap">
      <section className="auth-hero">
        <div>
          <div className="brandmark">
            <span className="dot">✚</span> Alamein Hospital
          </div>
          <div className="brand-ar" style={{ marginTop: 6 }}>مستشفى العلمين</div>
          <h1 style={{ marginTop: 40 }}>{tr('Choose a new password')}</h1>
          <p>{tr('The link is single use and expires after 30 minutes. Signing in anywhere else is cleared.')}</p>
        </div>
        <div className="hero-note">{tr('CSE251 Software Engineering · Alamein International University')}</div>
        <div style={{ marginTop: 14 }}><ThemeSwitch /></div>
      </section>
      <section className="auth-form">
        <div className="auth-card">
          <h2>{tr('New password')}</h2>
          <p className="sub">{searchParams.email ? `For ${searchParams.email}` : 'Use the link from the previous step.'}</p>
          <Alert ok={searchParams.ok} err={searchParams.err} />

          {token ? (
            <>
              <div className="alert info">
                <b>{tr('Simulated email')}</b>
                <div className="small" style={{ marginTop: 6 }}>
                  Your reset link: <span className="mono">/reset?token={token.slice(0, 10)}…</span> — this page is that
                  link, so just choose the new password.
                </div>
              </div>
              <form action="/api/auth/reset" method="post">
                <input type="hidden" name="token" value={token} />
                <div className="field">
                  <label className="label">{tr('New password')}</label>
                  <input className="input" name="password" type="password" required minLength={8} />
                  <div className="help">{tr('At least 8 characters. Stored as a bcrypt hash.')}</div>
                </div>
                <button className="btn block" type="submit">
                  {tr('Save new password')}
                </button>
              </form>
            </>
          ) : (
            <div className="alert warn">
              No reset token in the link. <Link href="/forgot">{tr('Request a new one')}</Link>.
            </div>
          )}

          <p className="small muted" style={{ marginTop: 14 }}>
            <Link href="/">{tr('Back to sign in')}</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
