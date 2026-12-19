import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import { db } from './db';
import type { Role, User } from '@prisma/client';

export const SESSION_COOKIE = 'pccqi_session';
const SESSION_DAYS = 7;

export function homeFor(role: Role): string {
  switch (role) {
    case 'PATIENT':
      return '/patient';
    case 'RECEPTIONIST':
      return '/reception';
    case 'DOCTOR':
      return '/doctor';
    case 'NURSE':
      return '/doctor';
    case 'MANAGER':
      return '/manager';
    case 'ADMIN':
      return '/admin';
    default:
      return '/';
  }
}

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export function checkPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function createSession(userId: string, remember = true): Promise<string> {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.session.create({ data: { token, userId, expiresAt } });
  // "Remember me" keeps the cookie for 30 days; otherwise it ends with the browser session.
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    ...(remember ? { expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } : {}),
    secure: process.env.NODE_ENV === 'production'
  });
  return token;
}

export async function destroySession(): Promise<void> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) {
    await db.session.deleteMany({ where: { token } });
  }
  cookies().delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<User | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { token },
    include: { user: true }
  });
  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) return null;
  if (session.user.isSuspended) return null;
  return session.user;
}

/** Guard a page or route: sends anonymous visitors to the login page. */
export async function requireUser(roles?: Role[]): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect('/?err=' + encodeURIComponent('Please sign in to continue.'));
  if (roles && !roles.includes(user.role)) redirect(homeFor(user.role));
  return user;
}
