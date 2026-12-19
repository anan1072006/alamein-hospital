import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { fmtDateTime, money } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function CashDesk({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['RECEPTIONIST']);

  const [pending, recent, totals] = await Promise.all([
    db.payment.findMany({
      where: { status: { in: ['PENDING', 'FAILED'] } },
      include: { ticket: { include: { clinic: true, patient: true } } },
      orderBy: { createdAt: 'asc' },
      take: 30
    }),
    db.payment.findMany({
      where: { status: 'PAID' },
      include: { ticket: { include: { clinic: true, patient: true } }, recordedBy: true },
      orderBy: { paidAt: 'desc' },
      take: 15
    }),
    db.payment.groupBy({ by: ['method'], where: { status: 'PAID' }, _sum: { amount: true }, _count: { _all: true } })
  ]);

  const cash = totals.find((t) => t.method === 'CASH');
  const online = totals.find((t) => t.method === 'ONLINE');

  return (
    <Shell user={user} active="/reception/payments">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/reception">{tr('Front desk')}</Link> / {tr('Cash desk')}
          </div>
          <h1>{tr('Cash desk')}</h1>
          <p>{tr('Process 5.0 Manage Payment Transactions · step 5.4 Process Reception Cash')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g3" style={{ marginBottom: 16 }}>
        <Stat k={tr('Cash collected')} v={money(cash?._sum.amount ?? 0)} d={`${cash?._count._all ?? 0} cash payments`} />
        <Stat k={tr('Online collected')} v={money(online?._sum.amount ?? 0)} d={`${online?._count._all ?? 0} card payments`} />
        <Stat k={tr('Awaiting collection')} v={pending.length} d={tr('pending or failed')} />
      </div>

      <div className="card">
        <h3>{tr('Awaiting payment')}</h3>
        {pending.length === 0 ? (
          <Empty>{tr('Every ticket is settled.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Reference')}</th>
                  <th>{tr('Ticket')}</th>
                  <th>{tr('Patient')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Method')}</th>
                  <th>{tr('Amount')}</th>
                  <th>{tr('Status')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {pending.map((p) => (
                  <tr key={p.id}>
                    <td className="mono">{p.reference}</td>
                    <td className="mono">{p.ticket.ticketNo}</td>
                    <td>{p.ticket.patient.fullName}</td>
                    <td>{p.ticket.clinic.name}</td>
                    <td>{p.method === 'CASH' ? 'Cash' : 'Online card'}</td>
                    <td>{money(p.amount)}</td>
                    <td>
                      <Badge value={p.status} />
                    </td>
                    <td>
                      <form action="/api/payments/cash" method="post">
                        <input type="hidden" name="paymentId" value={p.id} />
                        <input type="hidden" name="back" value="/reception/payments" />
                        <button className="btn small" type="submit">
                          {tr('Record cash')}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h3>{tr('Recent receipts')}</h3>
        {recent.length === 0 ? (
          <Empty>{tr('No payments recorded yet.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Reference')}</th>
                  <th>{tr('Ticket')}</th>
                  <th>{tr('Patient')}</th>
                  <th>{tr('Method')}</th>
                  <th>{tr('Amount')}</th>
                  <th>{tr('Paid at')}</th>
                  <th>{tr('Recorded by')}</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((p) => (
                  <tr key={p.id}>
                    <td className="mono">{p.reference}</td>
                    <td className="mono">{p.ticket.ticketNo}</td>
                    <td>{p.ticket.patient.fullName}</td>
                    <td>{p.method === 'CASH' ? 'Cash' : `Card •••• ${p.cardLast4 ?? '----'}`}</td>
                    <td>{money(p.amount)}</td>
                    <td className="small">{fmtDateTime(p.paidAt)}</td>
                    <td className="small">{p.recordedBy?.fullName ?? 'Gateway'}</td>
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
