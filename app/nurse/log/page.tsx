import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Empty, Stat } from '@/components/ui';
import { fmtDateTime, vitalsSummary } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function VitalsLog() {
  const { tr } = await i18n();
  const user = await requireUser(['NURSE', 'DOCTOR']);

  const clinic = user.clinicId
    ? await db.clinic.findUnique({ where: { id: user.clinicId } })
    : null;

  const since = new Date(Date.now() - 7 * 24 * 3600 * 1000);
  const rows = await db.vitals.findMany({
    where: {
      recordedAt: { gte: since },
      ...(user.clinicId ? { ticket: { clinicId: user.clinicId } } : {})
    },
    include: { ticket: { include: { patient: true, clinic: true } }, nurse: true },
    orderBy: { recordedAt: 'desc' },
    take: 100
  });

  const mine = rows.filter((r) => r.nurseId === user.id);

  return (
    <Shell user={user} active="/nurse/log">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/nurse">{tr('My patients')}</Link> / {tr('Vitals log')}
          </div>
          <h1>{tr('Vitals log')}</h1>
          <p>
            {clinic
              ? tr('Every observation recorded in') + ' ' + clinic.name + ' ' + tr('over the last seven days.')
              : tr('Every observation recorded over the last seven days.')}
          </p>
        </div>
      </div>

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Observations')} v={rows.length} d={tr('last seven days')} />
        <Stat k={tr('Recorded by me')} v={mine.length} d={tr('this week')} />
        <Stat k={tr('Patients covered')} v={new Set(rows.map((r) => r.ticket.patientId)).size} d={tr('distinct patients')} />
        <Stat k={tr('Today')} v={rows.filter((r) => r.recordedAt.toISOString().slice(0, 10) === new Date(Date.now()).toISOString().slice(0, 10)).length} d={tr('observations')} />
      </div>

      <div className="card">
        <h3>{tr('Recent observations')}</h3>
        {rows.length === 0 ? (
          <Empty>{tr('No vitals have been recorded in this clinic yet.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Recorded')}</th>
                  <th>{tr('Ticket')}</th>
                  <th>{tr('Patient')}</th>
                  <th>{tr('Vital signs')}</th>
                  <th>{tr('Nurse')}</th>
                  <th>{tr('Notes')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="small">{fmtDateTime(r.recordedAt)}</td>
                    <td className="mono">{r.ticket.ticketNo}</td>
                    <td>
                      {r.ticket.patient.fullName}
                      <div className="small muted">{r.ticket.clinic.name}</div>
                    </td>
                    <td className="small">{vitalsSummary(r)}</td>
                    <td className="small">{r.nurse.fullName}</td>
                    <td className="small">{r.notes ?? '—'}</td>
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
