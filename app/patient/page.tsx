import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, CareLoop, Empty, Eyebrow, PccCompass } from '@/components/ui';
import { avg, money, todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const DIMENSIONS = [
  { key: 'respect', labelKey: 'pcc.respect' },
  { key: 'communication', labelKey: 'pcc.communication' },
  { key: 'involvement', labelKey: 'pcc.involvement' },
  { key: 'responsiveness', labelKey: 'pcc.responsiveness' },
  { key: 'accessibility', labelKey: 'pcc.accessibility' }
] as const;

export default async function PatientDashboard({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const user = await requireUser(['PATIENT']);
  const { tr } = await i18n();
  const today = todayStr();

  const [tickets, complaints, feedback, paidAgg, paidCount, notifications] = await Promise.all([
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
    db.notification.count({ where: { userId: user.id, readAt: null } })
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

  return (
    <Shell user={user} active="/patient">
      <div className="page-head">
        <div>
          <Eyebrow>{tr('patient.careFeels')}</Eyebrow>
          <h1>{tr('patient.greeting')}, {user.fullName.split(' ')[0]}</h1>
          <p>{tr('patient.subtitle')}</p>
        </div>
        <div className="split">
          {notifications > 0 ? (
            <Link className="btn secondary" href="/patient/notifications">
              {notifications} new notification{notifications === 1 ? '' : 's'}
            </Link>
          ) : null}
          <Link className="btn" href="/patient/book">
            {tr('patient.bookVisit')}
          </Link>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      {/* The patient's own experience leads the page, not a sidebar statistic. */}
      <div className="grid" style={{ gridTemplateColumns: '1.25fr 1fr', marginBottom: 18 }}>
        <div className="card">
          <div className="split" style={{ marginBottom: 4 }}>
            <div>
              <Eyebrow>{tr('patient.careFeels')}</Eyebrow>
              <h3 style={{ margin: 0, fontSize: 20 }}>
                {feedback.length ? `${experienceScore} ${tr('patient.outOf')}` : tr('patient.notRated')}
              </h3>
            </div>
            <span className="right pill-tag">
              {feedback.length} rating{feedback.length === 1 ? '' : 's'}
            </span>
          </div>
          <p className="small muted" style={{ margin: '0 0 16px' }}>
            {tr('patient.avgNote')}
          </p>
          <PccCompass items={myExperience} big />
          {lastComment ? (
            <div className="quote" style={{ marginTop: 18 }}>
              “{lastComment}”
              <div className="small muted" style={{ marginTop: 4 }}>
                {tr('patient.words')}
              </div>
            </div>
          ) : (
            <p className="small muted" style={{ marginTop: 16 }}>
              <Link href="/patient/feedback">{tr('Rate your last visit')}</Link> so the department hears your side.
            </p>
          )}
        </div>

        <div className="card">
          <Eyebrow>{tr('patient.whereNow')}</Eyebrow>
          {active ? (
            <>
              <div className="split" style={{ alignItems: 'flex-end', marginBottom: 6 }}>
                <div>
                  <div className="small muted">{tr('patient.ticket')}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-1px', color: 'var(--navy)' }}>
                    {active.ticketNo}
                  </div>
                </div>
                <div className="right" style={{ textAlign: 'right' }}>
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
                No open ticket right now. {lastVisit ? `Your last visit was to ${lastVisit.clinic.name}.` : ''}
              </p>
              <Link className="btn block" href="/patient/book">
                {tr('Book a queue slot')}
              </Link>
            </>
          )}
          {awaitingPayment.length > 0 ? (
            <div className="alert warn" style={{ margin: '14px 0 0' }}>
              {awaitingPayment.length} ticket{awaitingPayment.length > 1 ? 's' : ''} still unpaid.
            </div>
          ) : null}
        </div>
      </div>

      {/* The care loop: book, be seen, be heard, be answered. */}
      <div className="card" style={{ marginBottom: 18 }}>
        <Eyebrow>{tr('patient.loop')}</Eyebrow>
        <p className="small muted" style={{ margin: '-4px 0 16px' }}>
          Every visit you rate and every complaint you file goes to the department, and the department answers with an
          action. This is your side of that loop.
        </p>
        <CareLoop
          steps={[
            { n: tr('Step 01'), title: tr('loop.booked'), detail: tr('loop.ticketsHeld'), value: tickets.length },
            { n: tr('Step 02'), title: tr('loop.completed'), detail: tr('loop.seen'), value: tickets.filter((t) => t.status === 'COMPLETED').length },
            { n: tr('Step 03'), title: tr('loop.rated'), detail: tr('loop.shared'), value: feedback.length },
            { n: tr('Step 04'), title: tr('loop.answered'), detail: `${openComplaints} ${tr('loop.stillOpen')}`, value: complaints.filter((c) => ['RESOLVED', 'CLOSED'].includes(c.status)).length }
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
              No visits yet. <Link href="/patient/book">{tr('Book your first one')}</Link>.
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
            {money(paidAgg._sum.amount ?? 0)} paid across {paidCount} visits · {todayTickets.length} ticket
            {todayTickets.length === 1 ? '' : 's'} today
          </p>
        </div>

        <div className="card">
          <div className="split" style={{ marginBottom: 10 }}>
            <h3 style={{ margin: 0 }}>{tr('patient.voice')}</h3>
            <Link className="right small" href="/patient/complaints">
              {tr('All →')}
            </Link>
          </div>
          {complaints.length === 0 ? (
            <Empty>{tr('No complaints filed. If something went wrong, we want to hear it.')}</Empty>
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
              {tr('My documents')}
            </Link>
          </div>
        </div>
      </div>
    </Shell>
  );
}
