import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';
import { escalateOverdueComplaints } from '@/lib/escalation';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { fmtDateTime, hoursLeft } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function ManageComplaints({
  searchParams
}: {
  searchParams: { status?: string; ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['MANAGER']);
  const escalatedNow = await escalateOverdueComplaints();

  const filter = searchParams.status ?? 'active';
  const where: Prisma.ComplaintWhereInput =
    filter === 'all'
      ? {}
      : filter === 'active'
        ? { status: { in: ['OPEN', 'IN_REVIEW', 'ESCALATED'] } }
        : { status: filter as Prisma.ComplaintWhereInput['status'] };

  const complaints = await db.complaint.findMany({
    where,
    include: { clinic: true, patient: true, assignedTo: true, actions: true },
    orderBy: [{ status: 'asc' }, { createdAt: 'asc' }]
  });

  const all = await db.complaint.findMany({ include: { actions: true } });

  return (
    <Shell user={user} active="/manager/complaints">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Department / Complaints')}</div>
          <h1>{tr('Complaints')}</h1>
          <p>{tr('Process 9.0 · steps 9.4, 9.5, 9.6 · FR16.1–FR16.5')}</p>
        </div>
        <div className="pill-row">
          {['active', 'ESCALATED', 'RESOLVED', 'all'].map((s) => (
            <Link
              key={s}
              className={'btn small ' + (filter === s ? '' : 'secondary')}
              href={`/manager/complaints?status=${s}`}
            >
              {s === 'active' ? 'Needs attention' : s === 'all' ? 'All' : s.toLowerCase()}
            </Link>
          ))}
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />
      {escalatedNow > 0 ? (
        <div className="alert warn">
          {escalatedNow} complaint{escalatedNow > 1 ? 's' : ''} crossed the 48-hour deadline and{' '}
          {escalatedNow > 1 ? 'were' : 'was'} escalated automatically (FR16.5).
        </div>
      ) : null}

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Open')} v={all.filter((c) => c.status === 'OPEN').length} d={tr('awaiting review')} />
        <Stat k={tr('Escalated')} v={all.filter((c) => c.status === 'ESCALATED').length} d={tr('past 48 hours')} />
        <Stat k={tr('Resolved')} v={all.filter((c) => ['RESOLVED', 'CLOSED'].includes(c.status)).length} d={tr('closed cases')} />
        <Stat k={tr('With actions')} v={all.filter((c) => c.actions.length > 0).length} d={tr('linked to improvement work')} />
      </div>

      {complaints.length === 0 ? (
        <div className="card">
          <Empty>{tr('No complaints match this filter.')}</Empty>
        </div>
      ) : (
        complaints.map((c) => {
          const left = hoursLeft(c.slaDueAt);
          return (
            <div className="card" key={c.id}>
              <div className="split" style={{ marginBottom: 8 }}>
                <b>{c.subject}</b>
                <Badge value={c.status} />
                <span className="badge mute">{tr(c.category)}</span>
                <span className="badge mute">{c.priority}</span>
                <span className="small muted right">
                  {c.reference} · {c.clinic.name} · filed {fmtDateTime(c.createdAt)}
                </span>
              </div>
              <p className="small" style={{ whiteSpace: 'pre-wrap', margin: '6px 0 12px' }}>
                {c.description}
              </p>
              <p className="small muted">
                Patient: {c.patient.fullName} · {c.patient.phone} ·{' '}
                {['RESOLVED', 'CLOSED'].includes(c.status)
                  ? 'deadline met'
                  : left > 0
                    ? `${left} hours until escalation`
                    : 'deadline passed'}
                {c.escalatedAt ? ` · escalated ${fmtDateTime(c.escalatedAt)}` : ''}
              </p>
              {c.resolutionNote ? (
                <p className="small">
                  <b>{tr('Resolution:')}</b> {c.resolutionNote}
                </p>
              ) : null}

              <div className="divider" />
              <div className="grid g2">
                <form action="/api/complaints/status" method="post" className="split">
                  <input type="hidden" name="complaintId" value={c.id} />
                  <input type="hidden" name="back" value="/manager/complaints" />
                  <select className="input" name="status" defaultValue="IN_REVIEW" style={{ width: 170 }}>
                    <option value="IN_REVIEW">{tr('In review')}</option>
                    <option value="ESCALATED">{tr('Escalate now')}</option>
                    <option value="RESOLVED">{tr('Resolved')}</option>
                    <option value="CLOSED">{tr('Closed')}</option>
                  </select>
                  <input className="input" name="note" placeholder={tr('Resolution note (required to resolve)')} style={{ flex: 1 }} />
                  <button className="btn small" type="submit">
                    {tr('Update')}
                  </button>
                </form>
                <form action="/api/actions" method="post" className="split">
                  <input type="hidden" name="complaintId" value={c.id} />
                  <input type="hidden" name="clinicId" value={c.clinicId} />
                  <input
                    className="input"
                    name="title"
                    required
                    placeholder={tr('Create an improvement action for this complaint')}
                    style={{ flex: 1 }}
                  />
                  <button className="btn secondary small" type="submit">
                    {tr('Add action')}
                  </button>
                </form>
              </div>
            </div>
          );
        })
      )}
    </Shell>
  );
}
