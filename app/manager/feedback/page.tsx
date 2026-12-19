import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Bar, Empty, Stat, Stars } from '@/components/ui';
import { avg, fmtDateTime, pct } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const DIMENSIONS = [
  { key: 'respect', label: 'Respect & dignity' },
  { key: 'communication', label: 'Communication' },
  { key: 'involvement', label: 'Patient involvement' },
  { key: 'responsiveness', label: 'Responsiveness' },
  { key: 'accessibility', label: 'Accessibility' }
] as const;

export default async function FeedbackReport({
  searchParams
}: {
  searchParams: { clinic?: string; from?: string; to?: string; ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['MANAGER']);
  const clinics = await db.clinic.findMany({ orderBy: { name: 'asc' } });
  const clinicId = searchParams.clinic && searchParams.clinic !== 'all' ? searchParams.clinic : null;

  const toDate = searchParams.to ?? new Date().toISOString().slice(0, 10);
  const fromDate = searchParams.from ?? new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString().slice(0, 10);

  const feedback = await db.feedback.findMany({
    where: {
      ...(clinicId ? { clinicId } : {}),
      createdAt: { gte: new Date(fromDate + 'T00:00:00Z'), lte: new Date(toDate + 'T23:59:59Z') }
    },
    include: { clinic: true, patient: true },
    orderBy: { createdAt: 'desc' }
  });

  const perClinic = clinics.map((c) => {
    const rows = feedback.filter((f) => f.clinicId === c.id);
    return {
      clinic: c.name,
      count: rows.length,
      overall: avg(rows.map((r) => r.overall)),
      respect: avg(rows.map((r) => r.respect)),
      communication: avg(rows.map((r) => r.communication)),
      involvement: avg(rows.map((r) => r.involvement)),
      responsiveness: avg(rows.map((r) => r.responsiveness)),
      accessibility: avg(rows.map((r) => r.accessibility))
    };
  });

  const lowCount = feedback.filter((f) => f.overall <= 2.5).length;
  const dimensionAvg = DIMENSIONS.map((d) => ({ label: d.label, value: avg(feedback.map((f) => f[d.key])) }));

  return (
    <Shell user={user} active="/manager/feedback">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Department / Feedback')}</div>
          <h1>{tr('Patient feedback report')}</h1>
          <p>{tr('Process 8.6 Publish Department Feedback Report · FR8.5')}</p>
        </div>
        <form action="/manager/feedback" method="get" className="split">
          <select className="input" name="clinic" defaultValue={clinicId ?? 'all'} style={{ width: 200 }}>
            <option value="all">{tr('All clinics')}</option>
            {clinics.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input className="input" type="date" name="from" defaultValue={fromDate} style={{ width: 150 }} />
          <input className="input" type="date" name="to" defaultValue={toDate} style={{ width: 150 }} />
          <button className="btn secondary small" type="submit">
            {tr('Apply')}
          </button>
          <a className="btn small" href={`/api/export?report=kpi&format=xlsx&from=${fromDate}&to=${toDate}`}>
            {tr('Excel')}
          </a>
        </form>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Responses')} v={feedback.length} d={clinicId ? 'selected clinic' : 'all clinics'} />
        <Stat k={tr('Average overall')} v={avg(feedback.map((f) => f.overall)) + ' / 5'} d={tr('weighted by response')} />
        <Stat k={tr('Low scores')} v={lowCount} d={`${pct(lowCount, feedback.length)}% at or below 2.5`} />
        <Stat
          k={tr('Weakest dimension')}
          v={[...dimensionAvg].sort((a, b) => a.value - b.value)[0]?.value ?? '—'}
          d={[...dimensionAvg].sort((a, b) => a.value - b.value)[0]?.label ?? ''}
        />
      </div>

      <div className="grid g2">
        <div className="card">
          <h3>{tr('Average per dimension')}</h3>
          {dimensionAvg.map((d) => (
            <div className="barline" key={d.label}>
              <span className="muted">{d.label}</span>
              <span className="bar">
                <span style={{ width: (d.value / 5) * 100 + '%' }} />
              </span>
              <span className="n">{d.value}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>{tr('Responses per clinic')}</h3>
          {perClinic.map((c) => (
            <Bar key={c.clinic} label={c.clinic.replace(' Clinic', '')} value={c.count} max={Math.max(1, ...perClinic.map((x) => x.count))} />
          ))}
        </div>
      </div>

      <div className="card">
        <h3>{tr('Per-clinic averages')}</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{tr('Clinic')}</th>
                <th>{tr('Responses')}</th>
                <th>{tr('Overall')}</th>
                {DIMENSIONS.map((d) => (
                  <th key={d.key}>{d.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {perClinic.map((c) => (
                <tr key={c.clinic}>
                  <td>{c.clinic}</td>
                  <td>{c.count}</td>
                  <td>
                    <b>{c.overall}</b>
                  </td>
                  <td>{c.respect}</td>
                  <td>{c.communication}</td>
                  <td>{c.involvement}</td>
                  <td>{c.responsiveness}</td>
                  <td>{c.accessibility}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3>{tr('All responses')}</h3>
        {feedback.length === 0 ? (
          <Empty>{tr('No feedback for this filter.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('When')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Patient')}</th>
                  <th>{tr('Overall')}</th>
                  <th>{tr('Comment')}</th>
                </tr>
              </thead>
              <tbody>
                {feedback.slice(0, 40).map((f) => (
                  <tr key={f.id}>
                    <td className="small">{fmtDateTime(f.createdAt)}</td>
                    <td>{f.clinic.name}</td>
                    <td className="small">{f.patient.fullName}</td>
                    <td>
                      <Stars n={f.overall} />
                    </td>
                    <td className="small">{f.comment ?? '—'}</td>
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
