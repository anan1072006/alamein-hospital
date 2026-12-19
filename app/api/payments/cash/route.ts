// Process 5.0 step 5.4 Process Reception Cash + 5.5 Update Payment Transaction
// Writes: Payment (status PAID, paidAt, recordedById) - the cash collection ledger.
import { db } from '@/lib/db';
import { guard } from '@/lib/api';
import { fail, redirectTo, str } from '@/lib/api';

export async function POST(req: Request) {
  const staff = await guard(['RECEPTIONIST', 'ADMIN']);
  if (!staff) return fail(req, '/', 'Sign in as a receptionist to record cash.');

  const f = await req.formData();
  const paymentId = str(f.get('paymentId'));
  const back = str(f.get('back')) || '/reception/payments';

  const payment = await db.payment.findUnique({ where: { id: paymentId }, include: { ticket: true } });
  if (!payment) return fail(req, back, 'Payment not found.');
  if (payment.status === 'PAID') return fail(req, back, 'That payment is already recorded.');

  await db.payment.update({
    where: { id: payment.id },
    data: { status: 'PAID', method: 'CASH', paidAt: new Date(), recordedById: staff.id }
  });

  return redirectTo(req, back, {
    ok: `Cash of EGP ${payment.amount} recorded for ticket ${payment.ticket.ticketNo} (ref ${payment.reference}).`
  });
}
