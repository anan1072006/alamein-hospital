import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, CareLoop, Empty, Eyebrow, PccCompass } from '@/components/ui';
import { avg, money, todayStr } from '@/lib/utils';
import { getLocale, i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const DIMENSIONS = [
  { key: 'respect', labelKey: 'pcc.respect' },
  { key: 'communication', labelKey: 'pcc.communication' },
  { key: 'involvement', labelKey: 'pcc.involvement' },
  { key: 'responsiveness', labelKey: 'pcc.responsiveness' },
  { key: 'accessibility', labelKey: 'pcc.accessibility' }
] as const;

/* One line icon per department, drawn at the same weight as the sidebar icons. */
function DeptIcon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    heart: 'M8 13.2S2.8 10.1 2.8 6.6A2.9 2.9 0 018 4.7a2.9 2.9 0 015.2 1.9c0 3.5-5.2 6.6-5.2 6.6z',
    bone: 'M5.2 10.8L10.8 5.2M4.4 4.4a1.7 1.7 0 102.4 2.4M9.2 9.2a1.7 1.7 0 102.4 2.4',
    child: 'M8 6.4a2 2 0 100-4 2 2 0 000 4zM4.6 13.4c0-2 1.5-3.4 3.4-3.4s3.4 1.4 3.4 3.4',
    steth: 'M4 3v4a3 3 0 006 0V3M7 10v1.6a2.4 2.4 0 004.8 0V9.6',
    shield: 'M8 2.6l4.4 1.5v4c0 2.5-1.8 4.3-4.4 5.3-2.6-1-4.4-2.8-4.4-5.3v-4z',
    brain: 'M6.2 3.4a2 2 0 00-2 2 1.8 1.8 0 00.4 3.4 2 2 0 001.9 3.4M9.8 3.4a2 2 0 012 2 1.8 1.8 0 01-.4 3.4 2 2 0 01-1.9 3.4M6.2 3.4v9.2M9.8 3.4v9.2'
  };
  const key = /cardio/i.test(name)
    ? 'heart'
    : /ortho/i.test(name)
      ? 'bone'
      : /pedi/i.test(name)
        ? 'child'
        : /derma/i.test(name)
          ? 'shield'
          : /neuro/i.test(name)
            ? 'brain'
            : 'steth';
  return (
    <svg width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[key]} />
    </svg>
  );
}

