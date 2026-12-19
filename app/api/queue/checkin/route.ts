// Process 3.0 step 3.5 Process Remote Check-in
// "check-in status changed; position unchanged" - the queue order is never reordered.
import { db } from '@/lib/db';
import { fail, guard, redirectTo, str } from '@/lib/api';

export async function POST(req: Request) {
  const user = await guard(['PATIENT']);
  if (!user) return fail(req, '/', 'Please sign in as a patient.');

  const f = await req.formData();
  const ticketId = str(f.get('ticketId'));
  const ticket = await db.queueTicket.findUnique({ where: { id: ticketId } });
  if (!ticket || ticket.patientId !== user.id) return fail(req, '/patient', 'Ticket not found.');
  if (ticket.status === 'COMPLETED' || ticket.status === 'CANCELLED') {
    return fail(req, `/patient/tickets/${ticket.id}`, 'This visit is already closed.');
  }

  await db.queueTicket.update({ where: { id: ticket.id }, data: { checkedIn: true } });
  return redirectTo(req, `/patient/tickets/${ticket.id}`, {
    ok: 'Checked in. Your queue position has not changed.'
  });
}
