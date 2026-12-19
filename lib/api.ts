import { NextResponse } from 'next/server';
import { getCurrentUser } from './auth';
import type { Role, User } from '@prisma/client';

/** Redirect back to a page after a form POST, carrying a message. */
export function redirectTo(req: Request, path: string, params: Record<string, string | undefined> = {}) {
  const url = new URL(path, req.url);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') url.searchParams.set(k, v);
  }
  return NextResponse.redirect(url, { status: 303 });
}

export function ok(req: Request, path: string, message: string) {
  return redirectTo(req, path, { ok: message });
}

export function fail(
  req: Request,
  path: string,
  message: string,
  extra: Record<string, string | undefined> = {}
) {
  return redirectTo(req, path, { ...extra, err: message });
}

/** Returns the signed-in user if their role is allowed, otherwise null. */
export async function guard(roles: Role[]): Promise<User | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  if (!roles.includes(user.role)) return null;
  return user;
}

export function str(v: FormDataEntryValue | null): string {
  return typeof v === 'string' ? v.trim() : '';
}

export function num(v: FormDataEntryValue | null, fallback = 0): number {
  const n = Number(str(v));
  return Number.isFinite(n) ? n : fallback;
}
