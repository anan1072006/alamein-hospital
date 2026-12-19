# Explainer: what to say about each page

The demo video is 20 marks and it is graded on whether *you* explain the website, the backend code and
the database. This file gives you, for every page, one plain sentence about what it does, the file that
handles it, and the table it writes to. Read it twice, then record without reading word for word.

The pattern to say out loud every time:

> "This page calls **this route**, which validates the input, writes to **this table**, and then sends
> the user back to a page that reads that table again."

That sentence alone covers the frontend, backend and database marks.

---

## Before you record: two switches worth one sentence each

The header has a language switch (English / العربية) and a theme switch (light / dark). Say one line about
them early, because they are the two things a marker notices without being told:

> "The whole interface is in English and Arabic. The switch flips the page right-to-left and every label
> comes from a single translation table in `lib/i18n.ts`, so there is one place to edit, not a hundred
> hard-coded strings. The theme switch does the same for light and dark, and both choices are remembered."

Both switches also exist in the clickable prototype, and its Arabic is generated from the same table.

---

## 0. Opening (30 seconds)

> "This is our Patient-Centered Care Quality Improvement platform. It has five user types: patient,
> receptionist, doctor, department manager and administrator. It is built with Next.js on the frontend
> and the backend, Prisma as the database layer, and PostgreSQL as the database. Every page is rendered
> on the server and reads live data, and every action writes to the database. I'll show each role, and
> I'll show the database changing while I use the site."

Then show the schema file on screen (`prisma/schema.prisma`) and say:

> "Ten tables: users, sessions, clinics, queue tickets, payments, feedback, complaints, quality
> improvement actions and consultation summaries. Each one matches a data store in our DFD."

---

## 1. Sign in — `/`

**Say:** "This is the authentication page, process 1.0. The form posts to `/api/auth/login`, which looks
up the user by email, compares the password against the bcrypt hash, and creates a session row."

- Backend: `app/api/auth/login/route.ts`
- Reads: `User` (by email), `Session` (writes one)
- Writes: `User.failedAttempts`, `User.isSuspended` on a wrong password, and a `Session` row on success

**Nice live moment:** type a wrong password ten times and say "FR5.3 says an account is suspended after
ten failed attempts, so the eleventh try is refused before the password is even checked." Show the
`isSuspended` column with `psql` if you like.

---

## 2. Register and verify — `/register` then `/verify`

**Say:** "Process 11.0, patient account verification. The registration form posts to
`/api/auth/register`, which validates the fields, hashes the password, generates a six-digit code and
saves the user as unverified. Then the verify page reads that code back out of the database. The SMS is
simulated, so we show the code on screen. When I type it, `/api/auth/verify` compares it, checks it has
not expired, flips `isVerified` to true and creates the session."

- Backend: `app/api/auth/register/route.ts`, `app/api/auth/verify/route.ts`
- Writes: `User` (new row with `otpCode`, `otpExpiresAt`), then `User.isVerified = true`, then a `Session`

**Live database moment:** run
`psql "$DATABASE_URL" -c 'select email, "isVerified", "otpCode" from "User" order by "createdAt" desc limit 3;'`
before and after verifying.

---

## 3. Patient dashboard — `/patient`

**Say:** "The dashboard reads the patient's own tickets, their payments and their complaints in one
query each. Nothing is cached, so the numbers are the current database state."

- Backend: `app/patient/page.tsx` (server component, reads directly through Prisma)
- Reads: `QueueTicket`, `Payment`, `Complaint`, `Feedback`

---

## 4. Book a queue slot — `/patient/book`

**Say:** "Process 3.0. First it lists the clinics with the places left today, computed by counting
tickets against the clinic's daily capacity. Then it shows the 15-minute slots, with the ones already
reserved struck through. When I confirm, the form posts to `/api/queue/book`, which re-checks the slot,
counts the tickets for that clinic and day, and gives the new ticket the next position in one shared
queue."

- Backend: `app/patient/book/page.tsx` (reads), `app/api/queue/book/route.ts` (writes)
- Writes: `QueueTicket` with `ticketNo`, `position`, `queueDate`, `appointmentAt`; plus a `Payment` row
  in `PENDING`

**Say this specifically:** "FR13.2 says the position is chronological and the channel does not matter,
so a walk-in registered a minute later gets the next number, not a lower priority."

---

