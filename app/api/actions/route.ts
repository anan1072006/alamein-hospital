// Process 10.0 steps 10.1, 10.2, 10.3 - define an improvement action, assign owner and target date.
// Writes: QualityAction (Quality Improvement DB).
import { db } from '@/lib/db';
import { guard } from '@/lib/api';
import { fail, redirectTo, num, str } from '@/lib/api';
import { ref } from '@/lib/utils';

export async function POST(req: Request) {
  const manager = await guard(['MANAGER', 'ADMIN']);
  if (!manager) return fail(req, '/', 'Sign in as a department manager.');

  const f = await req.formData();
  const title = str(f.get('title'));
  const description = str(f.get('description'));
  const clinicId = str(f.get('clinicId'));
  const ownerId = str(f.get('ownerId')) || manager.id;
  const complaintId = str(f.get('complaintId')) || null;
  const dueDate = str(f.get('dueDate')) || null;
  const baseline = f.get('baselineValue') ? num(f.get('baselineValue')) : null;

  if (!title) return fail(req, '/manager/actions', 'Give the action a title.');
  const clinic = await db.clinic.findUnique({ where: { id: clinicId } });
  if (!clinic) return fail(req, '/manager/actions', 'Choose a department.');

  const action = await db.qualityAction.create({
    data: {
      reference: ref('QIA'),
      complaintId,
      clinicId: clinic.id,
      title,
      description: description || '',
      ownerId,
      status: 'PLANNED',
      baselineValue: baseline,
      dueDate
    }
  });

  return redirectTo(req, '/manager/actions', {
    ok: `Action ${action.reference} created and assigned.`
  });
}
