// Admin: create, suspend and reactivate accounts.
// Writes: User (new staff account, or isSuspended flag).
import { db } from '@/lib/db';
import { guard } from '@/lib/api';
import { fail, redirectTo, str } from '@/lib/api';
import { hashPassword } from '@/lib/auth';

const ROLES = ['RECEPTIONIST', 'DOCTOR', 'MANAGER', 'ADMIN'] as const;

export async function POST(req: Request) {
  const admin = await guard(['ADMIN']);
  if (!admin) return fail(req, '/', 'Sign in as the administrator.');

  const f = await req.formData();
  const op = str(f.get('op'));

  if (op === 'suspend' || op === 'activate') {
    const userId = str(f.get('userId'));
    if (userId === admin.id) return fail(req, '/admin/users', 'You cannot suspend your own account.');
    await db.user.update({ where: { id: userId }, data: { isSuspended: op === 'suspend', failedAttempts: 0 } });
    return redirectTo(req, '/admin/users', {
      ok: op === 'suspend' ? 'Account suspended.' : 'Account reactivated.'
    });
  }

  const fullName = str(f.get('fullName'));
  const email = str(f.get('email')).toLowerCase();
  const password = str(f.get('password'));
  const role = str(f.get('role')) as (typeof ROLES)[number];
  const clinicId = str(f.get('clinicId')) || null;
  const phone = str(f.get('phone')) || null;

  if (!fullName || !email) return fail(req, '/admin/users', 'Name and email are required.');
  if (password.length < 8) return fail(req, '/admin/users', 'Password must be at least 8 characters.');
  if (!ROLES.includes(role)) return fail(req, '/admin/users', 'Choose a staff role.');

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return fail(req, '/admin/users', 'That email already has an account.');

  await db.user.create({
    data: {
      fullName,
      email,
      phone,
      role,
      clinicId,
      passwordHash: await hashPassword(password),
      isVerified: true
    }
  });

  return redirectTo(req, '/admin/users', { ok: `${role.toLowerCase()} account created for ${fullName}.` });
}
