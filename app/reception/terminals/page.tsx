import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { fmtDateTime, todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function TerminalsPage({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['RECEPTIONIST', 'MANAGER', 'ADMIN']);
  const today = todayStr();

  const [terminals, tickets, transfers] = await Promise.all([
    db.terminal.findMany({ include: { clinic: true }, orderBy: [{ clinicId: 'asc' }, { code: 'asc' }] }),
    db.queueTicket.findMany({
      where: { queueDate: today },
      include: { clinic: true, patient: true },
      orderBy: { createdAt: 'asc' }
    }),
    db.terminalTransfer.findMany({
      include: { toTerminal: { include: { clinic: true } }, fromTerminal: { include: { clinic: true } }, movedBy: true },
      orderBy: { createdAt: 'desc' },
      take: 15
    })
  ]);

  const waiting = tickets.filter((t) => t.status === 'WAITING');
  const openTerminals = terminals.filter((t) => t.status === 'OPEN');
  const loadFor = (clinicId: string) =>
    tickets.filter((t) => t.clinicId === clinicId && ['WAITING', 'CALLED', 'SERVING'].includes(t.status)).length;

  // FR4.4 inter-terminal transfer metrics
  const pairs = new Map<string, number>();
  for (const t of transfers) {
    const key = `${t.fromTerminal?.clinic.name ?? 'Front desk'} → ${t.toTerminal.clinic.name}`;
    pairs.set(key, (pairs.get(key) ?? 0) + 1);
  }

  return (
    <Shell user={user} active="/reception/terminals">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/reception">{tr('Front desk')}</Link> / {tr('Terminals')}
          </div>
          <h1>{tr('Multi-clinic terminal coordination')}</h1>
          <p>{tr('Process 14.0 · FR4.1 capacity grid, FR4.2 re-routing, FR4.3 status alerts, FR4.4 transfer metrics')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Terminals')} v={terminals.length} d={`${openTerminals.length} open`} />
        <Stat
          k={tr('Closed desks')}
          v={terminals.filter((t) => t.status === 'CLOSED').length}
          d={tr('not accepting patients')}
        />
        <Stat k={tr('Waiting now')} v={waiting.length} d={tr('across all clinics')} />
        <Stat k={tr('Transfers today')} v={transfers.length} d={tr('walk-ins re-routed')} />
      </div>

      {terminals.some((t) => t.status === 'CLOSED') ? (
        <div className="alert warn">
          {terminals
            .filter((t) => t.status === 'CLOSED')
            .map((t) => t.name)
            .join(', ')}{' '}
          {terminals.filter((t) => t.status === 'CLOSED').length > 1 ? 'are' : 'is'} closed. Re-route walk-ins to an
          open desk (FR4.3).
        </div>
      ) : null}

      <div className="card">
        <h3>{tr('Capacity overview grid (FR4.1)')}</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{tr('Terminal')}</th>
                <th>{tr('Clinic')}</th>
                <th>{tr('Floor')}</th>
                <th>{tr('In queue')}</th>
                <th>{tr('Status')}</th>
                <th>{tr('Change status')}</th>
              </tr>
            </thead>
            <tbody>
              {terminals.map((t) => {
                const load = loadFor(t.clinicId);
                return (
                  <tr key={t.id}>
                    <td>
                      <b>{t.code}</b>
                      <div className="small muted">{t.name}</div>
                    </td>
                    <td>{t.clinic.name}</td>
                    <td>{t.clinic.floor}</td>
                    <td>
                      {load} / {t.clinic.dailyCapacity}
                      <div className="small muted">{load >= t.clinic.dailyCapacity * 0.8 ? 'near capacity' : 'within capacity'}</div>
                    </td>
                    <td>
                      <Badge
                        value={t.status === 'OPEN' ? 'PAID' : t.status === 'BUSY' ? 'PENDING' : 'FAILED'}
                        text={t.status}
                      />
                    </td>
                    <td>
                      <div className="split" style={{ gap: 6 }}>
                        {(['OPEN', 'BUSY', 'CLOSED'] as const)
                          .filter((s) => s !== t.status)
                          .map((s) => (
                            <form action="/api/terminal/status" method="post" key={s}>
                              <input type="hidden" name="terminalId" value={t.id} />
                              <input type="hidden" name="status" value={s} />
                              <button className="btn secondary small" type="submit">
                                {s.toLowerCase()}
                              </button>
                            </form>
                          ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3>{tr('Re-route a waiting walk-in (FR4.2)')}</h3>
        <p className="hint">
          Use this when a counter is overloaded. The ticket keeps its number, moves to the chosen clinic and takes the
          next position there.
        </p>
        {waiting.length === 0 ? (
          <Empty>{tr('No waiting tickets to move.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Ticket')}</th>
                  <th>{tr('Patient')}</th>
                  <th>{tr('Current clinic')}</th>
                  <th>{tr('Move to')}</th>
                </tr>
              </thead>
              <tbody>
                {waiting.map((t) => (
                  <tr key={t.id}>
                    <td className="mono">{t.ticketNo}</td>
                    <td>
                      {t.patient.fullName}
                      <div className="small muted">{t.type === 'WALKIN' ? 'Walk-in' : 'Booked online'}</div>
                    </td>
                    <td>{t.clinic.name}</td>
                    <td>
                      <form action="/api/terminal/transfer" method="post" className="split">
                        <input type="hidden" name="ticketId" value={t.id} />
                        <select className="input" name="toTerminalId" style={{ width: 230 }} required>
                          {openTerminals
                            .filter((x) => x.clinicId !== t.clinicId)
                            .map((x) => (
                              <option key={x.id} value={x.id}>
                                {x.clinic.name} — {x.code}
                              </option>
                            ))}
                        </select>
                        <input className="input" name="reason" placeholder={tr('Reason')} style={{ width: 160 }} defaultValue="Counter overloaded" />
                        <button className="btn small" type="submit">
                          {tr('Move')}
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

      <div className="grid g2">
        <div className="card">
          <h3>{tr('Transfer metrics (FR4.4)')}</h3>
          {pairs.size === 0 ? (
            <Empty>{tr('No transfers recorded yet.')}</Empty>
          ) : (
            [...pairs.entries()].map(([k, n]) => (
              <div className="barline" key={k}>
                <span className="muted small">{k}</span>
                <span className="bar">
                  <span style={{ width: Math.min(100, n * 20) + '%' }} />
                </span>
                <span className="n">{n}</span>
              </div>
            ))
          )}
        </div>
        <div className="card">
          <h3>{tr('Recent transfers')}</h3>
          {transfers.length === 0 ? (
            <Empty>{tr('Nothing moved yet.')}</Empty>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <tbody>
                  {transfers.map((t) => (
                    <tr key={t.id}>
                      <td className="small">{fmtDateTime(t.createdAt)}</td>
                      <td className="small">
                        {t.fromTerminal?.clinic.name ?? 'Front desk'} → {t.toTerminal.clinic.name}
                        <div className="muted">{t.reason}</div>
                      </td>
                      <td className="small muted">{t.movedBy.fullName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
