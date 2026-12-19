import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser, homeFor } from '@/lib/auth';
import { db } from '@/lib/db';
import { Alert } from '@/components/ui';
import ThemeSwitch from '@/components/ThemeSwitch';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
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
        <div>
          <div className="brandmark">
            <span className="dot">✚</span> Alamein Hospital
          </div>
          <div className="brand-ar" style={{ marginTop: 6 }}>مستشفى العلمين</div>
          <h1 style={{ marginTop: 40 }}>
            {tr('Patient-Centered Care')}
            <br />
            {tr('Quality Improvement')}
          </h1>
          <p>
            One platform for clinic queues, walk-in registration, payments, patient feedback, complaints and the
            quality improvement actions that follow.
          </p>
          <ul>
            <li>
              <span className="tick">✓</span>
              <span>
                <b>{tr('Patients')}</b> book a queue slot, pay online and track their ticket live.
              </span>
            </li>
            <li>
              <span className="tick">✓</span>
              <span>
                <b>{tr('Reception')}</b> registers walk-ins and collects cash at the desk.
              </span>
            </li>
            <li>
              <span className="tick">✓</span>
              <span>
                <b>{tr('Managers')}</b> see satisfaction ratings and escalate complaints after 48 hours.
              </span>
            </li>
            <li>
              <span className="tick">✓</span>
              <span>
                <b>{tr('Admins')}</b> manage accounts and watch registration adoption.
              </span>
            </li>
          </ul>
        </div>
        <div className="hero-note">{tr('CSE251 Software Engineering · Alamein International University')}</div>
        <div style={{ marginTop: 14 }}><ThemeSwitch /></div>
      </section>

      <section className="auth-form">
        <div className="auth-card">
          <h2>{tr('Sign in')}</h2>
          <p className="sub">{tr('Use the demo accounts below, or create a patient account.')}</p>
          <Alert ok={searchParams.ok} err={searchParams.err} />

          <form action="/api/auth/login" method="post">
            <div className="field">
              <label className="label" htmlFor="email">
                {tr('Email')}
              </label>
              <input className="input" id="email" name="email" type="email" required defaultValue="sara.patient@clinic.test" />
            </div>
            <div className="field">
              <label className="label" htmlFor="password">
                {tr('Password')}
              </label>
              <input className="input" id="password" name="password" type="password" required defaultValue="Passw0rd!" />
            </div>
            <button className="btn block" type="submit">
              {tr('Sign in')}
            </button>
          </form>

          <p className="small muted" style={{ marginTop: 16 }}>
            New patient? <Link href="/register">{tr('Create an account')}</Link>
          </p>

          {accounts.length > 0 ? (
            <>
              <div className="divider" />
              <p className="label" style={{ marginBottom: 8 }}>
                {tr('Demo accounts (password: Passw0rd!)')}
              </p>
              <div className="table-wrap">
                <table className="table">
                  <tbody>
                    {accounts.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <span className="badge info">{a.role}</span>
                        </td>
                        <td className="mono">{a.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}
