import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser, homeFor } from '@/lib/auth';
import { db } from '@/lib/db';
import { Alert } from '@/components/ui';
import ThemeSwitch from '@/components/ThemeSwitch';
import LocaleSwitch from '@/components/LocaleSwitch';
import { getLocale, i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const locale = getLocale();
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.role));

  const demo = await db.user.findMany({
    where: { role: { in: ['PATIENT', 'RECEPTIONIST', 'DOCTOR', 'MANAGER', 'ADMIN'] } },
    orderBy: { role: 'asc' },
    take: 40
  });
  const seen = new Set<string>();
  const accounts = demo.filter((u) => {
    if (seen.has(u.role)) return false;
    seen.add(u.role);
    return true;
  });

  return (
    <div className="auth-wrap">
      <section className="auth-hero">
        <div className="brandmark">
          <span className="cross">
            <svg width="30" height="30" viewBox="0 0 28 28" aria-hidden="true">
              <rect x="10.5" y="2" width="7" height="24" rx="2.4" fill="currentColor" />
              <rect x="2" y="10.5" width="24" height="7" rx="2.4" fill="currentColor" />
            </svg>
          </span>
          <span>
            <b>{tr('app.name')}</b>
            <span>{locale === 'ar' ? 'مركز رعاية المرضى' : 'PATIENT CARE CENTER · مستشفى العلمين'}</span>
          </span>
        </div>

        <div className="eyebrow">{tr('auth.eyebrow')}</div>
        <h1>
          {tr('auth.heroTitleA')}
          <br />
          {tr('auth.heroTitleB')}
        </h1>
        <p className="lede">{tr('auth.heroLede')}</p>

        <div className="auth-photo">
          {/* Stock photograph standing in for the Figma photo; swap the file in /public to change it. */}
          <img src="/care-photo.jpg" alt="" />
          <div className="chip">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M8 2.5l4.5 1.6v4c0 2.6-1.9 4.4-4.5 5.4-2.6-1-4.5-2.8-4.5-5.4v-4z" strokeLinejoin="round" />
              <path d="M6 8l1.5 1.5L10.5 6.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {tr('auth.photoChip')}
          </div>
        </div>

        <div className="auth-features">
          <div className="f">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
              <rect x="2.5" y="3.5" width="11" height="10" rx="2" />
              <path d="M2.5 6.5h11M5.5 2v2M10.5 2v2" strokeLinecap="round" />
            </svg>
            <b>{tr('auth.feat1t')}</b>
            <span>{tr('auth.feat1d')}</span>
          </div>
          <div className="f">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
              <rect x="3.5" y="7" width="9" height="6.5" rx="1.6" />
              <path d="M5.8 7V5.2a2.2 2.2 0 014.4 0V7" strokeLinecap="round" />
            </svg>
            <b>{tr('auth.feat2t')}</b>
            <span>{tr('auth.feat2d')}</span>
          </div>
        </div>

        <div className="legal">{tr('auth.heroLegal')}</div>
      </section>

      <section className="auth-form">
        <div className="topline">
          <ThemeSwitch />
          <span style={{ width: 8 }} />
          <LocaleSwitch />
        </div>

        <div className="auth-card">
          <div className="lead-icon">
            <svg width="22" height="22" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
              <path d="M8 13.4S2.6 10.2 2.6 6.6A2.9 2.9 0 018 4.6a2.9 2.9 0 015.4 2c0 3.6-5.4 6.8-5.4 6.8z" strokeLinejoin="round" />
              <path d="M5.6 7.4l1.3 1.3 2.4-2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2>{tr('auth.welcome')}</h2>
          <p className="sub">{tr('auth.welcomeSub')}</p>

          <Alert ok={searchParams.ok} err={searchParams.err} />

          <form action="/api/auth/login" method="post">
            <div className="field">
              <label className="label" htmlFor="email">
                {tr('auth.emailOrPhone')}
              </label>
              <div className="field-icon">
                <span className="lead">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                    <circle cx="8" cy="5.4" r="2.6" />
                    <path d="M3 13.4c.5-2.3 2.6-3.6 5-3.6s4.5 1.3 5 3.6" strokeLinecap="round" />
                  </svg>
                </span>
                <input
                  className="input"
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder={tr('auth.emailPlaceholder')}
                  defaultValue="sara.patient@clinic.test"
                />
              </div>
            </div>

            <div className="field">
              <label className="label" htmlFor="password">
                {tr('auth.password')}
              </label>
              <div className="field-icon">
                <span className="lead">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                    <rect x="3.4" y="7" width="9.2" height="6.4" rx="1.6" />
                    <path d="M5.8 7V5.3a2.2 2.2 0 014.4 0V7" strokeLinecap="round" />
                  </svg>
                </span>
                <input
                  className="input"
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder={tr('auth.passwordPlaceholder')}
                  defaultValue="Passw0rd!"
                />
              </div>
            </div>

            <div className="auth-row">
              <label className="remember">
                <input type="checkbox" name="remember" defaultChecked />
                {tr('auth.remember')}
              </label>
              <Link href="/forgot">{tr('auth.forgot')}</Link>
            </div>

            <button className="btn block" type="submit">
              {tr('Sign in')}
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M3 8h9.5M9 4.5L12.5 8 9 11.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </form>

          <div className="auth-or">{tr('auth.or')}</div>
          <p className="auth-switch">
            {tr('auth.startsHere')} <Link href="/register">{tr('auth.register')}</Link>
          </p>

          {accounts.length > 0 ? (
            <details style={{ marginTop: 18 }}>
              <summary style={{ cursor: 'pointer', fontSize: 12, color: 'var(--muted)' }}>{tr('auth.demoHint')}</summary>
              <div className="table-wrap" style={{ marginTop: 10 }}>
                <table className="table">
                  <tbody>
                    {accounts.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <span className="badge info">{tr('role.' + a.role)}</span>
                        </td>
                        <td className="mono">{a.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          ) : null}
        </div>

        <div className="legal">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" style={{ verticalAlign: -2, marginInlineEnd: 5 }} aria-hidden="true">
            <rect x="3.4" y="7" width="9.2" height="6.4" rx="1.6" />
            <path d="M5.8 7V5.3a2.2 2.2 0 014.4 0V7" strokeLinecap="round" />
          </svg>
          {tr('auth.secureNote')}
        </div>
      </section>
    </div>
  );
}
