import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge } from '@/components/ui';
import { money, slotsFor, todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function BookPage({
  searchParams
}: {
  searchParams: { clinic?: string; date?: string; ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['PATIENT']);
  const clinics = await db.clinic.findMany({ orderBy: { name: 'asc' } });
  const date = searchParams.date ?? todayStr();
  const selected = clinics.find((c) => c.id === searchParams.clinic) ?? null;

  // Process 3.1 Retrieve Available Clinic Slots: capacity and slot occupancy for the chosen day.
  const bookedCounts = await db.queueTicket.groupBy({
    by: ['clinicId'],
    where: { queueDate: date, status: { not: 'CANCELLED' } },
    _count: { _all: true }
  });
  const countFor = (id: string) => bookedCounts.find((b) => b.clinicId === id)?._count._all ?? 0;

  const takenSlots = selected
    ? new Set(
        (
          await db.queueTicket.findMany({
            where: { clinicId: selected.id, queueDate: date, status: { not: 'CANCELLED' } },
            select: { appointmentAt: true }
          })
        )
          .map((t) => t.appointmentAt)
          .filter(Boolean) as string[]
      )
    : new Set<string>();

  const slots = selected ? slotsFor(selected) : [];

  return (
    <Shell user={user} active="/patient/book">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/patient">{tr('Patient portal')}</Link> / {tr('Book')}
          </div>
          <h1>{tr('Book a queue slot')}</h1>
          <p>{tr('Process 3.0 Manage Queue Booking · FR13.1–FR13.4')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      {!selected ? (
        <div className="card">
          <h3>{tr('Choose a clinic')}</h3>
          <p className="hint">Availability for {date}. Each 15-minute slot holds one booked patient.</p>
          <div className="grid g3">
            {clinics.map((c) => {
              const booked = countFor(c.id);
              const free = Math.max(0, c.dailyCapacity - booked);
              return (
                <div className="card" key={c.id} style={{ boxShadow: 'none' }}>
                  <div className="split" style={{ marginBottom: 6 }}>
                    <b>{c.name}</b>
                    <span className="right">
                      <Badge value={free > 0 ? 'PAID' : 'FAILED'} text={free > 0 ? 'Open' : 'Full'} />
                    </span>
                  </div>
                  <div className="small muted">
                    {c.department} · Floor {c.floor}
                  </div>
                  <div className="small" style={{ margin: '8px 0 12px' }}>
                    {c.opensAt}–{c.closesAt} · {free} of {c.dailyCapacity} places left · fee {money(c.fee)}
                  </div>
                  <Link className="btn small" href={`/patient/book?clinic=${c.id}&date=${date}`}>
                    {tr('Select slots')}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="split">
              <div>
                <h3 style={{ marginBottom: 2 }}>{selected.name}</h3>
                <div className="small muted">
                  {selected.department} · Floor {selected.floor} · {selected.opensAt}–{selected.closesAt} · fee{' '}
                  {money(selected.fee)}
                </div>
              </div>
              <Link className="btn secondary small right" href="/patient/book">
                {tr('Change clinic')}
              </Link>
            </div>
          </div>

          <form className="card" action="/api/queue/book" method="post">
            <input type="hidden" name="clinicId" value={selected.id} />
            <h3>{tr('Pick a date and slot')}</h3>
            <div className="row">
              <div className="field">
                <label className="label">{tr('Visit date')}</label>
                <input className="input" type="date" name="date" defaultValue={date} min={todayStr()} required />
              </div>
              <div className="field">
                <label className="label">{tr('Places left on that date')}</label>
                <div className="input" style={{ background: '#f8fafc' }}>
                  {Math.max(0, selected.dailyCapacity - countFor(selected.id))} of {selected.dailyCapacity}
                </div>
              </div>
            </div>

            <div className="field">
              <label className="label">{tr('Available slots')}</label>
              <div className="pill-row">
                {slots.map((s) => {
                  const taken = takenSlots.has(s);
                  return (
                    <label
                      key={s}
                      className="badge"
                      style={{
                        cursor: taken ? 'not-allowed' : 'pointer',
                        padding: '8px 12px',
                        fontSize: 13,
                        background: taken ? '#f1f5f9' : '#fff',
                        border: '1px solid ' + (taken ? '#e2e8f0' : '#cbd5e1'),
                        color: taken ? '#94a3b8' : '#0f172a',
                        textDecoration: taken ? 'line-through' : 'none'
                      }}
                    >
                      <input type="radio" name="slot" value={s} disabled={taken} required style={{ marginRight: 6 }} />
                      {s}
                    </label>
                  );
                })}
              </div>
              <div className="help">{tr('Struck-through slots are already reserved for that date.')}</div>
            </div>

            <button className="btn" type="submit">
              {tr('Confirm booking')}
            </button>
          </form>
        </>
      )}
    </Shell>
  );
}