## 5. My ticket — `/patient/tickets/[id]`

**Say:** "This page shows the ticket number, the position and the payment. The position is not stored
and displayed blindly: it is recalculated by counting how many tickets in the same clinic and day are
still waiting ahead of this one. So when the doctor completes a patient, this number drops."

- Backend: `app/patient/tickets/[id]/page.tsx`
- Reads: `QueueTicket`, `Payment`, `Consultation`
- Writes: the check-in button posts to `app/api/queue/checkin/route.ts` → `QueueTicket.checkedIn = true`,
  position unchanged (FR13.3 and FR13.4)

---

## 6. Checkout — `/patient/pay/[id]`

**Say:** "Process 5.0. Step 5.1 is the order summary, read from the ticket. Step 5.2 validates the card
number, expiry and CVV on the server. Step 5.3 calls our payment gateway simulator, which approves
everything except the test decline card. Step 5.5 writes the result to the payment row, and 5.6 is the
receipt reference shown back on the ticket."

- Backend: `app/api/payments/online/route.ts`
- Writes: `Payment.status`, `cardLast4`, `gateway`, `paidAt`

**Say:** "The gateway is simulated because we cannot take real card payments in a student project, but
the transaction record is real, and the ticket page reads it back from the database."

**Live database moment:**
`psql "$DATABASE_URL" -c 'select reference, amount, status, "cardLast4" from "Payment" order by "createdAt" desc limit 3;'`

---

## 7. Give feedback — `/patient/feedback`

**Say:** "Process 8.0. FR15.2 defines five Patient-Centered Care dimensions: respect and dignity,
communication, patient involvement, responsiveness and accessibility. The form posts all five ratings to
`/api/feedback`, which validates each one is between 1 and 5, checks the clinic exists, and stores the
response with the average as the overall score."

- Backend: `app/api/feedback/route.ts`
- Writes: `Feedback` (five dimension columns + `overall`)

---

## 8. My complaints — `/patient/complaints` and `/patient/complaints/[id]`

**Say:** "Process 9.0. Submitting posts to `/api/complaints`, which generates a reference number and,
importantly, sets a deadline of exactly 48 hours later. The patient's tracking page shows the status
timeline and how long is left before escalation."

- Backend: `app/api/complaints/route.ts` (submit), `app/patient/complaints/[id]/page.tsx` (track)
- Writes: `Complaint` with `reference`, `slaDueAt`

---

## 9. Reception desk — `/reception`

**Say:** "This is the front desk view: today's tickets across all clinics, the cash waiting to be
collected, and the queue load per clinic. It reads four tables in one page load."

- Backend: `app/reception/page.tsx`
- Reads: `QueueTicket`, `Payment`, `Clinic`, `User`

---

## 10. Walk-in registration — `/reception/walkin`

**Say:** "Process 4.0, and this is where FR20.1 matters: the search accepts a patient ID, a phone
number, a national ID or a full name. If the patient exists, we attach the ticket to their profile. If
not, `/api/patients/walkin` creates the profile and the ticket in one transaction, and can record the
cash at the same time."

- Backend: `app/reception/walkin/page.tsx` (search), `app/api/patients/walkin/route.ts` (writes)
- Writes: `User` (new profile when needed), `QueueTicket` (type `WALKIN`), `Payment` (method `CASH`)

**Say:** "The walk-in joins the same queue as online bookings, in arrival order, which is FR21.1 and
FR21.2."

---

## 11. Queue board — `/reception/queue`

**Say:** "Process 6.0. Staff call the next patient, complete a visit or cancel a ticket. Each button
posts to `/api/tickets/status` with the ticket id and the new status, and that route sets the timestamps:
`calledAt` when the patient is called, `completedAt` when the visit ends."

- Backend: `app/api/tickets/status/route.ts`
- Writes: `QueueTicket.status`, `calledAt`, `completedAt`

**Live database moment:** complete a ticket, then run
`psql "$DATABASE_URL" -c 'select "ticketNo", status, "completedAt" from "QueueTicket" order by "createdAt" desc limit 3;'`

---

## 12. Cash desk — `/reception/payments`

**Say:** "Process 5.4: cash collected at the desk. The route writes the payment as paid, with the staff
member who took it and the time. The cash and card totals at the top are separate sums over the same
payment table."

