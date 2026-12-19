// Arabic / English. The choice is a cookie, so every page renders in the chosen
// language on the server and the document direction is right on the first paint.
import { NextResponse } from 'next/server';
import { LOCALE_COOKIE } from '@/lib/i18n';

export async function POST(req: Request) {
  const form = await req.formData();
  const value = String(form.get('locale') ?? 'en') === 'ar' ? 'ar' : 'en';

  const referer = req.headers.get('referer');
  const back = referer ? new URL(referer) : new URL('/', req.url);
  const res = NextResponse.redirect(back, { status: 303 });
  res.cookies.set(LOCALE_COOKIE, value, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
  return res;
}
