import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Bar, Stat } from '@/components/ui';
import { fmtDateTime, pct, todayStr } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function AdminOverview({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['ADMIN']);

  const [users, tickets, feedback, complaints, payments, actions, clinics] = await Promise.all([
    db.user.findMany({ orderBy: { createdAt: 'desc' } }),
    db.queueTicket.findMany({ include: { clinic: true } }),
    db.feedback.count(),
    db.complaint.count(),
    db.payment.findMany({ where: { status: 'PAID' } }),
    db.qualityAction.count(),
    db.clinic.findMany({ orderBy: { name: 'asc' } })
  ]);

  const patients = users.filter((u) => u.role === 'PATIENT');
  const verified = patients.filter((p) => p.isVerified);
  const withTicket = new Set(tickets.map((t) => t.patientId));
  const activePatients = patients.filter((p) => withTicket.has(p.id));
  const suspended = users.filter((u) => u.isSuspended);

  // Process 11.6 Update Daily Account Adoption Analytics
  const days: { day: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() + 2 * 3600 * 1000 - i * 24 * 3600 * 1000);
    const key = d.toISOString().slice(0, 10);
    days.push({ day: key, count: patients.filter((p) => p.createdAt.toISOString().slice(0, 10) === key).length });
  }

  const roleCounts = ['PATIENT', 'RECEPTIONIST', 'DOCTOR', 'MANAGER', 'ADMIN'].map((r) => ({
    role: r,
    n: users.filter((u) => u.role === r).length
  }));

  const revenue = payments.reduce((s, p) => s + p.amount, 0);
  const today = todayStr();

  return (
    <Shell user={user} active="/admin">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Administration')}</div>
          <h1>{tr('Platform overview')}</h1>
          <p>{tr('Process 11.6 account adoption analytics · all data across departments')}</p>
        </div>
        <div className="split">
          <Link className="btn secondary small" href="/admin/users">
            {tr('Manage users')}
          </Link>
          <Link className="btn small" href="/admin/tickets">
            {tr('All tickets')}
          </Link>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Registered patients')} v={patients.length} d={`${verified.length} verified`} />
        <Stat k={tr('Adoption')} v={pct(activePatients.length, patients.length) + '%'} d={`${activePatients.length} booked at least once`} />
        <Stat k={tr('Tickets')} v={tickets.length} d={`${tickets.filter((t) => t.queueDate === today).length} today`} />
        <Stat k={tr('Revenue collected')} v={'EGP ' + revenue.toLocaleString('en-US')} d={`${payments.length} payments`} />
      </div>

      <div className="grid g2">
        <div className="card">
          <h3>{tr('New patient registrations (14 days)')}</h3>
          <p className="hint">{tr('Daily registrations written to the Patient Account DB.')}</p>
          {days.map((d) => (
            <Bar key={d.day} label={d.day.slice(5)} value={d.count} max={Math.max(1, ...days.map((x) => x.count))} />
          ))}
        </div>

        <div className="card">
          <h3>{tr('Accounts by role')}</h3>
          <table className="table">
            <tbody>
              {roleCounts.map((r) => (
                <tr key={r.role}>
                  <td>{r.role}</td>
                  <td className="right">{r.n}</td>
                </tr>
              ))}
              <tr>
                <td>{tr('Suspended')}</td>
                <td className="right">{suspended.length}</td>
              </tr>
              <tr>
                <td>{tr('Unverified patients')}</td>
                <td className="right">{patients.length - verified.length}</td>
              </tr>
            </tbody>
          </table>
          <div className="divider" />
          <h3>{tr('Other records')}</h3>
          <table className="table">
            <tbody>
              <tr>
                <td>{tr('Clinics')}</td>
                <td className="right">{clinics.length}</td>
              </tr>
              <tr>
                <td>{tr('Feedback responses')}</td>
                <td className="right">{feedback}</td>
              </tr>
              <tr>
                <td>{tr('Complaints')}</td>
                <td className="right">{complaints}</td>
              </tr>
              <tr>
                <td>{tr('Improvement actions')}</td>
                <td className="right">{actions}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3>{tr('Tickets by clinic')}</h3>
        {clinics.map((c) => (
          <Bar
            key={c.id}
            label={c.name.replace(' Clinic', '')}
            value={tickets.filter((t) => t.clinicId === c.id).length}
            max={Math.max(1, ...clinics.map((x) => tickets.filter((t) => t.clinicId === x.id).length))}
          />
        ))}
      </div>

      <div className="card">
        <h3>{tr('Newest accounts')}</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{tr('Name')}</th>
                <th>{tr('Email')}</th>
                <th>{tr('Role')}</th>
                <th>{tr('Verified')}</th>
                <th>{tr('Created')}</th>
              </tr>
            </thead>
            <tbody>
              {users.slice(0, 10).map((u) => (
                <tr key={u.id}>
                  <td>{u.fullName}</td>
                  <td className="mono small">{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.isVerified ? 'yes' : 'no'}</td>
                  <td className="small">{fmtDateTime(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Shell>
  );
}
