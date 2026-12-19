// Process 11.3 - regenerate a one-time code for an unverified account.
import { db } from '@/lib/db';
import { fail, redirectTo, str } from '@/lib/api';
import { getLocale, translateVars } from '@/lib/i18n';

export async function POST(req: Request) {
  const f = await req.formData();
  const email = str(f.get('email')).toLowerCase();
  const user = await db.user.findUnique({ where: { email } });
  if (!user) return fail(req, '/register', 'Start again from the registration page.');

  const otpCode = String(Math.floor(100000 + Math.random() * 900000));
  await db.user.update({
    where: { id: user.id },
    data: { otpCode, otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000) }
  });
  return redirectTo(req, '/verify', { email, ok: translateVars(getLocale(), 'msg.codeSent', {}) });
}
