# DFD process → code → database mapping

Every process in the Level 1 DFD, the route that implements it, and the data store it writes.
Data store names are the ones on the team's Level 2 diagrams.

| DFD process | US / FR | Backend route | Data store (table) |
| --- | --- | --- | --- |
| 1.0 Manage User Authentication | US-01 / FR5.1–5.3 | `app/api/auth/login/route.ts` | D3 Patient Account DB (`User`), `Session` |
| 2.0 Manage Patient Profiles | US-02 / FR6.1–6.3 | `app/api/patients/walkin/route.ts` (search + create) | D1 Patient Profile DB (`User`) |
| 3.0 Manage Queue Booking | US-03 / FR13.1–13.4 | `app/api/queue/book/route.ts`, `app/api/queue/checkin/route.ts` | D2 Clinic Slot Store (`Clinic`), D3 Queue Ticket Store (`QueueTicket`) |
| 4.0 Manage Walk-in Registrations | US-04 / FR20.1–20.4 | `app/api/patients/walkin/route.ts`, `app/api/payments/cash/route.ts` | D1 Patient Profile DB, D2 Reception Registration DB, D3 Queue Ticket Store, D4 Cash Collection Ledger (`Payment`) |
| 5.0 Manage Payment Transactions | US-07 | `app/api/payments/online/route.ts`, `app/api/payments/cash/route.ts` | D1 Queue Ticket Store, D2 Payment Transaction DB (`Payment`) |
| 6.0 Manage Clinic Attendance and Patient Presence | US-11 / FR7 | `app/api/tickets/status/route.ts` | D3 Queue Ticket Store |
| 7.0 Manage Ticket Changes | US-12 / FR14 | `app/api/tickets/status/route.ts` (cancel) | D3 Queue Ticket Store |
| 8.0 Manage Patient Feedback | US-13 / FR15.2, FR8.5 | `app/api/feedback/route.ts` | D1 Patient Profile and Visit DB, D2 Patient Feedback DB (`Feedback`) |
| 9.0 Manage Patient Complaints | US-14 / FR16.1–16.5 | `app/api/complaints/route.ts`, `app/api/complaints/status/route.ts`, `lib/escalation.ts` | D1 Patient Profile DB, D2 Patient Complaint DB (`Complaint`) |
| 10.0 Manage Quality Improvement Actions | US-17 / FR25.1–25.6 | `app/api/actions/route.ts`, `app/api/actions/status/route.ts` | D1 Feedback DB, D2 Complaint DB, D3 Department KPI Store, D4 Quality Improvement DB (`QualityAction`) |
| 11.0 Manage Patient Account Verification | US-18 / FR1.1–1.4 | `app/api/auth/register/route.ts`, `app/api/auth/verify/route.ts`, `app/api/auth/resend-otp/route.ts` | D1 OTP Verification Log (`User.otpCode`), D3 Patient Account DB (`User`), D4 Account Adoption Analytics (`/admin`) |
| 12.0 Manage Consultation Summaries | US-19 / FR2.1 | `app/api/consultations/route.ts` | `Consultation` |
| 13.0 Manage Receptionist Workflow Automation | US-20 / FR3 | `app/reception/page.tsx`, `app/api/patients/walkin/route.ts` | `QueueTicket`, `Payment` |
| 14.0 Manage Multi-clinic Terminal Coordination | US-21 / FR4.1–4.4 | `app/api/terminal/status/route.ts`, `app/api/terminal/transfer/route.ts` | `Terminal`, `TerminalTransfer`, `QueueTicket` |
| 15.0 Manage Departmental Analytical Dashboards | FR9.1–9.4 | `app/manager/page.tsx` | reads all stores |

## Level 2 steps → code

