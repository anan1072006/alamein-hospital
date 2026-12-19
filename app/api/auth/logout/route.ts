import { destroySession } from '@/lib/auth';
import { redirectTo } from '@/lib/api';
import { getLocale, translateVars } from '@/lib/i18n';

export async function POST(req: Request) {
  await destroySession();
  return redirectTo(req, '/', { ok: translateVars(getLocale(), 'msg.signedOut', {}) });
}
