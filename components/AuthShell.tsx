import ThemeSwitch from './ThemeSwitch';
import LocaleSwitch from './LocaleSwitch';
import { getLocale, translate } from '@/lib/i18n';

/** The dark panel + white form column used by sign in, sign up and account recovery. */
export default function AuthShell({
  eyebrow,
  title,
  lede,
  children
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede: string;
  children: React.ReactNode;
}) {
  const locale = getLocale();
  const tr = (k: string) => translate(locale, k);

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

        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p className="lede">{lede}</p>

        <div className="auth-photo">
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
        <div className="auth-card">{children}</div>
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
