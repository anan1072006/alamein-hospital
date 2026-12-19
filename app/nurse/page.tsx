import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { fmtTime, todayStr, vitalsSummary } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function NursePatients({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['NURSE']);
  const date = todayStr();

  const clinic = user.clinicId
    ? await db.clinic.findUnique({ where: { id: user.clinicId } })
    : null;

  const tickets = await db.queueTicket.findMany({
    where: {
      queueDate: date,
      status: { not: 'CANCELLED' },
      ...(user.clinicId ? { clinicId: user.clinicId } : {})
    },
    include: { patient: true, clinic: true, vitals: true, consultation: true },
    orderBy: { position: 'asc' }
  });

  const active = tickets.filter((t) => ['WAITING', 'CALLED', 'SERVING'].includes(t.status));
  const recorded = tickets.filter((t) => t.vitals);
  const byMe = recorded.filter((t) => t.vitals!.nurseId === user.id);
  const awaiting = tickets.filter((t) => !t.vitals && t.status !== 'COMPLETED');

  return (
    <Shell user={user} active="/nurse">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Nursing / My patients')}</div>
          <h1>{tr('My patients today')}</h1>
          <p>
            {clinic
              ? tr('Patients booked in') + ' ' + clinic.name + ' ' + tr('today. Record vitals before the doctor calls them in.')
              : tr('Record vitals before the doctor calls each patient in.')}
          </p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Assigned today')} v={tickets.length} d={date} />
        <Stat k={tr('Waiting now')} v={active.length} d={tr('in the queue')} />
        <Stat k={tr('Vitals recorded')} v={recorded.length} d={tr('visits with observations')} />
        <Stat k={tr('Awaiting vitals')} v={awaiting.length} d={tr('patients to triage')} />
      </div>

      <div className="card">
        <h3>{tr('Patients assigned to me')}</h3>
        {tickets.length === 0 ? (
          <Empty>{tr('No patients booked in this clinic today.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Pos')}</th>
                  <th>{tr('Ticket')}</th>
                  <th>{tr('Patient')}</th>
                  <th>{tr('Slot')}</th>
                  <th>{tr('Status')}</th>
                  <th>{tr('Vital signs')}</th>
                  <th>{tr('Recorded')}</th>
                  <th>{tr('Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id}>
                    <td>{t.position}</td>
                    <td className="mono">{t.ticketNo}</td>
                    <td>
                      {t.patient.fullName}
                      <div className="small muted">
                        {t.patient.phone ?? '—'} · {t.patient.city}
                      </div>
                    </td>
                    <td>{t.appointmentAt ?? tr('walk-in')}</td>
                    <td>
                      <Badge value={t.status} />
                    </td>
                    <td className="small">{vitalsSummary(t.vitals)}</td>
                    <td className="small">{t.vitals ? fmtTime(t.vitals.recordedAt) : '—'}</td>
                    <td>
                      <Link className="btn secondary small" href={`/nurse/vitals/${t.id}`}>
                        {t.vitals ? tr('Update vitals') : tr('Record vitals')}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h3>{tr('My observations today')}</h3>
        {byMe.length === 0 ? (
          <Empty>{tr('You have not recorded vitals yet today.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Time')}</th>
                  <th>{tr('Ticket')}</th>
                  <th>{tr('Patient')}</th>
                  <th>{tr('Vital signs')}</th>
                  <th>{tr('Notes')}</th>
                </tr>
              </thead>
              <tbody>
                {byMe.map((t) => (
                  <tr key={t.id}>
                    <td className="small">{fmtTime(t.vitals!.recordedAt)}</td>
                    <td className="mono">{t.ticketNo}</td>
                    <td>{t.patient.fullName}</td>
                    <td className="small">{vitalsSummary(t.vitals)}</td>
                    <td className="small">{t.vitals!.notes ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div style={{ marginTop: 12 }}>
          <Link className="btn secondary small" href="/nurse/log">
            {tr('Open the vitals log')}
          </Link>
        </div>
      </div>
    </Shell>
  );
}
