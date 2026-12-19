import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Stat } from '@/components/ui';
import { money, todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function ShiftReport({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['RECEPTIONIST', 'MANAGER', 'ADMIN']);
  const date = todayStr();

  const tickets = await db.queueTicket.findMany({
    where: { queueDate: date },
    include: { clinic: true, payment: true },
    orderBy: { createdAt: 'asc' }
  });
  const walkins = await db.user.count({ where: { email: { startsWith: 'walkin.' } } });
  const transfers = await db.terminalTransfer.count();

  const byHour = new Map<string, number>();
  for (const t of tickets) {
    const hour = new Date(t.createdAt.getTime() + 2 * 3600 * 1000).toISOString().slice(11, 13);
    byHour.set(hour, (byHour.get(hour) ?? 0) + 1);
  }
  const completed = tickets.filter((t) => t.status === 'COMPLETED' && t.completedAt);
  const avgMinutes =
    completed.length === 0
      ? 0
      : Math.round(
          completed.reduce((s, t) => s + (t.completedAt!.getTime() - t.createdAt.getTime()) / 60000, 0) /
            completed.length
        );

  return (
    <Shell user={user} active="/reception/report">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/reception">{tr('Front desk')}</Link> / {tr('Shift report')}
          </div>
          <h1>{tr('End-of-shift report')}</h1>
          <p>{tr('operational efficiency')} · {date}</p>
        </div>
        <div className="split">
          <a className="btn secondary small" href="/api/export?report=shift&format=csv">
            {tr('Download CSV')}
          </a>
          <a className="btn small" href="/api/export?report=shift&format=xlsx">
            {tr('Download Excel')}
          </a>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Tickets handled')} v={tickets.length} d={date} />
        <Stat k={tr('Walk-in profiles created')} v={walkins} d={tr('all time')} />
        <Stat k={tr('Average visit')} v={avgMinutes + ' min'} d={tr('from booking to completion')} />
        <Stat k={tr('Terminal transfers')} v={transfers} d={tr('re-routed walk-ins')} />
      </div>

      <div className="grid g2">
        <div className="card">
          <h3>{tr('Arrivals by hour')}</h3>
          {[...byHour.entries()]
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([hour, n]) => (
              <div className="barline" key={hour}>
                <span className="muted">{hour}:00</span>
                <span className="bar">
                  <span style={{ width: Math.min(100, n * 20) + '%' }} />
                </span>
                <span className="n">{n}</span>
              </div>
            ))}
        </div>
        <div className="card">
          <h3>{tr('Per clinic')}</h3>
          <table className="table">
            <thead>
              <tr>
                <th>{tr('Clinic')}</th>
                <th>{tr('Tickets')}</th>
                <th>{tr('Walk-ins')}</th>
                <th>{tr('Collected')}</th>
              </tr>
            </thead>
            <tbody>
              {[...new Set(tickets.map((t) => t.clinic.name))].map((name) => {
                const set = tickets.filter((t) => t.clinic.name === name);
                return (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>{set.length}</td>
                    <td>{set.filter((t) => t.type === 'WALKIN').length}</td>
                    <td>{money(set.filter((t) => t.payment?.status === 'PAID').reduce((s, t) => s + (t.payment?.amount ?? 0), 0))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Shell>
  );
}
