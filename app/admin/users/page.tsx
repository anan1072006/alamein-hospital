import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { fmtDateTime } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function AdminUsers({
  searchParams
}: {
  searchParams: { role?: string; ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['ADMIN']);
  const role = searchParams.role && searchParams.role !== 'all' ? searchParams.role : null;

  const [users, clinics] = await Promise.all([
    db.user.findMany({
      where: role ? { role: role as 'PATIENT' } : {},
      include: { clinic: true },
      orderBy: [{ role: 'asc' }, { fullName: 'asc' }]
    }),
    db.clinic.findMany({ orderBy: { name: 'asc' } })
  ]);

  return (
    <Shell user={user} active="/admin/users">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Administration / Users')}</div>
          <h1>{tr('User accounts')}</h1>
          <p>{tr('Process 1.0 and 11.0 · accounts, roles and suspension')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        {['PATIENT', 'RECEPTIONIST', 'DOCTOR', 'MANAGER', 'ADMIN'].map((r) => (
          <Stat key={r} k={r} v={users.filter((u) => u.role === r).length} d="accounts" />
        ))}
      </div>

      <form className="card" action="/api/admin/users" method="post">
        <h3>{tr('Create a staff account')}</h3>
        <input type="hidden" name="op" value="create" />
        <div className="row">
          <div className="field">
            <label className="label">{tr('Full name *')}</label>
            <input className="input" name="fullName" required />
          </div>
          <div className="field">
            <label className="label">{tr('Email *')}</label>
            <input className="input" name="email" type="email" required />
          </div>
        </div>
        <div className="row">
          <div className="field">
            <label className="label">{tr('Temporary password *')}</label>
            <input className="input" name="password" required minLength={8} defaultValue="Passw0rd!" />
          </div>
          <div className="field">
            <label className="label">{tr('Role *')}</label>
            <select className="input" name="role" required defaultValue="RECEPTIONIST">
              <option value="RECEPTIONIST">{tr('Receptionist')}</option>
              <option value="DOCTOR">{tr('Doctor')}</option>
              <option value="MANAGER">{tr('Department Manager')}</option>
              <option value="ADMIN">{tr('System Administrator')}</option>
            </select>
          </div>
        </div>
        <div className="row">
          <div className="field">
            <label className="label">{tr('Assigned clinic (staff only)')}</label>
            <select className="input" name="clinicId">
              <option value="">{tr('No clinic')}</option>
              {clinics.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">{tr('Phone')}</label>
            <input className="input" name="phone" />
          </div>
        </div>
        <button className="btn" type="submit">
          {tr('Create account')}
        </button>
      </form>

      <div className="card">
        <div className="split" style={{ marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>{tr('All accounts')}</h3>
          <div className="pill-row right">
            {['all', 'PATIENT', 'RECEPTIONIST', 'DOCTOR', 'MANAGER', 'ADMIN'].map((r) => (
              <a key={r} className={'btn small ' + (role === r || (!role && r === 'all') ? '' : 'secondary')} href={`/admin/users?role=${r}`}>
                {r === 'all' ? 'All' : r.toLowerCase()}
              </a>
            ))}
          </div>
        </div>

        {users.length === 0 ? (
          <Empty>{tr('No accounts for this filter.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Name')}</th>
                  <th>{tr('Email')}</th>
                  <th>{tr('Role')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Verified')}</th>
                  <th>{tr('State')}</th>
                  <th>{tr('Created')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.fullName}</td>
                    <td className="mono small">{u.email}</td>
                    <td>
                      <Badge value="BOOKED" text={u.role} />
                    </td>
                    <td className="small">{u.clinic?.name ?? '—'}</td>
                    <td>{u.isVerified ? 'yes' : 'no'}</td>
                    <td>
                      {u.isSuspended ? <Badge value="FAILED" text="suspended" /> : <Badge value="PAID" text="active" />}
                    </td>
                    <td className="small">{fmtDateTime(u.createdAt)}</td>
                    <td>
                      <form action="/api/admin/users" method="post">
                        <input type="hidden" name="userId" value={u.id} />
                        <input type="hidden" name="op" value={u.isSuspended ? 'activate' : 'suspend'} />
                        <button className="btn secondary small" type="submit" disabled={u.id === user.id}>
                          {u.isSuspended ? 'Activate' : 'Suspend'}
                        </button>
                      </form>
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
