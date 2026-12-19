// Process 10.4 Update Implementation Progress + 10.5 Record Post-action Value
// Writes: QualityAction.status, postValue, completedAt.
import { db } from '@/lib/db';
import { guard } from '@/lib/api';
import { fail, redirectTo, num, str } from '@/lib/api';

const ALLOWED = ['PLANNED', 'IN_PROGRESS', 'DONE'] as const;
type Allowed = (typeof ALLOWED)[number];

export async function POST(req: Request) {
  const manager = await guard(['MANAGER', 'ADMIN', 'DOCTOR']);
  if (!manager) return fail(req, '/', 'Sign in to update an action.');

  const f = await req.formData();
  const actionId = str(f.get('actionId'));
  const status = str(f.get('status')) as Allowed;
  const postValue = str(f.get('postValue')) ? num(f.get('postValue')) : null;
  const note = str(f.get('note'));

  if (!ALLOWED.includes(status)) return fail(req, '/manager/actions', 'Unknown action status.');

  const action = await db.qualityAction.findUnique({ where: { id: actionId } });
  if (!action) return fail(req, '/manager/actions', 'Action not found.');

  await db.qualityAction.update({
    where: { id: action.id },
    data: {
      status,
      postValue: postValue ?? action.postValue,
      // FR25.3 - progress notes are appended, never overwritten.
      progressNotes: note
        ? `${action.progressNotes ? action.progressNotes + '\n' : ''}${new Date().toISOString().slice(0, 10)}: ${note}`
        : action.progressNotes,
      completedAt: status === 'DONE' ? new Date() : null
    }
  });

  return redirectTo(req, '/manager/actions', { ok: `${action.reference} updated to ${status.toLowerCase()}.` });
}
