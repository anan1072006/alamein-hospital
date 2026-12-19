import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge } from '@/components/ui';
import { fmtDateTime, hoursLeft } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function ComplaintDetail({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['PATIENT']);
  const c = await db.complaint.findUnique({
    where: { id: params.id },
    include: { clinic: true, assignedTo: true, actions: true }
  });
  if (!c || c.patientId !== user.id) notFound();

  const closed = c.status === 'RESOLVED' || c.status === 'CLOSED';
  const left = hoursLeft(c.slaDueAt);

  const steps = [
    { key: 'OPEN', label: 'Submitted', at: c.createdAt, done: true },
    {
      key: 'IN_REVIEW',
      label: 'Taken up by the department',
      at: null,
      done: ['IN_REVIEW', 'RESOLVED', 'CLOSED'].includes(c.status)
    },
    {
      key: 'ESCALATED',
      label: 'Escalated to the department manager (48 h)',
      at: c.escalatedAt,
      done: Boolean(c.escalatedAt)
    },
    { key: 'RESOLVED', label: 'Resolved', at: c.resolvedAt, done: ['RESOLVED', 'CLOSED'].includes(c.status) }
  ];

  return (
    <Shell user={user} active="/patient/complaints">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/patient/complaints">{tr('Complaints')}</Link> / {c.reference}
          </div>
          <h1>{c.subject}</h1>
          <p>
            {c.clinic.name} · {c.category} · filed {fmtDateTime(c.createdAt)}
          </p>
        </div>
        <Badge value={c.status} />
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g2">
        <div className="card">
          <h3>{tr('Status timeline')}</h3>
          <table className="table">
            <tbody>
              {steps.map((s) => (
                <tr key={s.key}>
                  <td style={{ width: 34 }}>
                    <span className={s.done ? 'badge ok' : 'badge mute'}>{s.done ? '✓' : '·'}</span>
                  </td>
                  <td>{s.label}</td>
                  <td className="small muted right">{s.at ? fmtDateTime(s.at) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!closed ? (
            <p className="help">
              {left > 0
                ? `${left} hours remain before the 48-hour escalation deadline.`
                : 'The deadline has passed; the complaint is escalated to the department manager.'}
            </p>
          ) : null}
        </div>

        <div className="card">
          <h3>{tr('Details')}</h3>
          <table className="table">
            <tbody>
              <tr>
                <td className="muted">{tr('Reference')}</td>
                <td className="mono">{c.reference}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Priority')}</td>
                <td>{c.priority}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Handled by')}</td>
                <td>{c.assignedTo ? c.assignedTo.fullName : 'Not assigned yet'}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Escalated at')}</td>
                <td>{fmtDateTime(c.escalatedAt)}</td>
              </tr>
            </tbody>
          </table>
          <div className="divider" />
          <p className="small" style={{ whiteSpace: 'pre-wrap' }}>
            {c.description}
          </p>
          {c.resolutionNote ? (
            <>
              <div className="divider" />
              <h3>{tr('Resolution')}</h3>
              <p className="small">{c.resolutionNote}</p>
            </>
          ) : null}
          {c.actions.length > 0 ? (
            <>
              <div className="divider" />
              <h3>{tr('Quality improvement actions')}</h3>
              <ul className="small">
                {c.actions.map((a) => (
                  <li key={a.id}>
                    {a.title} — <Badge value={a.status} />
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>
    </Shell>
  );
}
