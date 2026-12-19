import Link from 'next/link';
import ThemeSwitch from './ThemeSwitch';
import LocaleSwitch from './LocaleSwitch';
import { getLocale, translate } from '@/lib/i18n';
import type { User } from '@prisma/client';

type NavItem = { href: string; key: string };
type NavGroup = { group: string; items: NavItem[] };

// Labels are translation keys, resolved at render time so the language switch works.
const NAV: Record<string, NavGroup[]> = {
  PATIENT: [
    {
      group: 'nav.group.patient',
      items: [
        { href: '/patient', key: 'nav.dashboard' },
        { href: '/patient/book', key: 'nav.book' },
        { href: '/patient/feedback', key: 'nav.feedback' },
        { href: '/patient/consultations', key: 'nav.history' },
        { href: '/patient/complaints', key: 'nav.complaints' },
        { href: '/patient/documents', key: 'nav.documents' },
        { href: '/patient/notifications', key: 'nav.notifications' }
      ]
    }
  ],
  RECEPTIONIST: [
    {
      group: 'nav.group.reception',
      items: [
        { href: '/reception', key: 'nav.reception' },
        { href: '/reception/walkin', key: 'nav.walkin' },
        { href: '/reception/queue', key: 'nav.queue' },
        { href: '/reception/terminals', key: 'nav.terminals' },
        { href: '/reception/report', key: 'nav.shift' },
        { href: '/reception/payments', key: 'nav.cash' }
      ]
    }
  ],
  DOCTOR: [
    {
      group: 'nav.group.clinic',
      items: [
        { href: '/doctor', key: 'nav.doctorQueue' },
        { href: '/doctor/consultations', key: 'nav.consultations' }
      ]
    }
  ],
  NURSE: [
    {
      group: 'nav.group.clinic',
      items: [
        { href: '/doctor', key: 'nav.doctorQueue' },
        { href: '/doctor/consultations', key: 'nav.consultations' }
      ]
    }
  ],
  MANAGER: [
    {
      group: 'nav.group.department',
      items: [
        { href: '/manager', key: 'nav.analytics' },
        { href: '/manager/feedback', key: 'nav.feedbackReport' },
        { href: '/manager/complaints', key: 'nav.complaints' },
        { href: '/manager/actions', key: 'nav.actions' },
        { href: '/manager/roster', key: 'nav.rosters' },
        { href: '/manager/competency', key: 'nav.competency' },
        { href: '/manager/safety', key: 'nav.safety' },
        { href: '/manager/report', key: 'nav.printable' }
      ]
    }
  ],
  ADMIN: [
    {
      group: 'nav.group.admin',
      items: [
        { href: '/admin', key: 'nav.overview' },
        { href: '/admin/users', key: 'nav.users' },
        { href: '/admin/tickets', key: 'nav.allTickets' },
        { href: '/admin/complaints', key: 'nav.allComplaints' }
      ]
    }
  ]
};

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

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="dot">✚</span>
          <span>
            <span className="brand-name">{tr('app.name')}</span>
            <span className="brand-ar">{locale === 'ar' ? 'Alamein Hospital' : 'مستشفى العلمين'}</span>
          </span>
        </div>
        <div className="who">
          <b>{user.fullName}</b>
          {tr('role.' + user.role)}
        </div>
        <nav className="nav">
          {sections.map((s) => (
            <div key={s.group}>
              <div className="group">{tr(s.group)}</div>
              {s.items.map((i) => (
                <Link key={i.href} href={i.href} className={active === i.href ? 'active' : ''}>
                  {tr(i.key)}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="foot">
          <div style={{ marginBottom: 10 }}>
            <ThemeSwitch dark={theme === 'dark'} />
          </div>
          <div style={{ marginBottom: 10 }}>
            <LocaleSwitch />
          </div>
          <form action="/api/auth/logout" method="post">
            <button className="btn secondary small block" type="submit">
              {tr('ui.signOut')}
            </button>
          </form>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
