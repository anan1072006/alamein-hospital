import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { escalateOverdueComplaints } from '@/lib/escalation';
import Shell from '@/components/Shell';
import { Alert, Badge, Bar, CareLoop, Empty, Eyebrow, PccCompass, Stars } from '@/components/ui';
import { avg, money, pct, todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const DIMENSIONS = [
  { key: 'respect', labelKey: 'pcc.respect' },
  { key: 'communication', labelKey: 'pcc.communication' },
  { key: 'involvement', labelKey: 'pcc.involvement' },
  { key: 'responsiveness', labelKey: 'pcc.responsiveness' },
  { key: 'accessibility', labelKey: 'pcc.accessibility' }
] as const;

export default async function ManagerDashboard({
  searchParams
}: {
  searchParams: { scope?: string; from?: string; to?: string; shift?: string; ok?: string; err?: string };
}) {
  const user = await requireUser(['MANAGER']);
  const { tr } = await i18n();
  const escalatedNow = await escalateOverdueComplaints();

  const scopeAll = searchParams.scope === 'all';
  const clinicFilter = scopeAll ? {} : user.clinicId ? { clinicId: user.clinicId } : {};

  const toDate = searchParams.to ?? new Date().toISOString().slice(0, 10);
  const fromDate = searchParams.from ?? new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const dateFilter = { gte: new Date(fromDate + 'T00:00:00Z'), lte: new Date(toDate + 'T23:59:59Z') };
  const shift = searchParams.shift ?? 'ALL';
  const inShift = (d: Date) => {
    if (shift === 'ALL') return true;
    const hour = new Date(d.getTime() + 2 * 3600 * 1000).getUTCHours();
    return shift === 'MORNING' ? hour < 12 : hour >= 12;
  };

  const clinics = await db.clinic.findMany({ orderBy: { name: 'asc' } });
  const myClinic = clinics.find((c) => c.id === user.clinicId);
  const today = todayStr();

  const [feedback, complaints, ticketsToday, payments, patients, actions] = await Promise.all([
    db.feedback.findMany({
      where: { ...clinicFilter, createdAt: dateFilter },
      include: { clinic: true },
      orderBy: { createdAt: 'desc' }
    }),
    db.complaint.findMany({
      where: { ...clinicFilter, createdAt: dateFilter },
      include: { clinic: true, patient: true },
      orderBy: { createdAt: 'desc' }
    }),
    db.queueTicket.findMany({ where: { queueDate: today, ...clinicFilter }, include: { clinic: true } }),
    db.payment.findMany({
      where: { status: 'PAID', ...(scopeAll ? {} : { ticket: { clinicId: user.clinicId ?? '' } }) },
      include: { ticket: { include: { clinic: true } } }
    }),
    db.user.findMany({ where: { role: 'PATIENT' }, select: { city: true } }),
    db.qualityAction.findMany({
      where: scopeAll ? {} : user.clinicId ? { clinicId: user.clinicId } : {},
      include: { owner: true, clinic: true }
    })
  ]);

  const shiftTickets = ticketsToday.filter((t) => inShift(t.createdAt));
  const overallAvg = avg(feedback.map((f) => f.overall));
  const dimensionAvg = DIMENSIONS.map((d) => ({ label: tr(d.labelKey), value: avg(feedback.map((f) => f[d.key])) }));
  const weakest = [...dimensionAvg].sort((a, b) => a.value - b.value)[0];

  const distribution = [1, 2, 3, 4, 5].map((n) => ({
    label: `${n} star${n > 1 ? 's' : ''}`,
    value: feedback.filter((f) => Math.round(f.overall) === n).length
  }));
  const maxDist = Math.max(1, ...distribution.map((d) => d.value));

  const byCategory = new Map<string, number>();
  for (const c of complaints) byCategory.set(c.category, (byCategory.get(c.category) ?? 0) + 1);
  const categoryRows = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
  const maxCat = Math.max(1, ...categoryRows.map((r) => r[1]));

  const openComplaints = complaints.filter((c) => ['OPEN', 'IN_REVIEW', 'ESCALATED'].includes(c.status));
  const escalated = complaints.filter((c) => c.status === 'ESCALATED');
  const resolved = complaints.filter((c) => ['RESOLVED', 'CLOSED'].includes(c.status));

  const doneActions = actions.filter((a) => a.status === 'DONE').length;
  const implementationRate = pct(doneActions, actions.length);

  const revenueByClinic = new Map<string, number>();
  for (const p of payments) {
    revenueByClinic.set(p.ticket.clinic.name, (revenueByClinic.get(p.ticket.clinic.name) ?? 0) + p.amount);
  }
  const totalRevenue = payments.reduce((s, p) => s + p.amount, 0);

  const cityRows = [...patients.reduce((m, p) => m.set(p.city, (m.get(p.city) ?? 0) + 1), new Map<string, number>())]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const voices = feedback.filter((f) => f.comment && f.comment.length > 5).slice(0, 3);

  return (
    <Shell user={user} active="/manager">
      <div className="page-head">
        <div>
          <Eyebrow>{tr('manager.voiceOfPatient')}</Eyebrow>
          <h1>{tr('manager.title')}</h1>
          <p>
            {scopeAll ? tr('manager.allDepartments') : myClinic ? myClinic.name : tr('manager.allDepartments')} · {fromDate} to {toDate}
          </p>
        </div>
        <div className="split">
          <Link className="btn secondary small" href={scopeAll ? '/manager' : '/manager?scope=all'}>
            {scopeAll ? tr('manager.onlyMine') : tr('manager.allDepartments')}
          </Link>
          <Link className="btn small" href="/manager/actions">
            {tr('nav.actions')}
          </Link>
        </div>
      </div>

      <form className="card no-print" action="/manager" method="get" style={{ marginBottom: 18 }}>
        <div className="split" style={{ alignItems: 'flex-end' }}>
          {scopeAll ? <input type="hidden" name="scope" value="all" /> : null}
          <div className="field" style={{ margin: 0 }}>
            <label className="label">{tr('ui.from')}</label>
            <input className="input" type="date" name="from" defaultValue={fromDate} />
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label className="label">{tr('ui.to')}</label>
            <input className="input" type="date" name="to" defaultValue={toDate} />
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label className="label">{tr('ui.shift')}</label>
            <select className="input" name="shift" defaultValue={shift}>
              <option value="ALL">{tr('ui.wholeDay')}</option>
              <option value="MORNING">{tr('ui.morning')}</option>
              <option value="EVENING">{tr('ui.evening')}</option>
            </select>
          </div>
          <button className="btn small" type="submit">
            {tr('ui.apply')}
          </button>
          <a className="btn secondary small" href={`/api/export?report=kpi&format=xlsx&from=${fromDate}&to=${toDate}`}>
            {tr('Excel')}
          </a>
          <a className="btn secondary small" href={`/api/export?report=kpi&format=csv&from=${fromDate}&to=${toDate}`}>
            {tr('CSV')}
          </a>
          <a className="btn secondary small" href={`/manager/report?from=${fromDate}&to=${toDate}`}>
            {tr('PDF')}
          </a>
        </div>
      </form>

      <Alert ok={searchParams.ok} err={searchParams.err} />
      {escalatedNow > 0 ? (
        <div className="alert warn">
          {escalatedNow} complaint{escalatedNow > 1 ? 's' : ''} passed the 48-hour deadline and{' '}
          {escalatedNow > 1 ? 'were' : 'was'} escalated to the department manager automatically (FR16.5).
        </div>
      ) : null}

      {/* PCC first: the five dimensions and the patient's own words, before any operational number. */}
      <div className="grid" style={{ gridTemplateColumns: '1.35fr 1fr', marginBottom: 18 }}>
        <div className="card">
          <div className="split" style={{ marginBottom: 2 }}>
            <div>
              <Eyebrow>{tr('pcc.five')}</Eyebrow>
              <h3 style={{ margin: 0, fontSize: 22 }}>
                {overallAvg ? `${overallAvg} ${tr('patient.outOf')}` : tr('common.empty')}
              </h3>
            </div>
            <span className="right pill-tag">{feedback.length} {tr('manager.responses')}</span>
          </div>
          <p className="small muted" style={{ margin: '0 0 18px' }}>
            FR15.2 dimensions, averaged over the reporting period. The weakest one is where improvement work should
            start.
          </p>
          <PccCompass items={dimensionAvg} big />
          {weakest && weakest.value > 0 ? (
            <div className="alert warn" style={{ margin: '18px 0 0' }}>
              <b>Weakest dimension: {weakest.label} ({weakest.value}).</b>{' '}
              <Link href="/manager/actions">{tr('Create an improvement action')}</Link> aimed at it.
            </div>
          ) : null}
        </div>

        <div className="card">
          <Eyebrow>{tr('manager.saying')}</Eyebrow>
          {voices.length === 0 ? (
            <Empty>{tr('No comments in this period.')}</Empty>
          ) : (
            <>
              {voices.map((f) => (
                <div key={f.id} style={{ marginBottom: 16 }}>
                  <div className="split" style={{ marginBottom: 4 }}>
                    <Stars n={f.overall} />
                    <span className="small muted right">{f.clinic.name}</span>
                  </div>
                  <div className="voice">“{f.comment}”</div>
                </div>
              ))}
              <Link className="small" href="/manager/feedback">
                {tr('manager.readAll')} →
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <Eyebrow>{tr('manager.loop')}</Eyebrow>
        <p className="small muted" style={{ margin: '-4px 0 16px' }}>
          The loop the platform exists for: a patient speaks, the department is held to 48 hours, and the answer becomes
          an action with an owner and a date.
        </p>
        <CareLoop
          steps={[
            { n: 'Step 01', title: tr('loop.filed'), detail: tr('loop.period'), value: complaints.length },
            { n: 'Step 02', title: tr('loop.escalated'), detail: tr('loop.past48'), value: escalated.length },
            { n: 'Step 03', title: tr('loop.actions'), detail: `${doneActions} done`, value: actions.length },
            { n: 'Step 04', title: tr('loop.resolved'), detail: `${pct(resolved.length, complaints.length)}% ${tr('loop.closed')}`, value: resolved.length }
          ]}
        />
      </div>

      <div className="grid g4" style={{ marginBottom: 18 }}>
        <div className="stat">
          <div className="k">{tr('manager.satisfaction')}</div>
          <div className="v">{overallAvg ? overallAvg + ' / 5' : '—'}</div>
          <div className="d">{feedback.length} responses</div>
        </div>
        <div className="stat">
          <div className="k">{tr('manager.openComplaints')}</div>
          <div className="v">{openComplaints.length}</div>
          <div className="d">{escalated.length} escalated</div>
        </div>
        <div className="stat">
          <div className="k">{tr('manager.implementation')}</div>
          <div className="v">{implementationRate}%</div>
          <div className="d">
            {doneActions} of {actions.length} actions done (target 80%)
          </div>
        </div>
        <div className="stat">
          <div className="k">{tr('manager.collected')}</div>
          <div className="v">{money(totalRevenue)}</div>
          <div className="d">{payments.length} paid transactions</div>
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <h3>{tr('manager.dist')}</h3>
          <p className="hint">{tr('How the ratings fall, all responses in the period.')}</p>
          {distribution.map((d) => (
            <Bar key={d.label} label={d.label} value={d.value} max={maxDist} />
          ))}
        </div>
        <div className="card">
          <h3>{tr('manager.byCategory')}</h3>
          {categoryRows.length === 0 ? (
            <Empty>{tr('No complaints recorded in this period.')}</Empty>
          ) : (
            <>
              {categoryRows.map(([cat, n]) => (
                <Bar key={cat} label={cat} value={n} max={maxCat} />
              ))}
              <div className="divider" />
              <div className="pill-row">
                <span className="badge bad">Open {complaints.filter((c) => c.status === 'OPEN').length}</span>
                <span className="badge warn">In review {complaints.filter((c) => c.status === 'IN_REVIEW').length}</span>
                <span className="badge bad">Escalated {escalated.length}</span>
                <span className="badge ok">Resolved {resolved.length}</span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid g3" style={{ marginTop: 18 }}>
        <div className="card">
          <h3>{tr('manager.attendance')}</h3>
          <table className="table">
            <tbody>
              <tr>
                <td className="muted">{tr('Tickets')}</td>
                <td className="right">{shiftTickets.length}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Waiting')}</td>
                <td className="right">{ticketsToday.filter((t) => t.status === 'WAITING').length}</td>
              </tr>
              <tr>
                <td className="muted">{tr('In consultation')}</td>
                <td className="right">
                  {ticketsToday.filter((t) => ['CALLED', 'SERVING'].includes(t.status)).length}
                </td>
              </tr>
              <tr>
                <td className="muted">{tr('Completed')}</td>
                <td className="right">{ticketsToday.filter((t) => t.status === 'COMPLETED').length}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Walk-ins')}</td>
                <td className="right">{ticketsToday.filter((t) => t.type === 'WALKIN').length}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3>{tr('manager.revenue')}</h3>
          {[...revenueByClinic.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([name, amount]) => (
              <div className="barline" key={name}>
                <span className="muted">{name.replace(' Clinic', '')}</span>
                <span className="bar">
                  <span style={{ width: (amount / Math.max(1, totalRevenue)) * 100 + '%' }} />
                </span>
                <span className="n">{amount}</span>
              </div>
            ))}
        </div>

        <div className="card">
          <h3>{tr('manager.cities')}</h3>
          <p className="hint">{tr('Where the people we care for live.')}</p>
          {cityRows.map(([city, n]) => (
            <Bar key={city} label={city} value={n} max={Math.max(1, ...cityRows.map((c) => c[1]))} />
          ))}
        </div>
      </div>

      <div className="card">
        <div className="split" style={{ marginBottom: 10 }}>
          <h3 style={{ margin: 0 }}>{tr('manager.needsAttention')}</h3>
          <Link className="right small" href="/manager/complaints">
            {tr('manager.workspace')} →
          </Link>
        </div>
        {openComplaints.length === 0 ? (
          <Empty>{tr('Nothing open. Good news for the department.')}</Empty>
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
                </tr>
              </thead>
              <tbody>
                {openComplaints.slice(0, 6).map((c) => (
                  <tr key={c.id}>
                    <td className="mono">{c.reference}</td>
                    <td>{c.subject}</td>
                    <td className="small">{c.patient.fullName}</td>
                    <td>{c.clinic.name}</td>
                    <td>{c.category}</td>
                    <td>
                      <Badge value={c.status} />
                    </td>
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
