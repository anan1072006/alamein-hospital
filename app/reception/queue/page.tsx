import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty } from '@/components/ui';
import { fmtTime, todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function QueueBoard({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['RECEPTIONIST']);
  const date = todayStr();

  const clinics = await db.clinic.findMany({ orderBy: { name: 'asc' } });
  const tickets = await db.queueTicket.findMany({
    where: { queueDate: date },
    include: { patient: true, payment: true },
    orderBy: { createdAt: 'asc' }
  });

  return (
    <Shell user={user} active="/reception/queue">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/reception">{tr('Front desk')}</Link> / {tr('Queue board')}
          </div>
          <h1>{tr('Queue board')}</h1>
          <p>{tr('Process 6.0 Manage Clinic Attendance and Patient Presence · FR21.2 chronological order')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      {clinics.map((clinic) => {
        const rows = tickets.filter((t) => t.clinicId === clinic.id);
        const active = rows.filter((t) => ['WAITING', 'CALLED', 'SERVING'].includes(t.status));
        const next = active.find((t) => t.status === 'WAITING');
        return (
          <div className="card" key={clinic.id}>
            <div className="split" style={{ marginBottom: 10 }}>
              <h3 style={{ margin: 0 }}>{clinic.name}</h3>
              <span className="small muted">
                {active.length} {tr('in queue')} · {rows.length} {tr('today')} · {tr('capacity')} {clinic.dailyCapacity}
              </span>
              {next ? (
                <form action="/api/tickets/status" method="post" className="right">
                  <input type="hidden" name="ticketId" value={next.id} />
                  <input type="hidden" name="status" value="CALLED" />
                  <input type="hidden" name="back" value="/reception/queue" />
                  <button className="btn small" type="submit">
                    {tr('Call')} {next.ticketNo}
                  </button>
                </form>
              ) : null}
            </div>

            {rows.length === 0 ? (
              <Empty>{tr('No tickets for this clinic today.')}</Empty>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>{tr('Pos')}</th>
                      <th>{tr('Ticket')}</th>
                      <th>{tr('Patient')}</th>
                      <th>{tr('Slot')}</th>
                      <th>{tr('Type')}</th>
                      <th>{tr('Status')}</th>
                      <th>{tr('Called')}</th>
                      <th>{tr('Payment')}</th>
                      <th>{tr('Actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((t, i) => (
                      <tr key={t.id}>
                        <td>{i + 1}</td>
                        <td className="mono">{t.ticketNo}</td>
                        <td>
                          {t.patient.fullName}
                          <div className="small muted">
                            {t.patient.phone} {t.checkedIn ? ' · ' + tr('checked in') : ''}
                          </div>
                        </td>
                        <td>{t.appointmentAt ?? '—'}</td>
                        <td>
                          <Badge
                            value={t.type === 'WALKIN' ? 'PENDING' : 'BOOKED'}
                            text={t.type === 'WALKIN' ? tr('Walk-in') : tr('Booked')}
                          />
                        </td>
                        <td>
                          <Badge value={t.status} />
                        </td>
                        <td className="small">{fmtTime(t.calledAt)}</td>
                        <td>{t.payment ? <Badge value={t.payment.status} /> : '—'}</td>
                        <td>
                          <div className="split" style={{ gap: 6 }}>
                            {t.status === 'WAITING' ? (
                              <form action="/api/tickets/status" method="post">
                                <input type="hidden" name="ticketId" value={t.id} />
                                <input type="hidden" name="status" value="CALLED" />
                                <input type="hidden" name="back" value="/reception/queue" />
                                <button className="btn secondary small" type="submit">
                                  {tr('Call')}
                                </button>
                              </form>
                            ) : null}
                            {['CALLED', 'SERVING'].includes(t.status) ? (
                              <form action="/api/tickets/status" method="post">
                                <input type="hidden" name="ticketId" value={t.id} />
                                <input type="hidden" name="status" value="COMPLETED" />
                                <input type="hidden" name="back" value="/reception/queue" />
                                <button className="btn small" type="submit">
                                  {tr('Complete')}
                                </button>
                              </form>
                            ) : null}
                            {t.status === 'WAITING' ? (
                              <form action="/api/tickets/status" method="post">
                                <input type="hidden" name="ticketId" value={t.id} />
                                <input type="hidden" name="status" value="CANCELLED" />
                                <input type="hidden" name="back" value="/reception/queue" />
                                <button className="btn secondary small" type="submit">
                                  {tr('Cancel')}
                                </button>
                              </form>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </Shell>
  );
}
