import Link from 'next/link';
import ThemeSwitch from './ThemeSwitch';
import LocaleSwitch from './LocaleSwitch';
import QuickJump from './QuickJump';
import { getLocale, translate } from '@/lib/i18n';
import type { User } from '@prisma/client';

type NavItem = { href: string; key: string; icon: string };
type NavGroup = { group: string; items: NavItem[] };

/* Icon paths are 16px stroke drawings, so every row reads the same weight as the Figma file. */
const ICONS: Record<string, string> = {
  grid: 'M3 3h4.5v4.5H3zM9.5 3H14v4.5H9.5zM3 9.5h4.5V14H3zM9.5 9.5H14V14H9.5z',
  calendar: 'M3.5 5.5h9v8h-9zM3.5 8h9M6 3.5v2M10.5 3.5v2',
  clip: 'M6 3.5h4v2H6zM4.5 4.5h-1v9h9v-9h-1',
  message: 'M2.5 4.5h11v6.5h-6l-3 2v-2h-2z',
  chart: 'M3 13V8M6.7 13V5M10.3 13V9M14 13V3.5',
  star: 'M8 2.5l1.7 3.6 3.8.5-2.8 2.7.7 3.8L8 11.3 4.6 13.1l.7-3.8L2.5 6.6l3.8-.5z',
  user: 'M8 8.2a2.6 2.6 0 100-5.2 2.6 2.6 0 000 5.2zM2.8 13.5c.6-2.4 2.7-3.6 5.2-3.6s4.6 1.2 5.2 3.6',
  users: 'M5.6 8a2.2 2.2 0 100-4.4 2.2 2.2 0 000 4.4zM1.5 13c.4-2 2-3.2 4.1-3.2S9.3 11 9.7 13M11 4a2 2 0 010 3.8M12 9.9c1.4.4 2.3 1.5 2.6 3.1',
  settings: 'M8 10a2 2 0 100-4 2 2 0 000 4zM8 2v1.6M8 12.4V14M2 8h1.6M12.4 8H14M3.8 3.8l1.1 1.1M11.1 11.1l1.1 1.1M12.2 3.8l-1.1 1.1M4.9 11.1l-1.1 1.1',
  logout: 'M6.5 3.5h-3v9h3M9.5 8H14M11.8 5.6L14 8l-2.2 2.4',
  help: 'M8 14A6 6 0 108 2a6 6 0 000 12zM6.2 6.2A1.9 1.9 0 018 4.8c1 0 1.8.7 1.8 1.6C9.8 8 8 8 8 9.2M8 11.4v.1',
  heart: 'M8 13s-5-3-5-6.2A2.8 2.8 0 018 5.2 2.8 2.8 0 0113 6.8C13 10 8 13 8 13z',
  book: 'M3.5 3h4.2c.7 0 1.3.6 1.3 1.3V13H4.8c-.7 0-1.3-.6-1.3-1.3zM12.5 3H8.3c-.7 0-1.3.6-1.3 1.3V13h4.2c.7 0 1.3-.6 1.3-1.3z',
  bell: 'M8 2.5a3.5 3.5 0 013.5 3.5c0 3 1 3.8 1 3.8H3.5s1-.8 1-3.8A3.5 3.5 0 018 2.5zM6.6 12a1.5 1.5 0 002.8 0',
  cash: 'M2.5 5.5h11v6h-11zM8 9.6a1.6 1.6 0 100-3.2 1.6 1.6 0 000 3.2z',
  file: 'M4 2.5h5l3 3v8H4zM9 2.5v3h3',
  shield: 'M8 2.5l4.5 1.6v4c0 2.6-1.9 4.4-4.5 5.4-2.6-1-4.5-2.8-4.5-5.4v-4z'
};

const NAV: Record<string, NavGroup[]> = {
  PATIENT: [
    {
      group: 'nav.group.patient',
      items: [
        { href: '/patient', key: 'nav.dashboard', icon: 'grid' },
        { href: '/patient/book', key: 'nav.book', icon: 'heart' },
        { href: '/patient/consultations', key: 'nav.history', icon: 'calendar' },
        { href: '/patient/documents', key: 'nav.documents', icon: 'file' },
        { href: '/patient/feedback', key: 'nav.feedback', icon: 'star' },
        { href: '/patient/complaints', key: 'nav.complaints', icon: 'message' },
        { href: '/patient/notifications', key: 'nav.notifications', icon: 'bell' }
      ]
    }
  ],
  RECEPTIONIST: [
    {
      group: 'nav.group.reception',
      items: [
        { href: '/reception', key: 'nav.reception', icon: 'grid' },
        { href: '/reception/walkin', key: 'nav.walkin', icon: 'user' },
        { href: '/reception/queue', key: 'nav.queue', icon: 'clip' },
        { href: '/reception/payments', key: 'nav.cash', icon: 'cash' },
        { href: '/reception/terminals', key: 'nav.terminals', icon: 'settings' },
        { href: '/reception/report', key: 'nav.shift', icon: 'chart' }
      ]
    }
  ],
  DOCTOR: [
    {
      group: 'nav.group.clinic',
      items: [
        { href: '/doctor', key: 'nav.doctorQueue', icon: 'clip' },
        { href: '/doctor/consultations', key: 'nav.consultations', icon: 'file' }
      ]
    }
  ],
  NURSE: [
    {
      group: 'nav.group.clinic',
      items: [
        { href: '/doctor', key: 'nav.doctorQueue', icon: 'clip' },
        { href: '/doctor/consultations', key: 'nav.consultations', icon: 'file' }
      ]
    }
  ],
  MANAGER: [
    {
      group: 'nav.group.department',
      items: [
        { href: '/manager', key: 'nav.analytics', icon: 'chart' },
        { href: '/manager/feedback', key: 'nav.feedbackReport', icon: 'star' },
        { href: '/manager/complaints', key: 'nav.complaints', icon: 'message' },
        { href: '/manager/actions', key: 'nav.actions', icon: 'clip' },
        { href: '/manager/roster', key: 'nav.rosters', icon: 'calendar' },
        { href: '/manager/competency', key: 'nav.competency', icon: 'shield' },
        { href: '/manager/safety', key: 'nav.safety', icon: 'shield' },
        { href: '/manager/report', key: 'nav.printable', icon: 'file' }
      ]
    }
  ],
  ADMIN: [
    {
      group: 'nav.group.admin',
      items: [
        { href: '/admin', key: 'nav.overview', icon: 'grid' },
        { href: '/admin/users', key: 'nav.users', icon: 'users' },
        { href: '/admin/tickets', key: 'nav.allTickets', icon: 'clip' },
        { href: '/admin/complaints', key: 'nav.allComplaints', icon: 'message' }
      ]
    }
  ]
};

