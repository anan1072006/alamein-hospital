// Process 12.0 Manage Consultation Summaries (US-19)
// Writes: Consultation (summary, diagnosis, follow-up) for one ticket.
import { db } from '@/lib/db';
import { guard } from '@/lib/api';
import { fail, redirectTo, str } from '@/lib/api';

export async function POST(req: Request) {
  const doctor = await guard(['DOCTOR', 'NURSE', 'MANAGER', 'ADMIN']);
  if (!doctor) return fail(req, '/', 'Sign in as a doctor to write a summary.');

  const f = await req.formData();
  const ticketId = str(f.get('ticketId'));
  const summary = str(f.get('summary'));
  const diagnosis = str(f.get('diagnosis'));
  const followUp = str(f.get('followUp'));

  if (summary.length < 10) return fail(req, `/doctor/tickets/${ticketId}`, 'Write a slightly longer summary.');

  const ticket = await db.queueTicket.findUnique({ where: { id: ticketId } });
  if (!ticket) return fail(req, '/doctor', 'Ticket not found.');

  await db.consultation.upsert({
    where: { ticketId },
    update: { summary, diagnosis: diagnosis || null, followUp: followUp || null, doctorId: doctor.id },
    create: { ticketId, summary, diagnosis: diagnosis || null, followUp: followUp || null, doctorId: doctor.id }
  });

  return redirectTo(req, `/doctor/tickets/${ticketId}`, { ok: 'Consultation summary saved.' });
}
