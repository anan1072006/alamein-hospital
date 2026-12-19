// FR5.2 - complete password recovery with a valid token.
// Writes: User.passwordHash, PasswordReset.usedAt, and clears existing sessions.
import { db } from '@/lib/db';
import { fail, redirectTo, str } from '@/lib/api';
import { getLocale, translateVars } from '@/lib/i18n';
import { hashPassword } from '@/lib/auth';

export async function POST(req: Request) {
  const f = await req.formData();
  const token = str(f.get('token'));
  const password = str(f.get('password'));

  if (password.length < 8) return fail(req, '/reset', 'Password must be at least 8 characters.', { token });

  const reset = await db.passwordReset.findUnique({ where: { token }, include: { user: true } });
  if (!reset) return fail(req, '/forgot', 'That reset link is not valid. Request a new one.');
  if (reset.usedAt) return fail(req, '/forgot', 'That link has already been used.');
  if (reset.expiresAt.getTime() < Date.now()) return fail(req, '/forgot', 'That link has expired. Request a new one.');

  await db.user.update({
    where: { id: reset.userId },
    data: { passwordHash: await hashPassword(password), failedAttempts: 0, isSuspended: false }
  });
  await db.passwordReset.update({ where: { id: reset.id }, data: { usedAt: new Date() } });
  // Any existing session is invalidated when the password changes.
  await db.session.deleteMany({ where: { userId: reset.userId } });

  return redirectTo(req, '/', { ok: translateVars(getLocale(), 'msg.passwordUpdated', {}) });
}
