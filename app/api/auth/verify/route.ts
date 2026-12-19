// Process 11.3 Generate and Verify OTP Codes
// Reads and writes: User.otpCode / isVerified, and creates a Session row.
import { db } from '@/lib/db';
import { createSession, homeFor } from '@/lib/auth';
import { fail, redirectTo, str } from '@/lib/api';
import { getLocale, translateVars } from '@/lib/i18n';

export async function POST(req: Request) {
  const f = await req.formData();
  const email = str(f.get('email')).toLowerCase();
  const code = str(f.get('code'));

  const user = await db.user.findUnique({ where: { email } });
  if (!user) return fail(req, '/register', 'Start again from the registration page.');
  if (!user.otpCode) return fail(req, '/', 'That account is already verified. Please sign in.');
  if (user.otpCode !== code) return fail(req, '/verify', 'That code does not match. Check the code and try again.', );
  if (user.otpExpiresAt && user.otpExpiresAt.getTime() < Date.now()) {
    return fail(req, '/verify', 'That code has expired. Use Resend code to get a new one.');
  }

  await db.user.update({
    where: { id: user.id },
    data: { isVerified: true, otpCode: null, otpExpiresAt: null, failedAttempts: 0 }
  });

  await createSession(user.id);
  return redirectTo(req, homeFor(user.role), { ok: translateVars(getLocale(), 'msg.verified', {}) });
}
