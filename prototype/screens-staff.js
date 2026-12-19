// Staff screens of the prototype: reception, doctor, manager, admin.
module.exports = [
  {
    file: 'reception-desk.html',
    title: 'Reception desk',
    role: 'RECEPTIONIST',
    who: 'Mona Adel',
    roleLabel: 'Receptionist',
    body: `
<div class="page-head"><div><div class="crumb">Front desk</div><h1>Reception desk</h1><p>2026-12-19 · process 4.0 and 13.0</p></div><div class="split"><a class="btn secondary" href="reception-queue.html">Queue board</a><a class="btn" href="reception-walkin.html">Register a walk-in</a></div></div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">Tickets today</div><div class="v">14</div><div class="d">5 walk-ins</div></div>
  <div class="stat"><div class="k">Waiting now</div><div class="v">4</div><div class="d">in all clinics</div></div>
  <div class="stat"><div class="k">Cash to collect</div><div class="v">2</div><div class="d">pending at the desk</div></div>
  <div class="stat"><div class="k">Collected (24h)</div><div class="v">EGP 1,850</div><div class="d">9 payments</div></div>
</div>
<div class="grid g2">
  <div class="card"><h3>Queue load by clinic</h3>
    <table class="table"><thead><tr><th>Clinic</th><th>Waiting</th><th>Total</th></tr></thead><tbody>
      <tr><td>Cardiology Clinic</td><td>2</td><td>4</td></tr>
      <tr><td>Dermatology Clinic</td><td>1</td><td>2</td></tr>
      <tr><td>Pediatrics Clinic</td><td>1</td><td>4</td></tr>
      <tr><td>Orthopedics Clinic</td><td>0</td><td>2</td></tr>
      <tr><td>Internal Medicine Clinic</td><td>0</td><td>2</td></tr>
    </tbody></table>
  </div>
  <div class="card"><h3>Cash waiting to be collected</h3>
    <table class="table"><thead><tr><th>Ticket</th><th>Patient</th><th>Amount</th><th></th></tr></thead><tbody>
      <tr><td class="mono">Q-PED-1219-005</td><td>Mostafa Adel Rashed<div class="small muted">Pediatrics Clinic</div></td><td>EGP 150</td><td><a class="btn small" href="reception-cash.html">Collect</a></td></tr>
      <tr><td class="mono">Q-ORTH-1219-003</td><td>Karim Tarek Fouad<div class="small muted">Orthopedics Clinic</div></td><td>EGP 250</td><td><a class="btn small" href="reception-cash.html">Collect</a></td></tr>
    </tbody></table>
  </div>
</div>
<div class="card"><h3>Today&apos;s tickets</h3>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>#</th><th>Ticket</th><th>Patient</th><th>Clinic</th><th>Slot</th><th>Type</th><th>Status</th><th>Payment</th></tr></thead>
    <tbody>
      <tr><td>1</td><td class="mono">Q-CARD-1219-001</td><td>Omar Khaled Hassan<div class="small muted">0111 222 3355</div></td><td>Cardiology Clinic</td><td>09:00</td><td><span class="badge info">Booked</span></td><td><span class="badge ok">COMPLETED</span></td><td><span class="badge ok">PAID</span></td></tr>
      <tr><td>2</td><td class="mono">Q-CARD-1219-002</td><td>Mariam Samir Youssef<div class="small muted">0111 222 3366</div></td><td>Cardiology Clinic</td><td>09:15</td><td><span class="badge info">Booked</span></td><td><span class="badge warn">SERVING</span></td><td><span class="badge ok">PAID</span></td></tr>
      <tr><td>3</td><td class="mono">Q-CARD-1219-003</td><td>Nour Hany Abdelaziz<div class="small muted">0111 222 3377</div></td><td>Cardiology Clinic</td><td>09:30</td><td><span class="badge info">Booked</span></td><td><span class="badge info">WAITING</span></td><td><span class="badge ok">PAID</span></td></tr>
      <tr><td>4</td><td class="mono">Q-CARD-1219-004</td><td>Karim Tarek Fouad<div class="small muted">0111 222 3388</div></td><td>Cardiology Clinic</td><td>—</td><td><span class="badge warn">Walk-in</span></td><td><span class="badge info">WAITING</span></td><td><span class="badge warn">PENDING</span></td></tr>
    </tbody>
  </table></div>
</div>`
  },

  {
    file: 'reception-walkin.html',
    title: 'Walk-in registration',
    role: 'RECEPTIONIST',
    who: 'Mona Adel',
    roleLabel: 'Receptionist',
    note:
      'Process 4.0 Manage Walk-in Registrations. Steps 4.1 capture identifiers, 4.2 search the profile, 4.3 retrieve or register, 4.4 assign the clinic queue, 4.5 generate the ticket, 4.6 record the cash.',
    body: `
<div class="page-head"><div><div class="crumb"><a href="reception-desk.html">Front desk</a> / Walk-in</div><h1>Walk-in registration</h1><p>Process 4.0 · FR20.1–FR20.4</p></div></div>
<div class="card" style="margin-bottom:16px"><h3>1. Find the patient (4.1, 4.2)</h3>
  <p class="hint">Search by patient ID, phone number, national ID or full name.</p>
  <div class="split"><input class="input" value="Sara" style="flex:1"><a class="btn" href="reception-walkin.html">Search</a></div>
</div>
<div class="card" style="margin-bottom:16px"><h3>2. Pick the patient or register a new one (4.3)</h3>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Name</th><th>Phone</th><th>National ID</th><th>City</th><th>Assign to clinic</th></tr></thead>
    <tbody>
      <tr><td>Sara Ahmed Ibrahim<div class="small muted">sara.patient@clinic.test</div></td><td class="mono">0111 222 3344</td><td class="mono">30101010101234</td><td>Alexandria</td><td><div class="split"><select class="input" style="width:190px"><option>Cardiology Clinic (4 today)</option><option>Dermatology Clinic (2 today)</option></select><a class="btn small" href="reception-queue.html">Create ticket</a></div></td></tr>
    </tbody>
  </table></div>
</div>
<div class="card"><h3>3. Or register a new walk-in patient</h3>
  <p class="hint">The profile is created in the Patient Profile database and the ticket joins the same chronological queue as online bookings (FR13.2).</p>
  <div class="row">
    <div class="field"><label class="label">Full name</label><input class="input" value="Mostafa Adel Rashed"></div>
    <div class="field"><label class="label">Mobile</label><input class="input" value="0111 555 6677"></div>
  </div>
  <div class="row">
    <div class="field"><label class="label">National ID</label><input class="input" value="30005050101234"></div>
    <div class="field"><label class="label">City</label><input class="input" value="Alexandria"></div>
  </div>
  <div class="row">
    <div class="field"><label class="label">Assign to clinic</label><select class="input"><option>Pediatrics Clinic — EGP 150 — 4 today</option></select></div>
    <div class="field"><label class="label">Cash collected now?</label><select class="input"><option>Not yet (collect at the desk later)</option><option selected>Yes, record the cash payment now</option></select></div>
  </div>
  <a class="btn" href="reception-cash.html">Register and issue ticket</a>
</div>`
  },

  {
    file: 'reception-queue.html',
    title: 'Queue board',
    role: 'RECEPTIONIST',
    who: 'Mona Adel',
    roleLabel: 'Receptionist',
    note:
      'Process 6.0 Manage Clinic Attendance. FR21.2: every waiting patient is shown in the same chronological order regardless of how they booked.',
    body: `
<div class="page-head"><div><div class="crumb"><a href="reception-desk.html">Front desk</a> / Queue board</div><h1>Queue board</h1><p>Process 6.0 · FR21.2 chronological order</p></div></div>
<div class="card">
  <div class="split" style="margin-bottom:10px"><h3 style="margin:0">Cardiology Clinic</h3><span class="small muted">3 in queue · 4 today · capacity 30</span><a class="btn small right" href="reception-queue.html">Call Q-CARD-1219-003</a></div>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Pos</th><th>Ticket</th><th>Patient</th><th>Slot</th><th>Type</th><th>Status</th><th>Called</th><th>Payment</th><th>Actions</th></tr></thead>
    <tbody>
      <tr><td>1</td><td class="mono">Q-CARD-1219-001</td><td>Omar Khaled Hassan<div class="small muted">0111 222 3355 · checked in</div></td><td>09:00</td><td><span class="badge info">Booked</span></td><td><span class="badge ok">COMPLETED</span></td><td class="small">09:12</td><td><span class="badge ok">PAID</span></td><td></td></tr>
      <tr><td>2</td><td class="mono">Q-CARD-1219-002</td><td>Mariam Samir Youssef<div class="small muted">0111 222 3366 · checked in</div></td><td>09:15</td><td><span class="badge info">Booked</span></td><td><span class="badge warn">SERVING</span></td><td class="small">09:24</td><td><span class="badge ok">PAID</span></td><td><div class="split" style="gap:6px"><a class="btn small" href="reception-queue.html">Complete</a></div></td></tr>
      <tr><td>3</td><td class="mono">Q-CARD-1219-003</td><td>Nour Hany Abdelaziz<div class="small muted">0111 222 3377 · checked in</div></td><td>09:30</td><td><span class="badge info">Booked</span></td><td><span class="badge info">WAITING</span></td><td class="small">—</td><td><span class="badge ok">PAID</span></td><td><div class="split" style="gap:6px"><a class="btn secondary small" href="reception-queue.html">Call</a><a class="btn secondary small" href="reception-queue.html">Cancel</a></div></td></tr>
      <tr><td>4</td><td class="mono">Q-CARD-1219-004</td><td>Karim Tarek Fouad<div class="small muted">0111 222 3388 · checked in</div></td><td>—</td><td><span class="badge warn">Walk-in</span></td><td><span class="badge info">WAITING</span></td><td class="small">—</td><td><span class="badge warn">PENDING</span></td><td><div class="split" style="gap:6px"><a class="btn secondary small" href="reception-queue.html">Call</a><a class="btn secondary small" href="reception-queue.html">Cancel</a></div></td></tr>
    </tbody>
  </table></div>
</div>
<div class="card">
  <div class="split" style="margin-bottom:10px"><h3 style="margin:0">Pediatrics Clinic</h3><span class="small muted">1 in queue · 4 today · capacity 40</span><a class="btn small right" href="reception-queue.html">Call Q-PED-1219-005</a></div>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Pos</th><th>Ticket</th><th>Patient</th><th>Slot</th><th>Type</th><th>Status</th><th>Payment</th></tr></thead>
    <tbody>
      <tr><td>1</td><td class="mono">Q-PED-1219-005</td><td>Mostafa Adel Rashed<div class="small muted">0111 555 6677 · checked in</div></td><td>—</td><td><span class="badge warn">Walk-in</span></td><td><span class="badge info">WAITING</span></td><td><span class="badge warn">PENDING</span></td></tr>
    </tbody>
  </table></div>
</div>`
  },

  {
    file: 'reception-cash.html',
    title: 'Cash desk',
    role: 'RECEPTIONIST',
    who: 'Mona Adel',
    roleLabel: 'Receptionist',
    note: 'Process 5.4 Process Reception Cash and 5.5 Update Payment Transaction: the cash collection ledger row is written against the ticket.',
    body: `
<div class="page-head"><div><div class="crumb"><a href="reception-desk.html">Front desk</a> / Cash desk</div><h1>Cash desk</h1><p>Process 5.0 · step 5.4</p></div></div>
<div class="grid g3" style="margin-bottom:16px">
  <div class="stat"><div class="k">Cash collected</div><div class="v">EGP 3,150</div><div class="d">21 cash payments</div></div>
  <div class="stat"><div class="k">Online collected</div><div class="v">EGP 4,240</div><div class="d">19 card payments</div></div>
  <div class="stat"><div class="k">Awaiting collection</div><div class="v">2</div><div class="d">pending or failed</div></div>
</div>
<div class="card"><h3>Awaiting payment</h3>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Reference</th><th>Ticket</th><th>Patient</th><th>Clinic</th><th>Method</th><th>Amount</th><th>Status</th><th></th></tr></thead>
    <tbody>
      <tr><td class="mono">PAY-00035</td><td class="mono">Q-PED-1219-005</td><td>Mostafa Adel Rashed</td><td>Pediatrics Clinic</td><td>Cash</td><td>EGP 150</td><td><span class="badge warn">PENDING</span></td><td><a class="btn small" href="reception-cash.html">Record cash</a></td></tr>
      <tr><td class="mono">PAY-00036</td><td class="mono">Q-ORTH-1219-003</td><td>Karim Tarek Fouad</td><td>Orthopedics Clinic</td><td>Cash</td><td>EGP 250</td><td><span class="badge warn">PENDING</span></td><td><a class="btn small" href="reception-cash.html">Record cash</a></td></tr>
    </tbody>
  </table></div>
</div>
<div class="card"><h3>Recent receipts</h3>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Reference</th><th>Ticket</th><th>Patient</th><th>Method</th><th>Amount</th><th>Paid at</th><th>Recorded by</th></tr></thead>
    <tbody>
      <tr><td class="mono">PAY-00034</td><td class="mono">Q-CARD-1219-004</td><td>Karim Tarek Fouad</td><td>Cash</td><td>EGP 200</td><td>2026-12-19 09:48</td><td>Mona Adel</td></tr>
      <tr><td class="mono">PAY-00033</td><td class="mono">Q-CARD-1219-001</td><td>Omar Khaled Hassan</td><td>Card •••• 4242</td><td>EGP 200</td><td>2026-12-19 08:52</td><td>Gateway</td></tr>
      <tr><td class="mono">PAY-00032</td><td class="mono">Q-DERM-1218-004</td><td>Rana Ihab Mourad</td><td>Cash</td><td>EGP 180</td><td>2026-12-18 12:20</td><td>Mona Adel</td></tr>
    </tbody>
  </table></div>
</div>`
  },

  {
    file: 'doctor-queue.html',
    title: 'Doctor queue',
    role: 'DOCTOR',
    who: 'Dr. Youssef Kamal',
    roleLabel: 'Doctor',
    note:
      'Process 6.0 from the doctor side: call the next patient, start the consultation, write the summary (process 12.0).',
    body: `
<div class="page-head"><div><div class="crumb">Clinic</div><h1>Cardiology Clinic</h1><p>Process 6.0 · FR21.2 chronological queue</p></div><a class="btn" href="doctor-queue.html">Call next patient (Q-CARD-1219-003)</a></div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">In queue</div><div class="v">2</div><div class="d">2026-12-19</div></div>
  <div class="stat"><div class="k">Seen today</div><div class="v">1</div><div class="d">completed visits</div></div>
  <div class="stat"><div class="k">Summaries written</div><div class="v">6</div><div class="d">consultation records</div></div>
  <div class="stat"><div class="k">Unpaid</div><div class="v">1</div><div class="d">send to the desk</div></div>
</div>
<div class="card"><h3>My queue today</h3>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Pos</th><th>Ticket</th><th>Patient</th><th>Slot</th><th>Status</th><th>Payment</th><th>Called</th><th>Actions</th></tr></thead>
    <tbody>
      <tr><td>1</td><td class="mono">Q-CARD-1219-001</td><td>Omar Khaled Hassan<div class="small muted">Alexandria · 0111 222 3355</div></td><td>09:00</td><td><span class="badge ok">COMPLETED</span></td><td><span class="badge ok">PAID</span></td><td class="small">09:12</td><td><a class="btn small" href="doctor-queue.html">Open note</a></td></tr>
      <tr><td>2</td><td class="mono">Q-CARD-1219-002</td><td>Mariam Samir Youssef<div class="small muted">Cairo · 0111 222 3366</div></td><td>09:15</td><td><span class="badge warn">SERVING</span></td><td><span class="badge ok">PAID</span></td><td class="small">09:24</td><td><a class="btn small" href="doctor-queue.html">Consult</a></td></tr>
      <tr><td>3</td><td class="mono">Q-CARD-1219-003</td><td>Nour Hany Abdelaziz<div class="small muted">Beheira · 0111 222 3377</div></td><td>09:30</td><td><span class="badge info">WAITING</span></td><td><span class="badge ok">PAID</span></td><td class="small">—</td><td><a class="btn small" href="doctor-queue.html">Consult</a></td></tr>
    </tbody>
  </table></div>
</div>
<div class="card"><h3>Consultation summary (process 12.0)</h3>
  <div class="field"><label class="label">Summary</label><textarea class="input">Patient presented with stable symptoms. Vitals recorded, no acute findings on examination.</textarea></div>
  <div class="row">
    <div class="field"><label class="label">Diagnosis</label><input class="input" value="Routine follow-up, no change in condition."></div>
    <div class="field"><label class="label">Follow-up</label><input class="input" value="Review in three months or earlier if symptoms worsen."></div>
  </div>
  <a class="btn" href="doctor-queue.html">Save summary</a>
</div>`
  },

  {
    file: 'manager-dashboard.html',
    title: 'Manager dashboard',
    role: 'MANAGER',
    who: 'Dr. Nadia Fouad',
    roleLabel: 'Department Manager',
    note:
      'Process 15.0 Departmental Analytical Dashboards (sequence diagram "Manage Departmental Analytical Dashboards") plus 8.5 aggregated satisfaction and 8.6 published feedback report.',
    body: `
<div class="page-head"><div><div class="crumb">Department</div><h1>Quality analytics dashboard</h1><p>All departments · process 15.0 and 8.5/8.6</p></div><div class="split"><a class="btn secondary small" href="manager-dashboard.html">Only my department</a><a class="btn small" href="manager-actions.html">Improvement actions</a></div></div>
<div class="alert warn">2 complaints passed the 48-hour deadline and were escalated to the department manager automatically (FR16.5).</div>
<div class="grid" style="grid-template-columns:1.35fr 1fr;margin-bottom:18px">
  <div class="card">
    <div class="split" style="margin-bottom:2px">
      <div>
        <div class="eyebrow">The five dimensions of care</div>
        <h3 style="margin:0;font-size:22px">3.9 out of 5</h3>
      </div>
      <span class="right pill-tag">60 responses</span>
    </div>
    <p class="small muted" style="margin:0 0 18px">FR15.2 dimensions, averaged over the reporting period. The weakest one is where improvement work should start.</p>
    <div class="compass big">
      <div class="compass-row"><span class="name">Respect and dignity</span><span class="track"><span style="width:84%"></span></span><span class="val">4.2</span></div>
      <div class="compass-row"><span class="name">Communication</span><span class="track"><span style="width:80%"></span></span><span class="val">4.0</span></div>
      <div class="compass-row"><span class="name">Patient involvement</span><span class="track"><span style="width:82%"></span></span><span class="val">4.1</span></div>
      <div class="compass-row"><span class="name">Responsiveness</span><span class="track"><span style="width:78%"></span></span><span class="val">3.9</span></div>
      <div class="compass-row"><span class="name">Accessibility</span><span class="track"><span style="width:82%"></span></span><span class="val">4.1</span></div>
    </div>
    <div class="alert warn" style="margin:18px 0 0"><b>Weakest dimension: Responsiveness (3.9).</b> <a href="manager-actions.html">Create an improvement action</a> aimed at it.</div>
  </div>
  <div class="card">
    <div class="eyebrow">What patients are saying</div>
    <div style="margin-bottom:16px">
      <div class="split" style="margin-bottom:4px"><span class="stars">★★★★★</span><span class="small muted right">Internal Medicine</span></div>
      <div class="voice">“Excellent care, I felt listened to.”</div>
    </div>
    <div style="margin-bottom:16px">
      <div class="split" style="margin-bottom:4px"><span class="stars">★★★<span style="color:#d7dde7">★★</span></span><span class="small muted right">Dermatology</span></div>
      <div class="voice">“I was not told why the appointment was delayed.”</div>
    </div>
    <div>
      <div class="split" style="margin-bottom:4px"><span class="stars">★★★<span style="color:#d7dde7">★★</span></span><span class="small muted right">Orthopaedics</span></div>
      <div class="voice">“Reception staff were helpful with my paperwork.”</div>
    </div>
    <p style="margin-top:14px"><a class="small" href="manager-feedback.html">Read every response →</a></p>
  </div>
</div>
<div class="card" style="margin-bottom:18px">
  <div class="eyebrow">Complaint to improvement</div>
  <p class="small muted" style="margin:-4px 0 16px">The loop the platform exists for: a patient speaks, the department is held to 48 hours, and the answer becomes an action with an owner and a date.</p>
  <div class="loop">
    <div class="loop-step"><div class="n">Step 01</div><div class="t">Complaints filed</div><div class="d">in this period</div><div class="v">8</div></div>
    <div class="loop-step"><div class="n">Step 02</div><div class="t">Escalated</div><div class="d">past 48 hours</div><div class="v">3</div></div>
    <div class="loop-step"><div class="n">Step 03</div><div class="t">Actions raised</div><div class="d">2 done</div><div class="v">6</div></div>
    <div class="loop-step"><div class="n">Step 04</div><div class="t">Resolved</div><div class="d">37.5% closed</div><div class="v">3</div></div>
  </div>
</div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">Satisfaction</div><div class="v">3.9 / 5</div><div class="d">60 responses</div></div>
  <div class="stat"><div class="k">Open complaints</div><div class="v">5</div><div class="d">3 escalated</div></div>
  <div class="stat"><div class="k">Resolved</div><div class="v">3</div><div class="d">37.5% of complaints</div></div>
  <div class="stat"><div class="k">Implementation rate</div><div class="v">33.3%</div><div class="d">2 of 6 actions done (target 80%)</div></div>
</div>
<div class="grid g2">
  <div class="card"><h3>Average rating per PCC dimension (FR8.5)</h3>
    <div class="barline"><span class="muted">Respect &amp; dignity</span><span class="bar"><span style="width:84%"></span></span><span class="n">4.2</span></div>
    <div class="barline"><span class="muted">Communication</span><span class="bar"><span style="width:82%"></span></span><span class="n">4.1</span></div>
    <div class="barline"><span class="muted">Patient involvement</span><span class="bar"><span style="width:78%"></span></span><span class="n">3.9</span></div>
    <div class="barline"><span class="muted">Responsiveness</span><span class="bar"><span style="width:74%"></span></span><span class="n">3.7</span></div>
    <div class="barline"><span class="muted">Accessibility</span><span class="bar"><span style="width:80%"></span></span><span class="n">4.0</span></div>
    <div class="divider"></div><h3>Satisfaction distribution</h3>
    <div class="barline"><span class="muted">1 star</span><span class="bar"><span style="width:5%"></span></span><span class="n">1</span></div>
    <div class="barline"><span class="muted">2 stars</span><span class="bar"><span style="width:20%"></span></span><span class="n">7</span></div>
    <div class="barline"><span class="muted">3 stars</span><span class="bar"><span style="width:55%"></span></span><span class="n">18</span></div>
    <div class="barline"><span class="muted">4 stars</span><span class="bar"><span style="width:100%"></span></span><span class="n">26</span></div>
    <div class="barline"><span class="muted">5 stars</span><span class="bar"><span style="width:35%"></span></span><span class="n">8</span></div>
  </div>
  <div class="card"><h3>Complaint metrics</h3>
    <p class="hint">By category, all time.</p>
    <div class="barline"><span class="muted">Waiting time</span><span class="bar"><span style="width:100%"></span></span><span class="n">2</span></div>
    <div class="barline"><span class="muted">Communication</span><span class="bar"><span style="width:50%"></span></span><span class="n">1</span></div>
    <div class="barline"><span class="muted">Accessibility</span><span class="bar"><span style="width:50%"></span></span><span class="n">1</span></div>
    <div class="barline"><span class="muted">Billing</span><span class="bar"><span style="width:50%"></span></span><span class="n">1</span></div>
    <div class="barline"><span class="muted">Cleanliness</span><span class="bar"><span style="width:50%"></span></span><span class="n">1</span></div>
    <div class="barline"><span class="muted">Staff conduct</span><span class="bar"><span style="width:50%"></span></span><span class="n">1</span></div>
    <div class="barline"><span class="muted">Clinical care</span><span class="bar"><span style="width:50%"></span></span><span class="n">1</span></div>
    <div class="divider"></div>
    <div class="pill-row"><span class="badge bad">Open 1</span><span class="badge warn">In review 1</span><span class="badge bad">Escalated 3</span><span class="badge ok">Resolved 3</span></div>
    <div class="divider"></div>
    <p class="small muted"><a href="manager-complaints.html">Open the complaints workspace</a></p>
  </div>
</div>
<div class="grid g3" style="margin-top:16px">
  <div class="card"><h3>Today&apos;s attendance</h3>
    <table class="table"><tbody>
      <tr><td class="muted">Tickets</td><td class="right">14</td></tr>
      <tr><td class="muted">Waiting</td><td class="right">2</td></tr>
      <tr><td class="muted">In consultation</td><td class="right">7</td></tr>
      <tr><td class="muted">Completed</td><td class="right">5</td></tr>
      <tr><td class="muted">Walk-ins</td><td class="right">5</td></tr>
    </tbody></table>
  </div>
  <div class="card"><h3>Collected revenue</h3>
    <div class="stat" style="border:0;padding:0;margin-bottom:10px"><div class="v">EGP 6,900</div><div class="d">40 paid transactions</div></div>
    <div class="barline"><span class="muted">Cardiology</span><span class="bar"><span style="width:100%"></span></span><span class="n">2200</span></div>
    <div class="barline"><span class="muted">Pediatrics</span><span class="bar"><span style="width:89%"></span></span><span class="n">1950</span></div>
    <div class="barline"><span class="muted">Orthopedics</span><span class="bar"><span style="width:57%"></span></span><span class="n">1250</span></div>
    <div class="barline"><span class="muted">Dermatology</span><span class="bar"><span style="width:41%"></span></span><span class="n">900</span></div>
  </div>
  <div class="card"><h3>Patients by city</h3>
    <div class="barline"><span class="muted">Alexandria</span><span class="bar"><span style="width:100%"></span></span><span class="n">7</span></div>
    <div class="barline"><span class="muted">Cairo</span><span class="bar"><span style="width:29%"></span></span><span class="n">2</span></div>
    <div class="barline"><span class="muted">Beheira</span><span class="bar"><span style="width:29%"></span></span><span class="n">2</span></div>
    <div class="barline"><span class="muted">Matrouh</span><span class="bar"><span style="width:14%"></span></span><span class="n">1</span></div>
    <div class="barline"><span class="muted">Gharbia</span><span class="bar"><span style="width:14%"></span></span><span class="n">1</span></div>
  </div>
</div>`
  },

  {
    file: 'manager-feedback.html',
    title: 'Feedback report',
    role: 'MANAGER',
    who: 'Dr. Nadia Fouad',
    roleLabel: 'Department Manager',
    note: 'Process 8.6 Publish Department Feedback Report: averages per clinic and per PCC dimension, with every response listed.',
    body: `
<div class="page-head"><div><div class="crumb">Department / Feedback</div><h1>Patient feedback report</h1><p>Process 8.6 · FR8.5</p></div><div class="split"><select class="input" style="width:220px"><option>All clinics</option><option>Cardiology Clinic</option></select><a class="btn secondary small" href="manager-feedback.html">Apply</a></div></div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">Responses</div><div class="v">60</div><div class="d">all clinics</div></div>
  <div class="stat"><div class="k">Average overall</div><div class="v">4.1 / 5</div><div class="d">weighted by response</div></div>
  <div class="stat"><div class="k">Low scores</div><div class="v">8</div><div class="d">13.3% at or below 2.5</div></div>
  <div class="stat"><div class="k">Weakest dimension</div><div class="v">3.7</div><div class="d">Responsiveness</div></div>
</div>
<div class="card"><h3>Per-clinic averages</h3>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Clinic</th><th>Responses</th><th>Overall</th><th>Respect</th><th>Communication</th><th>Involvement</th><th>Responsiveness</th><th>Accessibility</th></tr></thead>
    <tbody>
      <tr><td>Cardiology Clinic</td><td>14</td><td><b>4.2</b></td><td>4.3</td><td>4.2</td><td>4.0</td><td>3.9</td><td>4.1</td></tr>
      <tr><td>Dermatology Clinic</td><td>11</td><td><b>3.8</b></td><td>3.9</td><td>3.8</td><td>3.7</td><td>3.5</td><td>3.9</td></tr>
      <tr><td>Pediatrics Clinic</td><td>15</td><td><b>4.1</b></td><td>4.2</td><td>4.1</td><td>4.0</td><td>3.8</td><td>4.0</td></tr>
      <tr><td>Orthopedics Clinic</td><td>10</td><td><b>4.0</b></td><td>4.1</td><td>4.0</td><td>3.9</td><td>3.7</td><td>3.9</td></tr>
      <tr><td>Internal Medicine Clinic</td><td>10</td><td><b>4.2</b></td><td>4.3</td><td>4.2</td><td>4.1</td><td>3.9</td><td>4.1</td></tr>
    </tbody>
  </table></div>
</div>
<div class="card"><h3>All responses</h3>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>When</th><th>Clinic</th><th>Patient</th><th>Overall</th><th>Comment</th></tr></thead>
    <tbody>
      <tr><td class="small">2026-12-19 11:20</td><td>Pediatrics Clinic</td><td class="small">Sara Ahmed Ibrahim</td><td><span class="stars">★★★★<span style="color:#d7dde7">★</span></span></td><td class="small">The doctor explained everything clearly and did not rush me.</td></tr>
      <tr><td class="small">2026-12-19 09:05</td><td>Cardiology Clinic</td><td class="small">Omar Khaled Hassan</td><td><span class="stars">★★★★★</span></td><td class="small">Excellent care, I felt listened to.</td></tr>
      <tr><td class="small">2026-12-18 16:40</td><td>Dermatology Clinic</td><td class="small">Mariam Samir Youssef</td><td><span class="stars">★★★<span style="color:#d7dde7">★★</span></span></td><td class="small">Waiting time was long but the staff were kind.</td></tr>
      <tr><td class="small">2026-12-18 13:15</td><td>Orthopedics Clinic</td><td class="small">Nour Hany Abdelaziz</td><td><span class="stars">★★★★<span style="color:#d7dde7">★</span></span></td><td class="small">Reception staff were helpful with my paperwork.</td></tr>
      <tr><td class="small">2026-12-17 10:30</td><td>Internal Medicine Clinic</td><td class="small">Karim Tarek Fouad</td><td><span class="stars">★★<span style="color:#d7dde7">★★★</span></span></td><td class="small">I was not told why the appointment was delayed.</td></tr>
    </tbody>
  </table></div>
</div>`
  },

  {
    file: 'manager-complaints.html',
    title: 'Complaint management',
    role: 'MANAGER',
    who: 'Dr. Nadia Fouad',
    roleLabel: 'Department Manager',
    note:
      'Process 9.0 steps 9.4 track, 9.5 resolve, 9.6 escalate after 48 hours. The escalation runs before this screen renders, so the rule holds even if nobody clicks a button.',
    body: `
<div class="page-head"><div><div class="crumb">Department / Complaints</div><h1>Complaints</h1><p>Process 9.0 · FR16.1–FR16.5</p></div>
  <div class="pill-row"><a class="btn small" href="manager-complaints.html">Needs attention</a><a class="btn secondary small" href="manager-complaints.html">escalated</a><a class="btn secondary small" href="manager-complaints.html">resolved</a><a class="btn secondary small" href="manager-complaints.html">all</a></div></div>
<div class="alert warn">2 complaints crossed the 48-hour deadline and were escalated automatically (FR16.5).</div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">Open</div><div class="v">1</div><div class="d">awaiting review</div></div>
  <div class="stat"><div class="k">Escalated</div><div class="v">3</div><div class="d">past 48 hours</div></div>
  <div class="stat"><div class="k">Resolved</div><div class="v">3</div><div class="d">closed cases</div></div>
  <div class="stat"><div class="k">With actions</div><div class="v">5</div><div class="d">linked to improvement work</div></div>
</div>
<div class="card">
  <div class="split" style="margin-bottom:8px"><b>Waited two hours past my appointment slot</b><span class="badge bad">ESCALATED</span><span class="badge mute">Waiting time</span><span class="badge mute">HIGH</span><span class="small muted right">CMP-00001 · Cardiology Clinic · filed 2026-12-16 10:15</span></div>
  <p class="small">My appointment was at 10:00 but I was seen after 12:00. Nobody explained the delay and I missed work.</p>
  <p class="small muted">Patient: Sara Ahmed Ibrahim · 0111 222 3344 · deadline passed · escalated 2026-12-18 10:15</p>
  <div class="divider"></div>
  <div class="grid g2">
    <div class="split"><select class="input" style="width:170px"><option>In review</option><option>Escalate now</option><option>Resolved</option><option>Closed</option></select><input class="input" placeholder="Resolution note (required to resolve)" style="flex:1"><a class="btn small" href="manager-complaints.html">Update</a></div>
    <div class="split"><input class="input" placeholder="Create an improvement action for this complaint" style="flex:1"><a class="btn secondary small" href="manager-actions.html">Add action</a></div>
  </div>
</div>
<div class="card">
  <div class="split" style="margin-bottom:8px"><b>Charged twice for the same visit</b><span class="badge bad">OPEN</span><span class="badge mute">Billing</span><span class="badge mute">HIGH</span><span class="small muted right">CMP-00004 · Orthopedics Clinic · filed 2026-12-15 09:40</span></div>
  <p class="small">I paid at the desk and was also charged online for the same appointment.</p>
  <p class="small muted">Patient: Karim Tarek Fouad · 0111 222 3388 · 9.5 hours until escalation</p>
  <div class="divider"></div>
  <div class="split"><select class="input" style="width:170px"><option>In review</option><option>Escalate now</option><option>Resolved</option><option>Closed</option></select><input class="input" placeholder="Resolution note (required to resolve)" style="flex:1"><a class="btn small" href="manager-complaints.html">Update</a></div>
</div>
<div class="card">
  <div class="split" style="margin-bottom:8px"><b>No lift access to the second floor</b><span class="badge bad">ESCALATED</span><span class="badge mute">Accessibility</span><span class="badge mute">HIGH</span><span class="small muted right">CMP-00006 · Cardiology Clinic · filed 2026-12-17 10:15</span></div>
  <p class="small">My father uses a wheelchair and we could not reach the cardiology clinic without carrying him upstairs.</p>
  <p class="small muted">Patient: Salma Adel Mahmoud · 0111 222 3399 · deadline passed · escalated 2026-12-19 10:15</p>
</div>`
  },

  {
    file: 'manager-actions.html',
    title: 'Improvement actions',
    role: 'MANAGER',
    who: 'Dr. Nadia Fouad',
    roleLabel: 'Department Manager',
    note:
      'Process 10.0 Manage Quality Improvement Actions. FR25.1 create, FR25.2 define owner and target date, FR25.3 update progress, FR25.4 monitor, FR25.5 baseline and post-action values, FR25.6 implementation rate against the 80% target (BR11).',
    body: `
<div class="page-head"><div><div class="crumb">Department / Improvement actions</div><h1>Quality improvement actions</h1><p>Process 10.0 · FR25.1–FR25.6 · target 80% implementation (BR11)</p></div></div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">Total actions</div><div class="v">6</div><div class="d">across all departments</div></div>
  <div class="stat"><div class="k">In progress</div><div class="v">3</div><div class="d">being implemented</div></div>
  <div class="stat"><div class="k">Completed</div><div class="v">2</div><div class="d">closed with evidence</div></div>
  <div class="stat"><div class="k">Implementation rate</div><div class="v">33.3%</div><div class="d">below the 80% target</div></div>
</div>
<div class="card"><div class="bar" style="margin-bottom:6px"><span style="width:33%"></span></div><div class="split small muted"><span>33.3% of actions complete</span><span class="right">80% target</span></div></div>
<div class="card"><h3>Create an improvement action (FR25.1, FR25.2)</h3>
  <p class="hint">An action can be linked to a complaint or created from feedback and indicator trends.</p>
  <div class="row">
    <div class="field"><label class="label">Title</label><input class="input" value="Reduce cardiology waiting time below 30 minutes"></div>
    <div class="field"><label class="label">Linked complaint (optional)</label><select class="input"><option>CMP-00001 — Waited two hours past my appointment</option><option>Not linked</option></select></div>
  </div>
  <div class="field"><label class="label">Description</label><textarea class="input">Stagger appointment slots to 15 minutes, add a second triage nurse at peak hours and publish the live queue on the display.</textarea></div>
  <div class="row">
    <div class="field"><label class="label">Department</label><select class="input"><option>Cardiology Clinic</option></select></div>
    <div class="field"><label class="label">Owner</label><select class="input"><option>Dr. Nadia Fouad</option><option>Dr. Youssef Kamal</option></select></div>
  </div>
  <div class="row">
    <div class="field"><label class="label">Target completion date</label><input class="input" type="date" value="2027-01-09"></div>
    <div class="field"><label class="label">Baseline value (FR25.5)</label><input class="input" value="68"></div>
  </div>
  <a class="btn" href="manager-actions.html">Create action</a>
</div>
<div class="card">
  <div class="split" style="margin-bottom:6px"><b>Reduce cardiology waiting time below 30 minutes</b><span class="badge warn">IN PROGRESS</span><span class="badge mute">Cardiology Clinic</span><span class="small muted right">QIA-00001 · owner Dr. Nadia Fouad · due 2027-01-09</span></div>
  <p class="small">Stagger appointment slots to 15 minutes, add a second triage nurse at peak hours and publish the live queue on the display.</p>
  <p class="small muted">Baseline 68 → post-action 41 · linked to CMP-00001</p>
  <div class="divider"></div>
  <div class="split"><select class="input" style="width:160px"><option>Planned</option><option selected>In progress</option><option>Done</option></select><input class="input" style="width:170px" value="41" placeholder="Post-action value"><a class="btn small" href="manager-actions.html">Update progress</a></div>
</div>
<div class="card">
  <div class="split" style="margin-bottom:6px"><b>Hourly housekeeping checks in the waiting area</b><span class="badge ok">DONE</span><span class="badge mute">Pediatrics Clinic</span><span class="small muted right">QIA-00003 · owner Dr. Amr Selim · due 2026-12-17</span></div>
  <p class="small">Housekeeping rounds every hour with a signed checklist at the desk.</p>
  <p class="small muted">Baseline 62 → post-action 88 · completed 2026-12-16 16:00</p>
</div>`
  },

  {
    file: 'admin-overview.html',
    title: 'Admin overview',
    role: 'ADMIN',
    who: 'Hala Mostafa',
    roleLabel: 'System Administrator',
    note:
      'Process 11.6 Update Daily Account Adoption Analytics: registrations per day, verification rate, and how many registered patients actually booked.',
    body: `
<div class="page-head"><div><div class="crumb">Administration</div><h1>Platform overview</h1><p>Process 11.6 account adoption analytics · all data across departments</p></div><div class="split"><a class="btn secondary small" href="admin-users.html">Manage users</a><a class="btn small" href="admin-overview.html">All tickets</a></div></div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">Registered patients</div><div class="v">13</div><div class="d">12 verified</div></div>
  <div class="stat"><div class="k">Adoption</div><div class="v">84.6%</div><div class="d">11 booked at least once</div></div>
  <div class="stat"><div class="k">Tickets</div><div class="v">63</div><div class="d">14 today</div></div>
  <div class="stat"><div class="k">Revenue collected</div><div class="v">EGP 6,900</div><div class="d">40 payments</div></div>
</div>
<div class="grid g2">
  <div class="card"><h3>New patient registrations (14 days)</h3>
    <div class="barline"><span class="muted">12-06</span><span class="bar"><span style="width:40%"></span></span><span class="n">2</span></div>
    <div class="barline"><span class="muted">12-08</span><span class="bar"><span style="width:20%"></span></span><span class="n">1</span></div>
    <div class="barline"><span class="muted">12-11</span><span class="bar"><span style="width:60%"></span></span><span class="n">3</span></div>
    <div class="barline"><span class="muted">12-14</span><span class="bar"><span style="width:40%"></span></span><span class="n">2</span></div>
    <div class="barline"><span class="muted">12-17</span><span class="bar"><span style="width:20%"></span></span><span class="n">1</span></div>
    <div class="barline"><span class="muted">12-19</span><span class="bar"><span style="width:80%"></span></span><span class="n">4</span></div>
  </div>
  <div class="card"><h3>Accounts by role</h3>
    <table class="table"><tbody>
      <tr><td>PATIENT</td><td class="right">13</td></tr>
      <tr><td>RECEPTIONIST</td><td class="right">1</td></tr>
      <tr><td>DOCTOR</td><td class="right">1</td></tr>
      <tr><td>MANAGER</td><td class="right">2</td></tr>
      <tr><td>ADMIN</td><td class="right">1</td></tr>
      <tr><td>Suspended</td><td class="right">0</td></tr>
      <tr><td>Unverified patients</td><td class="right">1</td></tr>
    </tbody></table>
    <div class="divider"></div>
    <table class="table"><tbody>
      <tr><td>Clinics</td><td class="right">5</td></tr>
      <tr><td>Feedback responses</td><td class="right">60</td></tr>
      <tr><td>Complaints</td><td class="right">8</td></tr>
      <tr><td>Improvement actions</td><td class="right">6</td></tr>
    </tbody></table>
  </div>
</div>
<div class="card"><h3>Tickets by clinic</h3>
  <div class="barline"><span class="muted">Cardiology</span><span class="bar"><span style="width:100%"></span></span><span class="n">18</span></div>
  <div class="barline"><span class="muted">Pediatrics</span><span class="bar"><span style="width:83%"></span></span><span class="n">15</span></div>
  <div class="barline"><span class="muted">Dermatology</span><span class="bar"><span style="width:61%"></span></span><span class="n">11</span></div>
  <div class="barline"><span class="muted">Orthopedics</span><span class="bar"><span style="width:61%"></span></span><span class="n">11</span></div>
  <div class="barline"><span class="muted">Internal Medicine</span><span class="bar"><span style="width:44%"></span></span><span class="n">8</span></div>
</div>`
  },

  {
    file: 'admin-users.html',
    title: 'User accounts',
    role: 'ADMIN',
    who: 'Hala Mostafa',
    roleLabel: 'System Administrator',
    note:
      'Process 1.0 and 11.0 from the administrative side: create staff accounts, suspend or reactivate them. A suspended account cannot sign in, and ten failed sign-ins suspend an account automatically.',
    body: `
<div class="page-head"><div><div class="crumb">Administration / Users</div><h1>User accounts</h1><p>Process 1.0 and 11.0 · accounts, roles and suspension</p></div></div>
<div class="grid g4" style="margin-bottom:16px">
  <div class="stat"><div class="k">PATIENT</div><div class="v">13</div><div class="d">accounts</div></div>
  <div class="stat"><div class="k">RECEPTIONIST</div><div class="v">1</div><div class="d">accounts</div></div>
  <div class="stat"><div class="k">DOCTOR</div><div class="v">1</div><div class="d">accounts</div></div>
  <div class="stat"><div class="k">MANAGER</div><div class="v">2</div><div class="d">accounts</div></div>
</div>
<div class="card"><h3>Create a staff account</h3>
  <div class="row">
    <div class="field"><label class="label">Full name</label><input class="input" value="Nada Hesham"></div>
    <div class="field"><label class="label">Email</label><input class="input" value="nada@clinic.test"></div>
  </div>
  <div class="row">
    <div class="field"><label class="label">Temporary password</label><input class="input" value="Passw0rd!"></div>
    <div class="field"><label class="label">Role</label><select class="input"><option>Receptionist</option><option>Doctor</option><option>Department Manager</option><option>System Administrator</option></select></div>
  </div>
  <div class="row">
    <div class="field"><label class="label">Assigned clinic (staff only)</label><select class="input"><option>No clinic</option><option>Cardiology Clinic</option></select></div>
    <div class="field"><label class="label">Phone</label><input class="input" value="0100 777 8899"></div>
  </div>
  <a class="btn" href="admin-users.html">Create account</a>
</div>
<div class="card">
  <div class="split" style="margin-bottom:12px"><h3 style="margin:0">All accounts</h3>
    <div class="pill-row right"><a class="btn small" href="admin-users.html">All</a><a class="btn secondary small" href="admin-users.html">patient</a><a class="btn secondary small" href="admin-users.html">receptionist</a><a class="btn secondary small" href="admin-users.html">doctor</a><a class="btn secondary small" href="admin-users.html">manager</a><a class="btn secondary small" href="admin-users.html">admin</a></div>
  </div>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Clinic</th><th>Verified</th><th>State</th><th>Created</th><th></th></tr></thead>
    <tbody>
      <tr><td>Hala Mostafa</td><td class="mono small">admin@clinic.test</td><td><span class="badge info">ADMIN</span></td><td class="small">—</td><td>yes</td><td><span class="badge ok">active</span></td><td class="small">2026-12-01 09:00</td><td><button class="btn secondary small" disabled>Suspend</button></td></tr>
      <tr><td>Mona Adel</td><td class="mono small">reception@clinic.test</td><td><span class="badge info">RECEPTIONIST</span></td><td class="small">—</td><td>yes</td><td><span class="badge ok">active</span></td><td class="small">2026-12-01 09:00</td><td><a class="btn secondary small" href="admin-users.html">Suspend</a></td></tr>
      <tr><td>Dr. Youssef Kamal</td><td class="mono small">doctor.card@clinic.test</td><td><span class="badge info">DOCTOR</span></td><td class="small">Cardiology Clinic</td><td>yes</td><td><span class="badge ok">active</span></td><td class="small">2026-12-01 09:00</td><td><a class="btn secondary small" href="admin-users.html">Suspend</a></td></tr>
      <tr><td>Dr. Nadia Fouad</td><td class="mono small">manager.card@clinic.test</td><td><span class="badge info">MANAGER</span></td><td class="small">Cardiology Clinic</td><td>yes</td><td><span class="badge ok">active</span></td><td class="small">2026-12-01 09:00</td><td><a class="btn secondary small" href="admin-users.html">Suspend</a></td></tr>
      <tr><td>Habiba Wael Amin</td><td class="mono small">new.patient@clinic.test</td><td><span class="badge info">PATIENT</span></td><td class="small">—</td><td>no</td><td><span class="badge ok">active</span></td><td class="small">2026-12-19 14:02</td><td><a class="btn secondary small" href="admin-users.html">Suspend</a></td></tr>
      <tr><td>Sara Ahmed Ibrahim</td><td class="mono small">sara.patient@clinic.test</td><td><span class="badge info">PATIENT</span></td><td class="small">—</td><td>yes</td><td><span class="badge ok">active</span></td><td class="small">2026-12-02 11:20</td><td><a class="btn secondary small" href="admin-users.html">Suspend</a></td></tr>
    </tbody>
  </table></div>
</div>`
  }
];
