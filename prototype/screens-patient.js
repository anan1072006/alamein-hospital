// Public + patient screens of the prototype.
module.exports = [
  {
    file: 'index.html',
    title: 'Start',
    note:
      'Start screen. Pick a role to walk through that role\'s pages. Every screen in this prototype is a real HTML page linked to the next one, so the whole app can be clicked through end to end.',
    body: `
<div class="proto-hero">
  <div class="brandmark" style="justify-content:center;color:#1d4ed8">
    <span class="dot" style="background:#1d4ed8;color:#fff">✚</span> Alamein Hospital
  </div>
  <h1 style="margin-top:18px">Patient-Centered Care<br>Quality Improvement</h1>
  <p>Clickable prototype of all 21 screens: queue booking, walk-in registration, payments, feedback, complaints, improvement actions and administration. Choose where to start.</p>
  <div class="roles">
    <a class="role-card" href="login.html"><span class="n">PATIENT</span><b>Queue booking</b><span>Book a slot, pay online, rate the visit, file a complaint.</span></a>
    <a class="role-card" href="reception-desk.html"><span class="n">RECEPTION</span><b>Front desk</b><span>Walk-in registration, queue board, cash collection.</span></a>
    <a class="role-card" href="doctor-queue.html"><span class="n">DOCTOR</span><b>Clinic queue</b><span>Call the next patient and write the consultation summary.</span></a>
    <a class="role-card" href="manager-dashboard.html"><span class="n">MANAGER</span><b>Quality analytics</b><span>Ratings, complaints, escalation, improvement actions.</span></a>
    <a class="role-card" href="admin-overview.html"><span class="n">ADMIN</span><b>Administration</b><span>Accounts, adoption numbers, everything visible.</span></a>
  </div>
  <p style="margin-top:34px"><a class="btn" href="login.html">Start at the sign-in screen</a></p>
</div>`
  },

  {
    file: 'login.html',
    title: 'Sign in',
    body: `
<div class="auth-wrap" style="min-height:auto;border:1px solid var(--line);border-radius:14px;overflow:hidden">
  <section class="auth-hero">
    <div>
      <div class="brandmark"><span class="dot">✚</span> Alamein Hospital</div>
      <h1 style="margin-top:34px">Patient-Centered Care<br>Quality Improvement</h1>
      <p>One platform for clinic queues, walk-in registration, payments, patient feedback, complaints and the quality improvement actions that follow.</p>
      <ul>
        <li><span class="tick">✓</span><span><b>Patients</b> book a queue slot, pay online and track their ticket live.</span></li>
        <li><span class="tick">✓</span><span><b>Reception</b> registers walk-ins and collects cash at the desk.</span></li>
        <li><span class="tick">✓</span><span><b>Managers</b> see satisfaction ratings and escalate complaints after 48 hours.</span></li>
      </ul>
    </div>
    <div class="hero-note">CSE251 Software Engineering · Alamein International University</div>
  </section>
  <section class="auth-form">
    <div class="auth-card">
      <h2>Sign in</h2>
      <p class="sub">Process 1.0 Manage User Authentication</p>
      <div class="field"><label class="label">Email</label><input class="input" value="sara.patient@clinic.test"></div>
      <div class="field"><label class="label">Password</label><input class="input" type="password" value="Passw0rd!"></div>
      <a class="btn block" href="patient-dashboard.html">Sign in</a>
      <p class="small muted" style="margin-top:14px">New patient? <a href="register.html">Create an account</a></p>
      <div class="divider"></div>
      <p class="label" style="margin-bottom:8px">Demo accounts (password: Passw0rd!)</p>
      <table class="table">
        <tbody>
          <tr><td><span class="badge info">PATIENT</span></td><td class="mono"><a href="patient-dashboard.html">sara.patient@clinic.test</a></td></tr>
          <tr><td><span class="badge info">RECEPTIONIST</span></td><td class="mono"><a href="reception-desk.html">reception@clinic.test</a></td></tr>
          <tr><td><span class="badge info">DOCTOR</span></td><td class="mono"><a href="doctor-queue.html">doctor.card@clinic.test</a></td></tr>
          <tr><td><span class="badge info">MANAGER</span></td><td class="mono"><a href="manager-dashboard.html">manager.card@clinic.test</a></td></tr>
          <tr><td><span class="badge info">ADMIN</span></td><td class="mono"><a href="admin-overview.html">admin@clinic.test</a></td></tr>
        </tbody>
      </table>
    </div>
  </section>
</div>`
  },

  {
    file: 'register.html',
    title: 'Register and verify',
    note:
      'Process 11.0 Manage Patient Account Verification. Steps 11.1 capture, 11.2 validate, 11.3 generate and verify the OTP, 11.5 create the profile.',
    body: `
<div class="page-head">
  <div><div class="crumb"><a href="login.html">Sign in</a> / Register</div><h1>Create your patient account</h1><p>Verified with a one-time code sent to your mobile.</p></div>
</div>
<div class="grid g2">
  <div class="card">
    <h3>1. Your details</h3>
    <div class="field"><label class="label">Full name</label><input class="input" value="Habiba Wael Amin"></div>
    <div class="row">
      <div class="field"><label class="label">Email</label><input class="input" value="habiba@example.com"></div>
      <div class="field"><label class="label">Mobile</label><input class="input" value="0111 222 3466"></div>
    </div>
    <div class="row">
      <div class="field"><label class="label">National ID</label><input class="input" value="30105120101234"></div>
      <div class="field"><label class="label">City</label><input class="input" value="Alexandria"></div>
    </div>
    <div class="field"><label class="label">Password</label><input class="input" type="password" value="Passw0rd!"></div>
    <a class="btn block" href="register.html#otp">Continue to verification</a>
  </div>
  <div class="card" id="otp">
    <h3>2. Verify the one-time code</h3>
    <div class="alert info">
      <b>Simulated SMS gateway</b>
      <div style="margin-top:6px">Alamein Hospital verification code: <span class="mono" style="font-size:20px;font-weight:700;letter-spacing:3px">482913</span></div>
      <div class="small" style="margin-top:6px">In production this is sent by SMS. The demo shows it on screen so the flow can be completed.</div>
    </div>
    <div class="field"><label class="label">Verification code</label><input class="input mono" style="text-align:center;font-size:20px;letter-spacing:6px" value="482913"></div>
    <a class="btn block" href="patient-dashboard.html">Verify and activate account</a>
    <p class="help">On success the account is marked verified, a session row is written and the patient lands on their dashboard.</p>
  </div>
</div>`
  },

  {
    file: 'patient-dashboard.html',
    title: 'Patient dashboard',
    role: 'PATIENT',
    who: 'Sara Ahmed Ibrahim',
    roleLabel: 'Patient',
    body: `
<div class="page-head">
  <div><div class="crumb">Patient portal</div><h1>Hello, Sara</h1><p>Your queue tickets, payments, feedback and complaints in one place.</p></div>
  <a class="btn" href="patient-book.html">Book a queue slot</a>
</div>
<div class="grid" style="grid-template-columns:1.25fr 1fr;margin-bottom:18px">
  <div class="card">
    <div class="split" style="margin-bottom:4px">
      <div>
        <div class="eyebrow">How your care feels</div>
        <h3 style="margin:0;font-size:20px">3.8 out of 5</h3>
      </div>
      <span class="right pill-tag">5 ratings</span>
    </div>
    <p class="small muted" style="margin:0 0 16px">Averaged across the five Patient-Centered Care dimensions you have rated.</p>
    <div class="compass big">
      <div class="compass-row"><span class="name">Respect and dignity</span><span class="track"><span style="width:92%"></span></span><span class="val">4.6</span></div>
      <div class="compass-row"><span class="name">Communication</span><span class="track"><span style="width:92%"></span></span><span class="val">4.6</span></div>
      <div class="compass-row"><span class="name">Patient involvement</span><span class="track"><span style="width:72%"></span></span><span class="val">3.6</span></div>
      <div class="compass-row"><span class="name">Responsiveness</span><span class="track"><span style="width:84%"></span></span><span class="val">4.2</span></div>
      <div class="compass-row"><span class="name">Accessibility</span><span class="track"><span style="width:84%"></span></span><span class="val">4.2</span></div>
    </div>
    <div class="quote" style="margin-top:18px">“I was not told why the appointment was delayed.”<div class="small muted" style="margin-top:4px">Your words, shared with the department.</div></div>
  </div>
  <div class="card">
    <div class="eyebrow">Where you are now</div>
    <div class="split" style="align-items:flex-end;margin-bottom:6px">
      <div>
        <div class="small muted">Your ticket</div>
        <div style="font-size:26px;font-weight:800;letter-spacing:-1px;color:var(--navy)">Q-DERM-1220-001</div>
      </div>
      <div class="right" style="text-align:right"><div class="small muted">Position</div><div class="pos">1</div></div>
    </div>
    <p class="small" style="margin:0 0 4px">Dermatology Clinic · 2026-12-20 10:30</p>
    <div class="pill-row" style="margin:10px 0 14px"><span class="badge info">WAITING</span><span class="badge warn">PENDING</span></div>
    <a class="btn block" href="patient-ticket.html">Open my ticket</a>
    <div class="alert warn" style="margin:14px 0 0">1 ticket still unpaid.</div>
  </div>
</div>
<div class="card" style="margin-bottom:18px">
  <div class="eyebrow">The loop that improves your care</div>
  <p class="small muted" style="margin:-4px 0 16px">Every visit you rate and every complaint you file goes to the department, and the department answers with an action. This is your side of that loop.</p>
  <div class="loop">
    <div class="loop-step"><div class="n">Step 01</div><div class="t">Visits booked</div><div class="d">tickets you have held</div><div class="v">6</div></div>
    <div class="loop-step"><div class="n">Step 02</div><div class="t">Visits completed</div><div class="d">seen by a clinician</div><div class="v">5</div></div>
    <div class="loop-step"><div class="n">Step 03</div><div class="t">Rated</div><div class="d">experiences shared</div><div class="v">5</div></div>
    <div class="loop-step"><div class="n">Step 04</div><div class="t">Answered</div><div class="d">1 still open</div><div class="v">0</div></div>
  </div>
</div>
<div class="alert warn">You have 1 unpaid ticket. Pay online to confirm your place in the queue.</div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">Active ticket</div><div class="v">Q-DERM-1220-001</div><div class="d">Dermatology Clinic</div></div>
  <div class="stat"><div class="k">Tickets today</div><div class="v">2</div><div class="d">2026-12-19</div></div>
  <div class="stat"><div class="k">Paid to date</div><div class="v">EGP 530</div><div class="d">3 payments</div></div>
  <div class="stat"><div class="k">Feedback given</div><div class="v">4</div><div class="d">1 open complaint</div></div>
</div>
<div class="card">
  <h3>My queue tickets</h3>
  <div class="table-wrap">
    <table class="table">
      <thead><tr><th>Ticket</th><th>Clinic</th><th>Date / slot</th><th>Type</th><th>Status</th><th>Payment</th><th></th></tr></thead>
      <tbody>
        <tr><td class="mono">Q-DERM-1220-001</td><td>Dermatology Clinic<div class="small muted">Dermatology</div></td><td>2026-12-20<div class="small muted">10:30</div></td><td><span class="badge info">Booked</span></td><td><span class="badge info">WAITING</span></td><td><span class="badge warn">PENDING</span></td><td><a class="btn secondary small" href="patient-ticket.html">Open</a></td></tr>
        <tr><td class="mono">Q-CARD-1219-001</td><td>Cardiology Clinic<div class="small muted">Cardiology</div></td><td>2026-12-19<div class="small muted">09:00</div></td><td><span class="badge info">Booked</span></td><td><span class="badge warn">SERVING</span></td><td><span class="badge ok">PAID</span></td><td><a class="btn secondary small" href="patient-ticket.html">Open</a></td></tr>
        <tr><td class="mono">Q-PED-1218-002</td><td>Pediatrics Clinic<div class="small muted">Pediatrics</div></td><td>2026-12-18<div class="small muted">11:15</div></td><td><span class="badge info">Booked</span></td><td><span class="badge ok">COMPLETED</span></td><td><span class="badge ok">PAID</span></td><td><a class="btn secondary small" href="patient-feedback.html">Rate</a></td></tr>
      </tbody>
    </table>
  </div>
</div>
<div class="grid g2" style="margin-top:16px">
  <div class="card"><h3>Recent complaints</h3>
    <table class="table"><tbody>
      <tr><td><a href="patient-complaint-detail.html">Waited two hours past my appointment slot</a><div class="small muted">CMP-00001 · Cardiology Clinic</div></td><td><span class="badge bad">OPEN</span></td></tr>
      <tr><td><a href="patient-complaint-detail.html">Charged twice for the same visit</a><div class="small muted">CMP-00004 · Orthopedics Clinic</div></td><td><span class="badge bad">ESCALATED</span></td></tr>
    </tbody></table>
  </div>
  <div class="card"><h3>Quick actions</h3>
    <div class="split"><a class="btn secondary" href="patient-feedback.html">Rate a visit</a><a class="btn secondary" href="patient-complaints.html">File a complaint</a><a class="btn secondary" href="patient-book.html">New booking</a></div>
    <p class="small muted" style="margin-top:14px">Signed in as sara.patient@clinic.test</p>
  </div>
</div>`
  },

  {
    file: 'patient-book.html',
    title: 'Book a queue slot',
    role: 'PATIENT',
    who: 'Sara Ahmed Ibrahim',
    roleLabel: 'Patient',
    note:
      'Process 3.0 Manage Queue Booking. Steps 3.1 retrieve slots, 3.2 validate patient and slot, 3.3 create booking and ticket, 3.4 assign chronological position.',
    body: `
<div class="page-head"><div><div class="crumb"><a href="patient-dashboard.html">Dashboard</a> / Book</div><h1>Book a queue slot</h1><p>FR13.1–FR13.4 · one patient per 15-minute slot</p></div></div>
<div class="grid g3" style="margin-bottom:16px">
  <div class="card"><div class="split" style="margin-bottom:6px"><b>Cardiology Clinic</b><span class="right"><span class="badge ok">Open</span></span></div><div class="small muted">Cardiology · Floor 2</div><div class="small" style="margin:8px 0 12px">09:00–15:00 · 18 of 30 places left · fee EGP 200</div><a class="btn small" href="patient-book.html#slots">Select slots</a></div>
  <div class="card" style="outline:2px solid #1d4ed8"><div class="split" style="margin-bottom:6px"><b>Dermatology Clinic</b><span class="right"><span class="badge ok">Open</span></span></div><div class="small muted">Dermatology · Floor 2</div><div class="small" style="margin:8px 0 12px">09:00–13:00 · 6 of 20 places left · fee EGP 180</div><a class="btn small" href="patient-book.html#slots">Select slots</a></div>
  <div class="card"><div class="split" style="margin-bottom:6px"><b>Pediatrics Clinic</b><span class="right"><span class="badge bad">Full</span></span></div><div class="small muted">Pediatrics · Floor 1</div><div class="small" style="margin:8px 0 12px">09:00–16:00 · 0 of 40 places left · fee EGP 150</div><a class="btn small secondary" href="patient-book.html#slots">Select slots</a></div>
</div>
<div class="card" id="slots">
  <div class="split" style="margin-bottom:12px"><div><h3 style="margin-bottom:2px">Dermatology Clinic</h3><div class="small muted">Dermatology · Floor 2 · 09:00–13:00 · fee EGP 180</div></div><a class="btn secondary small right" href="patient-book.html">Change clinic</a></div>
  <div class="row">
    <div class="field"><label class="label">Visit date</label><input class="input" type="date" value="2026-12-20"></div>
    <div class="field"><label class="label">Places left on that date</label><div class="input" style="background:#f8fafc">6 of 20</div></div>
  </div>
  <div class="field"><label class="label">Available slots</label>
    <div class="pill-row">
      <span class="badge" style="padding:8px 12px;font-size:13px;background:#fff;border:1px solid #cbd5e1">09:00</span>
      <span class="badge" style="padding:8px 12px;font-size:13px;background:#f1f5f9;border:1px solid #e2e8f0;color:#94a3b8;text-decoration:line-through">09:15</span>
      <span class="badge" style="padding:8px 12px;font-size:13px;background:#fff;border:1px solid #cbd5e1">09:30</span>
      <span class="badge" style="padding:8px 12px;font-size:13px;background:#f1f5f9;border:1px solid #e2e8f0;color:#94a3b8;text-decoration:line-through">09:45</span>
      <span class="badge" style="padding:8px 12px;font-size:13px;background:#fff;border:1px solid #cbd5e1">10:00</span>
      <span class="badge info" style="padding:8px 12px;font-size:13px;outline:2px solid #1d4ed8">10:30 ✓</span>
      <span class="badge" style="padding:8px 12px;font-size:13px;background:#fff;border:1px solid #cbd5e1">11:00</span>
      <span class="badge" style="padding:8px 12px;font-size:13px;background:#fff;border:1px solid #cbd5e1">11:30</span>
      <span class="badge" style="padding:8px 12px;font-size:13px;background:#fff;border:1px solid #cbd5e1">12:00</span>
    </div>
    <div class="help">Struck-through slots are already reserved for that date.</div>
  </div>
  <a class="btn" href="patient-ticket.html">Confirm booking</a>
</div>`
  },

  {
    file: 'patient-ticket.html',
    title: 'My ticket',
    role: 'PATIENT',
    who: 'Sara Ahmed Ibrahim',
    roleLabel: 'Patient',
    note:
      'Process 3.6 publishes the ticket and live queue position. The position is recomputed from the queue, so it moves as patients ahead are seen.',
    body: `
<div class="page-head"><div><div class="crumb"><a href="patient-dashboard.html">Dashboard</a> / Ticket</div><h1>Dermatology Clinic</h1><p>2026-12-20 · 10:30 · Dermatology</p></div><span class="badge info">WAITING</span></div>
<div class="ticket" style="margin-bottom:16px">
  <div><div class="small muted">Ticket number</div><div class="no">Q-DERM-1220-001</div><div class="meta">Online booking · booked 2026-12-19 08:12</div></div>
  <div style="text-align:right"><div class="small muted">Your position</div><div class="pos">3</div><div class="meta">Now serving Q-DERM-1220-001</div></div>
</div>
<div class="grid g2">
  <div class="card"><h3>Visit status</h3>
    <table class="table"><tbody>
      <tr><td class="muted">Checked in</td><td>Not yet</td></tr>
      <tr><td class="muted">Called at</td><td>—</td></tr>
      <tr><td class="muted">Completed at</td><td>—</td></tr>
      <tr><td class="muted">Consultation fee</td><td>EGP 180</td></tr>
    </tbody></table>
    <a class="btn secondary small" style="margin-top:12px" href="patient-ticket.html">Remote check-in (process 3.5)</a>
  </div>
  <div class="card"><h3>Payment</h3>
    <table class="table"><tbody>
      <tr><td class="muted">Reference</td><td class="mono">PAY-UGOC7I25</td></tr>
      <tr><td class="muted">Amount</td><td>EGP 180</td></tr>
      <tr><td class="muted">Method</td><td>Online card</td></tr>
      <tr><td class="muted">Status</td><td><span class="badge warn">PENDING</span></td></tr>
      <tr><td class="muted">Paid at</td><td>—</td></tr>
    </tbody></table>
    <a class="btn" style="margin-top:12px" href="patient-pay.html">Pay EGP 180 online</a>
  </div>
</div>
<p class="small muted" style="margin-top:16px"><a href="patient-feedback.html">Rate this visit</a> once it is completed, or <a href="patient-complaints.html">file a complaint</a> if something went wrong.</p>`
  },

  {
    file: 'patient-pay.html',
    title: 'Checkout',
    role: 'PATIENT',
    who: 'Sara Ahmed Ibrahim',
    roleLabel: 'Patient',
    note:
      'Process 5.0 Manage Payment Transactions. Steps 5.1 order summary, 5.2 validate the card, 5.3 process online payment, 5.5 update the transaction, 5.6 receipt. The gateway is a simulator: no real card is charged, but the payment row is really written.',
    body: `
<div class="page-head"><div><div class="crumb"><a href="patient-ticket.html">Ticket Q-DERM-1220-001</a> / Checkout</div><h1>Secure checkout</h1><p>Steps 5.1 to 5.6 of the payment process</p></div><span class="badge warn">Simulated gateway</span></div>
<div class="grid g2">
  <div class="card"><h3>Order summary (5.1)</h3>
    <table class="table"><tbody>
      <tr><td class="muted">Clinic</td><td>Dermatology Clinic</td></tr>
      <tr><td class="muted">Department</td><td>Dermatology</td></tr>
      <tr><td class="muted">Visit</td><td>2026-12-20 · 10:30</td></tr>
      <tr><td class="muted">Ticket</td><td class="mono">Q-DERM-1220-001</td></tr>
      <tr><td class="muted">Reference</td><td class="mono">PAY-UGOC7I25</td></tr>
    </tbody></table>
    <div class="divider"></div>
    <div class="split"><b>Total payable</b><b class="right" style="font-size:20px">EGP 180</b></div>
    <p class="help" style="margin-top:10px">Use 4242 4242 4242 4242 to approve, or 4000 0000 0000 0002 to simulate a decline.</p>
  </div>
  <div class="card"><h3>Card details (5.2)</h3>
    <div class="field"><label class="label">Cardholder name</label><input class="input" value="Sara Ahmed Ibrahim"></div>
    <div class="field"><label class="label">Card number</label><input class="input mono" value="4242 4242 4242 4242"></div>
    <div class="row">
      <div class="field"><label class="label">Expiry</label><input class="input" value="12/29"></div>
      <div class="field"><label class="label">CVV</label><input class="input" value="123"></div>
    </div>
    <a class="btn block" href="patient-ticket.html">Pay EGP 180</a>
    <p class="help">On approval the Payment row becomes PAID with the card's last four digits, the gateway name and the paid timestamp.</p>
  </div>
</div>`
  },

  {
    file: 'patient-feedback.html',
    title: 'Give feedback',
    role: 'PATIENT',
    who: 'Sara Ahmed Ibrahim',
    roleLabel: 'Patient',
    note:
      'Process 8.0 Manage Patient Feedback. FR15.2 defines the five Patient-Centered Care dimensions: respect and dignity, communication, patient involvement, responsiveness and accessibility.',
    body: `
<div class="page-head"><div><div class="crumb">Patient portal / Feedback</div><h1>Rate your visit</h1><p>Process 8.0 · five PCC dimensions (FR15.2)</p></div></div>
<div class="card" style="margin-bottom:16px"><h3>Visits waiting for your rating</h3>
  <table class="table"><thead><tr><th>Ticket</th><th>Clinic</th><th>Completed</th></tr></thead><tbody>
    <tr><td class="mono">Q-PED-1218-002</td><td>Pediatrics Clinic</td><td>2026-12-18 11:55</td></tr>
  </tbody></table>
</div>
<div class="card">
  <h3>Structured PCC ratings</h3>
  <p class="hint">1 = very poor, 5 = excellent. All five dimensions are required.</p>
  <div class="row">
    <div class="field"><label class="label">Clinic visited</label><select class="input"><option>Pediatrics Clinic — Pediatrics</option><option>Cardiology Clinic — Cardiology</option></select></div>
    <div class="field"><label class="label">Ticket number (optional)</label><select class="input"><option>Q-PED-1218-002 — Pediatrics Clinic</option></select></div>
  </div>
  <div class="field"><label class="label">Respect and dignity</label><div class="split" style="gap:6px"><span class="badge info" style="padding:7px 12px">1</span><span class="badge info" style="padding:7px 12px">2</span><span class="badge info" style="padding:7px 12px">3</span><span class="badge info" style="padding:7px 12px">4</span><span class="badge" style="padding:7px 12px;outline:2px solid #1d4ed8">5 ✓</span><span class="small muted right">Was I treated politely and with respect?</span></div></div>
  <div class="field"><label class="label">Communication</label><div class="split" style="gap:6px"><span class="badge info" style="padding:7px 12px">1</span><span class="badge info" style="padding:7px 12px">2</span><span class="badge info" style="padding:7px 12px">3</span><span class="badge" style="padding:7px 12px;outline:2px solid #1d4ed8">4 ✓</span><span class="badge info" style="padding:7px 12px">5</span><span class="small muted right">Did staff explain things clearly?</span></div></div>
  <div class="field"><label class="label">Patient involvement</label><div class="split" style="gap:6px"><span class="badge info" style="padding:7px 12px">1</span><span class="badge info" style="padding:7px 12px">2</span><span class="badge info" style="padding:7px 12px">3</span><span class="badge" style="padding:7px 12px;outline:2px solid #1d4ed8">4 ✓</span><span class="badge info" style="padding:7px 12px">5</span><span class="small muted right">Was I included in decisions about my care?</span></div></div>
  <div class="field"><label class="label">Responsiveness</label><div class="split" style="gap:6px"><span class="badge info" style="padding:7px 12px">1</span><span class="badge info" style="padding:7px 12px">2</span><span class="badge info" style="padding:7px 12px">3</span><span class="badge" style="padding:7px 12px;outline:2px solid #1d4ed8">4 ✓</span><span class="badge info" style="padding:7px 12px">5</span><span class="small muted right">How quickly did staff respond to my needs?</span></div></div>
  <div class="field"><label class="label">Accessibility</label><div class="split" style="gap:6px"><span class="badge info" style="padding:7px 12px">1</span><span class="badge info" style="padding:7px 12px">2</span><span class="badge info" style="padding:7px 12px">3</span><span class="badge info" style="padding:7px 12px">4</span><span class="badge" style="padding:7px 12px;outline:2px solid #1d4ed8">5 ✓</span><span class="small muted right">Was the clinic easy to reach and move around in?</span></div></div>
  <div class="field"><label class="label">Comment (optional)</label><textarea class="input">The doctor explained everything clearly and did not rush me.</textarea></div>
  <a class="btn" href="patient-dashboard.html">Submit feedback</a>
</div>`
  },

  {
    file: 'patient-complaints.html',
    title: 'My complaints',
    role: 'PATIENT',
    who: 'Sara Ahmed Ibrahim',
    roleLabel: 'Patient',
    note:
      'Process 9.0 Manage Patient Complaints. FR16.5: a complaint still unresolved 48 hours after submission is escalated to the department manager and the escalation is timestamped.',
    body: `
<div class="page-head"><div><div class="crumb">Patient portal / Complaints</div><h1>Complaints</h1><p>Process 9.0 · FR16.1–FR16.5</p></div></div>
<div class="card">
  <h3>My complaints</h3>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Reference</th><th>Subject</th><th>Clinic</th><th>Filed</th><th>Status</th><th>48h deadline</th><th></th></tr></thead>
    <tbody>
      <tr><td class="mono">CMP-00001</td><td>Waited two hours past my appointment slot</td><td>Cardiology Clinic</td><td>2026-12-16 10:15</td><td><span class="badge bad">ESCALATED</span></td><td><span class="badge bad">overdue</span></td><td><a class="btn secondary small" href="patient-complaint-detail.html">Track</a></td></tr>
      <tr><td class="mono">CMP-00004</td><td>Charged twice for the same visit</td><td>Orthopedics Clinic</td><td>2026-12-15 09:40</td><td><span class="badge bad">OPEN</span></td><td><span class="small">9.5 h left</span></td><td><a class="btn secondary small" href="patient-complaint-detail.html">Track</a></td></tr>
      <tr><td class="mono">CMP-00007</td><td>Prescription was written for the wrong dose</td><td>Pediatrics Clinic</td><td>2026-12-07 12:05</td><td><span class="badge ok">RESOLVED</span></td><td><span class="muted small">met</span></td><td><a class="btn secondary small" href="patient-complaint-detail.html">View</a></td></tr>
    </tbody>
  </table></div>
</div>
<div class="card">
  <h3>File a new complaint</h3>
  <p class="hint">You get a reference number immediately. If the complaint is still open after 48 hours it is escalated automatically.</p>
  <div class="row">
    <div class="field"><label class="label">Clinic</label><select class="input"><option>Cardiology Clinic — Cardiology</option></select></div>
    <div class="field"><label class="label">Category</label><select class="input"><option>Waiting time</option><option>Staff conduct</option><option>Communication</option><option>Cleanliness</option><option>Billing</option><option>Accessibility</option><option>Clinical care</option></select></div>
  </div>
  <div class="row">
    <div class="field"><label class="label">Subject</label><input class="input" value="Long wait at the cardiology desk"></div>
    <div class="field"><label class="label">Priority</label><select class="input"><option>Low</option><option selected>Normal</option><option>High</option></select></div>
  </div>
  <div class="field"><label class="label">What happened?</label><textarea class="input">My appointment was at 10:00 but I was seen after 12:00 and nobody explained the delay.</textarea></div>
  <a class="btn" href="patient-complaint-detail.html">Submit complaint</a>
</div>`
  },

  {
    file: 'patient-complaint-detail.html',
    title: 'Complaint status',
    role: 'PATIENT',
    who: 'Sara Ahmed Ibrahim',
    roleLabel: 'Patient',
    body: `
<div class="page-head"><div><div class="crumb"><a href="patient-complaints.html">Complaints</a> / CMP-00001</div><h1>Waited two hours past my appointment slot</h1><p>Cardiology Clinic · Waiting time · filed 2026-12-16 10:15</p></div><span class="badge bad">ESCALATED</span></div>
<div class="grid g2">
  <div class="card"><h3>Status timeline</h3>
    <table class="table"><tbody>
      <tr><td style="width:34px"><span class="badge ok">✓</span></td><td>Submitted</td><td class="small muted right">2026-12-16 10:15</td></tr>
      <tr><td><span class="badge ok">✓</span></td><td>Taken up by the department</td><td class="small muted right">2026-12-16 14:02</td></tr>
      <tr><td><span class="badge ok">✓</span></td><td>Escalated to the department manager (48 h)</td><td class="small muted right">2026-12-18 10:15</td></tr>
      <tr><td><span class="badge mute">·</span></td><td>Resolved</td><td class="small muted right"></td></tr>
    </tbody></table>
    <p class="help">The deadline passed, so the complaint was escalated automatically and the escalation timestamp was recorded.</p>
  </div>
  <div class="card"><h3>Details</h3>
    <table class="table"><tbody>
      <tr><td class="muted">Reference</td><td class="mono">CMP-00001</td></tr>
      <tr><td class="muted">Priority</td><td>HIGH</td></tr>
      <tr><td class="muted">Handled by</td><td>Dr. Nadia Fouad</td></tr>
      <tr><td class="muted">Escalated at</td><td>2026-12-18 10:15</td></tr>
    </tbody></table>
    <div class="divider"></div>
    <p class="small">My appointment was at 10:00 but I was seen after 12:00. Nobody explained the delay and I missed work.</p>
    <div class="divider"></div>
    <h3>Quality improvement actions</h3>
    <p class="small">Reduce cardiology waiting time below 30 minutes — <span class="badge warn">IN PROGRESS</span></p>
  </div>
</div>`
  }
];
