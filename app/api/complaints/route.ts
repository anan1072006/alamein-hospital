// Process 9.0 Manage Patient Complaints - steps 9.1, 9.2, 9.3
// FR16.5: the 48-hour escalation deadline is stored on the complaint when it is registered,
// so the manager screen can escalate it automatically once the deadline passes.
// Writes: Complaint (Patient Complaint DB).
import { db } from '@/lib/db';
import { fail, guard, redirectTo, str } from '@/lib/api';
import { ref } from '@/lib/utils';

const CATEGORIES = [
  'Waiting time',
  'Staff conduct',
  'Communication',
  'Cleanliness',
  'Billing',
  'Accessibility',
  'Clinical care',
  'Other'
];

export async function POST(req: Request) {
  const user = await guard(['PATIENT']);
  if (!user) return fail(req, '/', 'Please sign in as a patient.');

  const f = await req.formData();
  const clinicId = str(f.get('clinicId'));
  const category = str(f.get('category'));
  const subject = str(f.get('subject'));
  const description = str(f.get('description'));
  const priority = str(f.get('priority')) || 'NORMAL';

  // 9.2 Validate Patient and Complaint Data
  if (!subject || subject.length < 4) return fail(req, '/patient/complaints', 'Give the complaint a short subject.');
  if (!description || description.length < 10) {
    return fail(req, '/patient/complaints', 'Describe what happened in at least a sentence.');
  }
  if (!CATEGORIES.includes(category)) return fail(req, '/patient/complaints', 'Choose a complaint category.');
  const clinic = await db.clinic.findUnique({ where: { id: clinicId } });
  if (!clinic) return fail(req, '/patient/complaints', 'Choose the clinic the complaint is about.');

  // 9.3 Register Complaint and Reference (reference number + 48h SLA clock)
  const complaint = await db.complaint.create({
    data: {
      reference: ref('CMP'),
      patientId: user.id,
      clinicId: clinic.id,
      category,
      subject,
      description,
      priority,
      status: 'OPEN',
      slaDueAt: new Date(Date.now() + 48 * 60 * 60 * 1000)
    }
  });

  return redirectTo(req, `/patient/complaints/${complaint.id}`, {
    ok: `Complaint registered as ${complaint.reference}. The department has 48 hours to respond.`
  });
}
