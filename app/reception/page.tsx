import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Stat, Empty } from '@/components/ui';
import { money, todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function ReceptionPage({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['RECEPTIONIST']);
  const today = todayStr();

  const [tickets, pendingCash, paidToday] = await Promise.all([
    db.queueTicket.findMany({
      where: { queueDate: today },
      include: { clinic: true, payment: true, patient: true },
      orderBy: { createdAt: 'asc' }
    }),
    db.payment.findMany({
      where: { method: 'CASH', status: 'PENDING' },
      include: { ticket: { include: { clinic: true, patient: true } } },
      orderBy: { createdAt: 'asc' },
      take: 20
    }),
    db.payment.aggregate({
      where: { status: 'PAID', paidAt: { gte: new Date(Date.now() - 24 * 3600 * 1000) } },
      _sum: { amount: true },
      _count: { _all: true }
    })
  ]);

  const walkins = tickets.filter((t) => t.type === 'WALKIN');
  const waiting = tickets.filter((t) => t.status === 'WAITING');

  const byClinic = new Map<string, { name: string; waiting: number; total: number }>();
  for (const t of tickets) {
    const entry = byClinic.get(t.clinicId) ?? { name: t.clinic.name, waiting: 0, total: 0 };
    entry.total += 1;
    if (t.status === 'WAITING') entry.waiting += 1;
    byClinic.set(t.clinicId, entry);
  }

  return (
    <Shell user={user} active="/reception">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Front desk')}</div>
          <h1>{tr('Reception desk')}</h1>
          <p>
            {today} · Process 4.0 Manage Walk-in Registrations and 13.0 Receptionist Workflow Automation
          </p>
        </div>
        <div className="split">
          <Link className="btn secondary" href="/reception/queue">
            {tr('Queue board')}
          </Link>
          <Link className="btn" href="/reception/walkin">
            {tr('Register a walk-in')}
          </Link>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Tickets today')} v={tickets.length} d={`${walkins.length} walk-ins`} />
        <Stat k={tr('Waiting now')} v={waiting.length} d={tr('in all clinics')} />
        <Stat k={tr('Cash to collect')} v={pendingCash.length} d={tr('pending at the desk')} />
        <Stat k={tr('Collected (24h)')} v={money(paidToday._sum.amount ?? 0)} d={`${paidToday._count._all} payments`} />
      </div>

      <div className="grid g2">
        <div className="card">
          <h3>{tr('Queue load by clinic')}</h3>
          {byClinic.size === 0 ? (
            <Empty>{tr('No tickets today yet.')}</Empty>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>{tr('Clinic')}</th>
                    <th>{tr('Waiting')}</th>
                    <th>{tr('Total')}</th>
                  </tr>
                </thead>
                <tbody>
                  {[...byClinic.values()].map((c) => (
                    <tr key={c.name}>
                      <td>{c.name}</td>
                      <td>{c.waiting}</td>
                      <td>{c.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h3>{tr('Cash waiting to be collected')}</h3>
          {pendingCash.length === 0 ? (
            <Empty>{tr('Nothing pending. All walk-in fees are collected.')}</Empty>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>{tr('Ticket')}</th>
                    <th>{tr('Patient')}</th>
                    <th>{tr('Amount')}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {pendingCash.map((p) => (
                    <tr key={p.id}>
                      <td className="mono">{p.ticket.ticketNo}</td>
                      <td>
                        {p.ticket.patient.fullName}
                        <div className="small muted">{p.ticket.clinic.name}</div>
                      </td>
                      <td>{money(p.amount)}</td>
                      <td>
                        <form action="/api/payments/cash" method="post">
                          <input type="hidden" name="paymentId" value={p.id} />
                          <button className="btn small" type="submit">
                            {tr('Collect')}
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
      </div>

      <div className="card">
        <h3>{tr("Today's tickets")}</h3>
        {tickets.length === 0 ? (
          <Empty>{tr('No tickets yet today.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>{tr('Ticket')}</th>
                  <th>{tr('Patient')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Slot')}</th>
                  <th>{tr('Type')}</th>
                  <th>{tr('Status')}</th>
                  <th>{tr('Payment')}</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t, i) => (
                  <tr key={t.id}>
                    <td>{i + 1}</td>
                    <td className="mono">{t.ticketNo}</td>
                    <td>
                      {t.patient.fullName}
                      <div className="small muted">{t.patient.phone}</div>
                    </td>
                    <td>{t.clinic.name}</td>
                    <td>{t.appointmentAt ?? '—'}</td>
                    <td>
                      <Badge value={t.type === 'WALKIN' ? 'PENDING' : 'BOOKED'} text={t.type === 'WALKIN' ? 'Walk-in' : 'Booked'} />
                    </td>
                    <td>
                      <Badge value={t.status} />
                    </td>
                    <td>{t.payment ? <Badge value={t.payment.status} /> : '—'}</td>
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
