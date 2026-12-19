import Link from 'next/link';
import { Alert } from '@/components/ui';
import AuthShell from '@/components/AuthShell';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function RegisterPage({ searchParams }: { searchParams: { err?: string; ok?: string } }) {
  const { tr } = await i18n();
  return (
    <AuthShell eyebrow={tr('auth.joinEyebrow')} title={tr('auth.registerTitle')} lede={tr('auth.registerLede')}>
      <div className="lead-icon">
        <svg width="22" height="22" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <circle cx="8" cy="5.4" r="2.6" />
          <path d="M3 13.4c.5-2.3 2.6-3.6 5-3.6s4.5 1.3 5 3.6M12.6 4.2h2.2M13.7 3.1v2.2" strokeLinecap="round" />
        </svg>
      </div>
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
          <div className="help">{tr('At least 8 characters. Stored as a bcrypt hash, never as plain text.')}</div>
        </div>
        <button className="btn block" type="submit">
          {tr('Continue to verification')}
        </button>
      </form>
      <div className="auth-or" />
      <p className="auth-switch">
        {tr('Already registered?')} <Link href="/">{tr('Sign in')}</Link>
      </p>
    </AuthShell>
  );
}
