import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function CompetencyPage({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['MANAGER', 'ADMIN']);
  const year = new Date().getFullYear();
  const rows = await db.competency.findMany({ include: { staff: true }, orderBy: { score: 'desc' } });

  const gaps = rows.filter((r) => r.score < 80 || r.privilege !== 'ACTIVE');

  return (
    <Shell user={user} active="/manager/competency">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/manager">{tr('Department')}</Link> / {tr('Competency')}
          </div>
          <h1>{tr('Clinical competency and privileges')}</h1>
          <p>{tr('FR11.1–FR11.4 · annual scores, procedure privileges and training gaps')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Staff assessed')} v={rows.length} d={`${year} cycle`} />
        <Stat k={tr('Active privileges')} v={rows.filter((r) => r.privilege === 'ACTIVE').length} d={tr('cleared to practise')} />
        <Stat k={tr('Restricted')} v={rows.filter((r) => r.privilege !== 'ACTIVE').length} d={tr('need review')} />
        <Stat
          k={tr('Average score')}
          v={rows.length ? Math.round(rows.reduce((s, r) => s + r.score, 0) / rows.length) : 0}
          d={tr('out of 100')}
        />
      </div>

      <div className="card">
        <h3>{tr('Competency scores (FR11.1)')}</h3>
        {rows.length === 0 ? (
          <Empty>{tr('No competency records yet.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Staff')}</th>
                  <th>{tr('Year')}</th>
                  <th>{tr('Score')}</th>
                  <th>{tr('Privilege status')}</th>
                  <th>{tr('Required training')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.staff.fullName}</td>
                    <td>{r.year}</td>
                    <td>
                      <b>{r.score}</b>
                      <div className="bar" style={{ marginTop: 4, width: 120 }}>
                        <span style={{ width: r.score + '%' }} />
                      </div>
                    </td>
                    <td>
                      <Badge
                        value={r.privilege === 'ACTIVE' ? 'PAID' : r.privilege === 'RESTRICTED' ? 'FAILED' : 'PENDING'}
                        text={tr(r.privilege)}
                      />
                    </td>
                    <td className="small">{r.requiredModule ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h3>{tr('Competency gap report (FR11.3)')}</h3>
        {gaps.length === 0 ? (
          <div className="alert ok">{tr('No gaps. Everyone is above 80 with an active privilege.')}</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>{tr('Staff')}</th>
                <th>{tr('Gap')}</th>
                <th>{tr('Action')}</th>
              </tr>
            </thead>
            <tbody>
              {gaps.map((g) => (
                <tr key={g.id}>
                  <td>{g.staff.fullName}</td>
                  <td className="small">
                    {g.score < 80 ? `Score ${g.score} is below the 80 threshold` : ''}
                    {g.score < 80 && g.privilege !== 'ACTIVE' ? ' · ' : ''}
                    {g.privilege !== 'ACTIVE' ? `Privilege ${g.privilege.toLowerCase()}` : ''}
                  </td>
                  <td className="small">
                    {g.requiredModule ? `Complete: ${g.requiredModule}` : 'Schedule a competency review'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Shell>
  );
}
