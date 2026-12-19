import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { fmtDateTime, pct } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function ActionsPage({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['MANAGER']);

  const [actions, clinics, owners, openComplaints] = await Promise.all([
    db.qualityAction.findMany({
      include: { clinic: true, owner: true, complaint: true },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }]
    }),
    db.clinic.findMany({ orderBy: { name: 'asc' } }),
    db.user.findMany({ where: { role: { in: ['MANAGER', 'DOCTOR'] } }, orderBy: { fullName: 'asc' } }),
    db.complaint.findMany({
      where: { status: { in: ['OPEN', 'IN_REVIEW', 'ESCALATED'] } },
      orderBy: { createdAt: 'desc' },
      take: 20
    })
  ]);

  const done = actions.filter((a) => a.status === 'DONE').length;
  const inProgress = actions.filter((a) => a.status === 'IN_PROGRESS').length;
  const rate = pct(done, actions.length);

  return (
    <Shell user={user} active="/manager/actions">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Department / Improvement actions')}</div>
          <h1>{tr('Quality improvement actions')}</h1>
          <p>{tr('Process 10.0 · FR25.1–FR25.6 · target 80% implementation (BR11)')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Total actions')} v={actions.length} d={tr('across all departments')} />
        <Stat k={tr('In progress')} v={inProgress} d={tr('being implemented')} />
        <Stat k={tr('Completed')} v={done} d={tr('closed with evidence')} />
        <Stat k={tr('Implementation rate')} v={rate + '%'} d={rate >= 80 ? 'target met' : 'below the 80% target'} />
      </div>

      <div className="card">
        <div className="bar" style={{ marginBottom: 6 }}>
          <span style={{ width: Math.min(100, rate) + '%' }} />
        </div>
        <div className="split small muted">
          <span>{rate}% of actions complete</span>
          <span className="right">{tr('80% target')}</span>
        </div>
      </div>

      <form className="card" action="/api/actions" method="post">
        <h3>{tr('Create an improvement action (FR25.1, FR25.2)')}</h3>
        <p className="hint">{tr('An action can be linked to a complaint or created from feedback and indicator trends.')}</p>
        <div className="row">
          <div className="field">
            <label className="label">{tr('Title *')}</label>
            <input className="input" name="title" required placeholder={tr('Reduce waiting time below 30 minutes')} />
          </div>
          <div className="field">
            <label className="label">{tr('Linked complaint (optional)')}</label>
            <select className="input" name="complaintId">
              <option value="">{tr('Not linked')}</option>
              {openComplaints.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.reference} — {c.subject.slice(0, 50)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label className="label">{tr('Description')}</label>
          <textarea className="input" name="description" placeholder={tr('What will be done, by whom, and how it will be measured.')} />
        </div>
        <div className="row">
          <div className="field">
            <label className="label">{tr('Department')}</label>
            <select className="input" name="clinicId" required defaultValue={user.clinicId ?? undefined}>
              {clinics.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">{tr('Owner')}</label>
            <select className="input" name="ownerId" required>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.fullName}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="row">
          <div className="field">
            <label className="label">{tr('Target completion date')}</label>
            <input className="input" type="date" name="dueDate" />
          </div>
          <div className="field">
            <label className="label">{tr('Baseline value (FR25.5)')}</label>
            <input className="input" type="number" name="baselineValue" min={0} max={100} placeholder="e.g. 62" />
          </div>
        </div>
        <button className="btn" type="submit">
          {tr('Create action')}
        </button>
      </form>

      {actions.length === 0 ? (
        <div className="card">
          <Empty>{tr('No improvement actions yet.')}</Empty>
        </div>
      ) : (
        actions.map((a) => (
          <div className="card" key={a.id}>
            <div className="split" style={{ marginBottom: 6 }}>
              <b>{a.title}</b>
              <Badge value={a.status} />
              <span className="badge mute">{a.clinic.name}</span>
              <span className="small muted right">
                {a.reference} · owner {a.owner.fullName} · due {a.dueDate ?? 'not set'}
              </span>
            </div>
            <p className="small" style={{ margin: '4px 0 10px' }}>
              {a.description || 'No description.'}
            </p>
            <p className="small muted">
              Baseline {a.baselineValue ?? '—'} → post-action {a.postValue ?? '—'}
              {a.completedAt ? ` · completed ${fmtDateTime(a.completedAt)}` : ''}
            </p>
            {a.progressNotes ? (
              <p className="small" style={{ whiteSpace: 'pre-wrap', background: '#f8fafc', padding: '8px 10px', borderRadius: 8 }}>
                {a.progressNotes}
              </p>
            ) : null}
            <div className="divider" />
            <form action="/api/actions/status" method="post" className="split">
              <input type="hidden" name="actionId" value={a.id} />
              <select className="input" name="status" defaultValue={a.status} style={{ width: 160 }}>
                <option value="PLANNED">{tr('Planned')}</option>
                <option value="IN_PROGRESS">{tr('In progress')}</option>
                <option value="DONE">{tr('Done')}</option>
              </select>
              <input
                className="input"
                name="postValue"
                type="number"
                min={0}
                max={100}
                defaultValue={a.postValue ?? ''}
                placeholder={tr('Post-action value')}
                style={{ width: 150 }}
              />
              <input className="input" name="note" placeholder={tr('Progress note (FR25.3)')} style={{ flex: 1 }} />
              <button className="btn small" type="submit">
                {tr('Update progress')}
              </button>
            </form>
          </div>
        ))
      )}
    </Shell>
  );
}
