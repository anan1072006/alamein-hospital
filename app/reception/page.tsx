import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Stat, Empty } from '@/components/ui';
import { money, todayStr } from '@/lib/utils';
import { getLocale, i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function ReceptionPage({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const locale = getLocale();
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

  const byClinic = new Map<string, { name: string; code: string; waiting: number; total: number; serving: string | null }>();
  for (const t of tickets) {
    const entry = byClinic.get(t.clinicId) ?? {
      name: t.clinic.name,
      code: t.clinic.code,
      waiting: 0,
      total: 0,
      serving: null
    };
    entry.total += 1;
    if (t.status === 'WAITING') entry.waiting += 1;
    if (['CALLED', 'SERVING'].includes(t.status) && !entry.serving) entry.serving = t.ticketNo;
    byClinic.set(t.clinicId, entry);
  }

  const lastTicket = tickets[tickets.length - 1];
  const todayLabel = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date());

  return (
    <Shell user={user} active="/reception">
      <div className="page-head">
        <div>
          <div className="eyebrow">{tr('nav.group.reception')}</div>
          <h1>{tr('Reception desk')}</h1>
          <p>{tr('Book visits, collect payments and keep every clinic moving.')}</p>
        </div>
        <div className="split">
          <span className="badge ok">{todayLabel}</span>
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
        <Stat k={tr('Tickets today')} v={tickets.length} d={`${walkins.length} ${tr('home.walkins')}`} />
        <Stat k={tr('Waiting now')} v={waiting.length} d={tr('in all clinics')} />
        <Stat k={tr('Cash to collect')} v={pendingCash.length} d={tr('pending at the desk')} />
        <Stat k={tr('Collected (24h)')} v={money(paidToday._sum.amount ?? 0)} d={`${paidToday._count._all} ${tr('home.payments')}`} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 16 }}>
        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="split" style={{ marginBottom: 8 }}>
            <h3 style={{ margin: 0 }}>{tr('Department monitor')}</h3>
            <span className="right badge ok">{tr('Live')}</span>
          </div>
          {byClinic.size === 0 ? (
            <Empty>{tr('No tickets today yet.')}</Empty>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {[...byClinic.entries()].map(([id, c]) => (
                <div
                  key={id}
                  style={{ border: '1px solid var(--line)', borderRadius: 12, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 12 }}
                >
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <b style={{ display: 'block', fontSize: 13, fontWeight: 650 }}>{c.name}</b>
                    <span className="small muted">
                      {c.code} · {c.waiting} {tr('Waiting')}
                    </span>
                  </span>
                  <span className="mono" style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>
                    {c.serving ?? '—'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
          <div className="hero-card">
            <div style={{ flex: 1 }}>
              <div className="hero-eyebrow">
                <i />
                {tr('Collected (24h)')}
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.9px', marginTop: 6 }}>
                {money(paidToday._sum.amount ?? 0)}
              </div>
              <div className="hero-sub" style={{ marginTop: 2 }}>
                {paidToday._count._all} {tr('home.payments')} · {tr('Cash to collect')}: {pendingCash.length}
              </div>
            </div>
            <Link className="btn" href="/reception/payments">
              {tr('Reconcile drawer')}
            </Link>
          </div>

          {lastTicket ? (
            <div className="notice">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <circle cx="8" cy="8" r="6" />
                <path d="M5.4 8.2l1.8 1.8 3.4-3.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>
                <b>
                  {tr('Last ticket')}: {lastTicket.ticketNo}
                </b>{' '}
                · {lastTicket.patient.fullName} · {lastTicket.clinic.name}
              </span>
            </div>
          ) : null}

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
                    {pendingCash.slice(0, 6).map((p) => (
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
      </div>

      <div className="card">
        <div className="split" style={{ marginBottom: 10 }}>
          <h3 style={{ margin: 0 }}>{tr("Today's tickets")}</h3>
          <Link className="right small" href="/reception/queue">
            {tr('Queue board')} →
          </Link>
        </div>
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

      <div className="page-foot">
        <span>© 2026 {tr('app.name')} · Patient Care Center</span>
        <span className="trust">{tr('auth.secureNote')}</span>
      </div>
    </Shell>
  );
}
