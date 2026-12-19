import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge } from '@/components/ui';
import { fmtDateTime, money } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function DoctorTicket({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['DOCTOR', 'NURSE']);
  const ticket = await db.queueTicket.findUnique({
    where: { id: params.id },
    include: { patient: true, clinic: true, payment: true, consultation: true }
  });
  if (!ticket) notFound();

  const history = await db.queueTicket.findMany({
    where: { patientId: ticket.patientId, status: 'COMPLETED', id: { not: ticket.id } },
    include: { clinic: true, consultation: true },
    orderBy: { completedAt: 'desc' },
    take: 5
  });

  return (
    <Shell user={user} active="/doctor">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/doctor">{tr('My queue')}</Link> / {ticket.ticketNo}
          </div>
          <h1>{ticket.patient.fullName}</h1>
          <p>
            {ticket.clinic.name} · {ticket.queueDate} · {ticket.appointmentAt ?? 'walk-in'} ·{' '}
            {ticket.patient.city}
          </p>
        </div>
        <Badge value={ticket.status} />
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g2">
        <div className="card">
          <h3>{tr('Visit')}</h3>
          <table className="table">
            <tbody>
              <tr>
                <td className="muted">{tr('Ticket')}</td>
                <td className="mono">{ticket.ticketNo}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Phone')}</td>
                <td>{ticket.patient.phone}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Checked in')}</td>
                <td>{ticket.checkedIn ? 'Yes' : 'No'}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Called at')}</td>
                <td>{fmtDateTime(ticket.calledAt)}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Fee')}</td>
                <td>
                  {money(ticket.clinic.fee)} · <Badge value={ticket.payment?.status ?? 'PENDING'} />
                </td>
              </tr>
            </tbody>
          </table>

          <div className="divider" />
          <h3>{tr('Queue actions')}</h3>
          <div className="split">
            {ticket.status === 'WAITING' ? (
              <form action="/api/tickets/status" method="post">
                <input type="hidden" name="ticketId" value={ticket.id} />
                <input type="hidden" name="status" value="CALLED" />
                <input type="hidden" name="back" value={`/doctor/tickets/${ticket.id}`} />
                <button className="btn secondary small" type="submit">
                  {tr('Call in')}
                </button>
              </form>
            ) : null}
            {ticket.status !== 'COMPLETED' ? (
              <form action="/api/tickets/status" method="post">
                <input type="hidden" name="ticketId" value={ticket.id} />
                <input type="hidden" name="status" value="COMPLETED" />
                <input type="hidden" name="back" value={`/doctor/tickets/${ticket.id}`} />
                <button className="btn small" type="submit">
                  {tr('Mark visit completed')}
                </button>
              </form>
            ) : null}
          </div>
        </div>

        <div className="card">
          <h3>{tr('Consultation summary (process 12.0, US-19)')}</h3>
          <form action="/api/consultations" method="post">
            <input type="hidden" name="ticketId" value={ticket.id} />
            <div className="field">
              <label className="label">{tr('Summary')}</label>
              <textarea
                className="input"
                name="summary"
                required
                minLength={10}
                defaultValue={ticket.consultation?.summary ?? ''}
                placeholder={tr('Findings, vitals, examination and what was agreed with the patient.')}
              />
            </div>
            <div className="field">
              <label className="label">{tr('Diagnosis')}</label>
              <input className="input" name="diagnosis" defaultValue={ticket.consultation?.diagnosis ?? ''} />
            </div>
            <div className="field">
              <label className="label">{tr('Follow-up')}</label>
              <input
                className="input"
                name="followUp"
                defaultValue={ticket.consultation?.followUp ?? ''}
                placeholder={tr('Review in 3 months, or sooner if symptoms worsen')}
              />
            </div>
            <button className="btn" type="submit">
              {ticket.consultation ? 'Update summary' : 'Save summary'}
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <h3>{tr('Previous visits')}</h3>
        {history.length === 0 ? (
          <p className="muted small">{tr('First visit for this patient.')}</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Date')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Summary')}</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td>{h.queueDate}</td>
                    <td>{h.clinic.name}</td>
                    <td className="small">{h.consultation?.summary ?? 'No summary recorded.'}</td>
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
