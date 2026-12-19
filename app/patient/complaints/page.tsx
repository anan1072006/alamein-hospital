import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty } from '@/components/ui';
import { fmtDateTime, hoursLeft } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function ComplaintsPage({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['PATIENT']);

  const [clinics, complaints] = await Promise.all([
    db.clinic.findMany({ orderBy: { name: 'asc' } }),
    db.complaint.findMany({
      where: { patientId: user.id },
      include: { clinic: true, actions: true },
      orderBy: { createdAt: 'desc' }
    })
  ]);

  return (
    <Shell user={user} active="/patient/complaints">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Patient portal / Complaints')}</div>
          <h1>{tr('Complaints')}</h1>
          <p>{tr('Process 9.0 Manage Patient Complaints · FR16.1–FR16.5')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="card">
        <h3>{tr('My complaints')}</h3>
        {complaints.length === 0 ? (
          <Empty>{tr('You have not filed a complaint.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Reference')}</th>
                  <th>{tr('Subject')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Filed')}</th>
                  <th>{tr('Status')}</th>
                  <th>{tr('48h deadline')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => {
                  const left = hoursLeft(c.slaDueAt);
                  const closed = c.status === 'RESOLVED' || c.status === 'CLOSED';
                  return (
                    <tr key={c.id}>
                      <td className="mono">{c.reference}</td>
                      <td>{c.subject}</td>
                      <td>{c.clinic.name}</td>
                      <td>{fmtDateTime(c.createdAt)}</td>
                      <td>
                        <Badge value={c.status} />
                      </td>
                      <td>
                        {closed ? (
                          <span className="muted small">met</span>
                        ) : left > 0 ? (
                          <span className="small">{left} h left</span>
                        ) : (
                          <span className="badge bad">overdue</span>
                        )}
                      </td>
                      <td>
                        <Link className="btn secondary small" href={`/patient/complaints/${c.id}`}>
                          {tr('Track')}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <form className="card" action="/api/complaints" method="post">
        <h3>{tr('File a new complaint')}</h3>
        <p className="hint">
          You get a reference number immediately and the department manager is notified. If the complaint is still open
          after 48 hours it is escalated automatically (FR16.5).
        </p>

        <div className="row">
          <div className="field">
            <label className="label">{tr('Clinic')}</label>
            <select className="input" name="clinicId" required>
              {clinics.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.department}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">{tr('Category')}</label>
            <select className="input" name="category" required>
              {[
                'Waiting time',
                'Staff conduct',
                'Communication',
                'Cleanliness',
                'Billing',
                'Accessibility',
                'Clinical care',
                'Other'
              ].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="row">
          <div className="field">
            <label className="label">{tr('Subject')}</label>
            <input className="input" name="subject" required maxLength={120} placeholder={tr('Long wait at the cardiology desk')} />
          </div>
          <div className="field">
            <label className="label">{tr('Priority')}</label>
            <select className="input" name="priority" defaultValue="NORMAL">
              <option value="LOW">{tr('Low')}</option>
              <option value="NORMAL">{tr('Normal')}</option>
              <option value="HIGH">{tr('High')}</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label className="label">{tr('What happened?')}</label>
          <textarea
            className="input"
            name="description"
            required
            minLength={10}
            placeholder={tr('Tell us what happened, when, and who you dealt with.')}
          />
        </div>

        <button className="btn" type="submit">
          {tr('Submit complaint')}
        </button>
      </form>
    </Shell>
  );
}
