// Process 6.0 / 7.0 - move a ticket through the queue (call, serve, complete, cancel).
// Sequence diagram "Manage Patient Queue" (Doctor): updateAttendance -> updateTicketStatus.
// Writes: QueueTicket.status, calledAt, completedAt.
import { db } from '@/lib/db';
import { guard } from '@/lib/api';
import { fail, redirectTo, str } from '@/lib/api';

const ALLOWED = ['WAITING', 'CALLED', 'SERVING', 'COMPLETED', 'CANCELLED'] as const;
type Allowed = (typeof ALLOWED)[number];

export async function POST(req: Request) {
  const staff = await guard(['RECEPTIONIST', 'DOCTOR', 'MANAGER', 'ADMIN']);
  if (!staff) return fail(req, '/', 'Sign in as staff to change a ticket.');

  const f = await req.formData();
  const ticketId = str(f.get('ticketId'));
  const status = str(f.get('status')) as Allowed;
  const back = str(f.get('back')) || '/reception/queue';

  if (!ALLOWED.includes(status)) return fail(req, back, 'Unknown ticket status.');

  const ticket = await db.queueTicket.findUnique({ where: { id: ticketId } });
  if (!ticket) return fail(req, back, 'Ticket not found.');

  const data: Record<string, unknown> = { status };
  if (status === 'CALLED') data.calledAt = new Date();
  if (status === 'COMPLETED') data.completedAt = new Date();
  if (status === 'CANCELLED') data.completedAt = new Date();

  await db.queueTicket.update({ where: { id: ticket.id }, data });

  return redirectTo(req, back, { ok: `Ticket ${ticket.ticketNo} is now ${status.toLowerCase()}.` });
}
