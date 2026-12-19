import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Empty } from '@/components/ui';
import { fmtDateTime } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage({
  searchParams
}: {
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['PATIENT', 'RECEPTIONIST', 'DOCTOR', 'NURSE', 'MANAGER', 'ADMIN']);
  const items = await db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
  const unread = items.filter((n) => !n.readAt).length;

  return (
    <Shell user={user} active="/patient/notifications">
      <div className="page-head">
        <div>
          <div className="crumb">{tr('Notifications')}</div>
          <h1>{tr('Your notifications')}</h1>
          <p>{tr('FR16.4 — patients are told when a complaint changes status.')}</p>
        </div>
        {unread > 0 ? (
          <form action="/api/notifications/read" method="post">
            <button className="btn secondary small" type="submit">
              {tr('Mark')} {unread} {tr('as read')}
            </button>
          </form>
        ) : null}
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="card">
        {items.length === 0 ? (
          <Empty>{tr('Nothing yet. Status changes on your complaints will appear here.')}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{tr('When')}</th>
                  <th>{tr('Notification')}</th>
                  <th>{tr('State')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((n) => (
                  <tr key={n.id}>
                    <td className="small">{fmtDateTime(n.createdAt)}</td>
                    <td>
                      <b>{n.title}</b>
                      <div className="small muted">{n.body}</div>
                    </td>
                    <td>
                      {n.readAt ? <span className="badge mute">read</span> : <span className="badge info">new</span>}
                    </td>
                    <td>{n.link ? <Link className="btn secondary small" href={n.link}>{tr('Open')}</Link> : null}</td>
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
