import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge } from '@/components/ui';
import { fmtDateTime, money, slotsFor, todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function TicketPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['PATIENT']);
  const ticket = await db.queueTicket.findUnique({
    where: { id: params.id },
    include: { clinic: true, payment: true, consultation: true, changes: { orderBy: { createdAt: 'desc' } } }
  });
  if (!ticket || ticket.patientId !== user.id) notFound();

  // Process 3.6 / 6.0: the live position is recomputed from the queue, not from the stored copy.
  const ahead = await db.queueTicket.count({
    where: {
      clinicId: ticket.clinicId,
      queueDate: ticket.queueDate,
      status: { in: ['WAITING', 'CALLED', 'SERVING'] },
      createdAt: { lt: ticket.createdAt }
    }
  });
  const livePosition = ticket.status === 'COMPLETED' || ticket.status === 'CANCELLED' ? 0 : ahead + 1;
  const nowServing = await db.queueTicket.findFirst({
    where: { clinicId: ticket.clinicId, queueDate: ticket.queueDate, status: { in: ['CALLED', 'SERVING'] } },
    orderBy: { calledAt: 'asc' }
  });

  return (
    <Shell user={user} active="/patient">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/patient">{tr('Patient portal')}</Link> / {tr('Ticket')}
          </div>
          <h1>{ticket.clinic.name}</h1>
          <p>
            {ticket.queueDate} · {ticket.appointmentAt ?? 'walk-in'} · {ticket.clinic.department}
          </p>
        </div>
        <Badge value={ticket.status} />
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="ticket" style={{ marginBottom: 16 }}>
        <div>
          <div className="small muted">{tr('Ticket number')}</div>
          <div className="no">{ticket.ticketNo}</div>
          <div className="meta">
            {ticket.type === 'WALKIN' ? 'Walk-in ticket' : 'Online booking'} · booked {fmtDateTime(ticket.createdAt)}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="small muted">{livePosition > 0 ? 'Your position' : 'Queue closed'}</div>
          <div className="pos">{livePosition > 0 ? livePosition : '—'}</div>
          <div className="meta">
            {nowServing ? `Now serving ${nowServing.ticketNo}` : 'No patient called yet'}
          </div>
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <h3>{tr('Visit status')}</h3>
          <table className="table">
            <tbody>
              <tr>
                <td className="muted">{tr('Checked in')}</td>
                <td>{ticket.checkedIn ? 'Yes, confirmed at the desk' : 'Not yet'}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Called at')}</td>
                <td>{fmtDateTime(ticket.calledAt)}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Completed at')}</td>
                <td>{fmtDateTime(ticket.completedAt)}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Consultation fee')}</td>
                <td>{money(ticket.clinic.fee)}</td>
              </tr>
            </tbody>
          </table>

          {ticket.status === 'WAITING' && !ticket.checkedIn ? (
            <form action="/api/queue/checkin" method="post" style={{ marginTop: 12 }}>
              <input type="hidden" name="ticketId" value={ticket.id} />
              <button className="btn secondary small" type="submit">
                {tr('Remote check-in (process 3.5)')}
              </button>
            </form>
          ) : null}

          {ticket.consultation ? (
            <>
              <div className="divider" />
              <h3>{tr('Consultation summary')}</h3>
              <p className="small">{ticket.consultation.summary}</p>
              {ticket.consultation.diagnosis ? (
                <p className="small muted">Diagnosis: {ticket.consultation.diagnosis}</p>
              ) : null}
              {ticket.consultation.followUp ? (
                <p className="small muted">Follow-up: {ticket.consultation.followUp}</p>
              ) : null}
            </>
          ) : null}
        </div>

        <div className="card">
          <h3>{tr('Payment')}</h3>
          {ticket.payment ? (
            <>
              <table className="table">
                <tbody>
                  <tr>
                    <td className="muted">{tr('Reference')}</td>
                    <td className="mono">{ticket.payment.reference}</td>
                  </tr>
                  <tr>
                    <td className="muted">{tr('Amount')}</td>
                    <td>{money(ticket.payment.amount)}</td>
                  </tr>
                  <tr>
                    <td className="muted">{tr('Method')}</td>
                    <td>{ticket.payment.method === 'ONLINE' ? 'Online card' : 'Cash at reception'}</td>
                  </tr>
                  <tr>
                    <td className="muted">{tr('Status')}</td>
                    <td>
                      <Badge value={ticket.payment.status} />
                    </td>
                  </tr>
                  <tr>
                    <td className="muted">{tr('Paid at')}</td>
                    <td>{fmtDateTime(ticket.payment.paidAt)}</td>
                  </tr>
                </tbody>
              </table>
              {ticket.payment.status === 'PENDING' && ticket.payment.method === 'ONLINE' ? (
                <Link className="btn" style={{ marginTop: 12 }} href={`/patient/pay/${ticket.id}`}>
                  Pay {money(ticket.payment.amount)} online
                </Link>
              ) : null}
            </>
          ) : (
            <p className="muted small">{tr('No payment attached to this ticket.')}</p>
          )}
        </div>
      </div>

      <p className="small muted" style={{ marginTop: 16 }}>
        <Link href="/patient/feedback">{tr('Rate this visit')}</Link> once it is completed, or{' '}
        <Link href="/patient/complaints">{tr('file a complaint')}</Link> if something went wrong.
      </p>

      {['WAITING', 'CALLED'].includes(ticket.status) ? (
        <div className="card">
          <h3>{tr('Change this booking (FR14)')}</h3>
          <p className="hint">{tr('Move the visit to another free slot, or cancel it. Cancelling a paid ticket marks the payment for refund.')}</p>
          <div className="grid g2">
            <form action="/api/tickets/reschedule" method="post">
              <input type="hidden" name="ticketId" value={ticket.id} />
              <div className="field">
                <label className="label">{tr('New date')}</label>
                <input className="input" type="date" name="date" defaultValue={ticket.queueDate} min={todayStr()} required />
              </div>
              <div className="field">
                <label className="label">{tr('New slot')}</label>
                <select className="input" name="slot" required defaultValue={ticket.appointmentAt ?? ''}>
                  {slotsFor(ticket.clinic).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <button className="btn" type="submit">
                {tr('Reschedule')}
              </button>
            </form>
            <div>
              <label className="label">{tr('Cancel')}</label>
              <p className="small muted">{tr('This frees the slot for somebody else.')}</p>
              <form action="/api/tickets/cancel" method="post">
                <input type="hidden" name="ticketId" value={ticket.id} />
                <input type="hidden" name="back" value={`/patient/tickets/${ticket.id}`} />
                <button className="btn danger small" type="submit">
                  {tr('Cancel this ticket')}
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      {ticket.changes.length > 0 ? (
        <div className="card">
          <h3>{tr('Booking history')}</h3>
          <table className="table">
            <tbody>
              {ticket.changes.map((c) => (
                <tr key={c.id}>
                  <td className="small">{fmtDateTime(c.createdAt)}</td>
                  <td>
                    <Badge value={c.kind === 'CANCEL' ? 'CANCELLED' : 'BOOKED'} text={c.kind} />
                  </td>
                  <td className="small muted">
                    {c.kind === 'RESCHEDULE'
                      ? `${c.fromDate} ${c.fromSlot ?? ''} → ${c.toDate} ${c.toSlot ?? ''}`
                      : `was ${c.fromDate} ${c.fromSlot ?? ''}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </Shell>
  );
}
