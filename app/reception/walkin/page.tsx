import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty } from '@/components/ui';
import { money, todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function WalkInPage({
  searchParams
}: {
  searchParams: { q?: string; ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['RECEPTIONIST']);
  const q = (searchParams.q ?? '').trim();

  const clinics = await db.clinic.findMany({ orderBy: { name: 'asc' } });

  // 4.2 Search Patient Profile - by patient ID, phone, national ID or full name (FR6.1 / FR20.1)
  const matches = q
    ? await db.user.findMany({
        where: {
          role: 'PATIENT',
          OR: [
            { id: q },
            { phone: { contains: q } },
            { nationalId: { contains: q } },
            { fullName: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } }
          ]
        },
        orderBy: { fullName: 'asc' },
        take: 10
      })
    : [];

  const todayCounts = await db.queueTicket.groupBy({
    by: ['clinicId'],
    where: { queueDate: todayStr(), status: { not: 'CANCELLED' } },
    _count: { _all: true }
  });
  const countFor = (id: string) => todayCounts.find((c) => c.clinicId === id)?._count._all ?? 0;

  return (
    <Shell user={user} active="/reception/walkin">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/reception">{tr('Front desk')}</Link> / {tr('Walk-in')}
          </div>
          <h1>{tr('Walk-in registration')}</h1>
          <p>{tr('Process 4.0 · steps 4.1 to 4.6 · FR20.1–FR20.4')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <form className="card" action="/reception/walkin" method="get">
        <h3>{tr('1. Find the patient (4.1, 4.2)')}</h3>
        <p className="hint">
          Scan the insurance barcode or national ID into the box (FR3.1), or type a patient ID, phone number, national
          ID or full name.
        </p>
        <div className="split">
          <input
            className="input"
            name="q"
            defaultValue={q}
            autoFocus
            placeholder="Scan barcode, or type 0100 000 0000 / 3xxxxxxxxxxxxx / Sara Ahmed"
            style={{ flex: 1 }}
          />
          <button className="btn" type="submit">
            {tr('Search')}
          </button>
        </div>
      </form>

      {q ? (
        <div className="card">
          <h3>{tr('2. Pick the patient or register a new one (4.3)')}</h3>
          {matches.length === 0 ? (
            <div className="alert warn">
              No profile matched “{q}”. Register a new walk-in profile below.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>{tr('Name')}</th>
                    <th>{tr('Phone')}</th>
                    <th>{tr('National ID')}</th>
                    <th>{tr('City')}</th>
                    <th>{tr('Profile')}</th>
                    <th>{tr('Assign to clinic')}</th>
                  </tr>
                </thead>
                <tbody>
                  {matches.map((m) => (
                    <tr key={m.id}>
                      <td>
                        {m.fullName}
                        <div className="small muted">{m.email}</div>
                      </td>
                      <td className="mono">{m.phone}</td>
                      <td className="mono">{m.nationalId ?? '—'}</td>
                      <td>{m.city}</td>
                      <td>
                        {(() => {
                          const missing = [
                            !m.phone && 'mobile',
                            !m.nationalId && 'national ID',
                            !m.city && 'city'
                          ].filter(Boolean) as string[];
                          return missing.length === 0 ? (
                            <Badge value="PAID" text="complete" />
                          ) : (
                            <span className="badge warn" title={'Missing: ' + missing.join(', ')}>
                              missing {missing.join(', ')}
                            </span>
                          );
                        })()}
                      </td>
                      <td>
                        <form action="/api/patients/walkin" method="post" className="split">
                          <input type="hidden" name="patientId" value={m.id} />
                          <select className="input" name="clinicId" style={{ width: 190 }} required>
                            {clinics.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name} ({countFor(c.id)} today)
                              </option>
                            ))}
                          </select>
                          <button className="btn small" type="submit">
                            {tr('Create ticket')}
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
      ) : null}

      <form className="card" action="/api/patients/walkin" method="post">
        <h3>{q ? '3. Or register a new walk-in patient' : 'Or register a new walk-in patient'}</h3>
        <p className="hint">
          The profile is created in the Patient Profile database and the ticket is queued in the same chronological order
          as online bookings (FR13.2).
        </p>
        <div className="row">
          <div className="field">
            <label className="label">{tr('Full name *')}</label>
            <input className="input" name="fullName" required placeholder={tr('Mostafa Adel Rashed')} />
          </div>
          <div className="field">
            <label className="label">{tr('Mobile *')}</label>
            <input className="input" name="phone" required placeholder="0111 555 6677" />
          </div>
        </div>
        <div className="row">
          <div className="field">
            <label className="label">{tr('National ID')}</label>
            <input className="input" name="nationalId" placeholder="3xxxxxxxxxxxxx" />
          </div>
          <div className="field">
            <label className="label">{tr('City')}</label>
            <input className="input" name="city" defaultValue="Alexandria" />
          </div>
        </div>
        <div className="row">
          <div className="field">
            <label className="label">{tr('Assign to clinic *')}</label>
            <select className="input" name="clinicId" required>
              {clinics.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {money(c.fee)} — {countFor(c.id)} today
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">{tr('Cash collected now?')}</label>
            <select className="input" name="collectCash" defaultValue="no">
              <option value="no">{tr('Not yet (collect at the desk later)')}</option>
              <option value="yes">{tr('Yes, record the cash payment now')}</option>
            </select>
          </div>
        </div>
        <button className="btn" type="submit">
          {tr('Register and issue ticket')}
        </button>
      </form>
    </Shell>
  );
}