- Backend: `app/api/payments/cash/route.ts`
- Writes: `Payment.status`, `method`, `paidAt`, `recordedById`

---

## 13. Doctor queue — `/doctor` and `/doctor/tickets/[id]`

**Say:** "The doctor sees their clinic queue in arrival order, calls the next patient, and writes the
consultation summary, which is process 12.0. The summary is upserted, so editing it twice does not
create duplicate rows."

- Backend: `app/api/consultations/route.ts`
- Writes: `Consultation` (`summary`, `diagnosis`, `followUp`)

---

## 14. Manager dashboard — `/manager`

**Say:** "Process 15.0, the departmental analytics dashboard, and 8.5 and 8.6, the satisfaction
aggregation and the feedback report. It shows the average per PCC dimension, the distribution of
ratings, complaint counts by category, today's attendance, collected revenue per clinic, and where
patients come from."

- Backend: `app/manager/page.tsx`
- Reads: `Feedback`, `Complaint`, `QueueTicket`, `Payment`, `User`
- Writes (side effect): the 48-hour escalation rule runs before the page renders

**Say this clearly, it is a strong point:** "Before this page draws, `lib/escalation.ts` finds every
complaint still open whose 48-hour deadline has passed, marks it escalated and records the timestamp.
So FR16.5 does not depend on somebody remembering to click a button."

---

## 15. Feedback report — `/manager/feedback`

**Say:** "The published report: averages per clinic and per dimension, and every individual response
with its comment. The department filter is the selector FR8.1 asks for."

- Backend: `app/manager/feedback/page.tsx`
- Reads: `Feedback` joined to `Clinic`

---

## 16. Complaint management — `/manager/complaints`

**Say:** "The manager moves a complaint to in review, resolves it with a resolution note, or escalates it
immediately. Resolving requires a note, so a complaint cannot be closed with no explanation."

- Backend: `app/api/complaints/status/route.ts`
- Writes: `Complaint.status`, `assignedToId`, `resolutionNote`, `resolvedAt`, `escalatedAt`

---

## 17. Improvement actions — `/manager/actions`

**Say:** "Process 10.0, the module our project is really about. The manager creates an action from a
complaint, assigns an owner and a target date, records a baseline value, and later a post-action value.
The implementation rate at the top is the share of actions marked done, shown against the 80% target
from our business requirement BR11."

- Backend: `app/api/actions/route.ts` (create), `app/api/actions/status/route.ts` (progress)
- Writes: `QualityAction` (`title`, `ownerId`, `dueDate`, `baselineValue`, `postValue`, `status`,
  `completedAt`)

**Live database moment:** create an action, then run
`psql "$DATABASE_URL" -c 'select reference, title, status, "baselineValue" from "QualityAction" order by "createdAt" desc limit 3;'`

---

## 18. Admin overview — `/admin`

**Say:** "Process 11.6, account adoption analytics: how many patients registered per day, how many are
verified, and what share of registered patients actually booked. Plus the totals of every table, which
is the fastest way to prove the database is live."

- Backend: `app/admin/page.tsx`
- Reads: every table

---

## 19. User accounts — `/admin/users`

**Say:** "The administrator creates staff accounts with a role and an assigned clinic, and can suspend
an account. Suspending takes effect immediately because the session check looks at the suspended flag on
every request."

- Backend: `app/api/admin/users/route.ts`
- Writes: `User` (new row, or `isSuspended`)

---

## The four things the brief asks you to show, and where they are

1. **Website functionality, every page** — walk the list above in order, roughly 20 seconds each.
2. **Backend** — for three pages, open the route file on screen while you talk: `app/api/queue/book/route.ts`,
   `app/api/payments/online/route.ts`, `app/api/complaints/route.ts`. Say the validation, the write, the
   redirect.
3. **Database changing live** — do it twice: book a ticket and show the new `QueueTicket` row; resolve a
   complaint and show `status` and `resolvedAt` change. Keep `psql` open in a second terminal.
4. **Multiple users** — sign in as all five. That is the whole point of the five dashboards.

---

## Small things that make the recording easier

- Two terminals: one running `npm run dev`, one with `psql "$DATABASE_URL"` open.
- Have the five logins on a sticky note; do not type emails live.
- Record in one take per role, then join the clips. If a number looks wrong, reload the page; every page
  re-reads the database.
