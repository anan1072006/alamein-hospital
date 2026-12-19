import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { fmtDateTime } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function DoctorConsultations({
  searchParams
}: {
  searchParams: { q?: string; from?: string; to?: string; ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['DOCTOR']);
  const q = (searchParams.q ?? '').trim().toLowerCase();
  const from = searchParams.from ? new Date(searchParams.from + 'T00:00:00Z') : null;
  const to = searchParams.to ? new Date(searchParams.to + 'T23:59:59Z') : null;

  const consultations = await db.consultation.findMany({
    where: {
      doctorId: user.id,
      ...(from || to
        ? { createdAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } }
        : {})
    },
    include: { ticket: { include: { patient: true, clinic: true, payment: true } } },
    orderBy: { createdAt: 'desc' }
  });

  // 12.3 Search Consultation Summaries - by patient, diagnosis, clinic or ticket.
  const rows = q
    ? consultations.filter((c) => {
        const haystack = [
          c.ticket.patient.fullName,
          c.ticket.patient.phone ?? '',
          c.ticket.clinic.name,
          c.ticket.ticketNo,
          c.ticket.queueDate,
          c.summary,
          c.diagnosis ?? '',
          c.followUp ?? ''
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
    : consultations;

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const thisMonth = consultations.filter((c) => c.createdAt >= monthStart).length;
  const patients = new Set(consultations.map((c) => c.ticket.patientId)).size;
  const followUps = consultations.filter((c) => c.followUp).length;

  return (
    <Shell user={user} active="/doctor/consultations">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Clinic / Consultation summaries')}</div>
          <h1>{tr('My consultation summaries')}</h1>
          <p>{tr('Every summary you have written, newest first. Open a visit to read or update it.')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Summaries written')} v={consultations.length} d={tr('all time')} />
        <Stat k={tr('This month')} v={thisMonth} d={tr('summaries')} />
        <Stat k={tr('Patients')} v={patients} d={tr('distinct patients')} />
        <Stat k={tr('Follow-ups set')} v={followUps} d={tr('visits with a review date')} />
      </div>

      <form className="card" action="/doctor/consultations" method="get">
        <h3>{tr('Search your summaries')}</h3>
        <div className="row">
          <div className="field">
            <label className="label">{tr('Patient, diagnosis, clinic or ticket')}</label>
            <input
              className="input"
              name="q"
              defaultValue={searchParams.q ?? ''}
              placeholder={tr('Sara Ahmed, hypertension, Cardiology')}
            />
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
        <h3>
          {rows.length} {tr('consultation summaries')}
        </h3>
        {rows.length === 0 ? (
          <Empty>
            {q
              ? tr('No summary matches that search.')
              : tr('No summaries written yet. Open a patient from your queue and save one.')}
          </Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Date')}</th>
                  <th>{tr('Ticket')}</th>
                  <th>{tr('Patient')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Diagnosis')}</th>
                  <th>{tr('Summary')}</th>
                  <th>{tr('Follow-up')}</th>
                  <th>{tr('Status')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id}>
                    <td className="small" style={{ whiteSpace: 'nowrap' }}>
                      {fmtDateTime(c.createdAt)}
                    </td>
                    <td className="mono small">{c.ticket.ticketNo}</td>
                    <td>
                      {c.ticket.patient.fullName}
                      <div className="small muted">{c.ticket.patient.phone ?? '—'}</div>
                    </td>
                    <td>{c.ticket.clinic.name}</td>
                    <td className="small">{c.diagnosis ?? '—'}</td>
                    <td className="small">
                      {c.summary.length > 90 ? c.summary.slice(0, 90) + '…' : c.summary}
                    </td>
                    <td className="small">{c.followUp ?? '—'}</td>
                    <td>
                      <Badge value={c.ticket.status} />
                    </td>
                    <td>
                      <Link className="btn secondary small" href={`/doctor/tickets/${c.ticket.id}`}>
                        {tr('Open visit')}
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
