// Process 1.0 Manage User Authentication (sequence diagram: Manage User Authentication)
// Reads: User (findByUsername) and verifies the bcrypt hash.
// Writes: User.failedAttempts, User.isSuspended (suspend at 10 failures) and a Session row.
import { db } from '@/lib/db';
import { getLocale, translateVars } from '@/lib/i18n';
import { checkPassword, createSession, homeFor } from '@/lib/auth';
import { fail, redirectTo, str } from '@/lib/api';

const MAX_ATTEMPTS = 10;

export async function POST(req: Request) {
  const f = await req.formData();
  const email = str(f.get('email')).toLowerCase();
  const password = str(f.get('password'));
  const locale = getLocale();

  const user = await db.user.findUnique({ where: { email } });
  if (!user) return fail(req, '/', translateVars(locale, 'msg.badCredentials', {}));
  if (user.isSuspended) return fail(req, '/', translateVars(locale, 'msg.suspended', {}));

  const valid = await checkPassword(password, user.passwordHash);
  if (!valid) {
    const failedAttempts = user.failedAttempts + 1;
    const suspend = failedAttempts >= MAX_ATTEMPTS;
    await db.user.update({
      where: { id: user.id },
      data: { failedAttempts, isSuspended: suspend }
    });
    return fail(
      req,
      '/',
      suspend
        ? translateVars(locale, 'msg.suspendedAfter', {})
        : translateVars(locale, 'msg.badCredentialsAttempt', {
            n: String(failedAttempts),
            max: String(MAX_ATTEMPTS)
          })
    );
  }

  if (!user.isVerified)
    return redirectTo(req, '/verify', { email: user.email, ok: translateVars(locale, 'msg.notVerified', {}) });

  await db.user.update({ where: { id: user.id }, data: { failedAttempts: 0 } });
  await createSession(user.id, str(f.get('remember')) === 'on');
  return redirectTo(req, homeFor(user.role), {
    ok: translateVars(locale, 'msg.signedIn', { name: user.fullName })
  });
}
