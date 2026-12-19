// Process 11.0 Manage Patient Account Verification - steps 11.1, 11.2, 11.3, 11.5
// Writes: User (Patient Account DB) with a hashed password and a fresh OTP.
import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { fail, redirectTo, str } from '@/lib/api';
import { getLocale, translateVars } from '@/lib/i18n';

export async function POST(req: Request) {
  const f = await req.formData();
  const fullName = str(f.get('fullName'));
  const email = str(f.get('email')).toLowerCase();
  const phone = str(f.get('phone'));
  const nationalId = str(f.get('nationalId'));
  const city = str(f.get('city')) || 'Alexandria';
  const password = str(f.get('password'));

  // 11.2 Validate required information
  if (!fullName || !email || !phone) return fail(req, '/register', 'Name, email and mobile are required.');
  if (password.length < 8) return fail(req, '/register', 'Password must be at least 8 characters.');

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return fail(req, '/register', 'That email is already registered. Try signing in.');

  // 11.3 Generate and verify OTP codes
  const otpCode = String(Math.floor(100000 + Math.random() * 900000));

  // 11.5 Create secure patient profile
  await db.user.create({
    data: {
      fullName,
      email,
      phone,
      nationalId: nationalId || null,
      city,
      passwordHash: await hashPassword(password),
      role: 'PATIENT',
      isVerified: false,
      otpCode,
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000)
    }
  });

  return redirectTo(req, '/verify', { email, ok: translateVars(getLocale(), 'msg.accountCreated', {}) });
}
