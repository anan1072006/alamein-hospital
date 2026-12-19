import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty, Stat } from '@/components/ui';
import { fmtDateTime } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const ACCREDITATION_THRESHOLD = 70;

export default async function SafetyPage({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['MANAGER', 'ADMIN']);
  const audits = await db.safetyAudit.findMany({
    include: { clinic: true, auditor: true },
    orderBy: { createdAt: 'desc' }
  });

  const below = audits.filter((a) => a.score < ACCREDITATION_THRESHOLD);

  return (
    <Shell user={user} active="/manager/safety">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href="/manager">{tr('Department')}</Link> / {tr('Safety audits')}
          </div>
          <h1>{tr('Clinical safety audits')}</h1>
          <p>FR12.1–FR12.4 · findings, severity and accreditation threshold ({ACCREDITATION_THRESHOLD})</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      {below.length > 0 ? (
        <div className="alert err">
          <b>{below.length} audit{below.length > 1 ? 's are' : ' is'} below the accreditation threshold</b> and
          {below.length > 1 ? ' have' : ' has'} been escalated to the department manager automatically (FR12.4).
        </div>
      ) : null}

      <div className="grid g4" style={{ marginBottom: 16 }}>
        <Stat k={tr('Audits')} v={audits.length} d="recorded" />
        <Stat k={tr('Below threshold')} v={below.length} d={`score under ${ACCREDITATION_THRESHOLD}`} />
        <Stat k={tr('Critical findings')} v={audits.filter((a) => a.severity === 'CRITICAL' || a.severity === 'HIGH').length} d={tr('high or critical')} />
        <Stat
          k={tr('Average score')}
          v={audits.length ? Math.round(audits.reduce((s, a) => s + a.score, 0) / audits.length) : 0}
          d={tr('across clinics')}
        />
      </div>

      <div className="card">
        <h3>{tr('Audit register')}</h3>
        {audits.length === 0 ? (
          <Empty>{tr('No audits recorded.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('Date')}</th>
                  <th>{tr('Clinic')}</th>
                  <th>{tr('Audit')}</th>
                  <th>{tr('Findings')}</th>
                  <th>{tr('Severity')}</th>
                  <th>{tr('Score')}</th>
                  <th>{tr('Escalated')}</th>
                  <th>{tr('Auditor')}</th>
                </tr>
              </thead>
              <tbody>
                {audits.map((a) => (
                  <tr key={a.id}>
                    <td className="small">{fmtDateTime(a.createdAt)}</td>
                    <td>{a.clinic.name}</td>
                    <td>{a.title}</td>
                    <td className="small muted">{a.findings}</td>
                    <td>
                      <Badge
                        value={
                          a.severity === 'CRITICAL' || a.severity === 'HIGH'
                            ? 'FAILED'
                            : a.severity === 'MEDIUM'
                              ? 'PENDING'
                              : 'PAID'
                        }
                        text={a.severity}
                      />
                    </td>
                    <td>
                      <b style={{ color: a.score < ACCREDITATION_THRESHOLD ? '#b42318' : '#0f7b5f' }}>{a.score}</b>
                    </td>
                    <td>{a.escalated ? <Badge value="FAILED" text="yes" /> : <span className="muted small">no</span>}</td>
                    <td className="small">{a.auditor.fullName}</td>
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