| Level 2 step | Where |
| --- | --- |
| 3.1 Retrieve available clinic slots | `app/patient/book/page.tsx` (capacity and slot occupancy queries) |
| 3.2 Validate patient and slot | `app/api/queue/book/route.ts` (capacity, slot clash, slot validity) |
| 3.3 Create booking and ticket | `app/api/queue/book/route.ts` (`db.queueTicket.create` with nested payment) |
| 3.4 Assign chronological queue position | `app/api/queue/book/route.ts` (`position = booked + 1`) |
| 3.5 Process remote check-in | `app/api/queue/checkin/route.ts` |
| 3.6 Publish queue and ticket status | `app/patient/tickets/[id]/page.tsx` (live position recomputed) |
| 4.1 Capture patient identifiers | `app/reception/walkin/page.tsx` (search form) |
| 4.2 Search patient profile | same page (OR across id, phone, nationalId, fullName, email) |
| 4.3 Retrieve or register patient | `app/api/patients/walkin/route.ts` |
| 4.4 Assign clinical queue | same route (clinic picker, capacity check) |
| 4.5 Generate walk-in ticket | same route (`ticketNo`, `position`) |
| 4.6 Record cash collection | same route (`collectCash=yes`) and `app/api/payments/cash/route.ts` |
| 5.1 Retrieve checkout order summary | `app/patient/pay/[id]/page.tsx` |
| 5.2 Validate payment details | `app/api/payments/online/route.ts` |
| 5.3 Process online payment | same route (gateway simulator branch) |
| 5.4 Process reception cash | `app/api/payments/cash/route.ts` |
| 5.5 Update payment transaction | both payment routes |
| 5.6 Generate payment receipt | reference shown on `app/patient/tickets/[id]/page.tsx` |
| 8.1 Verify patient and visit | `app/api/feedback/route.ts` (ticket ownership check) |
| 8.2 Capture structured PCC ratings | `app/patient/feedback/page.tsx` |
| 8.3 Validate feedback submission | `app/api/feedback/route.ts` (1–5 per dimension) |
| 8.4 Store patient feedback | `app/api/feedback/route.ts` |
| 8.5 Aggregate satisfaction ratings | `app/manager/page.tsx`, `app/manager/feedback/page.tsx` |
| 8.6 Publish department feedback report | `app/manager/feedback/page.tsx` |
| 9.1 Capture complaint category and details | `app/patient/complaints/page.tsx` |
| 9.2 Validate patient and complaint data | `app/api/complaints/route.ts` |
| 9.3 Register complaint and reference | `app/api/complaints/route.ts` |
| 9.4 Track complaint status | `app/patient/complaints/[id]/page.tsx` |
| 9.5 Resolve complaint and notify patient | `app/api/complaints/status/route.ts` |
| 9.6 Escalate unresolved complaint after 48 hours | `lib/escalation.ts` |
| 10.1 Retrieve quality improvement insights | `app/manager/page.tsx` (feedback + complaint aggregates) |
| 10.2 Define improvement action | `app/api/actions/route.ts` |
| 10.3 Assign owner and target date | same route |
| 10.4 Update implementation progress | `app/api/actions/status/route.ts` |
| 10.5 Record baseline and post-action values | create + status routes (`baselineValue`, `postValue`) |
| 10.6 Calculate implementation rate | `app/manager/actions/page.tsx` |
| 11.1 Capture registration data | `app/register/page.tsx` |
| 11.2 Validate required information | `app/api/auth/register/route.ts` |
| 11.3 Generate and verify OTP codes | register, verify and resend-otp routes |
| 11.4 Upload and pre-validate identity document | `app/api/documents/route.ts` (multipart, type and size checks) |
| 11.5 Create secure patient profile | `app/api/auth/register/route.ts` (bcrypt hash) |
| 11.6 Update daily account adoption analytics | `app/admin/page.tsx` |

## Requirements added after the Level 2 diagrams

These PM1 groups have no Level 2 DFD, so their behaviour was taken from the PM1 wording and a sensible
structure was assumed:

| Requirement | Where | Assumption |
| --- | --- | --- |
| FR5.2 password recovery | `/forgot`, `/reset`, `app/api/auth/forgot/route.ts`, `app/api/auth/reset/route.ts` | Single-use token, 30-minute expiry, all sessions cleared on reset |
| FR9.4 export | `app/api/export/route.ts`, `/manager/report` | Excel is a real workbook, PDF is a print-laid-out page |
| FR10 rosters | `/manager/roster` | A clinic is "covered" when a shift spans the current hour |
| FR11 competency | `/manager/competency` | A gap is a score below 80 or a privilege that is not active |
| FR12 safety audits | `/manager/safety` | The accreditation threshold is 70; below it the audit is escalated |
| FR2.2–FR2.4 consultation history | `/patient/consultations` | "Download" is a print/PDF view; view counts are stored per summary |

## Sequence diagrams → code

| Sequence diagram | Implemented by |
| --- | --- |
| Manage Queue Booking (Anan) | `app/api/queue/book/route.ts` — `bookTicket` → patient check → slot reserve → new ticket → save → position → return |
| Manage Walk-in Registrations (Mariam) | `app/api/patients/walkin/route.ts` — `searchPatient` → `registerWalkIn` → `bookTicket` → `recordCashCollection` |
| Manage Patient Queue (Mohamed) | `app/api/tickets/status/route.ts` — `updateAttendance` → `updateTicketStatus` |
| Manage User Authentication (Youssef) | `app/api/auth/login/route.ts` — `authenticate` → `findByUsername` → `verify` → `saveSession`, with the 10-attempt suspension |
| Manage Departmental Analytical Dashboards (Noor) | `app/manager/page.tsx` — ratings, complaints, attendance, financial and geographical metrics in parallel, then one view model |