export default async function PatientDashboard({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const user = await requireUser(['PATIENT']);
  const { tr } = await i18n();
  const locale = getLocale();
  const today = todayStr();

  const [tickets, complaints, feedback, paidAgg, paidCount, notifications, documents, clinics, doctorCounts] =
    await Promise.all([
      db.queueTicket.findMany({
        where: { patientId: user.id },
        include: { clinic: true, payment: true },
        orderBy: [{ queueDate: 'desc' }, { createdAt: 'desc' }],
        take: 12
      }),
      db.complaint.findMany({
        where: { patientId: user.id },
        include: { clinic: true },
        orderBy: { createdAt: 'desc' },
        take: 5
      }),
      db.feedback.findMany({ where: { patientId: user.id }, orderBy: { createdAt: 'desc' }, take: 6 }),
      db.payment.aggregate({
        where: { ticket: { patientId: user.id }, status: 'PAID' },
        _sum: { amount: true }
      }),
      db.payment.count({ where: { ticket: { patientId: user.id }, status: 'PAID' } }),
      db.notification.count({ where: { userId: user.id, readAt: null } }),
      db.document.findMany({ where: { userId: user.id }, orderBy: { uploadedAt: 'desc' }, take: 3 }),
      db.clinic.findMany({ orderBy: { name: 'asc' }, take: 4 }),
      db.user.groupBy({ by: ['clinicId'], where: { role: 'DOCTOR' }, _count: { _all: true } })
    ]);

  const todayTickets = tickets.filter((t) => t.queueDate === today);
  const active = tickets.find((t) => ['WAITING', 'CALLED', 'SERVING'].includes(t.status));
  const awaitingPayment = tickets.filter((t) => t.payment && t.payment.status === 'PENDING');
  const openComplaints = complaints.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED').length;
  const lastVisit = tickets.find((t) => t.status === 'COMPLETED');
  const lastComment = feedback.find((f) => f.comment && f.comment.length > 3)?.comment ?? null;

  const myExperience = DIMENSIONS.map((d) => ({
    label: tr(d.labelKey),
    value: avg(feedback.map((f) => f[d.key]))
  }));
  const experienceScore = avg(feedback.map((f) => f.overall));

  const dateLabel = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  const doctorsIn = (clinicId: string) =>
    doctorCounts.find((d) => d.clinicId === clinicId)?._count._all ?? 0;

  // The hero is for a visit that is still ahead: an open ticket, or one booked for today that
  // has not been completed or cancelled. A finished visit belongs in the history table, not here.
  const heroTicket =
    active ?? todayTickets.find((t) => t.status !== 'COMPLETED' && t.status !== 'CANCELLED') ?? null;
  const ahead = heroTicket ? Math.max(0, heroTicket.position - 1) : 0;

  return (
    <Shell user={user} active="/patient">
      <div className="page-head">
        <div>
          <h1>
            {tr('home.welcome')}, {user.fullName.split(' ')[0]}
          </h1>
          <p>{tr('home.sub')}</p>
        </div>
        <div className="notice">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <rect x="2.5" y="3.5" width="11" height="10" rx="2" />
            <path d="M2.5 6.5h11M5.5 2v2M10.5 2v2" strokeLinecap="round" />
          </svg>
          {dateLabel}
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      {heroTicket ? (
        <div className="hero-card" style={{ marginBottom: 22 }}>
          <div style={{ minWidth: 140 }}>
            <div className="hero-eyebrow">
              <i />
              {tr('home.visitToday')}
            </div>
            <div className="hero-time" style={{ marginTop: 8 }}>
              {heroTicket.appointmentAt ?? '—'}
              <small>
                {heroTicket.queueDate} · {heroTicket.clinic.code}
              </small>
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 200, borderInlineStart: '1px solid rgba(255,255,255,.18)', paddingInlineStart: 20 }}>
            <h3 style={{ fontSize: 18, marginBottom: 4 }}>{heroTicket.clinic.name}</h3>
            <div className="hero-sub">
              {heroTicket.clinic.department} · {heroTicket.clinic.floor}
            </div>
            <div className="hero-sub" style={{ marginTop: 6 }}>
              <Badge value={heroTicket.status} />
            </div>
          </div>
          <div className="hero-panel">
            {tr('home.liveQueue')} · {heroTicket.ticketNo}
            <b>
              {ahead} {tr('home.ahead')}
            </b>
            {ahead === 0
              ? tr('home.youAreNext')
              : `${tr('home.estWait')} ~${Math.max(1, ahead * 15)} ${tr('home.min')}`}
          </div>
          <div style={{ display: 'grid', gap: 8, minWidth: 150 }}>
            <Link className="btn" href={`/patient/tickets/${heroTicket.id}`}>
              {tr('home.viewAppointment')}
            </Link>
            <Link href="/patient/book" style={{ fontSize: 12, textAlign: 'center', color: '#dbe8f7' }}>
              {tr('home.bookNext')}
            </Link>
          </div>
        </div>
      ) : (
        <div className="card" style={{ marginBottom: 22, display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <h3 style={{ marginBottom: 4 }}>{tr('home.bookNext')}</h3>
            <p className="small muted" style={{ margin: 0 }}>
              {lastVisit ? `${tr('patient.visits')}: ${lastVisit.clinic.name}` : tr('home.findCareSub')}
            </p>
          </div>
          <Link className="btn" href="/patient/book">
            {tr('patient.bookVisit')}
          </Link>
        </div>
      )}

      <div className="split" style={{ marginBottom: 12 }}>
        <div>
          <h2 style={{ fontSize: 19, margin: 0 }}>{tr('home.findCare')}</h2>
          <p className="small muted" style={{ margin: '2px 0 0' }}>
            {tr('home.findCareSub')}
          </p>
        </div>
        <Link className="right small" href="/patient/book">
          {tr('home.viewAll')} →
        </Link>
      </div>

      <div className="grid g4" style={{ marginBottom: 24 }}>
        {clinics.map((c) => (
          <Link key={c.id} href="/patient/book" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="split" style={{ marginBottom: 12 }}>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: 'var(--blue-soft)',
                  color: 'var(--blue)',
                  display: 'grid',
                  placeItems: 'center'
                }}
              >
                <DeptIcon name={c.name} />
              </span>
              <span className="right" style={{ color: '#9db0c6' }}>
                ↗
              </span>
            </div>
            <b style={{ display: 'block', fontSize: 14.5, color: 'var(--ink)' }}>{c.name}</b>
            <div className="small muted" style={{ marginBottom: 10 }}>
              {c.department}
            </div>
            {doctorsIn(c.id) > 0 ? (
              <span className="badge ok">
                {doctorsIn(c.id)} {doctorsIn(c.id) === 1 ? tr('home.doctorAvailable') : tr('home.doctorsAvailable')}
              </span>
            ) : (
              <span className="badge info">{tr('home.bookingOpen')}</span>
            )}
          </Link>
        ))}
      </div>

      <h2 style={{ fontSize: 19, margin: '0 0 12px' }}>{tr('home.glance')}</h2>

      <div className="grid" style={{ gridTemplateColumns: '1.15fr 1fr', marginBottom: 24 }}>
        <div className="card">
          <div className="split" style={{ marginBottom: 8 }}>
            <h3 style={{ margin: 0 }}>{tr('home.recentRecords')}</h3>
            <Link className="right small" href="/patient/documents">
              {tr('home.viewAll')} →
            </Link>
          </div>
          {documents.length === 0 ? (
            <Empty>
              {tr('home.noRecords')} <Link href="/patient/documents">{tr('home.viewAll')}</Link>
            </Empty>
          ) : (
            documents.map((d) => (
              <div
                key={d.id}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f1f4f9' }}
              >
                <span
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 9,
                    background: '#f4f7fc',
                    color: 'var(--blue)',
                    display: 'grid',
                    placeItems: 'center',
                    flex: 'none'
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
                    <path d="M4 2.5h5l3 3v8H4zM9 2.5v3h3" strokeLinejoin="round" />
                  </svg>
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ display: 'block', fontSize: 13, color: 'var(--ink)', fontWeight: 600 }}>{d.filename}</b>
                  <span className="small muted">
                    {d.kind} · {d.uploadedAt.toISOString().slice(0, 10)}
                  </span>
                </span>
                <Badge value={d.status} />
              </div>
            ))
          )}
        </div>

        <div className="card">
          <h3>{tr('home.smoother')}</h3>
          <p className="small muted" style={{ margin: '0 0 12px' }}>
            {heroTicket ? tr('home.bring') : tr('home.findCareSub')}
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            {[tr('home.bring1'), tr('home.bring2')].map((t) => (
              <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--ink-2)' }}>
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="var(--ok)" strokeWidth="1.6" aria-hidden="true">
                  <circle cx="8" cy="8" r="6" />
                  <path d="M5.4 8.2l1.8 1.8 3.4-3.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t}
              </span>
            ))}
          </div>
          <p className="small" style={{ margin: '14px 0 0', color: 'var(--blue)', fontWeight: 600 }}>
            {tr('home.arrive')}
          </p>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.25fr 1fr', marginBottom: 24 }}>
        <div className="card">
          <div className="split" style={{ marginBottom: 4 }}>
            <div>
              <Eyebrow>{tr('patient.careFeels')}</Eyebrow>
              <h3 style={{ margin: 0, fontSize: 20 }}>
                {feedback.length ? `${experienceScore} ${tr('patient.outOf')}` : tr('patient.notRated')}
              </h3>
            </div>
            <span className="right pill-tag">
              {feedback.length} {tr('patient.ratings')}
            </span>
          </div>
          <p className="small muted" style={{ margin: '0 0 14px' }}>
            {tr('patient.avgNote')}
          </p>
          <PccCompass items={myExperience} big />
          {lastComment ? (
            <div className="quote" style={{ marginTop: 16 }}>
              “{lastComment}”
              <div className="small muted" style={{ marginTop: 4 }}>
                {tr('patient.words')}
              </div>
            </div>
          ) : (
            <p className="small muted" style={{ marginTop: 14 }}>
              <Link href="/patient/feedback">{tr('patient.rateVisit')}</Link> {tr('patient.words')}
            </p>
          )}
        </div>

        <div className="card">
          <div className="split" style={{ marginBottom: 10 }}>
            <h3 style={{ margin: 0 }}>{tr('patient.whereNow')}</h3>
            {notifications > 0 ? (
              <Link className="right small" href="/patient/notifications">
                {notifications} {tr('new notifications')}
              </Link>
            ) : null}
          </div>
          {active ? (
            <>
              <div className="split" style={{ alignItems: 'flex-end', marginBottom: 6 }}>
                <div>
                  <div className="small muted">{tr('patient.ticket')}</div>
                  <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.8px', color: 'var(--ink)' }}>
                    {active.ticketNo}
                  </div>
                </div>
                <div className="right" style={{ textAlign: 'end' }}>
                  <div className="small muted">{tr('patient.position')}</div>
                  <div className="pos">{active.position}</div>
                </div>
              </div>
              <p className="small" style={{ margin: '0 0 4px' }}>
                {active.clinic.name} · {active.queueDate} {active.appointmentAt ?? ''}
              </p>
              <div className="pill-row" style={{ margin: '10px 0 14px' }}>
                <Badge value={active.status} />
                {active.payment ? <Badge value={active.payment.status} /> : null}
                {active.checkedIn ? <span className="badge ok">{tr('checked in')}</span> : null}
              </div>
              <Link className="btn block" href={`/patient/tickets/${active.id}`}>
                {tr('patient.openTicket')}
              </Link>
            </>
          ) : (
            <>
              <p className="small muted">
                {lastVisit ? `${tr('patient.visits')}: ${lastVisit.clinic.name}` : tr('home.findCareSub')}
              </p>
              <Link className="btn block" href="/patient/book">
                {tr('patient.bookVisit')}
              </Link>
            </>
          )}
          {awaitingPayment.length > 0 ? (
            <div className="alert warn" style={{ margin: '14px 0 0' }}>
              {awaitingPayment.length} {tr('tickets still unpaid')}
            </div>
          ) : null}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <Eyebrow>{tr('patient.loop')}</Eyebrow>
        <p className="small muted" style={{ margin: '-4px 0 14px' }}>
          {tr('patient.loopNote')}
        </p>
        <CareLoop
          steps={[
            { n: tr('Step 01'), title: tr('loop.booked'), detail: tr('loop.ticketsHeld'), value: tickets.length },
            {
              n: tr('Step 02'),
              title: tr('loop.completed'),
              detail: tr('loop.seen'),
              value: tickets.filter((t) => t.status === 'COMPLETED').length
            },
            { n: tr('Step 03'), title: tr('loop.rated'), detail: tr('loop.shared'), value: feedback.length },
            {
              n: tr('Step 04'),
              title: tr('loop.answered'),
              detail: `${openComplaints} ${tr('loop.stillOpen')}`,
              value: complaints.filter((c) => ['RESOLVED', 'CLOSED'].includes(c.status)).length
            }
          ]}
        />
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
        <div className="card">
          <div className="split" style={{ marginBottom: 10 }}>
            <h3 style={{ margin: 0 }}>{tr('patient.visits')}</h3>
            <Link className="right small" href="/patient/consultations">
              {tr('nav.history')} →
            </Link>
          </div>
          {tickets.length === 0 ? (
            <Empty>
              {tr('home.bookNext')}: <Link href="/patient/book">{tr('patient.bookVisit')}</Link>.
            </Empty>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>{tr('Ticket')}</th>
                    <th>{tr('Clinic')}</th>
                    <th>{tr('When')}</th>
                    <th>{tr('Status')}</th>
                    <th>{tr('Payment')}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {tickets.slice(0, 7).map((t) => (
                    <tr key={t.id}>
                      <td className="mono">{t.ticketNo}</td>
                      <td>
                        {t.clinic.name}
                        <div className="small muted">{t.clinic.department}</div>
                      </td>
                      <td>
                        {t.queueDate}
                        <div className="small muted">{t.appointmentAt ?? 'walk-in'}</div>
                      </td>
                      <td>
                        <Badge value={t.status} />
                      </td>
                      <td>{t.payment ? <Badge value={t.payment.status} /> : <span className="muted small">—</span>}</td>
                      <td>
                        <Link className="btn secondary small" href={`/patient/tickets/${t.id}`}>
                          {tr('Open')}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="small muted" style={{ marginTop: 14 }}>
            {money(paidAgg._sum.amount ?? 0)} · {paidCount} {tr('Payment')} · {todayTickets.length} {tr('home.today')}
          </p>
        </div>

        <div className="card">
          <div className="split" style={{ marginBottom: 10 }}>
            <h3 style={{ margin: 0 }}>{tr('patient.voice')}</h3>
            <Link className="right small" href="/patient/complaints">
              {tr('home.viewAll')} →
            </Link>
          </div>
          {complaints.length === 0 ? (
            <Empty>{tr('patient.fileComplaint')}</Empty>
          ) : (
            <table className="table">
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link href={`/patient/complaints/${c.id}`}>{c.subject}</Link>
                      <div className="small muted">
                        {c.reference} · {c.clinic.name}
                      </div>
                    </td>
                    <td>
                      <Badge value={c.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="divider" />
          <div className="split">
            <Link className="btn secondary small" href="/patient/feedback">
              {tr('patient.rateVisit')}
            </Link>
            <Link className="btn secondary small" href="/patient/complaints">
              {tr('patient.fileComplaint')}
            </Link>
            <Link className="btn secondary small" href="/patient/documents">
              {tr('nav.documents')}
            </Link>
          </div>
        </div>
      </div>

      <div className="page-foot">
        <span>© 2026 {tr('app.name')} · Patient Care Center</span>
        <span className="trust">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M8 2.5l4.5 1.6v4c0 2.6-1.9 4.4-4.5 5.4-2.6-1-4.5-2.8-4.5-5.4v-4z" strokeLinejoin="round" />
          </svg>
          {tr('auth.secureNote')}
        </span>
      </div>
    </Shell>
  );
}
