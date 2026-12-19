// Process 5.0 Manage Payment Transactions - steps 5.2, 5.3, 5.5, 5.6
// External entity: "Stripe / Paymob Simulator". No real money moves; the simulator
// approves every card except 4000 0000 0000 0002, which it declines.
// Writes: Payment (status, cardLast4, gateway, paidAt) for the given ticket.
import { db } from '@/lib/db';
import { fail, guard, redirectTo, str } from '@/lib/api';

export async function POST(req: Request) {
  const user = await guard(['PATIENT']);
  if (!user) return fail(req, '/', 'Please sign in as a patient.');

  const f = await req.formData();
  const ticketId = str(f.get('ticketId'));
  const cardNumber = str(f.get('cardNumber')).replace(/\s+/g, '');
  const expiry = str(f.get('expiry'));
  const cvv = str(f.get('cvv'));

  const ticket = await db.queueTicket.findUnique({
    where: { id: ticketId },
    include: { payment: true, clinic: true }
  });
  if (!ticket || ticket.patientId !== user.id) return fail(req, '/patient', 'Ticket not found.');
  if (!ticket.payment) return fail(req, `/patient/tickets/${ticket.id}`, 'This ticket has no payment to settle.');
  if (ticket.payment.status === 'PAID') {
    return redirectTo(req, `/patient/tickets/${ticket.id}`, { ok: 'This ticket was already paid.' });
  }

  // 5.2 Validate Payment Details
  if (!/^\d{15,16}$/.test(cardNumber)) {
    return fail(req, `/patient/pay/${ticket.id}`, 'Card number must be 15 or 16 digits.');
  }
  if (!/^\d{2}\/\d{2}$/.test(expiry)) {
    return fail(req, `/patient/pay/${ticket.id}`, 'Expiry must look like MM/YY.');
  }
  if (!/^\d{3,4}$/.test(cvv)) {
    return fail(req, `/patient/pay/${ticket.id}`, 'CVV must be 3 or 4 digits.');
  }

  // 5.3 Process Online Payment - the simulator's answer decides the branch
  const declined = cardNumber === '4000000000000002';
  const last4 = cardNumber.slice(-4);

  // 5.5 Update Payment Transaction
  await db.payment.update({
    where: { id: ticket.payment.id },
    data: declined
      ? { status: 'FAILED', cardLast4: last4, gateway: 'STRIPE_SIMULATOR' }
      : {
          status: 'PAID',
          cardLast4: last4,
          gateway: 'STRIPE_SIMULATOR',
          paidAt: new Date(),
          recordedById: user.id
        }
  });

  if (declined) {
    return fail(req, `/patient/pay/${ticket.id}`, 'The gateway declined that card. Try 4242 4242 4242 4242.');
  }

  // 5.6 Generate Payment Receipt - the reference is shown on the ticket page
  return redirectTo(req, `/patient/tickets/${ticket.id}`, {
    ok: `Payment of EGP ${ticket.payment.amount} approved by the simulator (ref ${ticket.payment.reference}).`
  });
}
