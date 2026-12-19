// Process 9.4 Track Complaint Status + 9.5 Resolve Complaint and Notify Patient
// Writes: Complaint.status, assignedToId, resolutionNote, resolvedAt, escalatedAt.
import { db } from '@/lib/db';
import { guard } from '@/lib/api';
import { fail, redirectTo, str } from '@/lib/api';

const ALLOWED = ['OPEN', 'IN_REVIEW', 'ESCALATED', 'RESOLVED', 'CLOSED'] as const;
type Allowed = (typeof ALLOWED)[number];

export async function POST(req: Request) {
  const manager = await guard(['MANAGER', 'ADMIN']);
  if (!manager) return fail(req, '/', 'Sign in as a department manager.');

  const f = await req.formData();
  const complaintId = str(f.get('complaintId'));
  const status = str(f.get('status')) as Allowed;
  const note = str(f.get('note'));
  const back = str(f.get('back')) || '/manager/complaints';

  if (!ALLOWED.includes(status)) return fail(req, back, 'Unknown complaint status.');

  const complaint = await db.complaint.findUnique({ where: { id: complaintId } });
  if (!complaint) return fail(req, back, 'Complaint not found.');
  if (status === 'RESOLVED' && note.length < 5) {
    return fail(req, back, 'Write a short resolution note before resolving a complaint.');
  }

  const data: Record<string, unknown> = { status, assignedToId: manager.id };
  if (status === 'ESCALATED' && !complaint.escalatedAt) data.escalatedAt = new Date();
  if (status === 'RESOLVED' || status === 'CLOSED') {
    data.resolvedAt = new Date();
    if (note) data.resolutionNote = note;
  } else if (note) {
    data.resolutionNote = note;
  }

  await db.complaint.update({ where: { id: complaint.id }, data });

  // FR16.4 - tell the patient their complaint changed status.
  await db.notification.create({
    data: {
      userId: complaint.patientId,
      kind: 'COMPLAINT',
      title: `${complaint.reference} is now ${status.replace('_', ' ').toLowerCase()}`,
      body: note
        ? `The department added: ${note}`
        : `Your complaint "${complaint.subject}" changed status to ${status.replace('_', ' ').toLowerCase()}.`,
      link: `/patient/complaints/${complaint.id}`
    }
  });

  return redirectTo(req, back, { ok: `${complaint.reference} is now ${status.replace('_', ' ').toLowerCase()}.` });
}
