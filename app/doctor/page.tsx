import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { fmtTime, todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function DoctorQueue({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['DOCTOR', 'NURSE']);
  const date = todayStr();

  const clinics = await db.clinic.findMany({
    where: user.clinicId ? { id: user.clinicId } : {},
    orderBy: { name: 'asc' }
  });
  const clinicIds = clinics.map((c) => c.id);

  const tickets = await db.queueTicket.findMany({
    where: { queueDate: date, clinicId: { in: clinicIds } },
    include: { patient: true, consultation: true, payment: true },
    orderBy: { createdAt: 'asc' }
  });

  const active = tickets.filter((t) => ['WAITING', 'CALLED', 'SERVING'].includes(t.status));
  const completed = tickets.filter((t) => t.status === 'COMPLETED');
  const next = active.find((t) => t.status === 'WAITING');

  return (
    <Shell user={user} active="/doctor">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Clinic')}</div>
          <h1>{clinics[0]?.name ?? 'My clinic'}</h1>
          <p>{tr('Process 6.0 Manage Clinic Attendance · FR21.2 chronological queue')}</p>
        </div>
        {next ? (
          <form action="/api/tickets/status" method="post">
            <input type="hidden" name="ticketId" value={next.id} />
            <input type="hidden" name="status" value="CALLED" />
            <input type="hidden" name="back" value="/doctor" />
            <button className="btn" type="submit">
              Call next patient ({next.ticketNo})
            </button>
          </form>
        ) : null}
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('In queue')} v={active.length} d={date} />
        <Stat k={tr('Seen today')} v={completed.length} d={tr('completed visits')} />
        <Stat k={tr('Summaries written')} v={tickets.filter((t) => t.consultation).length} d={tr('consultation records')} />
        <Stat
          k={tr('Unpaid')}
          v={tickets.filter((t) => t.payment && t.payment.status !== 'PAID').length}
          d={tr('patients to send to the desk')}
        />
      </div>

      <div className="card">
        <h3>{tr('My queue today')}</h3>
        {tickets.length === 0 ? (
          <Empty>{tr('No patients booked for today.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Pos')}</th>
                  <th>{tr('Ticket')}</th>
                  <th>{tr('Patient')}</th>
                  <th>{tr('Slot')}</th>
                  <th>{tr('Status')}</th>
                  <th>{tr('Payment')}</th>
                  <th>{tr('Called')}</th>
                  <th>{tr('Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t, i) => (
                  <tr key={t.id}>
                    <td>{i + 1}</td>
                    <td className="mono">{t.ticketNo}</td>
                    <td>
                      {t.patient.fullName}
                      <div className="small muted">
                        {t.patient.city} · {t.patient.phone}
                      </div>
                    </td>
                    <td>{t.appointmentAt ?? 'walk-in'}</td>
                    <td>
                      <Badge value={t.status} />
                    </td>
                    <td>{t.payment ? <Badge value={t.payment.status} /> : '—'}</td>
                    <td className="small">{fmtTime(t.calledAt)}</td>
                    <td>
                      <div className="split" style={{ gap: 6 }}>
                        {t.status === 'CALLED' ? (
                          <form action="/api/tickets/status" method="post">
                            <input type="hidden" name="ticketId" value={t.id} />
                            <input type="hidden" name="status" value="SERVING" />
                            <input type="hidden" name="back" value="/doctor" />
                            <button className="btn secondary small" type="submit">
                              {tr('Start')}
                            </button>
                          </form>
                        ) : null}
                        <Link className="btn small" href={`/doctor/tickets/${t.id}`}>
                          {t.consultation ? 'Open note' : 'Consult'}
                        </Link>
                      </div>
                    </td>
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
