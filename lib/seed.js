/* eslint-disable */
// Demo seed data for the Alamein Hospital platform.
// Exported so both the CLI (npm run db:seed) and the guarded /api/seed route can use it.
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const db = new PrismaClient();

const PASSWORD = 'Passw0rd!';

// Cairo (UTC+2) day helper: 0 = today, -1 = yesterday ...
function day(offset) {
  const now = new Date(Date.now() + 2 * 3600 * 1000);
  now.setUTCDate(now.getUTCDate() + offset);
  return now.toISOString().slice(0, 10);
}
function at(daysAgo, hour, minute) {
  const now = new Date(Date.now() + 2 * 3600 * 1000);
  now.setUTCDate(now.getUTCDate() - daysAgo);
  now.setUTCHours(hour, minute, 0, 0);
  return new Date(now.getTime() - 2 * 3600 * 1000);
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function refId(prefix, n) {
  return prefix + '-' + String(n).padStart(5, '0');
}

async function main() {
  console.log('Clearing existing data...');
  await db.document.deleteMany();
  await db.notification.deleteMany();
  await db.passwordReset.deleteMany();
  await db.terminalTransfer.deleteMany();
  await db.ticketChange.deleteMany();
  await db.safetyAudit.deleteMany();
  await db.competency.deleteMany();
  await db.rosterShift.deleteMany();
  await db.terminal.deleteMany();
  await db.consultation.deleteMany();
  await db.qualityAction.deleteMany();
  await db.complaint.deleteMany();
  await db.feedback.deleteMany();
  await db.payment.deleteMany();
  await db.queueTicket.deleteMany();
  await db.session.deleteMany();
  await db.user.deleteMany();
  await db.clinic.deleteMany();

  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  console.log('Creating clinics (D2 Clinic Slot Store)...');
  const clinics = {};
  const clinicRows = [
    { code: 'CARD', name: 'Cardiology Clinic', department: 'Cardiology', floor: '2', dailyCapacity: 30, opensAt: '09:00', closesAt: '15:00', fee: 200 },
    { code: 'PED', name: 'Pediatrics Clinic', department: 'Pediatrics', floor: '1', dailyCapacity: 40, opensAt: '09:00', closesAt: '16:00', fee: 150 },
    { code: 'ORTH', name: 'Orthopedics Clinic', department: 'Orthopedics', floor: '3', dailyCapacity: 25, opensAt: '10:00', closesAt: '15:00', fee: 250 },
    { code: 'DERM', name: 'Dermatology Clinic', department: 'Dermatology', floor: '2', dailyCapacity: 20, opensAt: '09:00', closesAt: '13:00', fee: 180 },
    { code: 'INT', name: 'Internal Medicine Clinic', department: 'Internal Medicine', floor: '1', dailyCapacity: 35, opensAt: '08:00', closesAt: '14:00', fee: 120 }
  ];
  for (const c of clinicRows) {
    clinics[c.code] = await db.clinic.create({ data: c });
  }

  console.log('Creating staff accounts...');
  const admin = await db.user.create({
    data: {
      email: 'admin@clinic.test',
      passwordHash,
      fullName: 'Hala Mostafa',
      phone: '0100 111 2233',
      city: 'Alexandria',
      role: 'ADMIN',
      isVerified: true
    }
  });

  const managerCard = await db.user.create({
    data: {
      email: 'manager.card@clinic.test',
      passwordHash,
      fullName: 'Dr. Nadia Fouad',
      phone: '0100 222 3344',
      city: 'Alexandria',
      role: 'MANAGER',
      isVerified: true,
      clinicId: clinics.CARD.id
    }
  });

  const managerPed = await db.user.create({
    data: {
      email: 'manager.ped@clinic.test',
      passwordHash,
      fullName: 'Dr. Amr Selim',
      phone: '0100 222 5566',
      city: 'Alexandria',
      role: 'MANAGER',
      isVerified: true,
      clinicId: clinics.PED.id
    }
  });

  const reception = await db.user.create({
    data: {
      email: 'reception@clinic.test',
      passwordHash,
      fullName: 'Mona Adel',
      phone: '0100 333 4455',
      city: 'Alexandria',
      role: 'RECEPTIONIST',
      isVerified: true
    }
  });

  const doctor = await db.user.create({
    data: {
      email: 'doctor.card@clinic.test',
      passwordHash,
      fullName: 'Dr. Youssef Kamal',
      phone: '0100 444 5566',
      city: 'Alexandria',
      role: 'DOCTOR',
      isVerified: true,
      clinicId: clinics.CARD.id
    }
  });

  // A believable number of clinicians per clinic, so a specialty never reads "0 doctors".
  const extraDoctors = [
    ['doctor.card2@clinic.test', 'Dr. Hana Farouk', 'CARD'],
    ['doctor.card3@clinic.test', 'Dr. Tarek Saleh', 'CARD'],
    ['doctor.ped1@clinic.test', 'Dr. Menna Hassan', 'PED'],
    ['doctor.ped2@clinic.test', 'Dr. Amr Zaki', 'PED'],
    ['doctor.ped3@clinic.test', 'Dr. Dalia Nabil', 'PED'],
    ['doctor.orth1@clinic.test', 'Dr. Sherif Adel', 'ORTH'],
    ['doctor.orth2@clinic.test', 'Dr. Rania Fouad', 'ORTH'],
    ['doctor.derm1@clinic.test', 'Dr. Heba Samir', 'DERM'],
    ['doctor.int1@clinic.test', 'Dr. Khaled Mostafa', 'INT'],
    ['doctor.int2@clinic.test', 'Dr. Nada Tarek', 'INT'],
    ['doctor.int3@clinic.test', 'Dr. Islam Adel', 'INT'],
    ['doctor.int4@clinic.test', 'Dr. Salma Hany', 'INT']
  ];
  for (const [email, fullName, code] of extraDoctors) {
    await db.user.create({
      data: {
        email,
        passwordHash,
        fullName,
        phone: '0100 555 7788',
        city: 'Alexandria',
        role: 'DOCTOR',
        isVerified: true,
        clinicId: clinics[code].id
      }
    });
  }

  console.log('Creating patient accounts...');
  const patientSeed = [
    ['sara.patient@clinic.test', 'Sara Ahmed Ibrahim', '0111 222 3344', 'Alexandria'],
    ['omar.patient@clinic.test', 'Omar Khaled Hassan', '0111 222 3355', 'Alexandria'],
    ['mariam.patient@clinic.test', 'Mariam Samir Youssef', '0111 222 3366', 'Cairo'],
    ['nour.patient@clinic.test', 'Nour Hany Abdelaziz', '0111 222 3377', 'Beheira'],
    ['karim.patient@clinic.test', 'Karim Tarek Fouad', '0111 222 3388', 'Alexandria'],
    ['salma.patient@clinic.test', 'Salma Adel Mahmoud', '0111 222 3399', 'Matrouh'],
    ['ahmed.patient@clinic.test', 'Ahmed Mostafa Zaki', '0111 222 3400', 'Gharbia'],
    ['yasmin.patient@clinic.test', 'Yasmin Omar Farid', '0111 222 3411', 'Alexandria'],
    ['hassan.patient@clinic.test', 'Hassan Ali Nabil', '0111 222 3422', 'Cairo'],
    ['dina.patient@clinic.test', 'Dina Sherif Kamel', '0111 222 3433', 'Alexandria'],
    ['tamer.patient@clinic.test', 'Tamer Wagih Sabry', '0111 222 3444', 'Beheira'],
    ['rana.patient@clinic.test', 'Rana Ihab Mourad', '0111 222 3455', 'Alexandria']
  ];
  const patients = [];
  for (const [email, fullName, phone, city] of patientSeed) {
    patients.push(
      await db.user.create({
        data: { email, passwordHash, fullName, phone, city, role: 'PATIENT', isVerified: true }
      })
    );
  }

  // One unverified patient so the OTP flow has a live example in the database.
  await db.user.create({
    data: {
      email: 'new.patient@clinic.test',
      passwordHash,
      fullName: 'Habiba Wael Amin',
      phone: '0111 222 3466',
      city: 'Alexandria',
      role: 'PATIENT',
      isVerified: false,
      otpCode: '482913',
      otpExpiresAt: new Date(Date.now() + 30 * 60 * 1000)
    }
  });

  console.log('Creating queue tickets, payments and consultations...');
  const codes = Object.keys(clinics);
  const counters = {}; // ticket number sequence per clinic-day
  let paySeq = 0;
  const completedTickets = [];

  function nextTicketNo(code, date) {
    const key = code + date;
    counters[key] = (counters[key] || 0) + 1;
    return `Q-${code}-${date.slice(5).replace('-', '')}-${String(counters[key]).padStart(3, '0')}`;
  }

  // Past six days: a realistic mix of completed visits.
  for (let d = 6; d >= 1; d--) {
    const date = day(-d);
    const perDay = 4 + (d % 3);
    for (let i = 0; i < perDay; i++) {
      const code = pick(codes);
      const clinic = clinics[code];
      const patient = pick(patients);
      const isWalkin = i % 3 === 0;
      const hour = 9 + (i % 6);
      const created = at(d, hour, (i * 7) % 60);
      const position = i + 1;
      const ticketNo = nextTicketNo(code, date);
      const ticket = await db.queueTicket.create({
        data: {
          ticketNo,
          patientId: patient.id,
          clinicId: clinic.id,
          type: isWalkin ? 'WALKIN' : 'BOOKED',
          status: 'COMPLETED',
          queueDate: date,
          position,
          appointmentAt: isWalkin ? null : `${String(hour).padStart(2, '0')}:${String((i * 15) % 60).padStart(2, '0')}`,
          checkedIn: true,
          createdById: isWalkin ? reception.id : patient.id,
          createdAt: created,
          calledAt: new Date(created.getTime() + 12 * 60000),
          completedAt: new Date(created.getTime() + 25 * 60000),
          payment: {
            create: {
              reference: refId('PAY', ++paySeq),
              amount: clinic.fee,
              method: isWalkin ? 'CASH' : 'ONLINE',
              status: 'PAID',
              cardLast4: isWalkin ? null : '4242',
              gateway: isWalkin ? null : 'STRIPE_SIMULATOR',
              recordedById: isWalkin ? reception.id : patient.id,
              paidAt: created
            }
          }
        }
      });
      completedTickets.push(ticket);

      if (i === 0) {
        await db.consultation.create({
          data: {
            ticketId: ticket.id,
            doctorId: doctor.id,
            summary: 'Patient presented with stable symptoms. Vitals recorded, no acute findings on examination.',
            diagnosis: 'Routine follow-up, no change in condition.',
            followUp: 'Review in three months or earlier if symptoms worsen.'
          }
        });
      }
    }
  }

  // Today: a live queue per clinic so every board has something on it.
  console.log('Creating today\'s live queue...');
  let todaySeq = 0;
  for (let ci = 0; ci < codes.length; ci++) {
    const code = codes[ci];
    const clinic = clinics[code];
    const howMany = ci < 2 ? 4 : 2;
    for (let i = 0; i < howMany; i++) {
      todaySeq++;
      const patient = patients[(ci * 4 + i) % patients.length];
      const isWalkin = i === howMany - 1;
      const hour = 9 + ci;
      const created = at(0, 8, 30 + i * 11);
      const status = i === 0 ? 'COMPLETED' : i === 1 ? 'SERVING' : i === 2 ? 'CALLED' : 'WAITING';
      const paid = !isWalkin;
      const ticket = await db.queueTicket.create({
        data: {
          ticketNo: nextTicketNo(code, day(0)),
          patientId: patient.id,
          clinicId: clinic.id,
          type: isWalkin ? 'WALKIN' : 'BOOKED',
          status,
          queueDate: day(0),
          position: i + 1,
          appointmentAt: isWalkin ? null : `${String(hour).padStart(2, '0')}:${String((i * 15) % 60).padStart(2, '0')}`,
          checkedIn: !isWalkin,
          createdById: isWalkin ? reception.id : patient.id,
          createdAt: created,
          calledAt: status === 'WAITING' ? null : new Date(created.getTime() + 15 * 60000),
          completedAt: status === 'COMPLETED' ? new Date(created.getTime() + 40 * 60000) : null,
          payment: {
            create: {
              reference: refId('PAY', ++paySeq),
              amount: clinic.fee,
              method: isWalkin ? 'CASH' : 'ONLINE',
              status: paid ? 'PAID' : 'PENDING',
              cardLast4: paid && !isWalkin ? '4242' : null,
              gateway: paid && !isWalkin ? 'STRIPE_SIMULATOR' : null,
              recordedById: paid ? (isWalkin ? reception.id : patient.id) : null,
              paidAt: paid ? created : null
            }
          }
        }
      });
      completedTickets.push(ticket);
    }
  }

  // Sara: one completed visit yesterday with no feedback yet, plus one unpaid booking today.
  const sara = patients[0];
  const saraVisit = await db.queueTicket.create({
    data: {
      ticketNo: nextTicketNo('PED', day(-1)),
      patientId: sara.id,
      clinicId: clinics.PED.id,
      type: 'BOOKED',
      status: 'COMPLETED',
      queueDate: day(-1),
      position: 9,
      appointmentAt: '11:15',
      checkedIn: true,
      createdById: sara.id,
      createdAt: at(1, 10, 50),
      calledAt: at(1, 11, 30),
      completedAt: at(1, 11, 55),
      payment: {
        create: {
          reference: refId('PAY', ++paySeq),
          amount: clinics.PED.fee,
          method: 'ONLINE',
          status: 'PAID',
          cardLast4: '4242',
          gateway: 'STRIPE_SIMULATOR',
          recordedById: sara.id,
          paidAt: at(1, 10, 52)
        }
      }
    }
  });
  completedTickets.push(saraVisit);

  await db.queueTicket.create({
    data: {
      ticketNo: nextTicketNo('DERM', day(1)),
      patientId: sara.id,
      clinicId: clinics.DERM.id,
      type: 'BOOKED',
      status: 'WAITING',
      queueDate: day(1),
      position: 1,
      appointmentAt: '10:30',
      createdById: sara.id,
      createdAt: at(0, 7, 40),
      payment: {
        create: {
          reference: refId('PAY', ++paySeq),
          amount: clinics.DERM.fee,
          method: 'ONLINE',
          status: 'PENDING'
        }
      }
    }
  });

  console.log('Creating feedback (D2 Patient Feedback DB)...');
  const comments = [
    'The doctor explained everything clearly and did not rush me.',
    'Waiting time was long but the staff were kind.',
    'The clinic was clean and easy to find.',
    'I was not told why the appointment was delayed.',
    'Excellent care, I felt listened to.',
    'Reception staff were helpful with my paperwork.',
    'The signage could be clearer for first-time visitors.',
    'Very good experience overall.',
    ''
  ];
  const feedbackCount = 60;
  for (let i = 0; i < feedbackCount; i++) {
    const clinic = clinics[pick(codes)];
    const patient = pick(patients);
    const ticket = pick(completedTickets.filter((t) => t.clinicId === clinic.id)) || pick(completedTickets);
    const bias = clinic.code === 'CARD' ? 0.2 : clinic.code === 'DERM' ? -0.3 : 0;
    // Skewed towards 4 stars, with a realistic tail of low scores.
    const rate = (mean) => {
      const m = mean + bias;
      const r = Math.random();
      if (r < 0.05) return Math.max(1, Math.round(m) - 2);
      if (r < 0.2) return Math.max(1, Math.round(m) - 1);
      if (r < 0.74) return Math.round(m);
      return Math.min(5, Math.round(m) + 1);
    };
    const respect = rate(4.4);
    const communication = rate(4.2);
    const involvement = rate(4.0);
    const responsiveness = rate(3.8);
    const accessibility = rate(4.1);
    const dimMean = (respect + communication + involvement + responsiveness + accessibility) / 5;
    // The patient's own overall score carries its own noise, so the published
    // distribution spreads across 1-5 instead of collapsing onto the mean.
    const jitter = (Math.random() - 0.3) * 1.4;
    const overall = Math.min(5, Math.max(1, Math.round((dimMean + jitter) * 2) / 2));
    const daysAgo = Math.floor(Math.random() * 14);
    await db.feedback.create({
      data: {
        patientId: patient.id,
        clinicId: clinic.id,
        ticketId: Math.random() < 0.7 ? ticket.id : null,
        respect,
        communication,
        involvement,
        responsiveness,
        accessibility,
        doctorRating: Math.random() < 0.6 ? Math.min(5, respect) : null,
        nurseRating: Math.random() < 0.6 ? Math.min(5, communication) : null,
        overall,
        comment: pick(comments) || null,
        createdAt: at(daysAgo, 12 + (i % 5), (i * 13) % 60)
      }
    });
  }

  console.log('Creating complaints (D2 Patient Complaint DB)...');
  const complaintSeed = [
    {
      patient: patients[0],
      code: 'CARD',
      category: 'Waiting time',
      subject: 'Waited two hours past my appointment slot',
      description:
        'My appointment was at 10:00 but I was seen after 12:00. Nobody explained the delay and I missed work.',
      status: 'OPEN',
      daysAgo: 3,
      priority: 'HIGH'
    },
    {
      patient: patients[2],
      code: 'DERM',
      category: 'Communication',
      subject: 'Nobody explained the treatment side effects',
      description: 'I was prescribed a cream but no one told me how often to apply it or what to avoid.',
      status: 'IN_REVIEW',
      daysAgo: 1,
      priority: 'NORMAL'
    },
    {
      patient: patients[3],
      code: 'PED',
      category: 'Cleanliness',
      subject: 'Waiting area was not clean',
      description: 'The chairs and floor in the paediatric waiting area were dirty at 11am and no one cleaned them.',
      status: 'RESOLVED',
      daysAgo: 6,
      priority: 'NORMAL',
      resolutionNote: 'Housekeeping schedule moved to hourly checks; area inspected and signed off.'
    },
    {
      patient: patients[4],
      code: 'ORTH',
      category: 'Billing',
      subject: 'Charged twice for the same visit',
      description: 'I paid at the desk and was also charged online for the same appointment.',
      status: 'OPEN',
      daysAgo: 4,
      priority: 'HIGH'
    },
    {
      patient: patients[5],
      code: 'INT',
      category: 'Staff conduct',
      subject: 'Rude response at reception',
      description: 'When I asked for directions the receptionist answered impatiently and turned away.',
      status: 'CLOSED',
      daysAgo: 9,
      priority: 'NORMAL',
      resolutionNote: 'Discussed with the reception team; customer-care refresher completed.'
    },
    {
      patient: patients[6],
      code: 'CARD',
      category: 'Accessibility',
      subject: 'No lift access to the second floor',
      description: 'My father uses a wheelchair and we could not reach the cardiology clinic without carrying him upstairs.',
      status: 'ESCALATED',
      daysAgo: 2,
      priority: 'HIGH'
    },
    {
      patient: patients[7],
      code: 'PED',
      category: 'Clinical care',
      subject: 'Prescription was written for the wrong dose',
      description: 'The dose on the prescription was double what the doctor told me verbally. It was corrected at the pharmacy.',
      status: 'RESOLVED',
      daysAgo: 12,
      priority: 'HIGH',
      resolutionNote: 'Prescription re-issued; double-check step added to the discharge checklist.'
    },
    {
      patient: patients[8],
      code: 'INT',
      category: 'Waiting time',
      subject: 'Queue number was called out of order',
      description: 'Patients who arrived after me were called before me twice.',
      status: 'OPEN',
      daysAgo: 0,
      priority: 'LOW'
    }
  ];

  let cmpSeq = 0;
  const complaints = [];
  for (const c of complaintSeed) {
    const created = at(c.daysAgo, 10, 15);
    const complaint = await db.complaint.create({
      data: {
        reference: refId('CMP', ++cmpSeq),
        patientId: c.patient.id,
        clinicId: clinics[c.code].id,
        category: c.category,
        subject: c.subject,
        description: c.description,
        status: c.status,
        priority: c.priority,
        slaDueAt: new Date(created.getTime() + 48 * 3600 * 1000),
        escalatedAt: c.status === 'ESCALATED' ? new Date(created.getTime() + 48 * 3600 * 1000) : null,
        assignedToId: ['IN_REVIEW', 'RESOLVED', 'CLOSED', 'ESCALATED'].includes(c.status)
          ? c.code === 'PED'
            ? managerPed.id
            : managerCard.id
          : null,
        resolutionNote: c.resolutionNote || null,
        resolvedAt: ['RESOLVED', 'CLOSED'].includes(c.status) ? new Date(created.getTime() + 20 * 3600 * 1000) : null,
        createdAt: created
      }
    });
    complaints.push(complaint);
  }

  console.log('Creating quality improvement actions (D4 Quality Improvement DB)...');
  const actionSeed = [
    {
      complaintIdx: 0,
      code: 'CARD',
      title: 'Reduce cardiology waiting time below 30 minutes',
      description:
        'Stagger appointment slots to 15 minutes, add a second triage nurse at peak hours and publish the live queue on the display.',
      status: 'IN_PROGRESS',
      baseline: 68,
      post: 41,
      dueDate: day(21)
    },
    {
      complaintIdx: 5,
      code: 'CARD',
      title: 'Install lift access signage and assist protocol',
      description: 'Add clear lift signage from the main entrance and a written assist protocol for wheelchair users.',
      status: 'PLANNED',
      baseline: 25,
      post: null,
      dueDate: day(45)
    },
    {
      complaintIdx: 2,
      code: 'PED',
      title: 'Hourly housekeeping checks in the waiting area',
      description: 'Housekeeping rounds every hour with a signed checklist at the desk.',
      status: 'DONE',
      baseline: 62,
      post: 88,
      dueDate: day(-2)
    },
    {
      complaintIdx: 3,
      code: 'ORTH',
      title: 'Single payment record per visit',
      description: 'Block a second payment attempt on a ticket that is already paid, at the desk and online.',
      status: 'IN_PROGRESS',
      baseline: 40,
      post: 75,
      dueDate: day(14)
    },
    {
      complaintIdx: null,
      code: 'DERM',
      title: 'Written after-care leaflet for every prescription',
      description: 'Give every patient a printed leaflet with dosage, side effects and who to call.',
      status: 'IN_PROGRESS',
      baseline: 35,
      post: 60,
      dueDate: day(10)
    },
    {
      complaintIdx: 1,
      code: 'INT',
      title: 'Reception customer-care refresher training',
      description: 'Two-hour refresher for all reception staff, repeated every quarter.',
      status: 'DONE',
      baseline: 50,
      post: 82,
      dueDate: day(-5)
    }
  ];

  let actSeq = 0;
  for (const a of actionSeed) {
    await db.qualityAction.create({
      data: {
        reference: refId('QIA', ++actSeq),
        complaintId: a.complaintIdx === null ? null : complaints[a.complaintIdx].id,
        clinicId: clinics[a.code].id,
        title: a.title,
        description: a.description,
        ownerId: a.code === 'PED' ? managerPed.id : managerCard.id,
        status: a.status,
        baselineValue: a.baseline,
        postValue: a.post,
        dueDate: a.dueDate,
        createdAt: at(20 - actSeq, 9, 30),
        completedAt: a.status === 'DONE' ? at(3, 16, 0) : null
      }
    });
  }

  console.log('Creating terminals (process 14.0)...');
  const terminalRows = [
    ['CARD', 'CARD-T1', 'Cardiology counter 1', 'OPEN'],
    ['CARD', 'CARD-T2', 'Cardiology counter 2', 'OPEN'],
    ['PED', 'PED-T1', 'Paediatrics counter 1', 'OPEN'],
    ['PED', 'PED-T2', 'Paediatrics counter 2', 'BUSY'],
    ['ORTH', 'ORTH-T1', 'Orthopaedics counter 1', 'OPEN'],
    ['DERM', 'DERM-T1', 'Dermatology counter 1', 'CLOSED'],
    ['INT', 'INT-T1', 'Internal medicine counter 1', 'OPEN'],
    ['INT', 'INT-T2', 'Internal medicine counter 2', 'OPEN']
  ];
  for (const [code, tcode, name, status] of terminalRows) {
    await db.terminal.create({
      data: { code: tcode, name, clinicId: clinics[code].id, status }
    });
  }

  console.log('Creating the nurse account (FR15.1 rates doctors and nursing staff)...');
  const nurse = await db.user.create({
    data: {
      email: 'nurse.card@clinic.test',
      passwordHash,
      fullName: 'Aya Hossam ElDin',
      phone: '0100 555 6677',
      city: 'Alexandria',
      role: 'NURSE',
      isVerified: true,
      clinicId: clinics.CARD.id
    }
  });

  console.log('Creating shift rosters (FR10)...');
  for (const code of codes) {
    const clinic = clinics[code];
    await db.rosterShift.create({
      data: { staffId: doctor.id, clinicId: clinic.id, date: day(0), startTime: '09:00', endTime: '15:00', role: 'DOCTOR' }
    });
    await db.rosterShift.create({
      data: { staffId: nurse.id, clinicId: clinic.id, date: day(0), startTime: '08:30', endTime: '14:30', role: 'NURSE' }
    });
    await db.rosterShift.create({
      data: {
        staffId: code === 'PED' ? managerPed.id : managerCard.id,
        clinicId: clinic.id,
        date: day(1),
        startTime: '09:00',
        endTime: '17:00',
        role: 'MANAGER'
      }
    });
  }

  console.log('Creating competency records (FR11)...');
  await db.competency.create({ data: { staffId: doctor.id, year: 2026, score: 92, privilege: 'ACTIVE' } });
  await db.competency.create({
    data: { staffId: nurse.id, year: 2026, score: 74, privilege: 'UNDER_REVIEW', requiredModule: 'Infection control refresher' }
  });
  await db.competency.create({ data: { staffId: managerCard.id, year: 2026, score: 88, privilege: 'ACTIVE' } });

  console.log('Creating clinical safety audits (FR12)...');
  const auditSeed = [
    ['CARD', 'Hand hygiene compliance', 'Two dispensers empty at the triage desk.', 'MEDIUM', 78],
    ['PED', 'Sharps disposal check', 'All bins within date, one lid not fully closed.', 'LOW', 91],
    ['ORTH', 'Emergency trolley seal', 'Seal broken and not re-checked for three days.', 'HIGH', 62],
    ['DERM', 'Sterilisation log', 'Autoclave log missing two entries this week.', 'CRITICAL', 48]
  ];
  for (const [code, title, findings, severity, score] of auditSeed) {
    await db.safetyAudit.create({
      data: {
        clinicId: clinics[code].id,
        title,
        findings,
        severity,
        score,
        auditorId: code === 'PED' ? managerPed.id : managerCard.id,
        escalated: score < 70
      }
    });
  }

  console.log('Creating patient notifications (FR16.4)...');
  await db.notification.create({
    data: {
      userId: sara.id,
      kind: 'COMPLAINT',
      title: 'CMP-00001 is now escalated',
      body: 'Your complaint about waiting time passed the 48-hour deadline and reached the department manager.',
      link: '/patient/complaints'
    }
  });
  await db.notification.create({
    data: {
      userId: sara.id,
      kind: 'VISIT',
      title: 'Your visit on 2026-12-18 is complete',
      body: 'The consultation summary is available on your ticket.',
      link: '/patient'
    }
  });

  const counts = {
    clinics: await db.clinic.count(),
    users: await db.user.count(),
    tickets: await db.queueTicket.count(),
    payments: await db.payment.count(),
    feedback: await db.feedback.count(),
    complaints: await db.complaint.count(),
    actions: await db.qualityAction.count(),
    consultations: await db.consultation.count()
  };
  console.log('Seed complete:', counts);
  console.log('');
  console.log('Demo logins (password: ' + PASSWORD + ')');
  console.log('  Patient              sara.patient@clinic.test');
  console.log('  Receptionist         reception@clinic.test');
  console.log('  Doctor               doctor.card@clinic.test');
  console.log('  Department Manager   manager.card@clinic.test');
  console.log('  System Administrator admin@clinic.test');
}


module.exports = { runSeed: main };
