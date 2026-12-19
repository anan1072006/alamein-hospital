// FR14.1 / FR14.3 / FR14.4 - cancel a ticket. Patients cancel their own; staff can cancel any.
// Writes: QueueTicket.status, Payment.status (refund), TicketChange (audit row).
import { db } from '@/lib/db';
import { fail, guard, redirectTo, str } from '@/lib/api';

export async function POST(req: Request) {
  const user = await guard(['PATIENT', 'RECEPTIONIST', 'MANAGER', 'ADMIN']);
  if (!user) return fail(req, '/', 'Sign in first.');

  const f = await req.formData();
  const ticketId = str(f.get('ticketId'));
  const back = str(f.get('back')) || (user.role === 'PATIENT' ? '/patient' : '/reception/queue');

  const ticket = await db.queueTicket.findUnique({ where: { id: ticketId }, include: { payment: true } });
  if (!ticket) return fail(req, back, 'Ticket not found.');
  if (user.role === 'PATIENT' && ticket.patientId !== user.id) return fail(req, back, 'That ticket is not yours.');
  if (['COMPLETED', 'CANCELLED'].includes(ticket.status)) {
    return fail(req, back, 'That ticket is already closed.');
  }

  await db.queueTicket.update({
    where: { id: ticket.id },
    data: {
      status: 'CANCELLED',
      completedAt: new Date(),
      changes: { create: { kind: 'CANCEL', fromDate: ticket.queueDate, fromSlot: ticket.appointmentAt, byId: user.id } }
    }
  });

  let refunded = false;
  if (ticket.payment && ticket.payment.status === 'PAID') {
    await db.payment.update({ where: { id: ticket.payment.id }, data: { status: 'REFUNDED' } });
    refunded = true;
  }

  return redirectTo(req, back, {
    ok: `Ticket ${ticket.ticketNo} cancelled.${refunded ? ' The payment is marked for refund.' : ''}`
  });
}
