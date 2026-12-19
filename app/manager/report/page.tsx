import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { avg, fmtDateTime, money, pct } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const DIMENSIONS = [
  ['respect', 'Respect and dignity'],
  ['communication', 'Communication'],
  ['involvement', 'Patient involvement'],
  ['responsiveness', 'Responsiveness'],
  ['accessibility', 'Accessibility']
] as const;

export default async function PrintableReport({
  searchParams
}: {
  searchParams: { from?: string; to?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['MANAGER', 'ADMIN']);
  const to = searchParams.to ?? new Date().toISOString().slice(0, 10);
  const from = searchParams.from ?? new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const gte = new Date(from + 'T00:00:00Z');
  const lte = new Date(to + 'T23:59:59Z');

  const clinics = await db.clinic.findMany({ orderBy: { name: 'asc' } });
  const rows = [];
  for (const c of clinics) {
    const feedback = await db.feedback.findMany({ where: { clinicId: c.id, createdAt: { gte, lte } } });
    const complaints = await db.complaint.findMany({ where: { clinicId: c.id, createdAt: { gte, lte } } });
    const actions = await db.qualityAction.findMany({ where: { clinicId: c.id } });
    rows.push({
      clinic: c.name,
      responses: feedback.length,
      overall: avg(feedback.map((f) => f.overall)),
      dims: DIMENSIONS.map(([key]) => avg(feedback.map((f) => f[key]))),
      complaints: complaints.length,
      escalated: complaints.filter((x) => x.status === 'ESCALATED').length,
      resolved: complaints.filter((x) => ['RESOLVED', 'CLOSED'].includes(x.status)).length,
      actions: actions.length,
      done: actions.filter((a) => a.status === 'DONE').length
    });
  }

  const allFeedback = await db.feedback.findMany({ where: { createdAt: { gte, lte } } });
  const allComplaints = await db.complaint.findMany({ where: { createdAt: { gte, lte } } });

  return (
    <div style={{ background: '#fff', minHeight: '100vh', padding: '32px 40px', maxWidth: 1000, margin: '0 auto' }}>
      <div className="no-print" style={{ marginBottom: 18 }}>
        <Link className="btn secondary small" href="/manager">
          {tr('Back to the dashboard')}
        </Link>{' '}
        <a className="btn small" href={`/api/export?report=kpi&format=xlsx&from=${from}&to=${to}`}>
          {tr('Download Excel')}
        </a>{' '}
        <a className="btn secondary small" href={`/api/export?report=kpi&format=csv&from=${from}&to=${to}`}>
          {tr('Download CSV')}
        </a>
        <p className="help" style={{ marginTop: 8 }}>
          To save this page as a PDF, press Ctrl+P (Cmd+P on a Mac) and choose “Save as PDF”. The page is already laid
          out for A4.
        </p>
      </div>

      <header style={{ borderBottom: '2px solid #0f172a', paddingBottom: 10, marginBottom: 18 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>{tr('Departmental quality report')}</h1>
        <p className="small muted" style={{ margin: '4px 0 0' }}>
          Alamein International University · Alamein Hospital platform · reporting period {from} to {to} · generated{' '}
          {fmtDateTime(new Date())} by {user.fullName}
        </p>
      </header>

      <div className="grid g4" style={{ marginBottom: 18 }}>
        <div>
          <div className="k small muted">{tr('Responses')}</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{allFeedback.length}</div>
        </div>
        <div>
          <div className="k small muted">{tr('Average satisfaction')}</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{avg(allFeedback.map((f) => f.overall))} / 5</div>
        </div>
        <div>
          <div className="k small muted">{tr('Complaints')}</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{allComplaints.length}</div>
        </div>
        <div>
          <div className="k small muted">{tr('Escalated')}</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>
            {allComplaints.filter((c) => c.status === 'ESCALATED').length}
          </div>
        </div>
      </div>

      <table className="table" style={{ marginBottom: 18 }}>
        <thead>
          <tr>
            <th>{tr('Clinic')}</th>
            <th>{tr('Responses')}</th>
            <th>{tr('Overall')}</th>
            {DIMENSIONS.map(([, label]) => (
              <th key={label}>{label}</th>
            ))}
            <th>{tr('Complaints')}</th>
            <th>{tr('Resolved')}</th>
            <th>{tr('Actions done')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.clinic}>
              <td>{r.clinic}</td>
              <td>{r.responses}</td>
              <td>
                <b>{r.overall}</b>
              </td>
              {r.dims.map((d, i) => (
                <td key={i}>{d}</td>
              ))}
              <td>{r.complaints}</td>
              <td>{r.resolved}</td>
              <td>
                {r.done} / {r.actions} ({pct(r.done, r.actions)}%)
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 style={{ fontSize: 15, margin: '0 0 8px' }}>{tr('Complaint breakdown')}</h2>
      <table className="table" style={{ marginBottom: 18 }}>
        <thead>
          <tr>
            <th>{tr('Category')}</th>
            <th>{tr('Filed')}</th>
            <th>{tr('Escalated')}</th>
            <th>{tr('Resolved')}</th>
          </tr>
        </thead>
        <tbody>
          {[...new Set(allComplaints.map((c) => c.category))].map((cat) => {
            const set = allComplaints.filter((c) => c.category === cat);
            return (
              <tr key={cat}>
                <td>{cat}</td>
                <td>{set.length}</td>
                <td>{set.filter((c) => c.status === 'ESCALATED').length}</td>
                <td>{set.filter((c) => ['RESOLVED', 'CLOSED'].includes(c.status)).length}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <p className="small muted">
        Figures are read live from the platform database at the moment this page was opened. Collected revenue for the
        period is shown on the dashboard.
      </p>
    </div>
  );
}
