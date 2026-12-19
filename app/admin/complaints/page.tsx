import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { fmtDateTime } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function AdminComplaints({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['ADMIN']);
  const complaints = await db.complaint.findMany({
    include: { clinic: true, patient: true, assignedTo: true, actions: true },
    orderBy: { createdAt: 'desc' },
    take: 200
  });

  return (
    <Shell user={user} active="/admin/complaints">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Administration / Complaints')}</div>
          <h1>{tr('All complaints')}</h1>
          <p>{tr('Full visibility across departments, including escalation state')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Total')} v={complaints.length} d={tr('all time')} />
        <Stat k={tr('Open')} v={complaints.filter((c) => c.status === 'OPEN').length} d={tr('not yet reviewed')} />
        <Stat k={tr('Escalated')} v={complaints.filter((c) => c.status === 'ESCALATED').length} d={tr('past 48 hours')} />
        <Stat k={tr('Resolved')} v={complaints.filter((c) => ['RESOLVED', 'CLOSED'].includes(c.status)).length} d={tr('with resolution note')} />
      </div>

      <div className="card">
        {complaints.length === 0 ? (
          <Empty>{tr('No complaints.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Reference')}</th>
                  <th>{tr('Subject')}</th>
                  <th>{tr('Patient')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Category')}</th>
                  <th>{tr('Status')}</th>
                  <th>{tr('Filed')}</th>
                  <th>{tr('Escalated')}</th>
                  <th>{tr('Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.id}>
                    <td className="mono">{c.reference}</td>
                    <td>{c.subject}</td>
                    <td className="small">{c.patient.fullName}</td>
                    <td className="small">{c.clinic.name}</td>
                    <td className="small">{c.category}</td>
                    <td>
                      <Badge value={c.status} />
                    </td>
                    <td className="small">{fmtDateTime(c.createdAt)}</td>
                    <td className="small">{fmtDateTime(c.escalatedAt)}</td>
                    <td>{c.actions.length}</td>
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
