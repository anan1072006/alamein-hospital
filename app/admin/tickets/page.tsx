import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { fmtDateTime, money, todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function AdminTickets({
  searchParams
}: {
  searchParams: { date?: string; ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['ADMIN']);
  const date = searchParams.date ?? '';
  const tickets = await db.queueTicket.findMany({
    where: date ? { queueDate: date } : {},
    include: { clinic: true, patient: true, payment: true, consultation: true },
    orderBy: { createdAt: 'desc' },
    take: 200
  });

  const paid = tickets.filter((t) => t.payment?.status === 'PAID');

  return (
    <Shell user={user} active="/admin/tickets">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Administration / Tickets')}</div>
          <h1>{tr('All queue tickets')}</h1>
          <p>{tr('Every booking and walk-in across all clinics')}</p>
        </div>
        <form action="/admin/tickets" method="get" className="split">
          <input className="input" type="date" name="date" defaultValue={date} />
          <button className="btn secondary small" type="submit">
            {tr('Filter')}
          </button>
        </form>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Tickets')} v={tickets.length} d={date || 'all dates'} />
        <Stat k={tr('Walk-ins')} v={tickets.filter((t) => t.type === 'WALKIN').length} d={tr('registered at reception')} />
        <Stat k={tr('Completed')} v={tickets.filter((t) => t.status === 'COMPLETED').length} d={tr('visits closed')} />
        <Stat k={tr('Collected')} v={money(paid.reduce((s, t) => s + (t.payment?.amount ?? 0), 0))} d={`${paid.length} paid`} />
      </div>

      <div className="card">
        {tickets.length === 0 ? (
          <Empty>{tr('No tickets for this filter.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Ticket')}</th>
                  <th>{tr('Date')}</th>
                  <th>{tr('Patient')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Type')}</th>
                  <th>{tr('Status')}</th>
                  <th>{tr('Payment')}</th>
                  <th>{tr('Summary')}</th>
                  <th>{tr('Created')}</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id}>
                    <td className="mono">{t.ticketNo}</td>
                    <td className="small">{t.queueDate}</td>
                    <td className="small">{t.patient.fullName}</td>
                    <td className="small">{t.clinic.name}</td>
                    <td>
                      <Badge value={t.type === 'WALKIN' ? 'PENDING' : 'BOOKED'} text={t.type === 'WALKIN' ? tr('Walk-in') : tr('Booked')} />
                    </td>
                    <td>
                      <Badge value={t.status} />
                    </td>
                    <td>{t.payment ? <Badge value={t.payment.status} /> : '—'}</td>
                    <td className="small">{t.consultation ? 'yes' : '—'}</td>
                    <td className="small">{fmtDateTime(t.createdAt)}</td>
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
