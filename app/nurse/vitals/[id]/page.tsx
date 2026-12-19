import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty } from '@/components/ui';
import { fmtDateTime, vitalsSummary } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function RecordVitals({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['NURSE', 'DOCTOR']);

  const ticket = await db.queueTicket.findUnique({
    where: { id: params.id },
    include: { patient: true, clinic: true, vitals: true, consultation: true }
  });
  if (!ticket) notFound();

  // Earlier observations for the same patient, so the nurse can compare.
  const earlier = await db.vitals.findMany({
    where: { ticket: { patientId: ticket.patientId, id: { not: ticket.id } } },
    include: { ticket: { include: { clinic: true } }, nurse: true },
    orderBy: { recordedAt: 'desc' },
    take: 5
  });

  const v = ticket.vitals;

  return (
    <Shell user={user} active="/nurse">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/nurse">{tr('My patients')}</Link> / {ticket.ticketNo}
          </div>
          <h1>{ticket.patient.fullName}</h1>
          <p>
            {ticket.clinic.name} · {ticket.queueDate} · {ticket.appointmentAt ?? tr('walk-in')} ·{' '}
            {ticket.patient.city}
          </p>
        </div>
        <Badge value={ticket.status} />
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g2">
        <div className="card">
          <h3>{tr('Visit')}</h3>
          <table className="table">
            <tbody>
              <tr>
                <td className="muted">{tr('Ticket')}</td>
                <td className="mono">{ticket.ticketNo}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Phone')}</td>
                <td>{ticket.patient.phone ?? '—'}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Checked in')}</td>
                <td>{ticket.checkedIn ? tr('Yes') : tr('No')}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Vital signs')}</td>
                <td className="small">{vitalsSummary(v)}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Recorded')}</td>
                <td className="small">
                  {v ? fmtDateTime(v.recordedAt) + ' · ' + tr('by the nursing team') : '—'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3>{v ? tr('Update the vital signs') : tr('Record the vital signs')}</h3>
          <form action="/api/vitals" method="post">
            <input type="hidden" name="ticketId" value={ticket.id} />
            <input type="hidden" name="back" value={`/nurse/vitals/${ticket.id}`} />
            <div className="split">
              <div className="field">
                <label className="label">{tr('Temperature (°C)')}</label>
                <input
                  className="input"
                  name="temperature"
                  type="number"
                  step="0.1"
                  min="30"
                  max="45"
                  defaultValue={v?.temperature ?? ''}
                  placeholder="36.8"
                />
              </div>
              <div className="field">
                <label className="label">{tr('Oxygen saturation (%)')}</label>
                <input
                  className="input"
                  name="spo2"
                  type="number"
                  min="40"
                  max="100"
                  defaultValue={v?.spo2 ?? ''}
                  placeholder="98"
                />
              </div>
            </div>
            <div className="split">
              <div className="field">
                <label className="label">{tr('Systolic (mmHg)')}</label>
                <input
                  className="input"
                  name="systolic"
                  type="number"
                  min="50"
                  max="260"
                  defaultValue={v?.systolic ?? ''}
                  placeholder="120"
                />
              </div>
              <div className="field">
                <label className="label">{tr('Diastolic (mmHg)')}</label>
                <input
                  className="input"
                  name="diastolic"
                  type="number"
                  min="20"
                  max="180"
                  defaultValue={v?.diastolic ?? ''}
                  placeholder="80"
                />
              </div>
            </div>
            <div className="split">
              <div className="field">
                <label className="label">{tr('Pulse (bpm)')}</label>
                <input
                  className="input"
                  name="pulse"
                  type="number"
                  min="20"
                  max="250"
                  defaultValue={v?.pulse ?? ''}
                  placeholder="78"
                />
              </div>
              <div className="field">
                <label className="label">{tr('Weight (kg)')}</label>
                <input
                  className="input"
                  name="weightKg"
                  type="number"
                  step="0.1"
                  min="1"
                  max="400"
                  defaultValue={v?.weightKg ?? ''}
                  placeholder="72.5"
                />
              </div>
            </div>
            <div className="field">
              <label className="label">{tr('Height (cm)')}</label>
              <input
                className="input"
                name="heightCm"
                type="number"
                step="0.1"
                min="20"
                max="260"
                defaultValue={v?.heightCm ?? ''}
                placeholder="170"
              />
            </div>
            <div className="field">
              <label className="label">{tr('Notes for the doctor')}</label>
              <textarea
                className="input"
                name="notes"
                rows={3}
                defaultValue={v?.notes ?? ''}
                placeholder={tr('Pain score, allergies, fasting, anything the doctor should know.')}
              />
            </div>
            <button className="btn" type="submit">
              {v ? tr('Update vitals') : tr('Save vitals')}
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <h3>{tr('Earlier observations for this patient')}</h3>
        {earlier.length === 0 ? (
          <Empty>{tr('No earlier observations recorded for this patient.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Date')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Vital signs')}</th>
                  <th>{tr('Nurse')}</th>
                  <th>{tr('Notes')}</th>
                </tr>
              </thead>
              <tbody>
                {earlier.map((e) => (
                  <tr key={e.id}>
                    <td className="small">{fmtDateTime(e.recordedAt)}</td>
                    <td>{e.ticket.clinic.name}</td>
                    <td className="small">{vitalsSummary(e)}</td>
                    <td className="small">{e.nurse.fullName}</td>
                    <td className="small">{e.notes ?? '—'}</td>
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
