// FR5.2 - request password recovery. Creates a single-use token that expires in 30 minutes.
// The email is simulated: the reset link is shown on the next screen.
// Writes: PasswordReset row.
import { db } from '@/lib/db';
import { fail, redirectTo, str } from '@/lib/api';
import { getLocale, translateVars } from '@/lib/i18n';
import { randomBytes } from 'crypto';

export async function POST(req: Request) {
  const f = await req.formData();
  const email = str(f.get('email')).toLowerCase();

  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    // Do not reveal whether an account exists.
    return redirectTo(req, '/forgot', { ok: translateVars(getLocale(), 'msg.resetSent', {}) });
  }

  const token = randomBytes(24).toString('hex');
  await db.passwordReset.create({
    data: { userId: user.id, token, expiresAt: new Date(Date.now() + 30 * 60 * 1000) }
  });

  return redirectTo(req, '/reset', { token, email });
}
