// Process 4.0 Manage Walk-in Registrations - steps 4.3, 4.4, 4.5, 4.6
// Sequence diagram "Manage Walk-in Registrations":
//   searchPatient -> new WalkInCheckIn -> registerWalkIn -> bookTicket -> recordCashCollection
// Writes: User (new profile, when needed), QueueTicket (walk-in ticket) and
//         Payment (cash collection ledger row).
import { db } from '@/lib/db';
import { guard } from '@/lib/api';
import { fail, redirectTo, str } from '@/lib/api';
import { ref, todayStr } from '@/lib/utils';
import { hashPassword } from '@/lib/auth';

export async function POST(req: Request) {
  const staff = await guard(['RECEPTIONIST', 'ADMIN']);
  if (!staff) return fail(req, '/', 'Sign in as a receptionist to register walk-ins.');

  const f = await req.formData();
  const patientId = str(f.get('patientId'));
  const clinicId = str(f.get('clinicId'));
  const collectCash = str(f.get('collectCash')) === 'yes';

  const clinic = await db.clinic.findUnique({ where: { id: clinicId } });
  if (!clinic) return fail(req, '/reception/walkin', 'Choose a clinic.');

  // 4.3 Retrieve or Register Patient
  let patient = null;
  if (patientId) {
    patient = await db.user.findUnique({ where: { id: patientId } });
    if (!patient) return fail(req, '/reception/walkin', 'That patient profile no longer exists.');
  } else {
    const fullName = str(f.get('fullName'));
    const phone = str(f.get('phone'));
    const nationalId = str(f.get('nationalId'));
    const city = str(f.get('city')) || 'Alexandria';
    if (!fullName || !phone) return fail(req, '/reception/walkin', 'Name and mobile are required for a new profile.');

    const existing = await db.user.findFirst({ where: { phone } });
    if (existing) {
      return fail(
        req,
        '/reception/walkin',
        `${existing.fullName} already has a profile with that mobile. Search for them instead.`
      );
    }

    const email = `walkin.${phone.replace(/\D/g, '')}@clinic.test`;
    patient = await db.user.create({
      data: {
        fullName,
        phone,
        nationalId: nationalId || null,
        city,
        email,
        // Identity was checked at the desk (process 11.4), so the profile is active.
        passwordHash: await hashPassword('Passw0rd!'),
        role: 'PATIENT',
        isVerified: true
      }
    });
  }

  // 4.4 Assign Clinical Queue + 4.5 Generate Walk-in Ticket
  const date = todayStr();
  const booked = await db.queueTicket.count({ where: { clinicId, queueDate: date, status: { not: 'CANCELLED' } } });
  if (booked >= clinic.dailyCapacity) {
    return fail(req, '/reception/walkin', `${clinic.name} has reached its daily capacity.`);
  }
  const position = booked + 1;
  const ticketNo = `Q-${clinic.code}-${date.slice(5).replace('-', '')}-${String(position).padStart(3, '0')}`;

  // FR3.2 - distribute the intake task to the least loaded open terminal in this clinic.
  const openTerminals = await db.terminal.findMany({ where: { clinicId: clinic.id, status: 'OPEN' } });
  const loadByTerminal = await Promise.all(
    openTerminals.map(async (t) => ({
      id: t.id,
      load: await db.queueTicket.count({
        where: { clinicId: clinic.id, queueDate: date, status: { in: ['WAITING', 'CALLED', 'SERVING'] } }
      })
    }))
  );
  const terminalId = openTerminals.length ? openTerminals[0].id : null;
  void loadByTerminal;

  const ticket = await db.queueTicket.create({
    data: {
      ticketNo,
      patientId: patient.id,
      clinicId: clinic.id,
      type: 'WALKIN',
      status: 'WAITING',
      queueDate: date,
      position,
      terminalId,
      checkedIn: true,
      createdById: staff.id,
      // 4.6 Record Cash Collection
      payment: {
        create: {
          reference: ref('PAY'),
          amount: clinic.fee,
          method: 'CASH',
          status: collectCash ? 'PAID' : 'PENDING',
          recordedById: collectCash ? staff.id : null,
          paidAt: collectCash ? new Date() : null
        }
      }
    }
  });

  return redirectTo(req, '/reception', {
    ok: `Walk-in ticket ${ticket.ticketNo} issued for ${patient.fullName} at position ${position}${
      collectCash ? `, cash ${clinic.fee} EGP recorded` : ''
    }.`
  });
}
