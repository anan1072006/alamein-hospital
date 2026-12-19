// Process 14.0 FR4.1 / FR4.3 - change a terminal's status (open, busy, closed).
// Writes: Terminal.status, updatedAt.
import { db } from '@/lib/db';
import { fail, guard, redirectTo, str } from '@/lib/api';

const ALLOWED = ['OPEN', 'BUSY', 'CLOSED'] as const;
type Allowed = (typeof ALLOWED)[number];

export async function POST(req: Request) {
  const staff = await guard(['RECEPTIONIST', 'MANAGER', 'ADMIN']);
  if (!staff) return fail(req, '/', 'Sign in as reception to manage terminals.');

  const f = await req.formData();
  const terminalId = str(f.get('terminalId'));
  const status = str(f.get('status')) as Allowed;
  if (!ALLOWED.includes(status)) return fail(req, '/reception/terminals', 'Unknown terminal status.');

  const terminal = await db.terminal.findUnique({ where: { id: terminalId }, include: { clinic: true } });
  if (!terminal) return fail(req, '/reception/terminals', 'Terminal not found.');

  await db.terminal.update({ where: { id: terminal.id }, data: { status, updatedAt: new Date() } });
  return redirectTo(req, '/reception/terminals', {
    ok: `${terminal.name} is now ${status.toLowerCase()}.`
  });
}
