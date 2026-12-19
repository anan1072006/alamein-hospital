import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function RosterPage({
  searchParams
}: {
  searchParams: { date?: string; ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['MANAGER', 'ADMIN']);
  const date = searchParams.date ?? todayStr();

  const [shifts, clinics] = await Promise.all([
    db.rosterShift.findMany({
      where: { date },
      include: { staff: true, clinic: true },
      orderBy: [{ startTime: 'asc' }]
    }),
    db.clinic.findMany({ orderBy: { name: 'asc' } })
  ]);

  // FR10.3: a clinic with no shift covering the current hour is understaffed.
  const nowHour = new Date(Date.now() + 2 * 3600 * 1000).toISOString().slice(11, 13);
  const covered = new Set(
    shifts
      .filter((s) => s.startTime.slice(0, 2) <= nowHour && s.endTime.slice(0, 2) > nowHour)
      .map((s) => s.clinicId)
  );
  const uncovered = clinics.filter((c) => !covered.has(c.id));

  return (
    <Shell user={user} active="/manager/roster">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/manager">{tr('Department')}</Link> / {tr('Rosters')}
          </div>
          <h1>{tr('Shift rosters and staff availability')}</h1>
          <p>FR10.1–FR10.4 · {date}</p>
        </div>
        <form action="/manager/roster" method="get" className="split">
          <input className="input" type="date" name="date" defaultValue={date} />
          <button className="btn secondary small" type="submit">
            {tr('Show')}
          </button>
        </form>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      {uncovered.length > 0 ? (
        <div className="alert warn">
          <b>{tr('Staffing alert (FR10.3).')}</b> No shift covers this hour in{' '}
          {uncovered.map((c) => c.name).join(', ')}. Reassign a clinician or extend a shift.
        </div>
      ) : (
        <div className="alert ok">{tr('Every clinic has a clinician on shift at this hour.')}</div>
      )}

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Shifts today')} v={shifts.length} d={date} />
        <Stat k={tr('Clinics covered')} v={covered.size} d={`of ${clinics.length}`} />
        <Stat k={tr('Doctors on shift')} v={shifts.filter((s) => s.role === 'DOCTOR').length} d={tr('clinical cover')} />
        <Stat k={tr('Nurses on shift')} v={shifts.filter((s) => s.role === 'NURSE').length} d={tr('nursing cover')} />
      </div>

      <div className="card">
        <h3>{tr('Roster')}</h3>
        {shifts.length === 0 ? (
          <Empty>{tr('No shifts scheduled for this date.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Staff')}</th>
                  <th>{tr('Role')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Shift')}</th>
                  <th>{tr('Status')}</th>
                </tr>
              </thead>
              <tbody>
                {shifts.map((s) => (
                  <tr key={s.id}>
                    <td>{s.staff.fullName}</td>
                    <td>
                      <Badge value="BOOKED" text={s.role} />
                    </td>
                    <td>{s.clinic.name}</td>
                    <td className="mono small">
                      {s.startTime}–{s.endTime}
                    </td>
                    <td>
                      <Badge value="PAID" text={tr(s.status)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h3>{tr('Availability by clinic')}</h3>
        <table className="table">
          <thead>
            <tr>
              <th>{tr('Clinic')}</th>
              <th>{tr('On shift now')}</th>
              <th>{tr('People')}</th>
            </tr>
          </thead>
          <tbody>
            {clinics.map((c) => {
              const set = shifts.filter((s) => s.clinicId === c.id);
              return (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{covered.has(c.id) ? <Badge value="PAID" text="covered" /> : <Badge value="FAILED" text="uncovered" />}</td>
                  <td className="small">{set.map((s) => s.staff.fullName).join(', ') || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
