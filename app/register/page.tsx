import Link from 'next/link';
import { Alert } from '@/components/ui';
import ThemeSwitch from '@/components/ThemeSwitch';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function RegisterPage({ searchParams }: { searchParams: { err?: string; ok?: string } }) {
  const { tr } = await i18n();
  return (
    <div className="auth-wrap">
      <section className="auth-hero">
        <div>
          <div className="brandmark">
            <span className="dot">✚</span> Alamein Hospital
          </div>
          <div className="brand-ar" style={{ marginTop: 6 }}>مستشفى العلمين</div>
          <h1 style={{ marginTop: 40 }}>{tr('Create your patient account')}</h1>
          <p>
            Registration is verified with a one-time code sent to your mobile (process 11.0 Manage Patient Account
            Verification).
          </p>
          <ul>
            <li>
              <span className="tick">1</span>
              <span>{tr('Enter your personal and contact details.')}</span>
            </li>
            <li>
              <span className="tick">2</span>
              <span>{tr('We generate a 6-digit OTP and show it as a simulated SMS.')}</span>
            </li>
            <li>
              <span className="tick">3</span>
              <span>{tr('Confirm the code and your account becomes active.')}</span>
            </li>
          </ul>
        </div>
        <div className="hero-note">{tr('CSE251 Software Engineering · Alamein International University')}</div>
        <div style={{ marginTop: 14 }}><ThemeSwitch /></div>
      </section>

      <section className="auth-form">
        <div className="auth-card">
          <h2>{tr('Register')}</h2>
          <p className="sub">{tr('All fields marked with * are required.')}</p>
          <Alert ok={searchParams.ok} err={searchParams.err} />
          <form action="/api/auth/register" method="post">
            <div className="field">
              <label className="label">{tr('Full name *')}</label>
              <input className="input" name="fullName" required placeholder={tr('Sara Ahmed Ibrahim')} />
            </div>
            <div className="row">
              <div className="field">
                <label className="label">{tr('Email *')}</label>
                <input className="input" name="email" type="email" required placeholder="you@example.com" />
              </div>
              <div className="field">
                <label className="label">{tr('Mobile *')}</label>
                <input className="input" name="phone" required placeholder="0100 000 0000" />
              </div>
            </div>
            <div className="row">
              <div className="field">
                <label className="label">{tr('National ID')}</label>
                <input className="input" name="nationalId" placeholder="3xxxxxxxxxxxxx" />
              </div>
              <div className="field">
                <label className="label">{tr('City')}</label>
                <input className="input" name="city" defaultValue="Alexandria" />
              </div>
            </div>
            <div className="field">
              <label className="label">{tr('Password *')}</label>
              <input className="input" name="password" type="password" required minLength={8} placeholder={tr('At least 8 characters')} />
              <div className="help">{tr('Stored as a bcrypt hash in the Patient Account DB, never as plain text.')}</div>
            </div>
            <button className="btn block" type="submit">
              {tr('Continue to verification')}
            </button>
          </form>
          <p className="small muted" style={{ marginTop: 16 }}>
            Already registered? <Link href="/">{tr('Sign in')}</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
