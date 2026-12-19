import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stars } from '@/components/ui';
import { fmtDateTime } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const DIMENSIONS: { name: string; label: string; help: string }[] = [
  { name: 'respect', label: 'Respect and dignity', help: 'Was I treated politely and with respect?' },
  { name: 'communication', label: 'Communication', help: 'Did staff explain things clearly?' },
  { name: 'involvement', label: 'Patient involvement', help: 'Was I included in decisions about my care?' },
  { name: 'responsiveness', label: 'Responsiveness', help: 'How quickly did staff respond to my needs?' },
  { name: 'accessibility', label: 'Accessibility', help: 'Was the clinic easy to reach and to move around in?' }
];

function RatingRow({ name, label, help }: { name: string; label: string; help: string }) {
  return (
    <div className="field">
      <label className="label">{label}</label>
      <div className="split" style={{ gap: 6 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="badge info" style={{ padding: '7px 12px', cursor: 'pointer', fontSize: 13 }}>
            <input type="radio" name={name} value={n} required style={{ marginRight: 5 }} defaultChecked={n === 4} />
            {n}
          </label>
        ))}
        <span className="small muted right">{help}</span>
      </div>
    </div>
  );
}

export default async function FeedbackPage({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['PATIENT']);

  const [clinics, visits, history] = await Promise.all([
    db.clinic.findMany({ orderBy: { name: 'asc' } }),
    db.queueTicket.findMany({
      where: { patientId: user.id, status: 'COMPLETED' },
      include: { clinic: true },
      orderBy: { completedAt: 'desc' },
      take: 10
    }),
    db.feedback.findMany({
      where: { patientId: user.id },
      include: { clinic: true },
      orderBy: { createdAt: 'desc' },
      take: 10
    })
  ]);

  const ratedTicketIds = new Set(
    (
      await db.feedback.findMany({
        where: { patientId: user.id, ticketId: { not: null } },
        select: { ticketId: true }
      })
    ).map((f) => f.ticketId)
  );
  const awaiting = visits.filter((v) => !ratedTicketIds.has(v.id));

  return (
    <Shell user={user} active="/patient/feedback">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Patient portal / Feedback')}</div>
          <h1>{tr('Rate your visit')}</h1>
          <p>{tr('Process 8.0 Manage Patient Feedback · FR15.2 five PCC dimensions')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      {awaiting.length > 0 ? (
        <div className="card" style={{ marginBottom: 16 }}>
          <h3>{tr('Visits waiting for your rating')}</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Ticket')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Completed')}</th>
                </tr>
              </thead>
              <tbody>
                {awaiting.map((v) => (
                  <tr key={v.id}>
                    <td className="mono">{v.ticketNo}</td>
                    <td>{v.clinic.name}</td>
                    <td>{fmtDateTime(v.completedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="help">
            {tr('Copy a ticket number into the form below so the rating is linked to that visit. Linking is optional.')}
          </p>
        </div>
      ) : null}

      <form className="card" action="/api/feedback" method="post">
        <h3>{tr('Structured PCC ratings')}</h3>
        <p className="hint">{tr('1 = very poor, 5 = excellent. All five dimensions are required.')}</p>

        <div className="row">
          <div className="field">
            <label className="label">{tr('Clinic visited')}</label>
            <select className="input" name="clinicId" required>
              {clinics.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.department}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">{tr('Ticket number (optional)')}</label>
            <select className="input" name="ticketId">
              <option value="">{tr('Not linked to a ticket')}</option>
              {visits.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.ticketNo} — {v.clinic.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {DIMENSIONS.map((d) => (
          <RatingRow key={d.name} name={d.name} label={d.label} help={d.help} />
        ))}

        <div className="field">
          <label className="label">{tr('Comment (optional)')}</label>
          <textarea className="input" name="comment" placeholder={tr('Anything you want the department to know.')} />
        </div>

        <div className="row">
          <div className="field">
            <label className="label">{tr('Your doctor (FR15.1)')}</label>
            <select className="input" name="doctorRating" defaultValue="">
              <option value="">{tr('Prefer not to say')}</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} of 5
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">{tr('Nursing staff (FR15.1)')}</label>
            <select className="input" name="nurseRating" defaultValue="">
              <option value="">{tr('Prefer not to say')}</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} of 5
                </option>
              ))}
            </select>
          </div>
        </div>

        <button className="btn" type="submit">
          {tr('Submit feedback')}
        </button>
      </form>

      <div className="card">
        <h3>{tr('My previous feedback')}</h3>
        {history.length === 0 ? (
          <Empty>{tr('You have not rated a visit yet.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Date')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Overall')}</th>
                  <th>{tr('Respect')}</th>
                  <th>{tr('Comm.')}</th>
                  <th>{tr('Involv.')}</th>
                  <th>{tr('Respon.')}</th>
                  <th>{tr('Access')}</th>
                  <th>{tr('Comment')}</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td>{fmtDateTime(h.createdAt)}</td>
                    <td>{h.clinic.name}</td>
                    <td>
                      <Stars n={h.overall} />
                    </td>
                    <td>{h.respect}</td>
                    <td>{h.communication}</td>
                    <td>{h.involvement}</td>
                    <td>{h.responsiveness}</td>
                    <td>{h.accessibility}</td>
                    <td className="small">{h.comment ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Shell>
  );
}
