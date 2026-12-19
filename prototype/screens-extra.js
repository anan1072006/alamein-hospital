// Screens added in the second pass: terminals, shift report, rosters, competency,
// safety audits, printable report, documents, notifications, consultation history,
// password recovery.
const card = (title, inner) => `<div class="card"><h3>${title}</h3>${inner}</div>`;

module.exports = [
  {
    file: 'reception-terminals.html',
    title: 'Terminal coordination',
    role: 'RECEPTIONIST',
    who: 'Mona Adel',
    roleLabel: 'Receptionist',
    note:
      'Process 14.0 Manage Multi-clinic Terminal Coordination. FR4.1 capacity grid, FR4.2 re-routing, FR4.3 status alerts, FR4.4 transfer metrics.',
    body: `
<div class="page-head"><div><div class="crumb"><a href="reception-desk.html">Front desk</a> / Terminals</div><h1>Multi-clinic terminal coordination</h1><p>Process 14.0 · FR4.1–FR4.4</p></div></div>
<div class="alert warn">DERM-T1 is closed. Re-route walk-ins to an open desk (FR4.3).</div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">Terminals</div><div class="v">8</div><div class="d">6 open</div></div>
  <div class="stat"><div class="k">Closed desks</div><div class="v">1</div><div class="d">not accepting patients</div></div>
  <div class="stat"><div class="k">Waiting now</div><div class="v">4</div><div class="d">across all clinics</div></div>
  <div class="stat"><div class="k">Transfers today</div><div class="v">2</div><div class="d">walk-ins re-routed</div></div>
</div>
${card(
  'Capacity overview grid (FR4.1)',
  `<div class="table-wrap"><table class="table">
    <thead><tr><th>Terminal</th><th>Clinic</th><th>Floor</th><th>In queue</th><th>Status</th><th>Change status</th></tr></thead>
    <tbody>
      <tr><td><b>CARD-T1</b><div class="small muted">Cardiology counter 1</div></td><td>Cardiology Clinic</td><td>2</td><td>3 / 30<div class="small muted">within capacity</div></td><td><span class="badge ok">OPEN</span></td><td><a class="btn secondary small" href="reception-terminals.html">busy</a> <a class="btn secondary small" href="reception-terminals.html">closed</a></td></tr>
      <tr><td><b>PED-T2</b><div class="small muted">Paediatrics counter 2</div></td><td>Pediatrics Clinic</td><td>1</td><td>33 / 40<div class="small muted">near capacity</div></td><td><span class="badge warn">BUSY</span></td><td><a class="btn secondary small" href="reception-terminals.html">open</a></td></tr>
      <tr><td><b>DERM-T1</b><div class="small muted">Dermatology counter 1</div></td><td>Dermatology Clinic</td><td>2</td><td>6 / 20<div class="small muted">within capacity</div></td><td><span class="badge bad">CLOSED</span></td><td><a class="btn secondary small" href="reception-terminals.html">open</a></td></tr>
      <tr><td><b>INT-T1</b><div class="small muted">Internal medicine counter 1</div></td><td>Internal Medicine Clinic</td><td>1</td><td>4 / 35<div class="small muted">within capacity</div></td><td><span class="badge ok">OPEN</span></td><td><a class="btn secondary small" href="reception-terminals.html">busy</a></td></tr>
    </tbody></table></div>`
)}
${card(
  'Re-route a waiting walk-in (FR4.2)',
  `<p class="hint">Use this when a counter is overloaded. The ticket keeps its number, moves to the chosen clinic and takes the next position there.</p>
   <div class="table-wrap"><table class="table">
     <thead><tr><th>Ticket</th><th>Patient</th><th>Current clinic</th><th>Move to</th></tr></thead>
     <tbody>
       <tr><td class="mono">Q-CARD-1219-004</td><td>Karim Tarek Fouad<div class="small muted">Walk-in</div></td><td>Cardiology Clinic</td><td><div class="split"><select class="input" style="width:230px"><option>Internal Medicine Clinic — INT-T1</option><option>Pediatrics Clinic — PED-T1</option></select><input class="input" style="width:160px" value="Counter overloaded"><a class="btn small" href="reception-terminals.html">Move</a></div></td></tr>
     </tbody></table></div>`
)}`
  },

  {
    file: 'reception-shift-report.html',
    title: 'Shift report',
    role: 'RECEPTIONIST',
    who: 'Mona Adel',
    roleLabel: 'Receptionist',
    note: 'FR3.3 end-of-shift operational efficiency report, with the same figures available as CSV and Excel.',
    body: `
<div class="page-head"><div><div class="crumb"><a href="reception-desk.html">Front desk</a> / Shift report</div><h1>End-of-shift report</h1><p>FR3.3 · 2026-12-19</p></div>
  <div class="split"><a class="btn secondary small" href="reception-shift-report.html">Download CSV</a><a class="btn small" href="reception-shift-report.html">Download Excel</a></div></div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">Tickets handled</div><div class="v">14</div><div class="d">2026-12-19</div></div>
  <div class="stat"><div class="k">Walk-in profiles</div><div class="v">7</div><div class="d">all time</div></div>
  <div class="stat"><div class="k">Average visit</div><div class="v">38 min</div><div class="d">booking to completion</div></div>
  <div class="stat"><div class="k">Terminal transfers</div><div class="v">2</div><div class="d">re-routed walk-ins</div></div>
</div>
<div class="grid g2">
  <div class="card"><h3>Arrivals by hour</h3>
    <div class="barline"><span class="muted">08:00</span><span class="bar"><span style="width:40%"></span></span><span class="n">2</span></div>
    <div class="barline"><span class="muted">09:00</span><span class="bar"><span style="width:100%"></span></span><span class="n">5</span></div>
    <div class="barline"><span class="muted">10:00</span><span class="bar"><span style="width:60%"></span></span><span class="n">3</span></div>
    <div class="barline"><span class="muted">11:00</span><span class="bar"><span style="width:40%"></span></span><span class="n">2</span></div>
    <div class="barline"><span class="muted">12:00</span><span class="bar"><span style="width:40%"></span></span><span class="n">2</span></div>
  </div>
  <div class="card"><h3>Per clinic</h3>
    <table class="table"><thead><tr><th>Clinic</th><th>Tickets</th><th>Walk-ins</th><th>Collected</th></tr></thead><tbody>
      <tr><td>Cardiology Clinic</td><td>4</td><td>1</td><td>EGP 800</td></tr>
      <tr><td>Pediatrics Clinic</td><td>4</td><td>2</td><td>EGP 600</td></tr>
      <tr><td>Dermatology Clinic</td><td>2</td><td>1</td><td>EGP 360</td></tr>
      <tr><td>Orthopedics Clinic</td><td>2</td><td>1</td><td>EGP 500</td></tr>
      <tr><td>Internal Medicine Clinic</td><td>2</td><td>0</td><td>EGP 240</td></tr>
    </tbody></table>
  </div>
</div>`
  },

  {
    file: 'manager-roster.html',
    title: 'Rosters',
    role: 'MANAGER',
    who: 'Dr. Nadia Fouad',
    roleLabel: 'Department Manager',
    note: 'FR10.1–FR10.4 shift rosters, staff availability and the understaffing alert.',
    body: `
<div class="page-head"><div><div class="crumb"><a href="manager-dashboard.html">Department</a> / Rosters</div><h1>Shift rosters and staff availability</h1><p>FR10.1–FR10.4 · 2026-12-19</p></div>
  <div class="split"><input class="input" type="date" value="2026-12-19"><a class="btn secondary small" href="manager-roster.html">Show</a></div></div>
<div class="alert ok">Every clinic has a clinician on shift at this hour.</div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">Shifts today</div><div class="v">15</div><div class="d">2026-12-19</div></div>
  <div class="stat"><div class="k">Clinics covered</div><div class="v">5</div><div class="d">of 5</div></div>
  <div class="stat"><div class="k">Doctors on shift</div><div class="v">5</div><div class="d">clinical cover</div></div>
  <div class="stat"><div class="k">Nurses on shift</div><div class="v">5</div><div class="d">nursing cover</div></div>
</div>
${card(
  'Roster',
  `<div class="table-wrap"><table class="table">
     <thead><tr><th>Staff</th><th>Role</th><th>Clinic</th><th>Shift</th><th>Status</th></tr></thead>
     <tbody>
       <tr><td>Dr. Youssef Kamal</td><td><span class="badge info">DOCTOR</span></td><td>Cardiology Clinic</td><td class="mono small">09:00–15:00</td><td><span class="badge ok">SCHEDULED</span></td></tr>
       <tr><td>Aya Hossam ElDin</td><td><span class="badge info">NURSE</span></td><td>Cardiology Clinic</td><td class="mono small">08:30–14:30</td><td><span class="badge ok">SCHEDULED</span></td></tr>
       <tr><td>Dr. Amr Selim</td><td><span class="badge info">MANAGER</span></td><td>Pediatrics Clinic</td><td class="mono small">09:00–17:00</td><td><span class="badge ok">SCHEDULED</span></td></tr>
     </tbody></table></div>`
)}`
  },

  {
    file: 'manager-safety.html',
    title: 'Safety audits',
    role: 'MANAGER',
    who: 'Dr. Nadia Fouad',
    roleLabel: 'Department Manager',
    note: 'FR12.1–FR12.4 clinical safety audits with severity and the accreditation threshold that triggers escalation.',
    body: `
<div class="page-head"><div><div class="crumb"><a href="manager-dashboard.html">Department</a> / Safety audits</div><h1>Clinical safety audits</h1><p>FR12.1–FR12.4 · threshold 70</p></div></div>
<div class="alert err"><b>2 audits are below the accreditation threshold</b> and have been escalated to the department manager automatically (FR12.4).</div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">Audits</div><div class="v">4</div><div class="d">recorded</div></div>
  <div class="stat"><div class="k">Below threshold</div><div class="v">2</div><div class="d">score under 70</div></div>
  <div class="stat"><div class="k">High or critical</div><div class="v">2</div><div class="d">findings</div></div>
  <div class="stat"><div class="k">Average score</div><div class="v">70</div><div class="d">across clinics</div></div>
</div>
${card(
  'Audit register',
  `<div class="table-wrap"><table class="table">
     <thead><tr><th>Date</th><th>Clinic</th><th>Audit</th><th>Findings</th><th>Severity</th><th>Score</th><th>Escalated</th></tr></thead>
     <tbody>
       <tr><td class="small">2026-12-19 09:00</td><td>Cardiology Clinic</td><td>Hand hygiene compliance</td><td class="small muted">Two dispensers empty at the triage desk.</td><td><span class="badge warn">MEDIUM</span></td><td><b>78</b></td><td><span class="muted small">no</span></td></tr>
       <tr><td class="small">2026-12-19 09:00</td><td>Pediatrics Clinic</td><td>Sharps disposal check</td><td class="small muted">All bins within date, one lid not fully closed.</td><td><span class="badge ok">LOW</span></td><td><b>91</b></td><td><span class="muted small">no</span></td></tr>
       <tr><td class="small">2026-12-19 09:00</td><td>Orthopedics Clinic</td><td>Emergency trolley seal</td><td class="small muted">Seal broken and not re-checked for three days.</td><td><span class="badge bad">HIGH</span></td><td><b style="color:#b02a1c">62</b></td><td><span class="badge bad">yes</span></td></tr>
       <tr><td class="small">2026-12-19 09:00</td><td>Dermatology Clinic</td><td>Sterilisation log</td><td class="small muted">Autoclave log missing two entries this week.</td><td><span class="badge bad">CRITICAL</span></td><td><b style="color:#b02a1c">48</b></td><td><span class="badge bad">yes</span></td></tr>
     </tbody></table></div>`
)}`
  },

  {
    file: 'patient-documents.html',
    title: 'Identity documents',
    role: 'PATIENT',
    who: 'Sara Ahmed Ibrahim',
    roleLabel: 'Patient',
    note: 'Process 11.4 Upload and Pre-validate Identity Document (FR1.3).',
    body: `
<div class="page-head"><div><div class="crumb">Patient portal / Documents</div><h1>Identity documents</h1><p>Process 11.4 · FR1.3</p></div></div>
${card(
  'Upload a national ID or passport',
  `<p class="hint">PNG, JPEG, WebP or PDF up to 3 MB. The file is pre-validated on upload.</p>
   <div class="row">
     <div class="field"><label class="label">Document type</label><select class="input"><option>National ID card</option><option>Passport</option><option>Insurance card</option></select></div>
     <div class="field"><label class="label">File</label><input class="input" type="file"></div>
   </div>
   <a class="btn" href="patient-documents.html">Upload document</a>`
)}
${card(
  'My documents',
  `<div class="table-wrap"><table class="table">
     <thead><tr><th>File</th><th>Type</th><th>Size</th><th>Uploaded</th><th>Pre-validation</th><th>Note</th></tr></thead>
     <tbody>
       <tr><td class="mono small">national-id.png</td><td class="small">NATIONAL ID</td><td class="small">84 KB</td><td class="small">2026-12-19 15:40</td><td><span class="badge ok">VALIDATED</span></td><td class="small muted">Pre-validated automatically: accepted format and size.</td></tr>
     </tbody></table></div>`
)}`
  },

  {
    file: 'patient-notifications.html',
    title: 'Notifications',
    role: 'PATIENT',
    who: 'Sara Ahmed Ibrahim',
    roleLabel: 'Patient',
    note: 'FR16.4 the patient is told when a complaint changes status.',
    body: `
<div class="page-head"><div><div class="crumb">Notifications</div><h1>Your notifications</h1><p>FR16.4</p></div><a class="btn secondary small" href="patient-notifications.html">Mark 2 as read</a></div>
${card(
  'Recent',
  `<div class="table-wrap"><table class="table">
     <thead><tr><th>When</th><th>Notification</th><th>State</th><th></th></tr></thead>
     <tbody>
       <tr><td class="small">2026-12-19 10:16</td><td><b>CMP-00001 is now escalated</b><div class="small muted">Your complaint about waiting time passed the 48-hour deadline and reached the department manager.</div></td><td><span class="badge info">new</span></td><td><a class="btn secondary small" href="patient-complaint-detail.html">Open</a></td></tr>
       <tr><td class="small">2026-12-18 12:10</td><td><b>Your visit on 2026-12-18 is complete</b><div class="small muted">The consultation summary is available on your ticket.</div></td><td><span class="badge info">new</span></td><td><a class="btn secondary small" href="patient-ticket.html">Open</a></td></tr>
     </tbody></table></div>`
)}`
  },

  {
    file: 'patient-history.html',
    title: 'Consultation history',
    role: 'PATIENT',
    who: 'Sara Ahmed Ibrahim',
    roleLabel: 'Patient',
    note: 'FR2.2 search the patient\'s own consultation history, FR2.3 download or share a summary, FR2.4 view counter.',
    body: `
<div class="page-head"><div><div class="crumb">Patient portal / Consultation history</div><h1>My consultation history</h1><p>FR2.2–FR2.4</p></div></div>
<form class="card" style="margin-bottom:16px">
  <h3>Search your history</h3>
  <div class="row">
    <div class="field"><label class="label">Doctor, diagnosis or clinic</label><input class="input" value="follow-up" placeholder="Dr. Youssef, follow-up, Cardiology"></div>
    <div class="field"><label class="label">Date range</label><div class="split"><input class="input" type="date" value="2026-11-19"><input class="input" type="date" value="2026-12-19"></div></div>
  </div>
  <a class="btn" href="patient-history.html">Search</a>
</form>
${card(
  '3 consultations',
  `<div class="table-wrap"><table class="table">
     <thead><tr><th>Date</th><th>Clinic</th><th>Doctor</th><th>Diagnosis</th><th>Follow-up</th><th></th></tr></thead>
     <tbody>
       <tr><td class="small">2026-12-18 11:55</td><td>Pediatrics Clinic</td><td class="small">Dr. Youssef Kamal</td><td class="small">Routine follow-up, no change.</td><td class="small">Review in three months.</td><td><a class="btn secondary small" href="patient-history.html">Open</a></td></tr>
       <tr><td class="small">2026-11-02 09:30</td><td>Cardiology Clinic</td><td class="small">Dr. Youssef Kamal</td><td class="small">Stable angina, medication unchanged.</td><td class="small">Review in six months.</td><td><a class="btn secondary small" href="patient-history.html">Open</a></td></tr>
     </tbody></table></div>
   <p class="help">Opening a summary shows a print-ready page: Ctrl+P saves it as a PDF to download or share (FR2.3).</p>`
)}`
  },

  {
    file: 'forgot.html',
    title: 'Password recovery',
    note: 'FR5.2 password recovery: a single-use token valid for 30 minutes. Email delivery is simulated, so the link is shown on the next screen.',
    body: `
<div class="auth-wrap" style="min-height:auto;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden">
  <section class="auth-hero">
    <div>
      <div class="brandmark"><span class="dot">✚</span> Alamein Hospital</div>
      <h1 style="margin-top:34px">Forgot your password?</h1>
      <p>FR5.2 password recovery. A single-use reset link is created, valid for 30 minutes.</p>
    </div>
    <div class="hero-note">CSE251 Software Engineering · Alamein International University</div>
  </section>
  <section class="auth-form">
    <div class="auth-card">
      <h2>Reset your password</h2>
      <p class="sub">Enter the email on your account.</p>
      <div class="field"><label class="label">Email</label><input class="input" value="sara.patient@clinic.test"></div>
      <a class="btn block" href="reset.html">Send reset link</a>
      <p class="help">Email delivery is simulated in this project, so the reset link appears on the next screen instead of arriving in an inbox.</p>
      <p class="small muted"><a href="login.html">Back to sign in</a></p>
    </div>
  </section>
</div>`
  },

  {
    file: 'reset.html',
    title: 'New password',
    note: 'The reset link screen. Single use, 30-minute expiry, and every existing session is cleared when the password changes.',
    body: `
<div class="auth-wrap" style="min-height:auto;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden">
  <section class="auth-hero">
    <div>
      <div class="brandmark"><span class="dot">✚</span> Alamein Hospital</div>
      <h1 style="margin-top:34px">Choose a new password</h1>
      <p>The link is single use and expires after 30 minutes. Signing in anywhere else is cleared.</p>
    </div>
    <div class="hero-note">CSE251 Software Engineering · Alamein International University</div>
  </section>
  <section class="auth-form">
    <div class="auth-card">
      <h2>New password</h2>
      <p class="sub">For sara.patient@clinic.test</p>
      <div class="alert info"><b>Simulated email</b><div class="small" style="margin-top:6px">Your reset link: <span class="mono">/reset?token=971a8fc4a4…</span> — this page is that link, so just choose the new password.</div></div>
      <div class="field"><label class="label">New password</label><input class="input" type="password" value="NewPassw0rd!"><div class="help">At least 8 characters. Stored as a bcrypt hash.</div></div>
      <a class="btn block" href="login.html">Save new password</a>
      <p class="small muted" style="margin-top:14px"><a href="login.html">Back to sign in</a></p>
    </div>
  </section>
</div>`
  }
];
