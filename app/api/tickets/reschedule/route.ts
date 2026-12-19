// FR14.2 / FR14.3 - the patient reschedules their own ticket to another free slot.
// Writes: QueueTicket (new date, slot, position), TicketChange (audit row).
import { db } from '@/lib/db';
import { fail, guard, redirectTo, str } from '@/lib/api';
import { slotsFor, todayStr } from '@/lib/utils';

export async function POST(req: Request) {
  const user = await guard(['PATIENT']);
  if (!user) return fail(req, '/', 'Sign in as a patient.');

  const f = await req.formData();
  const ticketId = str(f.get('ticketId'));
  const date = str(f.get('date'));
  const slot = str(f.get('slot'));

  const ticket = await db.queueTicket.findUnique({ where: { id: ticketId }, include: { clinic: true } });
  if (!ticket || ticket.patientId !== user.id) return fail(req, '/patient', 'Ticket not found.');
  if (!['WAITING', 'CALLED'].includes(ticket.status)) {
    return fail(req, `/patient/tickets/${ticket.id}`, 'Only a ticket that has not been seen yet can be moved.');
  }
  if (!date || date < todayStr()) return fail(req, `/patient/tickets/${ticket.id}`, 'Pick today or a later date.');
  if (!slotsFor(ticket.clinic).includes(slot)) {
    return fail(req, `/patient/tickets/${ticket.id}`, 'Pick one of the listed slots.');
  }

  const clash = await db.queueTicket.findFirst({
    where: {
      clinicId: ticket.clinicId,
      queueDate: date,
      appointmentAt: slot,
      status: { not: 'CANCELLED' },
      id: { not: ticket.id }
    }
  });
  if (clash) return fail(req, `/patient/tickets/${ticket.id}`, `The ${slot} slot is already taken.`);

  const booked = await db.queueTicket.count({
    where: { clinicId: ticket.clinicId, queueDate: date, status: { not: 'CANCELLED' }, id: { not: ticket.id } }
  });
  if (booked >= ticket.clinic.dailyCapacity) {
    return fail(req, `/patient/tickets/${ticket.id}`, 'That date is fully booked for this clinic.');
  }

  await db.queueTicket.update({
    where: { id: ticket.id },
    data: {
      queueDate: date,
      appointmentAt: slot,
      position: booked + 1,
      changes: {
        create: {
          kind: 'RESCHEDULE',
          fromDate: ticket.queueDate,
          fromSlot: ticket.appointmentAt,
          toDate: date,
          toSlot: slot,
          byId: user.id
        }
      }
    }
  });

  return redirectTo(req, `/patient/tickets/${ticket.id}`, {
    ok: `Moved to ${date} at ${slot}. Your new queue position is ${booked + 1}.`
  });
}