- Say the process number out loud ("process 3.0, queue booking"). It shows the app was built from the
  diagrams, which the brief explicitly requires.

---

# The second pass: pages added after the first recording plan

These are the pages that closed the remaining requirements. Same pattern: say the process, the file, the table.

**Terminal coordination — `/reception/terminals`** (process 14.0, FR4.1–FR4.4)
"Every clinic has terminals with an open, busy or closed state. This grid shows the load against capacity, and
a closed desk raises the alert at the top. If a counter is overloaded I move a waiting ticket to another
clinic's open terminal; the ticket keeps its number and takes the next position there. The transfer is written
to the `TerminalTransfer` table, which is what the metrics at the bottom count."
Backend: `app/api/terminal/status/route.ts`, `app/api/terminal/transfer/route.ts`. Tables: `Terminal`,
`TerminalTransfer`, `QueueTicket`.

**Shift report — `/reception/report`** (FR3.3)
"End of shift: arrivals by hour, average visit length from booking to completion, and the per-clinic totals.
The CSV and Excel buttons call the same export route the manager uses."
Backend: `app/reception/report/page.tsx`, `app/api/export/route.ts?report=shift`.

**Rosters — `/manager/roster`** (FR10)
"Who is on shift, in which clinic, and whether any clinic has nobody covering the current hour. That check is
the alert FR10.3 asks for."
Table: `RosterShift`.

**Competency — `/manager/competency`** (FR11)
"Annual scores and procedure privileges, and a gap report for anyone below 80 or not cleared."
Table: `Competency`.

**Safety audits — `/manager/safety`** (FR12)
"Every audit with its severity and score. Anything under 70 is below the accreditation threshold, so it is
escalated and flagged at the top."
Table: `SafetyAudit`.

**Printable report — `/manager/report`** (FR9.4)
"The PDF path: a laid-out A4 report. Ctrl+P and Save as PDF. The Excel button next to it downloads a real
workbook."
Backend: `app/manager/report/page.tsx`, `app/api/export/route.ts?format=xlsx`.

**Documents — `/patient/documents`** (FR1.3 / process 11.4)
"A real upload. The server checks the type and the size, stores the file, and pre-validates it — an accepted
format is marked validated, anything odd is held for review with a note."
Backend: `app/api/documents/route.ts`. Table: `Document`.

**Notifications — `/patient/notifications`** (FR16.4)
"Every time the department changes a complaint's status, a notification row is written for the patient. This is
where they read it."
Table: `Notification`.

**Consultation history — `/patient/consultations`** (FR2.2–FR2.4)
"The patient searches their own summaries by doctor, diagnosis, clinic or date, opens one, and gets a
print-ready page they can save or share. Each open increments the view counter."
Backend: `app/patient/consultations/page.tsx`, `app/patient/consultations/[id]/page.tsx`. Table: `Consultation`.

**Password recovery — `/forgot` and `/reset`** (FR5.2)
"A single-use token with a 30-minute expiry. The email is simulated, so the link appears on the next screen.
When the password changes, every existing session is deleted."

**Reschedule and cancel — on `/patient/tickets/[id]`** (FR14)
"The patient can move the visit to another free slot or cancel it. Rescheduling re-checks the slot and the
capacity and gives a new position; cancelling frees the slot and marks a paid ticket for refund. Both write a
row to `TicketChange`, which is the booking history shown underneath."
Backend: `app/api/tickets/reschedule/route.ts`, `app/api/tickets/cancel/route.ts`. Table: `TicketChange`.

## The visual story, if a marker asks about design

"The palette and the type come from our Figma prototype: deep navy, white cards on a warm off-white page, a
teal accent for anything good and amber or red for anything that needs attention. The dashboard opens with the
patient's experience — the five PCC dimensions and what patients actually said — and the operational numbers
sit below it, because the project is about the patient's voice driving improvement, not about counting tickets."

---

## Part 2 — the pages grouped in the first pass

The sections above follow the demo route. These are the remaining screens, same pattern: what it does, the route, the table.

### Sign in — `/`

**What it does.** The entry page. It posts the email and password to the login route, which checks the bcrypt hash, creates a session row and redirects by role.

**Route.** `/api/auth/login`

**Tables.** `User`, `Session`

**Say.** "This is the front door: the route finds the account, compares the password against the bcrypt hash, and writes a session token."

### Register — `/register`

