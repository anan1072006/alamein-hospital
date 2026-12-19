// Process 13.0 Nursing observations (FR7) - record or update a patient's vitals for one visit.
// Reads: QueueTicket (the visit). Writes: Vitals (one row per ticket, updated in place).
import { db } from '@/lib/db';
import { fail, guard, redirectTo, str } from '@/lib/api';

function optNum(v: FormDataEntryValue | null): number | null {
  const s = str(v);
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function range(v: number | null, min: number, max: number): boolean {
  return v === null || (v >= min && v <= max);
}

export async function POST(req: Request) {
  const nurse = await guard(['NURSE', 'DOCTOR']);
  if (!nurse) return fail(req, '/', 'Sign in as a nurse to record vitals.');

  const f = await req.formData();
  const ticketId = str(f.get('ticketId'));
  // Only ever bounce back to a page inside this app.
  const raw = str(f.get('back'));
  const back = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/nurse';

  const ticket = await db.queueTicket.findUnique({ where: { id: ticketId } });
  if (!ticket) return fail(req, back, 'That visit could not be found.');

  const temperature = optNum(f.get('temperature'));
  const systolic = optNum(f.get('systolic'));
  const diastolic = optNum(f.get('diastolic'));
  const pulse = optNum(f.get('pulse'));
  const spo2 = optNum(f.get('spo2'));
  const weightKg = optNum(f.get('weightKg'));
  const heightCm = optNum(f.get('heightCm'));
  const notes = str(f.get('notes')) || null;

  const empty =
    temperature === null && systolic === null && diastolic === null && pulse === null &&
    spo2 === null && weightKg === null && heightCm === null && !notes;
  if (empty) return fail(req, back, 'Enter at least one vital sign before saving.');

  if (!range(temperature, 30, 45)) return fail(req, back, 'Temperature should be between 30 and 45 °C.');
  if (!range(systolic, 50, 260)) return fail(req, back, 'Systolic pressure should be between 50 and 260 mmHg.');
  if (!range(diastolic, 20, 180)) return fail(req, back, 'Diastolic pressure should be between 20 and 180 mmHg.');
  if (!range(pulse, 20, 250)) return fail(req, back, 'Pulse should be between 20 and 250 bpm.');
  if (!range(spo2, 40, 100)) return fail(req, back, 'Oxygen saturation should be between 40 and 100%.');
  if (!range(weightKg, 1, 400)) return fail(req, back, 'Weight should be between 1 and 400 kg.');
  if (!range(heightCm, 20, 260)) return fail(req, back, 'Height should be between 20 and 260 cm.');
  if (systolic !== null && diastolic !== null && diastolic >= systolic)
    return fail(req, back, 'Diastolic pressure should be lower than systolic.');

  await db.vitals.upsert({
    where: { ticketId },
    update: { nurseId: nurse.id, temperature, systolic, diastolic, pulse, spo2, weightKg, heightCm, notes },
    create: { ticketId, nurseId: nurse.id, temperature, systolic, diastolic, pulse, spo2, weightKg, heightCm, notes }
  });

  return redirectTo(req, back, { ok: 'Vitals saved for ticket ' + ticket.ticketNo + '.' });
}
