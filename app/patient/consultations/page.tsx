import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Empty } from '@/components/ui';
import { fmtDateTime } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function MyConsultations({
  searchParams
}: {
  searchParams: { q?: string; from?: string; to?: string; ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['PATIENT']);
  const q = (searchParams.q ?? '').trim();
  const from = searchParams.from ? new Date(searchParams.from + 'T00:00:00Z') : null;
  const to = searchParams.to ? new Date(searchParams.to + 'T23:59:59Z') : null;

  const tickets = await db.queueTicket.findMany({
    where: {
      patientId: user.id,
      consultation: { isNot: null },
      ...(from || to ? { completedAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : {})
    },
    include: { clinic: true, consultation: { include: { doctor: true } } },
    orderBy: { completedAt: 'desc' }
  });

  // FR2.2: search the patient's own history by doctor name or a diagnostic keyword.
  const rows = q
    ? tickets.filter((t) => {
        const c = t.consultation!;
        const haystack = [c.doctor.fullName, c.summary, c.diagnosis ?? '', c.followUp ?? '', t.clinic.name, t.queueDate]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q.toLowerCase());
      })
    : tickets;

  return (
    <Shell user={user} active="/patient/consultations">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Patient portal / Consultation history')}</div>
          <h1>{tr('My consultation history')}</h1>
          <p>{tr('FR2.2 search by doctor, diagnosis keyword or date · FR2.3 download a summary')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <form className="card" action="/patient/consultations" method="get">
        <h3>{tr('Search your history')}</h3>
        <div className="row">
          <div className="field">
            <label className="label">{tr('Doctor, diagnosis or clinic')}</label>
            <input className="input" name="q" defaultValue={q} placeholder={tr('Dr. Youssef, follow-up, Cardiology')} />
          </div>
          <div className="field">
            <label className="label">{tr('Date range')}</label>
            <div className="split">
              <input className="input" type="date" name="from" defaultValue={searchParams.from ?? ''} />
              <input className="input" type="date" name="to" defaultValue={searchParams.to ?? ''} />
            </div>
          </div>
        </div>
        <button className="btn" type="submit">
          {tr('Search')}
        </button>
      </form>

      <div className="card">
        <h3>{rows.length} consultation{rows.length === 1 ? '' : 's'}</h3>
        {rows.length === 0 ? (
          <Empty>{tr('No consultation summaries match that search.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Date')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Doctor')}</th>
                  <th>{tr('Diagnosis')}</th>
                  <th>{tr('Follow-up')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id}>
                    <td className="small">{fmtDateTime(t.completedAt)}</td>
                    <td>{t.clinic.name}</td>
                    <td className="small">{t.consultation!.doctor.fullName}</td>
                    <td className="small">{t.consultation!.diagnosis ?? '—'}</td>
                    <td className="small">{t.consultation!.followUp ?? '—'}</td>
                    <td>
                      <Link className="btn secondary small" href={`/patient/consultations/${t.id}`}>
                        {tr('Open')}
                      </Link>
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