**What it does.** Creates a patient account and sends a six-digit code. The account is created but stays unverified until the code is entered.

**Route.** `/api/auth/register`

**Tables.** `User`

**Say.** "The form writes a new user row with a hashed password and an unverified flag, then hands over to the verify screen."

### Verify — `/verify`

**What it does.** Takes the six-digit code, marks the account verified, and offers to resend a code.

**Route.** `/api/auth/verify`, `/api/auth/resend-otp`

**Tables.** `User`

**Say.** "This is the one place that flips the verified flag, which is why an unverified patient cannot book."

### Password recovery — `/forgot` and `/reset`

**What it does.** Forgot creates a single-use reset token valid for 30 minutes; reset consumes it, changes the password and clears every other session.

**Route.** `/api/auth/forgot`, `/api/auth/reset`

**Tables.** `PasswordReset`, `User`, `Session`

**Say.** "Two routes, two tables: the first writes a reset row, the second reads it, marks it used and rewrites the password hash."

### My documents — `/patient/documents`

**What it does.** Identity documents. The file is checked for type and size before it is stored, and the record keeps the type, size and upload time.

**Route.** `/api/documents`

**Tables.** `Document`

**Say.** "The upload route validates the file first, then writes a document row tied to the patient."

### Notifications — `/patient/notifications`

**What it does.** Every status change on a complaint or a ticket lands here. Marking them read is a write.

**Route.** `/api/notifications/read`

**Tables.** `Notification`

**Say.** "Notifications are written by the complaint routes, and this page is where the patient reads them."

### Consultation history — `/patient/consultations` and `/patient/consultations/[id]`

**What it does.** The list of past visits with a search over doctor, diagnosis and date, and a printable summary per visit.

**Route.** read-only

**Tables.** `QueueTicket`, `Consultation`

**Say.** "This page is a pure read: it joins the ticket to its consultation and prints what the doctor wrote."

### Terminals — `/reception/terminals`

**What it does.** The desks of every clinic, how loaded each one is, and the transfers of walk-ins between them when a desk is closed.

**Route.** `/api/terminal/status`, `/api/terminal/transfer`

**Tables.** `Terminal`, `QueueTicket`, `TerminalTransfer`

**Say.** "Two writes live here: opening or closing a desk, and moving a waiting walk-in to another desk, which also records the transfer."

### Shift report — `/reception/report`

**What it does.** What happened on the receptionist's shift: tickets handled, walk-in profiles created, average visit, transfers, and a CSV or Excel download.

**Route.** read-only, plus the export links

**Tables.** `QueueTicket`, `TerminalTransfer`, `User`

**Say.** "This page only reads, and the download is the same numbers written out as a file."

### Rosters — `/manager/roster`

**What it does.** Who is on shift in each clinic, and which clinics have no cover at all.

**Route.** read-only

**Tables.** `Clinic`, `RosterShift`

**Say.** "The roster table is what the staffing alert on the dashboard reads, so a gap here shows up there."

### Competency — `/manager/competency`

**What it does.** Annual clinical scores, procedure privileges and the training gaps that follow from a score under 80.

**Route.** read-only

**Tables.** `Competency`

**Say.** "The page turns scores into a gap list: anyone under 80 or without an active privilege is flagged."

### Safety audits — `/manager/safety`

**What it does.** The clinical safety audits of the department, their findings, severity and score against the accreditation threshold.

**Route.** read-only

**Tables.** `SafetyAudit`

**Say.** "Each audit row carries its own findings and score, and the page compares the score with the threshold."

### Printable report — `/manager/report`

**What it does.** The departmental quality report on one page, meant to be printed or saved as a PDF from the browser.

**Route.** read-only

**Tables.** `Clinic`, `Complaint`, `Feedback`, `QualityAction`

**Say.** "It is the dashboard's numbers arranged for paper, with no writes at all."

### All tickets — `/admin/tickets`

**What it does.** Every ticket in every clinic with filters by clinic, date and status.

**Route.** read-only

**Tables.** `QueueTicket`

**Say.** "The administrator sees the same rows the receptionist sees, without the clinic restriction."

### All complaints — `/admin/complaints`

**What it does.** Every complaint across departments, including the escalation state that a department manager only sees for their own department.

**Route.** read-only

**Tables.** `Complaint`

**Say.** "This is the widest read in the app, and it is still read-only."