function Icon({ name, size = 16 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name] ?? ICONS.grid} />
    </svg>
  );
}

function Cross({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect x="10.5" y="2" width="7" height="24" rx="2.4" fill="currentColor" />
      <rect x="2" y="10.5" width="24" height="7" rx="2.4" fill="currentColor" />
      <rect x="17.5" y="2" width="7" height="7" rx="2.4" fill="#22c55e" opacity=".0" />
    </svg>
  );
}

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

export default function Shell({
  user,
  active,
  theme = 'light',
  children
}: {
  user: User;
  active: string;
  theme?: 'light' | 'dark';
  children: React.ReactNode;
}) {
  const locale = getLocale();
  const tr = (key: string) => translate(locale, key);
  const sections = NAV[user.role] ?? [];
  const items = sections.flatMap((s) =>
    s.items.map((i) => ({ href: i.href, label: tr(i.key) }))
  );

  return (
    <div className="app">
      <header className="topbar">
        <Link href="/" className="tb-brand" style={{ textDecoration: 'none' }}>
          <span className="cross">
            <Cross />
          </span>
          <span>
            <b>{tr('app.name')}</b>
            <span>{locale === 'ar' ? 'مركز رعاية المرضى' : 'PATIENT CARE CENTER'}</span>
          </span>
        </Link>

        <QuickJump
          items={items}
          placeholder={locale === 'ar' ? 'ابحث في الصفحات' : 'Search pages and actions'}
        />

        <div className="tb-right">
          <ThemeSwitch dark={theme === 'dark'} />
          <LocaleSwitch />
          <span className="tb-div" />
          <Link className="icon-btn" href={user.role === 'PATIENT' ? '/patient/notifications' : active} title={tr('nav.notifications')}>
            <Icon name="bell" size={17} />
          </Link>
          <div className="tb-user">
            <span className="avatar">{initials(user.fullName)}</span>
            <span className="who">
              <b>{user.fullName}</b>
              <span>{tr('role.' + user.role)}</span>
            </span>
          </div>
        </div>
      </header>

      <div className="app-body">
        <aside className="sidebar">
          <nav className="nav">
            {sections.map((s) => (
              <div key={s.group}>
                <div className="group">{tr(s.group)}</div>
                {s.items.map((i) => (
                  <Link key={i.href} href={i.href} className={active === i.href ? 'active' : ''}>
                    <Icon name={i.icon} />
                    {tr(i.key)}
                  </Link>
                ))}
              </div>
            ))}
          </nav>

          <div className="sb-card" style={{ marginTop: 14 }}>
            <b>{tr('app.name')}</b>
            {locale === 'ar' ? 'المقر الرئيسي · العيادات الخارجية' : 'Main campus · Outpatient'}
            <span className="live">
              <i /> {locale === 'ar' ? 'كل الأنظمة تعمل' : 'All systems operational'}
            </span>
          </div>

          <div className="sb-help">
            <Icon name="help" size={18} />
            <b>{locale === 'ar' ? 'تحتاج مساعدة؟' : 'A little help?'}</b>
            {locale === 'ar' ? 'فريق رعاية المرضى موجود من أجلك.' : 'The patient care team is here for you.'}
            {user.role === 'PATIENT' ? (
              <div style={{ marginTop: 6 }}>
                <Link href="/patient/complaints">{locale === 'ar' ? 'تواصل معنا' : 'Contact support'}</Link>
              </div>
            ) : null}
          </div>

          <div className="sb-foot">
            <form action="/api/auth/logout" method="post">
              <button className="row-link" type="submit">
                <Icon name="logout" />
                {tr('ui.signOut')}
              </button>
            </form>
            <div className="sb-version">PCC Platform · CSE251</div>
          </div>
        </aside>

        <main className="main">{children}</main>
      </div>
    </div>
  );
}
