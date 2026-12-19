// Process 14.0 FR4.2 / FR4.4 - re-route a waiting walk-in to a terminal in another clinic
// when the original desk is overloaded.
// Writes: QueueTicket (clinic, terminal, new position), TerminalTransfer (the movement record).
import { db } from '@/lib/db';
import { fail, guard, redirectTo, str } from '@/lib/api';
import { todayStr } from '@/lib/utils';

export async function POST(req: Request) {
  const staff = await guard(['RECEPTIONIST', 'MANAGER', 'ADMIN']);
  if (!staff) return fail(req, '/', 'Sign in as reception to move a ticket.');

  const f = await req.formData();
  const ticketId = str(f.get('ticketId'));
  const toTerminalId = str(f.get('toTerminalId'));
  const reason = str(f.get('reason')) || 'Desk overloaded';

  const ticket = await db.queueTicket.findUnique({ where: { id: ticketId }, include: { clinic: true } });
  if (!ticket) return fail(req, '/reception/terminals', 'Ticket not found.');
  if (ticket.status !== 'WAITING') {
    return fail(req, '/reception/terminals', 'Only a waiting ticket can be moved to another terminal.');
  }

  const terminal = await db.terminal.findUnique({ where: { id: toTerminalId }, include: { clinic: true } });
  if (!terminal) return fail(req, '/reception/terminals', 'Choose a terminal.');
  if (terminal.status !== 'OPEN') {
    return fail(req, '/reception/terminals', `${terminal.name} is ${terminal.status.toLowerCase()}, pick an open one.`);
  }
  if (terminal.clinicId === ticket.clinicId) {
    return fail(req, '/reception/terminals', 'That ticket is already in this clinic.');
  }

  const booked = await db.queueTicket.count({
    where: { clinicId: terminal.clinicId, queueDate: todayStr(), status: { not: 'CANCELLED' } }
  });
  if (booked >= terminal.clinic.dailyCapacity) {
    return fail(req, '/reception/terminals', `${terminal.clinic.name} has reached its daily capacity.`);
  }

  await db.queueTicket.update({
    where: { id: ticket.id },
    data: { clinicId: terminal.clinicId, position: booked + 1 }
  });

  await db.terminalTransfer.create({
    data: {
      ticketId: ticket.id,
      toTerminalId: terminal.id,
      reason,
      movedById: staff.id
    }
  });

  return redirectTo(req, '/reception/terminals', {
    ok: `Ticket ${ticket.ticketNo} moved from ${ticket.clinic.name} to ${terminal.name} at position ${booked + 1}.`
  });
}
