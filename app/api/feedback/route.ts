// Process 8.0 Manage Patient Feedback - steps 8.1 to 8.4
// FR15.2: the five Patient-Centered Care dimensions are respect and dignity, communication,
// patient involvement, responsiveness and accessibility.
// Writes: Feedback (Patient Feedback DB).
import { db } from '@/lib/db';
import { fail, guard, redirectTo, num, str } from '@/lib/api';

const DIMENSIONS = ['respect', 'communication', 'involvement', 'responsiveness', 'accessibility'] as const;

export async function POST(req: Request) {
  const user = await guard(['PATIENT']);
  if (!user) return fail(req, '/', 'Please sign in as a patient.');

  const f = await req.formData();
  const clinicId = str(f.get('clinicId'));
  const ticketId = str(f.get('ticketId')) || null;
  const comment = str(f.get('comment'));
  const doctorRating = f.get('doctorRating') ? num(f.get('doctorRating')) : null;
  const nurseRating = f.get('nurseRating') ? num(f.get('nurseRating')) : null;

  const ratings: Record<string, number> = {};
  for (const d of DIMENSIONS) {
    const v = num(f.get(d));
    // 8.3 Validate Feedback Submission
    if (v < 1 || v > 5) return fail(req, '/patient/feedback', 'Every dimension needs a rating from 1 to 5.');
    ratings[d] = v;
  }

  // 8.1 Verify Patient and Visit
  const clinic = await db.clinic.findUnique({ where: { id: clinicId } });
  if (!clinic) return fail(req, '/patient/feedback', 'Choose the clinic you visited.');

  if (ticketId) {
    const ticket = await db.queueTicket.findUnique({ where: { id: ticketId } });
    if (!ticket || ticket.patientId !== user.id) return fail(req, '/patient/feedback', 'That visit is not yours.');
  }

  const overall = Math.round(
    (DIMENSIONS.reduce((sum, d) => sum + ratings[d], 0) / DIMENSIONS.length) * 10
  ) / 10;

  // 8.4 Store Patient Feedback
  await db.feedback.create({
    data: {
      patientId: user.id,
      clinicId,
      ticketId,
      respect: ratings.respect,
      communication: ratings.communication,
      involvement: ratings.involvement,
      responsiveness: ratings.responsiveness,
      accessibility: ratings.accessibility,
      overall,
      doctorRating: doctorRating && doctorRating >= 1 && doctorRating <= 5 ? doctorRating : null,
      nurseRating: nurseRating && nurseRating >= 1 && nurseRating <= 5 ? nurseRating : null,
      comment: comment || null
    }
  });

  return redirectTo(req, '/patient/feedback', {
    ok: `Thank you. Your ratings were saved (average ${overall} of 5).`
  });
}
