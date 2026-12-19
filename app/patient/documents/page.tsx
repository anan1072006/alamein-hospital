import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge, Empty } from '@/components/ui';
import { fmtDateTime } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function DocumentsPage({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['PATIENT', 'RECEPTIONIST', 'ADMIN']);
  const docs = await db.document.findMany({ where: { userId: user.id }, orderBy: { uploadedAt: 'desc' } });

  return (
    <Shell user={user} active="/patient/documents">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Patient portal / Documents')}</div>
          <h1>{tr('Identity documents')}</h1>
          <p>{tr('Process 11.4 Upload and Pre-validate Identity Document · FR1.3')}</p>
        </div>
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <form className="card" action="/api/documents" method="post" encType="multipart/form-data">
        <input type="hidden" name="back" value="/patient/documents" />
        <h3>{tr('Upload a national ID or passport')}</h3>
        <p className="hint">{tr('PNG, JPEG, WebP or PDF up to 3 MB. The file is pre-validated on upload.')}</p>
        <div className="row">
          <div className="field">
            <label className="label">{tr('Document type')}</label>
            <select className="input" name="kind">
              <option value="NATIONAL_ID">{tr('National ID card')}</option>
              <option value="PASSPORT">{tr('Passport')}</option>
              <option value="INSURANCE">{tr('Insurance card')}</option>
            </select>
          </div>
          <div className="field">
            <label className="label">{tr('File')}</label>
            <input className="input" type="file" name="file" accept="image/png,image/jpeg,image/webp,application/pdf" required />
          </div>
        </div>
        <button className="btn" type="submit">
          {tr('Upload document')}
        </button>
      </form>

      <div className="card">
        <h3>{tr('My documents')}</h3>
        {docs.length === 0 ? (
          <Empty>{tr('No documents uploaded yet.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('File')}</th>
                  <th>{tr('Type')}</th>
                  <th>{tr('Size')}</th>
                  <th>{tr('Uploaded')}</th>
                  <th>{tr('Pre-validation')}</th>
                  <th>{tr('Note')}</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((d) => (
                  <tr key={d.id}>
                    <td className="mono small">{d.filename}</td>
                    <td className="small">{d.kind.replace('_', ' ')}</td>
                    <td className="small">{Math.round(d.sizeBytes / 1024)} KB</td>
                    <td className="small">{fmtDateTime(d.uploadedAt)}</td>
                    <td>
                      <Badge value={d.status === 'VALIDATED' ? 'PAID' : d.status === 'REJECTED' ? 'FAILED' : 'PENDING'} text={d.status} />
                    </td>
                    <td className="small muted">{d.reviewNote ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="small muted" style={{ marginTop: 16 }}>
        <Link href="/patient">{tr('Back to the dashboard')}</Link>
      </p>
    </Shell>
  );
}
