import { destroySession } from '@/lib/auth';
import { redirectTo } from '@/lib/api';

export async function POST(req: Request) {
  await destroySession();
  return redirectTo(req, '/', { ok: 'Signed out.' });
}
