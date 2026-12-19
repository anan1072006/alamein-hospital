// FR16.4 - mark the signed-in user's notifications as read.
import { db } from '@/lib/db';
import { fail, guard, redirectTo } from '@/lib/api';

export async function POST(req: Request) {
  const user = await guard(['PATIENT', 'RECEPTIONIST', 'DOCTOR', 'NURSE', 'MANAGER', 'ADMIN']);
  if (!user) return fail(req, '/', 'Sign in first.');

  await db.notification.updateMany({
    where: { userId: user.id, readAt: null },
    data: { readAt: new Date() }
  });

  return redirectTo(req, '/patient/notifications', { ok: 'All notifications marked as read.' });
}
