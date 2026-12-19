// Dark / light mode. The choice is a cookie, so it persists across pages and reloads
// and the server renders the right palette on the first paint.
import { NextResponse } from 'next/server';
import { THEME_COOKIE } from '@/lib/theme';

export async function POST(req: Request) {
  const form = await req.formData();
  const value = String(form.get('theme') ?? 'light') === 'dark' ? 'dark' : 'light';

  const referer = req.headers.get('referer');
  const back = referer ? new URL(referer) : new URL('/', req.url);
  const res = NextResponse.redirect(back, { status: 303 });
  res.cookies.set(THEME_COOKIE, value, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax'
  });
  return res;
}
