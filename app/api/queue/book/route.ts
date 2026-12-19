// Process 3.0 Manage Queue Booking - steps 3.1 to 3.4
// Sequence diagram "Manage Queue Booking": bookTicket -> searchPatient -> reserveSlot
//   -> new QueueTicket -> saveTicket -> getQueuePosition -> display(ticket + position)
// Writes: QueueTicket (Queue Ticket Store) + Payment (Payment Transaction DB, PENDING)
import { db } from '@/lib/db';
import { guard } from '@/lib/api';
import { fail, redirectTo, str } from '@/lib/api';
import { ref, slotsFor, todayStr } from '@/lib/utils';

export async function POST(req: Request) {
  const user = await guard(['PATIENT']);
  if (!user) return fail(req, '/', 'Please sign in as a patient to book.');

  const f = await req.formData();
  const clinicId = str(f.get('clinicId'));
  const date = str(f.get('date'));
  const slot = str(f.get('slot'));

  // 3.2 Validate Patient and Slot
  const clinic = await db.clinic.findUnique({ where: { id: clinicId } });
  if (!clinic) return fail(req, '/patient/book', 'That clinic no longer exists.');
  if (!date || date < todayStr()) return fail(req, '/patient/book', 'Choose today or a later date.');
  if (!slotsFor(clinic).includes(slot)) return fail(req, '/patient/book', 'Choose one of the listed slots.');

  const booked = await db.queueTicket.count({
    where: { clinicId, queueDate: date, status: { not: 'CANCELLED' } }
  });
  if (booked >= clinic.dailyCapacity) {
    return fail(req, '/patient/book', 'That clinic is fully booked for the chosen date.');
  }

  const clash = await db.queueTicket.findFirst({
    where: { clinicId, queueDate: date, appointmentAt: slot, status: { not: 'CANCELLED' } }
  });
  if (clash) return fail(req, '/patient/book', `The ${slot} slot was just taken. Pick another one.`);

  // 3.4 Assign Chronological Queue Position - the position counts every ticket on that
  // clinic-day in arrival order, so online bookings and walk-ins share one queue (FR13.2).
  const position = booked + 1;
  const ticketNo = `Q-${clinic.code}-${date.slice(5).replace('-', '')}-${String(position).padStart(3, '0')}`;

  // 3.3 Create Booking and Ticket
  const ticket = await db.queueTicket.create({
    data: {
      ticketNo,
      patientId: user.id,
      clinicId: clinic.id,
      type: 'BOOKED',
      status: 'WAITING',
      queueDate: date,
      position,
      appointmentAt: slot,
      createdById: user.id,
      payment: {
        create: {
          reference: ref('PAY'),
          amount: clinic.fee,
          method: 'ONLINE',
          status: 'PENDING'
        }
      }
    }
  });

  return redirectTo(req, `/patient/tickets/${ticket.id}`, {
    ok: `Booked. Your ticket is ${ticket.ticketNo}, queue position ${position}.`
  });
}
